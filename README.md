# BG – Bóng Đấu
Game web đấu bóng 3v3: **Cửa hàng → Gacha 3 bóng → chọn 3 tiến hóa mỗi bóng → đánh theo vòng**. Thắng 3 vòng trước là thắng trận.

## Chạy
```
pip install -r requirements.txt
python server.py
```
Mở http://localhost:8770. Thử online một mình: mở hai tab, cùng bấm "Đấu online".

## Đưa lên mạng
Phần online cần một máy chạy được Python (GitHub Pages chỉ chạy được "Đấu với máy").
- Lệnh chạy: `python server.py`, biến môi trường `HOST=0.0.0.0` và `PORT` do nhà cung cấp cấp.
- Nếu để giao diện ở tên miền khác server: mở game với `?server=wss://dia-chi-server/ws` và đặt `BG_ORIGIN=https://ten-mien-giao-dien` cho server.

## Cấu trúc
| File | Việc |
|---|---|
| `js/heroes.js` | Tướng, tiến hóa, vật phẩm. Số trong `P` dùng cho cả luật lẫn mô tả |
| `js/sim.js` | Lõi trận đấu, tất định theo seed |
| `js/render.js`, `js/art.js` | Vẽ sân, hiệu ứng va chạm, hình tướng |
| `js/audio.js`, `audio/` | Âm thanh tổng hợp, nhạc CC0 (xem `audio/CREDITS.md`) |
| `js/game.js`, `js/net.js` | HUB, shop, gacha, tiến hóa, online |
| `server.py` | Ghép trận, phòng, tính điểm |
| `tools/balance.html` | Mở qua server, gõ `await bal(4000)` ở console để đo tỉ lệ thắng |
| `tools/test_server.py` | Kiểm tra server |

## Thêm tướng
1. Thêm mục vào `HEROES` trong `js/heroes.js`. 2. Thêm luật vào `js/sim.js`. 3. Thêm mặt vào `D` trong `js/art.js`. 4. Thêm tên vào `HEROES` trong `server.py`. 5. Chạy `bal()`.

## Khác với TUONG_MAU.md
Số trong bản mẫu cho trận quá lệch, nên đã chỉnh theo hàng nghìn trận mô phỏng: Dame gốc của các tướng (trừ Classic) là 2–4 thay vì 1, Classic tăng 0.45 mỗi lần chạm thay vì 2, Elara bắn mỗi 1.4s và có 90 máu. Bóng bị hút nhẹ về phía địch để va chạm liên tục. Từ giây 32 sát thương tăng dần để trận luôn kết thúc.

## Giới hạn hiện tại
Shop, gacha và kết quả tính ở máy người chơi. Server kiểm tra đội hình đúng dạng và so kết quả hai bên, nhưng chưa chặn được người sửa code để tự cho mình 3★. Cần chuyển kinh tế lên server trước khi làm xếp hạng nghiêm túc.
