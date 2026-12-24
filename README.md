# BG – Bóng Đấu
Game web đấu bóng **1v1**, điện thoại và PC đấu chung.

**Gacha ra đội 3 bóng → mỗi hiệp: mua trang bị → kéo chọn hướng phóng → đánh 1v1.**
- Trên sân luôn 1 đấu 1. Bóng thắng ở lại với số máu và tiến hóa đang có. Bóng vỡ bị loại, bạn chọn bóng kế và 3 tiến hóa cho nó. Hết 3 bóng là thua.
- Sân rộng 1250. Bo thu hai nấc: giây 8 còn 850, giây 16 còn 480 (nhỏ nhất). Khung đứt màu đỏ báo trước chỗ sắp thu.

Có 48 tướng và 6 phù thủy. Mở **Sổ tay tướng** để xem nội tại, lọc theo nhóm, hoặc bấm **Xem đánh thử**. Sảnh chỉ có vài bóng rơi rồi tan biến cho nhẹ máy.

| Nhóm | Tướng |
|---|---|
| Khởi đầu | Classic, Elara, Valerius, Koda, Florian, Ignatius |
| Kỳ tài | Roxie, Alice, Lyra, Borg, Aria, Zero |
| Nộ | Wukong, Boran, Ariston |
| Nội năng | Kip, Kazuki, Tsukiyo |
| Combo | Ryoma, Mirage, Thanh Phong |
| Săn mồi | Harika, Hakari, Dracula, Batter |
| Sấm sét | Tesla, Lôi Minh |
| Phép thuật | Mira, Seren, Rinne, Aurelia, Kurena, Mochi |
| Kẻ đặt cược | Death, Victoria, Gideon, Percy, Dr. Vector, Raven |
| Thiết lập & Gọi | Rannata, July |
| Lối riêng | Jack, Clint, Theron, Dr. Caelus, Galo, Dahlia, Luca |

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

## Chơi online
Giao diện chạy trên GitHub Pages: https://luoidacten.github.io/BG/. Không cần máy chủ: **một trong hai máy kiêm luôn máy chủ** (`js/peer.js`).
- **Đấu online**: ai vào trước thì máy người đó làm chủ trận, người sau nối thẳng tới.
- **Phòng bạn bè**: máy tạo phòng làm chủ, gửi mã 5 ký tự cho bạn.
- Hai máy tìm thấy nhau nhờ dịch vụ công cộng miễn phí của PeerJS, sau đó tin trong trận đi thẳng máy tới máy (WebRTC). Hai bên và dịch vụ này thấy địa chỉ IP của nhau, như mọi kết nối trực tiếp.
- Máy khách rớt mạng có 25 giây để nối lại. Máy chủ trận thoát hẳn thì khách được xử thắng.
- Có mạng (thường là 4G hoặc mạng công ty) không cho nối thẳng, game sẽ báo. Khi đó dùng chung Wi-Fi hoặc đổi mạng.
- Máy làm chủ tự tính điểm nên không chống gian lận được như máy chủ riêng.

Thử trên máy mình: `http://localhost:8770/?p2p=1` ở hai tab. Không thêm `?p2p=1` thì đi qua `server.py`.

## Máy chủ riêng (khi cần)
Cấu hình sẵn cho **Render** gói Free (`render.yaml`).

### Tạo máy chủ (làm một lần)
1. Đăng ký ở https://render.com, chọn đăng nhập bằng GitHub.
2. Mở https://render.com/deploy?repo=https://github.com/luoidacten/BG rồi bấm **Apply**.
3. Chờ trạng thái **Live**, mở địa chỉ Render cấp kèm `/health` (ví dụ `https://bg-bong-dau.onrender.com/health`), thấy chữ `ok` là được.
4. Điền `BG_SERVER='wss://bg-bong-dau.onrender.com/ws'` (theo địa chỉ thật) trong `js/net.js` rồi đẩy lên GitHub. Điền rồi thì trang Pages dùng máy chủ thay cho đấu trực tiếp.

Từ đó mỗi lần đẩy lên nhánh `main`, Render tự cập nhật máy chủ (trận đang đánh lúc đó sẽ bị ngắt).

### Giới hạn của gói Free
- 15 phút không ai chơi thì máy chủ ngủ, người vào kế tiếp chờ khoảng 1 phút. Game tự đánh thức khi mở trang và báo khi đang chờ.
- 750 giờ chạy mỗi tháng, đủ cho một máy chủ chạy cả tháng. Render có thể khởi động lại bất cứ lúc nào, trận đang đánh sẽ mất.

### Chỗ khác
Nơi nào chạy được Python cũng được: lệnh `python server.py`, biến môi trường `HOST=0.0.0.0`, `PORT` do nhà cung cấp cấp, `BG_ORIGIN=https://ten-mien-giao-dien`. Thử nhanh bằng `?server=wss://dia-chi/ws`.

## Cấu trúc
| File | Việc |
|---|---|
| `js/heroes.js`, `js/heroes3.js`, `js/heroes5.js`, `js/heroes6.js`, `js/heroes8.js`, `js/heroes9.js`, `js/heroesw.js` | Tướng, tiến hóa, vật phẩm. Số trong `P` dùng cho cả luật lẫn mô tả |
| `js/sim.js` | Lõi trận đấu, tất định theo seed |
| `js/sim3.js` | Luật 10 tướng mới (bảng `RULE`) và hệ dùng chung: hướng mặt, vùng cảnh báo, Đánh Văng, Bám, Ngủ |
| `js/sim5.js` | Luật 6 tướng đợt 5 và hệ mới: vật thể cắm, hóa sét, Ngọc Linh Hồn và Phù Thủy, Ngưng Thời, Tua lại, tường kiếm |
| `js/sim6.js` | Luật 6 tướng đợt 6 và hệ mới: điểm ngọt cán/mũi của vũ khí quay, tia tức thời, gãy vũ khí |
| `js/sim8.js` | Luật 4 tướng đợt 8 và hệ mới: hóa bóng khác (`morph`), Gọi (đường cảnh báo rồi đàn chạy), dải sàn, vật cản tròn, ray và tàu |
| `js/simw.js` | Luật 6 phù thủy |
| `tools/stamp.py` | Gắn mã phiên bản vào js/css trong `index.html`. Chạy trước mỗi lần commit có sửa js hoặc css, nếu không trình duyệt dễ trộn file cũ với file mới |
| `js/sim9.js` | Luật 7 tướng đợt 9 và hệ mới: vật triệu hồi đổi phe (`steal9`), đoán trước đường bay (`ahead9`), cải trang (`mask9`) |
| `js/simr.js`, `js/renderr.js` | Roxie và robot T-Zero: luật và hình vẽ |
| `js/render.js`, `js/render3.js`, `js/render5.js`, `js/render6.js`, `js/render8.js`, `js/render9.js`, `js/renderw.js`, `js/art.js`, `js/art3.js`, `js/art5.js`, `js/art6.js`, `js/art8.js`, `js/art9.js`, `js/artw.js` | Vẽ sân, hiệu ứng va chạm, hình tướng |
| `js/audio.js`, `audio/` | Âm thanh tổng hợp, nhạc CC0 (xem `audio/CREDITS.md`) |
| `js/game.js`, `js/net.js` | HUB, shop, gacha, tiến hóa, online |
| `js/peer.js` | Đấu trực tiếp hai máy, luật ghép trận dịch từ `server.py` |
| `server.py` | Ghép trận, phòng, tính điểm |
| `render.yaml`, `.python-version` | Cấu hình máy chủ online trên Render |
| `tools/balance.html` | Mở qua server, gõ `await bal(4000)` ở console để đo tỉ lệ thắng |
| `tools/test_server.py` | Kiểm tra server |

## Thêm tướng
1. Thêm mục vào `js/heroes3.js` và tên vào một nhóm trong `GROUPS`. 2. Thêm luật `R.ten` trong `js/sim3.js`. 3. Thêm mặt trong `js/art3.js`, vũ khí và đạn trong `js/render3.js`. 4. Thêm tên vào `HEROES` trong `server.py`. 5. Chạy `bal()`.

## Trang bị
44 món, đeo tối đa 3. Mỗi món có chỉ số và một nội tại. Có các loại: Cơ bản, Hàng A/B/C (ăn theo nhánh tiến hóa), Hệ riêng, Khắc chế, Huyền thoại.

- Mỗi lượt shop bày 5 món, ít nhất 1 món hợp đội (nhãn xanh "Hợp"). Bán lại được nửa giá.
- Huyền thoại chỉ hiện từ hiệp 3 (10% mỗi lượt), mỗi bóng đeo 1 món.
- Nội tại Hệ riêng không chạy với bóng khác hệ, chỉ số thì vẫn có.
- Dữ liệu và luật ở `js/items.js`, chỗ gọi luật ở `js/sim.js` và `js/sim3.js`, hình ở `js/itemart.js`, hiệu ứng trên bóng ở `FX.item` trong `js/render3.js`. Thêm món mới thì thêm cả giá vào `ITEMS` trong `server.py`.

## Nhịp trận
Bóng nảy nhanh (`SPEED`), va nhau bật mạnh (`KICK`), mỗi cú gây ít Dame. Trận 1v1 khoảng 33 giây. Từ giây 48 (`RAMP`) sát thương tăng dần.

## Khác với TUONG_MAU.md
Số trong bản mẫu cho trận quá lệch, nên đã chỉnh theo hàng nghìn trận 1v1 mô phỏng (số hiện tại nằm trong `js/heroes.js`):
- Dame gốc của các tướng khác 1, xem `js/heroes.js`; Classic tăng khoảng 0.1 mỗi lần chạm thay vì 2.
- **Elara:** mỗi loạt bắn xong, loạt sau thêm 1 mũi, tối đa cộng thêm 2 mũi + Dame cộng thêm. Địch ở ngay trước mặt thì lướt lùi và bắn tên băng làm chậm, hồi 6s. A2, A3, B1, B2, C1 đổi theo.
- **Florian:** hoa ở gần tự bay về Florian, nhặt được thì tụ lực 0.3s rồi Đâm Lao xuyên qua địch (bản mẫu là lao tới chỗ hoa).
- **Bóng chỉ nảy thẳng.** Muốn tự bẻ hướng về phía địch phải chọn tiến hóa có dòng Truy Đuổi (danh sách `HUNT` trong `js/heroes3.js`). Florian Vườn Hoa bẻ hướng tới hoa, Roxie Nam Châm tới bánh răng, T-Zero tới địch. Từ giây 48 sát thương tăng dần, từ giây 65 hai bên mất máu dần để trận luôn kết thúc.
- Bỏ hệ thống sao vì shop không còn bán bóng.

## Khác với TUONG_DOT2.md
Luật giữ theo bản thiết kế, số đã chỉnh qua mô phỏng (xem `js/heroes.js`). Khác đáng kể:
- **Aria** là tinh linh, Oktava là Hộ Vệ Nốt Nhạc. Hai bóng nối bằng dây thun: Hộ Vệ tự nảy, dây căng quá thì giật hai bóng về nhau và nổ (`elastic` trong `js/sim.js`). Đủ 3 nốt thì phóng cả 3 nốt vừa dùng thành sóng âm xuyên thấu, thay cho Bản Nhạc theo màu nhiều nhất.
- Dame gốc cao hơn (Zero 5.3) vì sân rộng nên ít chạm hơn.
- Roxie và T-Zero làm lại theo `ROXIE_làm lại.md` (luật ở `js/simr.js`). Lúc lái, `hp/max` của bóng là của robot, máu Roxie cất trong `b.pil` và trả lại nguyên vẹn. Số khác bản thiết kế sau mô phỏng (bản đúng số thiết kế thắng 85%):
  - Dame 3.37 → 2.52, mảnh miễn phí 8s → 10s, mỗi lần sửa robot 8 → 6, Khai Tâm ×2.5 → ×1.8, Pháo Kích ×0.7 → ×0.9, tầm Nam Châm 320 → 440.
  - Buồng Lái: máu 45 → 28, Đấm ×1.6 → ×1.1, tự hủy ×2 → ×1. Tự Hành: máu 38 → 64 và tăng theo máu trang bị, Đấm ×1.1 → ×1.7, Che Chắn tầm 130 → 200, hồi 2.5s → 1s; hưởng tốc của Roxie, đòn của nó hút máu về cho Roxie. Cyborg: tay ×1.5 → ×1.35, giáp 14 → 10.
- Alice: đủ 100 Náo Nhiệt thì sinh ngay một bóng giả.
- Borg: Đấu Trường La Mã chỉ mở khi địch ở gần.
- Zero: Đạn Nổ nổ lan khi chạm tường, trúng thẳng thì thêm 20% sát thương.

## Vũ khí quay quanh và thanh Nộ
- Valerius, Wukong, Boran, Ariston dùng chung một hệ vũ khí (`arms`, `weapons`, `armHit` trong `js/sim.js`). Hai vũ khí địch chạm nhau thì cả hai đảo chiều quay.
- Khác với TUONG_DOT3.md: Dame gốc cao hơn vì sân rộng; Khí Ấn tồn tại 15s; đủ 100 Côn Thức thì cú kế luôn gắn Khí Ấn; Trực Thích thúc về phía địch; Ariston trúng đạn cũng tích Đức Tin; Liệt Đao tính trong 3.2s; Boran gây thêm sát thương khi đóng băng địch và khi Cuồng Phong.
- Florian đang Đâm Lao không bị vũ khí quay chém.

## Khác với TUONG_DOT3.md và TUONG_MOI_DOT4.md
Luật giữ theo thiết kế, số đã chỉnh qua mô phỏng (xem `js/heroes3.js`). Khác đáng kể:
- **Thanh Phong:** chạm tường kéo thước gió 5, chạm địch đẩy 20, vì sân rộng nên chạm tường nhiều hơn hẳn.
- **Dracula, Koda (Cắn Giữ):** khi đang bám thì trườn dần ra sau lưng nạn nhân. Nạn nhân phải bật tường nhanh mới đập được kẻ bám.
- **Kip:** khi vừa dịch chuyển chỉ chịu nửa sát thương chạm. Vòm Xoáy gây thêm sát thương.
- **Hakari, Song Kiếm:** chém cả sau lưng và cứ nhát trúng thứ 2 thì chém kép.
- **Batter:** Thế Gậy ngắn hơn (2.2s), hết giờ mà địch chưa vào tầm thì chờ thêm tối đa 1s.
- **Harika:** Trảm Rộng, Phán Quyết và Kiếm Phản mạnh hơn bản thiết kế.
- **Đánh Văng:** bay với tốc độ 1400, miễn nhiễm lại 1.5s sau khi hết bay.
- **Koda:** Mùi Máu Tươi được thay bằng Cắn Giữ.
- Sửa kèm: Ignatius Dịch Chuyển nổ ở chỗ cũ, Zero Nhảy Lùi có thêm giáp, Borg Nổi Điên tăng cả Dame.
- Chưa làm: Bạch Diệp và Joker (phụ lục đợt 3).

## Đợt 5: Sấm Sét và Thiếu Nữ Phép Thuật
Luật theo TUONG_DOT5.md, số đã chỉnh qua mô phỏng (xem `js/heroes5.js`). Khác đáng kể với bản thiết kế:
- **Ô Uế:** mỗi 1% máu mất tăng 1.9 (thay vì 1); Hạt Thanh Tẩy mọc mỗi 10s, tự tan sau 6s, xóa 20. Để nguyên số gốc thì gần như không trận nào hóa phù thủy.
- **Phù thủy** là bóng riêng từ đợt 8, xem phần dưới.
- **Mira:** các tia nhỏ xòe ra rồi chụm ngược lại, vì đấu 1v1 không có địch thứ hai để trúng.
- **Rinne:** nghỉ ít nhất 1s giữa hai lượt chém từ tường sân. Vô Ảnh Bộ giảm nhẹ Dame, Không Hối Tiếc thêm Dame.
- **Aurelia:** Loạt Đạn cần 4 súng, Hỏa Mai Tự Ngắm bắn đón đầu.
- **Seren:** Vòng Lặp Vô Tận hồi trong khoảng 15–24% máu, Bước Thời Gian thêm sát thương.
- **Tesla:** Siêu Dẫn tối đa 5 cột.
- Hai phù thủy cùng lúc thì dùng kết giới của người hóa sau.

## Giới hạn hiện tại
Gacha, vàng và kết quả tính ở máy người chơi. Server kiểm tra trang bị không vượt số vàng có thể kiếm được và so kết quả hai bên, nhưng chưa chặn được người sửa code để tự chọn 3 bóng. Cần chuyển gacha lên server trước khi làm xếp hạng nghiêm túc.

## Đợt 6: Kẻ Đặt Cược
Luật theo TUONG_DOT6.md, độ dài đổi sang sân 1000, số đã chỉnh qua mô phỏng (xem `js/heroes6.js`). Khác đáng kể với bản thiết kế:
- **Death:** Lưỡi Kéo Tàn Phế làm móc gây ×1.4 Dame; Xoay Liềm chém nhẹ hơn.
- **Victoria:** lính hưởng một phần máu và gấp đôi Dame cộng thêm của trang bị; Quân Đội Thép hồi lính sau 4s.
- **Gideon:** Cán Kiếm gây một phần sức mũi kiếm; Chém Gãy Thần Binh thêm 20% sát thương mũi kiếm để vẫn có ích khi địch không cầm vũ khí quay.
- **Percy:** Mũi Xuyên thêm sát thương vì đấu 1v1 ít khi có bóng phía sau.
- **Dr. Vector:** Laser Gấp Khúc bật ngược về phía địch; Ổ Mở Rộng 20 phát.
- **Raven:** Dame cộng thêm của trang bị tính ×3 cho phát tỉa; trong Bom Khói tỉa mạnh hơn.

## Đợt 8 và phù thủy
Luật theo TUONG_DOT8.md và PHU_THUY.md. Khi Ô Uế đầy, thiếu nữ biến hẳn thành một bóng khác tới hết hiệp, hồi thêm 35% máu, giữ trang bị và ô tiến hóa. Thiếu nữ yếu hơn trước, phù thủy là lúc lật kèo. Thắng hiệp thì trở lại thiếu nữ, máu quy đổi theo phần trăm. Mỗi ô tiến hóa có hai mặt, xem ở màn chọn hoặc sổ tay. Khác đáng kể với bản thiết kế:
- Chiêu hàng C của phù thủy ra lần đầu sau 1.5–4.5s kể từ lúc hóa, vì phù thủy thường chỉ sống 4–14s.
- **July:** Đường Hội Tụ bám theo địch tới 0.4s cuối. **Rannata:** Tuyến Ngắn cho tàu chạy 5 lượt.
- **Kurena:** Một Mình Chiến Đấu có thêm Dame. **Thiên Đường Đen:** Sa Ngã có thêm sát thương.
- Đổi ô cũ: Gideon C1 **Nhất Kiếm Đoạn Sân**, Raven C3 **Lông Quạ**, Percy B1 **Lưới Bẫy**.

## Đợt 9
Luật theo TUONG_DOT9.md, số đã chỉnh qua mô phỏng (xem `js/heroes9.js`). Khác đáng kể với bản thiết kế:
- **Luca** là chàng trai trẻ, không để ria mép. Dấu nhận biết lúc cải trang là mũ sân khấu và ngôi sao trên má.
- **Dahlia:** vật bị cướp chỉ còn 40% sức, đổi phe 5s, mỗi lần cướp cách nhau 6s, tối đa 2 rối. Vẫn khắc chế tướng triệu hồi mạnh hơn mức 60–65% của bản thiết kế: Alice và Luca gần như luôn thua cô.
- **Dr. Caelus:** vòng đoán đúng cũng kích trang bị như một lần chạm địch.
- Dame cộng thêm của trang bị nhân riêng theo tướng (`dx` trong `P`): Caelus ×2, Mira ×1.8, Aurelia ×1.4, Florian và Ignatius ×0.6.

Cân bằng 1v1: 48 tướng nằm trong khoảng 43–62% (8.400 trận, không trang bị). Từng cặp đấu chênh nhiều hơn, vì có tướng khắc chế nhau.
