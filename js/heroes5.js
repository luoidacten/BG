/* Tướng đợt 5 (TUONG_DOT5.md): Sấm Sét và Thiếu Nữ Phép Thuật. Cùng khuôn với heroes.js: số nằm trong P, chữ mô tả lấy từ P.
   Luật ở sim5.js, mặt ở art5.js, hiệu ứng ở render5.js. */
(function(G){'use strict';
const pc=x=>Math.round(x*100)+'%',H=G.HEROES;
/* Ngọc Linh Hồn: số dùng chung cho 6 thiếu nữ phép thuật. Phù thủy là bóng khác hẳn (heroesw.js), ở nguyên dạng đó tới hết hiệp.
   barT: giây kết giới · drain: phần máu tối đa phù thủy tự mất mỗi giây · heal: phù thủy có được hồi máu không */
const W=G.WITCH={max:100,gain:1.9,back:.35,seedT:10,seedLife:6,seed:20,intro:.8,R:330,barT:6,drain:0,heal:false};
const WN={miraW:'Thiên Đường Đen',serenW:'Đoàn Rước Đêm',rinneW:'Nhà Hát Tiên Cá',aureliaW:'Tiệc Trà Cô Đơn',kurenaW:'Kỵ Sĩ Đèn Lồng',mochiW:'Rắn Bánh Ngọt'};
const gem=G.gemText=w=>` Ngọc Linh Hồn: mất máu làm Ô Uế tăng, đầy ${W.max} thì hóa hẳn thành phù thủy ${WN[w]} tới hết hiệp.`;
Object.assign(H,{
tesla:{name:'Tesla',title:'Kỹ sư sấm sét',role:'Cắm cột, địch chạm cột bị giật',cost:3,c1:'#7fd4ff',c2:'#0d2f5a',
 hp:100,spd:1,bounce:1,knock:1,size:.95,
 P:{dmg:3.41,touch:.7,poleMax:4,charge:3,poleX:3,poleHp:15,zap:.3,beamX:.3,beamTick:.25,beamZap:.2,beamCd:1,fast:1.5,overX:3.8,coilT:1.6,coilR:240,coilX:1.7,selfN:3,selfX:2,hopN:2,hopR:120,hopX:1.5,twinN:5,stormT:10,stormDur:3,superT:9,poleMax2:5,back:2},
 passive:p=>['Cột Thu Lôi',`Chạm tường: cắm 1 cột tại đó (tối đa ${p.poleMax}, cột mới thay cột cũ nhất). Cột tích đầy điện trong ${p.charge}s. Địch chạm cột bị giật tới ×${1+p.poleX} Dame theo mức điện và Tê Liệt ${p.zap}s. Cột có ${p.poleHp} máu. Thân Tesla chạm địch chỉ gây ${pc(p.touch)} Dame.`],
 evo:p=>[[['Lưới Điện',`Hai cột ở hai tường đối diện tự nối tia điện: mỗi ${p.beamTick}s gây ${pc(p.beamX)} Dame lên địch chạm tia, kèm Tê Liệt ${p.beamZap}s (mỗi ${p.beamCd}s một lần).`],['Quá Tải',`Cột đầy điện chỉ trong ${p.fast}s, chạm cột đầy điện ×${1+p.overX} Dame.`],['Cuộn Tesla',`Cột đầy điện mỗi ${p.coilT}s tự phóng sét vào địch ở gần, ×${p.coilX} Dame, rồi xả hết điện.`]],
  [['Tích Điện Thân',`${p.selfN} lần chạm địch: cú chạm kế giật ×${p.selfX} và làm cột gần nhất đầy điện ngay.`],['Dời Cột',`${p.hopN} lần bị chạm: dịch chuyển tới cột xa địch nhất, cột đó nổ điện ×${p.hopX} Dame.`],['Lắp Đặt Nhanh',`${p.twinN} lần chạm tường: cắm thêm 1 cột ở tường đối diện.`]],
  [['Bão Điện Từ',`Mỗi ${p.stormT}s: trong ${p.stormDur}s mọi cột nối với nhau thành lưới điện khép vòng.`],['Siêu Dẫn',`Sau ${p.superT}s: tối đa ${p.poleMax2} cột, cột không mất máu khi bị húc.`],['Sạc Ngược',`Mỗi lần cột giật trúng địch, Tesla hồi ${p.back} máu.`]]]},
loi:{name:'Lôi Minh',title:'Thương thần sấm',role:'Cắm 3 giáo, hóa sét lao qua',cost:3,c1:'#ffe14a',c2:'#4a2a00',
 hp:105,spd:1.05,bounce:1,knock:1,size:.95,
 P:{dmg:3.98,touch:.8,spearMax:3,warn:.6,boltSpd:1600,boltX:2,throwX:0.9,pullX:1.5,pullCd:1,sparkT:1.5,sparkR:180,sparkX:.5,sealN:2,sealT:0.7,spearMax2:4,boltX2:2.5,fetchN:2,skyT:11,skyHide:1.2,skyR:130,skyLock:.4,skyX:7.5,skyStun:1,skySpear:1,loopsT:6,loops:2,boltHeal:.1},
 passive:p=>['Lôi Phong Thương',`Chạm tường: cắm 1 giáo tại đó, đánh số theo thứ tự. Đủ ${p.spearMax} giáo thì lần chạm tường kế: cảnh báo ${p.warn}s, rồi hóa tia sét bất tử lao qua các giáo từ mới nhất về cũ nhất. Mỗi đoạn đường trúng địch ×${p.boltX} Dame. Thân chạm địch gây ${pc(p.touch)} Dame.`],
 evo:p=>[[['Phi Thương',`Chạm tường: ném giáo vào địch ×${p.throwX} Dame, giáo cắm ngay chỗ địch vừa đứng.`],['Thu Thương',`Chạm địch: mọi giáo bay về cắm quanh Lôi Minh, xuyên địch trên đường ${pc(p.pullX)} Dame.`],['Giáo Sấm',`Mỗi giáo đang cắm cứ ${p.sparkT}s phóng sét vào địch ở gần, ${pc(p.sparkX)} Dame.`]],
  [['Lôi Ấn',`Cứ ${p.sealN} đoạn sét trúng địch: Tê Liệt ${p.sealT}s.`],['Tứ Thương',`Giữ tới ${p.spearMax2} giáo, mỗi đoạn sét ×${p.boltX2} Dame.`],['Thu Hồi Khẩn',`${p.fetchN} lần bị chạm: dịch chuyển tới giáo gần nhất và thu giáo đó.`]],
  [['Thiên Lôi Giáng Thế',`Mỗi ${p.skyT}s: biến mất ${p.skyHide}s rồi đáp xuống vòng cảnh báo ×${p.skyX} Dame, choáng ${p.skyStun}s. Mỗi giáo đang cắm phóng thêm một tia sét ×${p.skySpear}.`],['Lôi Thần',`Sau ${p.loopsT}s: tia sét chạy ${p.loops} vòng qua các giáo.`],['Thân Sét Bất Diệt',`Mỗi lần hóa tia sét: hồi ${pc(p.boltHeal)} máu đã mất.`]]]},
mira:{name:'Mira',title:'Thiếu nữ cung sáng',role:'Tên tách thành mưa sáng',cost:3,c1:'#ffd6f0',c2:'#c9446e',witch:'miraW',
 hp:100,spd:1.05,bounce:1,knock:.8,size:.85,
 P:{dmg:4.03,dx:1.8,touch:.7,bowLen:45,bowTurn:1.6,bowHit:.3,shotT:1.25,shotX:.8,split:4,splitX:.3,backT:.22,taint:.75,mend:.4,ringN:3,ringK:12,ringX:0.55,hopeN:5,hope:15,hopeHeal:3,twinN:3,wishT:15,wishTaint:40,wishDur:2,wishTick:.2,wishX:0.5,angelAt:.2,angelHeal:.2,angelSafe:1.5,vowTaint:2,vowX:.04},
 passive:p=>['Mũi Tên Hy Vọng',`Mỗi ${p.shotT}s bắn tên sáng vào địch ${pc(p.shotX)} Dame. Tên trúng thì tách thành ${p.split} tia xòe ra rồi chụm ngược lại, mỗi tia ${pc(p.splitX)} Dame.${gem('miraW')} Mira chịu Ô Uế chậm hơn ${pc(1-p.taint)}. Dame cộng thêm của trang bị tính ×${p.dx}.`],
 evo:p=>[[['Tên Xuyên Sáng','Tên chính xuyên qua địch và vẫn tách tia.'],['Tên Dẫn Lối','Các tia nhỏ tự đuổi theo địch.'],['Ánh Sáng Chữa Lành',`Mỗi tia nhỏ trúng địch: hồi ${p.mend} máu.`]],
  [['Vòng Tên',`${p.ringN} lần bị chạm: bắn ${p.ringK} tên ra khắp hướng, mỗi tên ${pc(p.ringX)} Dame.`],['Hy Vọng Lan Tỏa',`Cứ ${p.hopeN} tên trúng: xóa ${p.hope} Ô Uế, hồi ${p.hopeHeal} máu.`],['Liên Tiễn',`${p.twinN} lần chạm tường: bắn thêm ngay 1 tên.`]],
  [['Nguyện Ước Cuối Cùng',`Mỗi ${p.wishT}s: mưa tên sáng ${p.wishDur}s trút xuống chỗ địch, mỗi tên ${pc(p.wishX)} Dame. Thêm ${p.wishTaint} Ô Uế.`],['Thiên Sứ Hộ Mệnh',`Lần đầu dưới ${pc(p.angelAt)} máu: xóa sạch Ô Uế, hồi ${pc(p.angelHeal)} máu, ${p.angelSafe}s miễn sát thương.`],['Lời Nguyện Đổi Lấy',`Ô Uế tăng nhanh gấp ${p.vowTaint}. Cứ mỗi 10 Ô Uế đang có: +${pc(p.vowX)} sát thương.`]]]},
seren:{name:'Seren',title:'Thiếu nữ ngưng thời',role:'Dừng thời gian, đạn đồng loạt lao tới',cost:3,c1:'#a7a3c9',c2:'#1b1836',witch:'serenW',
 hp:85,spd:1.1,bounce:1,knock:.8,size:.85,
 P:{dmg:2.3,touch:.7,gunT:1,gunX:.6,gunT2:.35,stopN:4,stopT:1.5,stopTaint:25,stopImm:4,bombR:120,bombX:1.5,bombLife:4,fanN:3,fanX:0.31,frozenX:3,rewN:3,rewT:2,stopN2:3,crackN:2,crack:30,rainT:14,rainTaint:30,rainN:12,loopT:3,loopMin:.15,loopMax:0.24,stepSpd:0.6,stepT:3,stepX:1.35},
 passive:p=>['Khiên Đồng Hồ',`Mỗi ${p.gunT}s bắn súng vào địch ${pc(p.gunX)} Dame. Cứ ${p.stopN} lần chạm tường: Ngưng Thời ${p.stopT}s, địch và đạn địch đứng im, đạn của Seren treo giữa không trung rồi đồng loạt lao tới. Mỗi lần +${p.stopTaint} Ô Uế, sau đó địch miễn ngưng thời ${p.stopImm}s.${gem('serenW')}`],
 evo:p=>[[['Bom Hẹn Giờ',`Chạm tường: đặt bom tại đó, nổ ×${p.bombX} Dame khi Ngưng Thời kết thúc hoặc sau ${p.bombLife}s.`],['Súng Ba Nòng',`Mỗi phát bắn ${p.fanN} viên tỏa quạt, mỗi viên ${pc(p.fanX)} Dame.`],['Kim Đồng Hồ',`Chạm địch đang bị ngưng thời: ×${p.frozenX} Dame.`]],
  [['Tua Lại',`${p.rewN} lần bị chạm: tua vị trí và máu của Seren về ${p.rewT}s trước.`],['Nhịp Kim Giây',`Chỉ cần ${p.stopN2} lần chạm tường là Ngưng Thời.`],['Đồng Hồ Vỡ',`Cứ ${p.crackN} lần Ngưng Thời: xóa ${p.crack} Ô Uế.`]],
  [['Mưa Đạn Thời Gian',`Mỗi ${p.rainT}s: Ngưng Thời và dồn ${p.rainN} viên đạn vây quanh địch. Thêm ${p.rainTaint} Ô Uế.`],['Vòng Lặp Vô Tận',`Lần đầu vỡ: tua về ${p.loopT}s trước, cả vị trí lẫn máu (từ ${pc(p.loopMin)} đến ${pc(p.loopMax)} máu).`],['Bước Thời Gian',`Sau mỗi lần Ngưng Thời: +${pc(p.stepSpd)} tốc và +${pc(p.stepX-1)} sát thương trong ${p.stepT}s.`]]]},
rinne:{name:'Rinne',title:'Thiếu nữ kiếm xanh',role:'Chạm tường rồi chém xuyên qua địch',cost:3,c1:'#6fb8ff',c2:'#10305e',witch:'rinneW',
 hp:100,spd:1.15,bounce:1,knock:.9,size:.9,
 P:{dmg:0.926,touch:.6,cling:.15,dashCd:1,dashSpd:3,slashX:1.4,wallRange:260,wallGap:90,wallLen:140,wallLife:1.2,wallCd:4,slashHeal:1,healTaint:1,twinX:.8,wallX:1.8,chainN:3,chainX:2.5,cageCd:6,cageLife:1.8,tankN:3,tank:8,duskT:12,duskTaint:30,duskN:6,duskX:0.68,loveTaint:4,loveX:1.2,wallCd2:2.5,calmX:1.4,calmAt:.3,ghostX:.8},
 passive:p=>['Kiếm Lượt & Tường Kiếm',`Chạm tường: khựng ${p.cling}s rồi lao xuyên qua địch, chém ×${p.slashX} Dame, tới tường bên kia lại chém về (nghỉ ít nhất ${p.dashCd}s giữa hai lượt). Khi lao tới gần địch thì dựng tường kiếm sau lưng địch để bật lại chém tiếp (hồi ${p.wallCd}s). Mỗi lượt trúng hồi ${p.slashHeal} máu, mỗi máu hồi +${p.healTaint} Ô Uế.${gem('rinneW')}`],
 evo:p=>[[['Lượt Kép',`Mỗi lượt chém 2 nhát, mỗi nhát ${pc(p.twinX)} sức.`],['Tường Kiếm Sắc',`Tường kiếm gây ×${p.wallX} Dame lên địch chạm vào.`],['Vô Ảnh Bộ',`Trong lúc lao, Rinne miễn sát thương, nhưng mỗi lượt chém chỉ còn ${pc(p.ghostX)} Dame.`]],
  [['Liên Lượt',`${p.chainN} lượt chém trúng liên tiếp mà không bị chạm: lượt kế ×${p.chainX} Dame.`],['Lồng Kiếm',`Dựng 2 tường kiếm trước và sau địch, Rinne bật qua lại chém liên hồi. Hồi ${p.cageCd}s.`],['Thân Bất Hoại',`${p.tankN} lần bị chạm: hồi ${p.tank} máu (vẫn tính Ô Uế).`]],
  [['Kiếm Vũ Chiều Tà',`Mỗi ${p.duskT}s: ${p.duskN} lượt chém xuyên từ mọi hướng quanh địch. Thêm ${p.duskTaint} Ô Uế.`],['Bản Tình Ca Tuyệt Vọng',`Mỗi lượt chém trúng +${p.loveTaint} Ô Uế và ×${p.loveX} Dame.`],['Hiệp Sĩ Công Lý',`Còn trên ${pc(p.calmAt)} máu thì không hóa phù thủy, tường kiếm hồi chỉ ${p.wallCd2}s, lượt chém ×${p.calmX} Dame.`]]]},
aurelia:{name:'Aurelia',title:'Thiếu nữ ruy băng vàng',role:'Trói bằng ruy băng, hàng súng, đại pháo',cost:3,c1:'#ffcf5a',c2:'#7a4a10',witch:'aureliaW',
 hp:102,spd:1,bounce:1,knock:.9,size:.9,
 P:{dmg:2.81,dx:1.4,gunMax:5,gunHp:10,gunX:1.3,gunSee:46,bind:.5,bindCd:4,bind2:.8,bindPull:300,ribbonSh:2.4,ribbonT:3,volleyN:4,netN:3,netT:4,netRoot:1,teaN:4,tea:25,teaHeal:1,cannonT:14,cannonTaint:35,cannonBind:1,cannonWarn:.8,cannonW:120,cannonX:6,drillT:5,gunMax2:8,cocoonAt:.25,cocoonT:1.5,cocoonHeal:.2},
 passive:p=>['Hàng Súng Ruy Băng',`Chạm tường: dựng 1 súng hỏa mai tại đó (tối đa ${p.gunMax}). Địch đi ngang họng súng thì súng nhả 1 phát ×${p.gunX} Dame rồi biến mất. Chạm địch: trói ${p.bind}s (mỗi ${p.bindCd}s một lần).${gem('aureliaW')} Dame cộng thêm của trang bị tính ×${p.dx}.`],
 evo:p=>[[['Ruy Băng Dài',`Trói ${p.bind2}s và kéo địch về phía Aurelia.`],['Hỏa Mai Tự Ngắm','Súng tự xoay họng và bắn đón đầu đường bay của địch.'],['Ruy Băng Chắn',`Chạm địch: nhận giáp ${p.ribbonSh} trong ${p.ribbonT}s.`]],
  [['Loạt Đạn',`Đủ ${p.volleyN} súng: tất cả cùng bắn vào địch.`],['Lưới Ruy Băng',`${p.netN} lần bị chạm: giăng lưới giữa 2 súng gần nhất ${p.netT}s, địch chạm lưới bị trói ${p.netRoot}s.`],['Trà Chiều',`${p.teaN} lần chạm tường: xóa ${p.tea} Ô Uế, hồi ${p.teaHeal} máu.`]],
  [['Đại Pháo Ruy Băng',`Mỗi ${p.cannonT}s: trói địch ${p.cannonBind}s, cảnh báo ${p.cannonWarn}s rồi bắn đại pháo ×${p.cannonX} Dame. Thêm ${p.cannonTaint} Ô Uế.`],['Thao Diễn',`Sau ${p.drillT}s: tối đa ${p.gunMax2} súng.`],['Ruy Băng Cứu Rỗi',`Lần đầu dưới ${pc(p.cocoonAt)} máu: quấn kén ${p.cocoonT}s miễn sát thương, hồi ${pc(p.cocoonHeal)} máu.`]]]}
});
G.HKEYS=Object.keys(H);
Object.assign(G.GROUPS,{'Sấm sét':['tesla','loi'],'Phép thuật':['mira','seren','rinne','aurelia']});
/* đơn vị phụ */
const u=(name,c1,c2,hp,size)=>({name,c1,c2,hp,spd:0,bounce:1,knock:1,size,P:{dmg:0}});
const U={pole:u('Cột thu lôi','#9fe4ff','#1b4a80',15,.5),gun:u('Súng hỏa mai','#ffe08a','#8a5a1a',10,.42)};
for(const k in U)Object.defineProperty(H,k,{value:U[k]});
})(typeof globalThis!=='undefined'?globalThis:self);
