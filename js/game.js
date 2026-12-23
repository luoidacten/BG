/* Luồng game: HUB → cửa hàng → gacha 3 bóng → tiến hóa → đánh → vòng kế */
(function(G){'use strict';
const $=s=>document.querySelector(s),app=$('#app'),Z=(k,p)=>G.Snd.sfx(k,p),ri=n=>Math.floor(Math.random()*n),pick=a=>a[ri(a.length)];
const NEED=3,START=7,HK=G.HKEYS,H=G.HEROES,IT=G.ITEMS;
let P={name:'Người chơi '+(100+ri(900)),cup:0,win:0,play:0,music:.6,sound:.8,shake:1,speed:1};
try{const s=JSON.parse(localStorage.getItem('bg_save')||'{}');for(const k in P)if(typeof s[k]===typeof P[k])P[k]=s[k]}catch(e){}
const save=()=>{try{localStorage.setItem('bg_save',JSON.stringify(P))}catch(e){}};
G.CFG=P;G.Snd.music=P.music;G.Snd.sound=P.sound;
let M=null,arena=null,anim=0,tick=0,menuCb=null;
/* tạo phần tử: chữ luôn qua textContent nên tên người chơi không chèn được HTML */
function el(tag,at,...kids){const e=document.createElement(tag);for(const k in at||{}){const v=at[k];if(v==null||v===false)continue;if(k==='on')e.addEventListener('click',v);else if(k==='class')e.className=v;else e.setAttribute(k,v===true?'':v)}for(const x of kids.flat())if(x!=null&&x!==false)e.append(x);return e}
const btn=(t,on,c='',at={})=>el('button',{class:'btn '+c,on:()=>{Z('click');on()},...at},t);
const stars=n=>'★'.repeat(n);
function show(c,...k){cancelAnimationFrame(anim);if(arena){arena.stop();arena=null}const s=el('section',{class:'scr '+c},...k);app.replaceChildren(s);scrollTo(0,0);return s}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)}
function modal(small,onclose,...k){const m=$('#modal'),b=el('div',{class:'card '+(small?'small':''),role:'dialog','aria-modal':'true'},...k);m.replaceChildren(b);m.hidden=false;menuCb=onclose;const f=b.querySelector('button,input');if(f)f.focus()}
function close(run=true){const m=$('#modal');if(m.hidden)return;m.hidden=true;m.replaceChildren();const f=menuCb;menuCb=null;if(run&&f)f()}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')close()});addEventListener('keydown',e=>{if(e.key==='Escape')close()});

/* ================= HUB ================= */
function hub(){
 M=null;clearInterval(tick);G.Snd.play('hub');
 const cv=el('canvas',{id:'pit','aria-hidden':'true'});cv.width=cv.height=640;
 show('hub',
  el('div',{class:'row'},el('button',{class:'pill',on:()=>{Z('click');settings()},title:'Đổi tên'},P.name),el('span',{class:'pill'},'Cúp ',el('b',{},String(P.cup))),el('span',{class:'pill dim'},`Thắng ${P.win}/${P.play}`),el('span',{class:'sp'}),btn('Cài đặt',settings)),
  el('div',{class:'hero'},el('div',{},el('h1',{class:'logo'},'BÓNG ',el('span',{},'ĐẤU')),
   el('p',{},'Mua bóng, quay gacha ra 3 bóng, chọn 3 tiến hóa cho mỗi bóng rồi xem chúng lao vào nhau. Thắng 3 vòng trước là thắng trận.'),
   el('div',{class:'modes'},btn('Đấu online',()=>online('queue'),'go'),btn('Đấu với máy',()=>begin('bot',0,pick(['Máy Bự','Lăn Lóc','Cục Tức','Bi Sắt'])),'me'),btn('Phòng bạn bè',friends),btn('Sổ tay tướng',codex))),cv),
  el('div',{class:'dim'},'Nhạc CC0: XCVG, wipics, Joth (OpenGameArt)'));
 pit(cv);
}
function pit(cv){const c=cv.getContext('2d'),R=66,bs=HK.map((h,i)=>({h,x:120+i%3*200,y:140+(i/3|0)*220,vx:(Math.random()-.5)*340,vy:-ri(240),r:R*(.75+.25*H[h].size),b:1+ri(4),q:0}));let l=performance.now();
 const at=e=>{const r=cv.getBoundingClientRect(),s=Math.min(r.width,r.height)/640;return[(e.clientX-r.left-(r.width-640*s)/2)/s,(e.clientY-r.top-(r.height-640*s)/2)/s]};
 cv.onpointerdown=e=>{const[x,y]=at(e);for(const b of bs)if(Math.hypot(b.x-x,b.y-y)<b.r+30){const a=Math.atan2(b.y-y,b.x-x);b.vx+=Math.cos(a)*560;b.vy+=Math.sin(a)*400-460;b.q=.3;Z('hit',.5)}};
 const f=n=>{anim=requestAnimationFrame(f);const d=Math.min(.03,(n-l)/1000);l=n;c.clearRect(0,0,640,640);
  for(const b of bs){b.vy+=760*d;b.x+=b.vx*d;b.y+=b.vy*d;b.q*=Math.pow(.002,d);b.b-=d;if(b.b<-.12)b.b=1+Math.random()*4;if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)}if(b.x>640-b.r){b.x=640-b.r;b.vx=-Math.abs(b.vx)}if(b.y>620-b.r){b.y=620-b.r;if(b.vy>60)b.q=.16;b.vy=-Math.max(430+Math.random()*260,b.vy*.86)}if(b.y<b.r)b.vy=Math.abs(b.vy)}
  for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],b=bs[j],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,o=a.r+b.r-L;if(o>0){const x=dx/L,y=dy/L,v=(a.vx-b.vx)*x+(a.vy-b.vy)*y;a.x-=x*o/2;a.y-=y*o/2;b.x+=x*o/2;b.y+=y*o/2;if(v>0){a.vx-=v*x;a.vy-=v*y;b.vx+=v*x;b.vy+=v*y;a.q=b.q=.12}}}
  for(const b of bs){c.save();c.translate(b.x,b.y);c.scale(1+b.q,1-b.q);G.drawHero(c,b.h,0,0,b.r*.92,{t:n/1000,lx:b.vx/500,ly:b.vy/700,blink:b.b<0});c.restore()}};anim=requestAnimationFrame(f)}
function settings(){const n=el('input',{type:'text',maxlength:14,id:'nm'});n.value=P.name;const rg=(t,k,mx=1)=>{const i=el('input',{type:'range',min:0,max:mx,step:.05,'aria-label':t});i.value=P[k];i.oninput=()=>{P[k]=+i.value;G.Snd.music=P.music;G.Snd.sound=P.sound;G.Snd.vol();save()};i.onchange=()=>k==='sound'&&Z('hit',.8);return el('label',{},t,i)};
 modal(true,()=>{const v=n.value.trim();if(v)P.name=v.slice(0,14);save();if(!M)hub()},el('h2',{},'Cài đặt'),el('label',{for:'nm'},'Tên'),n,rg('Nhạc nền','music'),rg('Hiệu ứng âm thanh','sound'),rg('Rung màn hình','shake'),btn('Xong',()=>close(),'go'))}
const statLine=(h,s=1)=>{const x=H[h],w=(v,a,b)=>v<.97?a:v>1.03?b:'Thường';return el('div',{class:'stats'},el('span',{},'Máu ',el('b',{},String(Math.round(x.hp*G.STAR_HP[s])))),el('span',{},'Dame ',el('b',{},String(x.P.dmg+G.STAR_D[s]))),el('span',{},'Tốc độ ',el('b',{},w(x.spd,'Chậm','Nhanh'))),el('span',{},'Độ bật ',el('b',{},w(x.knock,'Yếu','Mạnh'))),el('span',{},'Cỡ ',el('b',{},w(x.size,x.size<.9?'Nhỏ':'Vừa','To'))))};
function codex(h){h=typeof h==='string'?h:HK[0];const x=H[h],ps=x.passive(x.P),ev=x.evo(x.P);
 modal(false,null,el('div',{class:'row'},el('h2',{},'Sổ tay tướng'),el('span',{class:'sp'}),btn('Đóng',()=>close())),
  el('div',{class:'pool'},HK.map(k=>el('button',{class:'chip',on:()=>{Z('click');codex(k)},style:k===h?'background:var(--p2)':null},G.heroCanvas(k,44),H[k].name))),
  el('div',{class:'pas'},G.heroCanvas(h,120),el('div',{},el('h2',{},x.name),el('div',{class:'dim'},x.title+' · '+x.role),statLine(h),el('p',{style:'margin-top:6px'},el('b',{},ps[0]+': '),ps[1]))),
  ['A · mỗi lần chạm','B · đếm chạm','C · theo thời gian'].map((t,i)=>el('div',{},el('div',{class:'sec'},t),el('div',{class:'opts'},ev[i].map(e=>el('div',{class:'opt'},el('b',{},e[0]),el('span',{},e[1])))))))}

/* ================= ONLINE ================= */
async function online(kind,code){
 const wait=el('p',{},'Đang kết nối…');modal(true,()=>{G.Net.send({t:'cancel'})},el('h2',{},kind==='queue'?'Tìm đối thủ':'Phòng bạn bè'),wait,btn('Hủy',()=>close()));
 G.Net.on=msg=>{switch(msg.t){
  case'queued':wait.textContent='Đang chờ người chơi khác…';break;
  case'room':wait.replaceChildren('Gửi mã này cho bạn bè:',el('span',{class:'code',style:'display:block'},msg.code));break;
  case'err':close(false);toast(msg.m);break;
  case'match':close(false);begin('net',msg.side,msg.foe);break;
  case'prep':if(M){M.prep={round:msg.round,end:performance.now()+msg.sec*1000,score:msg.score};if(M.wait){M.wait=false;nextRound()}}break;
  case'foeready':if(M){M.foeReady=true;toast(M.foe+' đã sẵn sàng')}break;
  case'fight':if(M)fight(msg.seed,msg.teams);break;
  case'scored':if(M){M.srv=msg;if(msg.desync)toast('Hai máy ra kết quả khác nhau, vòng này không tính')}break;
  case'over':if(M){M.over=msg;if(M.phase!=='fight'&&M.phase!=='res')final()}break;
  case'closed':close(false);if(M&&M.mode==='net'&&!M.over){toast('Mất kết nối server');hub()}break}};
 try{await G.Net.connect(P.name)}catch(e){close(false);toast('Chưa có server online. Bạn vẫn đấu với máy được.');return}
 if($('#modal').hidden)return;G.Net.send(kind==='join'?{t:'join',code}:{t:kind})}
function friends(){const i=el('input',{type:'text',maxlength:5,placeholder:'Mã 5 ký tự',style:'text-transform:uppercase','aria-label':'Mã phòng'});
 modal(true,null,el('h2',{},'Phòng bạn bè'),btn('Tạo phòng mới',()=>online('create'),'go'),el('div',{class:'row',style:'flex-wrap:nowrap'},i,btn('Vào',()=>i.value.trim()&&online('join',i.value.trim()),'me')),btn('Đóng',()=>close()))}

/* ================= TRẬN ================= */
const newEco=()=>{const k=HK.filter(h=>h!=='classic'),pool={classic:1};while(Object.keys(pool).length<3)pool[pick(k)]=1;return{pool,bag:[],gold:START}};
function begin(mode,side,foe){M={mode,side,foe,score:[0,0],round:1,...newEco(),bot:newEco(),phase:'shop',respin:0,prep:null};if(mode==='bot')nextRound();else M.wait=true}
function nextRound(){
 if(M.mode==='net'){if(!M.prep){M.wait=true;return}M.round=M.prep.round;M.end=M.prep.end;M.prep=null}
 M.foeReady=false;M.srv=null;M.sent=false;M.team=null;M.shop=roll(M);
 clearInterval(tick);if(M.mode==='net')tick=setInterval(()=>{if(!M){clearInterval(tick);return}const s=Math.max(0,Math.ceil((M.end-performance.now())/1000));document.querySelectorAll('.clock').forEach(e=>e.textContent=s+'s');if(s<=0&&!M.sent&&['shop','gacha','evo'].includes(M.phase)){if(!M.team)draw3();M.team.forEach(b=>b.ev=b.ev.map(v=>v<0?ri(3):v));ready()}},250);
 shop()}
function roll(E){const o=[],hs=HK.filter(h=>(E.pool[h]||0)<3);for(let i=0;i<3&&hs.length;i++)o.push({k:'h',id:hs.splice(ri(hs.length),1)[0]});const is=G.IKEYS.filter(i=>!E.bag.includes(i));while(o.length<5&&is.length)o.push({k:'i',id:is.splice(ri(is.length),1)[0]});return o}
const cost=o=>o.k==='h'?H[o.id].cost+(M.pool[o.id]||0):IT[o.id].cost;
const top=(t)=>el('div',{class:'row'},el('h2',{},t),el('span',{class:'sp'}),el('span',{class:'pill'},`Vòng ${M.round}`),el('span',{class:'pill score',style:'font-size:16px'},el('span',{class:'a'},String(M.score[0])),'–',el('span',{class:'b'},String(M.score[1]))),el('span',{class:'pill'},'Vàng ',el('b',{},String(M.gold))),M.mode==='net'&&el('span',{class:'pill clock',title:'Thời gian chuẩn bị'},'…'),btn('Thoát',quit));
function quit(){modal(true,null,el('h2',{},'Bỏ trận này?'),el('p',{},'Thoát giữa trận được tính là thua.'),el('div',{class:'row'},btn('Ở lại',()=>close(),'go'),btn('Thoát',()=>{close(false);if(M.mode==='net')G.Net.send({t:'quit'});M.over={w:M.mode==='net'?1-M.side:1,why:'quit'};final()})))}
function shop(){
 M.phase='shop';G.Snd.play('shop');const pk=Object.keys(M.pool);
 show('shop',top('Cửa hàng'),
  el('div',{class:'offers'},M.shop.map(o=>{if(!o.id)return el('div',{class:'card offer sold'},el('div',{class:'ico'},'—'),el('small',{},'Đã mua'));const h=o.k==='h',c=cost(o),x=h?H[o.id]:IT[o.id],own=h&&M.pool[o.id];
   return el('button',{class:'card offer '+(c>M.gold?'poor':''),on:()=>buy(o)},own&&el('span',{class:'tag'},`Lên ${own+1}★`),h?G.heroCanvas(o.id,110):el('div',{class:'ico'},x.ico),el('h3',{},x.name),el('small',{},h?(own?`Máu ×${G.STAR_HP[own+1]}, Dame cộng thêm ${G.STAR_D[own+1]}`:x.role):x.d),el('span',{class:'price'},c+' vàng'))})),
  el('div',{class:'row'},btn('Đổi hàng · 1 vàng',()=>{if(M.gold<1){Z('no');return toast('Không đủ vàng')}M.gold--;M.shop=roll(M);Z('crank');shop()}),el('span',{class:'dim'},'Mua trùng bóng để lên sao. Vàng dư giữ sang vòng sau.')),
  el('div',{class:'card'},el('div',{class:'sec'},`Kho bóng (${pk.length}) · gacha sẽ quay 3 bóng từ đây`),el('div',{class:'pool'},pk.map(h=>el('span',{class:'chip'},G.heroCanvas(h,46),el('span',{},H[h].name,el('br'),el('i',{},stars(M.pool[h]))))),M.bag.map(i=>el('span',{class:'chip',title:IT[i].d,style:'padding-left:12px'},IT[i].ico+' '+IT[i].name)))),
  el('span',{class:'sp'}),el('div',{class:'row foot'},el('span',{class:'sp'}),btn('Quay gacha →',()=>{draw3();gacha()},'go')))}
function buy(o){const c=cost(o);if(c>M.gold){Z('no');return toast('Không đủ vàng')}M.gold-=c;if(o.k==='h'){const up=M.pool[o.id];M.pool[o.id]=(up||0)+1;Z(up?'star':'buy');toast(up?`${H[o.id].name} lên ${up+1}★`:`${H[o.id].name} vào kho`)}else{M.bag.push(o.id);Z('buy');toast(`Đã mua ${IT[o.id].name}`)}o.id=null;shop()}
function drawFrom(pool){const k=Object.keys(pool),o=[];while(o.length<3)o.push(k.splice(ri(k.length),1)[0]);return o.map(h=>({h,ev:[-1,-1,-1],star:pool[h],item:null}))}
function draw3(){M.team=drawFrom(M.pool)}
function gacha(){
 M.phase='gacha';const T=M.team,done=el('div',{class:'row foot',style:'justify-content:center;visibility:hidden'});
 const sl=T.map(()=>el('div',{class:'slot spin'},el('div',{class:'win'}),el('h3',{},'…'),el('div',{class:'stars'})));
 show('gacha',top('Gacha 3 bóng'),el('div',{class:'machine'},sl),done);
 const ks=Object.keys(M.pool),im={};ks.forEach(k=>im[k]=G.heroCanvas(k,200));let i=0;const quick=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const land=j=>{const s=sl[j],b=T[j];if(!s.isConnected)return;s.className='slot land';s.firstChild.replaceChildren(G.heroCanvas(b.h,200));s.children[1].textContent=H[b.h].name;s.children[2].textContent=stars(b.star);Z('pop');if(j===2){Z('star');done.style.visibility='visible';done.lastChild.focus()}};
 if(quick)T.forEach((_,j)=>land(j));else{const go=setInterval(()=>{if(!sl[0].isConnected)return clearInterval(go);i++;sl.forEach((s,j)=>{if(i<12+j*8){const k=ks[(i+j*2)%ks.length],n=im[k],c=n.cloneNode();c.getContext('2d').drawImage(n,0,0);s.firstChild.replaceChildren(c)}else if(i===12+j*8)land(j)});if(i<28)Z('crank');else clearInterval(go)},70)}
 done.append(btn('Quay lại · 2 vàng',()=>{if(ks.length<4){Z('no');return toast('Kho chỉ có 3 bóng, quay lại vẫn thế')}if(M.gold<2){Z('no');return toast('Không đủ vàng')}M.gold-=2;draw3();gacha()}),btn('Chọn tiến hóa →',()=>evo(0),'go'))}
function evo(i){
 M.phase='evo';const T=M.team,b=T[i],x=H[b.h],ps=x.passive(x.P),ev=x.evo(x.P),full=b=>b.ev.every(v=>v>=0),all=T.every(full);
 const y=scrollY;show('evo-s',top('Chọn tiến hóa'),
  el('div',{class:'tabs',role:'tablist'},T.map((q,j)=>el('button',{class:'tab',role:'tab','aria-selected':String(j===i),on:()=>{Z('click');evo(j)}},G.heroCanvas(q.h,58),el('span',{},el('b',{},H[q.h].name),el('span',{class:'dots'},q.ev.map(v=>el('i',{class:v>=0?'on':''}))))))),
  el('div',{class:'card pas'},el('div',{},el('p',{},el('b',{},ps[0]+': '),ps[1]),statLine(b.h,b.star)),btn(b.item?IT[b.item].ico+' '+IT[b.item].name:'+ Vật phẩm',()=>equip(i),b.item?'me':'')),
  [['A','Mỗi lần chạm'],['B','Đếm chạm'],['C','Theo thời gian']].map(([a,t],r)=>el('div',{class:'evo'},el('div',{},el('b',{},a),el('span',{class:'dim'},t)),el('div',{class:'opts'},ev[r].map((e,k)=>el('button',{class:'opt','aria-pressed':String(b.ev[r]===k),on:()=>{const was=full(b);b.ev[r]=k;Z('pickEvo');if(!was&&full(b)){const n=T.findIndex(q=>!full(q));if(n>=0)return setTimeout(()=>M&&M.phase==='evo'&&evo(n),260),evo(i)}evo(i)}},el('b',{},e[0]),el('span',{},e[1])))))),
  el('div',{class:'row foot'},btn('Chọn ngẫu nhiên',()=>{T.forEach(q=>q.ev=q.ev.map(v=>v<0?ri(3):v));evo(i)}),el('span',{class:'sp'}),btn(all?'Vào trận!':`Còn ${T.reduce((n,q)=>n+q.ev.filter(v=>v<0).length,0)} lựa chọn`,ready,'go',{disabled:!all})));
 app.firstChild.style.animation='none';scrollTo(0,y)}
function equip(i){if(!M.bag.length)return toast('Chưa có vật phẩm. Mua ở cửa hàng nhé.');const T=M.team;
 modal(true,null,el('h2',{},'Trang bị cho '+H[T[i].h].name),M.bag.map(k=>{const w=T.findIndex(q=>q.item===k);return el('button',{class:'opt','aria-pressed':String(w===i),on:()=>{Z('buy');if(w>=0)T[w].item=null;if(w!==i)T[i].item=k;close();evo(i)}},el('b',{},IT[k].ico+' '+IT[k].name+(w>=0&&w!==i?` (đang ở ${H[T[w].h].name})`:'')),el('span',{},IT[k].d))}),btn('Đóng',()=>close()))}
function botTeam(){const E=M.bot;let n=8;while(n--&&E.gold>1){const hs=HK.filter(h=>(E.pool[h]||0)<3);if(Math.random()<.65&&hs.length){const h=pick(hs),c=H[h].cost+(E.pool[h]||0);if(c<=E.gold){E.gold-=c;E.pool[h]=(E.pool[h]||0)+1}}else{const it=G.IKEYS.filter(k=>!E.bag.includes(k));if(it.length){const k=pick(it);if(IT[k].cost<=E.gold){E.gold-=IT[k].cost;E.bag.push(k)}}}}
 const T=drawFrom(E.pool),bag=E.bag.slice();T.forEach(b=>{b.ev=b.ev.map(()=>ri(3));if(bag.length)b.item=bag.splice(ri(bag.length),1)[0]});return T}
function ready(){close(false);if(M.sent)return;M.sent=true;const t=M.team;if(M.mode==='bot')return fight(ri(4294967296),[t,botTeam()]);G.Net.send({t:'team',team:t});M.phase='wait';show('res',el('h2',{},M.foeReady?'Vào trận…':`Chờ ${M.foe}…`),el('div',{class:'machine',style:'flex:none'},t.map(b=>G.heroCanvas(b.h,120))))}

function fight(seed,teams){
 M.phase='fight';close(false);const my=M.side,sim=new G.Sim(seed,teams[0],teams[1]),ui={};
 const side=(t,cls,name)=>el('div',{class:'side '+cls},el('h3',{},name),sim.balls.filter(b=>b.team===t).map(b=>{const bar=el('i'),n=el('small'),tip=b.ev.map((v,i)=>H[b.h].evo(b.P)[i][v][0]).join(' · ');const f=el('div',{class:'fc',title:tip},G.heroCanvas(b.h,54),el('div',{},el('b',{},H[b.h].name+' '+stars(b.star)+(b.item?' '+IT[b.item].ico:'')),el('div',{class:'bar'},bar),n));ui[b.id]={bar,n,f};return f}));
 const cv=el('canvas',{id:'cv',role:'img','aria-label':'Sân đấu'}),sp=btn('×'+P.speed,()=>{P.speed=P.speed===1?2:1;save();sp.textContent='×'+P.speed;arena.speed=P.speed},'',{title:'Tốc độ xem'}),tm=el('span',{class:'pill'},'0s');
 show('fight',el('div',{class:'row'},el('span',{class:'pill'},`Vòng ${M.round}`),el('div',{class:'score'},el('span',{class:'a'},String(M.score[0])),'–',el('span',{class:'b'},String(M.score[1]))),tm,sp),el('div',{class:'stage'},side(my,'',P.name),cv,side(1-my,'foe',M.foe)));
 G.Snd.play('battle');let fr=0;
 arena=new G.Arena(cv,sim,my,{die(){},tick(){if(fr++%4)return;tm.textContent=sim.t>32?'Nổi điên!':Math.floor(sim.t)+'s';for(const b of sim.balls){const u=ui[b.id];u.bar.style.transform=`scaleX(${Math.max(0,b.hp/b.max)})`;u.n.textContent=`${Math.ceil(b.hp)}/${b.max} · Dame ${b.dmg.toFixed(1)}`;u.f.classList.toggle('dead',b.dead)}},end:done});arena.speed=P.speed}
G.addEventListener('resize',()=>arena&&arena.size());
function done(sim){
 if(M.phase!=='fight')return;M.phase='res';const w=sim.winner,me=w===M.side,dr=w<0;if(M.mode==='net')G.Net.send({t:'result',w,h:sim.t.toFixed(4)+'|'+sim.balls.map(b=>b.hp.toFixed(3)).join(',')});
 if(!dr)M.score[me?0:1]++;const g=5+(dr?2:me?2:3);M.gold+=g;M.bot.gold+=5+(dr?2:me?3:2);Z(me?'win':'lose');
 const mx=Math.max(...sim.balls.map(b=>b.done),1),fin=()=>M.over||(M.mode==='bot'&&(Math.max(...M.score)>=NEED||M.round>=9));
 show('res',el('h1',{class:me?'w':dr?'':'l'},dr?'HÒA':me?'THẮNG VÒNG':'THUA VÒNG'),el('div',{class:'score big'},el('span',{class:'a'},String(M.score[0])),'–',el('span',{class:'b'},String(M.score[1]))),
  el('div',{class:'card dmg'},el('div',{class:'sec',style:'display:block'},'Sát thương gây ra'),sim.balls.slice().sort((a,b)=>b.done-a.done).map(b=>el('div',{class:b.team===M.side?'':'f'},G.heroCanvas(b.h,44),el('b',{},H[b.h].name),el('i',{style:`width:${Math.max(2,b.done/mx*100)}%`}),el('span',{},String(Math.round(b.done)))))),
  el('p',{},`+${g} vàng`+(!me&&!dr?' (có thưởng an ủi)':'')),
  btn('Tiếp tục',()=>{if(M.srv)M.score=M.side?[M.srv.score[1],M.srv.score[0]]:M.srv.score.slice();if(fin())return final();if(M.mode==='bot'){M.round++;nextRound()}else if(M.prep)nextRound();else{M.wait=true;M.phase='wait';show('res',el('h2',{},`Chờ ${M.foe} xem xong trận…`))}},'go'))}
function final(){
 clearInterval(tick);const o=M.over,w=o?(o.w<0?-1:o.w===M.side?1:0):M.score[0]===M.score[1]?-1:M.score[0]>M.score[1]?1:0,d=w===1?(M.mode==='net'?30:15):w===0?-10:0,bot=M.mode;P.play++;if(w===1)P.win++;P.cup=Math.max(0,P.cup+d);save();G.Snd.play('hub');Z(w===1?'win':'lose');M.phase='final';
 const why=o&&o.why==='quit'&&w===1?'Đối thủ đã rời trận.':o&&o.why==='timeout'?'Hết giờ chuẩn bị.':'';
 show('res',el('h1',{class:w===1?'w':w?'':'l'},w===1?'CHIẾN THẮNG':w?'HÒA':'THẤT BẠI'),el('div',{class:'machine',style:'flex:none'},(M.team||[{h:'classic'}]).map(b=>G.heroCanvas(b.h,130))),el('div',{class:'score big'},el('span',{class:'a'},String(M.score[0])),'–',el('span',{class:'b'},String(M.score[1]))),why&&el('p',{},why),el('p',{class:'big'},`${d>=0?'+':''}${d} cúp`),el('div',{class:'row'},btn('Về sảnh',hub),btn('Đấu tiếp',()=>{hub();bot==='net'?online('queue'):begin('bot',0,'Máy Bự')},'go')))}
G.__bg={get M(){return M},get arena(){return arena},P};
hub();
})(globalThis);
