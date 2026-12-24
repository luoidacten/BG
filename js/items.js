/* 44 trang bị theo TRANG_BI.md. Mỗi món = chỉ số (st) + một nội tại (p). Số của nội tại nằm trong P, dùng cho cả luật lẫn mô tả.
   st: D Dame cộng thêm, hp máu, spd tốc, bnc độ bật, leech hút máu.   sys: nội tại chỉ chạy với tướng có hệ đó.
   Luật: itemWall, itemFoe, itemBy, itemTick bên dưới, cộng vài chỗ b.I.<món> trong sim.js và sim3.js. Hình: itemart.js. Giá phải khớp server.py. */
(function(G){'use strict';
const pc=v=>Math.round(v*100)+'%';
const SYS={
 arm:{name:'vũ khí quay',h:['valerius','boran','wukong','ariston','tsukiyo','kazuki','phong','mirage','mira','death','gideon','kurena','kurenaW']},
 nu:{name:'Nộ',h:['boran','wukong','ariston']},
 nn:{name:'Nội Năng',h:['tsukiyo','kazuki','kip']},
 combo:{name:'combo',h:['ryoma','phong','mirage','kazuki']},
 shot:{name:'đạn',h:['elara','zero','ignatius','lyra','roxie','tsukiyo','mira','seren','aurelia','percy','vector','raven','rinneW','serenW','jack','galo']},
 unit:{name:'bóng phụ',h:['roxie','aria','alice','mirage','wukong','tesla','aurelia','victoria','raven','serenW','rinneW','aureliaW','dahlia']}};
const ITEMS={
 /* ---- cơ bản ---- */
 edge:{name:'Lưỡi Mài',cost:5,tag:'Cơ bản',st:{D:1},P:{n:3,x:1.5},p:p=>['Mài Sắc',`Lần chạm địch thứ ${p.n} gây thêm sát thương bằng ${p.x} × Dame cộng thêm.`]},
 armor:{name:'Giáp Thép',cost:2,tag:'Cơ bản',st:{hp:20},P:{v:0.9},p:p=>['Vững Chãi',`Mỗi cú va chạm vào bạn giảm ${p.v} sát thương (còn ít nhất 1).`]},
 boots:{name:'Giày Gió',cost:2,tag:'Cơ bản',st:{spd:0.15,hp:20},P:{spd:.15,t:1},p:p=>['Đà Lao',`Chạm tường: thêm ${pc(p.spd)} tốc trong ${p.t}s.`]},
 fang:{name:'Nanh Dơi',cost:3,tag:'Cơ bản',st:{leech:0.13},P:{at:.5,x:2},p:p=>['Khát Máu',`Dưới ${pc(p.at)} máu: hút máu ×${p.x}.`]},
 spring:{name:'Lò Xo',cost:2,tag:'Cơ bản',st:{bnc:.4},P:{t:.6,pct:0.025},p:p=>['Bật Ngược',`Địch bị bạn đẩy đập tường trong ${p.t}s: mất ${pc(p.pct)} máu tối đa.`]},
 hourglass:{name:'Đồng Hồ Cát',cost:2,tag:'Hàng C',st:{hp:15},P:{cd:.7},p:p=>['Thời Gian Nén',`Tiến hóa hàng C đến nhanh hơn ${pc(1-p.cd)}.`]},
 ward:{name:'Bùa Chắn',cost:2,tag:'Cơ bản',st:{hp:10},P:{v:15,push:300,r:200},p:p=>['Lá Bùa',`Chặn ${p.v} sát thương đầu tiên. Bùa vỡ thì nổ, đẩy văng địch ở gần.`]},
 glove:{name:'Găng Nặng',cost:3,tag:'Cơ bản',st:{D:.5},P:{c:.25,x:2},p:p=>['Cú Đấm Chí Mạng',`${pc(p.c)} cú va chạm gây ×${p.x} sát thương.`]},
 thorn:{name:'Giáp Gai',cost:3,tag:'Cơ bản',st:{hp:20},P:{x:0.18,t:2},p:p=>['Gai Nhọn',`Kẻ húc vào nhận lại ${pc(p.x)} sát thương và bị Vết Nứt ${p.t}s.`]},
 potion:{name:'Bình Máu',cost:3,tag:'Cơ bản',st:{hp:15},P:{t:2,v:1,at:.3},p:p=>['Hồi Phục',`Mỗi ${p.t}s hồi ${p.v} máu, dưới ${pc(p.at)} máu hồi gấp đôi.`]},
 ice:{name:'Nhẫn Băng',cost:2,tag:'Cơ bản',st:{spd:0.1,hp:15},P:{slow:.35,t:1.5,n:3,fz:.6,cd:6},p:p=>['Hàn Khí',`Chạm địch: chậm ${pc(p.slow)} trong ${p.t}s. Lần chạm thứ ${p.n} vào địch đang chậm: Đóng Băng ${p.fz}s (hồi ${p.cd}s).`]},
 rage:{name:'Mặt Nạ Cuồng',cost:3,tag:'Cơ bản',st:{D:.5},P:{at:.4,x:0.3},p:p=>['Cuồng Huyết',`Dưới ${pc(p.at)} máu: sát thương +${pc(p.x)}.`]},
 /* ---- theo hàng tiến hóa ---- */
 flint:{name:'Đá Lửa',cost:3,tag:'Hàng A',st:{D:.5},P:{v:.35,t:3,max:4},p:p=>['Bén Lửa',`Chạm địch gắn 1 tầng Cháy: mất ${p.v} máu/giây mỗi tầng trong ${p.t}s, tối đa ${p.max} tầng.`]},
 stud:{name:'Đinh Tán',cost:2,tag:'Hàng A',st:{hp:10},P:{v:0.05,max:0.75},p:p=>['Tích Lũy',`Mỗi lần chạm tường: Dame +${p.v} cả hiệp (tối đa +${p.max}).`]},
 crack:{name:'Búa Nứt',cost:3,tag:'Hàng A',st:{D:.5},P:{t:3},p:p=>['Đập Nứt',`Chạm địch gắn Vết Nứt ${p.t}s: địch nhận thêm 15% sát thương.`]},
 tar:{name:'Hũ Nhựa Đường',cost:2,tag:'Hàng A',st:{hp:20},P:{t:3},p:p=>['Nhựa Dính',`Chạm địch gắn Nặng Nề ${p.t}s: mỗi lần địch chạm tường mất 15% tốc trong 2s (dồn 3 lần).`]},
 metro:{name:'Máy Đếm Nhịp',cost:2,tag:'Hàng B',st:{spd:0.1,hp:15},P:{},p:()=>['Đúng Nhịp','Tiến hóa hàng B cần ít hơn 1 lần đếm (tối thiểu 2).']},
 coil:{name:'Lõi Sét',cost:3,tag:'Hàng B',st:{D:.5},P:{n:3,x:0.55,t:.4},p:p=>['Tích Điện',`Cứ ${p.n} lần chạm địch: phóng sét ×${p.x} Dame và Tê Liệt ${p.t}s.`]},
 drum:{name:'Trống Trận',cost:3,tag:'Hàng B',st:{hp:15,spd:.05},P:{n:4,spd:.3,t:2,x:1.5},p:p=>['Hồi Trống',`Cứ ${p.n} lần chạm tường: +${pc(p.spd)} tốc trong ${p.t}s và lần chạm địch kế ×${p.x}.`]},
 frost:{name:'Lõi Băng Vĩnh Cửu',cost:4,tag:'Hàng B',st:{hp:25},P:{n:3,w:4,fz:.8},p:p=>['Băng Giá',`Chạm cùng một địch ${p.n} lần trong ${p.w}s: Đóng Băng ${p.fz}s.`]},
 sun:{name:'Đồng Hồ Mặt Trời',cost:3,tag:'Hàng C',st:{hp:15},P:{t:10,x:0.15,spd:.1},p:p=>['Chính Ngọ',`Sau ${p.t}s: sát thương +${pc(p.x)}, tốc +${pc(p.spd)}.`]},
 seed:{name:'Hạt Giống',cost:2,tag:'Hàng C',st:{hp:10},P:{t:5,v:3,max:8},p:p=>['Nảy Mầm',`Mỗi ${p.t}s: máu tối đa +${p.v} và hồi ${p.v} (tối đa ${p.max} lần).`]},
 /* ---- theo hệ riêng ---- */
 oil:{name:'Dầu Bôi Trục',cost:2,tag:'Hệ riêng',sys:'arm',st:{spd:0.1,hp:20},P:{x:0.4},p:p=>['Trơn Tru',`Vũ khí quay nhanh hơn ${pc(p.x)}.`]},
 chainx:{name:'Xích Nối Dài',cost:3,tag:'Hệ riêng',sys:'arm',st:{D:.5},P:{x:1.6},p:p=>['Vươn Xa',`Vũ khí quay dài thêm ${pc(p.x-1)}.`]},
 guard:{name:'Chuôi Gạt',cost:2,tag:'Hệ riêng',sys:'arm',st:{hp:30},P:{t:1.5,slow:0.4},p:p=>['Gạt Phăng',`Gạt trúng vũ khí địch: vũ khí đó ngừng quay ${p.t}s, địch chậm ${pc(p.slow)}.`]},
 horn:{name:'Tù Và Chiến',cost:3,tag:'Hệ riêng',sys:'nu',st:{hp:25},P:{x:1.4,hold:2},p:p=>['Hiệu Lệnh',`Nộ tích nhanh hơn ${pc(p.x-1)} và giữ thêm ${p.hold}s trước khi tụt.`]},
 jade:{name:'Ngọc Tĩnh Tâm',cost:3,tag:'Hệ riêng',sys:'nn',st:{hp:20},P:{x:1.4,pt:1},p:p=>['Tĩnh Tâm',`Nội Năng hồi nhanh hơn ${pc(p.x-1)}. Kip thêm ${p.pt} điểm tối đa.`]},
 scroll:{name:'Bí Kíp Liên Hoàn',cost:3,tag:'Hệ riêng',sys:'combo',st:{D:.5},P:{t:1.5,x:1.2},p:p=>['Liên Hoàn',`Chuỗi combo giữ thêm ${p.t}s, đòn combo +${pc(p.x-1)} sát thương.`]},
 quiver:{name:'Ống Tên Kép',cost:3,tag:'Hệ riêng',sys:'shot',st:{D:.5},P:{x:0.3},p:p=>['Song Tiễn',`Mỗi viên đạn bắn kèm một viên lệch 15°, ${pc(p.x)} sát thương.`]},
 ricochet:{name:'Đạn Nảy',cost:3,tag:'Hệ riêng',sys:'shot',st:{spd:0.1,hp:15},P:{n:1},p:p=>['Phản Xạ',`Đạn của bạn nảy tường ${p.n} lần.`]},
 shard:{name:'Mảnh Gương Vỡ',cost:4,tag:'Hệ riêng',st:{hp:30},P:{t:8,hp:20,life:5},p:p=>['Ảo Ảnh',`Mỗi ${p.t}s sinh một bóng giả ${p.hp} máu trong ${p.life}s để đánh lạc hướng.`]},
 bell:{name:'Chuông Gọi Hồn',cost:3,tag:'Hệ riêng',sys:'unit',st:{hp:25},P:{x:1.8},p:p=>['Chỉ Huy',`Ụ pháo, bóng đồng hành, bóng giả, khỉ con của bạn thêm ${pc(p.x-1)} máu.`]},
 /* ---- khắc chế ---- */
 anchor:{name:'Neo Sắt',cost:3,tag:'Khắc chế',st:{hp:30,spd:-.1},P:{push:300,red:.4},p:p=>['Neo Chặt',`Không bị Đánh Văng, chỉ bị đẩy nhẹ. Lực đẩy lên bạn giảm ${pc(p.red)}.`]},
 grease:{name:'Mỡ Trơn',cost:2,tag:'Khắc chế',st:{spd:0.1,hp:20},P:{push:260},p:()=>['Trơn Tuột','Không thể bị bám. Kẻ chạm vào bạn bị trượt văng ra.']},
 lens:{name:'Kính Thật',cost:2,tag:'Khắc chế',st:{D:.5},P:{x:2},p:p=>['Nhìn Thấu',`Đạn tự ngắm và Truy Đuổi bỏ qua bóng giả. Đánh bóng phụ, ụ pháo ×${p.x} sát thương.`]},
 cape:{name:'Áo Choàng Gió',cost:3,tag:'Khắc chế',st:{hp:25},P:{red:.35},p:p=>['Gió Chắn',`Nhận ít hơn ${pc(p.red)} sát thương từ đạn.`]},
 clear:{name:'Chuông Thanh Tẩy',cost:3,tag:'Khắc chế',st:{hp:25},P:{cd:8,t:.5},p:p=>['Thanh Tẩy',`Mỗi ${p.cd}s tự xóa khống chế đang dính và miễn khống chế ${p.t}s.`]},
 calm:{name:'Bùa Tỉnh Táo',cost:2,tag:'Khắc chế',st:{hp:25},P:{red:.4},p:p=>['Tỉnh Táo',`Choáng, ngủ, hóa đá, trói, đóng băng ngắn hơn ${pc(p.red)}.`]},
 magnet:{name:'Nam Châm',cost:2,tag:'Khắc chế',st:{spd:0.1,hp:22},P:{r:200,f:600},p:p=>['Từ Trường',`Địch trong tầm ${p.r} bị hút về phía bạn.`]},
 smoke:{name:'Bom Khói',cost:2,tag:'Khắc chế',st:{hp:25},P:{n:2,t:1.5},p:p=>['Màn Khói',`Cứ ${p.n} lần bị chạm: kẻ chạm bị Mù ${p.t}s, đạn bắn lệch.`]},
 /* ---- huyền thoại: từ hiệp 3, mỗi bóng đeo 1 ---- */
 crown:{name:'Vương Miện Bóng',cost:7,tag:'Huyền thoại',st:{D:1},P:{v:.01,max:12},p:p=>['Vương Quyền',`Mỗi lần chạm tường hoặc địch: sát thương +${pc(p.v)} cả hiệp (tối đa +${p.max}%).`]},
 heart:{name:'Tim Rồng',cost:6,tag:'Huyền thoại',st:{hp:30},P:{t:1.5,hp:0.2},p:p=>['Tái Sinh',`Lần đầu vỡ mỗi hiệp: hóa trứng ${p.t}s rồi sống lại với ${pc(p.hp)} máu. Không cộng với hồi sinh của Ignatius, Dracula.`]},
 void:{name:'Ngọc Hố Đen',cost:7,tag:'Huyền thoại',st:{D:.5,hp:20},P:{cd:9,t:2,f:1500,r:420,x:0.4},p:p=>['Hố Đen',`Mỗi ${p.cd}s: hố đen ${p.t}s giữa sân hút địch, nghiền ×${p.x} Dame mỗi 0.25s ở tâm và nuốt đạn địch.`]},
 storm:{name:'Bão Đao',cost:6,tag:'Huyền thoại',st:{D:.5,spd:.1},P:{len:55,x:1},p:p=>['Bão Đao',`Thêm một con dao quay quanh bóng, mỗi nhát ×${p.x} Dame.`]}
};
/* chỉ số thành chữ */
const ST={D:v=>`+${v} Dame`,hp:v=>`+${v} máu`,spd:v=>`${v>0?'+':'−'}${pc(Math.abs(v))} tốc`,bnc:v=>`+${pc(v)} bật`,leech:v=>`+${pc(v)} hút máu`};
for(const k in ITEMS){const x=ITEMS[k],q=x.p(x.P);x.stat=Object.keys(x.st).map(s=>ST[s](x.st[s])).join(' · ');x.pn=q[0];x.d=q[1];x.leg=x.tag==='Huyền thoại'}
/* món nên mua cho tướng không có hệ riêng (nhãn Hợp trong cửa hàng) */
const LIKE={classic:['stud','drum','metro'],elara:['edge'],koda:['crack','flint','coil'],florian:['sun','seed'],borg:['spring','metro','potion'],harika:['hourglass','sun'],hakari:['sun','fang'],dracula:['fang','grease'],batter:['spring','sun'],kip:['crack','metro'],aria:['seed'],lyra:['spring'],tesla:['metro','hourglass'],loi:['stud','metro'],mira:['seed'],seren:['boots','metro'],rinne:['fang','sun'],aurelia:['stud'],death:['fang','metro'],victoria:['metro','stud'],gideon:['potion','metro'],percy:['stud','hourglass'],vector:['sun'],raven:['hourglass'],rannata:['metro','boots'],july:['metro','anchor'],kurena:['fang','sun'],mochi:['seed','hourglass'],jack:['hourglass'],clint:['spring','anchor'],theron:['spring','metro'],caelus:['hourglass','metro'],galo:['potion','fang'],luca:['boots','metro'],dahlia:['boots','metro']};
G.ITEMS=ITEMS;G.IKEYS=Object.keys(ITEMS);G.SYS=SYS;G.MAX_ITEMS=3;G.LEG_ROUND=3;
G.works=(h,k)=>{const s=ITEMS[k].sys;return!s||SYS[s].h.includes(h)};
G.fits=(h,k)=>{const s=ITEMS[k].sys;return s?SYS[s].h.includes(h):!!(LIKE[h]&&LIKE[h].includes(k))};
G.addItemRules=function(S,{DT,SPEED,TAU,len,clamp,dcos,dsin}){Object.assign(S,{
 /* Máy Đếm Nhịp: hàng B đếm ít hơn 1 */
 bn(b,n){return b.I.metro&&n>2?n-1:n},
 itemWall(b){const I=b.I;
  if(I.boots)b.btT=this.t+I.boots.t;
  if(I.stud&&b.stud<I.stud.max-1e-6){b.stud+=I.stud.v;b.dmg+=I.stud.v;this.e('pin',{b:b.id})}
  if(I.drum&&b.c.wall%I.drum.n===0){b.drT=this.t+I.drum.t;b.drX=true;this.e('drum',{b:b.id})}
  if(I.crown&&b.cr<I.crown.max)b.cr++},
 itemFoe(b,e){const I=b.I,al=()=>!e.dead&&e.egg<=0;b.nf++;
  if(I.crown&&b.cr<I.crown.max)b.cr++;
  if(I.edge&&b.nf%I.edge.n===0&&al()){this.e('cross',{x:e.x,y:e.y});this.hurt(e,I.edge.x*b.D,b,'cut')}
  if(I.flint&&al()&&e.immune<=0){if(b.h==='ignatius')this.mark(b,e,1);else{const m=e.brn||(e.brn={n:0,a:0});m.n=Math.min(I.flint.max,m.n+1);m.t=I.flint.t;m.v=I.flint.v;m.s=b}}
  if(I.crack&&al())this.crackOn(e,I.crack.t);
  if(I.tar&&al())e.hvT=this.t+I.tar.t;
  if(I.coil&&b.nf%I.coil.n===0&&al()){this.e('bolt',{x:e.x,y:e.y});this.hurt(e,b.dmg*I.coil.x,b,'boom');this.zap(e,I.coil.t)}
  if(I.ice&&al()){if(e.slowT>0&&this.t>=b.iceT&&++b.iceN>=I.ice.n){b.iceN=0;b.iceT=this.t+I.ice.cd;this.freeze(e,I.ice.fz)}this.slow(e,I.ice.slow,I.ice.t)}
  if(I.frost&&al()){const q=(e.fq||(e.fq=[])).filter(t=>this.t-t<I.frost.w);q.push(this.t);e.fq=q;if(q.length>=I.frost.n){e.fq=[];this.freeze(e,I.frost.fz)}}},
 itemBy(b,e){const I=b.I,l=len(e.x-b.x,e.y-b.y);
  if(I.smoke&&b.c.by%I.smoke.n===0&&!e.kind){this.blind(e,I.smoke.t);this.e('boom',{x:b.x,y:b.y,r:130,c:'smoke'})}
  if(I.grease)this.push(e,(e.x-b.x)/l,(e.y-b.y)/l,I.grease.push,b)},
 itemTick(b){const I=b.I;
  if(I.calm){const k=DT*(1/(1-I.calm.red)-1);for(const s of['stun','root','sil'])if(b[s]>0)b[s]-=k}
  if(I.clear&&this.t>=b.clT&&(b.stun>0||b.root>0||b.sil>0||b.slowT>0||b.charm||b.blind>this.t)){b.clT=this.t+I.clear.cd;b.stun=b.root=b.sil=b.slowT=b.frz=b.stone=b.slp=b.blind=0;b.charm=null;b.firm=Math.max(b.firm,I.clear.t);this.say(b,'THANH TẨY!');this.e('clear',{b:b.id})}
  if(I.potion&&(b.rg+=DT)>=I.potion.t){b.rg=0;this.heal(b,I.potion.v*(b.hp<b.max*I.potion.at?2:1))}
  if(I.seed&&b.sdN<I.seed.max&&(b.sd+=DT)>=I.seed.t){b.sd=0;b.sdN++;b.max+=I.seed.v;this.heal(b,I.seed.v)}
  if(I.magnet&&this.act(b)){const m=I.magnet;for(const e of this.balls)if(e.team!==b.team&&!e.dead&&!e.fix&&e.immune<=0&&!e.fly&&!e.lat){const x=b.x-e.x,y=b.y-e.y,l=len(x,y);if(l<m.r+b.r){e.vx+=x/l*m.f*DT;e.vy+=y/l*m.f*DT}}}
  if(I.shard&&this.act(b)&&(b.shd+=DT)>=I.shard.t){b.shd=0;const a=this.rnd()*TAU,c=dcos(a),s=dsin(a);this.say(b,'ẢO ẢNH!');this.spawn(b,'image',b.x+c*b.r*2.2,b.y+s*b.r*2.2,{hp:I.shard.hp,life:I.shard.life,look:b.h,vx:c*SPEED,vy:s*SPEED,spd:b.spd})}
  if(I.void&&this.act(b)&&(b.vo+=DT)>=I.void.cd){b.vo=0;const m=I.void,q=(this.lo+this.hi)/2;this.say(b,'HỐ ĐEN!');this.e('hole',{b:b.id,x:q,y:q});
   this.zone(b,{k:'void',x:q,y:q,r:m.r,t:m.t,T:m.t,fn:(S,z)=>{for(const p of S.proj)if(p.team!==b.team&&p.life>0&&len(p.x-q,p.y-q)<80){p.life=0;S.e('block',{b:b.id,x:p.x,y:p.y})}
    for(const e of S.balls){if(e.team===b.team||e.dead||e.fix||e.immune>0||e.egg>0||e.firm>0)continue;const x=q-e.x,y=q-e.y,l=len(x,y);if(l<z.r){e.vx+=x/l*m.f*DT;e.vy+=y/l*m.f*DT}if(l<90+e.r&&!(z.a[e.id]>S.t)){z.a[e.id]=S.t+.25;S.hurt(e,b.dmg*m.x,b,'dot')}}}})}},
 /* nhân tốc của trang bị và Nặng Nề */
 itemSpd(b){const I=b.I;let k=1;if(b.btT>this.t)k+=I.boots.spd;if(b.drT>this.t)k+=I.drum.spd;if(I.sun&&b.T>I.sun.t)k+=I.sun.spd;if(b.hvU>this.t)k*=1-.15*b.hvN;return k},
 /* ---- hiệu ứng dùng chung ---- */
 crackOn(e,t){if(!(e.crk>this.t))this.e('crack',{b:e.id});e.crk=Math.max(e.crk,this.t+t)},
 zap(e,t){if(e.dead||e.egg>0||e.stunCD>0||e.firm>0||e.immune>0||e.cling>0||e.box>0)return;e.sil=Math.max(e.sil,t);e.zapT=this.t+t;e.stunCD=t+1.2},
 freeze(e,t){if(e.dead||e.egg>0||e.stunCD>0||e.firm>0||e.immune>0||e.cling>0||e.box>0||e.frzI>this.t||e.fix)return;e.stun=t;e.frz=t;e.stunCD=t+1.2;e.frzI=this.t+t+2;e.dash=null;e.haul=null;e.charge=0;e.launch=0;this.say(e,'ĐÓNG BĂNG!');this.e('freeze',{b:e.id})},
 thaw(e){e.frz=0;e.stun=0;e.frzI=this.t+2;this.e('shatter',{b:e.id,x:e.x,y:e.y})}
})};
})(typeof globalThis!=='undefined'?globalThis:self);
