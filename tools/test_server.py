"""Kiểm tra server: python tools/test_server.py (tự mở server ở cổng riêng)"""
import asyncio, os, sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from aiohttp import ClientSession, web, WSServerHandshakeError

U = "http://127.0.0.1:8791"
OK = [{"h": h, "ev": [0, 1, 2], "star": 1, "item": None} for h in ("classic", "koda", "elara")]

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
    return a, b

async def main():
    r = web.AppRunner(server.make()); await r.setup(); await web.TCPSite(r, "127.0.0.1", 8791).start()
    async with ClientSession() as s:
        for p in ("/server.py", "/.git/config", "/js/../server.py", "/js/%2e%2e/server.py", "/TUONG_MAU.md"):
            async with s.get(U + p) as q: assert q.status in (403, 404), (p, q.status)
        try:
            await s.ws_connect(U + "/ws", headers={"Origin": "https://evil.example"}); assert 0, "origin lạ lọt qua"
        except WSServerHandshakeError as e: assert e.status == 403
        a, b = await pair(s)                                   # trận đủ 3 vòng
        for rd in range(3):
            assert (await until(a, "prep"))["round"] == rd + 1; await until(b, "prep")
            for bad in (None, [], [1, 2, 3], OK[:2], [OK[0]] * 3, [{**OK[0], "h": []}, *OK[1:]], [{**OK[0], "star": 9}, *OK[1:]], [{**OK[0], "ev": [0, 1, 7]}, *OK[1:]], [{**OK[0], "item": {}}, *OK[1:]]):
                await a.send_json({"t": "team", "team": bad})
            await a.send_str("không phải json"); await a.send_json([1])
            await b.send_json({"t": "team", "team": OK}); await a.send_json({"t": "team", "team": OK})
            fa, fb = await until(a, "fight"), await until(b, "fight"); assert fa == fb
            await a.send_json({"t": "result", "w": 1, "h": "x"}); await b.send_json({"t": "result", "w": 1, "h": "x"})
            assert (await until(a, "scored"))["score"] == [0, rd + 1]
            await asyncio.sleep(1.2)                           # chờ hồi hạn mức chống spam
        o = await until(b, "over"); assert o["w"] == 1 and o["why"] == "score"
        await a.close(); await b.close()
        a, b = await pair(s)                                   # hai máy lệch kết quả → không tính
        for w in (a, b): await w.send_json({"t": "team", "team": OK})
        await until(a, "fight"); await a.send_json({"t": "result", "w": 0, "h": "1"}); await b.send_json({"t": "result", "w": 1, "h": "2"})
        m = await until(a, "scored"); assert m["desync"] and m["score"] == [0, 0]
        await a.close(); o = await until(b, "over"); assert o["w"] == 1 and o["why"] == "quit"   # rớt mạng → đối thủ thắng
        await b.close()
        c = await s.ws_connect(U + "/ws"); await c.send_json({"t": "queue"}); await until(c, "queued"); await c.close(); await asyncio.sleep(.2)
        assert not server.queue and not server.rooms          # không để lại người chờ ma
        c = await s.ws_connect(U + "/ws")
        for _ in range(80):
            try: await c.send_json({"t": "x"})
            except Exception: break
        assert (await asyncio.wait_for(c.receive(), 5)).type.name in ("CLOSE", "CLOSED", "CLOSING")
    await r.cleanup(); print("Server: tất cả kiểm tra đạt")
asyncio.run(main())
