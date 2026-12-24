/* Luật tướng đợt 8 + hệ mới dùng chung: hóa bóng khác (morph), Gọi (đường cảnh báo rồi đàn chạy), dải sàn, vật cản tròn, Thiết Lập (ray + tàu).
   Tất định như sim.js: chỉ + - * / sqrt và S.rnd(). S.runs các đường gọi · S.lanes dải sàn · S.obs vật cản tròn · e.bub8>t bị bọc bong bóng · e.up8 đang bị hất tung (chỉ để vẽ) */
(function(G){'use strict';
const S=G.Sim.prototype,DT=G.SIM_DT,R=G.RULE,{dsin,dcos,len,clamp,segD}=G.MATH,TAU=6.283185307179586,SPEED=G.SPEED;
const dir=(a,b)=>{const l=len(b.x-a.x,b.y-a.y);return[(b.x-a.x)/l,(b.y-a.y)/l]},late=(b,t)=>b.T>t*b.cd;
const inside=(S,b)=>{b.x=clamp(b.x,S.lo+b.r,S.hi-b.r);b.y=clamp(b.y,S.lo+b.r,S.hi-b.r)};
const relaunch=(S,b)=>{const a=S.rnd()*TAU;b.vx=dcos(a)*SPEED*b.spd;b.vy=dsin(a)*SPEED*b.spd};
const free=e=>!e.dead&&!e.fix&&!(e.immune>0)&&!(e.firm>0)&&!(e.egg>0)&&!e.gh;
const pull=(S,e,b,f)=>{if(e.dead||e.fix)return;const[x,y]=dir(e,b),vx=e.vx,vy=e.vy;S.push(e,x,y,f,b);if(e.vx!==vx||e.vy!==vy){e.vx-=vx*.8;e.vy-=vy*.8}};
G.H8={dir,late,inside,relaunch,free,pull};
/* thứ được giữ khi hóa bóng khác; còn lại lấy như một bóng vừa vào sân */
const KEEP=['id','main','kind','own','team','x','y','vx','vy','done','h0','max0','stud','hrt','wardI','ward','wardT','sd','sdN','cr','hs','clT','iceT','iceN','brn','bleed','burn','crk','hvT','hvU','hvN','pair','flyI','stunCD','frzI','nohl','blind','sv9','rv9','poi9','bn9','sm9','nw9','am9','ax9'];
const mine=(b,q)=>q&&(q===b||q.own===b);
Object.assign(S,{
 /* biến thành bóng h: chỉ số, nội tại và tiến hóa của h, giữ phần trăm máu và trang bị */
 morph(b,h,frac){const f=this.mk({h,ev:b.ev,items:b.items,aim:-1},b.team,0,1,true),q=frac===undefined?b.hp/b.max:frac;this.drop(b);
  for(const k of KEEP)if(k in b)f[k]=b[k];else delete f[k];f.dmg+=f.stud;if(f.I.seed)f.max+=f.sdN*f.I.seed.v;f.hp=clamp(f.max*q,1,f.max);
  for(const k in b)delete b[k];Object.assign(b,f);inside(this,b);const l=len(b.vx,b.vy),v=SPEED*b.spd;b.vx*=v/l;b.vy*=v/l;if(R[h]&&R[h].init)R[h].init(b,b.P,b.ev);this.e('morph',{b:b.id,h,x:b.x,y:b.y})},
 /* dọn mọi thứ bóng cũ để lại trên sân */
 drop(b){if(this.zst&&this.zst.b===b)this.stopEnd();const no=k=>o=>!mine(b,o[k]);
  for(const u of this.balls)if(u.own===b&&!u.dead&&u.kind!=='image'){u.dead=true;this.e('pop5',{b:u.id,x:u.x,y:u.y})}this.born=this.born.filter(u=>u.own!==b||u.kind==='image');
  this.proj=this.proj.filter(no('src'));this.zones=this.zones.filter(z=>!mine(b,z.src)||z.k==='void');this.met=this.met.filter(no('src'));this.fw=this.fw.filter(no('src'));this.flowers=this.flowers.filter(f=>f.src!==b.id);
  if(this.sws)this.sws=this.sws.filter(no('b'));if(this.runs)this.runs=this.runs.filter(no('src'));if(this.lanes)this.lanes=this.lanes.filter(no('src'));if(this.obs)this.obs=this.obs.filter(no('src'));if(this.cage&&mine(b,this.cage.src))this.cage=null;
  for(const e of this.balls){delete e.bleed[b.id];delete e.burn[b.id];if(e.hot&&e.hot.s===b)e.hot=null;if(e.seal&&e.seal.src===b.id)e.seal=null;if(e.charm&&mine(b,e.charm.k))e.charm=null;if(e.slam&&e.slam.s===b)e.slam=null;if(e.lat&&e.lat.e===b)this.unlatch(e,'off')}b.lat=null},
 /* ---- Gọi ---- đường thẳng qua (x,y) hướng (nx,ny), cắt mép sân ở hai đầu */
 chord(x,y,nx,ny){let a=-1e9,b=1e9;for(const[p,n]of[[x,nx],[y,ny]]){if(n*n<1e-9)continue;const u=(this.lo-p)/n,v=(this.hi-p)/n;a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v))}return[x+nx*a,y+ny*a,x+nx*b,y+ny*b]},
 call(b,o){const l=len(o.nx,o.ny);(this.runs||(this.runs=[])).push(Object.assign({src:b,r:26,v:1200,d:1,laps:1,lap:0,a:{}},o,{nx:o.nx/l,ny:o.ny/l,t:o.warn,T:o.warn}));return this.runs[this.runs.length-1]},
 blocks(e,q){if(this.shielded(e,-q.nx,-q.ny))return true;if(e.h==='phong'&&!e.kind)for(const A of e.arm)if(segD(q.x,q.y,A.x0,A.y0,A.x1,A.y1)<q.r+A.w&&R.phong.guard(this,e)===2)return true;return false},
 runStep(){const z=this.zst;for(const q of this.runs){const b=q.src;if(b.dead){q.k0=1;continue}if(z&&b.team!==z.b.team)continue;
   if(q.t>0){if(q.on8&&q.t>q.lk&&!q.on8.dead){const e=q.on8,k=q.lk+.25;q.x=e.x+e.vx*k;q.y=e.y+e.vy*k}q.x=clamp(q.x,this.lo,this.hi);q.y=clamp(q.y,this.lo,this.hi);if((q.t-=DT)>0)continue;if(!q.from){const c=this.chord(q.x,q.y,q.nx,q.ny);q.x=c[0]-q.nx*q.r;q.y=c[1]-q.ny*q.r}q.x0=q.x;q.y0=q.y;q.on=true;this.e('run',{b:b.id,x:q.x,y:q.y,t:q.k});if(q.go)q.go(this,q);continue}
   const ox=q.x,oy=q.y;q.x+=q.nx*q.v*DT;q.y+=q.ny*q.v*DT;
   for(const e of this.balls){if(e.team===b.team||e.dead||e.gh||e.air||q.k0)continue;const hit=segD(e.x,e.y,ox,oy,q.x,q.y)<e.r+q.r;if(!hit)continue;
    if(q.a[e.id]){if(q.drag&&free(e)&&e.main){e.x+=q.nx*q.v*DT;e.y+=q.ny*q.v*DT;inside(this,e)}continue}q.a[e.id]=1;
    if(!q.thr&&this.blocks(e,q)){this.e('block',{b:e.id,x:q.x,y:q.y});q.k0=1;break}
    const v=this.hurt(e,b.dmg*q.d,b,'boom',(q.x+e.x)/2,(q.y+e.y)/2);if(e.dead||!v)continue;
    if(q.fly){if(!this.fly(e,q.nx,q.ny,b,q.fly))this.push(e,q.nx,q.ny,500,b)}else if(q.push)this.push(e,q.nx,q.ny,q.push,b);if(q.st)this.stun(e,q.st);if(q.hit)q.hit(this,e,q)}
   if(q.k0)continue;const m=q.r+4;if(q.nx<0&&q.x<this.lo-m||q.nx>0&&q.x>this.hi+m||q.ny<0&&q.y<this.lo-m||q.ny>0&&q.y>this.hi+m){if(++q.lap<q.laps){q.nx=-q.nx;q.ny=-q.ny;q.a={}}else{q.k0=1;if(q.end)q.end(this,q,clamp(q.x,this.lo+20,this.hi-20),clamp(q.y,this.lo+20,this.hi-20))}}}
  if(this.runs.some(q=>q.k0))this.runs=this.runs.filter(q=>!q.k0)},
 /* ---- dải sàn: đoạn thẳng rộng w, địch đứng trên bị chậm sl hoặc chạy fn ---- */
 lane(b,o){(this.lanes||(this.lanes=[])).push(Object.assign({src:b,w:24,T:o.t,a:{}},o))},
 laneStep(){for(const q of this.lanes){q.t-=DT;this.foes(q.src,e=>{if(e.fix||e.air||segD(e.x,e.y,q.x0,q.y0,q.x1,q.y1)>q.w+e.r*.5)return;if(q.sl)this.slow(e,q.sl,.15);if(q.fn)q.fn(this,e,q)})}this.lanes=this.lanes.filter(q=>q.t>0&&!q.src.dead)},
 /* ---- vật cản tròn: ai chạm cũng nảy ra, tính như chạm tường ---- */
 obsStep(){for(const o of this.obs){o.t-=DT;if(o.mid)o.x=o.y=(this.lo+this.hi)/2;for(const b of this.balls){if(b.dead||b.fix||b.gh||b.lat||b.air||b.soft||b.haul||b.zs||b.nt)continue;const dx=b.x-o.x,dy=b.y-o.y,l=len(dx,dy),m=o.r+b.r;if(l>=m)continue;const x=dx/l,y=dy/l;b.x+=x*(m-l);b.y+=y*(m-l);inside(this,b);
    const v=b.vx*x+b.vy*y;if(b.fly){this.flyHit(b,null);continue}if(v<0){b.vx-=2*v*x;b.vy-=2*v*y;if(o.hit)o.hit(this,b,o);if(b.dead)continue;this.slamWall(b);if(!b.dead)this.onWall(b,x,y,true)}}}
  this.obs=this.obs.filter(o=>o.t>0&&!o.src.dead)},
 /* hất tung: choáng ngắn, vẽ bóng bay lên */
 toss(e,t){if(e.fix||e.stunCD>0)return;this.stun(e,t);if(e.stun>0)e.up8=[this.t,t]},
 /* bọc bong bóng: chỉ trôi, không dùng được gì */
 bubble8(e,t){if(!free(e)||e.box>0||e.cling>0)return;e.sil=Math.max(e.sil,t);e.bub8=this.t+t;this.say(e,'BONG BÓNG!')},
 /* gây Cháy v máu mỗi giây trong t giây; đang cháy mạnh hơn thì chỉ kéo dài */
 ignite(e,b,v,t){if(e.dead||e.immune>0||e.egg>0||e.fix)return;const m=e.brn||(e.brn={n:1,a:0,v:0,t:0});if(m.v*m.n<=v){m.v=v;m.n=1;m.s=b}m.t=Math.max(m.t,t)},
 step8(){if(this.runs)this.runStep();if(this.lanes)this.laneStep();if(this.obs)this.obsStep();for(const b of this.balls)if(!b.dead&&!b.zs&&b.main&&R[b.h]&&R[b.h].post)R[b.h].post(this,b,b.P,b.ev)}
});
{const p0=S.post5;S.post5=function(){p0.call(this);this.step8()}}
/* ================= RANNATA ================= */
const railNear=(b,e,g)=>{for(const q of b.rl8)if(segD(e.x,e.y,q.x0,q.y0,q.x1,q.y1)<g)return q;for(const L of b.tr8)for(const q of L.L)if(segD(e.x,e.y,q.x0,q.y0,q.x1,q.y1)<g)return q;return null};
const eachRail=(b,fn)=>{b.rl8.forEach(fn);for(const L of b.tr8)L.L.forEach(fn)};
const place=u=>{const q=u.L[u.i],l=len(q.x1-q.x0,q.y1-q.y0);u.nx=(q.x1-q.x0)/l*u.d;u.ny=(q.y1-q.y0)/l*u.d;u.x=q.x0+(q.x1-q.x0)/l*u.s;u.y=q.y0+(q.y1-q.y0)/l*u.s;return l};
const trainHit=(S,b,u,e,m,x,y)=>{const P=b.P;u.a[e.id]=S.t+.6;S.hurt(e,b.dmg*m*(b.dr8?P.driveX:1),b,'big',(u.x+e.x)/2,(u.y+e.y)/2);S.e('train',{x:u.x,y:u.y});if(e.dead)return;e.slam={s:b,t:S.t+.7,x:.5};S.push(e,x,y,P.trainKnock,b)};
R.rannata={init(b){b.rl8=[];b.tr8=[];b.lw8=null;b.ln8=0;b.st8=0},
 spd(S,b){if(b.dr8)return 1;const q=railNear(b,b,26);if(!q)return 1;const l=len(q.x1-q.x0,q.y1-q.y0),v=len(b.vx,b.vy),c=((q.x1-q.x0)*b.vx+(q.y1-q.y0)*b.vy)/l/v;return c*c>.9?1+b.P.railSpd:1},
 wall(S,b,P,ev){const q=b.lw8,l=len(b.vx,b.vy),net=ev[2]===1&&late(b,P.netT);if(q&&b.tr8.length<(net?2:1)){const dx=b.x-q.x,dy=b.y-q.y,d=len(dx,dy);if(d>140&&(dx*q.vx+dy*q.vy)/d>.99){b.rl8.push({x0:q.x,y0:q.y,x1:b.x,y1:b.y,t:net?P.railLife2:P.railLife,n:S.t});S.e('rail',{x:b.x,y:b.y,x2:q.x,y2:q.y})}}
  b.lw8={x:b.x,y:b.y,vx:b.vx/l,vy:b.vy/l};const need=ev[1]===1?P.railNeed2:P.railNeed;if(b.rl8.length>=need&&b.tr8.length<(net?2:1)){const L=b.rl8.splice(0,need),two=ev[1]===2&&++b.ln8%(S.bn(b,P.twinN)+1)===0,mk=(i,s,d)=>{const u={L,i,s,d,lap:0,a:{},off:null};place(u);return u},z=L[need-1],T=[mk(0,0,1)];if(two)T.push(mk(need-1,len(z.x1-z.x0,z.y1-z.y0),-1));b.tr8.push({L,T});S.say(b,'TÀU CHẠY!');S.e('horn8',{b:b.id,x:L[0].x0,y:L[0].y0})}},
 post(S,b,P,ev){const A=S.lo+18,Z=S.hi-18;eachRail(b,q=>{q.x0=clamp(q.x0,A,Z);q.x1=clamp(q.x1,A,Z);q.y0=clamp(q.y0,A,Z);q.y1=clamp(q.y1,A,Z)});for(const q of b.rl8)q.t-=DT;b.rl8=b.rl8.filter(q=>q.t>0);
  if(ev[0]===0)S.foes(b,e=>{if(e.fix||(b.zz8||(b.zz8={}))[e.id]>S.t||!railNear(b,e,e.r+6))return;b.zz8[e.id]=S.t+P.zapTick;S.hurt(e,b.dmg*P.zapX,b,'cut');S.e('spark8',{x:e.x,y:e.y})});
  const v=P.trainSpd*(ev[0]===1?P.expSpd:1)*DT,m=ev[0]===1?P.expX:P.trainX;
  for(const L of b.tr8){for(const u of L.T){if(u.off){const o=u.off,e=S.near(b);o.t-=DT;if(o.st===0&&(!e||o.t<=0))o.st=1;const tx=o.st?o.x:e.x,ty=o.st?o.y:e.y,l=len(tx-u.x,ty-u.y),k=Math.min(l,v*1.25);u.nx=(tx-u.x)/l;u.ny=(ty-u.y)/l;u.x+=u.nx*k;u.y+=u.ny*k;if(o.st===0&&l<e.r+34){trainHit(S,b,u,e,P.switchX,u.nx,u.ny);o.st=1}else if(o.st&&l<=k+1){u.off=null;place(u)}continue}
    u.s+=v*u.d;const l=place(u);if(u.d>0?u.s>=l:u.s<=0){const n=u.L[u.i+u.d];if(n){u.i+=u.d;u.s=u.d>0?0:len(n.x1-n.x0,n.y1-n.y0)}else if(++u.lap>=(ev[1]===1?P.laps2:P.trainLaps))u.x9=1;else u.d=-u.d}
    S.foes(b,e=>{if(u.a[e.id]>S.t||e.gh||e.air||len(e.x-u.x,e.y-u.y)>e.r+34)return;const s=(e.x-u.x)*-u.ny+(e.y-u.y)*u.nx>0?1:-1;trainHit(S,b,u,e,m,-u.ny*s,u.nx*s)})}
   L.T=L.T.filter(u=>!u.x9)}
  b.tr8=b.tr8.filter(L=>L.T.length);
  if(ev[2]===2){const u=b.tr8.length&&b.tr8[0].T[0];if(u&&!b.fly&&!b.lat&&!b.haul&&!b.gh&&b.egg<=0){b.dr8=true;b.lw8=null;b.hold=S.t+.03;b.firm=Math.max(b.firm,.05);b.stun=0;b.x=u.x-u.nx*14;b.y=u.y-u.ny*14;b.vx=u.nx*SPEED;b.vy=u.ny*SPEED;inside(S,b)}else if(b.dr8){b.dr8=false;b.hold=0;if(!u)relaunch(S,b)}}},
 foe(S,b,e,P,ev){if(ev[0]===2&&free(e)&&b.st8<=S.t&&railNear(b,e,e.r+4)){b.st8=S.t+2;e.root=Math.max(e.root,P.stationRoot);S.say(e,'GA TÀU!')}},
 by(S,b,e,P,ev){if(ev[1]===0&&b.c.by%S.bn(b,P.switchN)===0)for(const L of b.tr8)for(const u of L.T)if(!u.off){u.off={st:0,t:1.1,x:u.x,y:u.y};S.say(b,'BẺ GHI!')}},
 tick(S,b,P,ev){if(ev[2]===0&&b.C>=P.bulletT*b.cd){b.C=0;const l=len(b.vx,b.vy);S.say(b,'TÀU SIÊU TỐC!');S.e('horn8',{b:b.id,x:b.x,y:b.y});S.call(b,{x:b.x,y:b.y,nx:b.vx/l,ny:b.vy/l,warn:P.bulletWarn,k:'bullet',r:72,v:1700,d:P.bulletX,fly:.1})}}};
/* ================= JULY ================= */
const goat=(S,b,o)=>{const P=b.P,q=S.call(b,Object.assign({k:'goat',r:24,v:P.runSpd,d:P.runX,push:P.runKnock},o));if(b.ev[1]===2)q.end=(S,q,x,y)=>S.lane(b,{x0:clamp(q.x0,S.lo,S.hi),y0:clamp(q.y0,S.lo,S.hi),x1:x,y1:y,w:22,t:P.dustT,sl:P.dustSl,k:'dust'});return q};
const herd=(S,b,n,laps)=>{const e=S.near(b),P=b.P,ev=b.ev,f=ev[0]===1?n:Math.round(P.onFoe*n/P.lines),w=ev[2]===1&&late(b,P.fastT)?P.warn2:P.warn,a0=S.rnd()*TAU;let j=0,q=null;S.say(b,'TÙ VÀ!');S.e('horn8',{b:b.id,x:b.x,y:b.y});
 for(let i=0;i<n;i++){const on=e&&(i*f)%n<f,a=on?a0+TAU*.618*j++:S.rnd()*TAU,x=on?e.x:S.lo+S.rnd()*(S.hi-S.lo),y=on?e.y:S.lo+S.rnd()*(S.hi-S.lo);q=goat(S,b,{x,y,nx:dcos(a),ny:dsin(a),warn:w+i*P.gap,laps});if(ev[0]===1){q.d*=P.focusX;q.on8=e;q.lk=P.focusLk}if(ev[0]===0&&i===0){q.d*=P.leadX/P.runX;q.r=46;q.st=P.leadStun;q.big=1}}
 if(ev[2]===2&&q){q.d=Math.max(q.d,P.rideX);q.r=36;q.go=(S,q)=>{if(b.dead||b.gh||b.lat||b.haul||b.fly||b.air||b.egg>0)return;b.gh=true;b.rd8=q;b.launch=0;S.say(b,'CƯỠI ĐẦU ĐÀN!')}}};
R.july={init(b,P){b.cl8=P.callT-3},
 tick(S,b,P,ev){b.cl8+=DT;if(ev[2]===0&&b.C>=P.migT*b.cd){b.C=0;S.say(b,'ĐẠI DI CƯ!');herd(S,b,P.migLines,2)}else if(b.cl8>=(ev[2]===1&&late(b,P.fastT)?P.callT2:P.callT)){b.cl8=0;herd(S,b,P.lines,1)}},
 mv(S,b){const q=b.rd8;if(!q||q.k0||!S.runs||!S.runs.includes(q)){b.rd8=null;b.gh=false;inside(S,b);relaunch(S,b);b.immune=Math.max(b.immune,.2);return true}b.immune=Math.max(b.immune,.1);b.x=q.x;b.y=q.y;b.vx=q.nx*q.v;b.vy=q.ny*q.v;inside(S,b);return true},
 wall(S,b,P,ev){if(ev[1]===0&&b.c.wall%S.bn(b,P.earlyN)===0){b.cl8+=P.early;S.e('focus',{b:b.id})}if(ev[0]===2){const e=S.near(b);if(e){const[x,y]=dir(b,e);goat(S,b,{x:b.x,y:b.y,nx:x,ny:y,warn:.2,from:1,d:P.echoX})}}},
 by(S,b,e,P,ev){if(ev[1]===1&&b.c.by%S.bn(b,P.guardN)===0){S.say(b,'HỘ VỆ!');const[x,y]=dir(b,e);for(let i=0;i<P.guardK;i++){const c=dcos(TAU*i/P.guardK),s=dsin(TAU*i/P.guardK);goat(S,b,{x:b.x,y:b.y,nx:x*c-y*s,ny:x*s+y*c,warn:.05,from:1,push:P.runKnock*1.4})}}}};
/* ================= KURENA ================= */
/* giáo trồi quanh địch: đứng yên thì dính nhiều ngọn */
const spears=(S,b,e,n,x,w)=>S.fall(b,e,{t:w,T:w,lk:.2,r:95,k:'graves',fn:(S,m)=>{S.e('graves',{x:m.x,y:m.y,r:m.r});S.foes(b,q=>{let k=0;for(let i=0;i<n;i++){const a=TAU*i/n;if(len(q.x-m.x-dcos(a)*62,q.y-m.y-dsin(a)*62)<q.r+14)k++}if(k)S.hurt(q,b.dmg*x*k,b,'boom')})}});
/* giáo khổng lồ trồi lên dưới địch, hất tung */
const lotus=(S,b,w,r,x,up,s)=>{const e=S.near(b);if(!e)return false;S.say(b,s);S.fall(b,e,{t:w,T:w,lk:.3,r,k:'lotus',fn:(S,m)=>{S.e('lotus',{x:m.x,y:m.y,r:m.r});S.area(b,m.x,m.y,m.r-14,q=>{S.hurt(q,b.dmg*x,b,'big');if(!q.dead)S.toss(q,up)})}});return true};
/* rào tròn đi theo chủ, đẩy địch ra ngoài */
const fence=(S,b,k,r,t,x)=>S.zone(b,{k,r,t,T:t,fn:(S,z)=>{z.x=b.x;z.y=b.y;if(b.dead){z.t=0;return}S.foes(b,e=>{const dx=e.x-b.x,dy=e.y-b.y,l=len(dx,dy);if(l>r+e.r||e.gh||e.air)return;if(!(z.a[e.id]>S.t)){z.a[e.id]=S.t+.5;S.hurt(e,b.dmg*x,b,'cut');if(!e.dead)S.push(e,dx/l,dy/l,420,b)}if(free(e)&&!e.zs){const v=e.vx*dx/l+e.vy*dy/l;if(v<0){e.vx-=2*v*dx/l;e.vy-=2*v*dy/l}}})}});
Object.assign(G.H8,{spears,lotus,fence});
R.kurena={init(b){b.ou=0;b.hc8=1;b.hn8=0;b.sn8=0},tnt:b=>b.ev[2]===1?b.P.aloneTaint:1,noseed:b=>b.ev[2]===1,atk:(S,b,a)=>b.ev[2]===1?a*(1+b.P.aloneX):a,
 arms(S,b,P,ev){return[S.blade(b,0,b.ang,P.spLen*(ev[0]===0?P.whipX:1),8)]},
 armHit(S,b,e,A,P,ev){S.hurt(e,b.dmg*(ev[0]===0?P.whipHit:P.spHit),b,'sword',(A.x1+e.x)/2,(A.y1+e.y)/2);if(!e.dead)S.push(e,A.c,A.s,90,b)},
 dmg(S,b,e,d,P){if(b.zp8>S.t){b.zp8=0;return d*P.zipX/P.touch}return d},
 tick(S,b,P,ev){b.ang+=b.wd*TAU/P.spTurn*DT;if(b.hc8>0)b.hc8-=DT;if((b.sn8+=DT)>=P.snackT){b.sn8=0;S.heal(b,P.snack);S.e('snack',{b:b.id})}if(ev[2]===0&&b.C>=P.lotusT*b.cd&&lotus(S,b,P.lotusWarn,P.lotusR,P.lotusX,P.lotusUp,'ĐẠI THƯƠNG HỒNG LIÊN!')){b.C=0;S.taint(b,P.lotusTaint)}},
 wall(S,b,P,ev,nx,ny){const e=S.near(b);if(ev[1]===1&&e&&b.c.wall%S.bn(b,P.fieldN)===0)spears(S,b,e,P.fieldK,P.fieldX,P.fieldWarn);if(b.hc8>0||b.root>0||b.haul)return;b.hc8=P.hookCd*b.cd;const v=SPEED*P.zip,l=e?len(e.x-b.x,e.y-b.y):1e9;
  if(e&&l<P.hookR+e.r){const[x,y]=dir(b,e);S.e('hooked',{b:b.id,x:b.x,y:b.y,x2:e.x,y2:e.y});if(ev[1]===2&&++b.hn8>=P.feastN){b.hn8=0;S.heal(b,P.feast);S.e('snack',{b:b.id})}
   if(ev[0]===1){S.hurt(e,b.dmg*P.pullX,b,'cut');if(!e.dead)pull(S,e,b,P.pull);b.zp8=S.t+1.2;return}
   const thru=ev[0]===2;b.haul={nx:x,ny:y,t:l/v+(thru?1:.2),v,hit:[],m:P.zipX,thru,cb:q=>{if(thru||!q.main)return;b.haul=null;b.pair[q.id]=q.pair[b.id]=S.t+.3;const w=SPEED*b.spd;b.vx=-x*w;b.vy=-y*w;S.onFoe(b,q)}};S.e('dash',{b:b.id})}
  else{const c=S.chord(b.x,b.y,nx,ny);S.e('hooked',{b:b.id,x:b.x,y:b.y,x2:c[2],y2:c[3]});b.haul={nx,ny,t:1.2,v,hit:[],m:P.zipX,thru:true};S.e('dash',{b:b.id})}},
 by(S,b,e,P,ev){if(ev[1]===0&&b.c.by%S.bn(b,P.fenceN)===0){S.say(b,'RÀO XÍCH!');fence(S,b,'fence8',P.fenceR,P.fenceT,P.fenceX)}},
 after(S,b,P,ev){if(ev[2]===2&&!b.used&&!b.wit&&b.hp<b.max*P.lastAt){b.used=true;b.ou=G.WITCH.max;b.lw8=P.lastHp;b.immune=Math.max(b.immune,.3);S.say(b,'HY SINH!')}}};
/* ================= MOCHI ================= */
const candy=(S,b,x,y,nx,ny,o)=>{const P=b.P,ev=b.ev;return S.call(b,Object.assign({k:'candy',x,y,nx,ny,warn:P.warn,r:20,v:P.candySpd,d:P.candyX,push:120,c:S.rnd()*4|0,hit(S,e){if(e.fix)return;e.hvT=Math.max(e.hvT,S.t+P.heavyT);if(ev[1]===1){if(b.gm8){b.gm8=false;if(free(e)){e.root=Math.max(e.root,P.gumRoot);S.say(e,'DÍNH KẸO!')}}else if(++b.cn8>=S.bn(b,P.gumN)){b.cn8=0;b.gm8=true}}if(ev[0]===1)S.bubble8(e,P.bubbleT)},
  end(S,q,X,Y){if(ev[0]===0){S.e('boom',{x:X,y:Y,r:P.popR+20,c:'candy'});S.area(b,X,Y,P.popR,e=>S.hurt(e,b.dmg*P.popX,b,'boom'))}else b.cd8.push({x:X,y:Y,t:P.lieT,c:q.c})}},o))};
const blow=(S,b,n)=>{const e=S.near(b);if(!e)return;const a=S.rnd()*TAU;S.e('kazoo',{b:b.id,x:b.x,y:b.y});for(let i=0;i<n;i++){const c=dcos(a+TAU*.5*i/n),s=dsin(a+TAU*.5*i/n),k=i%2?-1:1;candy(S,b,e.x,e.y,c*k,s*k)}};
R.mochi={init(b,P){b.ou=0;b.cd8=[];b.cn8=0;b.cl8=P.callT-2;b.sh8=0},
 def(S,b,s,a,type){if(b.bb8&&type==='hit'&&s){b.bb8=false;b.sh8=0;S.e('bubpop',{b:b.id,x:b.x,y:b.y});return 0}return a},
 tick(S,b,P,ev){b.cl8+=DT;if(b.cl8>=(ev[2]===1&&late(b,P.fastT)?P.callT2:P.callT)){b.cl8=0;blow(S,b,ev[0]===2?P.lines2:P.lines)}
  for(const q of b.cd8){q.t-=DT;q.x=clamp(q.x,S.lo+18,S.hi-18);q.y=clamp(q.y,S.lo+18,S.hi-18);if(len(q.x-b.x,q.y-b.y)<b.r+20){q.t=0;S.heal(b,ev[1]===2?P.pickHeal2:P.pickHeal);S.pure(b,ev[1]===2?P.pickPure2:P.pickPure);S.e('pick',{b:b.id,x:q.x,y:q.y})}}if(b.cd8.some(q=>q.t<=0))b.cd8=b.cd8.filter(q=>q.t>0);
  if(ev[2]===2&&!b.bb8&&(b.sh8+=DT)>=P.shieldT*b.cd){b.bb8=true;S.e('focus',{b:b.id})}
  if(ev[2]===0&&b.C>=P.cakeT*b.cd){const e=S.near(b);if(e){b.C=0;const a=S.rnd()*TAU;S.taint(b,P.cakeTaint);S.say(b,'ĐẠI TIỆC!');S.e('kazoo',{b:b.id,x:b.x,y:b.y});S.call(b,{k:'cake',x:e.x,y:e.y,nx:dcos(a),ny:dsin(a),warn:P.cakeWarn,r:78,v:P.cakeSpd,d:P.cakeX,drag:true})}}},
 by(S,b,e,P,ev){if(ev[1]!==0||b.c.by%S.bn(b,P.partyN))return;S.say(b,'TIỆC NGỌT!');S.e('kazoo',{b:b.id,x:b.x,y:b.y});const[x,y]=dir(b,e);for(let i=0;i<P.partyK;i++){const c=dcos((i-1)*.7),s=dsin((i-1)*.7);candy(S,b,b.x,b.y,x*c-y*s,x*s+y*c,{warn:.12+i*.06,push:P.partyPush})}}};
})(typeof globalThis!=='undefined'?globalThis:self);
