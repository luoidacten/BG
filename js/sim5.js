/* Luật tướng đợt 5 + hệ mới: vật thể cắm, hóa sét, Ngọc Linh Hồn / Phù Thủy, Ngưng Thời, Tua lại, tường kiếm.
   Tất định như sim.js: chỉ + - * / sqrt và S.rnd(). Các trường mới:
   b.nt không bị ngắm · b.soft không va chạm · b.gh thân sét/ẩn (không va, không ngưng thời) · b.zs đang bị ngưng thời · b.hold>t đứng yên · b.ou Ô Uế · b.wit đang biến hình thành phù thủy (b.H.from: đã là phù thủy) */
(function(G){'use strict';
const S=G.Sim.prototype,DT=G.SIM_DT,R=G.RULE,W=G.WITCH,{dsin,dcos,len,clamp,segD}=G.MATH,TAU=6.283185307179586,SPEED=G.SPEED;
const dir=(a,b)=>{const l=len(b.x-a.x,b.y-a.y);return[(b.x-a.x)/l,(b.y-a.y)/l]},late=(b,t)=>b.T>t*b.cd;
const mine=(S,b,k)=>S.balls.filter(u=>u.kind===k&&u.own===b&&!u.dead);
const gone=(S,u)=>{u.dead=true;S.e('pop5',{b:u.id,x:u.x,y:u.y})};
/* chiêu hàng C của phù thủy: tên thời gian hồi theo ô, để lần đầu ra sớm */
const CT={miraW:['endT'],serenW:['paradeT','','stopT'],rinneW:['finaleT'],aureliaW:['partyT','','swapT'],kurenaW:['hellT','','selfT'],mochiW:['gulpT','','chairT']};
const HIST={seren:1,serenW:1,caelus:1};
const EVER={includes:()=>true,filter(){return this}};
/* vật thể cắm: đầy thì cái cũ nhất biến mất */
const plant=(S,b,k,x,y,mx,o)=>{const L=mine(S,b,k),n=S.kids(b,k);if(n>=mx){if(L.length)gone(S,L[0]);else if(n>mx||S.balls.some(u=>u.org9===b&&!u.dead))return null}return S.spawn(b,k,x,y,Object.assign({fix:true,nt:true},o))};
/* điểm chạm tường */
const at=(b,nx,ny)=>[b.x-nx*b.r,b.y-ny*b.r];
/* ================= phần chạy mỗi bước (sim.js gọi) ================= */
Object.assign(S,{
 /* trước tick: ngưng thời, linh hồn */
 pre5(){const z=this.zst;if(z&&((z.t-=DT)<=0||z.b.dead||z.b.egg>0))this.stopEnd();
  for(const b of this.balls){b.zs=!!this.zst&&b.team!==this.zst.b.team&&!b.gh;if(b.zs&&b.lat)this.unlatch(b,'off')}
  if(this.hist===undefined)this.hist=this.balls.some(b=>HIST[b.h]);
  if(this.hist&&this.balls.length){this.hT=(this.hT||0)+DT;if(this.hT>=.1){this.hT-=.1;for(const b of this.balls)if(b.main&&!b.dead&&!b.zs){(b.hs||(b.hs=[])).push([b.x,b.y,b.hp]);if(b.hs.length>32)b.hs.shift()}}}
  for(const b of this.balls)if(b.main&&!b.dead&&!b.zs){if(b.ou!==undefined)this.soul(b);else if(b.H.from&&W.drain)b.hp=Math.max(1,b.hp-b.max*W.drain*DT)}
  this.seeds()},
 /* sau move: kết giới, tường kiếm */
 post5(){const K=this.cage;if(K&&K.w)this.barrier(K);if(this.sws)this.swordWalls()},
 /* ---- Ngọc Linh Hồn ---- */
 taint(b,v){if(b.ou===undefined||b.wit||v<=0)return;const K=R[b.h];b.ou=Math.min(b.h==='rinne'&&b.ev[2]===2&&b.hp>=b.max*b.P.calmAt?99:W.max,b.ou+v*(K.tnt?K.tnt(b):1))},
 pure(b,v){if(b.wit)return;b.ou=Math.max(0,b.ou-v);this.e('pure',{b:b.id})},
 seeds(){if(!this.balls.some(b=>b.ou!==undefined&&!b.dead))return;const L=this.orbs||(this.orbs=[]);this.orbT=(this.orbT||0)+DT;if(this.orbT>=W.seedT){this.orbT=0;const s=this.hi-this.lo-120;L.push({x:this.lo+60+this.rnd()*s,y:this.lo+60+this.rnd()*s,t:0})}
  for(const o of L){o.t+=DT;if(o.t>W.seedLife)o.k=1;o.x=clamp(o.x,this.lo+30,this.hi-30);o.y=clamp(o.y,this.lo+30,this.hi-30);for(const b of this.balls)if(!o.k&&b.ou!==undefined&&b.main&&!b.dead&&!b.wit&&b.egg<=0&&!(R[b.h].noseed&&R[b.h].noseed(b))&&len(b.x-o.x,b.y-o.y)<b.r+22){o.k=1;this.pure(b,W.seed);this.say(b,'THANH TẨY!')}}
  if(L.some(o=>o.k))this.orbs=L.filter(o=>!o.k)},
 /* đầy Ô Uế: đứng yên một nhịp rồi hóa hẳn thành phù thủy, kết giới nhốt cả hai trong barT giây */
 soul(b){if(b.lh===undefined)b.lh=b.hp;if(b.hp<b.lh)this.taint(b,(b.lh-b.hp)/b.max*100*W.gain);b.lh=b.hp;const w=b.wit;
  if(!w){if(b.ou>=W.max&&b.egg<=0&&!b.lat&&!b.gh&&!b.haul&&!b.fly&&!b.air)this.witch(b);return}
  if(b.egg>0){b.wit=null;return}
  w.t-=DT;b.hold=this.t+.05;b.immune=Math.max(b.immune,.05);const c=(this.lo+this.hi)/2,r=this.wR();for(const q of this.balls)if(!q.dead&&!q.fix&&!q.gh){const x=c-q.x,y=c-q.y,l=len(x,y);if(l>r-q.r){const v=Math.min(l-r+q.r,900*DT);q.x+=x/l*v;q.y+=y/l*v}}
  if(w.t<=0){const h=b.H.witch;this.morph(b,h,Math.max(Math.min(1,b.hp/b.max+W.back),b.lw8||0));b.C=CT[h]?b.P[CT[h][b.ev[2]]]*b.cd-b.P.first||0:0;this.cage={x:c,y:c,r,t:W.barT,src:b,in:EVER,w:h};this.e('cage5',{b:b.id,x:c,y:c,r})}},
 wR(){return Math.min(W.R,(this.hi-this.lo)/2-4)},
 witch(b){b.wit={ph:0,t:W.intro};b.rc=0;b.dusk=null;b.warn=null;b.dash=null;b.launch=0;b.stun=b.root=0;this.say(b,'HÓA PHÙ THỦY!');this.e('witch',{b:b.id,x:b.x,y:b.y})},
 barrier(K){K.r=this.wR();for(const b of this.balls){if(b.dead||b.fix||b.gh||b.lat)continue;const dx=b.x-K.x,dy=b.y-K.y,l=len(dx,dy);if(l+b.r<K.r-3)continue;const x=dx/l,y=dy/l;
    if(l+b.r>K.r+.5){b.x=K.x+x*(K.r-b.r);b.y=K.y+y*(K.r-b.r);const v=b.vx*x+b.vy*y;if(v>0){b.vx-=2*v*x;b.vy-=2*v*y}if(b.fly)this.flyHit(b,null);else if(b.haul){b.haul=null;this.onWall(b,-x,-y,true)}}}
  for(const p of this.proj)if(p.gl>0){const dx=p.x-K.x,dy=p.y-K.y,l=len(dx,dy);if(l>K.r){const x=dx/l,y=dy/l,v=p.vx*x+p.vy*y;if(v>0){p.vx-=2*v*x;p.vy-=2*v*y}p.x=K.x+x*K.r;p.y=K.y+y*K.r;p.gl--;p.hit=[];this.e('pwall',{x:p.x,y:p.y,type:p.type})}}},
 /* ---- Ngưng Thời ---- */
 canStop(b){const e=this.balls[b.team?0:1];return!this.zst&&!(e.zsI>this.t)&&!e.gh&&e.egg<=0},
 stopTime(b,t){this.zst={b,t,T:t};for(const e of this.balls)e.zs=e.team!==b.team&&!e.gh;this.say(b,'NGƯNG THỜI!');this.e('zstop',{b:b.id})},
 stopEnd(){const b=this.zst.b;this.zst=null;for(const e of this.balls){if(e.zs)e.zsI=this.t+b.P.stopImm;e.zs=false}for(const p of this.proj)p.w5=false;this.e('zgo',{b:b.id});if(!b.dead&&b.h==='seren')R.seren.stopped(this,b,b.P,b.ev)},
 /* ---- Tua lại: vị trí và máu của s giây trước ---- */
 past(b,s){const h=b.hs;return h&&h.length?h[Math.max(0,h.length-Math.round(s*10))]:[b.x,b.y,b.hp]},
 rewind(b,s,hp,w){const p=this.past(b,s),ox=b.x,oy=b.y;this.tp(b,p[0],p[1]);this.e('rew',{b:b.id,x:ox,y:oy,x2:b.x,y2:b.y});if(hp&&p[2]>b.hp)this.heal(b,p[2]-b.hp,w);b.lh=b.hp},
 /* ---- tường kiếm: đoạn thẳng, (nx,ny) hướng ra xa địch ---- */
 swordWall(b,x,y,nx,ny,t){const P=b.P;this.sws=this.sws||[];this.sws.push({b,x:clamp(x,this.lo+10,this.hi-10),y:clamp(y,this.lo+10,this.hi-10),nx,ny,h:P.wallLen/2,t,T:t,a:{},x2:b.ev[0]===1});this.e('swall',{b:b.id,x,y})},
 swordWalls(){for(const w of this.sws){w.t-=DT;for(const q of this.balls){if(q.dead||q.fix||q.gh||q.lat||q.air||q.fly||q.zs)continue;const dx=q.x-w.x,dy=q.y-w.y,d=dx*w.nx+dy*w.ny,s=dx*-w.ny+dy*w.nx,own=q.team===w.b.team;if(s*s>(w.h+q.r*.6)*(w.h+q.r*.6)||d>q.r||d<-q.r)continue;
    const v=q.vx*w.nx+q.vy*w.ny;if(own){if(w.cur||q!==w.b||v<=0||d>q.r*.6)continue;q.x-=(d+q.r)*w.nx;q.y-=(d+q.r)*w.ny;q.vx-=2*v*w.nx;q.vy-=2*v*w.ny;q.haul=null;q.wallCD=0;this.onWall(q,-w.nx,-w.ny,true);continue}
    const k=d<0?1:-1;if(v*k<=0)continue;q.x-=(d+q.r*k)*w.nx;q.y-=(d+q.r*k)*w.ny;q.vx-=2*v*w.nx;q.vy-=2*v*w.ny;if(w.x2&&!(w.a[q.id]>this.t)){w.a[q.id]=this.t+.5;this.hurt(q,w.b.dmg*w.b.P.wallX,w.b,'sword',w.x,w.y)}if(!q.dead)this.onWall(q,-w.nx*k,-w.ny*k,true)}}
  this.sws=this.sws.filter(w=>w.t>0&&!w.b.dead)}
});
/* ================= TESLA ================= */
const side=u=>{const x=u.nx,y=u.ny;return Math.abs(x)>Math.abs(y)?(x>0?0:1):(y>0?2:3)};
const pmax=b=>b.ev[2]===1&&late(b,b.P.superT)?b.P.poleMax2:b.P.poleMax;
const setPole=(S,b,x,y,nx,ny)=>plant(S,b,'pole',x,y,pmax(b),{hp:b.P.poleHp,nx,ny,ch:0});
const beam=(S,b,p,q,L)=>{const P=b.P;L.push([p.x,p.y,q.x,q.y]);S.foes(b,e=>{if(e.fix||segD(e.x,e.y,p.x,p.y,q.x,q.y)>e.r+5)return;if(b.bt5[e.id]>S.t)return;b.bt5[e.id]=S.t+P.beamTick;S.hurt(e,b.dmg*P.beamX,b,'cut');if(!e.dead&&!(b.bz5[e.id]>S.t)){b.bz5[e.id]=S.t+P.beamCd;S.zap(e,P.beamZap)}})};
const zapFoe=(S,b,u,e,m,t)=>{S.e('arc',{x:u.x,y:u.y,x2:e.x,y2:e.y});S.hurt(e,b.dmg*m,b,'boom',(u.x+e.x)/2,(u.y+e.y)/2);if(!e.dead)S.zap(e,t);if(b.ev[2]===2)S.heal(b,b.P.back)};
R.tesla={init(b){b.bt5={};b.bz5={};b.beams=[];b.net=0;b.sf5=0},
 wall(S,b,P,ev,nx,ny){const[x,y]=at(b,nx,ny);setPole(S,b,x,y,nx,ny);if(ev[1]===2&&b.c.wall%S.bn(b,P.twinN)===0){const h=Math.abs(nx)>Math.abs(ny);setPole(S,b,h?S.lo+S.hi-x:x,h?y:S.lo+S.hi-y,h?-nx:0,h?0:-ny)}},
 tick(S,b,P,ev){const L=mine(S,b,'pole'),fast=ev[0]===1?P.fast:P.charge;b.beams=[];for(const u of L){u.ch=Math.min(1,u.ch+DT/fast);if(ev[0]===2&&u.ch>=1){u.co=(u.co||0)+DT;if(u.co>=P.coilT){const e=S.near(u);if(e&&len(e.x-u.x,e.y-u.y)<P.coilR+e.r){u.co=0;u.ch=0;zapFoe(S,b,u,e,P.coilX,0)}}}}
  if(ev[2]===0&&b.C>=P.stormT*b.cd&&L.length>1){b.C=0;b.net=P.stormDur;S.say(b,'BÃO ĐIỆN TỪ!');S.e('focus',{b:b.id})}
  if(b.net>0){b.net-=DT;if(L.length>1)for(let i=0;i<L.length;i++)if(L.length>2||i===0)beam(S,b,L[i],L[(i+1)%L.length],b.beams)}
  else if(ev[0]===0)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const s=side(L[i])+side(L[j]);if((s===1||s===5)&&side(L[i])!==side(L[j]))beam(S,b,L[i],L[j],b.beams)}},
 dmg(S,b,e,d,P){if(b.sfR){b.sfR=false;b.sfH=true;return d*P.selfX}return d},
 foe(S,b,e,P,ev){if(b.sfH){b.sfH=false;let u=null,m=1e9;for(const q of mine(S,b,'pole')){const l=len(q.x-b.x,q.y-b.y);if(l<m){m=l;u=q}}if(!e.dead)S.zap(e,P.zap);if(u){u.ch=1;S.e('arc',{x:b.x,y:b.y,x2:u.x,y2:u.y})}}else if(ev[1]===0&&++b.sf5>=S.bn(b,P.selfN)){b.sf5=0;b.sfR=true;S.e('focus',{b:b.id})}},
 by(S,b,e,P,ev){if(ev[1]!==1||b.c.by%S.bn(b,P.hopN))return;let u=null,m=-1;for(const q of mine(S,b,'pole')){const l=len(q.x-e.x,q.y-e.y);if(l>m){m=l;u=q}}if(!u)return;S.tp(b,u.x+u.nx*40,u.y+u.ny*40);S.say(b,'DỜI CỘT!');S.e('boom',{x:u.x,y:u.y,r:P.hopR+30,c:'zap'});S.area(b,u.x,u.y,P.hopR,q=>{S.hurt(q,b.dmg*P.hopX,b,'boom');S.zap(q,P.zap)});u.ch=0}};
/* địch húc vào cột: cột bị trừ máu ở collide, còn địch bị giật ở đây */
R.pole={touched(S,u,e){const b=u.own,P=b.P;if(b.dead||b.zs)return;const k=1+(b.ev[0]===1?P.overX:P.poleX)*u.ch;u.ch=0;u.co=0;zapFoe(S,b,u,e,k,P.zap)},
 def:null,tough:(S,u)=>u.own.ev[2]===1&&late(u.own,u.own.P.superT)};
/* ================= LÔI MINH ================= */
const smax=b=>b.ev[1]===1?b.P.spearMax2:b.P.spearMax;
const stick=(S,b,x,y)=>{if(b.sp.length>=smax(b))b.sp.shift();b.sp.push({x:clamp(x,S.lo+14,S.hi-14),y:clamp(y,S.lo+14,S.hi-14),k:1+S.rnd()*.4});S.e('spear',{b:b.id,x,y})};
const bseg=(S,b)=>{const q=b.bolt;S.e('bseg',{b:b.id,x:q.x,y:q.y,x2:b.x,y2:b.y})};
R.loi={init(b){b.sp=[];b.spn=0;b.lw=0;b.sg=0;b.pcd=0},
 wall(S,b,P,ev,nx,ny){if(b.lw>0)return;if(b.sp.length>=smax(b)){b.lw=P.warn;S.say(b,'LÔI PHONG THƯƠNG!');S.e('charge',{b:b.id});return}
  const e=S.near(b);if(ev[0]===0&&e){if(b.sp.length+b.spn>=smax(b))return;b.spn++;let ok=false;S.at(b,e,{type:'spear',r:12,d:P.throwX,twin:true,life:3,on:(S,p,q)=>{if(!ok){ok=true;b.spn--;if(!b.dead)stick(S,b,q?q.x:p.x,q?q.y:p.y)}return false}},950);return}
  const[x,y]=at(b,nx,ny);stick(S,b,x,y)},
 tick(S,b,P,ev){for(const s of b.sp){s.x=clamp(s.x,S.lo+14,S.hi-14);s.y=clamp(s.y,S.lo+14,S.hi-14);if(ev[0]===2&&(s.f=(s.f||0)+DT)>=P.sparkT){const e=S.near(b);if(e&&len(e.x-s.x,e.y-s.y)<P.sparkR+e.r){s.f=0;S.e('arc',{x:s.x,y:s.y,x2:e.x,y2:e.y});S.hurt(e,b.dmg*P.sparkX,b,'boom')}}}
  if(!S.proj.some(p=>p.type==='spear'&&p.src===b))b.spn=0;
  if(b.lw>0){b.lw-=DT;if(b.lw<=0&&b.sp.length){const L=b.sp.slice().reverse(),pa=[],n=ev[2]===1&&late(b,P.loopsT)?P.loops:1;for(let i=0;i<n;i++)for(const s of L)pa.push([s.x,s.y]);b.bolt={pa,i:0,x:b.x,y:b.y,hit:[]};b.sp=[];b.gh=true;b.launch=0;b.dash=null;b.haul=null;if(b.lat)S.unlatch(b,'off');b.root=b.slowT=0;b.charm=null;if(ev[2]===2)S.heal(b,(b.max-b.hp)*P.boltHeal);S.e('boltgo',{b:b.id})}}
  if(ev[2]===0&&b.C>=P.skyT*b.cd&&!b.gh&&!(b.lw>0)&&!b.lat){const e=S.near(b);if(e){b.C=0;b.gh=true;b.sky=true;b.immune=P.skyHide+.1;S.say(b,'THIÊN LÔI GIÁNG THẾ!');S.e('boltgo',{b:b.id});
    S.fall(b,e,{t:P.skyHide,T:P.skyHide,lk:P.skyLock,r:P.skyR,k:'sky',fn:(S,m)=>{b.gh=b.sky=false;b.immune=.2;if(b.dead)return;b.x=clamp(m.x,S.lo+b.r,S.hi-b.r);b.y=clamp(m.y,S.lo+b.r,S.hi-b.r);S.e('bolt',{x:m.x,y:m.y});S.e('boom',{x:m.x,y:m.y,r:m.r*1.3,c:'zap'});S.area(b,m.x,m.y,m.r-25,q=>{b.pair[q.id]=q.pair[b.id]=S.t+.3;S.hurt(q,b.dmg*P.skyX,b,'big');S.stun(q,P.skyStun)});
     for(const s of b.sp){S.e('bseg',{b:b.id,x:s.x,y:s.y,x2:m.x,y2:m.y});S.foes(b,q=>{if(segD(q.x,q.y,s.x,s.y,m.x,m.y)<q.r+12)S.hurt(q,b.dmg*P.skySpear,b,'lunge')})}
     const a=S.rnd()*TAU;b.vx=dcos(a)*SPEED;b.vy=dsin(a)*SPEED}})}}},
 /* thân sét: tự di chuyển theo chuỗi điểm */
 mv(S,b){if(b.sky){b.immune=Math.max(b.immune,.1);return true}const q=b.bolt;if(!q)return false;const P=b.P,ev=b.ev;b.immune=Math.max(b.immune,.1);let d=P.boltSpd*DT;while(d>0&&q.i<q.pa.length){const tx=clamp(q.pa[q.i][0],S.lo+b.r,S.hi-b.r),ty=clamp(q.pa[q.i][1],S.lo+b.r,S.hi-b.r),l=len(tx-b.x,ty-b.y),k=Math.min(d,l),ox=b.x,oy=b.y;b.vx=(tx-b.x)/l*P.boltSpd;b.vy=(ty-b.y)/l*P.boltSpd;b.x+=(tx-b.x)/l*k;b.y+=(ty-b.y)/l*k;d-=k;
   S.foes(b,e=>{if(q.hit.includes(e.id)||segD(e.x,e.y,ox,oy,b.x,b.y)>e.r+24)return;q.hit.push(e.id);b.last=S.t;S.hurt(e,b.dmg*(ev[1]===1?P.boltX2:P.boltX),b,'lunge');if(!e.dead&&!e.fix&&ev[1]===0&&++b.sg>=S.bn(b,P.sealN)){b.sg=0;S.zap(e,P.sealT);S.say(e,'LÔI ẤN!')}});
   if(l<=k+1e-6){bseg(S,b);q.i++;q.x=b.x;q.y=b.y;q.hit=[]}else break}
  if(q.i>=q.pa.length||S.over||(q.age=(q.age||0)+DT)>4){b.bolt=null;b.gh=false;const v=SPEED*b.spd,l=len(b.vx,b.vy);b.vx*=v/l;b.vy*=v/l;b.x=clamp(b.x,S.lo+b.r,S.hi-b.r);b.y=clamp(b.y,S.lo+b.r,S.hi-b.r);b.immune=Math.max(b.immune,.15)}return true},
 foe(S,b,e,P,ev){if(ev[0]!==1||!b.sp.length||b.pcd>S.t)return;b.pcd=S.t+P.pullCd;S.say(b,'THU THƯƠNG!');const a=S.rnd()*TAU,n=b.sp.length;b.sp.forEach((s,i)=>{S.e('bseg',{b:b.id,x:s.x,y:s.y,x2:b.x,y2:b.y,s:1});S.foes(b,q=>{if(segD(q.x,q.y,s.x,s.y,b.x,b.y)<q.r+8)S.hurt(q,b.dmg*P.pullX,b,'cut')});s.x=clamp(b.x+dcos(a+TAU*i/n)*(b.r+75),S.lo+14,S.hi-14);s.y=clamp(b.y+dsin(a+TAU*i/n)*(b.r+75),S.lo+14,S.hi-14)})},
 by(S,b,e,P,ev){if(ev[1]!==2||b.lw>0||!b.sp.length||b.c.by%S.bn(b,P.fetchN))return;let i=0,m=1e9;b.sp.forEach((s,j)=>{const l=len(s.x-b.x,s.y-b.y);if(l<m){m=l;i=j}});const s=b.sp.splice(i,1)[0];S.tp(b,s.x,s.y);S.say(b,'THU HỒI!')}};
/* ================= MIRA ================= */
const rays=(S,b,q,n)=>{const P=b.P,a=S.rnd()*TAU;for(let i=0;i<n;i++){const c=dcos(a+TAU*i/n),s=dsin(a+TAU*i/n);S.shoot(b,{type:'spark',x:q.x+c*q.r,y:q.y+s*q.r,vx:c*460,vy:s*460,r:8,d:P.splitX,life:1.1,hit:[q.id],re:S.t+P.backT,hx:q.x,hy:q.y,twin:true,h5:b.ev[0]===1,on:(S,p,e)=>{if(!e)return true;if(b.ev[0]===2)S.heal(b,P.mend);return false}})}};
const lightShot=(S,b)=>{const e=S.near(b);if(!e)return;const P=b.P,[x,y]=dir(b,e);S.shoot(b,{type:'light',vx:x*950,vy:y*950,r:12,d:P.shotX,pierce:b.ev[0]===0,on:(S,p,q)=>{if(q){rays(S,b,q,P.split);if(b.ev[1]===1&&++b.hn>=S.bn(b,P.hopeN)){b.hn=0;S.pure(b,P.hope);S.heal(b,P.hopeHeal)}}return false}})};
R.mira={init(b){b.ou=0;b.hn=0;b.sT=.8},tnt:b=>b.ev[2]===2?b.P.vowTaint:1,atk:(S,b,a)=>b.ev[2]===2?a*(1+b.P.vowX*Math.floor(b.ou/10)):a,
 arms(S,b,P){return[S.blade(b,0,b.ang,P.bowLen,9)]},
 armHit(S,b,e,A,P){S.hurt(e,b.dmg*P.bowHit,b,'cut',(A.x1+e.x)/2,(A.y1+e.y)/2)},
 tick(S,b,P,ev){b.ang+=b.wd*TAU/P.bowTurn*DT;for(const p of S.proj)if(p.re&&p.re<S.t&&p.src===b){p.re=0;p.hit=[];if(p.h5)p.home=S.near(b);const l=len(p.hx-p.x,p.hy-p.y);p.vx=(p.hx-p.x)/l*620;p.vy=(p.hy-p.y)/l*620}
  if((b.sT-=DT)<=0){b.sT=P.shotT;lightShot(S,b)}
  if(ev[2]===0&&b.C>=P.wishT*b.cd){b.C=0;b.wish=P.wishDur;b.wT=0;S.taint(b,P.wishTaint);S.say(b,'NGUYỆN ƯỚC!');S.e('song',{b:b.id,n:[0,2]})}
  if(b.wish>0){b.wish-=DT;if((b.wT-=DT)<=0){b.wT=P.wishTick;const e=S.near(b);if(e)S.met.push({x:e.x+(S.rnd()-.5)*50,y:e.y+(S.rnd()-.5)*50,src:b,on:e,t:.3,T:.3,lk:.3,r:46,k:'light',fn:(S,m)=>{S.e('lite',{x:m.x,y:m.y,r:m.r});S.area(b,m.x,m.y,m.r-10,q=>S.hurt(q,b.dmg*P.wishX,b,'proj'))}})}}},
 wall(S,b,P,ev){if(ev[1]===2&&b.c.wall%S.bn(b,P.twinN)===0)lightShot(S,b)},
 by(S,b,e,P,ev){if(ev[1]===0&&b.c.by%S.bn(b,P.ringN)===0)for(let i=0;i<P.ringK;i++){const a=TAU*i/P.ringK;S.shoot(b,{type:'light',vx:dcos(a)*760,vy:dsin(a)*760,r:10,d:P.ringX,twin:true})}},
 after(S,b,P,ev){if(ev[2]===1&&!b.used&&b.hp<b.max*P.angelAt){b.used=true;b.ou=0;S.heal(b,b.max*P.angelHeal);b.lh=b.hp;b.immune=P.angelSafe;S.say(b,'THIÊN SỨ!');S.e('feather',{b:b.id})}}};
/* ================= SEREN ================= */
const gunShot=(S,b)=>{const e=S.near(b);if(!e)return;const P=b.P,ev=b.ev,[x,y]=dir(b,e),n=ev[0]===1?P.fanN:1,v=1000;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.2,c=dcos(a),s=dsin(a);S.shoot(b,{type:'tick',x:b.x+x*(b.r+10),y:b.y+y*(b.r+10),vx:(x*c-y*s)*v,vy:(x*s+y*c)*v,r:9,d:n>1?P.fanX:P.gunX,twin:i>0})}};
const bomb=(S,b,m)=>{S.e('boom',{x:m.x,y:m.y,r:b.P.bombR+20,c:'fire'});S.area(b,m.x,m.y,b.P.bombR-20,q=>S.hurt(q,b.dmg*b.P.bombX,b,'boom'))};
const stopNow=(S,b,v)=>{const P=b.P;S.stopTime(b,P.stopT);b.stn5++;b.gT=.12;S.taint(b,v);if(b.ev[1]===2&&b.stn5%P.crackN===0)S.pure(b,P.crack)};
R.seren={init(b){b.ou=0;b.gT=.6;b.sw5=0;b.stn5=0;b.bm=[]},atk:(S,b,a)=>b.stX>S.t?a*b.P.stepX:a,
 tick(S,b,P,ev){if((b.gT-=DT)<=0){b.gT=S.zst&&S.zst.b===b?P.gunT2:P.gunT;gunShot(S,b)}
  for(const m of b.bm){m.x=clamp(m.x,S.lo+12,S.hi-12);m.y=clamp(m.y,S.lo+12,S.hi-12);if((m.t-=DT)<=0)bomb(S,b,m)}if(b.bm.some(m=>m.t<=0))b.bm=b.bm.filter(m=>m.t>0);
  if(ev[2]===0&&b.C>=P.rainT*b.cd&&S.canStop(b)){const e=S.near(b);if(e){b.C=0;stopNow(S,b,P.rainTaint);for(let i=0;i<P.rainN;i++){const a=TAU*i/P.rainN,c=dcos(a),s=dsin(a),o=e.r+130;S.shoot(b,{type:'tick',x:clamp(e.x+c*o,S.lo+10,S.hi-10),y:clamp(e.y+s*o,S.lo+10,S.hi-10),vx:-c*900,vy:-s*900,r:9,d:P.fanX,twin:true})}}}},
 wall(S,b,P,ev,nx,ny){if(ev[0]===0){const[x,y]=at(b,nx,ny);b.bm.push({x,y,t:P.bombLife})}if(S.zst)return;b.sw5++;if(b.sw5>=(ev[1]===1?P.stopN2:S.bn(b,P.stopN))&&S.canStop(b)){b.sw5=0;stopNow(S,b,P.stopTaint)}},
 stopped(S,b,P,ev){for(const m of b.bm)bomb(S,b,m);b.bm=[];if(ev[2]===2){b.haste=P.stepT;b.hasteM=1+P.stepSpd;b.stX=S.t+P.stepT}},
 dmg:(S,b,e,d,P,ev)=>e.zs&&ev[0]===2?d*P.frozenX:d,
 by(S,b,e,P,ev){if(ev[1]===0&&b.c.by%S.bn(b,P.rewN)===0){S.say(b,'TUA LẠI!');S.rewind(b,P.rewT,true)}},
 die(S,b){const ev=b.ev;if(ev[2]!==1||b.used)return false;b.used=true;b.hp=1;b.bleed={};b.burn={};b.hot=null;b.brn=null;b.stun=0;const h=Math.max(b.max*b.P.loopMin,S.past(b,b.P.loopT)[2]);S.say(b,'VÒNG LẶP!');S.rewind(b,b.P.loopT);b.hp=b.lh=Math.min(b.max*b.P.loopMax,h);b.immune=.8;return true}};
/* ================= RINNE ================= */
const rHit=(S,b,e,m)=>{const P=b.P,ev=b.ev;let k=1;if(ev[1]===0&&b.ln>=S.bn(b,P.chainN)){b.ln=0;b.big5=true}if(b.big5){k=P.chainX;S.e('crit',{b:e.id})}if(ev[2]===1)k*=P.loveX;if(ev[2]===2)k*=P.calmX;if(ev[0]===2)k*=P.ghostX;const tw=ev[0]===0;S.hurt(e,b.dmg*m*k*(tw?P.twinX:1),b,'lunge');if(tw&&!e.dead){S.e('cross',{x:e.x,y:e.y});S.hurt(e,b.dmg*m*k*P.twinX,b,'lunge')}if(e.fix||b.dead)return;b.hitN=true;const o=b.hp;S.heal(b,P.slashHeal);S.taint(b,(b.hp-o)*P.healTaint+(ev[2]===1?P.loveTaint:0))};
/* lao xuyên về phía địch; tới gần thì dựng tường kiếm sau lưng địch */
const dash=(S,b)=>{const e=S.near(b),P=b.P;if(!e||b.root>0)return;const[x,y]=dir(b,e);b.hitN=false;S.pierce(b,x,y,1,0,null);const h=b.haul;h.t=1.1;h.v=SPEED*b.spd*P.dashSpd*.72;h.cb=q=>rHit(S,b,q,P.slashX);h.rin=true};
R.rinne={init(b){b.ou=0;b.ln=0;b.rc=0;b.swT=1;b.dcd=0},
 wall(S,b,P,ev,nx,ny,own){if(b.dusk||b.rc>0||!own&&S.t<b.dcd)return;b.dcd=S.t+P.dashCd;if(b.hitN){b.ln++;b.big5=false}b.hitN=false;b.rc=b.P.cling;b.hold=S.t+b.rc+.02;b.vx*=.2;b.vy*=.2},
 tick(S,b,P,ev){if(b.rc>0){b.rc-=DT;if(b.rc<=0){b.hold=0;dash(S,b)}else b.hold=S.t+.03}
  const h=b.haul;if(h&&h.rin){if(ev[0]===2)b.immune=Math.max(b.immune,.05);const e=S.near(b);if(e&&!e.fix&&!h.sw&&!h.hit.includes(e.id)){const dx=e.x-b.x,dy=e.y-b.y,l=len(dx,dy);if(l<P.wallRange&&(dx*h.nx+dy*h.ny)/l>.866&&S.t>=b.swT){h.sw=true;b.swT=S.t+(ev[1]===1?P.cageCd:ev[2]===2?P.wallCd2:P.wallCd)*(ev[1]===1&&ev[2]===2?P.wallCd2/P.wallCd:1);const o=P.wallGap,t=ev[1]===1?P.cageLife:P.wallLife;S.swordWall(b,e.x+h.nx*o,e.y+h.ny*o,h.nx,h.ny,t);if(ev[1]===1)S.swordWall(b,e.x-h.nx*o,e.y-h.ny*o,-h.nx,-h.ny,t)}}}
  if(ev[2]===0&&b.C>=P.duskT*b.cd&&!b.haul&&!b.lat){const e=S.near(b);if(e){b.C=0;b.rc=0;b.dusk={n:P.duskN,t:0,a:S.rnd()*TAU};b.gh=true;S.taint(b,P.duskTaint);S.say(b,'KIẾM VŨ CHIỀU TÀ!')}}},
 mv(S,b){const d=b.dusk;if(!d)return false;b.immune=Math.max(b.immune,.1);if((d.t-=DT)<=0){const e=S.near(b);if(!e||d.n--<=0){b.dusk=null;b.gh=false;const a=d.a;b.vx=dcos(a)*SPEED;b.vy=dsin(a)*SPEED;return true}d.t=.13;d.a+=2.2;const c=dcos(d.a),s=dsin(d.a),o=e.r+b.r+70,ox=b.x,oy=b.y;S.e('bseg',{b:b.id,x:e.x-c*o,y:e.y-s*o,x2:e.x+c*o,y2:e.y+s*o,s:1});b.x=clamp(e.x+c*o,S.lo+b.r,S.hi-b.r);b.y=clamp(e.y+s*o,S.lo+b.r,S.hi-b.r);b.fx=-c;b.fy=-s;rHit(S,b,e,P5(b).duskX)}return true},
 by(S,b,e,P,ev){b.ln=0;if(ev[1]===2&&b.c.by%S.bn(b,P.tankN)===0){const o=b.hp;S.heal(b,P.tank);S.taint(b,(b.hp-o)*P.healTaint)}}};
const P5=b=>b.P;
/* ================= AURELIA ================= */
const gmax=b=>b.ev[2]===1&&late(b,b.P.drillT)?b.P.gunMax2:b.P.gunMax;
const fireGun=(S,u,x,y,d)=>{const b=u.own;S.e('gunf',{x:u.x+x*24,y:u.y+y*24});return S.shoot(b,{type:'musket',x:u.x+x*22,y:u.y+y*22,vx:x*1250,vy:y*1250,r:10,d})};
const bind=(S,e,t)=>{if(e.dead||e.fix||e.immune>0||e.firm>0||e.egg>0||e.gh)return false;e.root=Math.max(e.root,t);e.rib=S.t+t;S.e('bind',{b:e.id});return true};
R.gun={tick(S,u){const b=u.own;if(b.dead){gone(S,u);return}if(b.wit||b.zs||u.T<.35)return;const e=S.near(b);if(!e)return;const P=b.P,[x,y]=dir(u,e),l=len(e.x-u.x,e.y-u.y);let f=false;if(b.ev[0]===1){const k=l/1250,X=clamp(e.x+e.vx*k,S.lo+e.r,S.hi-e.r)-u.x,Y=clamp(e.y+e.vy*k,S.lo+e.r,S.hi-e.r)-u.y,q=len(X,Y);u.nx=X/q;u.ny=Y/q;f=u.T>.8}else{const dx=e.x-u.x,dy=e.y-u.y,c=dx*u.nx+dy*u.ny,s=dx*-u.ny+dy*u.nx;f=c>0&&Math.abs(s)<P.gunSee}if(f&&l>e.r+20){fireGun(S,u,u.nx,u.ny,P.gunX);gone(S,u)}}};
R.aurelia={init(b){b.ou=0;b.bc={}},
 wall(S,b,P,ev,nx,ny){const[x,y]=at(b,nx,ny),c=(S.lo+S.hi)/2,l=len(c-x,c-y);plant(S,b,'gun',x,y,gmax(b),{hp:P.gunHp,soft:true,nx:(c-x)/l,ny:(c-y)/l});
  if(ev[1]===0){const L=mine(S,b,'gun'),e=S.near(b);if(L.length+1>=S.bn(b,P.volleyN)&&e){S.say(b,'LOẠT ĐẠN!');for(const u of L){const[p,q]=dir(u,e);fireGun(S,u,p,q,P.gunX);gone(S,u)}}}
  if(ev[1]===2&&b.c.wall%S.bn(b,P.teaN)===0){S.pure(b,P.tea);S.heal(b,P.teaHeal)}},
 tick(S,b,P,ev){if(b.rn){const n=b.rn;n.t-=DT;S.foes(b,q=>{if(!n.a[q.id]&&segD(q.x,q.y,n.x,n.y,n.x2,n.y2)<q.r+4&&bind(S,q,P.netRoot))n.a[q.id]=1});if(n.t<=0)b.rn=null}
  if(ev[2]===0&&b.C>=P.cannonT*b.cd&&!b.warn){const e=S.near(b);if(e){b.C=0;const[x,y]=dir(b,e);bind(S,e,P.cannonBind);S.taint(b,P.cannonTaint);b.warn={t:P.cannonWarn,T:P.cannonWarn,line:P.cannonW,fx:x,fy:y,e};S.say(b,'ĐẠI PHÁO!');S.e('charge',{b:b.id})}}
  const w=b.warn;if(w){b.hold=S.t+.03;w.t-=DT;if(w.t>.25&&!w.e.dead){const[x,y]=dir(b,w.e);w.fx=x;w.fy=y}if(w.t<=0){b.warn=null;S.e('cannon',{b:b.id,x:b.x,y:b.y,fx:w.fx,fy:w.fy,w:P.cannonW});S.foes(b,q=>{if(segD(q.x,q.y,b.x,b.y,b.x+w.fx*1800,b.y+w.fy*1800)<P.cannonW/2+q.r*.7){S.hurt(q,b.dmg*P.cannonX,b,'big');S.push(q,w.fx,w.fy,500,b)}});b.vx=-w.fx*SPEED*1.3;b.vy=-w.fy*SPEED*1.3}}},
 foe(S,b,e,P,ev){if(!(b.bc[e.id]>S.t)&&!e.dead&&bind(S,e,ev[0]===0?P.bind2:P.bind)){b.bc[e.id]=S.t+P.bindCd;if(ev[0]===0){const[x,y]=dir(e,b);e.vx=x*P.bindPull;e.vy=y*P.bindPull;e.x+=x*20;e.y+=y*20}}
  if(ev[0]===2){b.ward=Math.max(b.ward,P.ribbonSh);b.wardT=P.ribbonT}},
 by(S,b,e,P,ev){if(ev[1]!==1||b.c.by%S.bn(b,P.netN))return;const L=mine(S,b,'gun').map(u=>[len(u.x-b.x,u.y-b.y),u]).sort((p,q)=>p[0]-q[0]||p[1].id-q[1].id);if(L.length<2)return;const p=L[0][1],q=L[1][1];b.rn={x:p.x,y:p.y,x2:q.x,y2:q.y,t:P.netT,a:{}};S.say(b,'GIĂNG LƯỚI!')},
 after(S,b,P,ev){if(ev[2]===2&&!b.used&&b.hp<b.max*P.cocoonAt){b.used=true;b.immune=P.cocoonT;b.hold=S.t+P.cocoonT;b.coc=S.t+P.cocoonT;S.heal(b,b.max*P.cocoonHeal);b.lh=b.hp;S.say(b,'KÉN RUY BĂNG!')}}};
})(typeof globalThis!=='undefined'?globalThis:self);
