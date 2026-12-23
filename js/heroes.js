/* Dữ liệu tướng. Mọi con số nằm trong P: vừa dùng để tính, vừa dùng để viết mô tả → chữ và luật luôn khớp. */
(function(G){
'use strict';
const pc=x=>Math.round(x*100)+'%';
const HEROES={
classic:{name:'Classic',title:'Bóng thuần',role:'Càng chạm càng đau',cost:2,c1:'#ffd23f',c2:'#e07a1f',
 hp:100,spd:1,bounce:1,knock:1,size:1,
 P:{dmg:1,gD:.1,gain:0.45,gainA:0.8,healWall:3,boost:1.3,boom:0.45,boomR:150,boomStun:.3,third:3,surge:2.6,surgeT:3,stun2:0.7,pct:0.04,mul:1.3,fast:1.4,regenT:2,regen:3},
 passive:p=>['Giá Trị Tăng',`Mỗi lần chạm (tường hoặc địch): Dame +${p.gain} + ${pc(p.gD)} Dame cộng thêm, dồn suốt vòng.`],
 evo:p=>[[['Giá Trị Tăng+',`Mỗi lần chạm tăng Dame +${p.gainA} thay vì +${p.gain}.`],['Đàn Hồi',`Nảy tường mạnh hơn và hồi ${p.healWall} + nửa Dame cộng thêm máu mỗi lần nảy.`],['Va Chạm',`Chạm địch thì nổ ${pc(p.boom)} Dame quanh mình và choáng ${p.boomStun}s.`]],
  [['Tăng Cường',`Lần chạm thứ 3 nhận giá trị tăng gấp ${p.third}.`],['Sao 3',`3 lần chạm tường: phóng siêu tốc ${p.surgeT}s.`],['Sao 2',`2 lần chạm địch: kẻ đó choáng ${p.stun2}s và mất ${pc(p.pct)} máu tối đa.`]],
  [['Cấp Số Nhân',`Sau 5s: sát thương ×${p.mul}.`],['Tăng Tốc',`Sau 5s: tốc độ ×${p.fast}.`],['Hồi Phục',`Mỗi ${p.regenT}s hồi ${p.regen} + nửa Dame cộng thêm máu.`]]]},
elara:{name:'Elara',title:'Cung xoay quanh',role:'Bắn xa, giòn',cost:3,c1:'#7be495',c2:'#1f8a5b',
 hp:90,spd:1.15,bounce:1,knock:.7,size:.8,
 P:{dmg:4,grow:1,every:1.4,focusT:4,focus:2,fan:0.7,pull:3.7,pullT:1.5,star:1,starCd:4,cone:1,focusT2:2,focus2:4.5,haste:0.5,big:5,bigT:10},
 passive:p=>['Linh Hoạt',`Cung bay vòng quanh, cứ ${p.every}s bắn một tên theo hướng cung. Tên trúng: Dame +${p.grow}. ${p.focusT}s không chạm địch: tên kế ×${p.focus}. Bay ra xa địch: +20% tốc.`],
 evo:p=>[[['Ưng Nhãn','Cung tự ngắm bóng địch gần nhất khi bắn.'],['Liên Xạ',`Bắn 3 mũi tỏa quạt, mỗi mũi ${pc(p.fan)} Dame.`],['Kéo Căng Dây',`Tên xuyên mọi bóng, ×${p.pull} Dame, bắn chậm hơn ${p.pullT} lần.`]],
  [['Sao Băng Lùi',`Bị chạm: bật lùi, bắn 3 sao băng vào kẻ chạm và làm chậm 40% (hồi ${p.starCd}s).`],['Thuận Phong','3 lần chạm tường: bắn ngay một mũi tên tự ngắm.'],['Tên Hình Nón','2 lần địch chạm Elara: 3 tên ngắn đẩy kẻ đó văng ra.']],
  [['Tập Trung Tuyệt Đối',`Tập Trung sau ${p.focusT2}s và ×${p.focus2}.`],['Cung Thủ Thần Tốc',`Sau 5s: bắn nhanh gần gấp đôi.`],['Thần Tiễn Phá Không',`Mỗi ${p.bigT}s: tên khổng lồ tự ngắm, ×${p.big} Dame, choáng 0.5–1.5s theo quãng bay.`]]]},
valerius:{name:'Valerius',title:'Khiên và kiếm',role:'To, nặng, trâu',cost:3,c1:'#8fb8ff',c2:'#3556a8',
 hp:140,spd:.85,bounce:.9,knock:1.5,size:1.3,
 P:{dmg:2.5,red:.2,counter:2,long:1,guard:0.4,bashStun:1,miss:0.12,undyT:4,undy:1.2,whirlT:6,whirl:2.5,sh2:2},
 passive:p=>['Công Thủ',`Khiên chặn đạn, kiếm chém ai chạm vào. Giảm ${pc(p.red)} sát thương nhận. Bị chạm: +1 Phản Kích (tối đa 3), cú chạm kế gây thêm ${p.counter} mỗi tầng.`],
 evo:p=>[[['Trụ Vững','Không bị đẩy văng, độ bật +50%.'],['Khiên Gai','Đạn bị khiên chặn bay ngược lại kẻ bắn.'],['Kiếm Dài',`Kiếm dài hơn 50%, chém +${p.long} Dame, làm chậm 20%.`]],
  [['Khiên Chắn',`3 lần bị chạm: giơ khiên 1s giảm ${pc(p.guard)}, rồi húc choáng và câm lặng ${p.bashStun}s.`],['Đâm Thẳng',`2 lần chạm tường: lao thẳng, cú chạm thêm ${pc(p.miss)} máu đã mất.`],['Phản Xạ Binh Nghiệp','Khiên chặn đạn hoặc đỡ cú húc: kiếm quay gấp ba 2s.']],
  [['Chiến Thần Bất Tử',`Lần đầu dưới 25% máu: ${p.undyT}s không thể chết, +20% sát thương.`],['Cuồng Phong',`Mỗi ${p.whirlT}s: tăng tốc 45% và chém vòng ×${p.whirl} Dame, làm chậm 30%.`],['Hộ Vệ Bất Bại',`${p.sh2}s không bị chạm: mọc khiên thứ hai thay chỗ kiếm tới khi bị chạm.`]]]},
koda:{name:'Koda',title:'Bám tường và lao',role:'Sát thủ chảy máu',cost:3,c1:'#c792ff',c2:'#5b2a91',
 hp:100,spd:1.15,bounce:1,knock:.8,size:.95,
 P:{dmg:3.2,scent:1.4,cling:.5,max:5,bleed:1,scratch:1.3,pounce:1.8,root:.5,max2:10,burst:3,miss:.1,cling2:1.2,heal:4,form:3,formT:10,hunger:3},
 passive:p=>['Bám Tường & Chảy Máu',`Chạm tường thì bám ${p.cling}s (không thể trúng đòn) rồi phóng vào địch gần nhất. Chạm địch gắn 1 tầng Chảy Máu (tối đa ${p.max}), mỗi tầng ${p.bleed} máu/giây trong 4s.`],
 evo:p=>[[['Cào Loạn Xạ','Mỗi lần chạm cào 2 nhát, gắn 2 tầng.'],['Vồ Mồi',`Cú phóng gây ×${p.pounce} Dame và trói ${p.root}s.`],['Móng Độc',`Chảy Máu tối đa ${p.max2} tầng, mỗi lần chạm gắn 2 tầng.`]],
  [['Xé Toạc',`Chạm địch đủ tầng: nổ toàn bộ Chảy Máu, chậm 60%, thêm ${pc(p.miss)} máu đã mất.`],['Bám Lâu',`Cứ 3 lần bám: bám ${p.cling2}s rồi lao tốc ×3, cú đó ×1.5 Dame.`],['Săn Mồi',`2 lần chạm địch: hồi ${p.heal} + nửa Dame cộng thêm máu.`]],
  [['Thú Tính',`Mỗi ${p.formT}s: ${p.form}s hóa bóng đen đi xuyên địch, mỗi lần xuyên gây Dame và gắn 1 tầng.`],['Mùi Máu Tươi',`Sau 5s: cú phóng nhắm kẻ thấp máu nhất, nhanh hơn 20% và ×${p.scent} Dame.`],['Đói Khát',`5s không chạm địch: lần chạm kế ×${p.hunger} Dame.`]]]},
ignatius:{name:'Ignatius',title:'Pháo lửa cộng dồn',role:'Thiêu đốt, nổ dây chuyền',cost:3,c1:'#ff8a3d',c2:'#b3261e',
 hp:90,spd:.95,bounce:1,knock:1,size:.95,
 P:{dmg:2.2,blink:3,burn:1,per:.2,blast:3,vuln:.25,splash:130,big:5,met:7,metT:8,eggT:2,egg:.4,zone:3,hot:2,fwN:6},
 passive:p=>['Hỏa Ấn & Bộc Phá',`Chạm tường: bắn cầu lửa vào địch gần nhất, gắn 1 Hỏa Ấn (thiêu ${p.burn} + ${p.per}/tầng mỗi giây). Đủ 6 tầng: Hỏa Bạo ×${p.blast} Dame, kẻ đó nhận thêm ${pc(p.vuln)} sát thương 4s.`],
 evo:p=>[[['Cầu Lửa','Cầu lửa nổ lan, gắn 2 tầng lên mọi địch trong vùng.'],['Hỏa Tốc','Cầu lửa nhanh gấp rưỡi và tự đuổi mục tiêu.'],['Biển Lửa',`Chỗ nổ để lại lửa ${p.zone}s, đi qua bị gắn 1 tầng mỗi giây.`]],
  [['Đại Hỏa Cầu',`3 lần chạm tường: cầu lửa lớn ×${p.big} Dame, gắn 2 tầng.`],['Dịch Chuyển',`2 lần bị chạm: dịch chuyển ra xa, chỗ đến nổ ×${p.blink} Dame, gắn 2 tầng và đẩy lùi.`],['Tường Lửa',`${p.fwN} lần chạm tường: dựng tường lửa 4s, địch nảy vào bị đốt và gắn tầng.`]],
  [['Thiên Thạch',`Mỗi ${p.metT}s: thiên thạch rơi vào chỗ đông địch, ×${p.met} Dame, gắn 6 tầng.`],['Hỏa Ngục Bất Diệt',`Thiêu lâu gấp đôi; sau 6s thiêu mạnh ×${p.hot}.`],['Phượng Hoàng',`Lần đầu vỡ: hóa trứng ${p.eggT}s rồi sống lại với ${pc(p.egg)} máu.`]]]},
florian:{name:'Florian',title:'Thưởng Hoa',role:'Kiếm sĩ đuổi hoa',cost:3,c1:'#ff7eb6',c2:'#9b1d5a',
 hp:100,spd:1,bounce:1,knock:1,size:.95,
 P:{dmg:2,every:4,max:3,charge:.5,lunge:1.6,grow:0.5,every2:2,max2:5,lunge3:2.4,seal:2.5,sealStun:1.5,guard:0.7,beam:6,kT:9,heal:1,ghost:1,safe:0.2,quick:1.8,stick:5},
 passive:p=>['Thưởng Hoa',`Mỗi ${p.every}s mọc một Hoa (tối đa ${p.max}). Có hoa, chạm bất cứ gì: tụ lực ${p.charge}s rồi Đâm Lao tới hoa, ×${p.lunge} Dame lên ai cản đường. Hái hoa: Dame +${p.grow}, bung 4 cánh.`],
 evo:p=>[[['Ném Hoa',`Chạm địch: cắm hoa lên kẻ đó, Đâm Lao kế lao thẳng vào nó (hồi ${p.stick}s).`],['Vườn Hoa',`Hoa mọc mỗi ${p.every2}s, tối đa ${p.max2}.`],['Xuyên Tim',`Đâm Lao gây ×${p.lunge3} Dame và đẩy địch văng ngang.`]],
  [['Tứ Ấn',`3 hoa hái được: địch gần nhất mang 4 ấn. Chạm đúng hướng phá ấn ×${p.seal} Dame, phá đủ thì choáng ${p.sealStun}s.`],['Phân Ảnh','Cứ 2 cú Đâm Lao: một phân ảnh lao ngược lại.'],['Thế Thủ',`3 lần bị chạm: ${p.guard}s đỡ mọi sát thương, ai chạm vào bị choáng 1s.`]],
  [['Kiếm Thế Tứ Ấn',`Mỗi ${p.kT}s: 4s mọi địch mang 4 ấn, phá đủ thì đâm xuyên sân ×${p.beam} Dame.`],['Vũ Bước',`2s không lao: Đâm Lao kế không cần tụ lực và ×${p.quick} Dame.`],['Lướt Hoa',`Sau Đâm Lao: ${p.safe}s miễn sát thương, hồi ${p.heal} + nửa Dame cộng thêm máu.`]]]}
};
const ITEMS={
 edge:{name:'Lưỡi Mài',cost:3,ico:'⚔',d:'Dame cộng thêm +2'},
 armor:{name:'Giáp Thép',cost:2,ico:'⛨',d:'Máu tối đa +25'},
 boots:{name:'Giày Gió',cost:2,ico:'➹',d:'Tốc độ +15%'},
 fang:{name:'Nanh Dơi',cost:3,ico:'❥',d:'Hồi máu bằng 15% sát thương gây ra'},
 spring:{name:'Lò Xo',cost:2,ico:'❂',d:'Độ bật +60%, nảy tường mạnh hơn'},
 hourglass:{name:'Đồng Hồ Cát',cost:2,ico:'⧗',d:'Tiến hóa hàng C đến nhanh hơn 30%'},
 ward:{name:'Bùa Chắn',cost:2,ico:'✦',d:'Chặn 20 sát thương đầu tiên'},
 glove:{name:'Găng Nặng',cost:3,ico:'✊',d:'25% cú va chạm gây gấp đôi sát thương'}
};
G.HEROES=HEROES;G.ITEMS=ITEMS;G.HKEYS=Object.keys(HEROES);G.IKEYS=Object.keys(ITEMS);
G.STAR_HP=[0,1,1.25,1.55];G.STAR_D=[0,0,1,3];
})(typeof globalThis!=='undefined'?globalThis:self);
