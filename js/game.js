/* Luồng game: HUB → gacha 3 bóng (giữ cả trận) → đội 3 bóng đánh lần lượt 1v1. Mỗi hiệp: mua trang bị → chọn bóng + tiến hóa (nếu bóng cũ vỡ) → kéo chọn hướng phóng → đánh */
(function(G){'use strict';
const $=s=>document.querySelector(s),app=$('#app'),Z=(k,p)=>G.Snd.sfx(k,p),ri=n=>Math.floor(Math.random()*n),pick=a=>a[ri(a.length)];
const NEED=3,START=6,GAIN=5,HK=G.HKEYS,H=G.HEROES,IT=G.ITEMS,TG={'Cơ bản':'t0','Hàng A':'ta','Hàng B':'tb','Hàng C':'tc','Hệ riêng':'th','Khắc chế':'tk','Huyền thoại':'tl'};
let P={name:'Người chơi '+(100+ri(900)),cup:0,win:0,play:0,music:.6,sound:.8,shake:1,speed:1};
try{const s=JSON.parse(localStorage.getItem('bg_save')||'{}');for(const k in P)if(typeof s[k]===typeof P[k])P[k]=s[k]}catch(e){}
const save=()=>{try{localStorage.setItem('bg_save',JSON.stringify(P))}catch(e){}};
G.CFG=P;G.Snd.music=P.music;G.Snd.sound=P.sound;
let M=null,arena=null,anim=0,tick=0,menuCb=null;
/* tạo phần tử: chữ luôn qua textContent nên tên người chơi không chèn được HTML */
function el(tag,at,...kids){const e=document.createElement(tag);for(const k in at||{}){const v=at[k];if(v==null||v===false)continue;if(k==='on')e.addEventListener('click',v);else if(k==='class')e.className=v;else e.setAttribute(k,v===true?'':v)}for(const x of kids.flat())if(x!=null&&x!==false)e.append(x);return e}
const btn=(t,on,c='',at={})=>el('button',{class:'btn '+c,on:()=>{Z('click');on()},...at},t);
function show(c,...k){cancelAnimationFrame(anim);if(arena){arena.stop();arena=null}const s=el('section',{class:'scr '+c},...k);app.replaceChildren(s);scrollTo(0,0);return s}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)}
function modal(small,onclose,...k){const m=$('#modal'),b=el('div',{class:'card '+(small?'small':''),role:'dialog','aria-modal':'true'},...k);m.replaceChildren(b);m.hidden=false;menuCb=onclose;const f=b.querySelector('button,input');if(f)f.focus()}
function close(run=true){const m=$('#modal');if(m.hidden)return;m.hidden=true;m.replaceChildren();const f=menuCb;menuCb=null;if(run&&f)f()}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')close()});addEventListener('keydown',e=>{if(e.key==='Escape')close()});

/* ================= HUB ================= */
function hub(){
 M=null;clearInterval(tick);G.Snd.play('hub');
 const cv=el('canvas',{id:'pit','aria-hidden':'true'}),wide=innerWidth<innerHeight,box=el('div',{class:'pitbox'},cv,el('div',{class:'grp',role:'group','aria-label':'Lọc nhóm tướng'}),el('p',{class:'dim hint'},`${HK.length} tướng. Chạm vào một bóng để xem nội tại.`));cv.width=640;cv.height=wide?480:640;groups(box.querySelector('.grp'),'Tất cả',g=>box.group(g));
 show('hub',
  el('div',{class:'row'},el('button',{class:'pill',on:()=>{Z('click');settings()},title:'Đổi tên'},P.name),el('span',{class:'pill'},'Cúp ',el('b',{},String(P.cup))),el('span',{class:'pill dim'},`Thắng ${P.win}/${P.play}`),el('span',{class:'sp'}),btn('Cài đặt',settings)),
  el('div',{class:'hero'},el('div',{},el('h1',{class:'logo'},'BÓNG ',el('span',{},'ĐẤU')),
   el('p',{},'Quay gacha ra đội 3 bóng, sắm trang bị, chọn hướng rồi phóng. Bóng vỡ thì bóng kế vào, hạ hết 3 bóng địch là thắng.'),
   el('div',{class:'modes'},btn('Đấu online',()=>online('queue'),'go'),btn('Đấu với máy',()=>begin('bot',0,pick(['Máy Bự','Lăn Lóc','Cục Tức','Bi Sắt'])),'me'),btn('Phòng bạn bè',friends),btn('Sổ tay tướng',codex),btn('Sổ tay trang bị',()=>gearBook()))),box),
  el('div',{class:'dim'},'Nhạc CC0: XCVG, wipics, Joth (OpenGameArt)'));
 pit(cv,h=>peek(box,h));
}
/* hàng nút lọc theo nhóm */
function groups(row,cur,on){row.replaceChildren(...['Tất cả',...Object.keys(G.GROUPS)].map(g=>el('button',{class:'gb','aria-pressed':String(g===cur),on:()=>{Z('click');for(const b of row.children)b.setAttribute('aria-pressed',String(b.textContent===g));on(g)}},g)))}
const inG=(g,h)=>!G.GROUPS[g]||G.GROUPS[g].includes(h),groupOf=h=>Object.keys(G.GROUPS).find(g=>G.GROUPS[g].includes(h));
/* thẻ thông tin nhanh của một bóng ngoài sảnh */
function peek(box,h){const old=box.querySelector('.peek');if(old)old.remove();if(!h)return;const x=H[h],ps=x.passive(x.P);
 box.append(el('div',{class:'card peek',role:'status'},el('div',{class:'row'},G.heroCanvas(h,64),el('div',{class:'sp'},el('h2',{},x.name),el('div',{class:'dim'},x.title+' · '+x.role),el('span',{class:'gt'},'Nhóm '+groupOf(h))),el('button',{class:'x','aria-label':'Đóng',on:()=>{Z('click');box.pick(null)}},'✕')),statLine(h),el('p',{},el('b',{},'Nội tại – '+ps[0]+': '),ps[1]),el('div',{class:'row two'},btn('Xem 9 tiến hóa',()=>codex(h),'me'),btn('Xem đánh thử',()=>demo(h)))))}
function pit(cv,pick){const c=cv.getContext('2d'),HH=cv.height,R=HH<640?41:49,n=HK.length,C=HH<640?6:5,bs=HK.map((h,i)=>({h,x:60+i%C*(520/(C-1)),y:60+(i/C|0)*(HH-130)/Math.ceil(n/C-1||1),f:1,vx:(Math.random()-.5)*340,vy:-ri(240),r:R*(.75+.25*H[h].size),b:1+ri(4),q:0}));let l=performance.now(),sel=null,grp='Tất cả';cv.parentNode.group=g=>{grp=g;if(sel&&!inG(g,sel))cv.parentNode.pick(null);for(const b of bs)if(inG(g,b.h)&&G.GROUPS[g]){b.vy=-420-Math.random()*260;b.q=.2}};
 cv.parentNode.pick=h=>{sel=h;pick(h)};
 const at=e=>{const r=cv.getBoundingClientRect(),s=Math.min(r.width/640,r.height/HH);return[(e.clientX-r.left-(r.width-640*s)/2)/s,(e.clientY-r.top-(r.height-HH*s)/2)/s]};
 cv.onpointerdown=e=>{const[x,y]=at(e);let t=null,m=1e9;for(const b of bs){if(!inG(grp,b.h))continue;const d=Math.hypot(b.x-x,b.y-y)-b.r;if(d<26&&d<m){m=d;t=b}}if(!t)return;const a=Math.atan2(t.y-y,t.x-x);t.vx+=Math.cos(a)*300;t.vy-=360;t.q=.3;Z('hit',.5);cv.parentNode.pick(t.h)};
 const f=n=>{anim=requestAnimationFrame(f);const d=Math.min(.03,Math.max(0,n-l)/1000);l=n;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,640,HH);
  for(const b of bs){b.f+=((inG(grp,b.h)?1:.13)-b.f)*Math.min(1,d*9);b.vy+=760*d;b.vx*=Math.pow(.7,d);b.x+=b.vx*d;b.y+=b.vy*d;b.q*=Math.pow(.002,d);b.b-=d;if(b.b<-.12)b.b=1+Math.random()*4;if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)}if(b.x>640-b.r){b.x=640-b.r;b.vx=-Math.abs(b.vx)}if(b.y>HH-14-b.r){b.y=HH-14-b.r;if(b.vy>60)b.q=.16;b.vy=-Math.max((HH<640?300:400)+Math.random()*220,b.vy*.8);b.vx+=(Math.random()-.5)*160}if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)}}
  for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],b=bs[j],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,o=a.r+b.r-L;if(o>0){const x=dx/L,y=dy/L,v=(a.vx-b.vx)*x+(a.vy-b.vy)*y;a.x-=x*o/2;a.y-=y*o/2;b.x+=x*o/2;b.y+=y*o/2;if(v>0){a.vx-=v*x;a.vy-=v*y;b.vx+=v*x;b.vy+=v*y;if(v>120)a.q=b.q=.1}}}
  bs.sort((a,b)=>a.f-b.f);for(const b of bs){c.save();c.globalAlpha=b.f;c.translate(b.x,b.y);if(b.h===sel){c.lineWidth=7;c.strokeStyle='#ffd23f';c.beginPath();c.arc(0,0,b.r+7,0,7);c.stroke()}c.scale(1+b.q,1-b.q);G.drawHero(c,b.h,0,0,b.r*.92,{t:n/1000,lx:b.vx/500,ly:b.vy/700,blink:b.b<0});c.restore()}};anim=requestAnimationFrame(f)}
function settings(){const n=el('input',{type:'text',maxlength:14,id:'nm'});n.value=P.name;const rg=(t,k,mx=1)=>{const i=el('input',{type:'range',min:0,max:mx,step:.05,'aria-label':t});i.value=P[k];i.oninput=()=>{P[k]=+i.value;G.Snd.music=P.music;G.Snd.sound=P.sound;G.Snd.vol();save()};i.onchange=()=>k==='sound'&&Z('hit',.8);return el('label',{},t,i)};
 modal(true,()=>{const v=n.value.trim();if(v)P.name=v.slice(0,14);save();if(!M)hub()},el('h2',{},'Cài đặt'),el('label',{for:'nm'},'Tên'),n,rg('Nhạc nền','music'),rg('Hiệu ứng âm thanh','sound'),rg('Rung màn hình','shake'),btn('Xong',()=>close(),'go'))}
const statLine=h=>{const x=H[h],w=(v,a,b)=>v<.97?a:v>1.03?b:'Thường';return el('div',{class:'stats'},el('span',{},'Máu ',el('b',{},String(x.hp))),el('span',{},'Dame ',el('b',{},String(x.P.dmg))),el('span',{},'Tốc độ ',el('b',{},w(x.spd,'Chậm','Nhanh'))),el('span',{},'Độ bật ',el('b',{},w(x.knock,'Yếu','Mạnh'))),el('span',{},'Cỡ ',el('b',{},w(x.size,x.size<.9?'Nhỏ':'Vừa','To'))))};
/* trận mẫu: xem tướng đánh thử, tiến hóa ngẫu nhiên */
function demo(h){let A=null;const cv=el('canvas',{class:'demo','aria-label':'Trận đánh thử'}),t=el('div',{class:'dim'}),rs=()=>[0,0,0].map(()=>ri(3));
 const go=()=>{if(A)A.stop();const o=pick(HK.filter(k=>k!==h)),ev=rs(),E=H[h].evo(H[h].P);t.replaceChildren('Gặp ',el('b',{},H[o].name),' · tiến hóa: '+ev.map((v,i)=>E[i][v][0]).join(', '));A=new G.Arena(cv,new G.Sim(ri(1e9),[{h,ev,items:[],aim:ri(3600)}],[{h:o,ev:rs(),items:[],aim:ri(3600)}]),0,{die(){},tick(){},end(){}});A.intro=.5};
 const out=()=>{if(A)A.stop();A=null};modal(true,out,el('div',{class:'row'},el('h2',{class:'sp'},H[h].name+' đánh thử'),el('button',{class:'x','aria-label':'Đóng',on:()=>close()},'✕')),cv,t,el('div',{class:'row two'},btn('Trận khác',go,'go'),btn('Tiến hóa',()=>{out();codex(h)})));go()}
let cg='Tất cả';
function codex(h){h=typeof h==='string'?h:HK[0];if(!inG(cg,h))cg='Tất cả';const gr=el('div',{class:'grp'});groups(gr,cg,g=>{cg=g;codex(inG(g,h)?h:G.GROUPS[g][0])});const x=H[h],ps=x.passive(x.P),ev=x.evo(x.P);
 modal(false,null,el('div',{class:'row'},el('h2',{},'Sổ tay tướng'),el('span',{class:'sp'}),btn('Đóng',()=>close())),
  gr,el('div',{class:'pool cx'},HK.filter(k=>inG(cg,k)).map(k=>el('button',{class:'chip',on:()=>{Z('click');codex(k)},'aria-pressed':String(k===h)},G.heroCanvas(k,44),H[k].name))),
  el('div',{class:'pas'},G.heroCanvas(h,120),el('div',{},el('h2',{},x.name),el('div',{class:'dim'},x.title+' · '+x.role),statLine(h),el('p',{style:'margin-top:6px'},el('b',{},ps[0]+': '),ps[1]),btn('Xem đánh thử',()=>demo(h),'me'))),witchNote(h),
  ['A · mỗi lần chạm','B · đếm chạm','C · theo thời gian'].map((t,i)=>el('div',{},el('div',{class:'sec'},t),el('div',{class:'opts'},ev[i].map((e,k)=>el('div',{class:'opt'},...opt2(h,i,e,k)))))));
 const on=$('#modal .chip[aria-pressed=true]'),bx=on&&on.parentNode;if(bx){bx.scrollLeft=on.offsetLeft-bx.offsetLeft-60;bx.scrollTop=on.offsetTop-bx.offsetTop-60}}

let gb='Tất cả';
function gearBook(){const T0=['Tất cả',...Object.keys(TG)],ks=G.IKEYS.filter(k=>gb==='Tất cả'||IT[k].tag===gb);
 modal(false,null,el('div',{class:'row'},el('h2',{},'Sổ tay trang bị'),el('span',{class:'sp'}),btn('Đóng',()=>close())),
  el('div',{class:'grp'},T0.map(t=>el('button',{class:'gb','aria-pressed':String(t===gb),on:()=>{Z('click');gb=t;gearBook()}},t))),
  el('div',{class:'dim'},`${G.IKEYS.length} món, mỗi bóng đeo 3. Mỗi món có chỉ số và một nội tại. Huyền thoại chỉ hiện từ hiệp ${G.LEG_ROUND}.`),
  el('div',{class:'book'},ks.map(k=>el('div',{class:'chip gear '+(IT[k].leg?'leg':'')},el('span',{class:'gi'},G.itemCanvas(k,44)),el('span',{},IT[k].name,el('i',{class:'tg '+TG[IT[k].tag]},IT[k].tag),el('i',{class:'tg gold'},IT[k].cost+' vàng'),itx(k),IT[k].sys&&el('small',{class:'sys'},'Dùng cho: '+G.SYS[IT[k].sys].h.map(h=>H[h].name).join(', ')))))))}

/* ================= ONLINE ================= */
async function online(kind,code){
 const wait=el('p',{},'Đang kết nối…');let quitted=false;modal(true,()=>{quitted=true;G.Net.stop();G.Net.raw({t:'cancel'})},el('h2',{},kind==='queue'?'Tìm đối thủ':'Phòng bạn bè'),wait,btn('Hủy',()=>close()));
 G.Net.on=msg=>{switch(msg.t){
  case'dial':wait.textContent='Đã thấy đối thủ, đang nối thẳng hai máy…';break;
  case'waking':wait.textContent='Máy chủ đang ngủ, đang đánh thức… (khoảng 1 phút)';break;
  case'queued':wait.textContent=G.Net.p2p()?'Đang chờ người chơi khác… Máy bạn làm chủ trận này, giữ trang mở nhé.':'Đang chờ người chơi khác…';break;
  case'room':wait.replaceChildren('Gửi mã này cho bạn bè:',el('span',{class:'code',style:'display:block'},msg.code));break;
  case'err':close(false);toast(msg.m);break;
  case'match':close(false);begin('net',msg.side,msg.foe);break;
  case'prep':if(M){M.prep={round:msg.round,end:performance.now()+msg.sec*1000,score:msg.score};if(M.wait){M.wait=false;nextRound()}}break;
  case'foeready':if(M){M.foeReady=true;toast(M.foe+' đã sẵn sàng')}break;
  case'fight':if(M)fight(msg.seed,msg.balls);break;
  case'foegone':toast(`${M?M.foe:'Đối thủ'} mất mạng, chờ tối đa ${msg.sec}s`);break;
  case'foeback':toast(`${M?M.foe:'Đối thủ'} đã quay lại`);break;
  case'relink':toast('Mất mạng, đang nối lại…');break;
  case'resumed':toast('Đã nối lại');break;
  case'scored':if(M){M.srv=msg;if(msg.desync)toast('Hai máy ra kết quả khác nhau, vòng này không tính')}break;
  case'over':if(M){M.over=msg;if(M.phase!=='fight'&&M.phase!=='res')final()}break;
  case'closed':close(false);if(M&&M.mode==='net'&&!M.over){toast('Mất kết nối');hub()}break}};
 try{await G.Net.connect(P.name)}catch(e){if(quitted)return;close(false);toast(G.Net.none()?'Trình duyệt này không hỗ trợ đấu trực tiếp. Thử Chrome, Edge hoặc Safari mới.':'Chưa nối được máy chủ online. Bạn vẫn đấu với máy được.');return}
 if(quitted||$('#modal').hidden)return;G.Net.start(kind==='join'?{t:'join',code}:{t:kind})}
function friends(){const i=el('input',{type:'text',maxlength:5,placeholder:'Mã 5 ký tự',style:'text-transform:uppercase','aria-label':'Mã phòng'});
 modal(true,null,el('h2',{},'Phòng bạn bè'),btn('Tạo phòng mới',()=>online('create'),'go'),el('div',{class:'row',style:'flex-wrap:nowrap'},i,btn('Vào',()=>i.value.trim()&&online('join',i.value.trim()),'me')),btn('Đóng',()=>close()))}

/* ================= TRẬN ================= */
const draw3=()=>{const k=HK.slice(),o=[];while(o.length<3)o.push(k.splice(ri(k.length),1)[0]);return o.map(h=>({h,ev:[-1,-1,-1]}))};
function begin(mode,side,foe){M={mode,side,foe,score:[0,0],round:1,squad:draw3(),pick:0,bag:[],worn:[],gold:START,spun:false,seenGacha:false,live:[null,null],dead:[[],[]],aim:-1,bot:{squad:draw3(),bag:[],gold:START},phase:'wait',prep:null};if(mode==='bot')nextRound();else M.wait=true}
function nextRound(){
 if(M.srv&&M.srv.desync&&M.back){[M.live,M.dead]=M.back}
 if(M.mode==='net'){if(!M.prep){M.wait=true;return}M.round=M.prep.round;M.end=M.prep.end;const q=M.prep.score;M.score=M.side?[q[1],q[0]]:q.slice();M.prep=null}
 const L=mine();if(L)M.pick=M.squad.findIndex(b=>b.h===L.h);else if(gone(M.squad[M.pick].h))M.pick=M.squad.findIndex(b=>!gone(b.h));M.aim=M.side?1800:0;
 M.foeReady=false;M.srv=null;M.sent=false;M.shop=roll(M);
 clearInterval(tick);if(M.mode==='net')tick=setInterval(()=>{if(!M){clearInterval(tick);return}const s=Math.max(0,Math.ceil((M.end-performance.now())/1000));document.querySelectorAll('.clock').forEach(e=>{e.textContent=s+'s';e.classList.toggle('hot',s<=10)});if(s<=0&&!M.sent&&['shop','gacha','evo','aim'].includes(M.phase)){const b=M.squad[M.pick];b.ev=b.ev.map(v=>v<0?ri(3):v);ready()}},250);
 if(M.seenGacha)shop();else gacha()}
const SHOP=5;
/* tướng còn sống trong đội hợp với món k */
const fitOf=k=>M.squad.map(b=>b.h).filter(h=>!gone(h)&&G.fits(h,k));
/* 5 món mỗi lượt, ít nhất 1 món hợp đội; từ hiệp 3 có 10% hiện 1 món huyền thoại */
function roll(E){const is=G.IKEYS.filter(i=>!E.bag.includes(i)&&!IT[i].leg&&M.squad.some(b=>!gone(b.h)&&G.works(b.h,i))),o=[],take=l=>{const k=pick(l);is.splice(is.indexOf(k),1);o.push({id:k})},f=is.filter(k=>fitOf(k).length);
 if(f.length)take(f);while(o.length<SHOP&&is.length)take(is);const L=G.IKEYS.filter(i=>IT[i].leg&&!E.bag.includes(i));if(M.round>=G.LEG_ROUND&&L.length&&Math.random()<.1)o[o.length-1]={id:pick(L)};return o.sort(()=>Math.random()-.5)}
/* chữ của một món: chỉ số trắng, tên nội tại vàng; nội tại không chạy với bóng h thì mờ đi */
const itx=(k,h)=>{const x=IT[k],no=h&&!G.works(h,k);return[el('b',{class:'st'},x.stat),el('small',{class:no?'no':''},no?`Nội tại không có tác dụng với ${H[h].name} (cần ${G.SYS[x.sys].name}).`:[el('b',{},x.pn+': '),x.d])]};
const canWear=k=>M.worn.length<G.MAX_ITEMS&&!(IT[k].leg&&M.worn.some(w=>IT[w].leg)),half=k=>Math.floor(IT[k].cost/2);
/* bóng đang trụ trên sân (nếu có) và bóng đã vỡ */
const mine=()=>M.live[M.side],foeB=()=>M.live[1-M.side],gone=h=>M.dead[M.side].includes(h);
/* đội hình: bóng vỡ bị mờ, bóng địch chưa lộ là dấu hỏi */
const team=(foe,sz=30)=>{const s=foe?1-M.side:M.side,cur=M.on&&M.on[s],l=foe?[...M.dead[s],...(M.live[s]?[M.live[s].h]:cur&&!M.dead[s].includes(cur)?[cur]:[])]:M.squad.map(b=>b.h);while(l.length<3)l.push(null);return el('span',{class:'team '+(foe?'foe':'')},l.map(h=>h?el('span',{class:M.dead[s].includes(h)?'x':h===cur?'on':'',title:H[h].name},G.heroCanvas(h,sz)):el('span',{class:'q',title:'Chưa lộ'},'?')))};
const top=t=>el('div',{class:'row top'},el('h2',{},t),el('span',{class:'sp'}),team(false,24),el('span',{class:'dim'},'vs'),team(true,24),el('span',{class:'pill'},'Vàng ',el('b',{},String(M.gold))),M.mode==='net'&&el('span',{class:'pill clock',title:'Thời gian chuẩn bị'},'…'),btn('Thoát',quit));
function quit(){modal(true,null,el('h2',{},'Bỏ trận này?'),el('p',{},'Thoát giữa trận được tính là thua.'),el('div',{class:'row'},btn('Ở lại',()=>close(),'go'),btn('Thoát',()=>{close(false);if(M.mode==='net')G.Net.raw({t:'quit'});M.over={w:M.mode==='net'?1-M.side:1,why:'quit'};final()})))}
function gacha(){
 M.phase='gacha';M.seenGacha=true;const T=M.squad,done=el('div',{class:'row foot',style:'justify-content:center;visibility:hidden'});
 const sl=T.map(()=>el('div',{class:'slot spin'},el('div',{class:'win'}),el('h3',{},'…'),el('small',{class:'dim'},'\u00a0')));
 show('gacha',top('Gacha 3 bóng'),el('p',{class:'dim',style:'text-align:center'},'Đây là đội của bạn. Bóng vào sân lần lượt, vỡ là bị loại. Hết 3 bóng là thua.'),el('div',{class:'machine'},sl),done);
 const im={};HK.forEach(k=>im[k]=G.heroCanvas(k,200));let i=0;
 const land=j=>{const s=sl[j],h=T[j].h;if(!s.isConnected)return;s.className='slot land';s.firstChild.replaceChildren(G.heroCanvas(h,200));s.children[1].textContent=H[h].name;s.children[2].textContent=H[h].role;Z('pop');if(j===2){Z('star');done.style.visibility='visible';done.lastChild.focus({preventScroll:true})}};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)T.forEach((_,j)=>land(j));else{const go=setInterval(()=>{if(!sl[0].isConnected)return clearInterval(go);i++;sl.forEach((s,j)=>{if(i<10+j*7){const n=im[HK[(i+j*2)%HK.length]],c=n.cloneNode();c.getContext('2d').drawImage(n,0,0);s.firstChild.replaceChildren(c)}else if(i===10+j*7)land(j)});if(i<24)Z('crank');else clearInterval(go)},70)}
 if(!M.spun)done.append(btn('Quay lại · 2 vàng',()=>{M.gold-=2;M.spun=true;M.squad=draw3();gacha()}));
 done.append(btn('Vào cửa hàng →',shop,'go'))}
function shop(){
 M.phase='shop';G.Snd.play('shop');
 show('shop',top('Cửa hàng trang bị'),
  el('div',{class:'offers'},M.shop.map(o=>{const x=o.id&&IT[o.id];if(!x)return el('div',{class:'card offer sold'},el('div',{class:'ico'},'✓'),el('div',{class:'tx'},el('h3',{},'Đã mua')));const f=fitOf(o.id);
   return el('button',{class:'card offer '+(x.cost>M.gold?'poor ':'')+(x.leg?'leg':''),on:()=>buy(o)},el('div',{class:'ico'},G.itemCanvas(o.id,innerWidth<720?48:84)),el('div',{class:'tx'},el('i',{class:'tg '+TG[x.tag]},x.tag),f.length>0&&el('i',{class:'tg fit'},'Hợp ',f.map(h=>H[h].name).join(', ')),el('h3',{},x.name),itx(o.id)),el('span',{class:'price'},x.cost+' vàng'))}),!M.shop.length&&el('p',{class:'dim'},'Bạn đã mua hết trang bị.')),
  el('div',{class:'row'},btn('Đổi hàng · 1 vàng',()=>{if(M.gold<1){Z('no');return toast('Không đủ vàng')}M.gold--;M.shop=roll(M);Z('crank');shop()}),el('span',{class:'dim'},'Vàng dư giữ sang hiệp sau.')),
  wear(()=>shop(),mine()&&mine().h),
  el('span',{class:'sp'}),el('div',{class:'row foot'},el('span',{class:'sp'}),btn(mine()?'Chọn hướng phóng →':'Chọn bóng vào sân →',()=>mine()?aim():evo(M.pick),'go')))}
/* túi trang bị: chạm để đeo / tháo, tối đa 3 món; bán lại được nửa giá */
function wear(redraw,h){return el('div',{class:'card'},el('div',{class:'sec'},`Trang bị đang đeo ${M.worn.length}/${G.MAX_ITEMS} · chạm để đeo hoặc tháo`),
 M.bag.length?el('div',{class:'pool bag'},M.bag.map(k=>el('div',{class:'chip gear '+(IT[k].leg?'leg ':'')+(M.worn.includes(k)?'on':'')},el('button',{class:'gb0','aria-pressed':String(M.worn.includes(k)),on:()=>{if(M.worn.includes(k))M.worn=M.worn.filter(x=>x!==k);else if(M.worn.length>=G.MAX_ITEMS){Z('no');return toast('Đeo tối đa 3 món. Tháo bớt một món trước.')}else if(!canWear(k)){Z('no');return toast('Mỗi bóng chỉ đeo 1 món huyền thoại.')}else M.worn.push(k);Z('pickEvo');redraw()}},el('span',{class:'gi'},G.itemCanvas(k,34)),el('span',{},IT[k].name,itx(k,h))),
  el('button',{class:'sell','aria-label':`Bán ${IT[k].name} lấy ${half(k)} vàng`,on:()=>{M.gold+=half(k);M.bag=M.bag.filter(x=>x!==k);M.worn=M.worn.filter(x=>x!==k);Z('buy');toast(`Đã bán ${IT[k].name}, +${half(k)} vàng`);redraw()}},'Bán +'+half(k))))):el('p',{class:'dim'},'Chưa có trang bị nào.'))}
function buy(o){const x=IT[o.id];if(x.cost>M.gold){Z('no');return toast('Không đủ vàng')}M.gold-=x.cost;M.bag.push(o.id);if(canWear(o.id))M.worn.push(o.id);Z('buy');toast(`Đã mua ${x.name}`);o.id=null;shop()}
/* ruột thẻ tiến hóa; tướng có nhánh thì thêm nhãn nhánh */
const opt=(h,e,k)=>{const p=H[h].path;return[p&&el('i',{class:'br b'+k},p[k]),el('b',{},e[0]),el('span',{},p?e[1].replace(p[k]+' · ',''):e[1])].filter(Boolean)};
/* thiếu nữ: mỗi ô hiện thêm mặt phù thủy ở dưới */
const opt2=(h,r,e,k)=>{const w=H[h].witch;if(!w)return opt(h,e,k);const q=H[w].evo(H[w].P)[r][k];return[...opt(h,e,k),el('div',{class:'wf'},el('b',{},q[0]),el('span',{},q[1]))]};
const witchNote=h=>{const w=H[h].witch;if(!w)return null;const x=H[w],p=x.passive(x.P);return el('div',{class:'wn'},G.heroCanvas(w,58),el('p',{},el('b',{},'Hóa '+x.name+' – '+p[0]+': '),p[1],el('small',{},'Khi Ô Uế đầy, bóng đổi hẳn sang phù thủy và dùng phần chữ tím của ô đã chọn.')))};
function evo(i){
 M.phase='evo';M.pick=i;const T=M.squad,b=T[i],x=H[b.h],ps=x.passive(x.P),ev=x.evo(x.P),left=b.ev.filter(v=>v<0).length,y=scrollY;
 const F=foeB();
 show('evo-s',top('Chọn bóng vào sân'),F&&el('div',{class:'row scout'},G.heroCanvas(F.h,44),el('span',{},'Địch đang trụ sân: ',el('b',{},H[F.h].name),` · còn ${Math.ceil(F.hp)} máu`)),
  el('div',{class:'tabs',role:'tablist'},T.map((q,j)=>el('button',{class:'tab',role:'tab',disabled:gone(q.h),'aria-selected':String(j===i),on:()=>{Z('click');evo(j)}},G.heroCanvas(q.h,58),el('span',{},el('b',{},H[q.h].name),gone(q.h)?el('small',{class:'dim'},'Đã vỡ'):el('span',{class:'dots'},q.ev.map(v=>el('i',{class:v>=0?'on':''}))))))),
  el('div',{class:'card pas col'},el('p',{},el('b',{},ps[0]+': '),ps[1]),statLine(b.h),x.path&&left===0&&b.ev[0]===b.ev[1]&&b.ev[1]===b.ev[2]&&el('p',{class:'same'},`Đủ 3 tiến hóa nhánh ${x.path[b.ev[0]]}: mọi chiêu rẻ hơn ${Math.round(x.P.path*100)}%.`),witchNote(b.h)),
  [['A','Mỗi lần chạm'],['B','Đếm chạm'],['C','Theo thời gian']].map(([a,t],r)=>el('div',{class:'evo'},el('div',{},el('b',{},a),el('span',{class:'dim'},t)),el('div',{class:'opts'},ev[r].map((e,k)=>el('button',{class:'opt','aria-pressed':String(b.ev[r]===k),on:()=>{b.ev[r]=k;Z('pickEvo');evo(i)}},...opt2(b.h,r,e,k)))))),
  M.bag.length>0&&wear(()=>evo(i),b.h),
  el('div',{class:'row foot'},btn('← Shop',shop),btn('Ngẫu nhiên',()=>{b.ev=b.ev.map(()=>ri(3));Z('crank');evo(i)}),el('span',{class:'sp'}),btn(left?`Còn ${left} lựa chọn`:'Chọn hướng →',aim,'go',{disabled:left>0})));
 app.firstChild.style.animation='none';scrollTo(0,y)}
function botBall(){const E=M.bot;for(let n=0;n<9;n++){const alive=E.squad.map(b=>b.h).filter(h=>!M.dead[1].includes(h)),o=G.IKEYS.filter(k=>!E.bag.includes(k)&&IT[k].cost<=E.gold&&alive.some(h=>G.works(h,k))&&(!IT[k].leg||(M.round>=G.LEG_ROUND&&Math.random()<.15)));if(!o.length)break;const fo=o.filter(k=>alive.some(h=>G.fits(h,k))),k=pick(fo.length&&Math.random()<.5?fo:o);E.gold-=IT[k].cost;E.bag.push(k)}
 /* đeo món chạy được với bóng h, ưu tiên món hợp */
 const gearFor=h=>{const l=E.bag.filter(k=>G.works(h,k)).map(k=>[Math.random()+(G.fits(h,k)?.6:0)+IT[k].cost*.12,k]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]),r=[];for(const k of l)if(r.length<G.MAX_ITEMS&&!(IT[k].leg&&r.some(w=>IT[w].leg)))r.push(k);return r};
 /* máy phóng về phía địch lệch tối đa 60°; khi bóng của bạn đang trụ sân thì máy đánh thử vài trận để chọn bóng khắc chế */
 const aim=(1800+ri(1200)-600)%3600,L=M.live[1];if(L)return{...L,items:gearFor(L.h),aim};
 const F=M.live[0],al=E.squad.filter(b=>!M.dead[1].includes(b.h)).map(b=>({h:b.h,ev:[ri(3),ri(3),ri(3)],items:gearFor(b.h),aim}));if(!F)return pick(al);
 let best=al[0],top=-1;for(const b of al){let w=0;for(let i=0;i<5;i++)if(new G.Sim(ri(4294967296),[{...F,items:M.worn,aim:ri(3600)}],[b]).run().winner===1)w++;if(w>top){top=w;best=b}}return best}
/* kéo để chọn hướng bóng bay ra; đường chấm vẽ sẵn cú nảy tường đầu tiên */
function aim(){
 M.phase='aim';const b=M.squad[M.pick],L=mine(),F=foeB(),W=G.ARENA,r=G.BALL_R*H[b.h].size,ox=M.side?W-G.START_X:G.START_X,oy=W/2,fx=W-ox;
 const cv=el('canvas',{id:'aim',tabindex:0,role:'slider','aria-label':'Hướng phóng','aria-valuemin':0,'aria-valuemax':359}),c=cv.getContext('2d');cv.width=cv.height=800;
 const draw=()=>{const a=M.aim*Math.PI/1800,k=.8;cv.setAttribute('aria-valuenow',Math.round(M.aim/10));c.setTransform(k,0,0,k,0,0);c.fillStyle='#1d1748';c.fillRect(0,0,W,W);c.strokeStyle='rgba(140,120,255,.14)';c.lineWidth=2;c.beginPath();for(let i=1;i<10;i++){c.moveTo(i*100,0);c.lineTo(i*100,W);c.moveTo(0,i*100);c.lineTo(W,i*100)}c.stroke();
  c.setLineDash([14,12]);c.strokeStyle='rgba(255,93,125,.55)';c.lineWidth=4;c.strokeRect(300,300,400,400);c.setLineDash([]);
  let x=ox,y=oy,dx=Math.cos(a),dy=Math.sin(a),d=r+30;for(let i=0;i<26;i++){let px=x+dx*(i?34:d),py=y+dy*(i?34:d);if(px<r||px>W-r){dx=-dx;px=Math.max(r,Math.min(W-r,px))}if(py<r||py>W-r){dy=-dy;py=Math.max(r,Math.min(W-r,py))}x=px;y=py;c.globalAlpha=1-i/28;c.fillStyle='#39d0ff';c.beginPath();c.arc(x,y,9-i*.2,0,7);c.fill()}c.globalAlpha=1;
  c.save();c.translate(ox,oy);c.rotate(a);c.fillStyle='#ffd23f';c.strokeStyle=G.INK;c.lineWidth=8;c.lineJoin='round';c.beginPath();c.moveTo(r+14,-13);c.lineTo(r+80,-13);c.lineTo(r+80,-34);c.lineTo(r+132,0);c.lineTo(r+80,34);c.lineTo(r+80,13);c.lineTo(r+14,13);c.closePath();c.stroke();c.fill();c.restore();
  c.lineWidth=7;c.strokeStyle='#39d0ff';c.beginPath();c.arc(ox,oy,r+5,0,7);c.stroke();G.drawHero(c,b.h,ox,oy,r,{t:0,lx:Math.cos(a),ly:Math.sin(a)});
  if(F)G.drawHero(c,F.h,fx,oy,G.BALL_R*H[F.h].size,{t:0});else{c.fillStyle='#0d0824';c.beginPath();c.arc(fx,oy,40,0,7);c.fill();c.fillStyle='#ff5d5d';c.font='44px Bungee, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',fx,oy+3)}c.lineWidth=7;c.strokeStyle='#ff5d5d';c.beginPath();c.arc(fx,oy,F?G.BALL_R*H[F.h].size+5:42,0,7);c.stroke()};
 const set=v=>{v=((Math.round(v)%3600)+3600)%3600;if(Math.floor(v/150)!==Math.floor(M.aim/150))Z('crank',.4);M.aim=v;draw()},to=e=>{const q=cv.getBoundingClientRect(),x=(e.clientX-q.left)/q.width*W-ox,y=(e.clientY-q.top)/q.height*W-oy;if(Math.hypot(x,y)>r*.6)set(Math.atan2(y,x)*1800/Math.PI)};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);to(e)};cv.onpointermove=e=>{if(e.buttons)to(e)};
 cv.onkeydown=e=>{const s={ArrowLeft:-50,ArrowUp:-50,ArrowRight:50,ArrowDown:50}[e.key];if(s){e.preventDefault();set(M.aim+s)}else if(e.key==='Enter')ready()};
 show('aim-s',top('Chọn hướng phóng'),el('p',{class:'dim'},L?`${H[b.h].name} ở lại sân với ${Math.ceil(L.hp)} máu. `:'','Kéo trên sân để ngắm. Khung đỏ là chỗ bo thu về cuối hiệp.'),cv,el('div',{class:'row foot'},btn(L?'← Shop':'← Tiến hóa',()=>L?shop():evo(M.pick)),btn('PHÓNG!',ready,'go')));draw();if(document.fonts)document.fonts.ready.then(()=>cv.isConnected&&draw());cv.focus({preventScroll:true})}
function ready(){close(false);if(M.sent)return;M.sent=true;const q=M.squad[M.pick],b={h:q.h,ev:q.ev.slice(),items:M.worn.slice(),aim:M.aim};if(M.mode==='bot')return fight(ri(4294967296),[{...b,...mine()},botBall()]);
 M.phase='wait';show('res',el('h2',{},M.foeReady?'Vào trận…':`Chờ ${M.foe}…`),G.heroCanvas(b.h,160));G.Net.send({t:'ball',ball:b,round:M.round})}

let lock=null;const awake=async on=>{try{if(on&&navigator.wakeLock)lock=await navigator.wakeLock.request('screen');else if(!on&&lock){lock.release();lock=null}}catch(e){}};
function fight(seed,two){
 M.phase='fight';M.on=two.map(b=>b.h);close(false);$('#toast').classList.remove('on');awake(true);const my=M.side,sim=new G.Sim(seed,[two[0]],[two[1]]),ui={};
 const side=(b,cls,name)=>{const bar=el('i'),n=el('small',{class:'num'}),ev=H[b.h].evo(b.P),u=ui[b.id]={bar,n,h:b.h};
  return u.box=el('div',{class:'side '+cls+(H[b.h].from?' wit':'')},el('div',{class:'fh'},G.heroCanvas(b.h,64),el('div',{},el('h3',{},name),el('div',{class:'bar'},bar),n)),
   el('div',{class:'evs'},b.ev.map((v,i)=>el('div',{},el('b',{},'ABC'[i]),el('span',{},ev[i][v][0],el('small',{},ev[i][v][1]))))),
   b.items.length>0&&el('div',{class:'its'},b.items.map(k=>el('span',{title:`${IT[k].name}: ${IT[k].stat}. ${IT[k].d}`,class:G.works(b.h,k)?'':'no'},G.itemCanvas(k,24),el('small',{},IT[k].name)))))};
 const cv=el('canvas',{id:'cv',role:'img','aria-label':'Sân đấu'}),sp=btn('×'+P.speed,()=>{P.speed=P.speed===1?2:1;save();sp.textContent='×'+P.speed;arena.speed=P.speed},'',{title:'Tốc độ xem'}),tm=el('span',{class:'pill'},'0s');
 show('fight',el('div',{class:'row hud'},team(false),tm,team(true),sp),el('div',{class:'stage'},side(sim.balls[my],'',P.name),cv,side(sim.balls[1-my],'foe',M.foe)));
 G.Snd.play('battle');let fr=0;
 arena=new G.Arena(cv,sim,my,{die(){},tick(){if(fr++%4)return;tm.textContent=sim.t>48?'Nổi điên!':Math.floor(sim.t)+'s';for(const b of sim.balls.slice(0,2)){let u=ui[b.id];if(u.h!==b.h){const o=u.box;o.replaceWith(side(b,o.classList.contains('foe')?'foe':'',b.team===my?P.name:M.foe));u=ui[b.id]}u.bar.style.transform=`scaleX(${Math.max(0,b.hp/b.max)})`;u.n.textContent=`${Math.ceil(b.hp)}/${b.max} · Dame ${b.dmg.toFixed(1)}`}},end:done});arena.speed=P.speed}
G.addEventListener('resize',()=>arena&&arena.size());
function done(sim){
 if(M.phase!=='fight')return;awake(false);M.phase='res';const w=sim.winner,me=w===M.side,dr=w<0,wb=dr?null:sim.balls[w],st=wb&&{hp:Math.max(1,Math.round((wb.h===wb.h0?wb.hp:wb.hp/wb.max*wb.max0)*10)/10),used:wb.sv9?wb.sv9.used:wb.used,phx:!wb.sv9&&wb.phx};
 M.back=[M.live.slice(),M.dead.map(a=>a.slice())];sim.balls.slice(0,2).forEach((b,i)=>{if(i===w)M.live[i]={h:b.h0,ev:b.ev,...st};else{M.live[i]=null;M.dead[i].push(b.h0)}});M.on=null;
 if(M.mode==='net')G.Net.send({t:'result',w,s:st,h:sim.t.toFixed(4)+'|'+sim.balls.map(b=>b.hp.toFixed(3)).join(','),round:M.round});
 if(dr){M.score[0]++;M.score[1]++}else M.score[me?0:1]++;const g=GAIN+(dr||me?2:3);M.gold+=g;M.bot.gold+=GAIN+(dr||!me?2:3);Z(me?'win':'lose');
 const mx=Math.max(...sim.balls.slice(0,2).map(b=>b.done),1),fin=()=>M.over||(M.mode==='bot'&&(Math.max(...M.score)>=NEED||M.round>=9));
 show('res',el('h1',{class:me?'w':dr?'':'l'},dr?'CÙNG VỠ':me?'HẠ GỤC!':'BÓNG VỠ'),el('div',{class:'row',style:'justify-content:center'},team(false,46),el('span',{class:'dim'},'vs'),team(true,46)),
  wb&&el('p',{},`${H[wb.h0].name} ${me?'của bạn':'của địch'} ở lại sân với ${Math.ceil(st.hp)} máu.`),
  el('div',{class:'card dmg'},el('div',{class:'sec',style:'display:block'},'Sát thương gây ra'),[sim.balls[M.side],sim.balls[1-M.side]].map(b=>el('div',{class:b.team===M.side?'':'f'},G.heroCanvas(b.h,44),el('b',{},H[b.h].name),el('i',{style:`width:${Math.max(2,b.done/mx*100)}%`}),el('span',{},String(Math.round(b.done)))))),
  el('p',{},`+${g} vàng`+(!me&&!dr?' (có thưởng an ủi)':'')),
  btn('Tiếp tục',()=>{if(fin())return final();if(M.mode==='bot'){M.round++;nextRound()}else if(M.prep)nextRound();else{M.wait=true;M.phase='wait';show('res',el('h2',{},`Chờ ${M.foe} xem xong hiệp…`))}},'go'))}
function final(){
 clearInterval(tick);awake(false);if(M.srv)M.score=M.side?[M.srv.score[1],M.srv.score[0]]:M.srv.score.slice();
 const o=M.over,w=o?(o.w<0?-1:o.w===M.side?1:0):M.score[0]===M.score[1]?-1:M.score[0]>M.score[1]?1:0,d=w===1?(M.mode==='net'?30:15):w===0?-10:0,bot=M.mode;P.play++;if(w===1)P.win++;P.cup=Math.max(0,P.cup+d);save();G.Snd.play('hub');Z(w===1?'win':'lose');M.phase='final';
 const why=o&&o.why==='quit'&&w===1?'Đối thủ đã rời trận.':o&&o.why==='timeout'?'Hết giờ chuẩn bị.':'';
 show('res',el('h1',{class:w===1?'w':w?'':'l'},w===1?'CHIẾN THẮNG':w?'HÒA':'THẤT BẠI'),el('div',{class:'machine',style:'flex:none'},M.squad.map(b=>G.heroCanvas(b.h,100))),el('div',{class:'score big'},el('span',{class:'a'},String(M.score[0])),'–',el('span',{class:'b'},String(M.score[1]))),why&&el('p',{},why),el('p',{class:'big'},`${d>=0?'+':''}${d} cúp`),el('div',{class:'row'},btn('Về sảnh',hub),btn('Đấu tiếp',()=>{hub();bot==='net'?online('queue'):begin('bot',0,'Máy Bự')},'go')))}
G.__bg={get M(){return M},get arena(){return arena},P};
hub();
})(globalThis);
