"""Server BG: phục vụ file game + ghép trận 1v1 online qua WebSocket.
Chạy: python server.py [cổng] [--lan]   (--lan: cho điện thoại cùng Wi-Fi vào)"""
import asyncio, json, os, random, re, secrets, socket, sys, time
from aiohttp import web, WSMsgType

ROOT = os.path.dirname(os.path.abspath(__file__))
PREP_TIME, NEXT_TIME, WIN_ROUNDS, GRACE = 80, 50, 3, 25   # GRACE: số giây chờ người rớt mạng quay lại
START_GOLD, ROUND_GOLD, MAX_ITEMS = 6, 8, 3       # phải khớp js/game.js
HEROES = {"classic", "elara", "valerius", "koda", "ignatius", "florian",
          "roxie", "alice", "lyra", "borg", "aria", "zero", "wukong", "boran", "ariston",
          "kip", "kazuki", "tsukiyo", "ryoma", "mirage", "phong", "harika", "hakari", "dracula", "batter",
          "tesla", "loi", "mira", "seren", "rinne", "aurelia",
          "death", "victoria", "gideon", "percy", "vector", "raven",
          "rannata", "july", "kurena", "mochi",
          "jack", "clint", "theron", "caelus", "galo", "luca", "dahlia"}
ITEMS = {"edge": 5, "armor": 2, "boots": 2, "fang": 3, "spring": 2, "hourglass": 2, "ward": 2, "glove": 3,
         "thorn": 3, "potion": 3, "ice": 2, "rage": 3, "flint": 3, "stud": 2, "crack": 3, "tar": 2,
         "metro": 2, "coil": 3, "drum": 3, "frost": 4, "sun": 3, "seed": 2, "oil": 2, "chainx": 3,
         "guard": 2, "horn": 3, "jade": 3, "scroll": 3, "quiver": 3, "ricochet": 3, "shard": 4, "bell": 3,
         "anchor": 3, "grease": 2, "lens": 2, "cape": 3, "clear": 3, "calm": 2, "magnet": 2, "smoke": 2,
         "crown": 7, "heart": 6, "void": 7, "storm": 6}
LEGEND, LEG_ROUND = {"crown", "heart", "void", "storm"}, 3   # huyền thoại: từ hiệp 3, mỗi bóng 1 món
PUBLIC = ("js", "css", "audio", "tools", "pwa")
MAX_CONN = 500                                    # chặn quá tải trên máy chủ miễn phí
queue, rooms, tokens, conns = [], {}, {}, set()


class Player:
    def __init__(self, ws):
        self.ws, self.name, self.match, self.room = ws, "Khách", None, None
        self.token, self.log, self.gone = None, [], None

    async def raw(self, m):
        if self.ws and not self.ws.closed:
            try:
                await asyncio.wait_for(self.ws.send_json(m), 5)
            except (ConnectionError, RuntimeError, asyncio.TimeoutError):
                pass

    async def send(self, **m):
        """Tin trong trận được đánh số và giữ lại để gửi bù khi người chơi nối lại."""
        if self.token:
            m["n"] = len(self.log) + 1
            self.log.append(m)
        await self.raw(m)


def valid_ball(b, rnd):
    """1 bóng, 3 tiến hóa, tối đa 3 trang bị khác nhau, không đắt hơn số vàng có thể kiếm được tới vòng này."""
    if not isinstance(b, dict):
        return None
    h, ev, items, aim = b.get("h"), b.get("ev"), b.get("items"), b.get("aim")
    if type(aim) is not int or not 0 <= aim < 3600:     # hướng phóng, tính bằng phần mười độ
        return None
    if not isinstance(h, str) or h not in HEROES:
        return None
    if not isinstance(ev, list) or len(ev) != 3 or any(type(x) is not int or x not in (0, 1, 2) for x in ev):
        return None
    if not isinstance(items, list) or len(items) > MAX_ITEMS or any(not isinstance(x, str) or x not in ITEMS for x in items):
        return None
    if len(set(items)) != len(items) or sum(ITEMS[x] for x in items) > START_GOLD + ROUND_GOLD * (rnd - 1):
        return None
    if len(LEGEND & set(items)) > (rnd >= LEG_ROUND):
        return None
    return {"h": h, "ev": ev, "items": items, "aim": aim}


def valid_state(s):
    """Trạng thái bóng thắng, mang sang hiệp sau."""
    if not isinstance(s, dict) or type(s.get("hp")) not in (int, float) or not 0 < s["hp"] <= 400:
        return None
    return {"hp": s["hp"], "used": s.get("used") is True, "phx": s.get("phx") is True}


class Match:
    """Mỗi bên một đội 3 bóng, đánh lần lượt 1v1. Bóng thắng ở lại sân với số máu còn lại; điểm = số bóng địch đã hạ."""
    def __init__(self, a, b):
        self.p, self.score, self.round = [a, b], [0, 0], 0
        self.balls, self.res, self.over, self.timer = [None, None], [None, None], False, None
        self.live, self.dead = [None, None], [set(), set()]
        for p in self.p:
            p.match, p.token, p.log = self, secrets.token_urlsafe(18), []
            tokens[p.token] = p

    async def both(self, **m):
        await asyncio.gather(*(p.send(**m) for p in self.p))

    async def start(self):
        for i, p in enumerate(self.p):
            await p.send(t="match", side=i, foe=self.p[1 - i].name, token=p.token)
        await self.prep()

    def arm(self, sec, fn):
        if self.timer:
            self.timer.cancel()
        self.timer = asyncio.get_running_loop().call_later(sec, lambda: asyncio.ensure_future(fn()))

    async def prep(self):
        self.round += 1
        self.balls, self.res = [None, None], [None, None]
        sec = PREP_TIME if self.round == 1 else NEXT_TIME
        await self.both(t="prep", round=self.round, sec=sec, score=list(self.score))
        self.arm(sec + 12, self.late)

    async def late(self):
        """Hết giờ mà chưa chọn xong → xử thua cả trận."""
        miss = [i for i in (0, 1) if self.balls[i] is None]
        if miss and not self.over:
            await self.finish(-1 if len(miss) == 2 else 1 - miss[0], "timeout")

    async def ball(self, i, b, rnd):
        if self.over or rnd != self.round or self.balls[i]:
            return
        b = valid_ball(b, self.round)
        if not b or b["h"] in self.dead[i]:
            return
        if self.live[i]:                       # bóng còn sống phải ở lại sân, giữ nguyên tiến hóa và máu
            if b["h"] != self.live[i]["h"]:
                return
            b.update(self.live[i])
        self.balls[i] = b
        await self.p[1 - i].send(t="foeready")
        if all(self.balls):
            await self.both(t="fight", seed=random.getrandbits(32), balls=self.balls, round=self.round)
            self.arm(150, self.stuck)

    async def stuck(self):
        if not self.over and None in self.res:
            got = [r for r in self.res if r]
            await (self.settle(got[0]["w"], got[0]["s"]) if got else self.finish(-1, "timeout"))

    async def result(self, i, w, h, rnd, st):
        if self.over or rnd != self.round or not all(self.balls) or self.res[i] or type(w) is not int or w not in (-1, 0, 1):
            return
        st = valid_state(st)
        if w >= 0 and not st:
            return
        self.res[i] = {"w": w, "h": str(h)[:60], "s": st if w >= 0 else None}
        if all(self.res):
            a, b = self.res
            await self.settle(a["w"], a["s"], a != b)

    async def settle(self, w, st, desync=False):
        if desync:
            w = -1                             # hai máy lệch nhau: hiệp này không tính
        else:
            for i in (0, 1):
                b = self.balls[i]
                if i == w:
                    self.live[i] = {"h": b["h"], "ev": b["ev"], **st}
                else:
                    self.live[i] = None
                    self.dead[i].add(b["h"])
                    self.score[1 - i] += 1
        await self.both(t="scored", w=w, score=list(self.score), desync=desync)
        if max(self.score) >= WIN_ROUNDS:
            await self.finish(-1 if self.score[0] == self.score[1] else int(self.score[1] > self.score[0]), "score")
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
        await self.both(t="over", w=w, why=why, score=list(self.score))
        for p in self.p:
            p.match = None
            if p.gone:
                p.gone.cancel()
                p.gone = None
            # giữ kết quả thêm một lúc cho người đang rớt mạng xem lại
            asyncio.get_running_loop().call_later(GRACE, tokens.pop, p.token, None)

    async def drop(self, p):
        """Rớt mạng: chờ GRACE giây rồi mới xử thua."""
        i = self.p.index(p)
        await self.p[1 - i].send(t="foegone", sec=GRACE)
        p.gone = asyncio.get_running_loop().call_later(GRACE, lambda: asyncio.ensure_future(self.finish(1 - i, "quit")))


def leave(p):
    if p in queue:
        queue.remove(p)
    if p.room:
        rooms.pop(p.room, None)
        p.room = None


def fresh(p):
    """Bắt đầu tìm trận mới: bỏ thẻ của trận cũ."""
    leave(p)
    p.token, p.log = None, []


async def resume(ws, m):
    p = tokens.get(m.get("token")) if isinstance(m.get("token"), str) else None
    seen = m.get("seen")
    if not p or type(seen) is not int or seen < 0:
        await ws.send_json({"t": "lost"})
        return None
    old, p.ws = p.ws, ws
    if p.gone:
        p.gone.cancel()
        p.gone = None
        if p.match:
            await p.match.p[1 - p.match.p.index(p)].send(t="foeback")
    if old is not ws and not old.closed:
        asyncio.ensure_future(old.close())
    await p.raw({"t": "resumed"})
    for x in p.log[seen:]:
        await p.raw(x)
    return p


async def ws_handler(req):
    ws = web.WebSocketResponse(heartbeat=10, max_msg_size=8192)
    await ws.prepare(req)
    conns.add(ws)
    p, allow, last = Player(ws), 30.0, time.monotonic()
    try:
        async for msg in ws:
            if msg.type != WSMsgType.TEXT:
                break
            now = time.monotonic()
            allow, last = min(30.0, allow + (now - last) * 10), now
            allow -= 1
            if allow < 0:
                break
            try:
                m = json.loads(msg.data)
            except ValueError:
                continue
            if not isinstance(m, dict):
                continue
            t = m.get("t")
            if t == "resume" and not p.match:
                leave(p)
                p = await resume(ws, m) or p
            elif t == "hello":
                p.name = re.sub(r"[^\w \-]", "", str(m.get("name", "")))[:14].strip() or "Khách"
            elif t == "queue" and not p.match:
                fresh(p)
                if queue:
                    await Match(queue.pop(0), p).start()
                else:
                    queue.append(p)
                    await p.send(t="queued")
            elif t == "create" and not p.match:
                fresh(p)
                code = "".join(random.choices("ABCDEFGHJKMNPQRSTUVWXYZ23456789", k=5))
                rooms[code], p.room = p, code
                await p.send(t="room", code=code)
            elif t == "join" and not p.match:
                host = rooms.get(str(m.get("code", "")).upper().strip())
                if not host or host is p:
                    await p.raw({"t": "err", "m": "Không tìm thấy phòng này"})
                else:
                    fresh(p)
                    leave(host)
                    await Match(host, p).start()
            elif t == "cancel":
                leave(p)
            elif p.match:
                i = p.match.p.index(p)
                if t == "ball":
                    await p.match.ball(i, m.get("ball"), m.get("round"))
                elif t == "result":
                    await p.match.result(i, m.get("w"), m.get("h"), m.get("round"), m.get("s"))
                elif t == "quit":
                    await p.match.finish(1 - i, "quit")
    finally:
        conns.discard(ws)
        if p.ws is ws:                     # nếu đã nối lại bằng kết nối khác thì bỏ qua
            leave(p)
            if p.match:
                await p.match.drop(p)
    return ws


async def ws_entry(req):
    # chặn trang web khác mở kết nối hộ người chơi
    origin = req.headers.get("Origin")
    if origin and origin.split("://")[-1] != req.host and origin not in os.environ.get("BG_ORIGIN", "").split(","):
        raise web.HTTPForbidden()
    if len(conns) >= MAX_CONN:
        raise web.HTTPServiceUnavailable()
    return await ws_handler(req)


async def health(_):
    """Nhà cung cấp dùng để kiểm tra; game gọi trước để đánh thức máy chủ đang ngủ."""
    return web.Response(text="ok")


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
    app.router.add_get("/", index)
    app.router.add_get("/index.html", index)
    app.router.add_get("/ws", ws_entry)
    app.router.add_get("/health", health)
    for d in PUBLIC:
        app.router.add_static("/" + d, os.path.join(ROOT, d))
    return app


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("192.0.2.1", 9))        # không gửi gì, chỉ hỏi hệ điều hành dùng card mạng nào
        return s.getsockname()[0]
    except OSError:
        return "?"
    finally:
        s.close()


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    args = [a for a in sys.argv[1:] if a != "--lan"]
    lan = "--lan" in sys.argv
    port = int(os.environ.get("PORT") or (args[0] if args else 8770))
    print(f"PC này:      http://localhost:{port}")
    if lan:
        print(f"Điện thoại:  http://{lan_ip()}:{port}   (cùng Wi-Fi)")
    web.run_app(make(), host=os.environ.get("HOST", "0.0.0.0" if lan else "127.0.0.1"), port=port, print=None, shutdown_timeout=5)
