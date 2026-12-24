/* Luật 6 phù thủy (PHU_THUY.md). Mỗi phù thủy là một bóng riêng, hóa ra bằng S.morph ở sim5.js khi Ô Uế đầy.
   Tất định như sim.js. Đuôi nối (búp bê, đốt kẹo) là đơn vị fix+nt đặt lại vị trí mỗi bước theo đường đầu đã đi (b.tl8). */
(function(G){'use strict';
const S=G.Sim.prototype,DT=G.SIM_DT,GS=G.GS,R=G.RULE,{dsin,dcos,len,clamp,segD}=G.MATH,TAU=6.283185307179586,SPEED=G.SPEED;
const{dir,late,inside,relaunch,free,lotus,fence}=G.H8;
const mine=(S,b,k)=>S.balls.filter(u=>u.kind===k&&u.own===b&&!u.dead);
const gone=(S,u)=>{u.dead=true;S.e('pop5',{b:u.id,x:u.x,y:u.y})};
/* lực hút liên tục về (x,y) */
const suck=(S,e,x,y,f)=>{if(!free(e)||e.cling>0||e.lat||e.fly||e.box>0||e.zs)return;if(e.I.anchor)f*=1-e.I.anchor.red;const dx=x-e.x,dy=y-e.y,l=len(dx,dy);e.vx+=dx/l*f*DT;e.vy+=dy/l*f*DT};
/* đuôi: nhớ đường đầu đi theo quãng đường, đốt thứ i nằm sau đầu (i+1)*gap */
const STEP=6,trail=(b,mx)=>{const T=b.tl8||(b.tl8=[[b.x,b.y]]),q=T[T.length-1];if(len(b.x-q[0],b.y-q[1])>=STEP){T.push([b.x,b.y]);if(T.length>mx)T.splice(0,T.length-mx)}return T};
const follow=(S,b,L,gap)=>{const n=Math.round(gap/STEP),T=trail(b,n*(L.length+2)+60);L.forEach((u,i)=>{const p=T[Math.max(0,T.length-1-n*(i+1))];u.x=clamp(p[0],S.lo+u.r,S.hi-u.r);u.y=clamp(p[1],S.lo+u.r,S.hi-u.r);u.vx=u.vy=0;u.ix=i})};
/* ================= THIÊN ĐƯỜNG ĐEN ================= */
const hands=(S,b,e)=>{const P=b.P,ev=b.ev;S.fall(b,e,{t:P.handWarn,T:P.handWarn,lk:ev[0]===1?P.trackLock:P.handWarn,r:P.handR,k:'hand8',fn:(S,m)=>{let h=0;S.e('hand8',{x:m.x,y:m.y,r:m.r});S.area(b,m.x,m.y,m.r-12,q=>{h++;S.hurt(q,b.dmg*P.handX,b,'boom');if(!q.dead)S.toss(q,P.handUp)});if(h&&ev[1]===1&&++b.hn8>=S.bn(b,P.openN)){b.hn8=0;b.op8=S.t+P.openT;S.say(b,'THIÊN ĐƯỜNG MỞ!')}}})};
R.miraW={init(b){b.hT8=1;b.hn8=0;b.hc8=0},
 atk:(S,b,a)=>b.ev[2]===2?a*(1+b.P.dayX*b.T):b.big8?a*(1+b.P.fallX):a,
 def(S,b,s,a,type){if(type==='proj'){S.e('eat8',{b:b.id,x:s?s.x:b.x,y:s?s.y:b.y});return a*b.P.eatX}return a},
 tick(S,b,P,ev){let f=Math.min(P.pullMax,P.pull+P.pullUp*b.T);
  if(ev[2]===1&&late(b,P.fallT)){f*=2;if(!b.big8){b.big8=true;b.r*=P.fallSize;inside(S,b);S.say(b,'SA NGÃ!');S.e('rage',{b:b.id,f:1})}}if(b.op8>S.t)f*=2;
  if(ev[2]===0&&b.C>=P.endT*b.cd){b.C=0;b.en8=P.endDur;b.eh8={};S.say(b,'NGÀY TẬN THẾ!');S.e('charge',{b:b.id})}
  if(b.en8>0){b.en8-=DT;f=P.endPull;S.foes(b,e=>{if(e.fix||b.eh8[e.id]||len(e.x-b.x,e.y-b.y)>b.r+e.r+12)return;b.eh8[e.id]=1;S.e('lotus',{x:e.x,y:e.y,r:90});S.hurt(e,b.dmg*P.endX,b,'big')})}
  b.pf8=f;S.foes(b,e=>suck(S,e,b.x,b.y,f));
  if((b.hT8-=DT)<=0){b.hT8=P.handT;const e=S.near(b);if(e)hands(S,b,e)}
  const g=b.gr8;if(g){const e=g.e;g.t-=DT;if(e.dead||g.t<=0||!free(e)||e.fly||e.haul||e.air){b.gr8=null;return}e.hold=S.t+.03;b.pair[e.id]=e.pair[b.id]=S.t+.2;e.x=b.x+g.x*(b.r+e.r-8);e.y=b.y+g.y*(b.r+e.r-8);inside(S,e);if((g.a+=DT)>=P.holdTick){g.a-=P.holdTick;S.hurt(e,b.dmg*P.holdX,b,'cut')}}},
 foe(S,b,e,P,ev){if(ev[0]===0&&!e.dead&&free(e)&&b.hc8<=S.t){b.hc8=S.t+P.holdCd;const[x,y]=dir(b,e);b.gr8={e,x,y,t:P.holdT,a:0};S.say(b,'NUỐT TRỌN!')}if(ev[0]===2)S.heal(b,b.dmg*P.leech,true)},
 by(S,b,e,P,ev){if(ev[1]!==0||b.c.by%S.bn(b,P.ringN))return;S.say(b,'VÒNG TAY!');S.e('hring',{x:b.x,y:b.y,r:b.r+70,n:P.ringK});S.area(b,b.x,b.y,b.r+100,q=>{const[x,y]=dir(b,q);S.hurt(q,b.dmg*P.ringX,b,'boom');if(!q.dead)S.push(q,x,y,P.ringKnock,b)})},
 wall(S,b,P,ev,nx,ny){if(ev[1]!==2||b.c.wall%S.bn(b,P.rootN))return;const c=S.chord(b.x,b.y,nx,ny);S.lane(b,{x0:c[0],y0:c[1],x1:c[2],y1:c[3],w:26,t:P.rootT,sl:P.rootSl,k:'root8'});S.e('quake6',{x:b.x,y:b.y,r:90})}};
/* ================= ĐOÀN RƯỚC ĐÊM ================= */
const doll=(S,b,x,y)=>S.spawn(b,'doll',x,y,{fix:true,nt:true,hp:b.P.dollHp});
const popDoll=(S,b,u,e)=>{const P=b.P;S.e('boom',{x:e.x,y:e.y,r:100,c:'magic'});S.e('bseg',{b:b.id,x:u.x,y:u.y,x2:e.x,y2:e.y,s:1});gone(S,u);S.hurt(e,b.dmg*P.popX,b,'boom')};
const guil=(S,b)=>{const e=S.near(b),P=b.P;if(!e)return;const v=S.rnd()<.5,n=b.ev[0]===1?1:0;S.fall(b,e,{t:P.bladeWarn,T:P.bladeWarn,lk:.38,r:40,k:'guil',v,n,g:P.bladeGap,fn:(S,m)=>{let h=0;S.e('guil',{x:m.x,y:m.y,v:v?1:0,n,g:P.bladeGap});S.foes(b,q=>{const d=v?q.x-m.x:q.y-m.y;for(let i=-n;i<=n;i++){const o=d-i*P.bladeGap;if(o*o<(q.r+8)*(q.r+8)){if(!q.fix)h=1;S.hurt(q,b.dmg*P.bladeX,b,'sword');break}}});
 if(h&&b.ev[1]===2&&++b.to8>=S.bn(b,P.torchN)){b.to8=0;const o=S.near(b);if(o){S.say(b,'ĐUỐC TÍM!');S.at(b,o,{type:'torch',r:20,d:P.torchX,home:o,on:(S,p,q)=>{if(q)S.ignite(q,b,b.dmg*P.burnX,P.burnT);return false}},720)}}}})};
R.serenW={init(b){b.bl8=1.5;b.to8=0},
 def(S,b,s,a,type){if(type!=='hit')return a;const L=mine(S,b,'doll');if(!L.length)return a;const u=L[L.length-1];S.e('soulx',{b:b.id,x:u.x,y:u.y});S.hurt(u,a*b.P.shield,s,'dot');return a*(1-b.P.shield)},
 tick(S,b,P,ev){if(!b.in8){b.in8=true;for(let i=0;i<P.dollN;i++)doll(S,b,b.x,b.y)}
  if((b.bl8-=DT)<=0){b.bl8=P.bladeT;guil(S,b)}
  if(ev[2]===0&&b.C>=P.paradeT*b.cd&&mine(S,b,'doll').length){const e=S.near(b);if(e){b.C=0;b.pr8={t:P.paradeDur,a:0,k:0,e};S.say(b,'ĐÊM DIỄU HÀNH!');S.e('ghosts8',{b:b.id})}}
  if(ev[2]===2&&b.C>=P.stopT*b.cd&&S.canStop(b)){b.C=0;S.stopTime(b,P.stopDur)}},
 post(S,b,P){const L=mine(S,b,'doll'),q=b.pr8;trail(b,900);if(!q){follow(S,b,L,P.dollGap);return}const e=q.e;q.t-=DT;q.a+=DT*3.2;if(q.t<=0||e.dead||!L.length){b.pr8=null;return}const o=e.r+26+150*q.t/P.paradeDur;L.forEach((u,i)=>{const a=q.a+TAU*i/L.length;u.x=clamp(e.x+dcos(a)*o,S.lo+u.r,S.hi-u.r);u.y=clamp(e.y+dsin(a)*o,S.lo+u.r,S.hi-u.r)});if((q.k+=DT)>=P.paradeTick){q.k-=P.paradeTick;S.hurt(e,b.dmg*P.paradeX,b,'cut')}},
 foe(S,b,e,P,ev){const L=mine(S,b,'doll');if(!L.length||e.dead)return;if(ev[0]===0)popDoll(S,b,L[L.length-1],e);else if(ev[0]===2){let u=L[0],m=-1;for(const q of L){const l=len(q.x-e.x,q.y-e.y);if(l>m){m=l;u=q}}S.say(b,'LỜI DỐI!');S.tp(b,u.x,u.y);b.tl8=null;b.immune=Math.max(b.immune,P.lieSafe)}},
 by(S,b,e,P,ev){if(ev[1]===0&&b.c.by%S.bn(b,P.rewN)===0){S.say(b,'TUA LẠI!');S.rewind(b,P.rewT,true,true);const T=b.tl8;if(T)while(T.length>2&&len(T[T.length-1][0]-b.x,T[T.length-1][1]-b.y)>20)T.pop()}},
 wall(S,b,P,ev){if(ev[1]===1&&b.c.wall%S.bn(b,P.addN)===0&&S.kids(b,'doll')<P.dollMax)doll(S,b,b.x,b.y)},
 die(S,b){const L=mine(S,b,'doll');if(b.ev[2]!==1||b.used||!L.length)return false;b.used=true;const u=L[0];b.hp=b.max*b.P.throneHp;b.immune=.8;b.bleed={};b.burn={};b.hot=b.brn=null;b.stun=0;S.say(b,'NGAI TRỐNG!');S.tp(b,u.x,u.y);gone(S,u);b.tl8=null;return true}};
R.doll={touched(S,u,e){const b=u.own;if(b.dead||b.zs)return;S.hurt(e,b.dmg*b.P.dollX,b,'cut',(u.x+e.x)/2,(u.y+e.y)/2);if(!e.dead)S.stun(e,b.P.dollStun)}};
/* ================= NHÀ HÁT TIÊN CÁ ================= */
const wheel=(S,b,x,y)=>{const P=b.P;S.e('wheel',{b:b.id});S.shoot(b,{type:'wheel',x:b.x+x*b.r*.5,y:b.y+y*b.r*.5,vx:x*P.wheelSpd,vy:y*P.wheelSpd,r:P.wheelR,d:P.wheelX*(b.ev[0]===0?P.twinX:1),pierce:true,ric:P.wheelBounce,gl:P.wheelBounce,life:6,push:P.wheelKnock,on:(S,p,q)=>{if(q&&b.ev[0]===1&&!q.dead)S.crackOn(q,P.crackT);return false}})};
const seat=(S,b,x,y)=>S.spawn(b,'player',x,y,{fix:true,nt:true,hp:b.P.playerHp});
R.rinneW={init(b){b.bt8=1;b.bn8=0;b.tc8=0;b.lv8=b.P.loveT-b.P.loveFirst},
 tick(S,b,P,ev){if(!b.in8){b.in8=true;const o=60;for(const[x,y]of[[S.lo+o,S.lo+o],[S.hi-o,S.hi-o],[S.lo+o,S.hi-o],[S.hi-o,S.lo+o]].slice(0,P.playerN))seat(S,b,x,y)}
  if((b.bt8-=DT)<=0){b.bt8=ev[2]===1&&late(b,P.maestroT)?P.beatT2:P.beatT;const L=mine(S,b,'player'),big=ev[1]===0&&b.bn8>=S.bn(b,P.climaxN);if(L.length){let h=0;S.e('beat',{b:b.id,big:big?1:0,r:P.beatR,L:L.map(u=>[u.x,u.y])});S.foes(b,e=>{if(e.fix)return;let u=null,m=P.beatR+e.r;for(const q of L){const l=len(q.x-e.x,q.y-e.y);if(l<m){m=l;u=q}}if(!u)return;if(e.main)h=1;S.hurt(e,b.dmg*P.beatX*(big?P.climaxX:1),b,'boom');if(e.dead)return;const[x,y]=dir(u,e);S.push(e,x,y,P.beatPush,b);if(big)S.stun(e,P.climaxStun)});if(big&&h)b.bn8=0;else if(h)b.bn8++}}
  if(ev[2]===0&&b.C>=P.finaleT*b.cd){const e=S.near(b);if(e){b.C=0;S.say(b,'GIAO HƯỞNG CUỐI!');const a=S.rnd()*TAU;for(let i=0;i<P.finaleK;i++)S.call(b,{k:'wheel',x:e.x,y:e.y,nx:dcos(a+TAU*i/P.finaleK),ny:dsin(a+TAU*i/P.finaleK),warn:P.finaleWarn,r:P.wheelR,v:1100,d:P.finaleX,push:P.wheelKnock})}}
  if(ev[2]===2&&(b.lv8+=DT)>=P.loveT*b.cd){const e=S.near(b);if(e){b.lv8=0;const[x,y]=dir(b,e);S.say(b,'KIẾM TÌNH YÊU!');S.call(b,{k:'love',x:b.x,y:b.y,nx:x,ny:y,from:1,warn:P.loveWarn,r:P.loveW/2,v:2600,d:P.loveX,push:420})}}},
 post(S,b){for(const u of mine(S,b,'player')){u.x=clamp(u.x,S.lo+u.r+16,S.hi-u.r-16);u.y=clamp(u.y,S.lo+u.r+16,S.hi-u.r-16)}},
 wall(S,b,P,ev,nx,ny){const e=S.near(b);if(!e)return;const[x,y]=dir(b,e);if(ev[0]===0)for(const q of[-.28,.28]){const c=dcos(q),s=dsin(q);wheel(S,b,x*c-y*s,x*s+y*c)}else wheel(S,b,x,y);
  if(ev[1]===2&&b.c.wall%S.bn(b,P.crowdN)===0&&S.kids(b,'player')<P.playerMax)seat(S,b,b.x-nx*b.r*.6,b.y-ny*b.r*.6)},
 foe(S,b,e,P,ev){if(ev[0]===2&&!e.dead&&b.tc8<=S.t){const[x,y]=dir(b,e);if(S.fly(e,x,y,b,.08)){b.tc8=S.t+P.tailCd;S.say(b,'QUẬT ĐUÔI!')}}},
 by(S,b,e,P,ev){if(ev[1]!==1||b.c.by%S.bn(b,P.curtainN))return;const m=(S.lo+S.hi)/2,h=Math.abs(e.x-b.x)>Math.abs(e.y-b.y),q=clamp(h?(e.x+b.x)/2:(e.y+b.y)/2,S.lo+110,S.hi-110);S.say(b,'MÀN NHUNG!');S.swordWall(b,h?q:m,h?m:q,h?1:0,h?0:1,P.curtainT);const w=S.sws[S.sws.length-1];w.cur=true;w.x2=false}};
/* ================= TIỆC TRÀ CÔ ĐƠN ================= */
const tie=(S,e,t)=>{if(!free(e)||e.cling>0)return false;e.root=Math.max(e.root,t);e.rib=S.t+t;S.e('bind',{b:e.id});return true};
const maid=(S,b)=>S.spawn(b,'maid',b.x,b.y,{nt:true,soft:true,hp:b.P.maidHp,mc:.6});
R.aureliaW={init(b){b.sc8=0;b.bk8=[];b.mh8=0;b.bi8=0},
 tick(S,b,P,ev){if(!b.in8){b.in8=true;for(let i=0;i<P.maidN;i++)maid(S,b);(S.obs||(S.obs=[])).push({src:b,x:(S.lo+S.hi)/2,y:(S.lo+S.hi)/2,mid:true,r:P.tableR,t:999,k:'table',hit(S,e){if(e.st8>S.t&&e.team!==b.team){e.st8=0;S.e('slam',{b:e.id,x:e.x,y:e.y});S.hurt(e,b.dmg*P.seatX,b,'big')}}})}
  for(let i=0;i<b.bk8.length;i++)b.bk8[i]-=DT;if(b.bk8.length&&b.bk8[0]<=0){b.bk8.shift();maid(S,b)}
  const e=S.near(b);if(!e)return;const l=len(e.x-b.x,e.y-b.y),al=ev[2]===1&&late(b,P.aloneT),mx=Math.min(b.sc8>S.t?P.short:P.tether,(S.hi-S.lo)*.6);b.th8={e,mx,on:l>mx};if(l>mx)suck(S,e,b.x,b.y,P.tetherPull*(al?P.alonePull:1));if(al&&l>P.aloneD)S.slow(e,P.aloneSl,.2);
  if(e.bw8&&e.bw8.b===b&&(e.bw8.t-=DT)<=0){e.bw8=null;S.e('lite',{x:e.x,y:e.y,r:60});S.hurt(e,b.dmg*P.bowX,b,'boom')}
  if(ev[2]===0&&b.C>=P.partyT*b.cd&&tie(S,e,P.partyBind)){b.C=0;S.say(b,'TIỆC KHÔNG HỒI KẾT!');mine(S,b,'maid').forEach((u,i)=>{u.rs8={e,t:.35+i*.12}})}
  if(ev[2]===2&&b.C>=P.swapT*b.cd&&free(e)&&e.main&&!e.lat&&!e.haul&&!e.fly&&!e.air&&!b.fly&&!b.haul){b.C=0;S.say(b,'HỘP NHẠC!');S.e('blink',{b:b.id,x:b.x,y:b.y});S.e('blink',{b:e.id,x:e.x,y:e.y});S.swap(b,e)}},
 foe(S,b,e,P,ev){if(e.fix)return;if(!e.dead&&b.bi8<=S.t&&tie(S,e,P.bind))b.bi8=S.t+P.bindCd;if(ev[0]===0)b.sc8=S.t+P.shortT;
  if(ev[0]===1)S.zone(b,{k:'tea',x:e.x,y:e.y,r:P.teaR,t:P.teaT,T:P.teaT,fn:(S,z)=>S.foes(b,q=>{if(len(q.x-z.x,q.y-z.y)<z.r+q.r*.4&&!q.air)S.ignite(q,b,b.dmg*P.teaX,1)})});
  if(ev[0]===2&&!e.dead&&!e.bw8)e.bw8={t:P.bowT,b}},
 by(S,b,e,P,ev){if(ev[1]!==0||e.fix||b.c.by%S.bn(b,P.seatN))return;const c=(S.lo+S.hi)/2,l=len(c-e.x,c-e.y);S.say(b,'MỜI NGỒI!');S.e('bind',{b:e.id});e.st8=S.t+.8;const vx=e.vx,vy=e.vy;S.push(e,(c-e.x)/l,(c-e.y)/l,1000,b);if(e.vx!==vx||e.vy!==vy){e.vx-=vx;e.vy-=vy}},
 wall(S,b,P,ev){if(ev[1]===1&&b.c.wall%S.bn(b,P.addN)===0&&S.kids(b,'maid')+b.bk8.length<P.maidMax)maid(S,b)},
 unit(S,b,u){if(u.kind==='maid')b.bk8.push(b.P.maidBack)}};
/* người hầu: lượn quanh địch, tới lượt thì húc */
R.maid={dmg:()=>0,tick(S,u){const b=u.own;if(b.dead){gone(S,u);return}u.hold=S.t+.05;const P=b.P,e=S.near(b);if(!e)return;const L=mine(S,b,'maid'),i=L.indexOf(u),a=S.t*2.4+TAU*i/L.length,q=u.rs8;let o=P.maidR*(.86+.14*dsin(S.t*3+i));
  if(q){q.t-=DT;if(q.t<=0){o=e.r;if(q.t<-.7||q.e.dead)u.rs8=null}}else if((u.mc-=DT)<=0){o=e.r;if(u.mc<-.6)u.mc=P.maidCd}
  const x=e.x+dcos(a)*o,y=e.y+dsin(a)*o,l=len(x-u.x,y-u.y),v=Math.min(1000,l*8);u.vx=(x-u.x)/l*v;u.vy=(y-u.y)/l*v;u.x+=u.vx*DT;u.y+=u.vy*DT;inside(S,u);
  if(o===e.r&&len(e.x-u.x,e.y-u.y)<e.r+u.r+6){const p=u.rs8;u.rs8=null;u.mc=P.maidCd;S.e('clash',{a:u.id,b:e.id,x:(u.x+e.x)/2,y:(u.y+e.y)/2,p:320});S.hurt(e,b.dmg*(p?P.partyX:P.maidX),b,'lunge',u.x,u.y);if(!e.dead){const[X,Y]=dir(u,e);S.push(e,X,Y,60,b)}if(b.ev[1]===2&&++b.mh8>=S.bn(b,P.cakeN)){b.mh8=0;b.ward=Math.max(b.ward,P.cakeSh);b.wardT=P.cakeT;S.e('snack',{b:b.id})}}}};
/* ================= KỴ SĨ ĐÈN LỒNG ================= */
const face=b=>{const l=len(b.vx,b.vy);if(l>30){b.fx=b.vx/l;b.fy=b.vy/l}};
R.kurenaW={init(b){b.cg8=0;b.em8=0;b.lc8=0;b.sk8=0;b.sp8=0;b.fl8=0},
 arms(S,b,P,ev){face(b);const o=b.r+(ev[0]===0?P.lanceLen2:P.lanceLen)*GS*(b.I.chainx?b.I.chainx.x:1);return[{i:0,w:12,c:b.fx,s:b.fy,x0:b.x+b.fx*b.r*.7,y0:b.y+b.fy*b.r*.7,x1:b.x+b.fx*o,y1:b.y+b.fy*o}]},
 armHit(S,b,e,A,P){S.hurt(e,b.dmg*P.lanceX,b,'lunge',(A.x1+e.x)/2,(A.y1+e.y)/2);if(!e.dead)S.push(e,A.c,A.s,b.launch>0?P.lanceKnock:120,b)},
 atk:(S,b,a)=>b.fl8>S.t?a*(1+b.P.candleX):a,spd:(S,b)=>1+b.sp8,
 wall(S,b,P,ev){const e=S.near(b);if(!e)return;if(S.t>=b.cg8&&b.root<=0){b.cg8=S.t+P.chargeCd;const[x,y]=dir(b,e);S.launch(b,x,y,P.charge,P.chargeT);face(b)}
  if(ev[1]===1&&b.c.wall%S.bn(b,P.ghostN)===0){const a=S.rnd()*TAU;S.say(b,'KỴ BINH MA!');S.call(b,{k:'rider',x:e.x,y:e.y,nx:dcos(a),ny:dsin(a),warn:P.ghostWarn,r:40,v:1300,d:P.ghostX,push:300})}
  if(ev[1]===2&&b.c.wall%S.bn(b,P.candleN)===0){b.fl8=S.t+P.candleT;S.say(b,'NẾN BÙNG!');S.e('rage',{b:b.id,f:0})}},
 tick(S,b,P,ev){if((b.em8-=DT)<=0){b.em8=.11;S.zone(b,{k:'ember',r:24,t:P.trailT,T:P.trailT,fn:(S,z)=>S.foes(b,q=>{if(!q.air&&len(q.x-z.x,q.y-z.y)<z.r+q.r*.6)S.ignite(q,b,b.dmg*P.burnX,P.burnT)})})}
  if(ev[2]===0&&b.C>=P.hellT*b.cd&&lotus(S,b,P.hellWarn,P.hellR,P.hellX,P.hellUp,'HỎA NGỤC THƯƠNG!'))b.C=0;
  if(ev[2]===2&&b.C>=P.selfT*b.cd){b.C=0;S.say(b,'THIÊU THÂN!');S.e('boom',{x:b.x,y:b.y,r:P.selfR*1.3,c:'fire'});S.area(b,b.x,b.y,P.selfR,q=>{const[x,y]=dir(b,q);S.hurt(q,b.dmg*P.selfX,b,'big');if(!q.dead)S.push(q,x,y,380,b)});b.hp=Math.max(1,b.hp-b.max*P.selfCost)}
  const L=b.ls8;if(L){const e=L.e;L.t-=DT;if(L.t<=0||e.dead||!free(e)||e.fly||e.lat||e.haul||e.air||e.cling>0){b.ls8=null;if(!e.dead){e.vx=-b.fx*SPEED;e.vy=-b.fy*SPEED}return}b.pair[e.id]=e.pair[b.id]=S.t+.25;e.hold=S.t+.03;const o=b.r+e.r+34,x=b.x-b.fx*o,y=b.y-b.fy*o;e.x+=(x-e.x)*Math.min(1,DT*14);e.y+=(y-e.y)*Math.min(1,DT*14);inside(S,e)}},
 foe(S,b,e,P,ev){if(ev[2]===1&&late(b,P.endlessT))b.sp8=Math.min(P.spdMax,b.sp8+P.spdUp);if(e.dead||e.fix)return;
  if(ev[0]===1&&b.lc8<=S.t&&free(e)&&!b.ls8){b.lc8=S.t+P.lassoCd;b.ls8={e,t:P.lassoT};S.say(b,'THÒNG LỌNG!');S.e('hooked',{b:b.id,x:b.x,y:b.y,x2:e.x,y2:e.y})}
  if(ev[0]===2&&b.sk8<=S.t){b.sk8=S.t+P.stompCd;S.stun(e,P.stompT);S.e('quake6',{x:e.x,y:e.y,r:80})}},
 by(S,b,e,P,ev){if(ev[1]===0&&b.c.by%S.bn(b,P.fenceN)===0){S.say(b,'VÒNG LỬA!');fence(S,b,'firering',P.fenceR,P.fenceT,P.fenceX)}}};
/* ================= RẮN BÁNH NGỌT ================= */
const seg=(S,b)=>S.spawn(b,'seg',b.x,b.y,{fix:true,nt:true,hp:1e6});
const grow=(S,b,n)=>{for(let i=0;i<n&&S.kids(b,'seg')<b.P.segMax;i++)seg(S,b)};
R.mochiW={init(b){b.bt8=0;b.m8=b.hp/b.max;b.ct8=2;b.gn8=0;b.sk8=false},
 dmg(S,b,e,d,P,ev){if(b.bt8>S.t)return d*P.body;b.bt8=S.t+(ev[0]===2?P.jawCd:P.biteCd);b.bit8=!e.fix;S.e('bite8',{b:b.id,x:(b.x+e.x)/2,y:(b.y+e.y)/2});const k=b.cx8>S.t?P.chairX:1;b.cx8=0;return d*(ev[0]===2?P.jawX:P.biteX)*k},
 tick(S,b,P,ev){if(!b.in8){b.in8=true;grow(S,b,P.segN)}
  const q=b.ch8;if(!q){if((b.ct8+=DT)>=P.cheeseT){b.ct8=0;const e=S.near(b);if(e){const a=S.rnd()*TAU;if(b.sk8)b.sk8=false;else b.ch8={x:clamp(e.x+dcos(a)*(e.r+80),S.lo+30,S.hi-30),y:clamp(e.y+dsin(a)*(e.r+80),S.lo+30,S.hi-30),t:P.cheeseLife}}}}
  else{q.t-=DT;q.x=clamp(q.x,S.lo+20,S.hi-20);q.y=clamp(q.y,S.lo+20,S.hi-20);const l=len(q.x-b.x,q.y-b.y);if(l<b.r+20){b.ch8=null;b.hold=S.t+P.cheeseStop;S.say(b,'PHÔ MAI!');S.e('snack',{b:b.id})}else if(q.t<=0)b.ch8=null;else if(b.launch<=0&&b.root<=0){b.vx+=(q.x-b.x)/l*P.cheesePull*DT;b.vy+=(q.y-b.y)/l*P.cheesePull*DT}}
  if(ev[2]===0&&b.C>=P.gulpT*b.cd&&!b.warn&&!b.gl8){const e=S.near(b);if(e){b.C=0;const[x,y]=dir(b,e);b.warn={t:P.gulpWarn,T:P.gulpWarn,R:P.gulpR,deg:P.gulpCone,fx:x,fy:y,e};S.say(b,'HÁ MIỆNG!')}}
  const w=b.warn;if(w){b.hold=S.t+.03;w.t-=DT;if(w.t>.3&&!w.e.dead)[w.fx,w.fy]=dir(b,w.e);if(w.t<=0){b.warn=null;const e=S.near(b);if(e&&free(e)&&!e.lat&&!e.fly&&!e.air&&!(e.cling>0)&&S.cone(b,e,P.gulpR,P.gulpCone,w.fx,w.fy)){b.gl8={e,t:P.gulpHold,fx:w.fx,fy:w.fy};S.say(b,'NUỐT CHỬNG!');S.e('dash',{b:e.id})}}}
  const g=b.gl8;if(g){const e=g.e;b.hold=S.t+.03;g.t-=DT;if(e.dead||!free(e)){b.gl8=null;return}e.hold=S.t+.03;e.sil=Math.max(e.sil,.05);b.pair[e.id]=e.pair[b.id]=S.t+.3;const o=b.r+4,k=Math.min(1,DT*9);e.x+=(b.x+g.fx*o-e.x)*k;e.y+=(b.y+g.fy*o-e.y)*k;if(g.t<=0){b.gl8=null;S.e('bite8',{b:b.id,x:e.x,y:e.y,big:1});S.hurt(e,b.dmg*P.gulpX,b,'big');if(!e.dead){e.vx=g.fx*SPEED;e.vy=g.fy*SPEED;S.push(e,g.fx,g.fy,400,b)}relaunch(S,b)}}
  if(ev[2]===2){if(!(b.cs8>0)&&b.C>=P.chairT*b.cd&&!b.fly&&!b.lat){b.C=0;b.cs8=P.chairSafe;S.say(b,'GHẾ CAO!')}if(b.cs8>0){b.cs8-=DT;b.hold=S.t+.03;b.immune=Math.max(b.immune,.05);if(b.cs8<=0){b.cs8=0;b.hold=0;const e=S.near(b);if(e){b.bt8=0;b.cx8=S.t+1;S.launch(b,e.x-b.x,e.y-b.y,P.chairV,1);S.say(b,'BUNG THÂN!')}}}}},
 post(S,b,P){const L=mine(S,b,'seg'),c=b.co8;trail(b,900);if(c&&(c.t-=DT)>0&&!c.e.dead&&!c.e.gh){const e=c.e,dx=e.x-c.x,dy=e.y-c.y,l=len(dx,dy),m=c.r-e.r;c.x=clamp(c.x,S.lo+c.r,S.hi-c.r);c.y=clamp(c.y,S.lo+c.r,S.hi-c.r);if(l>m&&!e.air){const x=dx/l,y=dy/l,v=e.vx*x+e.vy*y;e.x=c.x+x*m;e.y=c.y+y*m;if(v>0){e.vx-=2*v*x;e.vy-=2*v*y}}L.forEach((u,i)=>{const a=S.t*2+TAU*i/L.length;u.x=clamp(c.x+dcos(a)*(c.r+20),S.lo+u.r,S.hi-u.r);u.y=clamp(c.y+dsin(a)*(c.r+20),S.lo+u.r,S.hi-u.r)});return}b.co8=null;follow(S,b,L,P.segGap)},
 foe(S,b,e,P,ev){if(!b.bit8)return;b.bit8=false;if(ev[1]===1&&++b.gn8>=P.growN){b.gn8=0;grow(S,b,2)}if(e.dead)return;if(ev[0]===1)S.bubble8(e,P.bubbleT);if(ev[0]===0)for(const u of mine(S,b,'seg')){const[x,y]=dir(u,e);S.shoot(b,{type:'gum',x:u.x+x*u.r,y:u.y+y*u.r,vx:x*760,vy:y*760,r:9,d:P.candyX,twin:true,c:u.ix%4})}},
 by(S,b,e,P,ev){if(ev[1]!==0||e.fix||b.c.by%S.bn(b,P.coilN)||b.co8||!free(e))return;const r=e.r+62;S.say(b,'CUỘN THÂN!');b.co8={e,x:clamp(e.x,S.lo+r+6,S.hi-r-6),y:clamp(e.y,S.lo+r+6,S.hi-r-6),r,t:P.coilT}},
 wall(S,b,P,ev){if(ev[1]===2&&b.c.wall%S.bn(b,P.fullN)===0)b.sk8=true},
 after(S,b,P,ev){const st=ev[2]===1&&late(b,P.moltT)?P.moltAt2:P.moltAt;if(b.m8-b.hp/b.max<st)return;b.m8=b.hp/b.max;b.immune=Math.max(b.immune,P.moltSafe);(S.obs||(S.obs=[])).push({src:b,x:b.x,y:b.y,r:b.r*.8,t:P.moltWall,T:P.moltWall,k:'shell',own:1});S.say(b,'LỘT XÁC!');S.e('molt',{b:b.id,x:b.x,y:b.y});grow(S,b,P.moltSeg)}};
R.seg={touched(S,u,e){const b=u.own;if(b.dead||b.zs||b.immune>0&&b.cs8>0)return;S.hurt(e,b.dmg*b.P.segX,b,'cut',(u.x+e.x)/2,(u.y+e.y)/2)}};
})(typeof globalThis!=='undefined'?globalThis:self);
