/* Luật tướng đợt 9 + hệ mới: vật triệu hồi đổi phe (steal9), đoán trước đường bay (ahead9), cải trang (mask9).
   Tất định như sim.js: chỉ + - * / sqrt và S.rnd(). Các trường mới:
   e.poi9 độc thược dược · e.bn9 độc Tiêu Xương · e.nw9>t bị khóa dịch chuyển · e.am9>t nhận thêm sát thương
   u.pup9 chủ mới của vật bị cướp · u.org9 chủ gốc · b.sv9 Luca đang cải trang (nhớ thời gian còn lại và trạng thái cũ) */
(function(G){'use strict';
const S=G.Sim.prototype,DT=G.SIM_DT,GS=G.GS,R=G.RULE,H=G.HEROES,{dsin,dcos,len,clamp,segD}=G.MATH,TAU=6.283185307179586,SPEED=G.SPEED,{dir,late,inside,relaunch,free}=G.H8;
const spin=(x,y,a)=>{const c=dcos(a),s=dsin(a);return[x*c-y*s,x*s+y*c]};
const strip=e=>{e.ward=0;e.wardT=0;e.wardI=false;e.bubW=false};
/* đang bận làm việc khác, không dời đi được */
const busy=b=>b.lat||b.fly||b.air||b.haul||b.gh||b.dash||b.zs||b.box>0||b.cling>0||b.egg>0||b.wit;
/* ================= hệ dùng chung ================= */
const mir=(p,a,b)=>{const w=b-a,q=(p-a)/w,m=q-2*Math.floor(q/2);return a+w*(m>1?2-m:m)};
Object.assign(S,{
 /* bóng e sẽ ở đâu sau s giây nếu cứ bay thẳng và nảy tường */
 ahead9(e,s){if(e.fix||e.hold>this.t||e.root>s)return[e.x,e.y];const k=Math.max(0,s-Math.max(e.stun,e.root)),v=len(e.vx,e.vy),t=SPEED*e.spd,d=(t*k+(v-t)*k/(1+3.2*k))/v,q=clamp((this.t+s-6)/32,0,1)*300,lo=Math.max(this.lo,q)+e.r,hi=G.ARENA-lo;return[mir(e.x+e.vx*d,lo,hi),mir(e.y+e.vy*d,lo,hi)]},
 path9(e,s){const L=[[e.x,e.y]];for(let i=1;i<=12;i++)L.push(this.ahead9(e,s*i/12));return L},
 /* ---- vật triệu hồi đổi phe ---- */
 pups9(b){return this.balls.filter(u=>u.pup9===b&&!u.dead)},
 steal9(b,u,x,y){const o=u.own,P=b.P;if(!u.kind||u.dead||u.st9||u.team===b.team||!o||this.pups9(b).length>=pupMax(b))return false;
  u.st9=true;u.org9=o;u.oh9=o.h;u.pup9=b;u.team=b.team;u.pT9=u.kind==='okta'||u.kind==='tzero'?P.okT:pupLife(b);u.pair={};u.sw={};
  if(KEEPS[u.kind]){u.own=stand(b,o);if(u.life!==undefined)u.life=99;const e=this.near(u);if(u.kind==='pole')u.ch=1;if(e&&u.nx!==undefined&&u.kind==='gun'){const[p,q]=dir(u,e);u.nx=p;u.ny=q}}
  else{u.k9=u.kind;u.look=u.look||u.h;u.kind=u.h='pup9';u.H=H.pup9;u.own=b;u.P=P;u.fix=u.nt=u.soft=false;u.life=undefined;u.hold=0;u.hp=u.max=Math.min(u.max,P.shadHp);u.spd=u.H.spd;u.r=Math.max(u.r,G.BALL_R*u.H.size);relaunch(this,u)}
  if(x!==undefined){u.x=x;u.y=y;inside(this,u)}this.e('steal9',{b:b.id,u:u.id,x:u.x,y:u.y});return true},
 /* rối hết giờ hoặc vỡ: trả chỗ cho chủ gốc */
 unpup9(b,u,die){const o=u.org9,k=u.k9||u.kind;if(!die){if((k==='okta'||k==='tzero')&&o&&!o.dead&&o.h===u.oh9){u.own=o;u.team=o.team;u.pup9=null;u.org9=null;u.pair={};this.e('pop9',{b:u.id,x:u.x,y:u.y});return}u.dead=true;this.e('pop9',{b:u.id,x:u.x,y:u.y})}
  if(o&&!o.dead&&o.h===u.oh9&&BACK[k])BACK[k](this,o,u);if(b.h==='dahlia'&&!b.dead&&b.ev[1]===2&&++b.et9>=this.bn(b,b.P.eatN)){b.et9=0;this.heal(b,b.P.eat);b.ex9=Math.min(b.P.eatMax,b.ex9+b.P.eatX);this.say(b,'NUỐT KHÁN GIẢ!')}},
 /* ---- độc thược dược: đủ tầng thì nở, Câm Lặng và xé bóng nạn nhân ---- */
 poison9(b,e,n){const P=b.P;if(b.dead||b.h!=='dahlia'||e.dead||e.kind||e.immune>0||e.egg>0||e.cling>0)return;const m=e.poi9||(e.poi9={n:0,a:0});m.s=b;m.d=b.dmg*P.poiTick;m.t=b.ev[2]===1&&late(b,P.nightT)?P.poiT2:P.poiT;m.n=Math.min(P.poiMax,m.n+n);if(m.n<P.poiMax||e.sm9>this.t||e.firm>0)return;
  e.poi9=null;e.sm9=this.t+P.silT+P.silImm;const look=e.h;this.e('bloom9',{b:e.id,x:e.x,y:e.y});this.hurt(e,b.dmg*P.burstX,b,'boom');if(e.dead)return;if(e.sv9)this.unmask9(e,'LỘT MẶT NẠ!');this.hush9(e,P.silT);
  if(this.pups9(b).length<pupMax(b)){const a=this.rnd()*TAU,c=dcos(a),s=dsin(a);this.spawn(b,'pup9',e.x+c*e.r*2,e.y+s*e.r*2,{hp:P.shadHp,look,pup9:b,pT9:P.shadT,vx:c*SPEED,vy:s*SPEED})}
  if(b.ev[1]===1&&++b.bx9>=this.bn(b,P.boxN)&&free(e)&&!busy(e)){b.bx9=0;b.cb9={e,t:P.boxT,n:0};this.say(b,'TỦ KIẾM!');this.e('box9',{b:e.id})}},
 hush9(e,t){if(e.firm>0||e.immune>0)return;e.sil=Math.max(e.sil,t);e.dash=null;e.charge=0;e.hm9=this.t+t;this.say(e,'CÂM LẶNG')},
 /* ---- độc Tiêu Xương ---- */
 bone9(b,e,n){const P=b.P;if(b.h!=='galo'||e.dead||e.kind||e.immune>0||e.egg>0)return;const m=e.bn9||(e.bn9={n:0,a:0});m.s=b;m.d=b.dmg*P.boneTick;m.x=P.boneAmp;m.t=P.boneT;m.n=Math.min(P.bone,m.n+n)},
 /* ---- cải trang thành đối thủ ---- */
 mask9(b,e){const P=b.P,ev=b.ev,full=ev[2]===1;let h=e.sv9||e.h==='luca'?'classic':e.h;if(H[h].from)h=H[h].from;const t=full?P.maskT2:P.maskT,sv={t,T:t,mx:b.max,T0:b.T,C0:b.C,used:b.used},hp=b.hp,d=(P.dmg+H[h].P.dmg)/2+b.D;
  b.sv9=sv;this.morph(b,h,1);b.max=sv.mx;b.hp=hp;b.dmg=d+b.stud;if(b.rv9)b.used=b.phx=true;const f=full?1:P.maskRes;if(RES[h])RES[h](b,f);if(h==='aria')this.callOkta(b);this.e('mask9',{b:b.id,h,x:b.x,y:b.y});this.say(b,'CẢI TRANG!')},
 unmask9(b,txt){const sv=b.sv9,hp=b.hp;if(b.used&&!b.rv9||b.phx)b.rv9=true;b.sv9=null;this.morph(b,'luca',1);b.hp=Math.min(hp,b.max);b.T=sv.T0+sv.T-Math.max(0,sv.t);b.C=sv.C0;b.used=sv.used;b.phx=false;this.e('unmask9',{b:b.id,x:b.x,y:b.y});if(txt)this.say(b,txt)},
 step9(){for(const b of this.balls){if(b.dead||b.zs)continue;const p=b.poi9,q=b.bn9;
   if(p){p.t-=DT;p.a+=DT;if(p.a>=.5){p.a-=.5;this.hurt(b,p.n*p.d,p.s,'dot');if(b.dead)continue}if(p.t<=0)b.poi9=null}
   if(q){q.t-=DT;q.a+=DT;if(q.a>=.5){q.a-=.5;this.hurt(b,q.n*q.d,q.s,'dot');if(b.dead)continue}if(q.t<=0)b.bn9=null}
   if(b.sv9&&b.main&&(b.sv9.t-=DT)<=0&&(!busy(b)&&!b.im9&&!b.thr||b.sv9.t<-2&&b.egg<=0&&!b.wit))this.unmask9(b)}}
});
/* vật đổi phe mà vẫn làm việc cũ được; loại khác thành rối bay nảy */
const KEEPS={decoy:1,turret:1,monkey:1,ghost:1,mirror:1,mclone:1,pole:1,gun:1,trap:1,troop:1,oca:1,image:1,okta:1,tzero:1};
const BACK={okta(S,o){o.okT=o.ev[2]===1?o.P.okBack2:o.P.okBack},oca(S,o,u){R.raven.unit(S,o,{kind:'oca'})},troop(S,o,u){if(R.victoria.unit)R.victoria.unit(S,o,{kind:'troop',x:u.x,y:u.y})}};
const pupMax=b=>b.ev[2]===1&&late(b,b.P.nightT)?b.P.pupMax2:b.P.pupMax,pupLife=b=>b.ev[2]===1&&late(b,b.P.nightT)?b.P.pupT2:b.P.pupT;
/* người đứng tên: giữ số và ô tiến hóa của chủ cũ, nhưng ở phe và chỗ đứng của Dahlia */
const stand=(b,o)=>{const q=Object.assign({},o,{dmg:o.dmg*b.P.pupX,id:b.id,team:b.team,own:b,kind:'stand',pup9:b,main:false,I:{},items:[],leech:0,hype:-1e9,c:{},notes:[],wq:[1],hp:o.max,cr:0,undy:0,beast:0,poi9:null,bn9:null});for(const k of['x','y','vx','vy','dead','egg','zs'])Object.defineProperty(q,k,{get:()=>b[k],set(){},configurable:true});return q};
/* thanh tài nguyên khi cải trang: f phần đầy */
const nu=(b,f)=>{b.nu=100*f},nn=(b,f)=>{b.nn=100*f};
const RES={boran:nu,wukong:nu,ariston:nu,kazuki:nn,tsukiyo:nn,kip(b,f){b.pt=Math.floor(b.pt*f)},alice(b,f){b.hype=99*f},roxie(b,f){b.gear=Math.floor(b.P.gearMax*f)},caelus(b,f){b.pb9=100*f},galo(b,f){b.ds9=Math.floor(b.P.doseN*f)}};
{const post0=S.post5,hurt0=S.hurt,col0=S.collide,kids0=S.kids,die0=S.unitDie,drop0=S.drop,tp0=S.tp,launch0=S.launch,land0=S.land,soul0=S.soul,okta0=S.callOkta;
S.post5=function(){post0.call(this);this.step9()};
S.hurt=function(e,a,s,type,x,y){if(type!=='true'&&a>0){if(e.bn9)a*=1+e.bn9.x*e.bn9.n;if(e.am9>this.t)a*=1+e.ax9}const v=hurt0.call(this,e,a,s,type,x,y);if(v>0&&s&&s.pup9&&type!=='dot'&&!e.dead&&e.main&&!(e.pc9>this.t)){e.pc9=this.t+s.pup9.P.pupCd;this.poison9(s.pup9,e,s.pup9.P.pupPoi)};return v};
/* Dahlia chạm vật triệu hồi của địch: đổi phe thay vì va chạm */
S.collide=function(a,b){if(a.team!==b.team&&(a.kind||b.kind)){const d=a.kind?b:a,u=a.kind?a:b;if(d.h==='dahlia'&&!d.kind&&!u.st9&&u.kind!=='stand'&&len(a.x-b.x,a.y-b.y)<a.r+b.r&&this.act(d)&&!busy(d)&&!(d.stl9>this.t)&&this.steal9(d,u)){d.stl9=this.t+d.P.stealCd;return}}col0.call(this,a,b)};
S.kids=function(b,k){let n=kids0.call(this,b,k);for(const u of this.balls)if(u.org9===b&&!u.dead&&(u.k9||u.kind)===k)n++;return n};
S.unitDie=function(u){const b=u.pup9;if(!b){die0.call(this,u);return}if(u.kind==='decoy'||u.kind==='mirror')die0.call(this,u);else this.e('pop',{b:u.id,x:u.x,y:u.y});this.unpup9(b,u,true)};
S.drop=function(b){for(const u of this.balls)if(u.pup9===b&&!u.dead)this.unpup9(b,u,false);this.proj=this.proj.filter(p=>p.src.pup9!==b);for(const e of this.balls){if(e.poi9&&e.poi9.s===b)e.poi9=null;if(e.bn9&&e.bn9.s===b)e.bn9=null}drop0.call(this,b)};
S.tp=function(b,x,y){if(b.nw9>this.t){this.say(b,'BỊ KHÓA!');return}tp0.call(this,b,x,y)};
S.launch=function(b,x,y,m,t){if(b.nw9>this.t)return;launch0.call(this,b,x,y,m,t)};
S.land=function(b){if(b.h!=='theron'){land0.call(this,b);return}const P=b.P,e=b.air.e;b.air=null;this.e('boom',{x:b.x,y:b.y,r:P.jumpR+30,c:'steel'});this.area(b,b.x,b.y,P.jumpR,q=>{b.pair[q.id]=q.pair[b.id]=this.t+.3;this.hurt(q,b.dmg*P.jumpX,b,'big');if(!q.dead)this.slow(q,P.jumpSl,1.5)});const[x,y]=dir(e,b);b.vx=x*SPEED*b.spd;b.vy=y*SPEED*b.spd};
/* thiếu nữ do Luca đóng: Ô Uế không tăng, không hóa phù thủy */
S.soul=function(b){if(b.sv9){b.ou=0;b.lh=b.hp;return}soul0.call(this,b)};
S.callOkta=function(b){for(const u of this.balls)if(u.org9===b&&!u.dead&&u.kind==='okta')return;okta0.call(this,b)}}
/* ================= JACK ================= */
const roll=(S,b,min)=>{const P=b.P,ev=b.ev;let f=1+Math.floor(S.rnd()*6);if(ev[2]===1&&late(b,P.leadT)&&f<3)f=3+Math.floor(S.rnd()*4);if(min)f=Math.max(min,f);b.fc9=f;b.mag=P.mag;b.sh9=0;b.ld9=0;b.fp9=false;b.cx9=1;S.e('dice9',{b:b.id,f});
 if(ev[0]===1){if(f>=4)b.cx9=1+b.cp9*P.chipX;b.cp9=0}if(f===1&&!min)b.hp=Math.max(1,b.hp-P.f1Cost);
 if(ev[1]===2){if(f>=4){if(++b.sk9>=P.streakN){b.sk9=0;b.sx9=Math.min(P.streakMax,b.sx9+P.streak);S.say(b,'CHUỖI ĐỎ!')}}else b.sk9=0}
 b.ft9=ev[1]===0&&++b.fn9%S.bn(b,P.fateN)===0?Math.floor(S.rnd()*P.mag):-1};
const dice=(S,b,x,y,w)=>{const P=b.P,f=b.hs9>0?6:b.fc9,i=b.sh9++,o=b.r+14,fate=i===b.ft9;let L=[0],d=[0,P.f1,P.f2,P.f3,P.f4,P.f5,P.f6][f],q={f,r:9},v=1100;
 if(f===1)q.r=7;if(f===2)L=[-11,11];if(f===3)q.ric=P.f3N;if(f===4)q.on=(S,p,e)=>{S.e('boom',{x:p.x,y:p.y,r:100,c:'fire'});S.area(b,p.x,p.y,75,k=>S.hurt(k,b.dmg*P.f4Boom*p.d/P.f4,b,'boom'));return false};if(f===5){q.r=14;q.push=P.f5Push;v=960}if(f===6){q.r=12;if(i===0||b.mag<=1&&!(b.hs9>0))q.st=P.f6Stun}
 if(fate){d=P.fateX;L=[0];q={f:7,r:17,st:P.fateStun,push:300};b.ft9=-1;S.say(b,'VIÊN ĐỊNH MỆNH!')}
 for(const k of L)S.shoot(b,Object.assign({type:'dice9',x:b.x+x*o-y*k,y:b.y+y*o+x*k,vx:x*v,vy:y*v,d:d*b.cx9*(1+b.sx9)*(w||1)},q))};
R.jack={init(b,P){b.fc9=0;b.mag=0;b.ld9=.05;b.F=.3;b.sh9=0;b.cp9=0;b.cx9=1;b.sk9=0;b.sx9=0;b.fn9=0;b.ft9=-1;b.fa9=0;b.hs9=0},
 tick(S,b,P,ev){const e=S.near(b);if(b.fa9>0)b.fa9-=DT;if(b.hs9>0)b.hs9-=DT;if(ev[2]===0&&b.C>=P.houseT*b.cd){b.C=0;b.hs9=P.houseDur;S.say(b,'NHÀ CÁI TRẢ THƯỞNG!');S.e('dice9',{b:b.id,f:6})}
  if(b.ld9>0&&(b.ld9-=DT)<=0)roll(S,b);if(!e)return;const[x,y]=dir(b,e);b.ax=x;b.ay=y;b.F-=DT;if(b.F>0||b.mag<=0&&!(b.hs9>0))return;b.F=P.rate;dice(S,b,x,y);if(!(b.hs9>0)&&--b.mag<=0)b.ld9=P.reload},
 wall(S,b,P,ev){if(ev[0]===1&&b.cp9<P.chipMax&&b.hp>P.chipCost+1){b.hp-=P.chipCost;b.cp9++;S.e('chip9',{b:b.id})}},
 foe(S,b,e,P,ev){if(ev[0]===0&&b.fa9<=0&&b.mag>0&&!e.dead){b.fa9=P.fanCd;const[x,y]=dir(b,e),n=b.mag;S.say(b,'QUẠT CÒ!');for(let i=0;i<n;i++){const[p,q]=spin(x,y,(i-(n-1)/2)*.2);dice(S,b,p,q,P.fanX);b.mag=n-1-i}roll(S,b)}
  if(ev[0]===2&&!b.fp9&&b.mag>0&&b.fc9<6){b.fp9=true;b.fc9++;S.e('dice9',{b:b.id,f:b.fc9});S.say(b,'TAY BỊP!')}},
 by(S,b,e,P,ev){if(ev[1]===1&&b.c.by%S.bn(b,P.rerollN)===0){roll(S,b,b.fc9);S.say(b,'GỠ GẠC!')}},
 die(S,b){if(b.ev[2]!==2||b.used)return false;b.used=true;const f=1+Math.floor(S.rnd()*6);S.e('dice9',{b:b.id,f});if(f===1){S.say(b,'THUA CƯỢC!');return false}b.hp=b.max*f*b.P.lifePct;b.bleed={};b.burn={};b.hot=b.brn=null;b.stun=0;b.immune=.8;S.say(b,'MẠNG THỨ HAI!');return true}};
/* ================= CLINT ================= */
const blast=(S,b,e)=>{const P=b.P,ev=b.ev,[x,y]=dir(b,e),dr=b.dr9>0,tw=!dr&&ev[1]===0&&b.hN9>=S.bn(b,P.twinN);let hit=false,near=false;if(dr)b.dr9--;else b.mag-=tw?Math.min(2,b.mag):1;b.gp9=.32;b.ax=x;b.ay=y;const Q=dr?P.dragR:P.range,deg=dr?90:P.cone;
 S.e('blast9',{b:b.id,x:b.x,y:b.y,fx:x,fy:y,r:Q,deg,k:dr?2:tw?1:0});if(tw){b.hN9=0;S.say(b,'HAI NÒNG!')}
 S.foes(b,q=>{if(!S.cone(b,q,Q-q.r,deg,x,y))return;const l=len(q.x-b.x,q.y-b.y),cl=l<P.near;let m=dr?P.dragX:cl?P.nearX:l<P.mid?P.midX:P.farX;if(tw)m*=P.twinX;const[u,v]=dir(b,q);if(S.shielded(q,-u,-v)){m*=.5;S.e('block',{b:q.id,x:q.x,y:q.y})}if(q.main){hit=true;if(cl)near=true}const slug=cl&&ev[1]===2&&b.sN9>=P.slugN&&q.main;if(slug){strip(q);b.sN9=-1;S.say(b,'CHÌ NẶNG!')}
  S.hurt(q,b.dmg*m,b,'proj',q.x-u*q.r,q.y-v*q.r);if(q.dead)return;S.push(q,u,v,dr?P.dragPush:P.push,b);if(slug)S.stun(q,P.slugStun);if(dr)S.ignite(q,b,P.fireV,P.fireT);if(ev[2]===2&&S.t>6)q.slam={s:b,t:S.t+.7,x:P.edgeX}});
 if(hit&&!tw)b.hN9++;if(near)b.sN9++;S.launch(b,-x,-y,P.recoil,P.recoilT*(tw?2:1));b.rc9=true};
R.clint={init(b,P){b.mag=P.mag;b.ld9=0;b.gp9=.4;b.hN9=0;b.sN9=0;b.bt9=0;b.dr9=0;b.rc9=false;b.ax=b.team?-1:1;b.ay=0},
 tick(S,b,P,ev){if(b.gp9>0)b.gp9-=DT;if(b.bt9>0)b.bt9-=DT;if(b.mag<P.mag){b.ld9+=DT;if(b.ld9>=(ev[2]===1&&late(b,P.quickT)?P.load2:P.load)){b.ld9=0;b.mag++;S.e('load9',{b:b.id})}}else b.ld9=0;
  if(ev[2]===0&&b.C>=P.dragT*b.cd){b.C=0;b.dr9=P.mag;S.say(b,'HƠI THỞ RỒNG!')}
  const e=S.near(b);if(!e)return;const l=len(e.x-b.x,e.y-b.y);if((b.mag>0||b.dr9>0)&&b.gp9<=0&&l<(b.dr9>0?P.dragR:P.range))blast(S,b,e);else if(b.launch<=0||l<P.range){const[x,y]=dir(b,e);b.ax=x;b.ay=y}},
 wall(S,b,P,ev,nx,ny){const e=S.near(b);if(!e)return;const l=len(e.x-b.x,e.y-b.y),[x,y]=dir(b,e);if(b.rc9&&ev[0]===2){b.rc9=false;S.launch(b,x,y,1.5,.5);return}b.rc9=false;if(b.mag<=0||l<P.range)return;b.mag--;S.launch(b,x,y,P.zip,clamp(l/1100,.2,.8));S.e('zip9',{b:b.id,x:b.x-nx*b.r,y:b.y-ny*b.r,fx:-x,fy:-y});
  if(ev[0]===1)S.zone(b,{k:'fire9',r:P.fireR,t:P.fireT,T:P.fireT,fn:(S,z)=>S.foes(b,q=>{if(len(q.x-z.x,q.y-z.y)<z.r+q.r*.4)S.ignite(q,b,P.fireV,1.5)})})},
 foe(S,b,e,P,ev){if(ev[0]!==0||b.bt9>0||e.dead)return;b.bt9=P.buttCd;const[x,y]=dir(b,e);S.e('butt9',{b:b.id,x:(b.x+e.x)/2,y:(b.y+e.y)/2});S.hurt(e,b.dmg*P.buttX,b,'big');if(!e.dead)S.stun(e,P.buttStun);b.mag=Math.min(P.mag,b.mag+1)},
 by(S,b,e,P,ev){if(ev[1]===1&&b.c.by%S.bn(b,P.shellN)===0){S.say(b,'VỎ ĐẠN!');S.stun(e,P.shellStun);S.e('butt9',{b:e.id,x:e.x,y:e.y});b.mag=P.mag}}};
/* ================= THERON ================= */
const rushCd=b=>(b.ev[2]===2?b.P.rushCd2:b.P.rushCd),gap9=(b,e)=>b.r+e.r+30;
const spLen=(S,b)=>b.P.spLen*(b.lg9>S.t?b.P.longX:1)*GS*(b.I.chainx?b.I.chainx.x:1);
const endRush=(S,b,e)=>{b.im9=null;b.ru9=0;b.hold=e.hold=0;b.pair[e.id]=e.pair[b.id]=S.t+.4;b.sw[e.id*10]=S.t+.6};
const pinned=(S,b,e,m)=>{const P=b.P,ev=b.ev,brk=ev[1]===0&&b.pn9>=S.bn(b,P.breakN),cr=ev[1]===2&&b.cw9>=S.bn(b,P.crossN)&&!m.cr;S.e('pin9',{b:e.id,x:e.x+m.x*e.r,y:e.y+m.y*e.r});if(brk){b.pn9=0;strip(e);S.say(b,'PHÁ PHALANX!')}else b.pn9++;
 endRush(S,b,e);S.hurt(e,b.dmg*P.pinX*(brk?P.breakX:1),b,'big');e.slam=null;const v=SPEED*b.spd;b.vx=-m.x*v;b.vy=-m.y*v;if(e.dead)return;S.stun(e,P.pinStun);
 if(cr&&free(e)){b.cw9=0;S.say(b,'ỦI LIÊN TƯỜNG!');b.x=e.x;b.y=e.y;b.im9={e,t:1.4,x:-m.x,y:-m.y,cr:true}}};
R.theron={init(b,P){b.fx=b.team?-1:1;b.fy=0;b.im9=null;b.ru9=P.rushCd-1;b.lg9=0;b.pn9=0;b.cw9=0;b.sp9=0;b.co9=null},
 arms(S,b){if(b.im9)return[];const L=b.r+spLen(S,b),x=b.fx,y=b.fy;return[{i:0,w:9,c:x,s:y,x0:b.x+x*b.r,y0:b.y+y*b.r,x1:b.x+x*L,y1:b.y+y*L}]},
 armHit(S,b,e,A,P,ev){const v=S.hurt(e,b.dmg*P.stab,b,'sword',A.x1,A.y1);S.e('tip',{b:b.id,x:A.x1,y:A.y1,c:'steel'});if(e.dead||!v)return;if(ev[0]===0)b.co9={e,n:P.comboN,t:.12};
  if(b.ru9<rushCd(b)*b.cd||!free(e)||busy(e)||busy(b)||e.I.grease||e.hold>S.t||S.shielded(e,-A.c,-A.s)){if(e.I.grease&&b.ru9>=rushCd(b)*b.cd)S.say(e,'TRƠN TUỘT!');S.push(e,A.c,A.s,170,b);return}
  b.im9={e,t:P.rushT,x:b.fx,y:b.fy};b.launch=0;S.say(b,'XUNG PHONG!');S.e('dash',{b:b.id,big:true})},
 tick(S,b,P,ev){if(!b.im9){S.turn(b,b.vx,b.vy,900);b.ru9+=DT}if(b.sp9>0)b.sp9-=DT;const c=b.co9;if(c&&(c.t-=DT)<=0){c.t=.12;if(c.e.dead||len(c.e.x-b.x,c.e.y-b.y)>b.r+spLen(S,b)+c.e.r+50||--c.n<0)b.co9=null;else{const[x,y]=dir(b,c.e);S.e('thrust',{b:b.id,x:b.x,y:b.y,x2:c.e.x,y2:c.e.y});S.hurt(c.e,b.dmg*P.comboX,b,'sword',c.e.x-x*c.e.r,c.e.y-y*c.e.r)}}
  if(ev[2]===0&&b.C>=P.rainT*b.cd){const e=S.near(b);if(e){b.C=0;S.say(b,'MƯA THƯƠNG!');const D=P.rainWarn+P.rainDur;S.zone(b,{k:'rain9',x:e.x,y:e.y,r:P.rainR,t:D,T:D,w9:P.rainWarn,n:0,fn:(S,z)=>{if(z.T-z.t<z.w9)return;z.n-=DT;if(z.n>0)return;z.n=P.rainTick;S.e('rain9',{x:z.x,y:z.y,r:z.r});S.area(b,z.x,z.y,z.r-20,q=>{S.hurt(q,b.dmg*P.rainX,b,'boom');if(!q.dead&&!z.a[q.id]){z.a[q.id]=1;if(free(q))q.root=Math.max(q.root,P.rainRoot)}})}})}}},
 post(S,b,P,ev){const m=b.im9;if(!m)return;const e=m.e;if(b.stun>0||busy(b)||e.dead||!free(e)||busy(e)){endRush(S,b,e);return}
  m.t-=DT;const v=SPEED*b.spd*P.rushSpd,g=gap9(b,e);b.x+=m.x*v*DT;b.y+=m.y*v*DT;inside(S,b);e.x=b.x+m.x*g;e.y=b.y+m.y*g;b.fx=m.x;b.fy=m.y;b.hold=e.hold=S.t+.03;b.vx=m.x*v;b.vy=m.y*v;e.vx=m.x*SPEED;e.vy=m.y*SPEED;if(ev[2]===2)b.firm=Math.max(b.firm,.05);
  const x=clamp(e.x,S.lo+e.r,S.hi-e.r),y=clamp(e.y,S.lo+e.r,S.hi-e.r),K=S.cage;let w=x!==e.x||y!==e.y;e.x=x;e.y=y;if(K&&K.in.includes(e.id)&&len(e.x-K.x,e.y-K.y)+e.r>K.r)w=true;
  if(w){b.x=e.x-m.x*g;b.y=e.y-m.y*g;inside(S,b);pinned(S,b,e,m)}else if(m.t<=0){endRush(S,b,e);S.push(e,m.x,m.y,P.toss,b);e.slam={s:b,t:S.t+.5,x:.4}}},
 wall(S,b,P,ev){if(ev[0]===1)b.lg9=S.t+P.longT;b.cw9++},
 foe(S,b,e,P,ev){if(ev[0]===2&&b.sp9<=0){b.sp9=P.sweepCd;S.say(b,'QUÉT CHÂN!');S.e('ringcut',{x:b.x,y:b.y,r:P.sweepR,c:'steel'});S.area(b,b.x,b.y,P.sweepR,q=>{S.hurt(q,b.dmg*P.sweepX,b,'sword');if(!q.dead)S.stun(q,P.sweepStun)})}},
 by(S,b,e,P,ev){if(ev[1]===1&&b.c.by%S.bn(b,P.jumpN)===0&&!b.im9&&!e.dead&&!busy(b)){S.say(b,'CHỐNG THƯƠNG!');S.jump(b,e,P.jumpT)}},
 def(S,b,s,a,type){if(b.ev[2]!==1||!s||!late(b,b.P.wallT)||type==='dot'||type==='storm')return a;const[x,y]=dir(b,s);return x*b.fx+y*b.fy>.3?a*(1-b.P.wallRed):a}};
/* ================= CAELUS ================= */
const ring=(S,b,e,s,x,y)=>{const q=x===undefined?S.ahead9(e,s):[x,y];b.rg9.push({x:q[0],y:q[1],t:s,T:s,e,p:x===undefined?S.path9(e,s):[],r:b.P.predR*(b.ev[2]===1?1+Math.min(b.P.dataMax,b.P.data*Math.floor(b.T/b.P.dataT/b.cd)):1)});S.e('ring9',{b:b.id,x:q[0],y:q[1]})};
const prob=(b,v)=>{b.pb9=clamp(b.pb9+v,0,100)};
R.caelus={init(b){b.rg9=[];b.pb9=0;b.pT9=1.2;b.sh9=0;b.sc9=0;b.gr9=0},
 tick(S,b,P,ev){if(b.sh9>0)b.sh9-=DT;if(b.sc9>0)b.sc9-=DT;const e=S.near(b);if(!e)return;
  if((b.pT9+=DT)>=P.predT*b.cd&&!e.kind){b.pT9=0;if(b.pb9>=100){b.pb9=0;S.say(b,'XÁC SUẤT 100%!');for(const s of[P.triA,P.ahead,P.triB])ring(S,b,e,s)}else ring(S,b,e,P.ahead)}
  if(ev[2]===0&&b.C>=P.revT*b.cd&&free(e)&&!busy(e)&&e.main){b.C=0;S.say(b,'NGHỊCH ĐẢO!');S.rewind(e,P.revBack,false);ring(S,b,e,P.revWarn,e.x,e.y)}},
 post(S,b,P,ev){for(const q of b.rg9){q.x=clamp(q.x,S.lo+20,S.hi-20);q.y=clamp(q.y,S.lo+20,S.hi-20);if((q.t-=DT)>0)continue;let ok=false;S.foes(b,e=>{if(e.air||e.gh||e.soft||len(e.x-q.x,e.y-q.y)>q.r+e.r*.25)return;const v=S.hurt(e,b.dmg*P.hitX,b,'boom',e.x,e.y);if(!e.main)return;ok=true;if(!e.dead&&v){S.stun(e,P.hitStun);S.itemFoe(b,e)}});
   S.e('pred9',{b:b.id,x:q.x,y:q.y,r:q.r,ok});prob(b,ok?P.probHit:P.probMiss);if(!ok)continue;S.say(b,'ĐOÁN ĐÚNG!');if(ev[1]===0&&++b.gr9>=P.gridN){b.gr9=0;S.zone(b,{k:'grid9',x:q.x,y:q.y,r:q.r+15,t:P.gridT,T:P.gridT,fn:(S,z)=>S.foes(b,e=>{if(e.fix||len(e.x-z.x,e.y-z.y)>z.r+e.r*.4)return;S.slow(e,P.gridSl,.2);e.nw9=S.t+.1;e.launch=0;if(!(z.a[e.id]>S.t)){z.a[e.id]=S.t+.5;S.hurt(e,b.dmg*P.gridX,b,'cut')}})})}}
  if(b.rg9.some(q=>q.t<=0))b.rg9=b.rg9.filter(q=>q.t>0)},
 wall(S,b,P,ev){if(ev[0]===0)for(const q of b.rg9)if(!q.m&&!q.e.dead&&q.p.length){q.m=1;const z=S.ahead9(q.e,q.t);q.x=z[0];q.y=z[1];q.p=S.path9(q.e,q.t);S.e('ring9',{b:b.id,x:q.x,y:q.y})}
  if(ev[1]===1&&b.c.wall%S.bn(b,P.rayN)===0){const e=S.near(b);if(!e)return;const L=S.path9(e,.8);S.say(b,'PHÂN RÃ!');S.e('ray9',{b:b.id,L:[[b.x,b.y],...L]});S.foes(b,q=>{for(let i=1;i<L.length;i++)if(segD(q.x,q.y,L[i-1][0],L[i-1][1],L[i][0],L[i][1])<q.r+10){strip(q);S.hurt(q,b.dmg*P.rayX,b,'big');return}})}},
 foe(S,b,e,P,ev){if(ev[0]===1&&b.sc9<=0){b.sc9=P.shCd;b.sh9=P.shT;S.say(b,'PHẢN XẠ!')}if(ev[0]===2&&b.rg9.length&&!e.dead){const q=b.rg9[0],l=len(q.x-e.x,q.y-e.y);e.vx*=.4;e.vy*=.4;S.push(e,(q.x-e.x)/l,(q.y-e.y)/l,P.nudge,b)}},
 block(S,b){if(b.sh9>0){prob(b,b.P.shProb);return true}return false},
 by(S,b,e,P,ev){if(ev[1]===2&&b.c.by%S.bn(b,P.selfN)===0){S.say(b,'TÍNH LẠI!');S.rewind(b,P.selfT,true)}},
 after(S,b,P,ev){if(ev[2]===2&&!b.used&&b.hp<b.max*P.bootAt){b.used=true;S.say(b,'KHỞI ĐỘNG LẠI!');const h=S.past(b,P.bootT)[2];S.rewind(b,P.bootT,false);S.heal(b,Math.min(b.max*P.bootMax,Math.max(0,h-b.hp)));b.immune=Math.max(b.immune,.3)}}};
/* ================= GALO ================= */
const wake=(S,b)=>{b.bs9=b.P.beastT;b.ds9=0;b.r*=b.P.beastSize;b.look='galoB';inside(S,b);S.say(b,'QUÁ LIỀU!');S.e('wake9',{b:b.id})};
const biteX=b=>b.ev[0]===2?b.P.biteX2:b.P.biteX,biteAt=b=>b.ev[0]===2?b.P.biteN2:b.P.bone;
R.galo={init(b){b.vT9=1;b.ds9=0;b.bs9=0;b.vn9=0;b.bi9=0;b.gb9=false;b.hv9=false;b.ev9=false},
 spd:(S,b)=>b.bs9>0?1+b.P.beastSpd:1,
 tick(S,b,P,ev){if(ev[2]===1&&!b.ev9&&late(b,P.foreverT)){b.ev9=true;if(!(b.bs9>0))wake(S,b);S.say(b,'CHIMERA!')}
  if(b.ev9)b.bs9=1;else if(b.bs9>0&&(b.bs9-=DT)<=0){b.r/=P.beastSize;b.look=undefined;S.slow(b,P.crashSl,P.crashT);S.say(b,'VÃ THUỐC…');S.e('crash9',{b:b.id})}
  if(ev[2]===0&&b.C>=P.plagueT*b.cd){const e=S.near(b);if(e){b.C=0;S.say(b,'ĐẠI DỊCH!');S.zone(b,{k:'plague9',x:e.x,y:e.y,r:P.plagueR,t:P.plagueDur,T:P.plagueDur,fn:(S,z)=>S.foes(b,q=>{if(!q.main||len(q.x-z.x,q.y-z.y)>z.r)return;z.a[q.id]=(z.a[q.id]||0)+DT;if(z.a[q.id]>=1){z.a[q.id]=0;S.bone9(b,q,P.bone)}})})}}
  if(b.bs9>0)return;if((b.vT9+=DT)<P.vialT)return;const e=S.near(b);if(!e)return;b.vT9=0;const st=ev[1]===2&&++b.vn9%(S.bn(b,P.strongN)+1)===0,k=st?P.strongK:1,c=st?P.strongCost:P.vialCost;if(b.hp>P.vialSafe)b.hp-=c;
  S.at(b,e,{type:'vial9',r:st?17:13,d:P.vialX,k9:k,on:(S,p,q)=>{if(q&&q.main)S.bone9(b,q,k);S.e('splash9',{x:p.x,y:p.y,k});return false}},840);if(++b.ds9>=P.doseN)wake(S,b)},
 dmg(S,b,e,d,P){if(!(b.bs9>0))return d;b.gb9=!!(e.main&&e.bn9&&e.bn9.n>=biteAt(b));if(b.gb9&&b.ev[0]===2)strip(e);return b.dmg*(b.gb9?biteX(b):P.clawX)},
 foe(S,b,e,P,ev){if(b.gb9){b.gb9=false;S.e('bite9',{b:e.id,x:e.x,y:e.y});S.say(b,'NGOẠM!');if(!b.ev9)S.heal(b,b.dmg*biteX(b)*P.biteHeal*(b.hv9?2:1));b.hv9=false;if(e.dead)return;e.bn9=null;if(ev[1]===1&&++b.bi9>=P.slamN){b.bi9=0;S.say(b,'QUĂNG QUẬT!');S.e('slam',{b:e.id,x:e.x,y:e.y});S.hurt(e,b.dmg*P.slamX,b,'big');if(!e.dead)S.stun(e,P.slamStun)}}
  else if(b.bs9>0)S.bone9(b,e,1);if(ev[0]===0&&!e.dead)S.bone9(b,e,1)},
 wall(S,b,P,ev){if(ev[0]===1)S.zone(b,{k:'acid9',r:P.poolR,t:P.poolT,T:P.poolT,fn:(S,z)=>S.foes(b,q=>{if(q.fix||len(q.x-z.x,q.y-z.y)>z.r+q.r*.4)return;S.slow(q,P.poolSl,.2);if(!((b.pl9||(b.pl9={}))[q.id]>S.t)){b.pl9[q.id]=S.t+1;S.bone9(b,q,1)}})})},
 by(S,b,e,P,ev){if(ev[1]!==0||b.c.by%S.bn(b,P.smokeN))return;S.say(b,'KHÓI ĐỘC!');S.zone(b,{k:'smoke9',r:P.smokeR,t:P.smokeT,T:P.smokeT,fn:(S,z)=>S.foes(b,q=>{if(!q.main||len(q.x-z.x,q.y-z.y)>z.r+q.r*.3)return;S.blind(q,.3);if(!z.a[q.id]){z.a[q.id]=1;S.bone9(b,q,P.smokeK)}})});const[x,y]=dir(e,b);S.launch(b,x,y,2,.35)},
 die(S,b){if(b.ev[2]!==2||b.used||!(b.bs9>0))return false;b.used=true;b.hp=b.P.undying;b.immune=1;b.hv9=true;b.bleed={};b.burn={};b.hot=b.brn=null;b.stun=0;S.say(b,'BẤT TỬ!');S.e('wake9',{b:b.id});return true}};
/* ================= DAHLIA ================= */
const ILL={decoy:1,mirror:1,mclone:1,image:1,ghost:1};
R.dahlia={init(b){b.bx9=0;b.et9=0;b.ex9=0;b.rb9=0;b.cb9=null;b.en9=0},
 atk:(S,b,a)=>a*(1+b.ex9),
 dmg(S,b,e,d,P){return e.mk6>S.t&&e.main?d*P.markX:d},
 foe(S,b,e,P,ev){if(e.dead||e.kind)return;S.poison9(b,e,ev[0]===0?P.tag2:1);if(ev[0]===1&&b.rb9<=0){b.rb9=P.robCd;S.hurt(e,P.robHp,b,'cut');S.heal(b,P.robHp);if(e.dead)return;if(e.ward>0){b.ward+=e.ward;b.wardT=Math.max(b.wardT,6);strip(e);S.say(b,'CƯỚP VAI!')}else{S.slow(e,P.robSpd,P.robT);b.haste=P.robT;b.hasteM=1+P.robSpd}S.e('rob9',{b:b.id,x:e.x,y:e.y})}},
 wall(S,b,P,ev){if(ev[0]!==2)return;const e=S.near(b);if(!e)return;let n=0;for(const u of S.pups9(b))if(!u.fix){n++;S.launch(u,e.x-u.x,e.y-u.y,P.yankM,P.yankT)}if(n)S.say(b,'GIẬT DÂY!')},
 by(S,b,e,P,ev){if(ev[1]!==0||b.c.by%S.bn(b,P.subN))return;let u=S.pups9(b).filter(q=>!q.gh&&!q.haul)[0];if(!u){u=S.balls.filter(q=>q.team!==b.team&&ILL[q.kind]&&!q.dead)[0];if(u)S.steal9(b,u)}if(!u)return;const x=b.x,y=b.y;S.e('blink',{b:b.id,x,y});S.swap(b,u);S.say(b,'THẾ MẠNG!');S.e('boom',{x,y,r:P.subR+20,c:'magic'});S.area(b,x,y,P.subR-20,q=>S.poison9(b,q,P.subK))},
 tick(S,b,P,ev){if(b.rb9>0)b.rb9-=DT;if(b.en9>0)b.en9-=DT;const e=S.near(b);
  if(ev[2]===0&&b.C>=P.stageT*b.cd&&e){b.C=0;S.say(b,'SÂN KHẤU CHẾT CHÓC!');const M=S.balls[b.team?0:1];if(M&&!M.dead)S.hush9(M,P.stageSil);const c=e.main?e:M;S.zone(b,{k:'curtain9',x:c.x,y:c.y,r:P.stageR,t:P.stageDur,T:P.stageDur,n:0,fn:(S,z)=>{if(z.n>=3)return;for(const u of S.balls)if(z.n<3&&u.team!==b.team&&u.kind&&!u.dead&&!u.st9){const a=TAU*z.n/3+z.x;if(!S.steal9(b,u,z.x+dcos(a)*z.r*.55,z.y+dsin(a)*z.r*.55))return;z.n++}}})}
  if(ev[2]===2&&b.en9<=0)for(const q of S.balls)if(q.main&&q.team!==b.team&&!q.dead&&q.poi9&&q.poi9.n>=P.endNeed&&q.hp<q.max*P.endAt){const L=S.pups9(b);if(!L.length)break;b.en9=P.endCd*b.cd;S.say(b,'HẠ MÀN!');for(const u of L){S.e('fin9',{x:u.x,y:u.y,x2:q.x,y2:q.y});S.unpup9(b,u,u.kind==='okta'?false:false);S.hurt(q,b.dmg*P.endX,b,'boom');if(q.dead)break}break}},
 post(S,b,P){for(const u of S.pups9(b))if((u.pT9-=DT)<=0)S.unpup9(b,u,false);const c=b.cb9;if(!c)return;const e=c.e;c.t-=DT;if(e.dead||!free(e)||busy(e)){b.cb9=null;return}e.hold=S.t+.03;e.sil=Math.max(e.sil,.05);e.cab9=S.t+.05;const n=Math.floor((P.boxT-c.t)/(P.boxT/4));if(n>c.n&&c.n<3){c.n++;S.e('sword9',{b:e.id,n:c.n});S.hurt(e,b.dmg*P.boxX,b,'sword')}if(c.t<=0){b.cb9=null;e.hold=0}}};
R.pup9={dmg(S,u){const b=u.own;return b.dead?0:b.dmg*b.P.shadX}};
/* ================= LUCA ================= */
const TRAP={hit:1,proj:1,sword:1,cut:1,big:1,lunge:1,boom:1};
const cheer=(S,b,v)=>{const o=b.hy9;b.hy9=Math.min(100,o+v);if(o<100&&b.hy9>=100){S.say(b,'NÁO NHIỆT!');S.e('hype9',{b:b.id})}};
const pose=(S,b)=>{b.ps9=b.P.poseDur;b.pt9=0;S.e('pose9',{b:b.id})};
R.luca={init(b,P){b.ps9=0;b.pt9=P.poseT-2;b.hy9=0;b.tk9=null;b.mk9=null;b.rs9=null;b.bl9=0;b.ph9={};b.ck9=0},
 spd:(S,b)=>(b.ps9>0?b.P.poseSl:1)*(b.on9>S.t?1+b.P.stageSpd:1),
 def(S,b,s,a,type){if(!(b.ps9>0)||!s||!TRAP[type])return a;if(s.h==='dahlia'||s.pup9){b.ps9=0;S.poison9(s.pup9||s,b,(s.pup9||s).P.poseTrap||2);return a}b.ps9=0;b.tk9=s.own||s;b.immune=Math.max(b.immune,.2);return 0},
 tick(S,b,P,ev){if(b.ck9>0&&(b.ck9-=DT)<=0)b.nt=false;if(b.ps9>0)b.ps9-=DT;else if((b.pt9+=DT)>=P.poseT)pose(S,b);
  if(ev[2]===0&&b.C>=P.stageT*b.cd){b.C=0;S.say(b,'SÂN KHẤU MỞ RA!');S.zone(b,{k:'stage9',r:P.stageR,t:P.stageDur,T:P.stageDur,fn:(S,z)=>{if(b.h!=='luca'||b.dead||len(b.x-z.x,b.y-z.y)>z.r)return;b.on9=S.t+.05;if(!(b.ps9>0))b.thru=.04}})}if(b.thru>0)b.thru-=DT},
 through(S,b,o,P){if(b.ph9[o.id]>S.t||o.team===b.team||o.egg>0)return;b.ph9[o.id]=S.t+.5;b.last=S.t;S.hurt(o,b.dmg*P.stageX,b,'lunge');b.c.foe++;if(!b.dead)this.foe(S,b,o,P,b.ev)},
 foe(S,b,e,P,ev){if(e.main&&!e.dead&&b.hy9>=100&&!b.tk9){b.mk9=e;return}cheer(S,b,ev[0]===2?P.hypeFoe2:P.hypeFoe);
  if(ev[0]===1){const q=b.rs9;if(!q)b.rs9={x:b.x,y:b.y};else{b.rs9=null;S.tp(b,q.x,q.y);S.e('rose9',{x:q.x,y:q.y,r:P.roseR});S.area(b,q.x,q.y,P.roseR-10,k=>S.hurt(k,b.dmg*P.roseX,b,'boom'))}}},
 wall(S,b,P,ev){cheer(S,b,P.hypeWall);if(ev[1]===2&&b.c.wall%S.bn(b,P.clapN)===0){S.heal(b,P.clap);cheer(S,b,P.clapHype);S.say(b,'VỖ TAY!')}if(ev[0]===0){const e=S.near(b);if(!e)return;const[x,y]=dir(b,e);for(let i=0;i<P.petalN;i++){const[p,q]=spin(x,y,(i-(P.petalN-1)/2)*.16);S.shoot(b,{type:'petal9',vx:p*880,vy:q*880,r:11,d:P.petalX})}}},
 by(S,b,e,P,ev){if(ev[1]===1&&b.c.by%S.bn(b,P.improvN)===0&&!(b.ps9>0)){pose(S,b);S.say(b,'ỨNG BIẾN!')}},
 after(S,b,P,ev){if(ev[2]===2&&!b.used&&b.hp<b.max*P.cloakAt){b.used=true;b.ck9=P.cloakT;b.nt=true;b.fade=S.t+P.cloakT;b.immune=Math.max(b.immune,.35);b.cl9=true;cheer(S,b,P.cloakHype);S.say(b,'ÁO CHOÀNG!')}},
 post(S,b,P,ev){if(b.rs9){b.rs9.x=clamp(b.rs9.x,S.lo+30,S.hi-30);b.rs9.y=clamp(b.rs9.y,S.lo+30,S.hi-30)}
  if(b.cl9){b.cl9=false;const e=S.balls[b.team?0:1],c=S.lo+S.hi;if(!busy(b))S.tp(b,c-e.x,c-e.y)}
  const e=b.tk9;if(e){b.tk9=null;if(!e.dead&&!busy(b)){S.behind(b,e,10);S.say(b,'MẮC LỪA!');S.e('trick9',{b:b.id,x:e.x,y:e.y});S.hurt(e,b.dmg*P.trickX,b,'lunge');b.pair[e.id]=e.pair[b.id]=S.t+.3;const[x,y]=dir(e,b);b.vx=x*SPEED*b.spd;b.vy=y*SPEED*b.spd;cheer(S,b,P.hypeTrick);if(ev[1]===0&&++b.bl9>=P.blindN&&!e.dead){b.bl9=0;S.blind(e,P.blindT);e.am9=S.t+P.blindAmpT;e.ax9=P.blindAmp;S.say(e,'CHÓI MẮT!')}}}
  const m=b.mk9;if(m){b.mk9=null;if(!m.dead&&!busy(b)&&!b.nt)S.mask9(b,m)}}};
})(typeof globalThis!=='undefined'?globalThis:self);
