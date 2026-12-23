# BG – Bóng Đấu
Game web đấu bóng **1v1**, điện thoại và PC đấu chung.

**Gacha ra đội 3 bóng → mỗi hiệp: mua trang bị → kéo chọn hướng phóng → đánh 1v1.**
- Trên sân luôn 1 đấu 1. Bóng thắng ở lại với số máu và tiến hóa đang có. Bóng vỡ bị loại, bạn chọn bóng kế và 3 tiến hóa cho nó. Hết 3 bóng là thua.
- Sân rộng 1000, bo bắt đầu thu ở giây 6 và còn 400 ở giây 38.

Có 15 tướng: 6 tướng gốc theo `TUONG_MAU.md` và 6 tướng đợt 2 theo `TUONG_DOT2.md` (Roxie, Alice, Lyra, Borg, Aria, Zero) và nhóm Nộ của đợt 3 theo `TUONG_DOT3.md` (Wukong, Boran, Ariston). Chạm vào bóng ngoài sảnh để xem nội tại.

Shop chỉ bán trang bị, mỗi bóng đeo tối đa 3 món.

## Chạy
```
pip install -r requirements.txt
python server.py
```
Mở http://localhost:8770. Thử online một mình: mở hai tab, cùng bấm "Đấu online".

### Điện thoại đấu với PC (cùng Wi-Fi)
```
python server.py --lan
```
Mở địa chỉ "Điện thoại" mà server in ra. Nếu Windows hỏi tường lửa thì cho phép ở mạng riêng (Private).

Rớt mạng giữa trận: có 25 giây để tự nối lại, quá giờ mới bị xử thua.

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
Số trong bản mẫu cho trận quá lệch, nên đã chỉnh theo hàng nghìn trận 1v1 mô phỏng (số hiện tại nằm trong `js/heroes.js`):
- Dame gốc của các tướng (trừ Classic) khoảng 1.8–3.7 thay vì 1; Classic tăng 0.27 mỗi lần chạm thay vì 2.
- **Florian:** chạy đi nhặt hoa, nhặt được thì tụ lực 0.3s rồi Đâm Lao xuyên qua địch (bản mẫu là lao tới chỗ hoa).
- Bóng bị hút nhẹ về phía địch để va chạm liên tục. Từ giây 42 sát thương tăng dần để trận luôn kết thúc.
- Bỏ hệ thống sao vì shop không còn bán bóng.

## Khác với TUONG_DOT2.md
Luật giữ theo bản thiết kế, số đã chỉnh qua mô phỏng (xem `js/heroes.js`). Khác đáng kể:
- Dame gốc cao hơn (Aria 2.5, Zero 5.8) vì sân rộng nên ít chạm hơn.
- Roxie: đạn ụ pháo tự đuổi địch, ụ 30 máu. Khai Tâm chỉ nổ khi địch đứng gần ụ.
- Alice: đủ 100 Náo Nhiệt thì sinh ngay một bóng giả.
- Borg: Đấu Trường La Mã chỉ mở khi địch ở gần.
- Zero: Đạn Nổ nổ lan khi chạm tường, trúng thẳng thì thêm 20% sát thương.

## Vũ khí quay quanh và thanh Nộ
- Valerius, Wukong, Boran, Ariston dùng chung một hệ vũ khí (`arms`, `weapons`, `armHit` trong `js/sim.js`). Hai vũ khí địch chạm nhau thì cả hai đảo chiều quay.
- Khác với TUONG_DOT3.md: Dame gốc cao hơn vì sân rộng; Khí Ấn tồn tại 15s; đủ 100 Côn Thức thì cú kế luôn gắn Khí Ấn; Trực Thích thúc về phía địch; Ariston trúng đạn cũng tích Đức Tin; Liệt Đao tính trong 3.2s; Boran gây thêm sát thương khi đóng băng địch và khi Cuồng Phong.
- Florian đang Đâm Lao không bị vũ khí quay chém.

## Giới hạn hiện tại
Gacha, vàng và kết quả tính ở máy người chơi. Server kiểm tra trang bị không vượt số vàng có thể kiếm được và so kết quả hai bên, nhưng chưa chặn được người sửa code để tự chọn 3 bóng. Cần chuyển gacha lên server trước khi làm xếp hạng nghiêm túc.
