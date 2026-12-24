/* Roxie & T-Zero (ROXIE_làm lại.md). Tất định như sim.js: chỉ + - * / sqrt và S.rnd().
   Lúc lái: hp/max của bóng LÀ của robot, máu Roxie cất trong b.pil và trả lại nguyên vẹn khi robot nổ. Nhờ vậy mọi luật
   theo % máu, kết liễu, hút máu đều tự tính trên robot, phần dư của đòn cuối không bao giờ lan sang Roxie.
   b.rx {part mảnh · pT giờ tới mảnh miễn phí · call đang lắp · n bánh răng đã nhặt · up lần gia cố · cy phần Cyborg · mod độ thêm · pla giáp ngực}
   b.mz trạng thái chiêu của thân robot (Roxie khi lái, robot tự hành, hoặc Cyborg đủ 3 phần) · u.mt ụ đang gắn trên vai · u.sp10 ụ đang bay vào địch */
(function(G){'use strict';
const S=G.Sim.prototype,DT=G.SIM_DT,R=G.RULE,H=G.HEROES,Z=H.tzero.P,{dsin,dcos,len,clamp}=G.MATH,TAU=6.283185307179586,SPEED=G.SPEED,{dir,inside,relaunch}=G.H8;
const busy=b=>b.lat||b.fly||b.air||b.haul||b.dash||b.zs||b.egg>0;
const fresh=()=>({f:Z.fireT-1.5,fl:0,ft:0,x:1,y:0,ru:0,f2:0,lg:0,by:0,ch:false});
const full=b=>!!b.pil||b.rx.cy>=3,alive=(S,b)=>!!b.pil||S.kids(b,'tzero')>0,mine=(S,b,k)=>S.balls.filter(u=>u.own===b&&u.kind===k&&!u.dead);
const boom=(S,b,x,y)=>{S.e('zboom',{b:b.id,x,y,r:Z.boomR});S.area(b,x,y,Z.boomR,q=>S.hurt(q,b.dmg*Z.boomX,b,'big'))};
/* ---- leo lên và nhảy ra ---- */
const ride=(S,b)=>{const X=b.rx,k=H.tzero.size/b.H.size;b.pil={hp:b.hp,max:b.max,sdN:b.sdN,k,kn:b.kn,spd:b.spd,look:b.look};b.max=b.hp=Z.hp+Z.hpUp*X.up;b.r*=k;b.kn=H.tzero.knock;b.spd*=H.tzero.spd/b.H.spd;b.look='tzero';b.hunt6=true;b.mz=fresh();inside(S,b);S.say(b,'LÊN BUỒNG LÁI!');S.e('zride',{b:b.id,x:b.x,y:b.y})};
/* blow: robot nổ; ngược lại robot tan lặng lẽ (Luca hết giờ cải trang) */
const eject=(S,b,blow)=>{const p=b.pil,x=b.x,y=b.y;b.pil=null;b.hp=p.hp;b.max=p.max+(b.sdN-p.sdN)*(b.I.seed?b.I.seed.v:0);b.r/=p.k;b.kn=p.kn;b.spd=p.spd;b.look=p.look;b.hunt6=false;b.mz=fresh();b.rx.part=0;b.rx.pT=0;
 b.bleed={};b.burn={};b.hot=b.brn=b.seal=b.poi9=b.bn9=b.charm=b.slam=b.slamI=null;b.stun=b.root=b.slowT=b.sil=b.frz=b.stone=b.slp=b.crk=b.launch=0;b.fly=b.air=b.haul=b.dash=null;b.lh=b.hp;b.hs=undefined;
 if(!blow)return;b.immune=Z.ejectSafe;for(const e of S.balls)if(e.lat&&e.lat.e===b)S.unlatch(e,'off');
 const e=S.near(b);S.e('zeject',{b:b.id,x,y});S.say(b,'NHẢY RA!');const n=b.nohl;b.nohl=S.t+1;boom(S,b,x,y);b.nohl=n;/* nổ robot không hút máu về Roxie */if(e){const[p,q]=dir(e,b);S.launch(b,p,q,2,.4)}};
const call=(S,b)=>{const X=b.rx,P=b.P;X.call=0;if(b.ev[2]===0){ride(S,b);return}X.part=0;X.pT=0;const a=S.rnd()*TAU,c=dcos(a),s=dsin(a),m=H.tzero.spd*b.spd/b.H.spd,v=SPEED*m;S.spawn(b,'tzero',b.x+c*110,b.y+s*110,{hp:(Z.autoHp+Z.hpUp*X.up)*Math.max(1,b.max/b.H.hp),dmg:b.dmg,spd:m,look:'tzeroA',hunt6:true,mz:fresh(),vx:c*v,vy:s*v});S.say(b,'T-ZERO, ĐI!');S.e('zride',{b:b.id,x:b.x,y:b.y})};
const CY=['TAY MÁY!','GIÁP NGỰC!','CHÂN PHẢN LỰC!'],plate=b=>b.P.plate+b.P.plateUp*b.rx.up;
const part=(S,b)=>{const X=b.rx,P=b.P;S.e('part10',{b:b.id,n:b.ev[2]===2?X.cy:X.part});
 if(b.ev[2]===2){if(X.cy<3){S.say(b,CY[X.cy]);if(++X.cy===2)X.pla=plate(b);if(X.cy===3)b.mz=fresh()}else if(X.mod<P.modMax){X.mod++;S.say(b,'ĐỘ THÊM!')}return}
 if(++X.part>=P.partN){X.part=P.partN;X.call=P.callT;b.immune=Math.max(b.immune,P.callT);S.say(b,'LẮP RÁP!')}};
/* ---- bộ chiêu T-Zero: B thân robot, o Roxie chủ ---- */
const ignite=(S,B,o,t)=>{const e=S.near(B);if(e)[B.mz.x,B.mz.y]=dir(B,e);B.mz.fl=t;B.mz.ft=0;S.e('zfire',{b:B.id,x:B.x,y:B.y})};
const flame=(S,B,o)=>{const m=B.mz,e=S.near(B);if(e)[m.x,m.y]=dir(B,e);m.fl-=DT;if((m.ft-=DT)>0)return;m.ft+=Z.fireTick;S.foes(B,q=>{if(!S.cone(B,q,Z.fireR,Z.fireDeg,m.x,m.y))return;S.hurt(q,B.dmg*Z.fireX,B,'cut',q.x-m.x*q.r,q.y-m.y*q.r);if(q.main)S.ignite(q,o,Z.burnV,Z.burnT)})};
const cool=m=>{for(const k of['ru','f2','lg'])if(m[k]>0)m[k]-=DT};
const robo=(S,B,o,T)=>{const m=B.mz;cool(m);if(m.fl>0){flame(S,B,o);return}m.f+=DT;if(m.f<T*o.cd)return;const e=S.near(B);if(e&&len(e.x-B.x,e.y-B.y)<Z.fireR+e.r*.5){m.f=0;ignite(S,B,o,Z.fireDur)}};
const rush=(S,B)=>{const e=S.near(B);if(!e)return false;const[x,y]=dir(B,e);S.launch(B,x,y,Z.rushM,Z.rushT);return true};
const botWall=(S,B,o)=>{const m=B.mz;if(o.ev[0]===1&&m.ru<=0&&rush(S,B)){m.ru=Z.rushCd;m.ch=true;S.say(B,'HÚC!')}else if(o.rx.cy>=3&&!o.pil&&B===o&&m.lg<=0&&rush(S,B))m.lg=o.P.legCd};
const botFoe=(S,B,o,e)=>{const m=B.mz;m.ch=false;
 if(o.ev[0]===0&&S.flowers.filter(f=>f.src===o.id).length<o.P.gearMax){const a=S.rnd()*TAU;S.dropGear(o,e.x,e.y);const f=S.flowers[S.flowers.length-1];f.vx=dcos(a)*430;f.vy=dsin(a)*430;f.k=S.t+.6;f.no10=S.t+.35}
 if(o.ev[0]===2&&m.f2<=0&&!e.dead){m.f2=Z.fireCd2;ignite(S,B,o,Math.max(m.fl,Z.fireDur))}};
const botBy=(S,B,o)=>{if(o.ev[1]!==0||++B.mz.by%S.bn(o,Z.stompN))return;S.say(B,'DẬM ĐẤT!');S.e('zstomp',{b:B.id,x:B.x,y:B.y,r:Z.stompR});S.area(B,B.x,B.y,Z.stompR,q=>S.stun(q,Z.stompStun))};
const punch=(S,B,e,f)=>{const[x,y]=dir(B,e);S.push(e,x,y,f,B);S.e('zpunch',{b:B.id,x:(B.x+e.x)/2,y:(B.y+e.y)/2,fx:x,fy:y})};
/* ================= ROXIE ================= */
const shots=(S,b,u)=>{const e=S.near(b),P=b.P;u.life=P.turLife;u.hp=u.max;S.e('focus',{b:u.id});if(e)for(let i=-1;i<2;i++){const q=S.at(u,e,{type:'shell',r:13,d:P.tur*(1+P.turUp*b.rx.up),home:e,life:2},780),c=dcos(i*.5),z=dsin(i*.5),x=q.vx;q.vx=x*c-q.vy*z;q.vy=x*z+q.vy*c}};
R.roxie={init(b,P){b.rx={part:0,pT:0,call:0,n:0,up:0,cy:0,mod:0,pla:0,plT:0,gd:0};b.mz=fresh();b.F=P.gearT-1},
 touch:(S,b)=>b.pil?Z.punch*(b.mz.ch?Z.rushX:1):(b.rx.cy>=1?b.P.armX:b.P.touch)*(b.mz.ch?Z.rushX:1),
 atk:(S,b,a)=>a*(1+b.P.modX*b.rx.mod),
 spd:(S,b)=>(1+b.P.gearSpd*b.gear)*(b.rx.cy>=3?1+b.P.legSpd:1),
 def(S,b,s,a){const X=b.rx;if(b.pil||!(X.pla>0))return a;X.pla-=a;S.e('ward',{b:b.id});if(X.pla<=0){X.pla=0;X.plT=b.P.plateT;S.e('zplate',{b:b.id,x:b.x,y:b.y})}return 0},
 tick(S,b,P,ev){const X=b.rx;b.F+=DT;if(b.F>=P.gearT){b.F=0;if(S.flowers.filter(f=>f.src===b.id).length<P.gearMax)S.dropGear(b)}
  for(const f of S.flowers)if(f.src===b.id&&!(f.no10>S.t)){const l=len(f.x-b.x,f.y-b.y);if(l<b.r+P.reach){S.flowers.splice(S.flowers.indexOf(f),1);b.gear=Math.min(P.gearMax,b.gear+1);b.c.pick++;S.e('pick',{b:b.id,x:f.x,y:f.y,g:1});
    if(++X.n%S.bn(b,P.gearN)===0&&ev[1]===2&&X.up<P.upMax){X.up++;S.say(b,'GIA CỐ!');if(b.pil){b.max+=Z.hpUp;b.hp+=Z.hpUp}for(const u of mine(S,b,'tzero')){u.max+=Z.hpUp;u.hp+=Z.hpUp}if(X.pla>0)X.pla+=P.plateUp}break}
   if(ev[0]===0&&!b.pil&&l<P.mag){f.x+=(b.x-f.x)/l*340*DT;f.y+=(b.y-f.y)/l*340*DT}}
  if(b.gear>=P.need){b.gear-=P.need;if(S.kids(b,'turret')<(ev[1]===1?2:1))S.turret(b);else{let o=null;for(const u of mine(S,b,'turret'))if(!u.sp10&&(!o||u.life<o.life))o=u;if(o)shots(S,b,o)}
   if(!alive(S,b))part(S,b);else{const u=b.pil?b:S.kid(b,'tzero');if(u&&u.hp<u.max){const v=Math.min(P.fixBot,u.max-u.hp);u.hp+=v;S.e('heal',{b:u.id,v});S.e('zfix',{b:u.id,x:u.x,y:u.y})}}}
  if(!alive(S,b)&&X.call<=0&&X.mod<P.modMax&&(X.pT+=DT)>=P.partT*b.cd){X.pT=0;part(S,b)}
  if(X.cy>=2&&X.pla<=0&&(X.plT-=DT)<=0){X.pla=plate(b);S.say(b,'GIÁP ĐẦY!')}
  if(b.pil)robo(S,b,b,Z.pilotFire);else{cool(b.mz);if(b.mz.fl>0)flame(S,b,b)}},
 post(S,b,P,ev){const X=b.rx;if(X.call>0&&!busy(b)){b.immune=Math.max(b.immune,.05);if((X.call-=DT)<=0)call(S,b)}
  const B=ev[1]!==1?null:full(b)?b:S.kid(b,'tzero');let i=0;for(const u of mine(S,b,'turret')){if(u.sp10)continue;if(B){if(!u.mt){u.mt=u.soft=true;u.r=G.BALL_R*.62;S.e('focus',{b:u.id})}const k=i++%2?1:-1;u.x=B.x+k*B.r*1.02;u.y=B.y-B.r*.42}else if(u.mt){u.mt=u.soft=false;u.r=G.BALL_R*u.H.size;inside(S,u)}}},
 wall(S,b,P,ev){if(!b.pil&&ev[0]===1){const e=S.near(b);if(e)S.at(b,e,{type:'shell',r:13,d:P.shell,home:e,life:2},780)}if(full(b))botWall(S,b,b)},
 foe(S,b,e,P,ev){if(b.pil)punch(S,b,e,Z.punchPush);else if(ev[0]===2&&!e.dead){const u=mine(S,b,'turret').find(u=>!u.sp10);if(u){u.sp10={e,t:1.2};u.soft=true;u.mt=false;S.say(b,'KHAI TÂM!');S.e('focus',{b:u.id})}}if(full(b))botFoe(S,b,b,e)},
 by(S,b){if(full(b))botBy(S,b,b)},
 unit(S,b,u){if(u.kind==='tzero')boom(S,b,u.x,u.y)},
 die(S,b){if(!b.pil)return false;eject(S,b,true);return true}};
/* ================= T-ZERO TỰ HÀNH ================= */
R.tzero={touch:(S,u)=>Z.autoPunch*(u.mz.ch?Z.rushX:1),
 tick(S,u){const o=u.own;if(o.dead){u.dead=true;return}u.dmg=o.dmg;robo(S,u,o,Z.fireT)},
 wall(S,u){botWall(S,u,u.own)},foe(S,u,e){punch(S,u,e,Z.punchPush);botFoe(S,u,u.own,e)},by(S,u){botBy(S,u,u.own)}};
/* ================= Ụ PHÁO ================= */
R.turret={tick(S,u,P){const m=u.sp10;if(!m)return;const e=m.e;m.t-=DT;u.life=Math.max(u.life,.5);const l=len(e.x-u.x,e.y-u.y);if(!e.dead&&m.t>0&&l>e.r+u.r){u.x+=(e.x-u.x)/l*1500*DT;u.y+=(e.y-u.y)/l*1500*DT;return}
  const o=u.own;u.dead=true;S.e('pop',{b:u.id,x:u.x,y:u.y});S.e('boom',{x:u.x,y:u.y,r:P.detR+40,c:'fire'});S.area(o,u.x,u.y,P.detR,q=>S.hurt(q,o.dmg*P.det,o,'boom'));if(!o.dead)o.gear=Math.min(P.gearMax,o.gear+2)}};
/* ================= hệ chung ================= */
{const hurt0=S.hurt,heal0=S.heal,un0=S.unmask9,steal0=S.steal9;
S.hurt=function(e,a,s,type,x,y){if(e.mt)return 0;
 if(type==='hit'&&a>0&&e.h==='roxie'&&!e.kind&&e.ev[2]===1&&!(e.immune>0)&&e.rx.gd<=this.t){const u=this.kid(e,'tzero');if(u&&len(u.x-e.x,u.y-e.y)<Z.guardR){e.rx.gd=this.t+Z.guardCd;this.say(u,'CHE CHẮN!');this.e('zguard',{b:e.id,x:u.x,y:u.y});return this.hurt(u,a,s,type,x,y)}}
 const v=hurt0.call(this,e,a,s,type,x,y);/* đòn của robot tự hành hút máu về cho Roxie */if(v>0&&s&&s.kind==='tzero'&&s.own.leech&&!s.own.kind&&!s.own.dead)this.heal(s.own,v*s.own.leech);return v};
/* robot chỉ sửa được bằng bánh răng; máu Roxie khóa trong lúc lái */
S.heal=function(b,v,w){if(b.pil||b.kind==='tzero')return;heal0.call(this,b,v,w)};
S.unmask9=function(b,txt){if(b.pil){this.e('zgone',{b:b.id,x:b.x,y:b.y});eject(this,b,false)}un0.call(this,b,txt)};
S.steal9=function(b,u,x,y){return u.mt||u.sp10?false:steal0.call(this,b,u,x,y)}}
/* cho phép thử: đưa thẳng Roxie lên robot */
G.ROX={ride,eject,part,call,Z};
})(typeof globalThis!=='undefined'?globalThis:self);
