/* Sân đấu: vẽ + cảm giác va chạm (khựng hình, rung, méo bóng, vệt, số sát thương gộp) */
(function(G){'use strict';
const FX=G.FX,SKIN={wukong:1,boran:1,ariston:1},W=G.ARENA,T=Math.PI*2,INK=G.INK,TEAM=['#39d0ff','#ff5d5d'],FC={fire:'#ff8a3d',gold:'#ffd23f',blood:'#ff3b6b',steel:'#bcd2ff',water:'#6fd6ff',magic:'#e08bff',note:'#ff9ad5',ice:'#a8e8ff',wind:'#8fe8c8',leaf:'#7ad86a',smoke:'#9a8ac8',candy:'#ff9ec8'},NOTE=['#ff5d5d','#39d0ff','#ffd23f'];
const rnd=(a,b)=>a+Math.random()*(b-a);
class Arena{
 constructor(cv,sim,my,cb){this.cv=cv;this.c=cv.getContext('2d');this.sim=sim;this.my=my;this.cb=cb;this.v={};this.parts=[];this.rings=[];this.nums=[];this.says=[];this.slashes=[];this.waves=[];this.fans=[];this.dents=[];
  this.shake=0;this.freeze=0;this.lastF=0;this.slow=0;this.zoom=1;this.fx=W/2;this.fy=W/2;this.acc=0;this.speed=1;this.intro=1.5;this.t=0;this.endT=0;this.tint=0;this.dead=false;this.combo=[0,0];this.comboT=[0,0];
  this.ens();
  this.size();this.last=performance.now();this.loop=this.loop.bind(this);this.raf=requestAnimationFrame(this.loop);
  this.bgT=this.last;this.bg=setInterval(()=>{const n=performance.now();if(n-this.last>700)this.hiddenRun(Math.min(5,(n-Math.max(this.bgT,this.last))/1000));this.bgT=n},500)}
 /* tab bị ẩn/che: trình duyệt ngừng vẽ, trận vẫn chạy theo đồng hồ để không treo đối thủ online */
 hiddenRun(sec){this.intro=0;if(this.sim.over){this.fin();return}const n=Math.floor(60*sec*this.speed);for(let i=0;i<n&&!this.sim.over;i++){this.save();this.sim.step();this.sim.ev.length=0}this.ens();for(const b of this.sim.balls){const v=this.v[b.id];v.lag=b.hp;v.tr=[]}this.cb.tick(this);if(this.sim.over)this.fin()}
 ens(){for(const b of this.sim.balls)if(!this.v[b.id])this.v[b.id]={px:b.x,py:b.y,sq:0,sa:0,fl:0,hurt:0,tr:[],lag:b.hp,rec:0,blink:rnd(1,4)}}
 size(){const r=this.cv.getBoundingClientRect(),d=Math.min(this.lite?1:2,devicePixelRatio||1),s=Math.max(200,Math.round(r.width*d));if(this.cv.width!==s)this.cv.width=this.cv.height=s}
 stop(){this.dead=true;cancelAnimationFrame(this.raf);clearInterval(this.bg)}
 fin(){if(this.done)return;this.done=true;this.cb.end(this.sim)}
 save(){this.ens();for(const b of this.sim.balls){const v=this.v[b.id];v.px=b.x;v.py=b.y}}
 col(b){return TEAM[b.team===this.my?0:1]}
 kick(s){this.shake=Math.min(26,Math.max(this.shake,s*(G.CFG.shake)))}
 buzz(ms){if(G.CFG.shake>0&&navigator.vibrate&&matchMedia('(pointer:coarse)').matches)try{navigator.vibrate(ms)}catch(e){}}
 stopF(s){if(this.t-this.lastF<.14)return;this.lastF=this.t;this.freeze=Math.max(this.freeze,s)}
 burst(x,y,n,col,sp,sz,life=.5){if(this.lite)n=Math.ceil(n*.5);if(this.parts.length>(this.lite?120:420))n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=rnd(0,T),v=rnd(.25,1)*sp;this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:rnd(.5,1)*sz,l:life*rnd(.6,1),m:life,c:Array.isArray(col)?col[i%col.length]:col})}}
 ring(x,y,r,c,w=10,l=.35){this.rings.push({x,y,r,c,w,l,m:l})}
 num(b,v,type,col){const k=b.id+(type==='dot'?'d':type==='heal'?'h':'n');let n=this.nums.find(q=>q.k===k&&q.age<.38);
  if(n){n.v+=v;n.pop=1;n.age=Math.min(n.age,.12);return}
  if(type==='heal'&&v<1)return;n={k,b,v,type,col,x:b.x+rnd(-18,18),y:b.y-b.r-8,vy:type==='dot'?-42:-95,age:0,pop:1};this.nums.push(n);if(this.nums.length>26)this.nums.shift()}
 events(){this.ens();const S=this.sim,B=id=>S.balls.find(b=>b.id===id),Z=G.Snd.sfx;
  for(const e of S.ev){const b=B(e.b),v=b&&this.v[b.id];if(e.b!==undefined&&!b&&e.k!=='pop')continue;if(FX.ev[e.k]){FX.ev[e.k](this,e,b);continue}switch(e.k){
   case'spawn':this.ring(b.x,b.y,b.r*2,G.HEROES[b.h].c1,9,.3);Z('pick');break;
   case'pop':{const q=b?G.HEROES[b.h]:{c1:'#fff',c2:'#bbb'};this.burst(e.x,e.y,22,[q.c1,q.c2,'#fff'],480,12,.6);this.kick(6);Z('boom');break}
   case'bo':this.kick(9);Z('charge');break;
   case'slam':this.burst(e.x,e.y,20,['#fff','#ffd23f'],560,12);this.ring(e.x,e.y,120,'#fff',16,.3);this.kick(15);this.buzz(25);this.stopF(.07);break;
   case'gat':this.burst(e.x,e.y,16,['#fff','#ffe45c','#ff8a3d'],620,9,.35);this.ring(e.x,e.y,75,'#ffe45c',10,.22);this.kick(8);this.stopF(.045);this.buzz(10);Z('clang');break;
   case'rage':this.ring(b.x,b.y,b.r*(e.f?3:2),e.f?'#ff5a1f':'#ffb02e',e.f?20:9,.4);if(e.f){this.burst(b.x,b.y,20,['#ff5a1f','#ffd23f'],420,11);this.kick(8);Z('roar')}else Z('charge');break;
   case'thrust':this.slashes.push({x:(e.x+e.x2)/2,y:(e.y+e.y2)/2,a:Math.atan2(e.y2-e.y,e.x2-e.x),s:Math.hypot(e.x2-e.x,e.y2-e.y)/2,l:.24,m:.24,w:26,c:'#ffd23f'});this.burst(e.x2,e.y2,10,['#ffd23f','#fff'],360,9);this.kick(8);Z('blade');break;
   case'stone':this.burst(b.x,b.y,18,['#9a9aa8','#d6d6e0'],380,13);this.ring(b.x,b.y,b.r*2.2,'#d6d6e0',16,.35);this.kick(12);this.stopF(.08);Z('clang');Z('boom');break;
   case'judge':this.slashes.push({x:e.x,y:e.y,a:-1.1,s:250,l:.32,m:.32,w:70,c:'#ffe45c'},{x:e.x,y:e.y,a:-1.1,s:230,l:.26,m:.26,w:30});this.ring(e.x,e.y,210,'#ffe45c',24,.45);this.kick(22);break;
   case'wave':this.waves.push({x:e.x,y:e.y,l:.6});this.kick(8);Z('boom');break;
   case'cage':this.ring(e.x,e.y,e.r*1.3,'#ff7a4a',22,.4);this.kick(14);Z('big');break;
   case'note':this.burst(b.x,b.y,9,NOTE[e.n],260,9,.4);this.ring(b.x,b.y,b.r*1.9,NOTE[e.n],8,.28);v.np=1;Z('nt'+e.n);break;
   case'song':e.n.forEach((n,i)=>this.ring(b.x,b.y,110+i*55,NOTE[n],14,.4+i*.1));this.burst(b.x,b.y,18,e.n.map(n=>NOTE[n]).concat('#fff'),420,11,.5);this.kick(7);Z('song');break;
   case'leap':this.burst(e.x,e.y,14,['#8f7bd8','#fff'],300,11);v.px=b.x;v.py=b.y;Z('dash');break;
   case'clash':{const a=B(e.a),p=Math.min(1,e.p/1100);for(const[q,o]of[[a,b],[b,a]]){const w=this.v[q.id];w.sq=.24+p*.3;w.sa=Math.atan2(o.y-q.y,o.x-q.x)}
    this.burst(e.x,e.y,8+p*14|0,['#fff','#ffd23f',this.col(a),this.col(b)],320+p*480,10+p*8);this.ring(e.x,e.y,60+p*100,'#fff',12+p*10,.24);this.ring(e.x,e.y,34+p*60,'#ffd23f',9,.16);this.slashes.push({x:e.x,y:e.y,a:Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2,s:60+p*110,l:.13,m:.13});
    this.kick(5+p*12);if(p>.4)this.buzz(10+p*12|0);this.stopF(.034+p*.05);Z('hit',p,Math.max(this.combo[0],this.combo[1])+1);break}
   case'hit':{if(e.type==='storm'){v.fl=Math.max(v.fl,.15);this.num(b,e.v,'dot','#b9b4e6');break}
    v.rec=.5;if(e.type==='dot'){this.num(b,e.v,'dot',B(e.s)&&B(e.s).h==='koda'?'#ff7aa8':'#ffa04d');if(Math.random()<.6)this.burst(b.x+rnd(-20,20),b.y+rnd(-20,20),2,B(e.s)&&B(e.s).h==='koda'?'#ff3b6b':'#ff8a3d',70,8);break}
    v.fl=1;v.hurt=.28;this.num(b,e.v,'n',b.team===this.my?'#ff8f8f':'#ffe45c');const s=B(e.s);if(s){const i=s.team===this.my?0:1;this.combo[i]++;this.comboT[i]=1.6}
    if(e.type==='sip'){this.burst(b.x,b.y,4,['#ff3b6b','#ff8fa8'],200,8,.35);Z('sip');break}if(e.type==='cut'){this.burst(e.x,e.y,4,['#fff','#cfeeff'],330,7,.22);this.kick(2.5);Z('cut');break}
    if(e.type==='sword'||e.type==='lunge'||e.type==='seal'){this.burst(e.x,e.y,10,['#fff','#dfe8ff'],420,8,.3);this.slashes.push({x:e.x,y:e.y,a:rnd(0,T),s:150,l:.16,m:.16});this.kick(e.type==='lunge'?11:6);this.stopF(e.type==='lunge'?.07:.035);Z('blade')}
    else if(e.type==='proj'){this.burst(e.x,e.y,8,['#fff',G.HEROES[s?s.h:'classic'].c1],320,8,.35);this.kick(4);this.stopF(.022);Z('pierce')}
    else if(e.type==='big'){this.burst(e.x,e.y,24,['#fff','#ffd23f','#ff8a3d'],650,13);this.ring(e.x,e.y,150,'#fff',18);this.kick(20);this.stopF(.11);Z('big');G.Snd.duck()}break}
   case'boom':this.ring(e.x,e.y,e.r,FC[e.c]||'#fff',18,.38);this.ring(e.x,e.y,e.r*.65,'#fff',8,.25);this.burst(e.x,e.y,16,[FC[e.c],'#fff'],e.r*3,12);this.kick(9);Z('boom');break;
   case'meteor':this.ring(e.x,e.y,e.r*1.3,'#ff8a3d',30,.5);this.ring(e.x,e.y,e.r,'#fff',14,.3);this.burst(e.x,e.y,36,['#ff5a1f','#ffc93c','#fff'],760,17,.8);this.kick(24);this.stopF(.12);Z('big');break;
   case'wall':if(e.v>200){const f=Math.min(1,e.v/1100);v.sq=Math.max(v.sq,.17+f*.16);v.sa=Math.atan2(e.y-b.y,e.x-b.x);if(b.main)this.dents.push({x:e.x,y:e.y,nx:e.nx,ny:e.ny,c:this.col(b),f,l:.28});if(this.dents.length>10)this.dents.shift();this.burst(e.x,e.y,3+f*6|0,['#fff',this.col(b)],170+f*220,7,.3);if(f>.75)this.kick(4);Z('wall',Math.min(1,e.v/900))}break;
   case'shoot':if(e.type==='swave'){Z('swave');this.kick(4);break}if(e.type==='fire')Z('fire');else if(e.type!=='petal')Z('arrow');break;
   case'block':this.burst(e.x,e.y,9,['#fff','#8fb8ff'],360,8,.3);this.ring(e.x,e.y,46,'#8fb8ff',8,.2);Z('block');break;
   case'dash':this.ring(b.x,b.y,b.r*1.7,'#fff',8,.25);Z('dash');break;case'charge':Z('charge');break;
   case'stun':Z('stun');break;case'heal':this.num(b,e.v,'heal','#6dffa0');if(e.v>=2)Z('heal');break;
   case'ward':this.ring(b.x,b.y,b.r*1.4,'#ffd23f',7,.2);break;case'pick':this.burst(e.x,e.y,14,['#ff7eb6','#ffd23f','#fff'],340,11,.6);Z('pick');break;
   case'blink':this.burst(e.x,e.y,16,['#ff8a3d','#fff'],300,11);Z('dash');break;case'focus':this.ring(b.x,b.y,b.r*1.9,'#c8ff8f',6,.3);break;
   case'pwall':this.burst(e.x,e.y,3,'#fff',150,5,.25);break;
   case'say':{const o=this.says.find(q=>q.b===b);if(o)this.says.splice(this.says.indexOf(o),1);this.says.push({b,s:e.s,age:0,col:G.HEROES[b.h].tc||G.HEROES[b.h].c1});if(this.says.length>4)this.says.shift();break}
   case'die':{const c=G.HEROES[b.h];this.burst(e.x,e.y,54,[c.c1,c.c2,'#fff'],900,19,1);this.ring(e.x,e.y,270,this.col(b),30,.55);this.ring(e.x,e.y,170,'#fff',16,.35);this.kick(26);this.buzz(70);this.freeze=.14;this.slow=.7;this.fx=e.x;this.fy=e.y;this.tint=1;Z('die');G.Snd.duck();this.cb.die(b);break}
   case'end':this.slow=1.3;break}}
  S.ev.length=0}
 loop(now){if(this.dead)return;cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(this.loop);const dt=Math.max(0,Math.min(.05,(now-this.last)/1000));this.last=now;this.t+=dt;
  if(!this.lite){this.ft=(this.ft||.016)*.97+dt*.03;if(this.t>2&&this.ft>.024){this.lite=true;this.size()}}
  if(this.intro>0){this.intro-=dt;if(this.intro<=0)G.Snd.sfx('bell')}
  else if(this.freeze>0)this.freeze-=dt;
  else{const k=this.slow>0?.3:1;this.acc+=dt*this.speed*k;let n=0;while(this.acc>=G.SIM_DT&&n++<8){this.acc-=G.SIM_DT;this.save();if(!this.sim.over){this.sim.step();this.events()}}if(n>8)this.acc=0}
  if(this.slow>0)this.slow-=dt;if(this.sim.over){this.endT+=dt;if(this.endT>1.7)this.fin()}
  this.upd(dt);this.draw();this.cb.tick(this)}
 upd(dt){this.shake*=Math.pow(.0006,dt);this.tint=Math.max(0,this.tint-dt*1.6);const zt=this.slow>0&&G.CFG.shake>0?1.06:1;this.zoom+=(zt-this.zoom)*Math.min(1,dt*9);
  for(const p of this.parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=Math.pow(.05,dt);p.vx*=f;p.vy*=f}this.parts=this.parts.filter(p=>p.l>0);
  for(const g of['rings','slashes','waves','fans','dents']){for(const r of this[g])r.l-=dt;this[g]=this[g].filter(r=>r.l>0)}

  for(const n of this.nums){n.age+=dt;n.y+=n.vy*dt;n.vy*=Math.pow(.12,dt);n.pop=Math.max(0,n.pop-dt*6)}this.nums=this.nums.filter(n=>n.age<.95);
  for(const s of this.says)s.age+=dt;this.says=this.says.filter(s=>s.age<1.15);
  for(const i of[0,1]){this.comboT[i]-=dt;if(this.comboT[i]<=0)this.combo[i]=0}
  for(const b of this.sim.balls){const v=this.v[b.id];v.sq*=Math.pow(.0008,dt);v.fl=Math.max(0,v.fl-dt*9);v.hurt-=dt;v.rec-=dt;if(v.rec<=0)v.lag+=(b.hp-v.lag)*Math.min(1,dt*7);if(v.lag<b.hp)v.lag=b.hp;v.blink-=dt;if(v.blink<-.12)v.blink=rnd(1.5,4.5);
   v.tr.push([b.x,b.y]);if(v.tr.length>11)v.tr.shift()}}
 draw(){const c=this.c,S=this.sim,sz=S.hi-S.lo,V=this.V=W-(W-sz)*.62,off=(W-V)/2,k=this.cv.width/V,u=this.u=V/640,t=this.t,al=S.over?1:Math.min(1,this.acc/G.SIM_DT);c.setTransform(k,0,0,k,-off*k,-off*k);
  c.fillStyle='#0d0824';c.fillRect(-60,-60,W+120,W+120);c.save();
  const z=this.zoom,cx=this.fx*(z-1)/z,cy=this.fy*(z-1)/z;c.scale(z,z);c.translate(-cx,-cy);
  if(this.shake>.3)c.translate(rnd(-1,1)*this.shake,rnd(-1,1)*this.shake);
  // sàn
  // vùng ngoài bo: sọc cảnh báo; trong bo: sàn đấu
  if(S.lo>0){c.save();c.beginPath();c.rect(-60,-60,W+120,W+120);c.rect(S.lo,S.lo,sz,sz);c.clip('evenodd');c.strokeStyle='rgba(255,70,100,.2)';c.lineWidth=13;c.beginPath();const o=t*26%44;for(let i=-W;i<W*2;i+=44){c.moveTo(i+o,-60);c.lineTo(i+o+W,W-60)}c.stroke();c.restore()}
  c.fillStyle='#1d1748';c.fillRect(S.lo,S.lo,sz,sz);c.save();c.beginPath();c.rect(S.lo,S.lo,sz,sz);c.clip();
  c.strokeStyle='rgba(140,120,255,.12)';c.lineWidth=2;c.beginPath();for(let i=1;i<W/125;i++){c.moveTo(i*125,0);c.lineTo(i*125,W);c.moveTo(0,i*125);c.lineTo(W,i*125)}c.stroke();
  c.lineWidth=6;c.strokeStyle='rgba(140,120,255,.18)';c.beginPath();c.arc(W/2,W/2,120,0,T);c.moveTo(W/2,0);c.lineTo(W/2,W/2-120);c.moveTo(W/2,W/2+120);c.lineTo(W/2,W);c.stroke();
  if(S.t>48){c.fillStyle=`rgba(255,60,90,${.07+.05*Math.sin(t*6)})`;c.fillRect(0,0,W,W)}
  c.restore();const nb=G.BO.find(q=>S.t>q[0]-2.5&&S.t<q[0]+q[1]),warn=!!nb;if(nb){const m=nb[2],z=W-2*m;c.globalAlpha=.35+.25*Math.sin(t*9);c.setLineDash([26,18]);c.lineDashOffset=-t*60;c.lineWidth=6*u;c.strokeStyle='#ff4d6d';c.strokeRect(m,m,z,z);c.setLineDash([]);c.globalAlpha=1}c.lineWidth=(warn?9+3*Math.sin(t*9):7)*u*.7;c.strokeStyle=warn?'#ff4d6d':'#7a68e0';c.strokeRect(S.lo,S.lo,sz,sz);
  for(const d of this.dents){const q=d.l/.28,h=(60+90*d.f)*(1.5-q*.5),o=-(8+20*d.f)*q*Math.cos((1-q)*7),tx=-d.ny,ty=d.nx,X=d.nx?(d.nx>0?S.lo:S.hi):d.x,Y=d.ny?(d.ny>0?S.lo:S.hi):d.y;c.lineCap='round';for(const[w,k]of[[16*q+3,d.c],[6*q+1,'#fff']]){c.globalAlpha=q;c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(X-tx*h,Y-ty*h);c.quadraticCurveTo(X+d.nx*o*2,Y+d.ny*o*2,X+tx*h,Y+ty*h);c.stroke()}}c.globalAlpha=1;
  for(const q of S.zones)if(q.w){c.globalAlpha=Math.min(1,q.t)*.5;c.fillStyle='#2f9be0';c.beginPath();c.arc(q.x,q.y,q.r,0,T);c.fill();c.globalAlpha=Math.min(1,q.t);c.strokeStyle='#bff3ff';c.lineWidth=5;for(let i=0;i<(q.v?3:2);i++){const f=((t*(q.v?-1.2:.7)+i/3)%1+1)%1;c.globalAlpha=Math.min(1,q.t)*(1-Math.abs(f-.5)*2)*.8;c.beginPath();c.arc(q.x,q.y,q.r*f,t*(q.v?6:0),t*(q.v?6:0)+(q.v?4.4:T));c.stroke()}}
  c.globalAlpha=1;for(const w of this.waves){const f=1-w.l/.6,a=S.lo+sz*f;c.globalAlpha=(1-f)*.75;c.fillStyle='#6fd6ff';const o=w.x+w.y>0?a:S.hi-sz*f;w.x?c.fillRect(o-45,S.lo,90,sz):c.fillRect(S.lo,o-45,sz,90)}c.globalAlpha=1;
  if(S.cage&&!S.cage.w){const K=S.cage;c.globalAlpha=.16;c.fillStyle='#ff7a4a';c.beginPath();c.arc(K.x,K.y,K.r,0,T);c.fill();c.globalAlpha=1;for(const[w,q]of[[20,INK],[12,'#ff7a4a'],[4,'#ffd9b0']]){c.lineWidth=w;c.strokeStyle=q;c.beginPath();c.arc(K.x,K.y,K.r+5,0,T);c.stroke()}c.fillStyle='#ffd23f';for(let i=0;i<12;i++){const a=i*T/12+t*.5;c.beginPath();c.arc(K.x+Math.cos(a)*(K.r+5),K.y+Math.sin(a)*(K.r+5),8,0,T);c.fill()}}
  for(const o of S.balls)if(o.kind==='okta'&&!o.org9&&!o.dead&&!o.own.dead)this.rope(c,o.own,o,t);
  for(const q of S.zones)if(q.ice){c.globalAlpha=Math.min(1,q.t)*.6;c.fillStyle='#a8e8ff';c.beginPath();for(let i=0;i<14;i++){const a=i*T/14,o=q.r*(i%2?.86:1.06);c.lineTo(q.x+Math.cos(a)*o,q.y+Math.sin(a)*o)}c.closePath();c.fill();c.lineWidth=5;c.strokeStyle='#fff';c.stroke();c.lineWidth=3;c.beginPath();for(let i=0;i<5;i++){const a=i*T/5+.4;c.moveTo(q.x,q.y);c.lineTo(q.x+Math.cos(a)*q.r*.75,q.y+Math.sin(a)*q.r*.75)}c.stroke();c.globalAlpha=1}
  for(const q of S.zones){if(q.w||q.ice)continue;if(q.k){FX.zone[q.k](c,q,t);c.globalAlpha=1;continue}c.globalAlpha=Math.min(1,q.t)*.55;const g=c.createRadialGradient(q.x,q.y,5,q.x,q.y,q.r);g.addColorStop(0,'#ffc93c');g.addColorStop(.6,'#ff5a1f');g.addColorStop(1,'rgba(255,60,20,0)');c.fillStyle=g;c.beginPath();c.arc(q.x,q.y,q.r*(1+.05*Math.sin(t*12+q.x)),0,T);c.fill()}c.globalAlpha=1;
  for(const f of S.fw){c.globalAlpha=Math.min(1,f.t*2);for(const[w,q]of[[34,'#ff5a1f'],[18,'#ffc93c'],[7,'#fff']]){c.strokeStyle=q;c.lineWidth=w*(1+.14*Math.sin(t*20+w));c.beginPath();for(let i=0;i<=18;i++){const u=S.lo+i*sz/18,o=f.p+Math.sin(t*14+i*1.7)*7;f.v?c.lineTo(o,u):c.lineTo(u,o)}c.stroke()}}c.globalAlpha=1;
  FX.under(c,this,t);for(const m of S.met){const q=1-m.t;if(m.k){FX.met[m.k](c,m,t);c.globalAlpha=1;continue}if(m.w){c.strokeStyle='#6fd6ff';c.lineWidth=7;c.beginPath();c.arc(m.x,m.y,m.r,0,T);c.stroke();c.globalAlpha=.35;c.fillStyle='#2f9be0';c.beginPath();c.arc(m.x,m.y,m.r*q,0,T);c.fill();if(m.t<.3){c.globalAlpha=.8;c.fillRect(m.x-m.r*.5,m.y-900*(m.t/.3)-600,m.r,600)}c.globalAlpha=1;continue}c.strokeStyle='#ff5a1f';c.lineWidth=7;c.beginPath();c.arc(m.x,m.y,m.r,0,T);c.stroke();c.globalAlpha=.3;c.fillStyle='#ff5a1f';c.beginPath();c.arc(m.x,m.y,m.r*q,0,T);c.fill();c.globalAlpha=1;const mx=m.x+m.t*420,my=m.y-m.t*900;c.fillStyle='#ffc93c';c.beginPath();c.arc(mx,my,48,0,T);c.fill();c.fillStyle='#b3261e';c.beginPath();c.arc(mx,my,34,0,T);c.fill()}
  for(const f of S.flowers){if(f.g){cog(c,f.x,f.y,20*Math.min(1,f.t*4+.2),t*2);continue}const s=Math.min(1,f.t*4+.2);G.flower(c,f.x,f.y-(f.on>=0?38:0),(f.on>=0?20:27)*s*(1+.06*Math.sin(t*4+f.x)),'#ff3b6b','#ffd23f')}
  // vệt
  for(const b of S.balls){if(b.dead)continue;const v=this.v[b.id],n=v.tr.length,fast=Math.hypot(b.vx,b.vy)>620||b.dash;for(let i=0;i<n;i+=fast?1:2){c.globalAlpha=(i/n)*(fast?.36:.14);c.fillStyle=fast?G.HEROES[b.h].c1:this.col(b);c.beginPath();c.arc(v.tr[i][0],v.tr[i][1],b.r*(.35+.6*i/n),0,T);c.fill()}}c.globalAlpha=1;
  for(const b of S.balls)if(!b.dead)this.ball(c,b,al,t);
  for(const p of S.proj)this.proj(c,p,t);
  FX.arcs(c,this,t);FX.top(c,this,t);FX.fans(c,this);
  for(const r of this.rings){const q=1-r.l/r.m,e=1-(1-q)*(1-q);c.globalAlpha=1-q;c.strokeStyle=r.c;c.lineWidth=r.w*(1-q)+1;c.beginPath();c.arc(r.x,r.y,r.r*e,0,T);c.stroke()}c.globalAlpha=1;
  for(const s of this.slashes){const q=s.l/s.m;c.save();c.translate(s.x,s.y);c.rotate(s.a);const w=s.w||13;c.fillStyle=s.c||'#fff';c.beginPath();c.moveTo(-s.s,0);c.quadraticCurveTo(0,-w*q,s.s,0);c.quadraticCurveTo(0,w*q,-s.s,0);c.fill();c.restore()}
  for(const p of this.parts){const q=p.l/p.m;c.fillStyle=p.c;const s=p.s*Math.min(1,q*1.6);c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx));c.fillRect(-s*1.3,-s/2,s*2.6,s);c.restore()}
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  for(const n of this.nums){const big=n.type==='n',fz=(big?Math.min(62,28+n.v*1.1):21)*(1+n.pop*.35)*u*.85;c.globalAlpha=Math.min(1,(.95-n.age)*4);c.font=`${fz}px Bungee, sans-serif`;const s=(n.type==='heal'?'+':'')+Math.max(1,Math.round(n.v)),x=Math.max(off+34*u,Math.min(W-off-34*u,n.x)),y=Math.max(off+26*u,n.y);c.lineWidth=(big?10:7)*u*.8;c.strokeStyle=INK;c.strokeText(s,x,y);c.fillStyle=n.col;c.fillText(s,x,y)}c.globalAlpha=1;
  for(const s of this.says){const q=s.age,k2=q<.12?q/.12*1.2:1;c.globalAlpha=Math.min(1,(1.15-q)*4);c.font=`${22*k2*u}px Bungee, sans-serif`;c.lineWidth=8*u;c.strokeStyle=INK;const w=c.measureText(s.s).width/2+8,x=Math.max(off+w,Math.min(W-off-w,s.b.x)),y=Math.min(W-off-20*u,s.b.y+s.b.r+26*u);c.strokeText(s.s,x,y);c.fillStyle=s.col;c.fillText(s.s,x,y)}c.globalAlpha=1;
  c.restore();
  const k0=this.cv.width/640;c.setTransform(k0,0,0,k0,0,0);const Q=640;
  if(this.tint>0){c.fillStyle=`rgba(255,255,255,${this.tint*.22})`;c.fillRect(0,0,Q,Q)}
  for(const i of[0,1])if(this.combo[i]>2){c.textAlign=i?'right':'left';c.globalAlpha=Math.min(1,this.comboT[i]*2);c.font='28px Bungee, sans-serif';c.lineWidth=9;c.strokeStyle=INK;const x=i?Q-20:20;c.strokeText(this.combo[i]+' HIT',x,40);c.fillStyle=TEAM[i];c.fillText(this.combo[i]+' HIT',x,40)}c.globalAlpha=1;
  if(this.intro>0){c.textAlign='center';c.fillStyle='rgba(18,12,44,.45)';c.fillRect(0,0,Q,Q);const q=this.intro>.55?'SẴN SÀNG':'ĐÁNH!',s=this.intro>.55?70:120*(1+(.55-this.intro)*.5);c.font=`${s}px Bungee, sans-serif`;c.lineWidth=24;c.strokeStyle=INK;c.strokeText(q,Q/2,Q/2);c.fillStyle='#ffd23f';c.fillText(q,Q/2,Q/2)}
 }
 ball(c,b,al,t){const v=this.v[b.id],x=v.px+(b.x-v.px)*al,gy=v.py+(b.y-v.py)*al,y=gy-(b.air?Math.sin(Math.PI*Math.max(0,Math.min(1,1-b.air.t/b.air.T)))*130:b.up8&&this.sim.t-b.up8[0]<b.up8[1]?Math.sin(Math.PI*(this.sim.t-b.up8[0])/b.up8[1])*90:0),col=this.col(b),r=b.r,sp=Math.hypot(b.vx,b.vy);
  c.fillStyle='rgba(8,4,30,.35)';c.beginPath();c.ellipse(x+5,gy+r*.86,r*.85,r*.3,0,0,T);c.fill();
  if(b.haul&&!b.haul.thru){const wx=b.haul.nx?(b.haul.nx<0?this.sim.lo:this.sim.hi):x,wy=b.haul.ny?(b.haul.ny<0?this.sim.lo:this.sim.hi):y;for(const[w,q]of[[13,INK],[7,'#a8d8f0']]){c.lineWidth=w;c.strokeStyle=q;c.setLineDash([14,8]);c.beginPath();c.moveTo(x,y);c.lineTo(wx,wy);c.stroke()}c.setLineDash([])}
  if(b.beast>0||b.king>0||(b.nu>=100&&b.H)){const q=b.beast>0?'#5ad0ff':b.h==='wukong'?'#ffd23f':b.h==='ariston'?'#fff0a0':'#ff5a1f';c.globalAlpha=.5+.2*Math.sin(t*16);c.fillStyle=q;c.beginPath();for(let i=0;i<16;i++){const a=i*T/16+t*1.6,o=r*(i%2?1.12:1.42+.1*Math.sin(t*20+i));c.lineTo(x+Math.cos(a)*o,y+Math.sin(a)*o)}c.closePath();c.fill();c.globalAlpha=1}
  if(b.egg>0&&b.h==='dracula'){for(let i=0;i<7;i++){const a=t*2+i*T/7;c.globalAlpha=.45;c.fillStyle=i%2?'#8a1a34':'#4a1028';c.beginPath();c.arc(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.45,r*.55+Math.sin(t*5+i)*4,0,T);c.fill()}c.globalAlpha=1;return}
  if(b.egg>0){c.save();c.translate(x+Math.sin(t*40)*3,y);c.beginPath();c.ellipse(0,0,r*.72,r*.95,0,0,T);c.fillStyle='#ffc93c';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.fillStyle='#ff5a1f';for(const[a,q]of[[-.3,-.3],[.25,0],[-.1,.4]]){c.beginPath();c.arc(a*r,q*r,r*.15,0,T);c.fill()}c.restore();return}
  c.lineWidth=b.kind==='decoy'?4:7;c.strokeStyle=col;c.beginPath();c.arc(x,y,r+7,0,T);c.stroke();
  c.save();if(b.phase>0||b.cling>0||b.thru>0)c.globalAlpha=.5;if(b.kind==='image'||b.kind==='ghost'||b.kind==='mirror'||b.kind==='mclone')c.globalAlpha=.72;if(b.sky||b.dusk||b.bat>0||b.fade>this.sim.t||b.vd||b.egg>0)c.globalAlpha=.25;if(b.smk>this.sim.t)c.globalAlpha=.55;if(b.charge>0)c.translate(rnd(-3,3),rnd(-3,3));if(b.kind==='decoy')c.globalAlpha=.86;
  if(b.box>0){c.translate(x+Math.sin(t*30)*2,y);const q=r*1.25;c.fillStyle='#5a1f8a';c.strokeStyle=INK;c.lineWidth=6;c.fillRect(-q,-q,q*2,q*2);c.strokeRect(-q,-q,q*2,q*2);c.fillStyle='#ff4fa3';c.fillRect(-q*.18,-q,q*.36,q*2);c.fillRect(-q,-q*.18,q*2,q*.36);c.fillStyle='#ffd23f';c.font=`${r*1.3}px Bungee, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,3);c.restore();return}
  c.translate(x,y);
  if(b.sq!==0){c.rotate(v.sa);c.scale(1-v.sq,1+v.sq*.7);c.rotate(-v.sa)}
  if(sp>560&&v.sq<.05){const a=Math.atan2(b.vy,b.vx),q=Math.min(.2,(sp-560)/3500);c.rotate(a);c.scale(1+q,1-q);c.rotate(-a)}
  G.drawHero(c,b.look||b.h,0,0,r,{t,lx:b.vx/(sp||1),ly:b.vy/(sp||1),blink:v.blink<0,hurt:v.hurt>0,dizzy:b.stun>0,flash:v.fl*.85});c.restore();
  this.gear(c,b,x,y,t);FX.over(c,b,x,y,t,this);FX.item(c,b,x,y,t,this);
  if(b.stone>0){c.globalAlpha=.78;c.fillStyle='#8f8f9e';c.beginPath();c.arc(x,y,r*1.02,0,T);c.fill();c.globalAlpha=1;c.strokeStyle='#4d4d5c';c.lineWidth=5;c.lineCap='round';c.beginPath();for(const L of[[-.7,-.4,-.2,-.1,-.4,.3,-.1,.7],[.1,-.9,.25,-.4,.7,-.2],[.2,.1,.5,.4,.4,.8]])for(let i=0;i<L.length;i+=2)i?c.lineTo(x+L[i]*r,y+L[i+1]*r):c.moveTo(x+L[i]*r,y+L[i+1]*r);c.stroke()}
  if((b.immune>0||b.guard>0)&&!b.bolt&&!b.sky){c.globalAlpha=.6+.3*Math.sin(t*18);c.strokeStyle=b.h==='florian'?'#ff9ecb':b.h==='borg'?'#ff9a5a':b.h==='ariston'||b.h==='wukong'?'#ffd23f':'#bcd2ff';c.lineWidth=9;c.beginPath();c.arc(x,y,r+17,0,T);c.stroke();c.globalAlpha=1}
  if(b.undy>0){c.strokeStyle='#ffd23f';c.lineWidth=8;c.setLineDash([16,12]);c.lineDashOffset=-t*90;c.beginPath();c.arc(x,y,r+17,0,T);c.stroke();c.setLineDash([])}
  if(b.ward>0){c.globalAlpha=.3;c.fillStyle='#ffd23f';c.beginPath();c.arc(x,y,r+13,0,T);c.fill();c.globalAlpha=1}
  if(b.root>0||b.slowT>0){c.globalAlpha=.4;c.fillStyle='#7fd8ff';c.beginPath();c.arc(x,y,r,0,T);c.fill();c.globalAlpha=1}
  if(b.stun>0&&!(b.frz>0))for(let i=0;i<3;i++){const a=t*7+i*T/3;c.fillStyle='#ffe45c';c.beginPath();c.arc(x+Math.cos(a)*r*.75,y-r-4+Math.sin(a)*9,7,0,T);c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}
  if(b.seal)[[1,0],[-1,0],[0,1],[0,-1]].forEach(([p,q],i)=>{if(!(b.seal.m>>i&1))return;c.save();c.translate(x+p*(r+22),y+q*(r+22));c.rotate(Math.PI/4);c.fillStyle='#ff3b6b';c.fillRect(-10,-10,20,20);c.lineWidth=3;c.strokeStyle='#fff';c.strokeRect(-10,-10,20,20);c.restore()});
  // thanh máu
  if(b.nt&&b.hp>=b.max||b.mt)return;const u=this.u,w=b.kind&&b.kind!=='decoy'?44*u:Math.max(62*u,r*1.75),bh=7*u,hx=x-w/2,hy=y-r-(b.h==='ignatius'||b.h==='koda'||b.h==='valerius'?r*.5:r*.28)-bh,f=b.hp/b.max;if(b.pil)FX.pil(c,b,hx,hy,w,u,t,col,v.lag);else{c.fillStyle=INK;c.fillRect(hx-3*u,hy-3*u,w+6*u,bh+6*u);c.fillStyle='#fff';c.fillRect(hx,hy,w*Math.max(0,v.lag/b.max),bh);c.fillStyle=f<.3&&Math.sin(t*14)>0?'#fff':col;c.fillRect(hx,hy,w*f,bh)}
  if(SKIN[b.h]){const ny=hy-9*u,nh=5*u,F=b.nu/100,C=b.h==='boran'?'#ff7a2a':b.h==='wukong'?'#ffb02e':'#fff0a0';c.fillStyle=INK;c.fillRect(hx-3*u,ny-2*u,w+6*u,nh+4*u);c.fillStyle=F>=1&&Math.sin(t*18)>0?'#fff':C;c.fillRect(hx,ny,w*F,nh);c.fillStyle=INK;c.fillRect(hx+w/2-u,ny,2*u,nh)}
  const ub=FX.bar[b.h],ur=ub&&ub(b);if(ur){const[F,C,M]=ur,ny=hy-9*u,nh=5*u;c.fillStyle=INK;c.fillRect(hx-3*u,ny-2*u,w+6*u,nh+4*u);c.fillStyle=F>=.999&&Math.sin(t*14)>0?'#fff':C;c.fillRect(hx,ny,w*Math.max(0,Math.min(1,F)),nh);c.fillStyle=INK;for(const m of M)c.fillRect(hx+w*m-u*.7,ny,1.4*u,nh)}
  let st=[];let q=0;if(b.brn)st.push(['#ff5a1f',b.brn.n]);if(b.mi&&b.miT>this.sim.t)st.push(['#5ac8a0',b.mi]);if(b.el)st.push(['#b0182c',b.el]);if(b.km&&b.km.t>this.sim.t)st.push(['#c98a1a',b.km.n]);if(b.chillT>this.sim.t&&b.chill)st.push(['#4ab8e8',b.chill]);for(const k in b.bleed)q+=b.bleed[k].n;if(q)st.push(['#ff3b6b',q]);if(b.hot)st.push(['#ff5a1f','!']);if(b.tide)st.push(['#2f9be0',b.tide]);q=0;for(const k in b.burn)q+=b.burn[k].n;if(q)st.push(['#ff8a3d',q]);
  st.forEach(([cl,n],i)=>{const X=hx+w+13*u,Y=hy+4+i*20*u;c.fillStyle=cl;c.beginPath();c.arc(X,Y,10*u,0,T);c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.fillStyle='#fff';c.font=`${12*u}px Bungee, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(n,X,Y+1)})
 }
 /* dây thun 3 sợi: chùng thì võng xuống, căng thì chụm lại, mảnh và đỏ dần, giật thì trắng lóe */
 rope(c,a,o,t){const mx=o.mx||a.P.tMax,te=mx*.6,dx=o.x-a.x,dy=o.y-a.y,L=Math.hypot(dx,dy)||1,f=Math.max(0,Math.min(1,(L-te)/(mx-te))),sn=o.snap>0,v=this.v[o.id],tw=(v.tw||0),sag=Math.max(0,1-L/te)*90,H=sn?0:190-190*f,col=sn?'#fff':a.ride>0?'#ffd23f':`hsl(${H},100%,${72-f*8}%)`,g=(sn?3:11-7*f);v.tw=tw*.9;
  c.lineCap='round';for(const[w,q]of[[(sn?17:12-4*f),INK],[(sn?10:6-2.5*f),col]])for(const k of[-g,0,g]){c.lineWidth=w*(k?.62:1);c.strokeStyle=q;c.beginPath();for(let i=0;i<=26;i++){const u=i/26,m=Math.sin(u*Math.PI),z=m*(k*1.6+tw*Math.sin(t*60+u*9)*20+f*3*Math.sin(t*60+u*12));c.lineTo(a.x+dx*u-dy/L*z,a.y+dy*u+dx/L*z+m*sag)}c.stroke()}}
 gear(c,b,x,y,t){const q=G.GS,r=b.r/q;c.save();c.translate(x,y);c.scale(q,q);c.lineJoin='round';
  if(FX.gear[b.h])FX.gear[b.h](c,b,r,t,this);
  else if(b.h==='elara'){c.rotate(b.ang);c.translate(r*1.6,0);c.lineWidth=11;c.strokeStyle=INK;c.beginPath();c.arc(-16,0,34,-1.1,1.1);c.stroke();c.lineWidth=6;c.strokeStyle='#c98a3a';c.stroke();c.lineWidth=2.5;c.strokeStyle='#fff';c.beginPath();c.moveTo(0,-30);c.lineTo(-10,0);c.lineTo(0,30);c.stroke();arrow(c,8,'#c8ff8f')}
  else if(b.h==='valerius'){for(let i=0;i<(b.sh2?2:1);i++){c.save();c.rotate(b.ang+i*Math.PI);c.lineWidth=20;c.strokeStyle=INK;c.lineCap='round';c.beginPath();c.arc(0,0,r+22,-.8,.8);c.stroke();c.lineWidth=11;c.strokeStyle='#ffd23f';c.stroke();c.lineWidth=4;c.strokeStyle='#fff';c.stroke();c.restore()}
   if(!b.sh2){c.rotate(b.ang+Math.PI);const L=(b.ev[0]===2?114:76)*CX(b);c.beginPath();c.moveTo(r+8,-9);c.lineTo(r+L-16,-9);c.lineTo(r+L,0);c.lineTo(r+L-16,9);c.lineTo(r+8,9);c.closePath();c.fillStyle='#eef3ff';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.fillStyle='#ffd23f';c.fillRect(r+4,-20,10,40);c.strokeRect(r+4,-20,10,40)}}
  else if(b.h==='wukong'){const L=(80+b.grow)*CX(b);c.rotate(b.ang);c.lineCap='round';for(const s of[-1,1]){c.lineWidth=17;c.strokeStyle=INK;c.beginPath();c.moveTo(s*(r+2),0);c.lineTo(s*(r+L-4),0);c.stroke();c.lineWidth=10;c.strokeStyle='#d8321f';c.stroke();c.fillStyle='#ffd23f';c.strokeStyle=INK;c.lineWidth=5;c.fillRect(s>0?r+L-26:-(r+L),-11,26,22);c.strokeRect(s>0?r+L-26:-(r+L),-11,26,22);c.fillStyle='#fff';c.fillRect(s>0?r+L-20:-(r+L)+6,-7,5,14)}}
  else if(b.h==='boran'){const L=60*CX(b)*(b.ev[0]===1?b.P.axLen2:1)*(b.beast>0?b.P.axLen2:1)*(b.spin>0?b.P.spinLen:1),k=L/60*.5+.5;for(let i=0;i<2;i++){if(b.axO[i]>this.sim.t)continue;c.save();c.rotate(b.ang+i*Math.PI);c.lineCap='round';c.lineWidth=13;c.strokeStyle=INK;c.beginPath();c.moveTo(r+2,0);c.lineTo(r+L-2,0);c.stroke();c.lineWidth=7;c.strokeStyle='#9a6a3a';c.stroke();axe(c,r+L-20*k,0,k,b.wd);c.restore()}}
  else if(b.h==='ariston'){const G2=b.guard>0,L=90*(b.guard>0?1:CX(b)),w=b.ev[0]===0?25:17;c.rotate(G2?Math.PI/2:b.ang);if(b.nu>=100||b.judge){c.shadowColor='#ffe45c';c.shadowBlur=30}c.beginPath();c.moveTo(r+12,-w*.7);c.lineTo(r+L-22,-w);c.lineTo(r+L+4,0);c.lineTo(r+L-22,w);c.lineTo(r+12,w*.7);c.closePath();c.fillStyle=b.nu>=100||b.judge?'#fff0a0':'#f4f6ff';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.shadowBlur=0;c.lineWidth=4;c.strokeStyle='#ffc02e';c.beginPath();c.moveTo(r+16,0);c.lineTo(r+L-20,0);c.stroke();c.fillStyle='#ffc02e';c.strokeStyle=INK;c.lineWidth=5;c.fillRect(r+2,-w-8,12,w*2+16);c.strokeRect(r+2,-w-8,12,w*2+16)}
  else if(b.h==='florian'){const a=b.charge>0&&b.fl?Math.atan2(b.fl.y-y,b.fl.x-x):Math.atan2(b.vy,b.vx);if(b.charge>0){c.globalAlpha=.5;c.strokeStyle='#ff7eb6';c.lineWidth=6;c.setLineDash([14,12]);c.beginPath();c.moveTo(0,0);c.lineTo((b.fl.x-x)/q,(b.fl.y-y)/q);c.stroke();c.setLineDash([]);c.globalAlpha=1}c.rotate(a);c.beginPath();c.moveTo(r,-6);c.lineTo(r+72,0);c.lineTo(r,6);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.fillStyle='#ffd23f';c.beginPath();c.arc(r+2,0,11,0,T);c.fill();c.stroke()}
  else if(b.h==='koda'&&b.launch>0){c.rotate(Math.atan2(b.vy,b.vx));c.strokeStyle='#ead2ff';c.lineWidth=6;c.lineCap='round';for(const q of[-16,0,16]){c.beginPath();c.moveTo(r*.8,q);c.lineTo(r+30,q*1.3);c.stroke()}}
  else if(b.h==='turret'){if(b.mt)c.scale(.68,.68);c.rotate(Math.atan2(b.ay,b.ax));c.fillStyle='#ffb347';c.strokeStyle=INK;c.lineWidth=5;c.fillRect(-6,-13,58,26);c.strokeRect(-6,-13,58,26);c.fillStyle='#3a4358';c.fillRect(44,-17,14,34);c.strokeRect(44,-17,14,34);c.beginPath();c.arc(0,0,20,0,T);c.fillStyle='#ffd23f';c.fill();c.stroke()}
  else if(b.h==='alice'){c.lineWidth=6;c.lineCap='round';c.strokeStyle='#ff4fa3';if(b.hype>1){c.beginPath();c.arc(0,0,r+18,-Math.PI/2,-Math.PI/2+T*b.hype/100);c.stroke()}}
  else if(b.h==='lyra')for(let i=0;i<3;i++){const a=t*2+i*T/3;c.globalAlpha=.85;c.fillStyle='#bff3ff';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.arc(Math.cos(a)*(r+24),Math.sin(a)*(r+24),b.lance?12:8,0,T);c.fill();c.stroke()}
  else if(b.h==='borg'){c.rotate(Math.atan2(b.vy,b.vx));const p=(b.launch>0?26:0)+Math.sin(t*9)*5,h=1-b.hp/b.max;for(const w of[-1,1]){c.fillStyle=h>.5?'#ff4a1a':'#e8433f';c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.arc(r*.85+p*(w>0?1:.4),w*r*.78,20+h*8,0,T);c.fill();c.stroke();c.fillStyle='#fff';c.fillRect(r*.85+p*(w>0?1:.4)-20,w*r*.78-10,7,20)}}
  else if(b.h==='aria'){const L=b.wq.length?b.wq:b.notes,q=b.wq.length;for(let i=0;i<3;i++){const a=t*(q?9:2.2)+i*T/3,o=r+(q?30:38),x=Math.cos(a)*o,y=Math.sin(a)*o;if(i<L.length)G.note(c,x,y,(q?1.7:1.35)*(L.length===2&&!q?1+.12*Math.sin(t*12):1),NOTE[L[i]]);else{c.globalAlpha=.5;c.lineWidth=3;c.strokeStyle='#cfeaff';c.beginPath();c.arc(x,y,7,0,T);c.stroke();c.globalAlpha=1}}}
  else if(b.h==='zero'){c.save();c.rotate(Math.atan2(b.ay,b.ax));c.fillStyle='#3a4358';c.strokeStyle=INK;c.lineWidth=5;c.fillRect(r-4,-10,52,20);c.strokeRect(r-4,-10,52,20);c.fillStyle=b.burst>0||b.dump?'#ff8a3d':'#38e0ff';c.fillRect(r+6,-4,34,8);c.restore();const n=Math.min(10,b.mag);for(let i=0;i<n;i++){c.fillStyle='#ffd23f';c.fillRect((i-n/2)*9,r+16,6,13)}if(!n){c.strokeStyle='#ffd23f';c.lineWidth=5;c.beginPath();c.arc(0,r+24,9,t*8,t*8+4);c.stroke()}}
  else if(b.h==='classic'){const p=Math.min(1,b.dmg/22);if(p>.15){c.globalAlpha=p*.6;c.strokeStyle='#ffd23f';c.lineWidth=4+p*6;c.beginPath();for(let i=0;i<10;i++){const a=i*T/10+t*2;c.moveTo(Math.cos(a)*(r+15),Math.sin(a)*(r+15));c.lineTo(Math.cos(a)*(r+20+p*16),Math.sin(a)*(r+20+p*16))}c.stroke()}}
  c.restore()}
 proj(c,p,t){const a=Math.atan2(p.vy,p.vx);c.save();c.translate(p.x,p.y);c.rotate(a);const L=k=>{const g=c.createLinearGradient(-k,0,0,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,p.type.includes('fire')?'#ff8a3d':G.HEROES[p.src.h].c1);c.fillStyle=g;c.fillRect(-k,-p.r*.6,k,p.r*1.2)};
  if(FX.proj[p.type])FX.proj[p.type](c,p,t,L,a);
  else if(p.type==='fire'||p.type==='rfire'){L(p.r*4);for(const[q,f]of[[1,'#ff5a1f'],[.7,'#ffc93c'],[.36,'#fff']]){c.fillStyle=f;c.beginPath();c.arc(0,0,p.r*q*(1+.1*Math.sin(t*40)),0,T);c.fill()}}
  else if(p.type==='petal'){c.rotate(t*14);c.fillStyle='#ff7eb6';c.beginPath();c.ellipse(0,0,p.r*1.2,p.r*.6,0,0,T);c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}
  else if(p.type==='bubble'){c.globalAlpha=.75;c.fillStyle=p.st?'#7fb8ff':'#6fd6ff';c.beginPath();c.arc(0,0,p.r*(1+.06*Math.sin(t*14)),0,T);c.fill();c.lineWidth=4;c.strokeStyle='#e8fbff';c.stroke();c.globalAlpha=1;c.fillStyle='#fff';c.beginPath();c.arc(-p.r*.3,-p.r*.35,p.r*.24,0,T);c.fill()}
  else if(p.type==='knife'){L(50);c.fillStyle='#eef3ff';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(24,0);c.lineTo(-4,-8);c.lineTo(-4,8);c.closePath();c.stroke();c.fill();c.fillStyle='#ff4fa3';c.fillRect(-18,-4,14,8);c.strokeRect(-18,-4,14,8)}
  else if(p.type==='bullet'){L(90);c.fillStyle=p.ex?'#ff8a3d':'#fff';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.ellipse(0,0,p.r*1.7,p.r*.8,0,0,T);c.stroke();c.fill()}
  else if(p.type==='shell'){L(60);c.fillStyle='#ffd23f';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.arc(0,0,p.r,0,T);c.fill();c.stroke()}
  else if(p.type==='swave'){const C=NOTE[p.n],R=p.r,q=Math.min(1,(3-p.life)*4);c.scale(.5+.65*q,.5+.65*q);c.lineCap='round';const g=c.createLinearGradient(-R*3.2,0,0,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,C);c.globalAlpha=.4;c.fillStyle=g;c.beginPath();c.moveTo(-R*3.2,-R*.35);c.lineTo(0,-R);c.lineTo(0,R);c.lineTo(-R*3.2,R*.35);c.closePath();c.fill();c.globalAlpha=1;for(let i=2;i>=0;i--){const x=-i*R*.52,k=1-i*.2,w=.95+.08*Math.sin(t*26-i*1.6);c.beginPath();c.arc(x-R*.75,0,R*1.3*k,-w,w);c.lineWidth=17-i*3;c.strokeStyle=INK;c.stroke();c.lineWidth=10-i*2;c.strokeStyle=C;c.stroke();if(!i){c.lineWidth=3.5;c.strokeStyle='#fff';c.stroke()}}c.translate(-R*.28,0);c.rotate(-a);G.note(c,0,0,1.9,C)}
  else if(p.type==='frost'){L(80);c.scale(p.r/8,p.r/8);arrow(c,0,'#8fe4ff');c.fillStyle='rgba(200,245,255,.8)';for(const q of[-1,1]){c.beginPath();c.arc(-26,q*(6+3*Math.sin(t*30)),3,0,T);c.fill()}}
  else if(p.type==='axe'){L(80);c.rotate(t*20);c.lineCap='round';c.lineWidth=12;c.strokeStyle=INK;c.beginPath();c.moveTo(-22,0);c.lineTo(16,0);c.stroke();c.lineWidth=6;c.strokeStyle='#9a6a3a';c.stroke();axe(c,10,0,.9,1)}
  else if(p.type==='star'){L(60);c.fillStyle='#bff3ff';c.beginPath();c.arc(0,0,p.r,0,T);c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()}
  else if(p.type==='ghost'){c.globalAlpha=.55;L(180);c.rotate(-a);G.drawHero(c,'florian',0,0,p.r,{t})}
  else if(p.type==='beam'){L(420);c.fillStyle='#fff';c.beginPath();c.ellipse(-60,0,120,p.r*.6,0,0,T);c.fill()}
  else{const k=p.type==='big'?2.5:p.r/8.5;L(70*k);c.scale(k,k);arrow(c,0,'#fff')}
  c.restore()}
}
const CX=G.reach=b=>b.I.chainx?b.I.chainx.x:1;
/* nốt móc đơn: đầu nốt, đuôi, móc */
G.note=function(c,x,y,k,col){c.save();c.translate(x,y);c.scale(k,k);c.lineJoin='round';c.lineCap='round';const f=()=>{c.beginPath();c.moveTo(5,6);c.lineTo(5,-19);c.quadraticCurveTo(8,-11,15,-8);c.stroke();c.beginPath();c.ellipse(-2,8,9.5,7.5,-.35,0,T)};c.strokeStyle=INK;c.lineWidth=11;f();c.lineWidth=6;c.stroke();c.strokeStyle=c.fillStyle=col;c.lineWidth=5;f();c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(-5,5.5,2.4,0,T);c.fill();c.restore()};
G.cog=cog;function cog(c,x,y,r,a,col){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col||'#ffb347';c.strokeStyle=INK;c.lineWidth=4;c.lineJoin='round';c.beginPath();for(let i=0;i<8;i++){const p=i*T/8;for(const[o,q]of[[-.26,.76],[-.16,1.08],[.16,1.08],[.26,.76]])c.lineTo(Math.cos(p+o)*r*q,Math.sin(p+o)*r*q)}c.closePath();c.fill();c.stroke();c.beginPath();c.arc(0,0,r*.34,0,T);c.fillStyle=INK;c.fill();c.restore()}
function axe(c,x,y,k,d){c.save();c.translate(x,y);c.scale(k,k*(d<0?-1:1));c.beginPath();c.moveTo(-9,4);c.quadraticCurveTo(-24,22,-20,34);c.quadraticCurveTo(4,42,26,26);c.quadraticCurveTo(12,18,10,4);c.lineTo(10,-6);c.lineTo(-9,-6);c.closePath();c.fillStyle='#bfeaff';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.lineJoin='round';c.stroke();c.lineWidth=4;c.strokeStyle='#fff';c.beginPath();c.moveTo(-15,31);c.quadraticCurveTo(4,35,20,25);c.stroke();c.restore()}
function arrow(c,x,col){c.lineWidth=8;c.strokeStyle=INK;c.lineCap='round';c.beginPath();c.moveTo(x-30,0);c.lineTo(x+12,0);c.stroke();c.lineWidth=4;c.strokeStyle='#ffe07a';c.stroke();c.beginPath();c.moveTo(x+24,0);c.lineTo(x+6,-9);c.lineTo(x+6,9);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}
G.Arena=Arena;
})(globalThis);
