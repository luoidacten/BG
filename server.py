"""Server BG: phục vụ file game + ghép trận online qua WebSocket.  Chạy: python server.py [cổng]"""
import asyncio, json, os, random, re, sys, time
from aiohttp import web, WSMsgType

ROOT = os.path.dirname(os.path.abspath(__file__))
PREP_TIME, WIN_ROUNDS = 75, 3
HEROES = {"classic", "elara", "valerius", "koda", "ignatius", "florian"}
ITEMS = {None, "edge", "armor", "boots", "fang", "spring", "hourglass", "ward", "glove"}
PUBLIC = ("js", "css", "audio", "tools")
queue, rooms = [], {}


class Player:
    def __init__(self, ws):
        self.ws, self.name, self.match, self.room = ws, "Khách", None, None

    async def send(self, **m):
        if not self.ws.closed:
            try:
                await self.ws.send_json(m)
            except (ConnectionError, RuntimeError):
                pass


def valid_team(t):
    """Kiểm tra đội hình: đúng 3 bóng khác nhau, tiến hóa 0-2, sao 1-3."""
    if not isinstance(t, list) or len(t) != 3:
        return None
    out = []
    for b in t:
        if not isinstance(b, dict):
            return None
        h, ev, star, item = b.get("h"), b.get("ev"), b.get("star"), b.get("item")
        if not isinstance(h, str) or h not in HEROES or type(star) is not int or star not in (1, 2, 3):
            return None
        if not (item is None or isinstance(item, str)) or item not in ITEMS:
            return None
        if not isinstance(ev, list) or len(ev) != 3 or any(type(x) is not int or x not in (0, 1, 2) for x in ev):
            return None
        out.append({"h": h, "ev": ev, "star": star, "item": item})
    return out if len({b["h"] for b in out}) == 3 else None


class Match:
    def __init__(self, a, b):
        self.p, self.score, self.round = [a, b], [0, 0], 0
        self.teams, self.res, self.over, self.timer = [None, None], [None, None], False, None
        a.match = b.match = self

    async def both(self, **m):
        await asyncio.gather(*(p.send(**m) for p in self.p))

    async def start(self):
        for i, p in enumerate(self.p):
            await p.send(t="match", side=i, foe=self.p[1 - i].name, need=WIN_ROUNDS)
        await self.prep()

    def arm(self, sec, fn):
        if self.timer:
            self.timer.cancel()
        self.timer = asyncio.get_running_loop().call_later(sec, lambda: asyncio.ensure_future(fn()))

    async def prep(self):
        self.round += 1
        self.teams, self.res = [None, None], [None, None]
        await self.both(t="prep", round=self.round, sec=PREP_TIME, score=self.score)
        self.arm(PREP_TIME + 12, self.late)

    async def late(self):
        """Hết giờ mà chưa gửi đội → xử thua cả trận."""
        miss = [i for i in (0, 1) if self.teams[i] is None]
        if miss and not self.over:
            await self.finish(-1 if len(miss) == 2 else 1 - miss[0], "timeout")

    async def team(self, i, t):
        t = valid_team(t)
        if self.over or self.teams[i] or not t:
            return
        self.teams[i] = t
        await self.p[1 - i].send(t="foeready")
        if all(self.teams):
            await self.both(t="fight", seed=random.getrandbits(32), teams=self.teams)
            self.arm(150, self.stuck)

    async def stuck(self):
        if not self.over and None in self.res:
            got = [r for r in self.res if r]
            await (self.settle(got[0]["w"]) if got else self.finish(-1, "timeout"))

    async def result(self, i, w, h):
        if self.over or not all(self.teams) or self.res[i] or type(w) is not int or w not in (-1, 0, 1):
            return
        self.res[i] = {"w": w, "h": str(h)[:40]}
        if all(self.res):
            a, b = self.res
            await self.settle(a["w"] if a == b else -1, a != b)

    async def settle(self, w, desync=False):
        if w >= 0:
            self.score[w] += 1
        await self.both(t="scored", w=w, score=self.score, desync=desync)
        if max(self.score) >= WIN_ROUNDS:
            await self.finish(0 if self.score[0] > self.score[1] else 1, "score")
        elif self.round >= 9:
            await self.finish(-1 if self.score[0] == self.score[1] else int(self.score[1] > self.score[0]), "score")
        else:
            await self.prep()

    async def finish(self, w, why):
        if self.over:
            return
        self.over = True
        if self.timer:
            self.timer.cancel()
        await self.both(t="over", w=w, why=why, score=self.score)
        for p in self.p:
            p.match = None


def leave(p):
    if p in queue:
        queue.remove(p)
    if p.room:
        rooms.pop(p.room, None)
        p.room = None


async def ws_handler(req):
    ws = web.WebSocketResponse(heartbeat=20, max_msg_size=8192)
    await ws.prepare(req)
    p, tokens, last = Player(ws), 30.0, time.monotonic()
    try:
        async for msg in ws:
            if msg.type != WSMsgType.TEXT:
                break
            now = time.monotonic()
            tokens, last = min(30.0, tokens + (now - last) * 10), now
            tokens -= 1
            if tokens < 0:
                break
            try:
                m = json.loads(msg.data)
            except ValueError:
                continue
            if not isinstance(m, dict):
                continue
            t = m.get("t")
            if t == "hello":
                p.name = re.sub(r"[^\w \-]", "", str(m.get("name", "")))[:14].strip() or "Khách"
                await p.send(t="hi", online=len(req.app["ws"]))
            elif t == "queue" and not p.match:
                leave(p)
                if queue:
                    await Match(queue.pop(0), p).start()
                else:
                    queue.append(p)
                    await p.send(t="queued")
            elif t == "create" and not p.match:
                leave(p)
                code = "".join(random.choices("ABCDEFGHJKMNPQRSTUVWXYZ23456789", k=5))
                rooms[code], p.room = p, code
                await p.send(t="room", code=code)
            elif t == "join" and not p.match:
                code = str(m.get("code", "")).upper().strip()
                host = rooms.get(code)
                if not host or host is p:
                    await p.send(t="err", m="Không tìm thấy phòng này")
                else:
                    leave(p)
                    leave(host)
                    await Match(host, p).start()
            elif t == "cancel":
                leave(p)
            elif p.match:
                i = p.match.p.index(p)
                if t == "team":
                    await p.match.team(i, m.get("team"))
                elif t == "result":
                    await p.match.result(i, m.get("w"), m.get("h"))
                elif t == "quit":
                    await p.match.finish(1 - i, "quit")
    finally:
        leave(p)
        req.app["ws"].discard(ws)
        if p.match:
            await p.match.finish(1 - p.match.p.index(p), "quit")
    return ws


async def ws_entry(req):
    # chặn trang web khác mở kết nối hộ người chơi
    origin = req.headers.get("Origin")
    allow = os.environ.get("BG_ORIGIN", "").split(",")
    if origin and origin.split("://")[-1] != req.host and origin not in allow:
        raise web.HTTPForbidden()
    marker = object()
    req.app["ws"].add(marker)
    try:
        return await ws_handler(req)
    finally:
        req.app["ws"].discard(marker)


@web.middleware
async def nocache(req, handler):
    r = await handler(req)
    if not isinstance(r, web.WebSocketResponse) and not req.path.startswith("/audio"):
        r.headers["Cache-Control"] = "no-cache"
    return r


async def index(_):
    return web.FileResponse(os.path.join(ROOT, "index.html"))


def make():
    app = web.Application(middlewares=[nocache])
    app["ws"] = set()
    app.router.add_get("/", index)
    app.router.add_get("/index.html", index)
    app.router.add_get("/ws", ws_entry)
    for d in PUBLIC:
        app.router.add_static("/" + d, os.path.join(ROOT, d))
    return app


if __name__ == "__main__":
    port = int(os.environ.get("PORT") or (sys.argv[1] if len(sys.argv) > 1 else 8770))
    web.run_app(make(), host=os.environ.get("HOST", "127.0.0.1"), port=port)
