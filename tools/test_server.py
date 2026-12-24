"""Kiểm tra server: python tools/test_server.py (tự mở server ở cổng riêng)"""
import asyncio, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server
from aiohttp import ClientSession, web, WSServerHandshakeError

U = "http://127.0.0.1:8791"
OK = {"h": "koda", "ev": [0, 1, 2], "items": ["armor", "glove"], "aim": 450}
ST = {"hp": 40.5, "used": False, "phx": False}

async def until(ws, t):
    while True:
        m = await asyncio.wait_for(ws.receive_json(), 5)
        if m["t"] == t:
            return m

async def pair(s):
    a, b = await s.ws_connect(U + "/ws"), await s.ws_connect(U + "/ws")
    await a.send_json({"t": "hello", "name": "<b>A</b>"}); await b.send_json({"t": "hello", "name": "B"})
    await a.send_json({"t": "create"}); code = (await until(a, "room"))["code"]
    await b.send_json({"t": "join", "code": code.lower()})
    ma, mb = await until(a, "match"), await until(b, "match")
    assert (ma["side"], mb["side"]) == (0, 1) and "<" not in mb["foe"]
    return a, b, ma, mb

async def main():
    js = open(os.path.join(ROOT, "js/items.js"), encoding="utf-8").read()   # giá và tên phải khớp hai bên
    assert dict((k, int(v)) for k, v in re.findall(r"(\w+):\{name:'[^']+',cost:(\d+),tag", js)) == server.ITEMS
    assert set(re.findall(r"(\w+):\{name:'[^']+',cost:\d+,tag:'Huyền thoại'", js)) == server.LEGEND
    js = open(os.path.join(ROOT, "js/heroes.js"), encoding="utf-8").read()
    js += open(os.path.join(ROOT, "js/heroes3.js"), encoding="utf-8").read()
    js += open(os.path.join(ROOT, "js/heroes5.js"), encoding="utf-8").read()
    js += open(os.path.join(ROOT, "js/heroes6.js"), encoding="utf-8").read()
    js += open(os.path.join(ROOT, "js/heroes8.js"), encoding="utf-8").read()
    js += open(os.path.join(ROOT, "js/heroes9.js"), encoding="utf-8").read()
    assert set(re.findall(r"^(\w+):\{name", js, re.M)) == server.HEROES
    import stamp                                       # quên đóng dấu thì trình duyệt trộn file cũ với file mới
    page = open(stamp.PAGE, encoding="utf-8").read()
    assert stamp.stamped(page) == page, "chạy: python tools/stamp.py"
    server.GRACE = 1.5
    r = web.AppRunner(server.make()); await r.setup(); await web.TCPSite(r, "127.0.0.1", 8791).start()
    async with ClientSession() as s:
        async with s.get(U + "/health") as q: assert q.status == 200 and await q.text() == "ok"
        for p in ("/render.yaml", "/server.py", "/.git/config", "/js/../server.py", "/js/%2e%2e/server.py", "/TUONG_MAU.md"):
            async with s.get(U + p) as q: assert q.status in (403, 404), (p, q.status)
        try:
            await s.ws_connect(U + "/ws", headers={"Origin": "https://evil.example"}); assert 0, "origin lạ lọt qua"
        except WSServerHandshakeError as e: assert e.status == 403
        os.environ["BG_ORIGIN"] = "https://ban.github.io"      # giao diện đặt ở tên miền khác
        w = await s.ws_connect(U + "/ws", headers={"Origin": "https://ban.github.io"}); assert len(server.conns) == 1
        cap, server.MAX_CONN = server.MAX_CONN, 1              # đầy chỗ thì từ chối, có người ra thì vào được
        try:
            await s.ws_connect(U + "/ws"); assert 0, "vượt giới hạn kết nối"
        except WSServerHandshakeError as e: assert e.status == 503
        await w.close(); await asyncio.sleep(.1); assert not server.conns
        server.MAX_CONN = cap
        a, b, *_ = await pair(s)                               # trận đủ 3 vòng
        for rd in (1, 2, 3):
            assert (await until(a, "prep"))["round"] == rd; await until(b, "prep")
            for bad in (None, [], {**OK, "aim": 3600}, {**OK, "aim": 1.5}, {**OK, "h": []}, {**OK, "ev": [0, 1, 7]}, {**OK, "items": {}}, {**OK, "items": ["edge"] * 2}, {**OK, "items": ["x"]},
                        {**OK, "items": ["armor", "ward", "ice", "boots"]}, *([{**OK, "items": ["edge", "fang"]}] if rd == 1 else []), *([{**OK, "items": ["heart"]}] if rd < 3 else [])):
                await a.send_json({"t": "ball", "ball": bad, "round": rd})
            await a.send_json({"t": "ball", "ball": {**OK, "h": "elara"}, "round": rd + 1})   # sai vòng
            await a.send_str("không phải json"); await a.send_json([1])
            mine = {**OK, "h": ("koda", "elara", "florian")[rd - 1]}     # A thua nên phải đổi bóng, B thắng nên giữ bóng
            if rd > 1:
                await a.send_json({"t": "ball", "ball": OK, "round": rd})                          # bóng đã vỡ
                await b.send_json({"t": "ball", "ball": {**OK, "h": "elara"}, "round": rd})        # bỏ bóng đang trụ sân
            await b.send_json({"t": "ball", "ball": {**OK, "ev": [2, 2, 2]} if rd > 1 else OK, "round": rd}); await a.send_json({"t": "ball", "ball": mine, "round": rd})
            fa, fb = await until(a, "fight"), await until(b, "fight")
            assert fa["seed"] == fb["seed"] and fa["balls"] == fb["balls"] == [mine, {**OK, **ST} if rd > 1 else OK], fa["balls"]
            await a.send_json({"t": "result", "w": 1, "h": "x", "round": rd, "s": {"hp": 9999}})     # máu bậy bị bỏ qua
            for w in (a, b): await w.send_json({"t": "result", "w": 1, "h": "x", "round": rd, "s": ST})
            assert (await until(a, "scored"))["score"] == [0, rd]
            await asyncio.sleep(1.8)                           # chờ hồi hạn mức chống spam
        o = await until(b, "over"); assert o["w"] == 1 and o["why"] == "score"
        await a.close(); await b.close()

        a, b, ma, mb = await pair(s)                           # rớt mạng giữa trận rồi nối lại
        pr = await until(a, "prep"); await b.close(); assert (await until(a, "foegone"))["sec"]
        await a.send_json({"t": "ball", "ball": OK, "round": 1})
        b = await s.ws_connect(U + "/ws"); await b.send_json({"t": "resume", "token": mb["token"], "seen": mb["n"]})
        await until(b, "resumed"); assert (await until(b, "prep"))["n"] == pr["n"]; await until(b, "foeready"); await until(a, "foeback")
        await b.send_json({"t": "ball", "ball": OK, "round": 1}); await until(b, "fight"); await until(a, "fight")
        await asyncio.sleep(2)                                 # quá GRACE mà không bị xử thua oan
        await a.send_json({"t": "result", "w": 0, "h": "1", "round": 1, "s": ST}); await b.send_json({"t": "result", "w": 1, "h": "2", "round": 1, "s": ST})
        m = await until(a, "scored"); assert m["desync"] and m["score"] == [0, 0]              # hai máy lệch kết quả
        await a.close(); o = await until(b, "over"); assert o["w"] == 1 and o["why"] == "quit"  # không quay lại → thua
        await b.close()
        c = await s.ws_connect(U + "/ws"); await c.send_json({"t": "resume", "token": "bậy", "seen": 0}); await until(c, "lost")
        await c.send_json({"t": "queue"}); await until(c, "queued"); await c.close(); await asyncio.sleep(2)
        assert not server.queue and not server.rooms and not server.tokens
        c = await s.ws_connect(U + "/ws")
        for _ in range(80):
            try: await c.send_json({"t": "x"})
            except Exception: break
        assert (await asyncio.wait_for(c.receive(), 5)).type.name in ("CLOSE", "CLOSED", "CLOSING")
    await r.cleanup(); print("Server: tất cả kiểm tra đạt")
asyncio.run(main())
