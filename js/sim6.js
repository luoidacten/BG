/* Luật tướng đợt 6 + hai luật mới: điểm ngọt của vũ khí quay (cán / mũi) và tia tức thời.
   Tất định như sim.js: chỉ + - * / sqrt và S.rnd(). Các trường mới:
   b.brk>t vũ khí quay bị gãy · b.hunt6 lính đang tự lao vào địch · p.thr đạn xuyên khiên và gương · e.mk6>t bị quạ đánh dấu · e.sk6>t bị gọi hồn */
(function(G){'use strict';
const S=G.Sim.prototype,DT=G.SIM_DT,GS=G.GS,R=G.RULE,{dsin,dcos,len,clamp,segD,cross}=G.MATH,TAU=6.283185307179586,SPEED=G.SPEED;
const dir=(a,b)=>{const l=len(b.x-a.x,b.y-a.y);return[(b.x-a.x)/l,(b.y-a.y)/l]},late=(b,t)=>b.T>t*b.cd;
const mine=(S,b,k)=>S.balls.filter(u=>u.kind===k&&u.own===b&&!u.dead);
const gone=(S,u)=>{u.dead=true;S.e('pop5',{b:u.id,x:u.x,y:u.y})};
const inside=(S,b)=>{b.x=clamp(b.x,S.lo+b.r,S.hi-b.r);b.y=clamp(b.y,S.lo+b.r,S.hi-b.r)};
const relaunch=(S,b)=>{const a=S.rnd()*TAU;b.vx=dcos(a)*SPEED*b.spd;b.vy=dsin(a)*SPEED*b.spd};
/* điểm ngọt: lưỡi trúng địch ở quãng nào, tính từ mép bóng ra (0) tới mũi (1) */
const sweet=(A,e,at)=>{const L=len(A.x1-A.x0,A.y1-A.y0);return(e.x-A.x0)*A.c+(e.y-A.y0)*A.s-e.r*.4>=at*L};
/* kéo địch về phía b, bỏ bớt đà cũ; đẩy bị chặn (Neo Sắt, gồng…) thì thôi */
const pull=(S,e,b,f)=>{if(e.dead||e.fix)return;const[x,y]=dir(e,b),vx=e.vx,vy=e.vy;S.push(e,x,y,f,b);if(e.vx!==vx||e.vy!==vy){e.vx-=vx*.8;e.vy-=vy*.8}};
const hit=(S,e,d,b,A,type)=>S.hurt(e,d,b,type||'sword',(A.x1+e.x)/2,(A.y1+e.y)/2);
/* ================= DEATH ================= */
R.death={init(b){b.hkT=1;b.sc=null;b.rp6=0;b.ec=[];b.so6=3},
 arms(S,b,P,ev){return[S.blade(b,0,b.ang,P.scyLen*(ev[0]===1?P.len2:1),9)]},
 armHit(S,b,e,A,P,ev){const tip=sweet(A,e,ev[0]===1?P.tipAt2:P.tipAt);let m=tip?P.tip:P.shaft;if(ev[0]===0&&e.hp<e.max*P.execAt)m*=P.execX;const pu=e.pu6>S.t&&!e.kind;if(pu){m*=P.pulledX;e.pu6=0}
  hit(S,e,b.dmg*m,b,A);S.push(e,A.c,A.s,90,b);if(tip)S.e('tip',{b:b.id,x:A.x1,y:A.y1,c:'soul'});
  if(tip){S.heal(b,P.tipHeal);if(ev[1]===2&&++b.rp6>=S.bn(b,P.reapN)){b.rp6=0;S.heal(b,P.reap);S.say(b,'THU HOẠCH!')}
   if(ev[2]===1&&late(b,P.killT)&&!e.dead&&e.hp<e.max*P.killAt&&e.immune<=0&&e.egg<=0){S.say(e,'ÁN TỬ!');S.e('judge',{b:b.id,x:e.x,y:e.y});S.hurt(e,e.hp+1,b,'true')}}
  if(pu&&!e.dead)S.stun(e,P.pulledStun)},
 /* Gọi Hồn: ghi lại sát thương vừa gây để hai bóng ma lặp lại */
 atk(S,b,a,e,type){if(e&&e.sk6>S.t&&!b.rep6)b.ec.push({t:.3,e,a:a*b.P.echo});return a},
 def(S,b,s,a,type){if(b.ev[2]===2&&b.so6<=0&&s&&(type==='hit'||type==='proj'||type==='big')){b.so6=b.P.soulT*b.cd;S.say(b,'OAN HỒN ĐỠ!');S.e('soulx',{b:b.id,x:s.x,y:s.y});return 0}return a},
 tick(S,b,P,ev){b.ang+=b.wd*TAU/P.scyTurn*DT;if(b.hkT>0)b.hkT-=DT;if(b.so6>0)b.so6-=DT;
  if(ev[0]===2)S.foes(b,e=>{if(len(e.x-b.x,e.y-b.y)<P.breathR+e.r)S.slow(e,P.breathSl,.2)});
  if(b.hk6){const h=b.hk6,e=h.e;h.t-=DT;if(e.dead)b.hk6=null;else if(len(e.x-b.x,e.y-b.y)<b.r+e.r+50||h.t<=0){b.hk6=null;if(ev[1]===1&&e.immune<=0&&!(e.firm>0)&&!e.fix){e.root=Math.max(e.root,P.hookRoot);S.say(e,'BỊ TRÓI!')}}}
  if(ev[2]===0&&b.C>=P.markT*b.cd){const e=S.near(b);if(e){b.C=0;e.sk6=S.t+P.markDur;S.say(b,'GỌI HỒN!');S.e('soulm',{b:e.id,x:b.x,y:b.y})}}
  if(b.ec.length){for(const q of b.ec)if((q.t-=DT)<=0&&!q.e.dead){b.rep6=true;S.e('echo',{b:q.e.id});S.hurt(q.e,q.a,b,'true');b.rep6=false}b.ec=b.ec.filter(q=>q.t>0)}
  const z=b.sc;if(z){z.x=clamp(z.x,S.lo+30,S.hi-30);z.y=clamp(z.y,S.lo+30,S.hi-30);if((z.life-=DT)<=0){b.sc=null;return}if((z.t-=DT)>0){z.a+=DT;const tk=z.a>=P.spinTick;if(tk)z.a-=P.spinTick;S.foes(b,e=>{const x=z.x-e.x,y=z.y-e.y,l=len(x,y);if(l>P.spinR+e.r)return;if(!e.fix&&e.immune<=0&&!(e.firm>0)){e.vx+=x/l*1500*DT;e.vy+=y/l*1500*DT}if(tk)S.hurt(e,b.dmg*P.spinX,b,'cut')})}}},
 wall(S,b,P,ev,nx,ny){const z=b.sc;if(z){b.sc=null;S.tp(b,z.x,z.y);S.say(b,'LIỀM HỒN!');S.e('ringcut',{x:z.x,y:z.y,r:P.spinR,c:'soul'});S.area(b,z.x,z.y,P.spinR,e=>{S.hurt(e,b.dmg*P.blinkX,b,'sword');if(!e.dead){const[x,y]=dir(b,e);S.push(e,x,y,200,b)}})}
  else if(ev[1]===0&&b.c.wall%S.bn(b,P.spinN)===0){b.sc={x:b.x,y:b.y,t:P.spinT,life:P.spinT+3,a:0};S.e('ringcut',{x:b.x,y:b.y,r:P.spinR,c:'soul'})}
  const e=S.near(b);if(!e||b.hkT>0)return;b.hkT=P.hookCd*b.cd;S.at(b,e,{type:'hook',r:16,d:ev[1]===1?P.hookX2:P.hookX,life:P.hookR/P.hookSpd,twin:true,on:(S,p,q)=>{if(!q||q.dead||b.dead)return false;pull(S,q,b,P.pull);if(!q.kind){q.pu6=S.t+P.pulledT;b.hk6={e:q,t:.6}}S.e('hooked',{b:b.id,x:b.x,y:b.y,x2:q.x,y2:q.y});return false}},P.hookSpd)}};
/* ================= GIDEON ================= */
const gPow=(S,b)=>1+Math.max(0,b.spd/b.H.spd*(b.haste>0?b.hasteM:1)*S.itemSpd(b)-1)*b.P.spdToDmg;
const tipHit=(S,b,e,x,y,k)=>{const P=b.P;k=(k||1)*(b.ev[2]===2?P.breakX:1);S.e('tip',{b:b.id,x:e.x-x*e.r*.5,y:e.y-y*e.r*.5,c:'steel'});S.hurt(e,b.dmg*P.tip*k*gPow(S,b),b,'sword',e.x-x*e.r,e.y-y*e.r);if(e.dead)return;S.slow(e,P.tipSl,1);
 const heavy=b.ev[2]===1&&late(b,P.heavyT);if(heavy||b.tp6>=P.tipN){if(S.fly(e,x,y,b,P.flyPct)){b.tp6=0;S.say(b,'CHÉM VĂNG!');return}}else b.tp6++;S.push(e,x,y,70,b)};
R.gideon={init(b){b.tp6=0;b.sw6=0;b.qk=0;b.pm6=0;b.ct6=0},
 arms(S,b,P,ev){return b.qk>0||b.warn?[]:[S.blade(b,0,b.ang,P.gsLen*(ev[0]===2?P.bigLen:1),13)]},
 armHit(S,b,e,A,P,ev){b.ct6=S.t+.4;if(sweet(A,e,P.tipAt)){tipHit(S,b,e,A.c,A.s);return}hit(S,e,b.dmg*P.hilt*gPow(S,b),b,A);if(!e.dead)S.push(e,A.c,A.s,130,b)},
 /* Chém Gãy Thần Binh: hai vũ khí chạm nhau ở phần mũi đại kiếm */
 gat(S,b,e,A,B){const q=b.P.tipAt;if(b.ev[2]!==2||e.brk>S.t||A.i===9||B.i===9||!cross({x0:A.x0+(A.x1-A.x0)*q,y0:A.y0+(A.y1-A.y0)*q,x1:A.x1,y1:A.y1},B))return;e.brk=S.t+b.P.breakT;S.say(e,'GÃY VŨ KHÍ!');S.e('snapw',{b:e.id,x:(A.x1+B.x1)/2,y:(A.y1+B.y1)/2})},
 still:(S,b)=>b.qk>0,
 def(S,b,s,a){if(b.qk>0)a*=1-b.P.quakeRed;if(b.ev[1]===2&&(b.ct6>S.t||b.arm.some(A=>A.x1<S.lo||A.y1<S.lo||A.x1>S.hi||A.y1>S.hi)))a*=1-b.P.ironRed;return a},
 tick(S,b,P,ev){if(b.sw6>0)b.sw6-=DT;b.ang+=b.wd*TAU/P.gsTurn*DT*(b.sw6>0?P.sweepX:1);
  if(b.qk>0){b.hold=S.t+.03;b.qk-=DT;if(b.qk<=0){b.hold=0;S.e('quake6',{x:b.x,y:b.y,r:P.quakeR});S.area(b,b.x,b.y,P.quakeR,e=>{const[x,y]=dir(b,e);S.hurt(e,b.dmg*P.quakeX,b,'boom');if(!e.dead){S.stun(e,P.quakeStun);S.push(e,x,y,420,b)}});relaunch(S,b)}}
  const m=b.pom;if(m){const e=m.e;m.t-=DT;if(e.dead||e.immune>0||e.fly){b.pom=null}else{const o=b.r+P.gsLen*(ev[0]===2?P.bigLen:1)*GS*.9,k=Math.min(1,DT/Math.max(DT,m.t+DT));e.x+=(b.x+m.x*o-e.x)*k;e.y+=(b.y+m.y*o-e.y)*k;inside(S,e);if(m.t<=0){b.pom=null;S.e('cleave',{x:b.x,y:b.y,x2:e.x,y2:e.y});tipHit(S,b,e,m.x,m.y,P.pommelX)}}}
  /* Nhất Kiếm Đoạn Sân: dựng kiếm, vùng nửa vòng bám theo địch tới 0.3s cuối rồi chém */
  if(ev[2]===0&&b.C>=P.cutT*b.cd&&!(b.qk>0)&&!b.lat&&!b.warn){const e=S.near(b);if(e){const[x,y]=dir(b,e);b.C=0;b.pom=null;b.warn={t:P.cutWarn,T:P.cutWarn,R:P.cutR,deg:180,fx:x,fy:y,e};S.say(b,'NHẤT KIẾM ĐOẠN SÂN!');S.e('charge',{b:b.id})}}
  const w=b.warn;if(w){b.hold=S.t+.03;w.t-=DT;if(w.t>.3&&!w.e.dead){const[x,y]=dir(b,w.e);w.fx=x;w.fy=y}if(w.t<=0){b.warn=null;b.hold=0;S.e('halfcut',{b:b.id,x:b.x,y:b.y,fx:w.fx,fy:w.fy,r:P.cutR});S.foes(b,q=>{if(!S.cone(b,q,P.cutR,180,w.fx,w.fy))return;const far=len(q.x-b.x,q.y-b.y)>P.cutR*P.cutTip;S.hurt(q,b.dmg*(far?P.cutX:P.cutIn)*gPow(S,b),b,'big');if(far&&!q.dead){const[x,y]=dir(b,q);S.fly(q,x,y,b,P.flyPct)}});relaunch(S,b)}}},
 wall(S,b,P,ev){if(ev[0]!==1)return;const l=len(b.vx,b.vy),x=b.vx/l,y=b.vy/l,X=b.x+x*(b.r+P.cleaveLen),Y=b.y+y*(b.r+P.cleaveLen);S.e('cleave',{x:b.x,y:b.y,x2:X,y2:Y,big:1});S.foes(b,e=>{if(len(e.x-X,e.y-Y)<e.r+48){S.hurt(e,b.dmg*P.cleaveX,b,'big');if(!e.dead&&!e.fix&&e.immune<=0&&!(e.firm>0))e.root=Math.max(e.root,P.cleaveRoot)}else if(segD(e.x,e.y,b.x,b.y,X,Y)<e.r+16)S.hurt(e,b.dmg*P.cleaveLine,b,'sword')})},
 foe(S,b,e,P,ev){b.ct6=S.t+.4;if(ev[0]===0)b.sw6=P.sweepT;if(ev[1]===1&&!e.dead&&!e.fix&&!b.pom&&++b.pm6>=S.bn(b,P.pommelN)){b.pm6=0;const[x,y]=dir(b,e);b.pom={e,x,y,t:.14}}},
 by(S,b,e,P,ev){if(ev[1]===0&&!(b.qk>0)&&b.c.by%S.bn(b,P.quakeN)===0){b.qk=P.quakeT;S.say(b,'ĐỊA CHẤN!');S.e('charge',{b:b.id})}}};
/* ================= PERCY ================= */
const bolt6=(S,b)=>{const e=S.near(b);if(!e)return;const P=b.P,ev=b.ev,[x,y]=dir(b,e),n=ev[0]===0?1:0,pi=ev[0]===1;b.ax=x;b.ay=y;
 for(let i=-n;i<=n;i++){const c=dcos(i*.2),s=dsin(i*.2),X=x*c-y*s,Y=x*s+y*c;S.shoot(b,{type:'nbolt',x:b.x+X*(b.r+12),y:b.y+Y*(b.r+12),vx:X*1080,vy:Y*1080,r:9,d:P.shotX*(1+b.stk)*(i?P.fanSide:1)*(pi?P.pierceX:1),pierce:pi,twin:i!==0,on:(S,p,q)=>{if(q){b.stk=Math.min(P.stackMax,b.stk+P.stack);b.stT=S.t}return false}})}};
const kick6=(S,b,e,f,st)=>{const[x,y]=dir(b,e);S.push(e,x,y,f,b);e.slam={s:b,t:S.t+.7+st,x:b.P.kickWall};if(st)S.stun(e,st);S.e('kick',{b:b.id,x:(b.x+e.x)/2,y:(b.y+e.y)/2})};
R.percy={init(b){b.stk=0;b.stT=0;b.sT=.5;b.fort=0;b.w6=0;b.kc6=0;b.r6=0},
 spd:(S,b)=>b.fort>0?0:1,psh:(S,b)=>b.fort>0?b.P.fortPush:1,
 tick(S,b,P,ev){if(b.stk>0&&S.t-b.stT>P.stackLose&&!(ev[2]===1&&late(b,P.patientT)))b.stk=0;
  if((b.sT-=DT)<=0){b.sT=P.shotT/(b.fort>0?P.fortRate:1);bolt6(S,b)}
  if(b.fort>0){b.launch=0;b.x=clamp(b.x,S.lo+b.r+2,S.hi-b.r-2);b.y=clamp(b.y,S.lo+b.r+2,S.hi-b.r-2);b.fort-=DT;if(b.fort<=0){b.fort=0;relaunch(S,b)}}
  if(b.rl6){const q=b.rl6;q.t-=DT;b.x+=q.x*DT;b.y+=q.y*DT;inside(S,b);if(q.t<=0)b.rl6=null}
  if(b.hk6){const h=b.hk6,e=h.e;h.t-=DT;if(e.dead||e.egg>0)b.hk6=null;else if(h.t<=0){b.hk6=null;S.say(b,'ĐẠP!');kick6(S,b,e,P.netKick,0)}}
  if(ev[2]===0&&b.C>=P.rainT*b.cd){b.C=0;b.rn6=P.rainDur;b.rnT=0;S.say(b,'MƯA NỎ!')}
  if(b.rn6>0){b.rn6-=DT;if((b.rnT-=DT)<=0){b.rnT=P.rainTick;const e=S.near(b);if(e)S.met.push({x:clamp(e.x+(S.rnd()-.5)*170,S.lo+10,S.hi-10),y:clamp(e.y+(S.rnd()-.5)*170,S.lo+10,S.hi-10),src:b,on:e,t:.32,T:.32,lk:.32,r:44,k:'nrain',fn:(S,m)=>{S.e('nail',{x:m.x,y:m.y});S.area(b,m.x,m.y,m.r-14,q=>S.hurt(q,b.dmg*P.rainX,b,'proj'))}})}}
  if(ev[2]===2&&b.C>=P.trapT*b.cd){const e=S.near(b);if(e){b.C=0;const L=mine(S,b,'trap');if(L.length>=2)gone(S,L[0]);S.spawn(b,'trap',e.x+e.vx*.55,e.y+e.vy*.55,{fix:true,nt:true,soft:true,hp:10,life:P.trapLife});S.say(b,'ĐẶT BẪY!')}}},
 wall(S,b,P,ev){if(b.fort>0)return;if(++b.w6>=S.bn(b,P.fortN)){b.w6=0;b.r6=0;b.fort=ev[1]===2?P.fortT2:P.fortT;b.sT=0;b.vx*=.02;b.vy*=.02;S.say(b,'TRẬN ĐỊA!');S.e('fort',{b:b.id})}},
 foe(S,b,e,P,ev){if(ev[0]===2&&!e.dead&&!e.fix&&b.kc6<=S.t){b.kc6=S.t+P.kickCd;kick6(S,b,e,P.kick,0)}},
 by(S,b,e,P,ev){if(ev[1]===0&&!e.fix&&b.c.by%S.bn(b,P.hookN)===0){if(!e.dead&&e.immune<=0&&!(e.firm>0)&&!(e.egg>0)){e.root=Math.max(e.root,P.netRoot);e.net8=S.t+P.netRoot;b.hk6={e,t:P.netRoot};S.say(e,'DÍNH LƯỚI!');S.e('hooked',{b:b.id,x:b.x,y:b.y,x2:e.x,y2:e.y})}}
  if(ev[1]===1&&b.fort>0&&++b.r6>=P.rollN){b.r6=0;const[x,y]=dir(e,b);b.rl6={x:x*P.rollD/.18,y:y*P.rollD/.18,t:.18};b.immune=Math.max(b.immune,.2);S.e('dash',{b:b.id})}}};
R.trap={tick(S,u){const b=u.own;if(u.T<.3)return;S.foes(b,e=>{if(u.dead||e.fix||e.gh||e.air||e.fly||e.immune>0||len(e.x-u.x,e.y-u.y)>e.r+u.r*.6)return;if(!(e.firm>0)){e.root=Math.max(e.root,b.P.trapRoot);S.say(e,'DÍNH BẪY!')}S.hurt(e,b.dmg*.6,b,'cut');S.e('trapx',{b:e.id,x:u.x,y:u.y});gone(S,u)})}};
/* ================= RAVEN ================= */
const snipe=(S,b)=>{const e=S.near(b);if(!e)return;const P=b.P,ev=b.ev,[x,y]=dir(b,e);let k=P.snipeX;const far=len(e.x-b.x,e.y-b.y)>P.farD,mk=e.mk6>S.t;if(far)k*=1+P.farX;if(mk){k*=P.markX;e.mk6=0}if(b.nt6>0)k*=1+P.nightX;if(b.D)k*=1+b.D*(P.snipeD-1)/b.dmg;if(b.smk>S.t&&ev[1]===0)k*=P.smokeX;if(ev[0]===1)k*=P.pierceX;
 if(ev[0]===2&&S.t-Math.max(b.lastBy,b.am6)>P.aimT*b.cd){k*=P.aimX;b.am6=S.t;S.e('focus',{b:b.id})}
 b.ax=x;b.ay=y;b.pk6=S.t+P.nightPeek;S.e('snipe',{b:b.id,x:b.x+x*(b.r+30),y:b.y+y*(b.r+30)});
 S.shoot(b,{type:'snipe',x:b.x+x*(b.r+14),y:b.y+y*(b.r+14),vx:x*1900,vy:y*1900,r:10,d:k,thr:mk,pierce:ev[0]===1,far6:far||mk,push:160,on:(S,p,q)=>{if(q&&!b.dead&&ev[2]===2)b.pl8.push({x:p.x,y:p.y,t:P.plumeT});return false}})};
const crow=(S,b)=>{S.spawn(b,'oca',b.x,b.y-60,{nt:true,hp:b.P.ocaHp,a6:S.rnd()*TAU,mT:0,pT:0})};
R.raven={init(b,P){b.sn=1.2;b.rfT=P.rifleT;b.rf6=0;b.oc6=[];b.am6=0;b.nt6=0;b.pk6=0;b.pl8=[]},block:(S,b)=>b.smk>S.t,
 tick(S,b,P,ev){if(!b.oc0){b.oc0=true;for(let i=0;i<(ev[2]===1?P.ocaN2:1);i++)crow(S,b)}
  for(let i=0;i<b.oc6.length;i++)b.oc6[i]-=DT;if(b.oc6.length&&b.oc6[0]<=0){b.oc6.shift();crow(S,b)}
  if((b.sn-=DT)<=0){b.sn=P.snipeT;snipe(S,b)}
  for(const q of b.pl8){const l=len(b.x-q.x,b.y-q.y);q.t-=DT;q.x+=(b.x-q.x)/l*170*DT;q.y+=(b.y-q.y)/l*170*DT;if(l<b.r+18){q.t=0;S.heal(b,P.plumeHeal);b.haste=P.plumeDur;b.hasteM=1+P.plumeSpd;S.e('pick',{b:b.id,x:q.x,y:q.y})}}if(b.pl8.some(q=>q.t<=0))b.pl8=b.pl8.filter(q=>q.t>0);
  if(ev[0]===0){if((b.rfT-=DT)<=0){const e=S.near(b);if(e&&len(e.x-b.x,e.y-b.y)<P.rifleR+e.r){b.rfT=P.rifleT;b.rf6=P.rifleN;b.rfG=0}}
   if(b.rf6>0&&(b.rfG-=DT)<=0){b.rfG=.08;b.rf6--;const e=S.near(b);if(e)S.at(b,e,{type:'rifle',r:7,d:P.rifleX},1150)}}
  if(ev[2]===0&&b.C>=P.nightT*b.cd){b.C=0;b.nt6=P.nightDur;S.say(b,'MÀN ĐÊM!');S.e('night',{b:b.id})}
  if(b.nt6>0){b.nt6-=DT;if(b.pk6<=S.t)b.fade=S.t+.05;S.foes(b,e=>{if(e.main)S.blind(e,.1)})}},
 by(S,b,e,P,ev){if(ev[1]===0&&b.c.by%S.bn(b,P.smokeN)===0){S.say(b,'BOM KHÓI!');S.zone(b,{k:'smoke',r:P.smokeR,t:P.smokeT,fn:(S,z)=>{if(!b.dead&&len(b.x-z.x,b.y-z.y)<z.r)b.smk=S.t+.05;S.foes(b,q=>{if(q.main&&len(q.x-z.x,q.y-z.y)<z.r)S.blind(q,.3)})}})}
  if(ev[1]===1&&b.c.by%S.bn(b,P.rollN)===0){const[x,y]=dir(e,b);S.launch(b,x,y,2.6,P.rollD);b.immune=Math.max(b.immune,.25);S.say(b,'LĂN LÙI!');snipe(S,b)}},
 unit(S,b,u){if(u.kind==='oca')b.oc6.push(b.P.ocaBack)}};
/* Oca: lượn quanh địch, không bị ngắm nhưng vẫn trúng đòn */
R.oca={dmg:()=>0,tick(S,u){const b=u.own;if(b.dead){gone(S,u);return}u.hold=S.t+.05;const P=b.P,e=S.near(b);u.a6+=DT*2.7;if(!e)return;const o=e.r+78+26*dsin(u.a6*1.7),x=clamp(e.x+dcos(u.a6)*o,S.lo+u.r,S.hi-u.r),y=clamp(e.y+dsin(u.a6)*o,S.lo+u.r,S.hi-u.r),l=len(x-u.x,y-u.y),v=Math.min(820,l*7);u.vx=(x-u.x)/l*v;u.vy=(y-u.y)/l*v;u.x+=u.vx*DT;u.y+=u.vy*DT;const near=len(e.x-u.x,e.y-u.y)<e.r+150;
  u.mT+=DT;if(u.mT>=P.markT&&near&&!e.kind){u.mT=0;e.mk6=S.t+4;S.e('mark6',{b:e.id,x:u.x,y:u.y})}
  if(b.ev[1]===2){u.pT+=DT;if(u.pT>=P.peckT&&near){u.pT=0;S.e('peck',{b:e.id,x:u.x,y:u.y});S.hurt(e,b.dmg*P.peckX,b,'cut',(u.x+e.x)/2,(u.y+e.y)/2)}}}};
/* ================= DR. VECTOR ================= */
const ends=(S,x,y,dx,dy)=>{let t=1e9;if(dx>1e-9)t=Math.min(t,(S.hi-x)/dx);else if(dx<-1e-9)t=Math.min(t,(S.lo-x)/dx);if(dy>1e-9)t=Math.min(t,(S.hi-y)/dy);else if(dy<-1e-9)t=Math.min(t,(S.lo-y)/dy);return Math.max(0,t)};
const crossAt=(x,y,dx,dy,A)=>{const ex=A.x1-A.x0,ey=A.y1-A.y0,k=dx*ey-dy*ex;if(k*k<1e-9)return-1;const wx=A.x0-x,wy=A.y0-y,t=(wx*ey-wy*ex)/k,s=(wx*dy-wy*dx)/k;return t>0&&s>=0&&s<=1?t:-1};
/* tia tức thời: trúng mọi bóng địch trên đường thẳng, khiên và quạt chặn lại. Trả về [cuối đường, danh sách trúng, có bị chặn không] */
const ray=(S,b,x,y,dx,dy,w)=>{let L=ends(S,x,y,dx,dy);const H=[];let stop=null;
 S.foes(b,e=>{const d=(e.x-x)*dx+(e.y-y)*dy;if(d>0&&segD(e.x,e.y,x,y,x+dx*L,y+dy*L)<e.r+w)H.push([d,e]);if(e.h==='phong'&&!e.kind)for(const A of e.arm){const t=crossAt(x,y,dx,dy,A);if(t>0&&t<L&&(!stop||t<stop[0])&&A.i!==9&&R.phong.guard(S,e,{})===2)stop=[t,e]}});
 H.sort((p,q)=>p[0]-q[0]||p[1].id-q[1].id);for(const[d,e]of H)if((!stop||d<stop[0])&&S.act(e)){const l=len(x-e.x,y-e.y);if(S.shielded(e,(x-e.x)/l,(y-e.y)/l)){stop=[Math.max(1,d-e.r),e,1];break}}
 if(stop){L=stop[0];S.e('block',{b:stop[1].id,x:x+dx*L,y:y+dy*L});if(stop[2]&&stop[1].ev[1]===2){stop[1].spin=2.5;stop[1].count=Math.min(3,stop[1].count+1)}}
 return[L,H.filter(q=>!stop||q[0]<stop[0]&&q[1]!==stop[1]).map(q=>q[1]),!!stop]};
const laser=(S,b,k0)=>{const e=S.near(b);if(!e)return;const P=b.P,ev=b.ev;let[x,y]=dir(b,e);if(b.blind>S.t){const a=(S.rnd()-.5)*1.5,c=dcos(a),s=dsin(a),q=x;x=q*c-y*s;y=q*s+y*c}b.ax=x;b.ay=y;
 const cr=S.rnd()<(ev[2]===1&&late(b,P.calcT)?P.crit2:P.crit);let k=P.beamX*k0*(cr?P.critX:1)*(ev[0]===2?1+Math.min(P.focusMax,P.focus*b.fc6):1);if(b.ra6){k*=1+P.reArm;b.ra6=false}
 let ox=b.x+x*b.r,oy=b.y+y*b.r,hitMain=false;const go=(x,y,m,tw)=>{const[L,H,st]=ray(S,b,ox,oy,x,y,6),X=ox+x*L,Y=oy+y*L;S.e('ray',{b:b.id,x:ox,y:oy,x2:X,y2:Y,cr:cr&&m>=1});H.forEach((q,i)=>{const h=S.hurt(q,b.dmg*k*m*(i?P.behind:1),b,'proj',q.x-x*q.r,q.y-y*q.r);if(h>0){if(q.main)hitMain=true;if(cr)S.e('crit',{b:q.id});if(!q.dead)S.push(q,x,y,40,b)}});
  if(ev[2]===2&&!tw)S.zone(b,{k:'trail',x:ox,y:oy,x2:X,y2:Y,r:12,t:P.trailT,T:P.trailT,fn:(S,z)=>S.foes(b,q=>{if(q.fix||z.a[q.id]>S.t||segD(q.x,q.y,z.x,z.y,z.x2,z.y2)>q.r+6)return;z.a[q.id]=S.t+P.trailTick;S.hurt(q,b.dmg*P.trailX,b,'dot')})});return[X,Y,st]};
 const[X,Y,st]=go(x,y,1);if(b.I.quiver){const c=.9659,s=.2588;go(x*c-y*s,x*s+y*c,b.I.quiver.x,true)}
 let n=st?0:(ev[0]===1?1:0)+(b.I.ricochet?b.I.ricochet.n:0);if(n&&!e.dead){ox=X;oy=Y;let px=X,py=Y;while(n-->0&&!e.dead){const l=len(e.x-px,e.y-py);if(l<e.r)break;const r=go((e.x-px)/l,(e.y-py)/l,P.foldX,true);if(r[2])break;ox=px=r[0];oy=py=r[1]}}
 b.fc6=hitMain?b.fc6+1:0};
const magV=b=>b.ev[1]===2?b.P.mag2:b.P.mag;
R.vector={init(b){b.mg6=magV(b);b.ld6=0;b.F6=.6;b.fc6=0;b.ra6=false},
 wall(S,b,P,ev){if(ev[0]===0){b.mg6=Math.min(magV(b),b.mg6+1);if(b.ld6>0){b.ld6=0}b.ra6=true}
  if(ev[1]===0&&b.c.wall%S.bn(b,P.bombN)===0){const e=S.near(b);if(e){S.say(b,'BOM TỪ TÍNH!');S.fall(b,e,{t:P.bombWarn,T:P.bombWarn,lk:.25,r:P.bombR,k:'mag6',fx:b.x,fy:b.y,fn:(S,m)=>{S.e('magboom',{x:m.x,y:m.y,r:m.r});S.area(b,m.x,m.y,m.r-20,q=>{S.stun(q,P.bombStun);S.crackOn(q,P.crackT);S.hurt(q,b.dmg*P.bombX,b,'boom')});
    S.zone(b,{k:'vortex',x:m.x,y:m.y,r:P.bombR+40,t:P.vortexT,T:P.vortexT,fn:(S,z)=>S.foes(b,q=>{if(q.fix||q.immune>0||q.firm>0)return;const X=z.x-q.x,Y=z.y-q.y,l=len(X,Y);if(l<z.r){q.vx+=X/l*P.vortexF*DT;q.vy+=Y/l*P.vortexF*DT}})})}})}}},
 tick(S,b,P,ev){const w=b.warn;if(w){b.hold=S.t+.03;w.t-=DT;if(w.t>.25&&!w.e.dead){const[x,y]=dir(b,w.e);w.fx=x;w.fy=y}if(w.t<=0){b.warn=null;S.e('cannon',{b:b.id,x:b.x,y:b.y,fx:w.fx,fy:w.fy,w:P.cannonW,c:'#ff4a8a'});S.foes(b,q=>{if(segD(q.x,q.y,b.x,b.y,b.x+w.fx*1500,b.y+w.fy*1500)<P.cannonW/2+q.r*.7){q.ward=0;q.wardI=false;S.hurt(q,b.dmg*P.cannonX,b,'big');if(!q.dead)S.push(q,w.fx,w.fy,450,b)}});b.vx=-w.fx*SPEED;b.vy=-w.fy*SPEED}return}
  if(ev[2]===0&&b.C>=P.cannonT*b.cd){const e=S.near(b);if(e){b.C=0;const[x,y]=dir(b,e);b.warn={t:P.cannonLock,T:P.cannonLock,line:P.cannonW,fx:x,fy:y,e};S.say(b,'PHÁO HƯ KHÔNG!');S.e('charge',{b:b.id});return}}
  if(b.ld6>0){b.ld6-=DT;if(b.ld6<=0)b.mg6=magV(b)}if(b.F6>0)b.F6-=DT;if(b.mg6>0&&b.F6<=0){b.F6=P.rate;b.mg6--;laser(S,b,1);if(b.mg6<=0&&!(b.ld6>0))b.ld6=P.reload}},
 by(S,b,e,P,ev){if(ev[1]!==1||b.c.by%S.bn(b,P.radarN))return;b.ward=Math.max(b.ward,P.radarSh);b.wardT=P.radarT;S.say(b,'RADAR!');S.e('radar',{b:b.id});S.foes(b,q=>{if(q.kind==='decoy'||q.kind==='image'||q.kind==='mirror'||q.kind==='mclone'||q.kind==='ghost'){q.stun=P.revealT;q.rv6=S.t+P.revealT}})}};
/* ================= VICTORIA ================= */
const FNAME=['THẾ CỜ!','THẾ AR!','THẾ LỤC!'];
const flagOn=(b,u)=>{const f=b.fl6;return!!f&&f.t>0&&len(u.x-f.x,u.y-f.y)<b.P.flagR};
const tmul=(b,u)=>{const P=b.P;return(1+b.D*(P.shD-1)/b.dmg)*(b.st6===1?1+P.arX:1)*(u.iron?P.ironX:1)*(b.ev[2]===2?1+P.cmdX:1)*(flagOn(b,u)?1+P.flagX:1)};
const troop=(S,b)=>{const a=S.rnd()*TAU,P=b.P;return S.spawn(b,'troop',b.x+dcos(a)*70,b.y+dsin(a)*70,{hp:(P.troopHp+Math.max(0,b.max-b.H.hp)*P.shHp)*(b.ev[0]===1?1+P.riotHp:1),vx:dcos(a)*SPEED,vy:dsin(a)*SPEED,gT:S.rnd()*P.gunT})};
const tmax=b=>b.ev[2]===1?b.P.troopN2:b.P.troopN;
const steer=(S,u,x,y,v)=>{const l=len(x-u.x,y-u.y),q=Math.min(v,l*12);u.vx=(x-u.x)/l*q;u.vy=(y-u.y)/l*q;u.x+=u.vx*DT;u.y+=u.vy*DT;inside(S,u);u.hold=S.t+.05};
R.victoria={init(b){b.st6=0;b.w6=0;b.oa6=0;b.tb6=[];b.ir6=0;b.fl6=null;b.gd6=false},
 spd:(S,b)=>b.st6===0?1+b.P.flagSpd:1,
 dmg(S,b,e,d,P,ev){return d*(ev[2]===2?1-P.cmdSelf:1)*(flagOn(b,b)?1+P.flagX:1)},
 def(S,b,s,a,type){if(b.gd6&&type==='hit'&&s){const L=mine(S,b,'troop');if(L.length){b.gd6=false;const u=L[0];u.x=(b.x*2+s.x)/3;u.y=(b.y*2+s.y)/3;S.say(b,'THỊ VỆ!');S.e('block',{b:b.id,x:u.x,y:u.y});S.hurt(u,u.max*.5,s,'true');return 0}}return b.st6===2?a*(1-b.P.lucRed):a},
 tick(S,b,P,ev){if(!b.t60){b.t60=true;for(let i=0;i<tmax(b);i++)troop(S,b)}
  for(let i=0;i<b.tb6.length;i++)b.tb6[i]-=DT;if(b.tb6.length&&b.tb6[0]<=0){b.tb6.shift();troop(S,b)}
  b.oa6+=TAU/P.orbTurn*DT;if(b.fl6&&(b.fl6.t-=DT)<=0)b.fl6=null;const f=b.fl6;if(f){f.x=clamp(f.x,S.lo+16,S.hi-16);f.y=clamp(f.y,S.lo+16,S.hi-16);S.foes(b,e=>{if(len(e.x-f.x,e.y-f.y)<P.flagR)S.slow(e,P.flagSl,.2)})}
  const L=mine(S,b,'troop');L.forEach((u,i)=>{u.ix=i;u.nn6=L.length});
  if(ev[2]===0&&b.C>=P.ironT*b.cd){b.C=0;b.ir6=P.ironDur;b.rkT=.3;while(b.tb6.length){b.tb6.pop();troop(S,b)}S.say(b,'MỆNH LỆNH TUYỆT ĐỐI!');S.e('rage',{b:b.id,f:1})}
  if(b.ir6>0){b.ir6-=DT;for(const u of L)if(!u.iron&&b.ir6>0){u.iron=true;u.max*=P.ironX;u.hp*=P.ironX}if((b.rkT-=DT)<=0){b.rkT=P.rocketT;const e=S.near(b);if(e)S.at(b,e,{type:'rocket',r:13,d:P.rocketX,home:e,life:2.5},720)}
   if(b.ir6<=0)for(const u of L)if(u.iron){u.iron=false;u.max/=P.ironX;u.hp/=P.ironX}}},
 wall(S,b,P,ev,nx,ny){if(ev[0]===0){b.fl6={x:b.x-nx*b.r*.5,y:b.y-ny*b.r*.5,t:P.flagLife,T:P.flagLife};S.e('flagup',{x:b.fl6.x,y:b.fl6.y,r:P.flagR})}
  if(++b.w6>=(ev[1]===1?P.stanceN2:S.bn(b,P.stanceN))){b.w6=0;b.st6=(b.st6+1)%3;S.say(b,FNAME[b.st6]);S.e('stance',{b:b.id,n:b.st6})}},
 by(S,b,e,P,ev){if(ev[1]===0&&b.c.by%S.bn(b,P.chargeN)===0&&!e.dead){S.say(b,'XUNG PHONG!');for(const u of mine(S,b,'troop'))u.chg={e,t:.9}}
  if(ev[1]===2&&b.c.by%S.bn(b,P.guardN)===0)b.gd6=true},
 unit(S,b,u){if(u.kind==='troop')b.tb6.push(b.ev[2]===1?b.P.troopBack2:b.P.troopBack)}};
R.troop={dmg(S,u){const b=u.own;return b.dmg*b.P.troopX*tmul(b,u)},
 tick(S,u){const b=u.own;if(b.dead){gone(S,u);return}const P=b.P,c=u.chg;u.hunt6=false;
  if(c){c.t-=DT;if(c.e.dead||c.t<=0||c.e.gh)u.chg=null;else{const l=len(c.e.x-u.x,c.e.y-u.y);if(l<u.r+c.e.r+8){u.chg=null;S.hurt(c.e,b.dmg*P.chargeX*tmul(b,u),b,'lunge',u.x,u.y);if(!c.e.dead)S.stun(c.e,P.chargeStun);const[x,y]=dir(c.e,u);u.vx=x*SPEED;u.vy=y*SPEED}else{const q=1250*DT/l;u.x+=(c.e.x-u.x)*q;u.y+=(c.e.y-u.y)*q;u.hold=S.t+.05}}return}
  const n=u.nn6||1,i=u.ix||0;
  if(b.st6===0){const a=b.oa6+TAU*i/n;steer(S,u,b.x+dcos(a)*P.orbR,b.y+dsin(a)*P.orbR,1100);return}
  const e=S.near(b);if(b.st6===1||!e){u.hunt6=true;if(len(u.vx,u.vy)<60)relaunch(S,u);return}
  const[x,y]=dir(b,e),o=(i-(n-1)/2)*52;steer(S,u,b.x-x*68-y*o,b.y-y*68+x*o,900);
  if((u.gT-=DT)<=0){u.gT=P.gunT;u.ax=x;u.ay=y;const q=S.at(u,e,{type:'slug',r:9,d:P.gunX*tmul(b,u),on:b.ev[0]===2?(S,p,q)=>{if(q&&!q.dead)S.crackOn(q,P.crackT);return false}:null},1050);q.x+=q.vx*.02;q.y+=q.vy*.02}}};
/* thế Cờ: khống chế trôi nhanh hơn (tính ngoài tick vì đang choáng thì không có lượt) */
const pre0=S.pre5;S.pre5=function(){pre0.call(this);for(const b of this.balls)if(b.h==='victoria'&&b.main&&b.st6===0&&!b.zs){const k=DT*(1/(1-b.P.flagTen)-1);for(const s of['stun','root','sil'])if(b[s]>0)b[s]-=k}};
})(typeof globalThis!=='undefined'?globalThis:self);
