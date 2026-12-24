/* Tướng đợt 8 (TUONG_DOT8.md): Thiết Lập, Gọi và 2 thiếu nữ phép thuật. Số nằm trong P, chữ mô tả lấy từ P.
   Độ dài và tốc đạn trong file thiết kế tính theo sân 640, ở đây đã đổi sang sân 1000. Luật ở sim8.js, mặt ở art8.js, hiệu ứng ở render8.js. */
(function(G){'use strict';
const pc=x=>Math.round(x*100)+'%',H=G.HEROES,gem=G.gemText;
Object.assign(H,{
rannata:{name:'Rannata',title:'Thợ đặt ray',role:'Chốt đường bay thành ray, tàu chạy đánh thay',cost:3,c1:'#c8a060',c2:'#3a2a14',
 hp:100,spd:1.05,bounce:1,knock:1,size:.95,
 P:{dmg:3.62,touch:.6,railLife:8,railNeed:3,trainSpd:975,trainLaps:3,trainX:2.5,trainKnock:500,railSpd:.2,zapX:.17,zapTick:.25,expSpd:1.5,expX:3,stationRoot:0.9,switchN:3,switchX:2,railNeed2:2,laps2:5,twinN:2,bulletT:12,bulletWarn:.8,bulletX:6.5,netT:12,railLife2:14,driveX:1.8},
 passive:p=>['Đường Ray',`Mỗi quãng bay từ tường này sang tường kia mà không va chạm được chốt thành 1 ray, tồn tại ${p.railLife}s. Đủ ${p.railNeed} ray thì tàu xuất hiện, chạy ${p.trainLaps} lượt dọc tuyến: va địch ×${p.trainX} Dame và đẩy văng sang ngang. Bay dọc theo ray của mình +${pc(p.railSpd)} tốc. Thân chạm địch gây ${pc(p.touch)} Dame.`],
 evo:p=>[[['Ray Điện',`Địch chạm ray bị giật ${pc(p.zapX)} Dame mỗi ${p.zapTick}s.`],['Tàu Tốc Hành',`Tàu nhanh gấp ${p.expSpd} và gây ×${p.expX} Dame.`],['Ga Tàu',`Chạm địch khi nó đang đứng trên ray: trói nó vào ray ${p.stationRoot}s.`]],
  [['Ghi Chuyển Hướng',`${p.switchN} lần bị chạm: tàu đang chạy rời ray lao thẳng vào địch ×${p.switchX} Dame rồi về lại ray.`],['Tuyến Ngắn',`Đủ ${p.railNeed2} ray là có tàu, tàu chạy ${p.laps2} lượt.`],['Hai Đoàn Tàu',`Cứ ${p.twinN} tuyến hoàn thành: tuyến kế có 2 tàu chạy ngược chiều nhau.`]],
  [['Tàu Siêu Tốc',`Mỗi ${p.bulletT}s: đoàn tàu khổng lồ chạy xuyên sân theo hướng đang bay (cảnh báo ${p.bulletWarn}s), ×${p.bulletX} Dame và Đánh Văng.`],['Mạng Lưới Đường Sắt',`Sau ${p.netT}s: ray tồn tại ${p.railLife2}s, chạy được 2 tuyến cùng lúc.`],['Lái Tàu',`Có tàu thì Rannata nhảy lên lái: miễn khống chế, đi theo tàu, cú va của tàu mạnh thêm ${pc(p.driveX-1)}.`]]]},
july:{name:'July',title:'Người gọi đàn',role:'Thổi tù và, đàn sơn dương lao qua sân',cost:3,c1:'#e0c27a',c2:'#4a3216',
 hp:95,spd:1,bounce:1,knock:.9,size:.9,
 P:{dmg:5.48,touch:.6,callT:9,lines:12,onFoe:4,warn:1,gap:.15,runSpd:1560,runX:1.2,runKnock:400,leadX:3,leadStun:.5,focusX:0.7,focusLk:.4,echoX:0.5,earlyN:4,early:2.2,guardN:3,guardK:4,dustT:4,dustSl:0.5,migT:22,migLines:20,fastT:6,warn2:.6,callT2:5.8,rideX:5},
 passive:p=>['Tù Và Gọi Đàn',`Cứ ${p.callT}s thổi tù và: hiện ${p.lines} đường cảnh báo xuyên sân, ${p.onFoe} đường đi qua chỗ địch. Sau ${p.warn}s, từng con sơn dương lao dọc mỗi đường, trúng địch ×${p.runX} Dame và đẩy văng. Thân chạm địch gây ${pc(p.touch)} Dame.`],
 evo:p=>[[['Đầu Đàn',`Con đầu tiên to gấp đôi, ×${p.leadX} Dame và choáng ${p.leadStun}s.`],['Đường Hội Tụ',`Mọi đường đều đón đầu hướng bay của địch, ngắm tới ${p.focusLk}s cuối, nhưng mỗi con chỉ ${pc(p.focusX)} sức.`],['Tiếng Vọng',`Chạm tường: 1 con sơn dương lao từ đó về phía địch, ${pc(p.echoX)} Dame.`]],
  [['Gọi Sớm',`${p.earlyN} lần chạm tường: lần gọi kế đến sớm hơn ${p.early}s.`],['Đàn Hộ Vệ',`${p.guardN} lần bị chạm: ${p.guardK} con lao từ July ra ngoài, đẩy văng kẻ áp sát.`],['Lối Mòn',`Đường đàn vừa chạy để lại bụi ${p.dustT}s, làm chậm ${pc(p.dustSl)}.`]],
  [['Đại Di Cư',`Mỗi ${p.migT}s: gọi ${p.migLines} đường, đàn chạy 2 lượt.`],['Nhịp Chạy',`Sau ${p.fastT}s: gọi đàn mỗi ${p.callT2}s và cảnh báo chỉ ${p.warn2}s.`],['Cưỡi Đầu Đàn',`July cưỡi con cuối cùng sang mép sân bên kia, miễn sát thương lúc chạy, con đó húc ×${p.rideX} Dame.`]]]},
kurena:{name:'Kurena',title:'Thiếu nữ thương xích',role:'Ném móc kéo mình lao vào, giáo đốt quay',cost:3,c1:'#e8443a',c2:'#4a0f0c',witch:'kurenaW',
 hp:105,spd:1.1,bounce:1,knock:1.1,size:1,
 P:{dmg:3.03,touch:.8,spLen:90,spTurn:1.6,spHit:.7,hookR:570,hookCd:3,zip:2.5,zipX:1.5,snackT:6,snack:2,whipX:1.6,whipHit:.5,pull:900,pullX:.6,fenceN:3,fenceR:120,fenceT:2,fenceX:.8,fieldN:3,fieldWarn:.5,fieldK:6,fieldX:.8,feastN:2,feast:4,lotusT:14,lotusTaint:30,lotusWarn:.8,lotusR:120,lotusX:3.2,lotusUp:1,aloneTaint:.6,aloneX:.3,lastAt:.15,lastHp:.4},
 passive:p=>['Móc Xích',`Giáo đốt quay quanh gây ${pc(p.spHit)} Dame. Chạm tường: ném móc (hồi ${p.hookCd}s), địch ở gần thì kéo Kurena lao tới, cú chạm ×${p.zipX} Dame; không có ai thì móc sang tường đối diện. Mỗi ${p.snackT}s ăn vặt hồi ${p.snack} máu.${gem('kurenaW')}`],
 evo:p=>[[['Roi Xích',`Giáo tách thành roi dài gấp ${p.whipX}, nhưng mỗi nhát chỉ ${pc(p.whipHit)} Dame.`],['Móc Giật',`Móc trúng thì kéo địch về phía Kurena, ${pc(p.pullX)} Dame, cú chạm kế ×${p.zipX}.`],['Thương Xuyên','Cú lao bằng móc xuyên qua địch rồi bay tiếp.']],
  [['Rào Xích',`${p.fenceN} lần bị chạm: dựng rào xích quanh mình ${p.fenceT}s, địch chạm rào bị đẩy ra và nhận ${pc(p.fenceX)} Dame.`],['Thương Trận',`${p.fieldN} lần chạm tường: ${p.fieldK} ngọn giáo trồi lên quanh địch, mỗi ngọn ${pc(p.fieldX)} Dame.`],['Ăn No',`Cứ ${p.feastN} lần móc trúng: hồi ${p.feast} máu.`]],
  [['Đại Thương Hồng Liên',`Mỗi ${p.lotusT}s: giáo khổng lồ trồi lên dưới địch ×${p.lotusX} Dame, hất tung ${p.lotusUp}s. Thêm ${p.lotusTaint} Ô Uế.`],['Một Mình Chiến Đấu',`Không nhặt được Hạt Thanh Tẩy, nhưng Ô Uế tăng chậm hơn ${pc(1-p.aloneTaint)} và +${pc(p.aloneX)} Dame.`],['Hy Sinh Cuối Cùng',`Lần đầu dưới ${pc(p.lastAt)} máu: hóa phù thủy ngay với ${pc(p.lastHp)} máu.`]]]},
mochi:{name:'Mochi',title:'Thiếu nữ kèn kẹo',role:'Gọi đàn kẹo chạy qua sân, nhặt kẹo hồi máu',cost:3,c1:'#ff9ec8',c2:'#5a1e3e',witch:'mochiW',
 hp:90,spd:1.05,bounce:1,knock:.8,size:.85,
 P:{dmg:4.74,touch:.7,callT:6,lines:3,warn:.8,candySpd:1170,candyX:1,heavyT:2,lieT:4,pickHeal:3,pickPure:10,popR:100,popX:1,bubbleT:.6,lines2:4,partyN:3,partyK:3,partyPush:520,gumN:2,gumRoot:.8,pickHeal2:6,pickPure2:15,cakeT:15,cakeTaint:30,cakeWarn:1,cakeX:3.2,cakeSpd:520,fastT:6,callT2:4,shieldT:5},
 passive:p=>['Kèn Kẹo',`Cứ ${p.callT}s thổi kèn: ${p.lines} con kẹo chạy xuyên sân qua chỗ địch (cảnh báo ${p.warn}s), trúng ×${p.candyX} Dame và gắn Nặng Nề ${p.heavyT}s. Tới cuối đường kẹo nằm lại ${p.lieT}s, Mochi nhặt thì hồi ${p.pickHeal} máu và bớt ${p.pickPure} Ô Uế.${gem('mochiW')}`],
 evo:p=>[[['Kẹo Nổ',`Tới cuối đường kẹo nổ ×${p.popX} Dame thay vì nằm lại.`],['Kẹo Bong Bóng',`Kẹo trúng địch bọc nó trong bong bóng ${p.bubbleT}s: chỉ trôi, không dùng được gì.`],['Kèn To',`Mỗi lần thổi gọi ${p.lines2} con kẹo.`]],
  [['Tiệc Ngọt',`${p.partyN} lần bị chạm: gọi ngay ${p.partyK} con kẹo lao qua chỗ Mochi, đẩy văng kẻ áp sát.`],['Kẹo Dẻo',`Cứ ${p.gumN} con kẹo trúng: con kế trói địch ${p.gumRoot}s.`],['Ăn Kẹo',`Nhặt kẹo hồi ${p.pickHeal2} máu và bớt ${p.pickPure2} Ô Uế.`]],
  [['Đại Tiệc Bánh Ngọt',`Mỗi ${p.cakeT}s: bánh kem khổng lồ lăn xuyên sân qua chỗ địch, ×${p.cakeX} Dame và cuốn địch theo. Thêm ${p.cakeTaint} Ô Uế.`],['Kèn Dồn Dập',`Sau ${p.fastT}s: thổi kèn mỗi ${p.callT2}s.`],['Bong Bóng Hộ Thân',`Mỗi ${p.shieldT}s có một bong bóng chặn trọn 1 cú chạm.`]]]}
});
G.HKEYS=Object.keys(H);
Object.assign(G.GROUPS,{'Thiết lập & Gọi':['rannata','july']});G.GROUPS['Phép thuật'].push('kurena','mochi');
})(typeof globalThis!=='undefined'?globalThis:self);
