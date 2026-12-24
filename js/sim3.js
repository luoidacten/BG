/* Luật các tướng đợt 3 (Nội Năng, Combo) và đợt 4. sim.js gọi vào bảng RULE theo tên tướng.
   Vẫn phải tất định: chỉ + - * / sqrt và S.rnd(), không Math.sin/atan2/random. */
(function(G){'use strict';
const S=G.Sim.prototype,DT=G.SIM_DT,GS=G.GS,R=G.RULE,{dsin,dcos,len,clamp,segD}=G.MATH,PI=3.141592653589793,TAU=PI*2,SPEED=G.SPEED;
const dir=(a,b)=>{const l=len(b.x-a.x,b.y-a.y);return[(b.x-a.x)/l,(b.y-a.y)/l]};
const late=(b,t)=>b.T>t*b.cd;
/* ================= hệ dùng chung ================= */
Object.assign(S,{
 tp(b,x,y){this.e('blink',{b:b.id,x:b.x,y:b.y,c:b.H.c1});b.x=clamp(x,this.lo+b.r,this.hi-b.r);b.y=clamp(y,this.lo+b.r,this.hi-b.r);b.tpT=this.t;b.slam=null},
 behind(b,e,gap){const l=len(e.vx,e.vy),o=e.r+b.r+(gap||8);this.tp(b,e.x-e.vx/l*o,e.y-e.vy/l*o)},
 /* xoay mặt về hướng (x,y), tối đa deg độ mỗi giây */
 turn(b,x,y,deg){const l=len(x,y);x/=l;y/=l;const st=deg*PI/180*DT,c=b.fx*x+b.fy*y;if(c>=dcos(st)){b.fx=x;b.fy=y;return}const s=b.fx*y-b.fy*x>=0?1:-1,q=dcos(st),z=dsin(st)*s,n=b.fx*q-b.fy*z;b.fy=b.fx*z+b.fy*q;b.fx=n;const m=len(b.fx,b.fy);b.fx/=m;b.fy/=m},
 /* bóng e có chạm vùng nón trước mặt không */
 cone(b,e,rad,deg,fx,fy){const dx=e.x-b.x,dy=e.y-b.y,l=len(dx,dy);if(l>rad+e.r)return false;const h=deg*PI/360,c=dcos(h),s=dsin(h);if((dx*fx+dy*fy)/l>=c)return true;for(const k of[-1,1]){const x=fx*c-fy*s*k,y=fx*s*k+fy*c;if(segD(e.x,e.y,b.x,b.y,b.x+x*rad,b.y+y*rad)<e.r)return true}return false},
 inCone(b,p,rad,deg){const dx=p.x-b.x,dy=p.y-b.y,l=len(dx,dy);return l<rad+p.r&&(dx*b.fx+dy*b.fy)/l>=dcos(deg*PI/360)},
 foes(b,fn){for(const e of this.balls)if(e.team!==b.team&&!e.dead)fn(e)},
 /* Đánh Văng: bay thẳng tới khi đập vào vật đầu tiên */
 fly(e,x,y,by,pct){if(e.dead||e.flyI>this.t||e.cling>0||e.egg>0||e.immune>0||e.box>0||e.fix||e.firm>0||e.air)return false;if((e.h==='valerius'&&e.ev[0]===0&&this.act(e))){e.vx+=x*300;e.vy+=y*300;return false}if(e.I.anchor){const k=e.I.anchor.push/len(x,y);e.vx+=x*k;e.vy+=y*k;this.say(e,'NEO CHẶT!');return false}
  const l=len(x,y);e.fly={x:x/l,y:y/l,t:1,s:by,pct:pct||.1,o:.12};e.flyI=this.t+2.5;e.launch=0;e.dash=null;e.haul=null;e.charge=0;e.lat=null;e.slam=null;this.e('fly',{b:e.id});return true},
 flyHit(e,o){const f=e.fly;e.fly=null;e.vx=-f.x*SPEED*.7;e.vy=-f.y*SPEED*.7;this.e('slam',{b:e.id,x:e.x+f.x*e.r,y:e.y+f.y*e.r});if(o&&o.team!==f.s.team||o&&o.fix)this.hurt(o,o.max*.05,f.s,'true');this.hurt(e,e.max*f.pct,f.s,'true')},
 /* Bám dính: b dính lên mặt e */
 latch(b,e,t,o){if(e.I.grease){this.say(e,'TRƠN TUỘT!');return false}if(e.dead||e.fix||e.cling>0||e.egg>0||e.immune>0||e.box>0||e.air||e.fly||b.fly||this.shielded(e,(b.x-e.x)/len(b.x-e.x,b.y-e.y),(b.y-e.y)/len(b.x-e.x,b.y-e.y)))return false;const[x,y]=dir(e,b);b.lat=Object.assign({e,x,y,t,T:t,a:0,age:0,lx:e.x,ly:e.y},o);b.launch=0;b.haul=null;this.e('latch',{b:b.id});return true},
 unlatch(b,why){const L=b.lat;b.lat=null;const v=SPEED*b.spd;b.vx=L.x*v;b.vy=L.y*v;b.pair[L.e.id]=L.e.pair[b.id]=this.t+.35;if(why==='wall'){this.hurt(b,b.max*(b.P.wallPct||.08),L.e,'true');this.say(b,'RƠI RA!');this.e('slam',{b:b.id,x:b.x,y:b.y})}if(L.end&&!b.dead)L.end(why)},
 latches(){for(const b of this.balls){const L=b.lat;if(!L||b.dead)continue;const e=L.e;L.t-=DT;L.age+=DT;
   if(b.stun>0||b.sil>0||b.fly||e.dead||e.immune>0||e.cling>0||e.egg>0||e.box>0||e.air||len(e.x-L.lx,e.y-L.ly)>120){this.unlatch(b,'off');continue}
   L.lx=e.x;L.ly=e.y;if(L.k==='fang'){const v=len(e.vx,e.vy),k=b.h==='dracula'?5:3;if(v>40){let x=L.x-e.vx/v*k*DT,y=L.y-e.vy/v*k*DT;const q=L.x*e.vy/v-L.y*e.vx/v;if(q*q<.01&&L.x*e.vx+L.y*e.vy>0){x+=L.y*k*DT;y-=L.x*k*DT}const m=len(x,y);L.x=x/m;L.y=y/m}}const o=e.r+b.r-9;b.x=e.x+L.x*o;b.y=e.y+L.y*o;b.vx=e.vx;b.vy=e.vy;b.fx=-L.x;b.fy=-L.y;const w=Math.max(this.lo-b.x+b.r,b.x+b.r-this.hi,this.lo-b.y+b.r,b.y+b.r-this.hi);
   b.x=clamp(b.x,this.lo+b.r,this.hi-b.r);b.y=clamp(b.y,this.lo+b.r,this.hi-b.r);if(w>b.r*.7&&L.age>.2){this.unlatch(b,'wall');continue}
   L.a+=DT;if(L.a>=L.tick){L.a-=L.tick;L.fn()}if(b.lat&&!b.dead&&L.t<=0)this.unlatch(b,'time')}},
 /* lướt xuyên: bay thẳng một quãng, trúng ai trên đường thì gây sát thương một lần */
 pierce(b,x,y,dist,m,cb,end){const l=len(x,y);b.haul={nx:x/l,ny:y/l,t:dist/1400,hit:[],m,cb,end,thru:true};b.launch=0;this.e('dash',{b:b.id})},
 blind(e,t){e.blind=Math.max(e.blind||0,this.t+t)},
 sleepy(e,t,m){if(e.dead||e.immune>0||e.firm>0||e.egg>0||e.cling>0||e.fly)return;e.stun=Math.max(e.stun,t);e.stunCD=t+1.2;e.slp=m;e.dash=null;e.haul=null;e.charge=0;e.launch=0;this.say(e,'NGỦ…');this.e('sleep',{b:e.id})},
 /* đạn bị phản: đổi phe, bay ngược về kẻ bắn */
 reflect(p,e,m){const o=p.src,q=len(o.x-p.x,o.y-p.y),v=len(p.vx,p.vy);p.team=e.team;p.vx=(o.x-p.x)/q*v;p.vy=(o.y-p.y)/q*v;p.d*=o.dmg/Math.max(1,e.dmg)*(m||1);p.src=e;p.hit=[];p.home=null;p.life=2;p.grow=false;p.ex=false;p.ric=0;p.st=0;p.sl=0;p.far=false;p.on=null;if(p.type==='fire'||p.type==='bubble')p.type='rfire'},
 cutShots(b,fn){let n=0;for(const p of this.proj)if(p.team!==b.team&&p.life>0&&fn(p)){p.life=0;n++;this.e('block',{b:b.id,x:p.x,y:p.y})}this.proj=this.proj.filter(p=>p.life>0);return n},
 zone(b,o){this.zones.push(Object.assign({src:b,a:{},x:b.x,y:b.y,n:0},o))},
 fall(b,e,o){this.met.push(Object.assign({x:e.x,y:e.y,src:b,on:e},o))}
});
/* vùng nón cảnh báo: b.warn được vẽ ra sân */
const face=(S,b,deg)=>S.turn(b,b.vx,b.vy,deg);
const clearAt=(S,b,e,d)=>{let bx=b.x,by=b.y,m=-1;for(let i=0;i<6;i++){const a=S.rnd()*TAU,x=clamp(b.x+dcos(a)*d,S.lo+b.r,S.hi-b.r),y=clamp(b.y+dsin(a)*d,S.lo+b.r,S.hi-b.r),q=len(x-e.x,y-e.y);if(q>m){m=q;bx=x;by=y}}S.tp(b,bx,by)};

/* ================= KIP ================= */
const kipMax=b=>(b.ev[2]===1&&late(b,b.P.ptsT2)?b.P.ptsMax2:b.P.pts)+(b.I.jade?b.I.jade.pt:0),jade=b=>b.I.jade?b.I.jade.x:1,cbX=b=>b.I.scroll?b.I.scroll.x:1,cbT=b=>b.I.scroll?b.I.scroll.t:0;
const kipPay=b=>{if(b.realm>0)return true;if(b.pt<1)return false;b.pt--;return true};
const kipTp=(S,b,x,y)=>{const P=b.P,ox=b.x,oy=b.y;S.tp(b,x,y);b.c.tp=(b.c.tp||0)+1;b.haste=P.slideT;b.hasteM=1+P.slideSpd;b.slide=S.t+P.slideT;
 if(b.ev[1]===1&&b.c.tp%S.bn(b,P.ghostN)===0)S.spawn(b,'ghost',ox,oy,{hp:20,life:P.ghostT,vx:-b.vx,vy:-b.vy});if(b.ev[2]===2)b.immune=Math.max(b.immune,P.safe)};
const kipBack=(S,b,e)=>{S.behind(b,e,30);const[x,y]=dir(b,e),v=SPEED*b.spd*1.4;b.vx=x*v;b.vy=y*v};
R.kip={init(b,P){b.pt=kipMax(b);b.ptF=0;b.slide=0;b.realm=0;b.backT=0},
 tick(S,b,P,ev){const m=kipMax(b);if(b.pt<m){b.ptF+=DT*jade(b)*(b.ev[2]===1&&late(b,P.ptsT2)?P.ptFast:1);if(b.ptF>=P.ptT){b.ptF=0;b.pt++}}else b.ptF=0;
  if(b.rift&&(b.rift.t-=DT)<=0)b.rift=null;if(b.hole>0)b.hole-=DT;
  if(b.hole>0)S.cutShots(b,p=>len(p.x-b.x,p.y-b.y)<P.holeR);
  if(b.kt&&(b.kt.t-=DT)<=0){const e=b.kt.e;b.kt=null;if(!e.dead&&e.egg<=0){kipBack(S,b,e);b.slide=0;S.say(b,'SAU LƯNG!');S.hurt(e,b.dmg*P.knifeX,b,'lunge');b.c.tp++;b.haste=P.slideT;b.hasteM=1+P.slideSpd;if(ev[2]===2)b.immune=Math.max(b.immune,P.safe)}}
  if(b.realm>0){b.realm-=DT;b.rf+=DT;if(b.rf>=P.realmEvery){b.rf=0;const e=S.near(b);if(e){kipTp(S,b,b.x,b.y);kipBack(S,b,e)}}}
  else if(ev[2]===0&&b.C>=P.realmT*b.cd){b.C=0;b.realm=P.realmDur;b.rf=P.realmEvery;S.say(b,'LÃNH ĐỊA!');S.e('song',{b:b.id,n:[1]})}},
 wall(S,b,P,ev,nx,ny){const e=S.near(b);if(!e)return;const l=len(e.x-b.x,e.y-b.y);
  if(ev[0]===1){if(kipPay(b))S.at(b,e,{type:'kknife',r:11,d:.7,on:(S,p,q)=>{if(q&&!q.dead&&!b.dead)b.kt={e:q,t:P.knifeT};return false}},950);return}
  if(l<b.r+e.r+30||!kipPay(b))return;const[x,y]=dir(b,e),d=Math.min(l-b.r-e.r-12,ev[0]===0?P.riftD:P.blink);if(ev[0]===0)b.rift={x:b.x,y:b.y,t:P.riftT};kipTp(S,b,b.x+x*d,b.y+y*d);const v=SPEED*b.spd;b.vx=x*v;b.vy=y*v},
 dmg(S,b,e,d,P,ev){return b.slide>S.t?d*(ev[0]===2?P.slideX2:P.slideX)*(ev[2]===1&&late(b,P.ptsT2)?P.driftX:1):d},
 pure:(S,b)=>b.slide>S.t,
 def:(S,b,s,a,type)=>type==='hit'&&b.slide>S.t?a*b.P.slideDef:a,
 foe(S,b,e,P,ev){b.slide=0;if(ev[1]===2&&b.c.foe%S.bn(b,P.refundN)===0){b.pt=Math.min(kipMax(b),b.pt+1);S.e('focus',{b:b.id})}
  if(b.hole>0){const[x,y]=dir(b,e);S.push(e,x,y,P.holeKnock,b)}},
 by(S,b,e,P,ev){if(b.rift){const r=b.rift;b.rift=null;S.tp(b,r.x,r.y);S.e('boom',{x:r.x,y:r.y,r:110,c:'magic'});S.area(b,r.x,r.y,85,q=>{S.hurt(q,b.dmg*P.riftX,b,'boom');S.stun(q,P.riftStun)});S.say(b,'VẾT NỨT!')}
  if(ev[1]===0&&b.c.by%S.bn(b,P.holeN)===0&&!(b.hole>0)&&kipPay(b)){b.hole=P.holeT;S.say(b,'VÒM XOÁY!');const[x,y]=dir(b,e);S.hurt(e,b.dmg*P.holeX,b,'boom');S.push(e,x,y,P.holeKnock,b)}},
 block(S,b,p){if(b.backT<=S.t&&p.vx*b.vx+p.vy*b.vy>0){b.backT=S.t+b.P.backT;return true}return false}};

/* ================= KAZUKI ================= */
const yn=(b,c)=>{if(b.nn<c)return false;b.nn-=c;return true};
R.kazuki={init(b,P){b.nn=100;b.ang2=b.ang;b.beat='';b.yi=0;b.k=0;b.par=0},
 arms(S,b,P,ev){if(b.chaos)return[];const k=ev[0]===2?P.longX:1;return[S.blade(b,0,b.ang,P.lLen*k,7),S.blade(b,1,b.ang2,P.rLen*k,8)]},
 tick(S,b,P,ev){b.ang+=b.wd*TAU/P.lTurn*DT;b.ang2+=b.wd*TAU/P.rTurn*DT;b.nn=Math.min(100,b.nn+P.ynRegen*jade(b)*DT*(ev[2]===2&&late(b,P.doubleT)?2:1));
  if(dcos(b.ang-b.ang2)>.966&&!b.mg){b.mg=true;S.e('merge',{b:b.id})}
  if(b.par>0)b.par-=DT;const e=S.near(b);if(!e)return;const l=len(e.x-b.x,e.y-b.y);
  if(b.chaos){const q=b.chaos;b.immune=Math.max(b.immune,.1);if((q.t-=DT)<=0){q.t=.09;if(q.n--<=0||q.e.dead)b.chaos=null;else{const a=S.rnd()*TAU,o=q.e.r+b.r+14;S.tp(b,q.e.x+dcos(a)*o,q.e.y+dsin(a)*o);S.hurt(q.e,b.dmg*P.chaosX,b,'cut')}}return}
  if(ev[2]===0&&b.C>=P.parryT*b.cd&&l<b.r+e.r+45&&yn(b,P.parryC)){b.C=0;b.par=P.parryDur;b.immune=Math.max(b.immune,P.parryDur);S.say(b,'THỦ THẾ!')}
  if(ev[2]===1&&b.C>=P.domainT*b.cd&&l<420&&yn(b,P.domainC)){b.C=0;S.say(b,'TRẢM VỰC!');const[x,y]=dir(b,e);S.zone(b,{k:'domain',x:e.x,y:e.y,r:P.domainR,t:P.domainDur,fn:(S,z)=>{S.foes(b,q=>{const dx=z.x-q.x,dy=z.y-q.y,m=len(dx,dy);if(m<z.r+q.r*.5&&!q.fix){if(q.immune<=0){q.vx+=dx/m*700*DT;q.vy+=dy/m*700*DT}if(!(z.a[q.id]>S.t)){z.a[q.id]=S.t+P.domainTick;S.hurt(q,b.dmg*P.domainX,b,'cut')}}})}});S.pierce(b,x,y,l+150,1)}},
 armHit(S,b,e,A,P,ev){let m=A.i?P.rHit:P.lHit;const x=(A.x1+e.x)/2,y=(A.y1+e.y)/2;if(b.mg){b.mg=false;m*=P.mergeX;b.yi=Math.min(10,b.yi+1);S.e('focus',{b:b.id});if(ev[2]===2&&late(b,P.doubleT))S.heal(b,P.ynHeal)}
  const right=A.i&&ev[0]===1&&yn(b,P.rightC);if(right)m*=P.rightX;S.hurt(e,b.dmg*m,b,'sword',x,y);S.push(e,A.c,A.s,right?P.rightPush:80,b);b.beat=(b.bt>S.t?b.beat:'').slice(-1)+(A.i?'P':'T');b.bt=S.t+2+cbT(b);b.k++;
  if(!A.i&&ev[0]===0&&yn(b,P.leftC)){b.fx=A.c;b.fy=A.s;S.e('fan',{b:b.id,x:b.x,y:b.y,fx:A.c,fy:A.s,r:P.coneR,deg:100});S.cutShots(b,p=>S.inCone(b,p,P.coneR,100));S.foes(b,q=>{if(S.cone(b,q,P.coneR,100,A.c,A.s))S.hurt(q,b.dmg*P.leftX,b,'cut')})}
  if(e.dead)return;if(ev[1]===1&&b.yi>=P.chaosNeed){b.yi=0;b.chaos={e,n:P.chaosN,t:0};b.immune=.2;S.say(b,'LOẠN VŨ!');return}
  if(ev[1]===0&&b.k>=S.bn(b,P.formN)&&b.beat.length===2&&yn(b,P.formC)){b.k=0;const[u,v]=dir(b,e),f=b.beat;
   if(f==='TT'){S.say(b,'XOAY!');S.e('boom',{x:b.x,y:b.y,r:P.ttR+40,c:'steel'});S.area(b,b.x,b.y,P.ttR,q=>S.hurt(q,b.dmg*P.ttX*cbX(b),b,'sword'))}
   else if(f==='TP'){S.say(b,'ĐÂM!');S.line(b,u,v,P.tpLen,14,q=>{S.hurt(q,b.dmg*P.tpX*cbX(b),b,'lunge');S.stun(q,P.tpStun)})}
   else if(f==='PT'){S.say(b,'CHỮ X!');S.e('cross',{x:e.x,y:e.y});S.hurt(e,b.dmg*P.ptX*cbX(b),b,'sword');e.nohl=S.t+P.ptNoHeal}
   else{S.say(b,'LƯỚT!');S.pierce(b,u,v,P.ppLen,P.ppX*cbX(b),q=>S.stun(q,P.ppStun))}}},
 wall(S,b,P,ev){if(ev[1]===2&&b.c.wall%S.bn(b,P.calmN)===0){b.nn=Math.min(100,b.nn+P.calm);S.heal(b,P.calmHeal)}},
 by(S,b,e,P){if(b.par>0){b.par=0;b.nn=Math.min(100,b.nn+P.ynParry);b.yi=Math.min(10,b.yi+P.parryIntent);S.say(b,'ĐỠ!');S.e('gat',{x:(b.x+e.x)/2,y:(b.y+e.y)/2});S.stun(e,P.parryStun);S.hurt(e,b.dmg,b,'sword')}},
 atk:(S,b,a)=>a};
S.blade=function(b,i,a,L,w){const c=dcos(a),s=dsin(a),o=b.r+L*GS*(i!==9&&b.I.chainx?b.I.chainx.x:1);return{i,w,c,s,x0:b.x+c*b.r,y0:b.y+s*b.r,x1:b.x+c*o,y1:b.y+s*o}};
S.line=function(b,x,y,L,w,fn){L+=b.r;this.e('thrust',{b:b.id,x:b.x,y:b.y,x2:b.x+x*L,y2:b.y+y*L});this.foes(b,q=>{if(segD(q.x,q.y,b.x,b.y,b.x+x*L,b.y+y*L)<q.r+w)fn(q)})};

/* ================= TSUKIYO ================= */
const nin=(b,c)=>yn(b,c*(b.ev[0]===b.ev[1]&&b.ev[1]===b.ev[2]?1-b.P.path:1));
const dart=(S,b,e,P,ev,o)=>{const[x,y]=dir(b,e),c=dcos(o),s=dsin(o);S.shoot(b,{type:'shuri',vx:(x*c-y*s)*900,vy:(x*s+y*c)*900,r:11,d:P.throwX*(ev[0]===2?P.dartX:1),on:(S,p,q)=>{if(q){b.nn=Math.min(100,b.nn+P.nnHit+(ev[0]===2?P.dartNN:0));if(ev[0]===2)S.slow(q,P.dartSl,1)}return false}})};
R.tsukiyo={init(b,P){b.nn=100;b.sh=P.sN;b.sf=0;b.th=.6;b.tri=0;b.fan=0;b.shade=0},
 arms(S,b,P){const r=[];for(let i=0;i<b.sh;i++)r.push(S.blade(b,i,b.ang+TAU*i/P.sN,P.sLen,8));return r},
 tick(S,b,P,ev){b.ang+=b.wd*TAU/P.sTurn*DT*(b.fan>0?2:1);b.nn=Math.min(100,b.nn+P.nnRegen*jade(b)*DT);if(b.fan>0)b.fan-=DT;if(b.shade>0)b.shade-=DT;if(b.sh<P.sN&&(b.sf+=DT)>=P.throwT){b.sf=0;b.sh++}
  const e=S.near(b);if(!e)return;b.th-=DT;const l=len(e.x-b.x,e.y-b.y);if(b.th<=0&&b.sh>0&&(l>P.far||b.fan>0)){b.th=P.throwT*(b.fan>0?.5:1);b.sh--;const n=b.fan>0?P.fanN:0;for(let i=0;i<=n;i++)dart(S,b,e,P,ev,(i-n/2)*.22)}
  if(ev[2]===0&&b.C>=P.moonT*b.cd&&nin(b,P.moonC)){b.C=0;S.say(b,'HẮC NGUYỆT!');S.fall(b,e,{t:P.moonWarn,T:P.moonWarn,lk:.4,r:P.moonR,k:'moon',fn:(S,m)=>{S.e('boom',{x:m.x,y:m.y,r:m.r*1.3,c:'magic'});S.area(b,m.x,m.y,m.r-25,q=>{S.hurt(q,b.dmg*P.moonX,b,'big');S.stun(q,P.moonStun);S.blind(q,P.moonBlind)})}})}
  if(ev[2]===1&&b.C>=P.shadeT*b.cd&&nin(b,P.shadeC)){b.C=0;b.shade=P.shadeDur;b.haste=P.shadeDur;b.hasteM=P.shadeSpd;S.say(b,'HUYỀN ẢNH!')}
  if(ev[2]===2&&late(b,P.smokeFrom)&&b.C>=P.smokeT*b.cd&&nin(b,P.smokeC)){b.C=0;S.say(b,'YÊN MẠC!');S.zone(b,{k:'smoke',r:P.smokeR,t:P.smokeDur,fn:(S,z)=>{if(!b.dead&&len(b.x-z.x,b.y-z.y)<z.r){b.smk=S.t+.05;b.hp=Math.min(b.max,b.hp+P.smokeHeal*DT)}}})}},
 armHit(S,b,e,A,P,ev){S.hurt(e,b.dmg*P.sHit*(ev[0]===2?P.dartX:1),b,'cut',(A.x1+e.x)/2,(A.y1+e.y)/2);b.nn=Math.min(100,b.nn+P.nnHit+(ev[0]===2?P.dartNN:0));if(ev[0]===2)S.slow(e,P.dartSl,1)},
 dmg(S,b,e,d,P){d*=1+P.near;if(b.shade>0)d*=P.shadeX;if(b.tri===1)d*=P.tripleX;return d},
 foe(S,b,e,P,ev){b.nn=Math.min(100,b.nn+P.nnHit+(b.shade>0?P.shadeNN:0));if(ev[0]===1&&!(b.fan>0)&&nin(b,P.fanC)){b.fan=P.fanT;b.sh=P.sN;b.th=0;S.say(b,'LOẠN VŨ!')}
  if(b.tri>0){if(b.tri===3)S.slow(e,P.tripleSl,1.5);if(b.tri===2){e.ward*=1-P.tripleSh;e.vuln=Math.max(e.vuln,1.5)}if(b.tri===1)S.e('cross',{x:e.x,y:e.y});b.tri--}
  else if(ev[1]===1&&b.c.foe%S.bn(b,P.tripleN)===0&&nin(b,P.tripleC)){b.tri=3;S.say(b,'TAM TRỌNG!')}},
 wall(S,b,P,ev){if(ev[0]!==0)return;const e=S.near(b);if(e&&nin(b,P.fireC))S.at(b,e,{type:'tfire',r:18,d:P.fireX,on:(S,p)=>{S.e('boom',{x:p.x,y:p.y,r:P.fireR,c:'fire'});S.area(b,p.x,p.y,P.fireR-25,q=>{S.hurt(q,b.dmg*p.d,b,'proj');q.hot={s:b,t:P.fireT,a:0}});return true}},620)},
 by(S,b,e,P,ev){const[x,y]=dir(e,b);
  if(ev[1]===0&&b.c.by%S.bn(b,P.trapN)===0&&nin(b,P.trapC)){const ox=b.x,oy=b.y;S.tp(b,b.x+x*P.trapBack,b.y+y*P.trapBack);S.say(b,'MỘC ĐỘN!');S.zone(b,{k:'trap',x:ox,y:oy,r:60,t:P.trapT,fn:(S,z)=>S.foes(b,q=>{if(z.t>0&&z.t<P.trapT-.25&&!q.fix&&q.immune<=0&&!(q.firm>0)&&len(q.x-z.x,q.y-z.y)<z.r+q.r*.5){z.t=0;q.root=P.trapRoot;S.e('boom',{x:z.x,y:z.y,r:90,c:'leaf'});S.say(q,'BỊ TRÓI!');S.hurt(q,b.dmg*P.trapX,b,'boom')}})})}
  if(ev[1]===2&&b.c.by%S.bn(b,P.subN)===0&&nin(b,P.subC)){const ox=b.x,oy=b.y;clearAt(S,b,e,P.subTp);S.say(b,'THẾ THÂN!');S.e('boom',{x:ox,y:oy,r:130,c:'smoke'});S.area(b,ox,oy,100,q=>{S.hurt(q,b.dmg*P.subX,b,'boom');S.blind(q,P.subBlind)});for(const p of S.proj)if(p.home===b)p.home=null}},
 block:(S,b)=>b.smk>S.t};

/* ================= RYOMA ================= */
const link=(b,S)=>b.ch&&S.t-b.chT<(b.ev[0]===1?b.P.chainT2:b.P.chainT)+cbT(b)?b.ch:'';
const ryHit=(S,b,P,ev,name)=>{b.ch='';b.ki=Math.min(P.kiMax,b.ki+1);b.cb=S.t-b.cbT<P.longT?b.cb+1:1;b.cbT=S.t;S.say(b,name);if(ev[2]===1&&late(b,P.heartT))S.heal(b,P.heartHeal);if(ev[2]===2&&late(b,P.endlessT))b.em+=P.endless;
 if(ev[1]===0&&b.ki>=S.bn(b,P.kiMax)){b.ki=0;const e=S.near(b);if(e)S.at(b,e,{type:'kibeam',r:30,d:P.beam,pierce:true,eat:true,life:1.4},1300)}};
const ryX=(S,b,P,ev)=>(ev[1]===1&&S.t-b.cbT<P.longT&&(b.cb+1)%S.bn(b,P.longN)===0?P.longX:1)*(ev[0]===1?P.fastX:1)*cbX(b);
R.ryoma={init(b){b.ch='';b.chT=0;b.ki=0;b.cb=0;b.cbT=-9;b.em=1;b.bh=-9},
 atk:(S,b,a)=>a*b.em,
 wall(S,b,P,ev){const e=S.near(b),k=link(b,S),x=ryX(S,b,P,ev);if(!e)return;
  if(k==='W'){ryHit(S,b,P,ev,'THUẤN BỘ!');const go=n=>{const q=S.near(b);if(!q||b.dead)return;const[u,v]=dir(b,q);S.pierce(b,u,v,P.wwT*1400,P.wwX*x,null,n>1?()=>go(n-1):null)};go(ev[0]===2?2:1)}
  else if(k==='H'){ryHit(S,b,P,ev,'HƯ ẢNH!');S.at(b,e,{type:'rghost',r:b.r*.9,d:P.hwX*x,home:e,life:1.6},880)}
  else{b.ch='W';b.chT=S.t}},
 dmg(S,b,e,d,P,ev){const k=link(b,S),x=ryX(S,b,P,ev);b.mv=ev[1]===2&&S.t-b.bh<P.ghT?'G':k;return b.mv==='G'?d*P.ghX*x:k==='W'?d*P.whX*x:k==='H'?d*P.hhX*x:d},
 foe(S,b,e,P,ev){const k=b.mv;b.mv='';if(!k){b.ch='H';b.chT=S.t;return}const[x,y]=dir(b,e);S.e('cross',{x:e.x,y:e.y});
  if(k==='G'){ryHit(S,b,P,ev,'PHẢN ĐÒN!');S.stun(e,P.ghStun);b.bh=-9;b.skip=S.t}else if(k==='W'){ryHit(S,b,P,ev,'ĐỘT THÍCH!');S.push(e,x,y,P.whPush,b)}else{ryHit(S,b,P,ev,'SONG TRẢM!');S.stun(e,P.hhStun)}
  if(ev[0]===0){S.e('boom',{x:b.x,y:b.y,r:P.wideR+30,c:'steel'});S.area(b,b.x,b.y,P.wideR,q=>S.hurt(q,b.dmg*P.wideX,b,'cut'))}},
 by(S,b){if(b.skip!==S.t)b.bh=S.t},
 tick(S,b,P,ev){if(b.vd){const v=b.vd;b.immune=Math.max(b.immune,.1);if((v.t-=DT)<=0){const e=v.e;if(e.dead){b.vd=null;return}v.t=P.voidSafe/(P.voidN+1);const a=v.a+=2.5,o=e.r+b.r+16;S.tp(b,e.x+dcos(a)*o,e.y+dsin(a)*o);S.e('cross',{x:e.x,y:e.y});if(v.n-->0)S.hurt(e,b.dmg*P.voidX,b,'cut');else{b.vd=null;S.hurt(e,b.dmg*P.voidEnd+(e.max-e.hp)*P.voidMiss,b,'big')}}return}
  if(ev[2]===0&&b.C>=P.voidT*b.cd){const e=S.near(b);if(e&&e.egg<=0){b.C=0;b.vd={e,n:P.voidN,t:0,a:S.rnd()*TAU};S.say(b,'VÔ ẢNH TRẢM!')}}},
 hide:b=>!!b.vd};

/* ================= MIRAGE ================= */
const root=b=>b.own||b;
const mirrors=(S,b)=>S.balls.filter(u=>u.kind==='mirror'&&u.own===b&&!u.dead);
const place=(S,b,x,y)=>{const P=b.P,mx=b.ev[1]===1?P.illMax2:P.illMax,L=mirrors(S,b),st=S.balls.filter(u=>u.org9===b&&u.kind==='mirror'&&!u.dead).length;if(L.length+st>=mx){if(!L.length)return;let o=L[0];for(const u of L)if(u.life<o.life)o=u;o.dead=true;S.unitDie(o)}S.spawn(b,'mirror',x,y,{hp:P.illHp,life:b.ev[1]===1?P.illT2:P.illT,fix:true})};
const step=(S,b,i,e)=>{const P=b.P,any=b.ev[2]===2&&late(b,P.fastT),lim=(any?P.chainT2:P.chainT)+cbT(b);if(b.sq&&S.t-b.sqT>lim)b.sq=0;if(!b.sq&&(i===0||any)){b.sqT=S.t}
 if(any?!(b.sq>>i&1):b.sq===(1<<i)-1){b.sq|=1<<i;S.e('note',{b:b.id,n:[1,2,0][i]});if(b.sq===7){b.sq=0;S.say(b,'HỘP TỬ THẦN!');const R=P.boxR*(b.ev[1]===0?P.boxR2:1);if(e)S.fall(b,e,{t:P.boxWarn,T:P.boxWarn,lk:.25,r:R,k:'box',fn:(S,m)=>{S.e('boom',{x:m.x,y:m.y,r:R*1.2,c:'magic'});S.area(b,m.x,m.y,R-25,q=>{S.hurt(q,b.dmg*P.boxX*cbX(b)*(b.ev[1]===0?P.boxX2:1)*(q.mk>S.t?P.markX:1),b,'big');S.stun(q,P.boxStun)})}})}return true}return false};
const pin=(S,b,e)=>{e.mk=S.t+b.P.markT;return step(S,b,1,e)};
R.mirage=R.mclone={init(b){b.sq=0;b.sqT=0;b.rf=0;b.kf=2;b.pinT=-9},
 arms(S,b,P){return[S.blade(b,0,b.ang,P.mirLen,11),S.blade(b,1,b.ang+PI,P.mirLen,11)]},
 tick(S,b,P,ev){b.ang+=b.wd*TAU/P.mirTurn*DT;if(b.thru>0)b.thru-=DT;const e=S.near(b);
  if(ev[0]===1&&(b.kf-=DT)<=0&&e){b.kf=P.knifeT;S.at(b,e,{type:'knife',r:10,d:P.knifeX,on:(S,p,q)=>{if(q&&!b.dead){pin(S,b,q);b.pinT=S.t;b.pinE=q}return false}},900)}
  if(ev[2]===0&&!b.kind&&b.C>=P.cloneT*b.cd){b.C=0;S.say(b,'PHÂN THÂN!');S.spawn(b,'mclone',b.x+60,b.y,{hp:Math.max(12,b.hp*P.clonePct),dmg:b.dmg*P.clonePct,life:P.cloneDur,ev:[ev[0],ev[1],-1],vx:-b.vx,vy:-b.vy})}},
 armHit(S,b,e,A,P,ev){S.hurt(e,b.dmg*P.mirHit*(ev[1]===2?2:1),b,'cut',(A.x1+e.x)/2,(A.y1+e.y)/2)},
 guard(S,b,p){b.rf++;S.reflect(p,b,b.ev[1]===2&&b.rf%S.bn(b,(b.P.reflN+1))===0?b.P.reflX:1);return 1},
 wall(S,b,P,ev,nx,ny){place(S,b,b.x,b.y);step(S,b,0);if(ev[0]===0){const e=S.near(b);if(e){b.thru=P.phaseT;b.ph=[];S.launch(b,e.x-b.x,e.y-b.y,P.phaseSpd,P.phaseT)}}},
 through(S,b,e,P){if(!b.ph.includes(e.id)){b.ph.push(e.id);b.last=S.t;S.hurt(e,b.dmg*P.phaseX,b,'lunge');pin(S,b,e);b.pinT=S.t}},
 foe(S,b,e){if(pin(S,b,e))b.pinT=S.t},
 by(S,b,e,P,ev){const ready=b.sq===3||(ev[2]===2&&late(b,P.fastT));if(b.pinT===S.t||!ready)return;
  if(ev[0]===1&&b.pinE===e&&S.t-b.pinT<P.markT){S.e('blink',{b:b.id,x:b.x,y:b.y});S.swap(b,e);S.stun(e,P.swapStun)}
  else{let u=null,m=-1;for(const q of mirrors(S,b)){const w=len(q.x-e.x,q.y-e.y);if(w>m){m=w;u=q}}if(u){S.e('blink',{b:b.id,x:b.x,y:b.y});S.swap(b,u);b.immune=Math.max(b.immune,.3)}}step(S,b,2,e)},
 unit(S,b,u){if(u.kind==='mirror'&&b.ev[0]===2){S.e('boom',{x:u.x,y:u.y,r:b.P.shatterR,c:'magic'});S.area(b,u.x,u.y,b.P.shatterR-20,q=>S.hurt(q,b.dmg*b.P.shatter,b,'boom'))}},
 after(S,b,P,ev){if(ev[2]===1&&!b.used&&!b.kind&&b.hp>0&&b.hp<b.max*P.escAt){b.used=true;S.say(b,'THOÁT HIỂM!');b.immune=P.escSafe;const x=b.x,y=b.y,e=S.near(b)||b;clearAt(S,b,e,P.escTp);for(let i=0;i<P.escN;i++){const a=TAU*i/P.escN;S.spawn(b,'mirror',x+dcos(a)*90,y+dsin(a)*90,{hp:P.illHp,life:P.illT,fix:true})}}}};

/* ================= THANH PHONG ================= */
const form=b=>b.wind<=b.P.calmAt?0:b.wind>=b.P.revAt?2:1,FN=['THUẬN!','BÃO HÒA!','NGHỊCH!'];
const gust=(S,b,x,y,o)=>{const l=len(x,y);return S.shoot(b,Object.assign({type:'gust',vx:x/l*620,vy:y/l*620,r:17,life:1.6,d:b.P.calmGust},o))};
const vortex=(S,b,x,y,r,t)=>S.zone(b,{k:'vortex',x,y,r,t,fn:(S,z)=>S.foes(b,q=>{const dx=z.x-q.x,dy=z.y-q.y,m=len(dx,dy);if(q.fix||m>z.r+q.r*.5)return;if(q.immune<=0&&!(q.firm>0)){q.vx+=dx/m*2300*DT;q.vy+=dy/m*2300*DT;q.vx*=.97;q.vy*=.97}if(!(z.a[q.id]>S.t)){z.a[q.id]=S.t+.25;S.hurt(q,b.dmg*b.P.vortexTick,b,'dot')}})});
const wind=(S,b,v)=>{const P=b.P,ev=b.ev;if(ev[2]===1)return;const o=form(b);b.wind=clamp(b.wind+v,0,100);let n=form(b);if(n===o)return;b.fc++;const e=S.near(b);
 if(ev[1]===1&&b.fc%S.bn(b,P.flipN)===0){b.wind=100-b.wind;n=form(b);S.heal(b,P.flipHeal)}
 S.say(b,FN[n]);if(n===0)vortex(S,b,b.x,b.y,P.vortexR,P.vortexT);
 else if(n===1){b.slowT=0;b.root=0;S.e('boom',{x:b.x,y:b.y,r:150,c:'wind'});S.area(b,b.x,b.y,120,q=>{const[x,y]=dir(b,q);S.hurt(q,b.dmg*P.burstX*cbX(b),b,'boom');S.push(q,x,y,P.burstPush,b)})}
 else if(e&&e.egg<=0&&e.cling<=0){S.behind(b,e,10);S.hurt(e,b.dmg*P.backX*cbX(b),b,'lunge')}};
const mist=(S,b,e)=>{const P=b.P;if(form(b)!==1||e.kind||e.slT>S.t)return;e.mi=e.miT>S.t?e.mi+1:1;e.miT=S.t+P.mistT+cbT(b);if(e.mi>=P.mistN){e.mi=0;e.slT=S.t+P.sleepCd;S.sleepy(e,P.sleep,P.wake)}};
R.phong={init(b){b.wind=b.ev[2]===1?100:50;b.fc=0;b.wg=0;b.st5=0;b.rd=1.5},
 arms(S,b,P,ev){const f=P.fan[form(b)];return[S.blade(b,0,b.ang,f[0]*(ev[0]===2?P.fanLen:1),form(b)===0?20:12)]},
 tick(S,b,P,ev){const f=form(b),e=S.near(b);b.ang+=b.wd*TAU/P.fan[f][1]*DT;b.st5+=DT;if(!e)return;const l=len(e.x-b.x,e.y-b.y),[x,y]=dir(b,e);
  if(f===2&&(b.rd-=DT)<=0&&l<520){b.rd=ev[2]===1?P.lockRaid:P.raidT;S.say(b,'ĐỘT KÍCH!');S.pierce(b,x,y,l+90,P.raidX)}
  if(ev[2]===0&&b.C>=P.lullT*b.cd){b.C=0;S.say(b,'RU NGỦ!');S.zone(b,{k:'lull',x:e.x,y:e.y,r:P.lullR,t:P.lullDur,fn:(S,z)=>S.foes(b,q=>{if(q.fix||len(q.x-z.x,q.y-z.y)>z.r+q.r*.3)return;S.slow(q,P.lullSl,.2);z.a[q.id]=(z.a[q.id]||0)+DT;if(z.a[q.id]>=P.lullIn){z.a[q.id]=-9;S.sleepy(q,P.lullSleep,P.lullWake)}})})}},
 spd:(S,b)=>form(b)===0?1+b.P.calmSpd:1,
 atk:(S,b,a)=>a*(b.ev[2]===1?1+b.P.lockX:form(b)===2?1+b.P.revX:1),
 def(S,b,s,a,type){const P=b.P;if(b.ev[2]===2&&form(b)===1&&late(b,P.eyeT))a*=1-P.eyeRed;if((type==='hit'||type==='sword'||type==='lunge')&&b.wg<=S.t&&(form(b)===0||b.ev[1]===2)&&this.on(S,b)){b.wg=S.t+(b.ev[1]===2?P.guardT2:P.guardT);S.e('ward',{b:b.id});S.say(b,'PHONG HỘ!');return 0}return a},
 on:(S,b)=>S.act(b),
 still:(S,b)=>b.ev[2]===2&&form(b)===1&&late(b,b.P.eyeT),
 armHit(S,b,e,A,P){const f=form(b);S.hurt(e,b.dmg*P.fan[f][2]*(b.ev[0]===2?P.fanX:1),b,'cut',(A.x1+e.x)/2,(A.y1+e.y)/2);S.push(e,A.c,A.s,90,b);if(!e.dead)mist(S,b,e)},
 guard(S,b,p){return form(b)===0||b.ev[0]===2?2:0},
 wall(S,b,P,ev,nx,ny){const e=S.near(b);if(e){const[x,y]=dir(b,e),f=form(b);if(f===0)gust(S,b,x,y,{sl:P.calmSl});
   if(ev[0]===0){gust(S,b,x,y,{r:f===0?26:20,d:P.gustX,on:f===0?(S,p)=>{vortex(S,b,p.x,p.y,80,.9);return false}:null});if(f===2)S.pierce(b,x,y,260,1)}}wind(S,b,-P.windW)},
 foe(S,b,e,P,ev){const f=form(b),[x,y]=dir(b,e);mist(S,b,e);
  if(f===1&&b.st5>=P.stormT){b.st5=0;for(let i=-1;i<2;i++){const c=dcos(i*.4),s=dsin(i*.4);gust(S,b,x*c-y*s,x*s+y*c,{st:P.stormStun,push:400})}}
  if(ev[0]===1){S.e('boom',{x:b.x,y:b.y,r:150,c:'wind'});S.area(b,b.x,b.y,130,q=>{S.hurt(q,b.dmg*P.ringX,b,'boom');S.push(q,x,y,P.ringPush,b);if(f===1)q.slam={s:b,t:S.t+.6,st:P.wallStun,x:.3}})}
  wind(S,b,P.windH)},
 by(S,b,e,P,ev){if(ev[1]!==0||b.c.by%S.bn(b,P.mazeN))return;const f=form(b),[x,y]=dir(b,e);
  if(f===0){S.say(b,'MÊ TUNG!');S.push(e,-x,-y,350,b);S.blind(e,P.mazeBlind);e.sil=Math.max(e.sil,P.mazeBlind);S.hurt(e,b.dmg*.6,b,'boom')}
  else if(f===1){S.say(b,'TÀNG HÌNH!');b.immune=Math.max(b.immune,.8);b.fade=S.t+1;S.pierce(b,-x,-y,P.mazeDash,1,null,()=>{const q=S.near(b);if(q){const[u,v]=dir(b,q);gust(S,b,u,v,{r:24,d:P.gustX,st:P.stormStun,push:400})}})}
  else S.pierce(b,x,y,P.mazeDash,.6,q=>{S.e('bolt',{x:q.x,y:q.y});S.hurt(q,b.dmg*P.mazeBolt,b,'big')})},
 hide:(b,t)=>b.fade>t};

/* ================= HARIKA ================= */
const slash=(S,b,m,o)=>{const P=b.P,ev=b.ev,rad=P.R*(ev[0]===0?P.heavyR:1),deg=ev[0]===1?P.wideDeg:P.deg,fx=o&&o.fx!==undefined?o.fx:b.fx,fy=o&&o.fy!==undefined?o.fy:b.fy;let hit=0;S.e('fan',{b:b.id,x:b.x,y:b.y,fx,fy,r:rad,deg,big:1});
 S.foes(b,q=>{if(!S.cone(b,q,rad,deg,fx,fy))return;hit++;S.hurt(q,b.dmg*m,b,'big');if(!q.dead&&!(o&&o.soft))S.fly(q,fx,fy,b,b.hard?P.hardPct:P.flyPct)});
 if(!(o&&o.free)){if(hit){b.miss=0;b.hard=false;if(ev[2]===2)S.heal(b,b.max*P.mendPct)}else if(ev[1]===1){b.miss++;if(b.miss>=S.bn(b,P.missN)){b.miss=0;b.hard=true;S.e('focus',{b:b.id})}}}return hit};
R.harika={init(b){b.fx=b.team?-1:1;b.fy=0;b.cy=0;b.miss=0;b.hard=false},
 tick(S,b,P,ev){const e=S.near(b);if(!e)return;const w=b.warn;
  if(b.tw&&(b.tw.t-=DT)<=0){b.tw=null;const[x,y]=dir(b,e);b.fx=x;b.fy=y;slash(S,b,(ev[0]===0?P.heavyX:P.slashX)*P.twinX,{free:1})}
  if(!w||w.t>P.lock)S.turn(b,e.x-b.x,e.y-b.y,P.turn);
  if(w){w.t-=DT;w.fx=b.fx;w.fy=b.fy;if(w.t<=0){b.warn=null;b.cy=0;
    if(w.line){S.e('line',{b:b.id,x:b.x,y:b.y,fx:b.fx,fy:b.fy,w:P.fateW});S.foes(b,q=>{if(segD(q.x,q.y,b.x,b.y,b.x+b.fx*1500,b.y+b.fy*1500)<P.fateW/2+q.r*.7){S.hurt(q,b.dmg*P.fateX,b,'big');if(!q.dead)S.fly(q,b.fx,b.fy,b,P.flyPct)}})}
    else{slash(S,b,ev[0]===0?P.heavyX:P.slashX);if(ev[2]===0&&late(b,P.twinT))b.tw={t:P.twinGap}}}return}
  if((b.cy+=DT)>=P.rest){if(ev[2]===1&&b.C>=P.fateT*b.cd){b.C=0;b.warn={t:P.fateWarn,T:P.fateWarn,line:P.fateW,fx:b.fx,fy:b.fy};S.say(b,'ĐỊNH MỆNH!')}
   else{const t=b.fo?P.focusWarn:b.hard?P.warn/2:P.warn;b.fo=false;b.warn={t,T:t,R:P.R*(ev[0]===0?P.heavyR:1),deg:ev[0]===1?P.wideDeg:P.deg,fx:b.fx,fy:b.fy}}S.e('charge',{b:b.id})}},
 spd:(S,b)=>b.warn?1-b.P.warnSlow:1,
 dmg(S,b,e,d,P,ev){const[x,y]=dir(b,e);b.pr=ev[0]===2&&x*b.fx+y*b.fy>.5;return b.pr?d/P.touch*P.probeX:d},
 foe(S,b,e,P){if(b.pr)S.slow(e,P.probeSl,1)},
 wall(S,b,P,ev){if(ev[1]===0&&b.c.wall%S.bn(b,P.focusN)===0)b.fo=true},
 by(S,b,e,P,ev){if(ev[1]===2&&b.c.by%S.bn(b,P.counterN)===0){const[x,y]=dir(b,e);b.fx=x;b.fy=y;b.warn=null;b.cy=0;S.say(b,'KIẾM PHẢN!');slash(S,b,P.counterX,{soft:1,free:1})}}};

/* ================= HAKARI ================= */
R.hakari={init(b){b.fx=b.team?-1:1;b.fy=0;b.cf=0;b.cn=0;b.sn=0;b.lastC=-9;b.stm=0;b.prr=0},
 rad:b=>b.P.R*(b.ev[0]===0?b.P.longX:1),
 tick(S,b,P,ev){const e=S.near(b);if(!e)return;S.turn(b,e.x-b.x,e.y-b.y,P.turn);const rad=this.rad(b);if(b.stm>0)b.stm-=DT;if(b.prr>0){b.prr-=DT;S.cutShots(b,p=>len(p.x-b.x,p.y-b.y)<rad)}
  if(S.t-b.lastC>P.rampReset)b.cn=0;b.rp=ev[2]===0&&late(b,P.maxT)?P.rampMax:Math.min(P.rampMax,1+P.ramp*Math.floor(b.cn/P.rampN));
  b.cf-=DT;if(b.cf<=0){let n=0;S.foes(b,q=>{let m=0;if(b.stm>0){if(len(q.x-b.x,q.y-b.y)<rad+q.r)m=1.2}else if(S.cone(b,q,rad,P.deg,b.fx,b.fy))m=1;else if(ev[0]===1&&S.cone(b,q,rad,P.deg,-b.fx,-b.fy))m=P.backX;if(!m)return;n++;if(ev[0]===1&&(b.cn+1)%P.dualN===0){m*=P.dualX;S.e('cross',{x:q.x,y:q.y})}
     if(!S.hurt(q,b.dmg*P.cut*m,b,'cut'))return;if(ev[0]===2&&!q.dead){const w=q.bleed[b.id]||(q.bleed[b.id]={n:0,t:0,a:0});w.n=Math.min(P.max,w.n+1);w.t=P.bleedT}if(ev[2]===2&&late(b,P.healT))S.heal(b,P.heal)});
    if(n){b.cf=P.tick/b.rp;b.cn++;b.sn++;b.lastC=S.t;S.e('fan',{b:b.id,x:b.x,y:b.y,fx:b.fx,fy:b.fy,r:rad,deg:b.stm>0?360:P.deg,cut:b.cn%2});if(ev[1]===0&&b.sn>=S.bn(b,P.stormN)&&b.stm<=0){b.sn=0;b.stm=P.stormT;S.say(b,'BÃO KIẾM!')}}}
  if(ev[2]===1&&b.C>=P.ghostT*b.cd){b.C=0;S.say(b,'TRẢM ẢNH!');for(let i=0;i<P.ghostN;i++){const a=TAU*i/P.ghostN+S.rnd(),x=clamp(e.x+dcos(a)*230,S.lo+20,S.hi-20),y=clamp(e.y+dsin(a)*230,S.lo+20,S.hi-20),l=len(e.x-x,e.y-y);S.shoot(b,{type:'hghost',x,y,vx:(e.x-x)/l*900,vy:(e.y-y)/l*900,r:34,d:P.ghostX,pierce:true,life:.55})}}},
 def:(S,b,s,a)=>b.prr>0?a*.75:a,
 wall(S,b,P,ev){if(ev[1]===1&&b.c.wall%S.bn(b,P.rushN)===0){const e=S.near(b);if(e)S.launch(b,e.x-b.x,e.y-b.y,P.rushSpd,P.rushT)}},
 by(S,b,e,P,ev){if(ev[1]===2&&b.c.by%S.bn(b,P.parryN)===0){b.prr=P.parryT;S.say(b,'GẠT ĐẠN!')}}};

/* ================= BATTER ================= */
const swing=(S,b,P,ev)=>{const s=b.stn,c=s.e;b.stn=null;b.warn=null;b.scd=S.t+P.stanceCd;const mx=ev[1]===0?P.loadMax:P.stackMax,k=1+Math.min(mx,s.n*(ev[1]===0?P.loadX:P.stackX)),m=(ev[0]===2?P.ironX:ev[0]===0?P.eyeX:P.swingX)*k;let hit=0;S.e('fan',{b:b.id,x:b.x,y:b.y,fx:b.fx,fy:b.fy,r:P.R,deg:P.deg,big:1,bat:1});
 S.foes(b,q=>{if(!S.cone(b,q,P.R,P.deg,b.fx,b.fy))return;hit++;let x=b.fx,y=b.fy;if(ev[0]===0){const L=[[q.x-S.lo,-1,0],[S.hi-q.x,1,0],[q.y-S.lo,0,-1],[S.hi-q.y,0,1]];let w=L[0];for(const o of L)if(o[0]<w[0])w=o;x=w[1];y=w[2]}
  S.hurt(q,b.dmg*m,b,'big');if(!q.dead)S.fly(q,x,y,b,b.homer?P.homerPct:P.flyPct)});
 if(hit){S.say(b,b.homer?'HOME RUN!':'VUNG!');b.homer=false;if(ev[1]===2){b.haste=P.runT;b.hasteM=P.runSpd;S.heal(b,P.runHeal)}}else S.say(b,'HỤT!')};
R.batter={init(b){b.fx=b.team?-1:1;b.fy=0;b.scd=0},
 tick(S,b,P,ev){const e=S.near(b);if(!e)return;
  if(ev[2]===0&&!b.homer&&b.C>=P.homerT*b.cd){b.C=0;b.homer=true;S.e('focus',{b:b.id})}
  if(ev[2]===2){if(b.C>=P.pitchT*b.cd){b.C=0;S.say(b,'NÉM BÓNG!');S.at(b,e,{type:'baseball',r:13,d:P.pitchX,st:P.pitchStun,ric:3,life:4,bt:S.t+.5},700)}
   for(const p of S.proj)if(p.type==='baseball'&&p.src===b&&p.bt<S.t&&len(p.x-b.x,p.y-b.y)<130){const[x,y]=dir(p,e);p.vx=x*1250;p.vy=y*1250;p.hit=[];p.d=P.rebatX;p.bt=S.t+9;p.life=1.5;p.ric=0;S.say(b,'ĐÁNH LẠI!');S.e('fan',{b:b.id,x:b.x,y:b.y,fx:x,fy:y,r:110,deg:110,bat:1})}}
  const s=b.stn;if(!s){face(S,b,540);return}
  s.t-=DT;if(s.t>P.lock&&!s.go)S.turn(b,s.e.dead?e.x-b.x:s.e.x-b.x,s.e.dead?e.y-b.y:s.e.y-b.y,P.turn);b.warn={t:s.t,T:s.T,R:P.R,deg:P.deg,fx:b.fx,fy:b.fy};
  if(ev[0]===1)for(const p of S.proj)if(p.team!==b.team&&S.inCone(b,p,P.R*.75,P.deg)){S.reflect(p,b,P.reflX);S.e('gat',{x:p.x,y:p.y})}
  if(ev[0]===0&&!s.go&&s.T-s.t>.35){let n=0;S.foes(b,q=>{if(!q.fix&&S.cone(b,q,P.R*.9,P.deg*.8,b.fx,b.fy))n++});if(n){s.go=true;s.t=Math.min(s.t,P.eyeDelay)}}
  if(s.t<=0){let n=0;S.foes(b,q=>{if(!q.fix&&S.cone(b,q,P.R*.95,P.deg*.9,b.fx,b.fy))n++});if(n||s.go||s.t<-P.wait)swing(S,b,P,ev);else if(s.t<-.1)S.turn(b,e.x-b.x,e.y-b.y,P.turn/2)}},
 spd:(S,b)=>b.stn?1-b.P.stanceSlow:1,
 by(S,b,e,P,ev){if(b.stn){const s=b.stn;s.n++;s.e=e;if(ev[1]===0)s.t=Math.max(P.lock,s.t-P.loadCut);return}if(b.scd>S.t)return;const t=ev[2]===1&&late(b,P.starT)?P.starStance:ev[0]===2?P.ironT:P.stanceT;b.stn={t,T:t,n:0,e};S.say(b,'THẾ GẬY!');S.e('charge',{b:b.id})},
 wall(S,b,P,ev){if(ev[1]!==1||b.c.wall%S.bn(b,P.buntN))return;b.bu=true},
 foe(S,b,e,P,ev){if(b.bu){b.bu=false;const[x,y]=dir(b,e);S.e('fan',{b:b.id,x:b.x,y:b.y,fx:x,fy:y,r:120,deg:110,bat:1});S.hurt(e,b.dmg*P.buntX,b,'lunge');S.push(e,x,y,P.buntPush,b);S.say(b,'CHẶN BÓNG!')}}};

/* ================= DRACULA ================= */
const bite=(S,b,e)=>{const P=b.P,ev=b.ev,long=ev[1]===1&&b.lc>0&&b.lc%S.bn(b,P.longN)===0,t=long?P.latchT2:P.latchT;
 if(!S.latch(b,e,t,{tick:P.sipT,k:'fang',fn(){const d=b.dmg*P.sip*(ev[0]===0?P.fangX:1),rot=ev[2]===2&&late(b,P.rotT),v=S.hurt(e,d+(rot?e.max*P.rotPct*P.sipT:0),b,'sip');if(rot)e.nohl=S.t+.4;if(ev[0]===1)S.slow(e,P.numbSl,.4);
   if(v>0){S.heal(b,v);b.sk+=v;if(ev[0]===2&&e.max>40){e.max-=P.marrow;e.hp=Math.min(e.hp,e.max);b.max+=P.marrow}if(ev[1]===2&&b.sk>=P.elderAt){b.sk-=P.elderAt;b.el++;b.dmg+=P.elderD;S.say(b,'HUYẾT TỘC!')}}},
  end(){b.lcd=S.t+P.latchCd*(b.moon>0?0:1);b.lc++}}))return false;S.say(b,'CẮN!');return true};
R.dracula={init(b){b.fx=b.team?-1:1;b.fy=0;b.lcd=0;b.lc=1;b.sk=0;b.el=0;b.moon=0},
 tick(S,b,P,ev){if(!b.lat)face(S,b,540);if(b.moon>0)b.moon-=DT;if(ev[2]===0&&b.C>=P.moonT*b.cd){b.C=0;b.moon=P.moonDur;b.lcd=0;S.say(b,'TRĂNG ĐỎ!');S.e('rage',{b:b.id,f:1})}
  if(b.bat>0){b.bat-=DT;b.immune=Math.max(b.immune,.08);if(b.bat<=0){b.immune=0;const e=S.near(b);if(e&&e.egg<=0){S.behind(b,e,-6);if(!bite(S,b,e)){const[x,y]=dir(b,e);b.vx=x*600;b.vy=y*600}}}}},
 spd:(S,b)=>1+b.P.elderSpd*b.el,
 foe(S,b,e,P){if(b.lat||b.bat>0||e.dead)return;const[x,y]=dir(b,e);if((b.moon>0||b.lcd<=S.t)&&(b.moon>0||x*b.fx+y*b.fy>dcos(P.head*PI/180)))bite(S,b,e)},
 by(S,b,e,P,ev){if(ev[1]===0&&b.c.by%S.bn(b,P.batN)===0&&!b.lat){b.bat=P.batT;b.immune=P.batT;S.say(b,'BẦY DƠI!')}}};

/* ================= KODA: Cắn Giữ ================= */
R.koda={foe(S,b,e,P,ev){if(!b.bit)return;b.bit=false;if(e.dead)return;const mx=(ev[0]===2?P.max2:P.max)+P.biteOver;if(S.latch(b,e,P.biteT,{tick:P.biteTick,k:'fang',fn(){const m=e.bleed[b.id]||(e.bleed[b.id]={n:0,t:0,a:0});m.n=Math.min(mx,m.n+1);m.t=4;S.e('sip',{b:e.id,s:b.id})},end(){const L=[[b.x-S.lo,-1,0],[S.hi-b.x,1,0],[b.y-S.lo,0,-1],[S.hi-b.y,0,1]];let w=L[0];for(const o of L)if(o[0]<w[0])w=o;S.launch(b,w[1],w[2],1.8,.8)}}))S.say(b,'CẮN GIỮ!')}};
})(typeof globalThis!=='undefined'?globalThis:self);
