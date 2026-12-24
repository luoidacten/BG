/* Lõi trận đấu: tất định theo seed (không Math.random, không Math.sin) → hai máy online ra cùng kết quả. */
(function(G){
'use strict';
const DT=1/60,W=1000,RAMP=48,BASE_R=40,GS=BASE_R/54,SPEED=560,BO0=6,BO1=38,BOMIN=400,HUNTF=700,KICK=360,PI=3.141592653589793,TAU=PI*2,START=190;
function dsin(x){x-=TAU*Math.floor(x/TAU+.5);if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const q=x*x;return x*(1-q/6*(1-q/20*(1-q/42*(1-q/72*(1-q/110)))))}
const dcos=x=>dsin(x+PI/2);
const len=(x,y)=>Math.sqrt(x*x+y*y)||1e-6;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function segD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1),0,1);return len(px-ax-dx*t,py-ay-dy*t)}

const NONE=[],RULE=G.RULE={},FLY={arrow:1,frost:1,big:1,star:1,bullet:1,shell:1,fire:1,bubble:1,shuri:1,tfire:1,light:1,tick:1,musket:1,nbolt:1,rifle:1,snipe:1,dice9:1,vial9:1,petal9:1},SMALL={arrow:1,knife:1,bubble:1,star:1,petal:1,bullet:1,shell:1,note:1,axe:1,light:1,spark:1,dark:1,tick:1,musket:1,spear:1,nbolt:1,rifle:1,slug:1,dice9:1,vial9:1,petal9:1};
/* hai vũ khí chạm nhau: cắt nhau hoặc đầu này sát thân kia */
function cross(p,q){const o=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax),a=o(p.x0,p.y0,p.x1,p.y1,q.x0,q.y0),b=o(p.x0,p.y0,p.x1,p.y1,q.x1,q.y1),c=o(q.x0,q.y0,q.x1,q.y1,p.x0,p.y0),d=o(q.x0,q.y0,q.x1,q.y1,p.x1,p.y1);
 return(a*b<0&&c*d<0)||segD(p.x1,p.y1,q.x0,q.y0,q.x1,q.y1)<8||segD(q.x1,q.y1,p.x0,p.y0,p.x1,p.y1)<8}
const P2=b=>b.P.extra;
class Sim{
constructor(seed,A,B){
 this.s=seed>>>0;this.t=0;this.balls=[];this.proj=[];this.zones=[];this.flowers=[];this.fw=[];this.met=[];this.cage=null;this.born=[];this.ev=[];this.over=false;this.winner=-1;this.lo=0;this.hi=W;this.uid=1;this.hits=[0,0];
 [A,B].forEach((T,ti)=>T.forEach((d,i)=>this.balls.push(this.mk(d,ti,i,T.length))));
 for(const b of this.balls.slice())if(b.h==='aria')this.callOkta(b);
 this.bear();
}
rnd(){this.s=(this.s+0x6D2B79F5)>>>0;let t=this.s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
mk(d,team,i,n,raw){
 const H=G.HEROES[d.h],P=H.P,it=d.items||[],I={},st={D:0,hp:0,spd:0,bnc:0,leech:0};for(const k of it){const X=G.ITEMS[k];if(G.works(d.h,k))I[k]=X.P;for(const q in X.st)st[q]+=X.st[q]}const D=st.D*(P.dx||1); /* dx: Dame trang bị tính ×dx */
 
 const hp=H.hp+st.hp,a0=(this.rnd()-.5)*1.8+(team?PI:0),a=d.aim>=0?d.aim*PI/1800:a0;
 const spd=H.spd*(1+st.spd);
 const o={id:team*3+i,main:true,kind:'',own:null,team,h:d.h,H,P,ev:d.ev,items:it,I,leech:st.leech,D,dmg:P.dmg+D,hp:d.hp>0?Math.min(d.hp,hp):hp,max:hp,spd,r:BASE_R*H.size,
  bnc:H.bounce,kn:H.knock*(1+st.bnc),cd:I.hourglass?I.hourglass.cd:1,ward:I.ward?I.ward.v:0,wardI:!!I.ward,
  x:team?W-START:START,y:W*(i+1)/(n+1),vx:dcos(a)*SPEED*spd,vy:dsin(a)*SPEED*spd,
  ang:this.rnd()*TAU,stun:0,stunCD:0,sil:0,root:0,slow:0,slowT:0,immune:0,vuln:0,guard:0,haste:d.aim>=0?1:0,hasteM:1.7,free:d.aim>=0?1.4:0,phase:0,launch:0,launchM:1,
  cling:0,egg:0,dead:false,wallCD:0,pair:{},sw:{},bleed:{},burn:{},seal:null,
  c:{nh:0,touch:0,wall:0,foe:0,by:0,cl:0,dash:0,pick:0},T:0,A:0,B:0,C:0,last:0,lastBy:0,count:0,used:!!d.used,phx:!!d.phx,undy:0,sh2:false,spin:0,done:0,hype:0,gear:0,box:0,boxD:0,ride:0,ret:0,mad:0,regen:0,nf:0,btT:0,drT:0,drX:false,stud:0,cr:0,iceN:0,iceT:0,clT:0,rg:0,sd:0,sdN:0,shd:4,vo:3,hrt:false,eggI:null,slamI:null,brn:null,crk:0,hvT:0,hvU:0,hvN:0,zapT:0,frz:0,frzI:0,jam:0,notes:[],wq:[],wqT:0,hopT:1.5,songs:0,mag:0,load:0,lk:0,burst:0,tide:0,rootAt:0,slam:null,hot:null,charm:null,bk:false,nu:0,nuT:0,wd:1,arm:NONE,gat:0,axO:[0,0],axH:0,grow:0,beast:0,king:0,firm:0,stone:0,air:null,haul:null,judge:null,regenV:0,wardT:0,ax:1,ay:0,pounce:false,fix:false,fly:null,lat:null,fx:team?-1:1,fy:0,flyI:0,warn:null,slp:0,nohl:0,blind:0};o.h0=d.h;o.max0=hp;if(!raw&&RULE[d.h]&&RULE[d.h].init&&!H.unit)RULE[d.h].init(o,P,d.ev);return o
}
e(k,o){o.k=k;this.ev.push(o)}
act(b){return!b.zs&&!b.wit&&!b.dead&&!b.fly&&b.egg<=0&&b.stun<=0&&b.sil<=0}
near(b,low){let r=null,m=1e9;const see=(b.own||b).I.lens;for(const e of this.balls)if(e.team!==b.team&&!e.dead&&e.egg<=0&&e.kind!=='turret'&&!e.nt&&!(see&&e.kind&&e.kind!=='okta')){const v=low?e.hp:len(e.x-b.x,e.y-b.y);if(v<m){m=v;r=e}}return r}
/* w: phù thủy được phép hồi (nhánh ghi rõ) */
heal(b,v,w){if(b.dead||b.egg>0||b.nohl>this.t||(b.H.from&&!w&&!G.WITCH.heal))return;v=Math.min(v,b.max-b.hp);if(v>.05){b.hp+=v;this.e('heal',{b:b.id,v})}}
stun(e,t){if(e.dead||e.egg>0||e.stunCD>0||e.firm>0||e.immune>0||e.cling>0||e.box>0)return;e.stun=t;e.stunCD=t+1.2;e.dash=null;e.haul=null;e.charge=0;e.launch=0;this.e('stun',{b:e.id,t})}
slow(e,s,t){if(e.immune>0||e.firm>0||(e.h==='boran'&&e.spin>0))return;if(s>=e.slow||e.slowT<=0)e.slow=s;e.slowT=Math.max(e.slowT,t)}
push(e,nx,ny,f,by,st){if(e.fix||e.gh||e.zs||e.fly||e.lat||e.box>0||((e.h==='borg'||e.h==='ariston')&&e.guard>0)||e.king>0||e.air||(RULE[e.h]&&RULE[e.h].still&&RULE[e.h].still(this,e)))return;if(e.icy>this.t)f*=2;if(e.h==='valerius'&&e.ev[0]===0&&this.act(e))return;if(e.cling>0||e.egg>0||e.immune>0)return;if(e.I.anchor)f*=1-e.I.anchor.red;{const K=RULE[e.h];if(K&&K.psh&&!e.kind)f*=K.psh(this,e)}e.vx+=nx*f;e.vy+=ny*f;if(by&&by.I.spring)e.slamI={s:by,t:this.t+by.I.spring.t};if(by&&(by.h==='lyra'||by.h==='borg'))e.slam={s:by,t:this.t+(by.P.wallT||.6)+(e.stun>0?e.stun:0),st:st||0}}
shielded(v,dx,dy){if(v.h!=='valerius'||v.stun>0||v.dead)return false;const d=dcos(v.ang)*dx+dsin(v.ang)*dy;return d>.55||(v.sh2&&d<-.55)}
hurt(e,a,s,type,x,y){
 if(e.dead||this.over)return 0;
 /* đốt rắn: chỉ một phần sát thương truyền về đầu, nhiều đốt trúng cùng lúc chỉ tính một */
 if(e.kind==='seg'){const o=e.own;if(o.sg8>this.t||o===s)return 0;o.sg8=this.t+.2;return this.hurt(o,a*o.P.segTake,s,type==='hit'?'cut':type,x,y)}
 if(e.ride>0){const k=this.kid(e,'okta');if(k)return this.hurt(k,a,s,type,x,y)}
 if(e.egg>0||e.immune>0||(e.cling>0&&type!=='dot')){if(type!=='dot')this.e('miss',{b:e.id});return 0}
 if(e.frz>0&&type==='hit'){a*=1.5;this.thaw(e)}
 if(this.t>RAMP&&type!=='true')a*=1+(this.t-RAMP)*.08;const pure=type==='true';if(s&&s.dsp>this.t)a*=1-.3;
 if(s){if(s.h==='classic'&&s.ev[2]===0&&s.T>5*s.cd)a*=s.P.mul;if(s.undy>0)a*=s.P.undy;{const I=s.I;if(I.rage&&s.hp<s.max*I.rage.at)a*=1+I.rage.x;if(I.sun&&s.T>I.sun.t)a*=1+I.sun.x;if(s.cr)a*=1+I.crown.v*s.cr;if(e.kind&&(s.own||s).I.lens)a*=(s.own||s).I.lens.x}if(s.h==='borg')a*=1+s.P.rage*clamp((1-s.hp/s.max)/s.P.rageAt,0,1);if(s.kind==='okta'&&s.immune>0)a*=s.P.immX;if(!pure){if(s.beast>0)a*=1+s.P.wakeX;if(s.h==='ariston')a*=1+s.P.stepDmg*Math.floor(s.nu/s.P.perStep)}}
 if(s&&!pure){const K=RULE[s.h];if(K&&K.atk&&!s.kind)a=K.atk(this,s,a,e,type)}
 if(e.slp>0&&type!=='dot'&&type!=='storm'){if(e.stun>0){a*=e.slp;e.stun=0;this.say(e,'TỈNH GIẤC!')}e.slp=0}
 const raw=a;
 if(e.vuln>0)a*=1.25;if(e.stone>0)a*=1.2;if(e.crk>this.t)a*=1.15;
 if(!pure){
 if(e.I.armor&&type==='hit')a=Math.max(Math.min(1,a),a-e.I.armor.v);if(e.I.cape&&type==='proj')a*=1-e.I.cape.red;
 if(e.h==='wukong'&&e.ev[2]===2&&e.nu>=e.P.ironAt)a*=1-e.P.ironRed;
 if(e.h==='ariston'){a*=1-e.P.stepRed*Math.floor(e.nu/e.P.perStep);if(e.guard>0){a*=1-e.P.guardRed;if(type!=='dot'&&type!=='storm')this.addNu(e,e.P.guardF);if(type==='hit'&&s){this.hurt(s,raw*e.P.guardBack,e,'dot');this.slow(s,.3,1)}}}
 if(e.h==='valerius'){a*=1-e.P.red;if(e.guard>0)a*=1-e.P.guard}
 if(e.h==='borg'){if(e.guard>0){e.ret+=a*e.P.guard*e.P.ret;a*=1-e.P.guard}if(this.cage&&this.cage.src===e)a*=1-e.P.arenaRed}
 if(e.h==='zero'&&e.guard>0)a*=1-e.P.hopRed;
 const K=RULE[e.h];if(K&&K.def&&!e.kind){a=K.def(this,e,s,a,type);if(a<=0)return 0}
 }
 if(e.box>0){e.boxD+=a;this.e('ward',{b:e.id});return 0}
 if(e.ward>0&&!pure){const w=Math.min(e.ward,a);e.ward-=w;a-=w;this.e('ward',{b:e.id});if(e.ward<=0&&e.bubW){e.bubW=false;this.e('boom',{x:e.x,y:e.y,r:190,c:'water'});this.area(e,e.x,e.y,170,q=>{const l=len(q.x-e.x,q.y-e.y);this.push(q,(q.x-e.x)/l,(q.y-e.y)/l,e.P.bubPush,e)})}if(e.ward<=0&&e.wardI){e.wardI=false;const w=e.I.ward;this.e('boom',{x:e.x,y:e.y,r:w.r,c:'gold'});this.area(e,e.x,e.y,w.r-40,q=>{const l=len(q.x-e.x,q.y-e.y);this.push(q,(q.x-e.x)/l,(q.y-e.y)/l,w.push,e)})}if(a<=0)return 0}
 e.hp-=a;if(s)(s.own||s).done+=a;
 if(e.h==='ariston'&&type!=='dot'&&type!=='storm'){if(type==='proj')this.addNu(e,e.P.fShot);if(a>e.max*e.P.fBigAt)this.addNu(e,e.P.fBig);if(e.ev[1]===2&&!e.used&&e.hp>0&&e.hp<e.max*e.P.wardAt){e.used=true;e.ward=Math.max(e.ward,e.max*e.P.ward);e.wardT=e.P.wardT;this.say(e,'HỘ VỆ!')}}
 if(type!=='dot'&&s)this.hits[s.team]++;
 this.e('hit',{b:e.id,s:s?s.id:-1,v:a,type,x:x===undefined?e.x:x,y:y===undefined?e.y:y});
 if(s&&s.leech&&!s.dead)this.heal(s,a*s.leech*(s.I.fang&&s.hp<s.max*s.I.fang.at?s.I.fang.x:1));
 if(e.h==='valerius'&&e.ev[2]===0){if(!e.used&&e.hp<e.max*.25){e.used=true;e.undy=e.P.undyT;this.say(e,'BẤT TỬ!')}if(e.undy>0&&e.hp<1)e.hp=1}
 {const K=RULE[e.h];if(K&&K.after&&e.hp>0)K.after(this,e,e.P,e.ev)}
 if(s&&s.h==='boran'&&!s.dead&&type!=='dot'&&!pure){const k=(s.nu>=100?s.P.leech:0)+(s.ev[2]===2&&s.T>s.P.leechT*s.cd?s.P.leech2:0);if(k)this.heal(s,a*k);if(s.nu>=100&&e.hp>0)this.hurt(e,raw*s.P.trueX,s,'true',x,y);if(e.dead)return a}
 if(s&&s.h==='alice'&&type!=='dot'&&!s.dead)this.addHype(s,s.P.hype);
 if(s&&s.h==='borg'&&s.ev[2]===1&&s.T>s.P.leechT*s.cd&&!s.dead)this.heal(s,a*s.P.leech);
 if(e.h==='borg'&&e.ev[2]===2&&!e.used&&e.hp>0&&e.hp<e.max*e.P.lastAt){e.used=true;e.regen=e.P.lastT;e.regenV=e.P.lastHeal;e.haste=e.P.lastT;e.hasteM=e.P.lastSpd;this.say(e,'BẤT KHUẤT!')}
 if(e.hp<=0){
  if(e.kind){e.hp=0;e.dead=true;this.unitDie(e);return a}
  {const K=RULE[e.h];if(K&&K.die&&K.die(this,e))return a}
  if(e.I.heart&&!e.hrt){e.hrt=true;const own=!e.phx&&((e.h==='ignatius'&&e.ev[2]===2)||(e.h==='dracula'&&e.ev[2]===1));e.eggI=e.I.heart;e.brn=null;if(!own){e.egg=e.I.heart.t;e.hp=1;e.lat=null;e.fly=null;e.bleed={};e.burn={};e.hot=null;e.stun=e.frz=0;this.say(e,'TÁI SINH!');this.e('feather',{b:e.id});return a}}
  if(e.h==='alice'&&e.ev[2]===2&&!e.used){e.used=true;e.hp=e.max*e.P.lastHeal;e.immune=1.5;e.bleed={};e.burn={};e.hot=null;e.stun=0;this.say(e,'MÀN CUỐI!');for(let i=0;i<e.P.lastN;i++)this.decoy(e);return a}
  if(e.h==='dracula'&&e.ev[2]===1&&!e.phx){e.phx=true;e.egg=e.P.mistT;e.hp=1;e.lat=null;e.bleed={};e.burn={};e.hot=null;e.stun=0;this.say(e,'SƯƠNG MÙ!');return a}
  if(e.h==='ignatius'&&e.ev[2]===2&&!e.phx){e.phx=true;e.egg=e.P.eggT;e.hp=1;e.bleed={};e.burn={};e.stun=0;this.say(e,'PHƯỢNG HOÀNG!')}
  else{e.hp=0;e.dead=true;this.flowers=this.flowers.filter(f=>f.on!==e.id&&f.src!==e.id);this.e('die',{b:e.id,s:s?s.id:-1,x:e.x,y:e.y})}
 }
 return a;
}
/* ---- vũ khí quay quanh + thanh Nộ ---- */
/* mỗi vũ khí là đoạn thẳng từ mép bóng ra ngoài; dài tính theo cỡ bóng chuẩn 54 nên nhân GS */
arms(b){
 if(b.dead||b.air||b.haul||b.brk>this.t||!this.act(b))return NONE;const P=b.P,ev=b.ev;let n=1,L=0,w=7,a0=b.ang;
 switch(b.h){
 case'valerius':if(b.sh2)return NONE;L=ev[0]===2?114:76;a0+=PI;break;
 case'wukong':n=2;L=P.stLen+b.grow;break;
 case'boran':n=P.axN;L=P.axLen*(ev[0]===1?P.axLen2:1)*(b.beast>0?P.axLen2:1)*(b.spin>0?P.spinLen:1);w=12;break;
 case'ariston':if(b.guard>0)return NONE;L=P.bladeLen;w=ev[0]===0?12*P.wideX:12;break;
 default:{const K=RULE[b.h];return K&&K.arms&&!b.lat?K.arms(this,b,P,ev):NONE}}
 const R=[];for(let i=0;i<n;i++){if(b.h==='boran'&&b.axO[i]>this.t)continue;const a=a0+TAU*i/n,c=dcos(a),s=dsin(a),o=b.r+L*GS*(b.I.chainx?b.I.chainx.x:1);R.push({i,w,c,s,x0:b.x+c*b.r,y0:b.y+s*b.r,x1:b.x+c*o,y1:b.y+s*o})}
 return R}
weapons(){const B=this.balls;for(const b of B){b.arm=this.arms(b);if(b.I.storm&&!b.dead&&!b.air&&!b.haul&&this.act(b))b.arm=b.arm.concat(this.blade(b,9,this.t*TAU+b.team*PI,b.I.storm.len,8))}
 for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.team===b.team||!a.arm.length||!b.arm.length||a.gat>this.t||b.gat>this.t)continue;
  gat:for(const p of a.arm)for(const q of b.arm)if(cross(p,q)){a.wd=-a.wd;b.wd=-b.wd;a.gat=b.gat=this.t+.35;this.e('gat',{x:(p.x1+q.x1)/2,y:(p.y1+q.y1)/2,a:a.id,c:b.id});for(const[u,v]of[[a,b],[b,a]])if(u.I.guard){v.jam=this.t+u.I.guard.t;this.slow(v,u.I.guard.slow,u.I.guard.t)}for(const[u,v,A,B]of[[a,b,p,q],[b,a,q,p]]){const K=RULE[u.h];if(K&&K.gat)K.gat(this,u,v,A,B)}break gat}}
 for(const b of B)for(const A of b.arm)for(const e of B){if(e.team===b.team||e.dead||b.dead||e.air||e.dash||e.fly||e.immune>0||e.egg>0||e.cling>0||b.sw[e.id*10+A.i]>this.t)continue;
  if(segD(e.x,e.y,A.x0,A.y0,A.x1,A.y1)<e.r+A.w){b.sw[e.id*10+A.i]=this.t+(b.h==='boran'&&b.spin>0?.25:.5);this.armHit(b,e,A)}}}
armHit(b,e,A){const P=b.P,ev=b.ev,x=(A.x1+e.x)/2,y=(A.y1+e.y)/2,cut=d=>this.hurt(e,d,b,'sword',x,y);
 if(A.i===9){this.hurt(e,b.dmg*b.I.storm.x,b,'cut',x,y);this.push(e,A.c,A.s,70,b);return}
 if(b.h==='valerius'){cut(b.dmg+(ev[0]===2?P.long:0));if(ev[0]===2)this.slow(e,.2,1);return}
 b.last=this.t;b.c.arm=(b.c.arm||0)+1;{const K=RULE[b.h];if(K&&K.armHit){K.armHit(this,b,e,A,P,ev);return}}
 switch(b.h){
 case'boran':cut(b.dmg*P.axHit*(b.spin>0?P.spinDmg:1));this.push(e,A.c,A.s,90,b);
  if(ev[0]===2&&!e.dead){e.chill=e.chillT>this.t?e.chill+1:1;e.chillT=this.t+2;this.slow(e,P.chill*Math.min(e.chill,P.chillN),1.2);if(e.chill>=P.chillN){e.chill=0;if(!(e.firm>0)){e.root=P.chillRoot;this.say(e,'ĐÓNG BĂNG!')}this.hurt(e,b.dmg*P.chillX,b,'boom')}}
  this.boranHit(b);break;
 case'wukong':cut(b.dmg*P.stHit);if(ev[0]===1)b.grow=Math.min(P.growMax,b.grow+P.grow);
  if(ev[0]===2){this.push(e,A.c,A.s,P.kick,b);e.slam={s:b,t:this.t+.6,st:0}}else this.push(e,A.c,A.s,90,b);
  if(ev[1]===2&&b.c.arm%this.bn(b,P.cloneN)===0&&this.kids(b,'monkey')<P.cloneMax){this.spawn(b,'monkey',b.x+A.c*b.r*2,b.y+A.s*b.r*2,{hp:P.cloneHp,life:P.cloneT,vx:A.c*SPEED,vy:A.s*SPEED});this.say(b,'BIẾN!')}
  this.conHit(b,e);break;
 case'ariston':{const st=Math.floor(b.nu/P.perStep),q=(b.spd/b.H.spd*(b.haste>0?b.hasteM:1)-1)*P.spdToDmg;if(b.judge)break;
  if(b.nu>=100){b.judge={e,t:P.judgeWarn};b.nu-=ev[2]===1?P.judgeCost2:P.judgeCost;this.say(b,'PHÁN QUYẾT!');this.e('charge',{b:b.id});this.slow(e,.6,P.judgeWarn);cut(b.dmg*P.bladeHit);break}
  cut(b.dmg*P.bladeHit*(1+q)*(ev[0]===2?P.heavyX:1));this.addNu(b,P.fHit);if(ev[0]===0)this.slow(e,P.wideSlow,1);
  if(ev[0]===1&&e.lie>this.t&&!e.dead){e.lie=0;this.jump(b,e,P.leapT)}else{this.push(e,A.c,A.s,P.bladePush,b);e.lie=this.t+P.leapWin}break}
 }}
addNu(b,v){if(v>0&&b.I.horn)v*=b.I.horn.x;const o=b.nu;b.nuT=this.t;b.nu=clamp(o+v,0,100);if(o<100&&b.nu>=100)this.e('rage',{b:b.id,f:1});else if(o<50&&b.nu>=50)this.e('rage',{b:b.id,f:0})}
nuTick(b,keep){if(!keep&&b.nu>0&&this.t-b.nuT>b.P.nuHold+(b.I.horn?b.I.horn.hold:0))b.nu=Math.max(0,b.nu-b.P.nuDecay*DT)}
boranHit(b){const P=b.P;this.addNu(b,P.rHit);if(b.ev[1]===0&&b.spin<=0&&++b.c.nh>=this.bn(b,P.spinN)){b.c.nh=0;b.spin=P.spinT;b.haste=P.spinT;b.hasteM=1+P.spinSpd;this.say(b,'CUỒNG PHONG!')}}
con(b,v){this.addNu(b,v*(b.ev[2]===1&&b.T>b.P.eyeT*b.cd?2:1))}
conHit(b,e){if(b.nu>=b.P.full){b.nu=0;this.kiAn(b,e)}else this.con(b,b.P.cHit)}
/* cường hóa: 0 = không, 1 = có */
emp(b,e){const P=b.P;if(b.king>0)return 1;if(b.nu>=P.full){b.nu=0;if(e)this.kiAn(b,e);return 1}if(b.nu>=P.half){b.nu-=P.half;return 1}return 0}
kiAn(b,e){const P=b.P;if(e.dead||e.kind)return;const m=e.km&&e.km.t>this.t?e.km:(e.km={n:0,t:0});m.n++;m.t=this.t+P.markT;this.e('note',{b:e.id,n:2});if(m.n<P.markMax)return;e.km=null;
 if(e.immune>0||e.firm>0||e.egg>0)return;e.stun=Math.max(e.stun,P.stone);e.stunCD=P.stone+1.2;e.stone=P.stone;e.dash=null;e.haul=null;e.charge=0;e.launch=0;this.say(e,'HÓA ĐÁ!');this.e('stone',{b:e.id})}
/* nhảy lên khỏi mặt sân rồi dậm xuống chỗ địch */
jump(b,e,T){b.air={t:T,T,x:b.x,y:b.y,e,tx:e.x,ty:e.y};b.immune=Math.max(b.immune,T+.05);b.launch=0;this.e('dash',{b:b.id})}
land(b){const P=b.P,A=b.air,e=A.e;b.air=null;const k=b.h==='boran'?[P.slideX,P.slideStun,'ice']:b.h==='wukong'?[P.vaultX,P.vaultStun,'gold']:[P.leapX,P.leapStun,'gold'];
 this.e('boom',{x:b.x,y:b.y,r:150,c:k[2]});this.area(b,b.x,b.y,b.r+45,q=>{b.pair[q.id]=q.pair[b.id]=this.t+.3;this.hurt(q,b.dmg*k[0],b,'big');this.stun(q,k[1]);if(b.h==='wukong'&&!q.dead&&b.emp)this.kiAn(b,q)});
 if(b.h==='boran'){this.zones.push({x:b.x,y:b.y,r:P.iceR,t:P.ice,src:b,a:{},ice:1})}
 const l=len(b.x-e.x,b.y-e.y);b.vx=(b.x-e.x)/l*SPEED*b.spd;b.vy=(b.y-e.y)/l*SPEED*b.spd}
thrust(b,e){const P=b.P,k=this.emp(b,e),L=b.r+P.thrustLen*GS*(k?2:1),l=len(e.x-b.x,e.y-b.y),x=(e.x-b.x)/l,y=(e.y-b.y)/l;this.e('thrust',{b:b.id,x:b.x,y:b.y,x2:b.x+x*L,y2:b.y+y*L});
 for(const q of this.balls)if(q.team!==b.team&&!q.dead&&segD(q.x,q.y,b.x,b.y,b.x+x*L,b.y+y*L)<q.r+10){this.hurt(q,b.dmg*P.thrustX,b,'lunge');this.push(q,x,y,P.thrustPush,b)}}
/* ---- đơn vị phụ: ụ pháo, bóng giả, Oktava ---- */
/* đơn vị mới chờ tới đầu bước sau mới vào sân: không dính ngay vụ nổ vừa sinh ra nó (tránh lặp vô tận) */
bear(){for(const u of this.born){this.balls.push(u);this.e('spawn',{b:u.id})}this.born=[]}
kid(b,k){for(const u of this.balls)if(u.own===b&&u.kind===k&&!u.dead)return u;return null}
kids(b,k){let n=0;for(const u of this.balls)if(u.own===b&&u.kind===k&&!u.dead)n++;for(const u of this.born)if(u.own===b&&u.kind===k)n++;return n}
spawn(own,kind,x,y,o){const u=this.mk({h:kind,ev:[-1,-1,-1],items:[]},own.team,0,1);Object.assign(u,{id:100+this.uid++,main:false,fix:kind==='turret',kind,own,P:own.P,free:0},o);if(own.I.bell&&kind!=='image')u.hp*=own.I.bell.x;u.max=u.hp;if(RULE[kind]&&RULE[kind].init)RULE[kind].init(u,u.P,u.ev);u.x=clamp(x,this.lo+u.r,this.hi-u.r);u.y=clamp(y,this.lo+u.r,this.hi-u.r);this.born.push(u);return u}
decoy(b){if(this.kids(b,'decoy')>=4)return;const a=this.rnd()*TAU,c=dcos(a),s=dsin(a);this.spawn(b,'decoy',b.x+c*b.r*2.2,b.y+s*b.r*2.2,{hp:b.P.decoyHp,vx:c*SPEED*b.spd,vy:s*SPEED*b.spd,spd:b.spd})}
callOkta(b){const big=b.ev[0]===1,a=this.rnd()*TAU;b.okT=0;this.spawn(b,'okta',b.x+(b.team?90:-90),b.y+60,{vx:dcos(a)*SPEED,vy:dsin(a)*SPEED,snap:0,snapT:1.5,sh:[],hp:b.P.okHp*(big?b.P.bigHp:1),dmg:b.P.okDmg+b.D,r:BASE_R*1.25*(big?b.P.big:1)})}
turret(b){this.spawn(b,'turret',b.x,b.y,{hp:b.P.turHp,life:b.P.turLife,F:.5});this.say(b,'Ụ PHÁO!')}
addHype(b,v){b.hype=Math.min(100,b.hype+v);if(b.hype>=100&&b.ev[0]!==0){b.hype=0;this.decoy(b)}}
unitDie(u){const b=u.own,P=b.P;this.flowers=this.flowers.filter(f=>f.on!==u.id);this.e('pop',{b:u.id,x:u.x,y:u.y});if(b.dead)return;{const K=RULE[b.h];if(K&&K.unit)K.unit(this,b,u)}
 if(u.kind==='okta')b.okT=b.ev[2]===1?P.okBack2:P.okBack;
 if(u.kind==='decoy'){b.c.pop=(b.c.pop||0)+1;const R=P.popR*(b.ev[1]===2?P.popR2:1);this.e('boom',{x:u.x,y:u.y,r:R,c:'magic'});this.area(b,u.x,u.y,R-25,q=>{this.hurt(q,b.dmg*P.pop,b,'boom');if(b.ev[1]===2)this.stun(q,P.popStun)});this.addHype(b,P.hypeP);if(b.ev[1]===1&&b.c.pop%this.bn(b,2)===0){this.decoy(b);this.decoy(b)}}}
at(b,e,o,v){const l=len(e.x-b.x,e.y-b.y);return this.shoot(b.own||b,Object.assign({x:b.x,y:b.y,vx:(e.x-b.x)/l*v,vy:(e.y-b.y)/l*v},o))}
/* ---- Lyra ---- */
sl(b,s){return s+(b.ev[2]===1&&b.T>b.P.tideT*b.cd?b.P.tideX:0)}
bubble(b,p,e){const P=b.P,big=b.ev[0]===1,v=len(p.vx,p.vy),f=q=>{const was=q.slowT>0;this.hurt(q,b.dmg*p.d,b,'proj',p.x,p.y);if(q.dead)return;this.push(q,p.vx/v,p.vy/v,170,b);this.slow(q,this.sl(b,big?P.slow2:P.slow),1.2);if(p.st)this.stun(q,p.st);
  if(was&&++q.tide>=P.tide&&this.t>q.rootAt){q.tide=0;q.rootAt=this.t+P.rootCd;q.root=P.root;this.say(q,'BỊ TRÓI!')}};
 if(big){this.e('boom',{x:p.x,y:p.y,r:P.bigR,c:'water'});this.area(b,p.x,p.y,P.bigR-25,f)}else if(e)f(e);if(e){b.c.bub=(b.c.bub||0)+1;if(b.ev[1]===2&&b.c.bub%this.bn(b,P.lanceN)===0)b.lance=true}}
/* ---- Aria ---- */
/* Đủ 3 nốt → Phóng Nốt: các nốt vừa dùng xếp hàng (b.wq) rồi bay ra lần lượt thành sóng âm */
note(b,k){const P=b.P;if(b.wq.length)return;b.notes.push(k);if(b.ev[0]===0&&b.notes.length===1)b.notes.push(k);this.e('note',{b:b.id,n:k});if(b.notes.length<3)return;
 b.wq=b.notes;b.notes=[];b.wqT=.25;b.songs++;const e=this.near(b),o=this.kid(b,'okta');this.e('song',{b:b.id,n:b.wq.slice()});this.say(b,'PHÓNG NỐT!');
 if(b.ev[1]===1&&b.songs%this.bn(b,P.healN)===0){if(o)this.heal(o,P.heal);else this.callOkta(b)}
 if(b.ev[2]===0&&b.songs%P.symN===0){const k=this.kid(b,'okta');if(k&&e){this.say(b,'GIAO HƯỞNG!');k.immune=P.immT;for(const q of this.balls)if(q.team!==b.team&&!q.dead&&q.immune<=0)q.charm={k,t:this.t+P.charm}}}}
/* Dây thun: trong tầm dây hai bóng nảy tự do, không có lực kéo nào; chỉ khi căng hết cỡ (o.mx, ngắn lại theo bo) mới giật về nhau rồi mỗi bóng văng một hướng */
elastic(b,o){const P=b.P,dx=b.x-o.x,dy=b.y-o.y,l=len(dx,dy),x=dx/l,y=dy/l,go=q=>!(q.fly||q.lat||q.air||q.stun>0);o.mx=Math.min(P.tMax,(this.hi-this.lo)*P.tBox);
 if(o.snap>0){o.snap-=DT;if(go(o)){o.vx=x*P.snapV;o.vy=y*P.snapV}if(go(b)){b.vx=-x*P.snapV;b.vy=-y*P.snapV}
  for(const e of this.balls)if(e.team!==b.team&&!e.dead&&!o.sh.includes(e.id)&&segD(e.x,e.y,b.x,b.y,o.x,o.y)<e.r+40){o.sh.push(e.id);const s=(e.x-o.x)*-y+(e.y-o.y)*x>0?1:-1;this.hurt(e,b.dmg*P.snapX,b,'lunge',e.x,e.y);if(!e.dead)this.push(e,-y*s,x*s,520,b)}
  if(l<b.r+o.r+24||o.snap<=0){o.snap=0;o.snapT=this.t+P.snapCd;const X=(b.x+o.x)/2,Y=(b.y+o.y)/2;let h=0;if(l<b.r+o.r+60)this.area(b,X,Y,P.snapR,q=>{h++;const m=len(q.x-X,q.y-Y);this.hurt(q,b.dmg*P.snapBoom,b,'boom');this.push(q,(q.x-X)/m,(q.y-Y)/m,480,b)});this.e('twang',{b:b.id,x:X,y:Y,r:P.snapR,h:o.sh.length+h});for(const q of[b,o])if(go(q)){const a=this.rnd()*TAU;q.vx=dcos(a)*SPEED*q.spd;q.vy=dsin(a)*SPEED*q.spd}}return}
 if(l>=o.mx&&this.t>=o.snapT&&go(o)&&go(b)){o.snap=.5;o.sh=[];this.say(b,'GIẬT DÂY!');this.e('snap',{b:b.id})}}
swave(b,n){const P=b.P,e=this.near(b);if(!e)return;const back=b.ev[1]===2;
 if(n===1){const o=this.kid(b,'okta');for(const q of o?[b,o]:[b]){q.haste=P.blueT;q.hasteM=P.blueSpd}}
 if(n===2)b.ward=Math.max(b.ward,P.goldSh);
 this.at(b,e,{type:'swave',n,r:P.waveR,d:[P.red,P.blue,P.gold][n]*(back?P.backX:1),pierce:true,eat:back,ric:back?1:0,push:n===0?P.redPush:140,sl:n===1?P.blueSl:0,st:n===2?P.goldStun:0},P.waveV)}
/* ---- Zero ---- */
magMax(b){return b.ev[2]===1&&b.T>b.P.bigMagT*b.cd?b.P.bigMag:b.P.mag}
gun(b){const P=b.P,ev=b.ev,e=this.near(b);if(!e)return;const l=len(e.x-b.x,e.y-b.y);b.ax=(e.x-b.x)/l;b.ay=(e.y-b.y)/l;b.F=(b.F||0)-DT;if(b.burst>0)b.burst-=DT;
 if(ev[2]===0&&b.C>=P.burstT*b.cd){b.C=0;b.burst=P.burstDur;this.say(b,'ĐẠN NỔ!')}
 if(b.load>0){b.load-=DT;if(b.load<=0){b.mag=this.magMax(b);b.lk=0}}
 if(b.mag<=0||b.F>0)return;
 b.F=P.rate/(b.dump?P.dump:1)*(b.burst>0?1-P.burstRate:1);b.mag--;let d=P.shot*(1+b.lk),st=0;
 if(ev[2]===2&&this.t-Math.max(b.lastBy,b.A)>P.aimT*b.cd){b.A=this.t;d*=P.crit;this.e('focus',{b:b.id})}
 if(b.mag<=0){if(ev[1]===2){d*=P.lastX;st=P.lastStun}b.dump=false;if(b.load<=0)b.load=P.reload}
 const o=b.r+14;this.shoot(b,{type:'bullet',x:b.x+b.ax*o,y:b.y+b.ay*o,vx:b.ax*1100,vy:b.ay*1100,r:st?13:8,d,st,ric:ev[0]===1?1:0,ex:ev[0]===2||b.burst>0})}
say(b,s){this.e('say',{b:b.id,s})}
area(b,x,y,r,fn){for(const e of this.balls)if(e.team!==b.team&&!e.dead&&len(e.x-x,e.y-y)<r+e.r)fn(e)}
shoot(b,o){if(b.I.ricochet&&FLY[o.type||'arrow'])o.ric=(o.ric||0)+b.I.ricochet.n;if(b.I.quiver&&!o.twin&&FLY[o.type||'arrow']){const c=.9659,s=.2588*(this.uid%2?1:-1);this.shoot(b,Object.assign({},o,{twin:true,ric:o.ric?o.ric-(b.I.ricochet?1:0):0,vx:o.vx*c-o.vy*s,vy:o.vx*s+o.vy*c,d:(o.d||1)*b.I.quiver.x,grow:false,home:null}))}if(b.blind>this.t){const a=(this.rnd()-.5)*1.5,c=dcos(a),s=dsin(a),x=o.vx;o.vx=x*c-o.vy*s;o.vy=x*s+o.vy*c;o.home=null}const p=Object.assign({id:this.uid++,x:b.x,y:b.y,team:b.team,src:b,r:12,life:3,hit:[],type:'arrow',d0x:b.x,d0y:b.y},o);if(this.zst&&this.zst.b===b)p.w5=true;this.proj.push(p);this.e('shoot',{b:b.id,type:p.type,x:p.x,y:p.y});return p}
launch(b,dx,dy,m,t){const l=len(dx,dy);b.vx=dx/l*SPEED*b.spd*m;b.vy=dy/l*SPEED*b.spd*m;b.launch=t;b.launchM=m;this.e('dash',{b:b.id})}
/* ---- Elara ---- */
/* b.count = số mũi cộng thêm, tăng sau mỗi loạt. o: {aim, x,y hướng cố định, sl tên băng, k hệ số} */
arrow(b,o){
 const P=b.P,ev=b.ev,n=1+b.count,pull=ev[0]===2&&!o.sl;let ax=dcos(b.ang),ay=dsin(b.ang);const ox=b.x+ax*b.r*1.6,oy=b.y+ay*b.r*1.6;
 if(o.sl){ax=o.x;ay=o.y}else if(ev[0]===0||o.aim){const e=this.near(b);if(e){const l=len(e.x-ox,e.y-oy);ax=(e.x-ox)/l;ay=(e.y-oy)/l}}
 let m=o.k||1;if(ev[2]===0&&!o.sl&&this.t-Math.max(b.lastBy,b.A)>P.focusT*b.cd&&this.t-b.A>P.focusCd*b.cd){b.A=this.t;m*=P.focus;this.e('focus',{b:b.id})}
 if(ev[0]===0)m*=P.aim;if(ev[0]===1)m*=P.fanX;
 const w=pull?1:n;for(let i=0;i<w;i++){const a=(i-(w-1)/2)*P.fan,c=dcos(a),s=dsin(a),x=ax*c-ay*s,y=ax*s+ay*c;
  this.shoot(b,{x:o.sl?b.x:ox,y:o.sl?b.y:oy,vx:x*1000,vy:y*1000,d:m*(pull?P.pull*n:1),pierce:pull,r:pull?14+2*n:11,sl:o.sl||0,type:o.sl?'frost':'arrow',grow:true})}
 b.count=Math.min(P.more+Math.floor(b.D)+(ev[0]===1?P.more2:0),b.count+(ev[0]===1?P.step2:P.step))}
/* Lướt Lùi: có địch ngay trước mặt thì lướt ra sau, bắn loạt tên băng */
hop(b,e,star){const P=b.P,l=len(e.x-b.x,e.y-b.y),x=(e.x-b.x)/l,y=(e.y-b.y)/l;this.arrow(b,{sl:P.hopSl,x,y,k:P.hopX});this.launch(b,-x,-y,P.hopM,.35);this.say(b,'LƯỚT LÙI!');
 if(star)for(let i=-1;i<2;i++){const c=dcos(i*.45),s=dsin(i*.45);this.shoot(b,{type:'star',vx:(x*c-y*s)*640,vy:(x*s+y*c)*640,r:15,d:P.star,life:1.5})}}
/* ---- Ignatius ---- */
fire(b,e,big){if(!e)return;const l=len(e.x-b.x,e.y-b.y),v=(big?520:640)*(b.ev[0]===1?1.5:1);
 this.shoot(b,{type:'fire',vx:(e.x-b.x)/l*v,vy:(e.y-b.y)/l*v,r:big?26:15,big,d:(big?b.P.big:1)*(b.ev[0]===1?b.P.swift:1),home:b.ev[0]===1?e:null})}
mark(b,e,n){
 if(e.dead||e.egg>0||e.immune>0)return;const m=e.burn[b.id]||(e.burn[b.id]={n:0,t:0,a:0});const o=m.n;m.n+=n;m.t=5*(b.ev[2]===1?2:1);
 if(Math.floor(m.n/6)>Math.floor(o/6)){this.e('boom',{x:e.x,y:e.y,r:170,c:'fire'});this.area(b,e.x,e.y,120,q=>this.hurt(q,b.dmg*b.P.blast,b,'boom'));e.vuln=4;this.say(e,'HỎA BẠO!')}
}
boomFire(b,p,e){
 const n=p.big?2:1;
 if(b.ev[0]===0){this.e('boom',{x:p.x,y:p.y,r:b.P.splash,c:'fire'});this.area(b,p.x,p.y,b.P.splash-20,q=>{this.hurt(q,b.dmg*p.d*(q===e?1:.6),b,'proj');this.mark(b,q,n+P2(b))})}
 else if(e){this.hurt(e,b.dmg*p.d,b,'proj',p.x,p.y);this.mark(b,e,n)}
 if(b.ev[0]===2)this.zones.push({x:p.x,y:p.y,r:75,t:b.P.zone,src:b,a:{}});
}
/* ---- Florian ---- */
/* Chạm hoa → hái (Dame tăng, bung cánh) → tụ lực ngắn → Đâm Lao bám theo địch */
pickFlower(b,f){const P=b.P;this.flowers.splice(this.flowers.indexOf(f),1);b.dmg+=P.grow;b.c.pick++;this.e('pick',{b:b.id,x:f.x,y:f.y});
 for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])this.shoot(b,{type:'petal',x:f.x,y:f.y,vx:x*560,vy:y*560,r:15,d:1,life:.4,pierce:true});
 const e=this.near(b);if(!e)return;if(b.ev[1]===0&&b.c.pick%this.bn(b,3)===0)e.seal={src:b.id,m:15,t:5,k:false};
 b.quick=b.ev[2]===1&&this.t-b.A>2*b.cd;b.charge=b.quick?.03:P.charge;b.fl=e;this.e('charge',{b:b.id})}
sealHit(b,e){const s=e.seal;if(!s||s.src!==b.id||e.dead)return;const dx=b.x-e.x,dy=b.y-e.y,i=Math.abs(dx)>Math.abs(dy)?(dx>0?0:1):(dy>0?2:3);
 if(!(s.m>>i&1))return;s.m&=~(1<<i);this.e('seal',{b:e.id});this.hurt(e,b.dmg*b.P.seal,b,'seal');
 if(!s.m){e.seal=null;this.stun(e,b.P.sealStun);this.say(e,'PHÁ TỨ ẤN!');if(s.k){const l=len(dx,dy);this.shoot(b,{type:'beam',vx:-dx/l*1500,vy:-dy/l*1500,r:34,d:b.P.beam,pierce:true,life:1})}}}
endLunge(b){const P=b.P,l=len(b.vx,b.vy);b.dash=null;b.vx*=SPEED*b.spd/l;b.vy*=SPEED*b.spd/l;b.A=this.t;b.c.dash++;
 if(b.ev[1]===1&&b.c.dash%this.bn(b,2)===0){const q=len(b.dx,b.dy),ux=b.dx/q,uy=b.dy/q;this.shoot(b,{type:'ghost',x:clamp(b.x+ux*160,this.lo+20,this.hi-20),y:clamp(b.y+uy*160,this.lo+20,this.hi-20),vx:-ux*900,vy:-uy*900,r:40,d:P.ghost,pierce:true,life:.7})}
 if(b.ev[2]===2){b.immune=P.safe;this.heal(b,P.heal+b.D/2)}}
/* ---- chạm ---- */
slamWall(b){if(b.slamI){const m=b.slamI;b.slamI=null;if(m.t>=this.t&&!m.s.dead){this.e('slam',{b:b.id,x:b.x,y:b.y});this.hurt(b,b.max*m.s.I.spring.pct,m.s,'boom');if(b.dead)return}}const m=b.slam;if(!m)return;b.slam=null;if(m.t<this.t||m.s.dead)return;this.e('slam',{b:b.id,x:b.x,y:b.y});this.hurt(b,m.d||m.s.dmg*(m.x||m.s.P.wallX),m.s,'big');if(m.st&&!b.dead)this.stun(b,m.st)}
onWall(b,nx,ny,fw){
 if(b.wallCD>0)return;b.wallCD=.1;b.c.touch++;b.c.wall++;this.e('wall',{b:b.id,x:b.x-nx*b.r,y:b.y-ny*b.r,v:len(b.vx,b.vy),nx,ny});b.vx*=1.15;b.vy*=1.15;if(b.hvT>this.t){b.hvN=b.hvU>this.t?Math.min(3,b.hvN+1):1;b.hvU=this.t+2}
 if(!this.act(b))return;const P=b.P,ev=b.ev;if(b.items.length)this.itemWall(b);
 if(b.bnc>1){b.vx*=b.bnc;b.vy*=b.bnc}
 switch(b.h){
 case'classic':this.grow(b);if(ev[0]===1){b.vx*=P.boost;b.vy*=P.boost;this.heal(b,P.healWall+b.D/2)}
  if(ev[1]===1&&b.c.wall%this.bn(b,3)===0){b.haste=P.surgeT;b.hasteM=P.surge;this.say(b,'SIÊU TỐC!');this.e('dash',{b:b.id})}break;
 case'elara':if(ev[1]===1&&b.c.wall%this.bn(b,b.P.galeN)===0)this.arrow(b,{aim:1});break;
 case'roxie':if(ev[0]===1){const e=this.near(b);if(e)this.at(b,e,{type:'shell',r:13,d:P.shell,home:e,life:2},780)}break;
 case'alice':if(ev[0]===0){const e=this.near(b);if(e)this.at(b,e,{type:'knife',r:10,d:P.knife},900);if(b.hype>=P.fanCost){b.hype-=P.fanCost;for(let i=0;i<P.fanN;i++){const a=TAU*i/P.fanN;this.shoot(b,{type:'knife',vx:dcos(a)*800,vy:dsin(a)*800,r:10,d:P.knife,life:.8})}}}break;
 case'decoy':if(b.own.ev[2]===1&&b.own.T>P.wildT*b.own.cd){const e=this.near(b);if(e)this.at(b,e,{type:'knife',r:10,d:P.knife},900)}break;
 case'lyra':{const e=this.near(b);if(e){this.at(b,e,{type:'bubble',r:ev[0]===1?26:17,d:(b.lance?P.lanceX:1)*(ev[0]===0?P.chase:1),life:4,st:b.lance?P.lanceStun:0,home:ev[0]===0?e:null},P.bub);b.lance=false}
  if(ev[1]===0&&b.c.wall%this.bn(b,P.waveN)===0){this.say(b,'SÓNG DÂNG!');for(const q of this.balls)if(q.team!==b.team&&!q.dead){const dx=q.x-b.x,dy=q.y-b.y,h=Math.abs(dx)>Math.abs(dy),x=h?(dx>0?1:-1):0,y=h?0:(dy>0?1:-1);if(q.main)this.e('wave',{x,y});this.push(q,x,y,P.wave,b,P.waveStun)}}break}
 case'borg':if(ev[1]===1&&b.c.wall%this.bn(b,P.rushN)===0){const e=this.near(b);if(e){b.rush=true;this.launch(b,e.x-b.x,e.y-b.y,2,.9);this.say(b,'HÚC!')}}break;
 case'boran':{const e=this.near(b);if(ev[0]===0&&e){const i=b.axO[0]<=this.t?0:b.axO[1]<=this.t?1:-1;if(i>=0){b.axO[i]=this.t+P.throwT;this.at(b,e,{type:'axe',r:16,d:P.throwX,sl:P.throwSl,push:160},850)}}
  if(ev[1]===2&&b.c.wall%this.bn(b,P.slideN)===0&&e){this.say(b,'TUYẾT LỞ!');this.jump(b,e,P.slideT)}break}
 case'wukong':if(ev[1]===0&&b.c.wall%this.bn(b,P.thrustN)===0){const e=this.near(b);if(e)this.thrust(b,e)}break;
 case'aria':this.note(b,0);break;
 case'zero':b.mag=Math.min(this.magMax(b),b.mag+1);if(ev[1]===0&&b.c.wall%this.bn(b,P.dumpN)===0){b.mag=this.magMax(b);b.dump=true;b.load=0;this.say(b,'XẢ BĂNG!')}break;
 case'valerius':if(ev[1]===1&&b.c.wall%this.bn(b,2)===0){b.thrust=true;this.launch(b,b.vx,b.vy,2,.9);this.say(b,'ĐÂM THẲNG!')}break;
 case'koda':if(fw)break;b.c.cl++;b.long=ev[1]===1&&b.c.cl%this.bn(b,3)===0;b.cling=b.long?P.cling2:P.cling;b.nx=nx;b.ny=ny;b.launch=0;this.e('cling',{b:b.id});break;
 case'ignatius':{const e=this.near(b);if(ev[1]===0&&b.c.wall%this.bn(b,3)===0)this.fire(b,e,true);else this.fire(b,e,false);
  if(ev[1]===2&&b.c.wall%this.bn(b,P.fwN)===0){const v=this.rnd()<.5,sz=this.hi-this.lo,p=this.lo+sz*(.3+this.rnd()*.4);this.fw.push({v,p,t:4,src:b,a:{}});this.say(b,'TƯỜNG LỬA!')}break}
 }

 const K=RULE[b.h];if(K&&K.wall)K.wall(this,b,P,ev,nx,ny,fw)}
grow(b){let g=(b.ev[0]===0?b.P.gainA:b.P.gain)+b.D*b.P.gD;if(b.ev[1]===0&&b.c.touch%this.bn(b,3)===0)g*=b.P.third;b.dmg+=g;this.e('grow',{b:b.id,v:g})}
contact(b,e){ // sát thương b gây khi chạm e
 let d=b.dmg;const P=b.P,on=this.act(b);
 if(b.kind==='image')return 0;if(b.kind==='monkey')return b.own.dmg*P.cloneX;if(b.kind==='ghost'||b.fix)return 0;if(b.kind==='decoy')return b.own.ev[0]===2?b.own.dmg*P.real:0;if(b.kind==='turret'||b.box>0)return 0;
 if(b.h==='ignatius')d*=.5;if(b.h==='elara')d*=.5;if(P.touch&&!b.kind)d*=P.touch;
 if(on)switch(b.h){
 case'roxie':if(b.zero>0)d*=P.zeroHit/P.touch;break;
 case'alice':if(b.bk)d*=b.ev[0]===1?P.back2:P.back;break;
 case'borg':if(b.rush&&b.launch>0)d*=P.rush;if(b.ret>0&&b.guard<=0){d+=b.ret;b.ret=0;this.say(b,'TRẢ ĐÒN!')}break;
 case'valerius':if(b.count){d+=b.count*(P.counter+b.D);b.count=0}if(b.thrust&&b.launch>0){d+=(e.max-e.hp)*P.miss}break;
 case'koda':if(b.ev[0]===0)d*=P.scratch;if(b.ev[0]===1&&b.launch>0)d*=P.pounce;if(b.long&&b.launch>0)d*=1.5;if(b.ev[2]===2&&this.t-b.last>5*b.cd){d*=P.hunger;this.say(b,'ĐÓI KHÁT!')}break}
 if(on){const K=RULE[b.h];if(K&&K.dmg)d=K.dmg(this,b,e,d,b.P,b.ev)}
 if(b.I.glove&&this.rnd()<b.I.glove.c){d*=b.I.glove.x;this.e('crit',{b:e.id})}if(b.drX){b.drX=false;d*=b.I.drum.x}
 if(this.shielded(e,(b.x-e.x)/len(b.x-e.x,b.y-e.y),(b.y-e.y)/len(b.x-e.x,b.y-e.y))){d*=.5;if(e.ev[1]===2&&this.act(e)){e.spin=2.5;e.count=Math.min(3,e.count+1)}}
 return d}
bleed(b,e,n){const mx=b.ev[0]===2?b.P.max2:b.P.max,m=e.bleed[b.id]||(e.bleed[b.id]={n:0,t:0,a:0});m.n=Math.min(mx,m.n+n);m.t=4;return m.n>=mx}
onFoe(b,e,mine){ // sau khi đã tính sát thương
 b.c.touch++;b.c.foe++;const gap=this.t-b.last;b.last=this.t;if(!this.act(b))return;const P=b.P,ev=b.ev;if(b.items.length)this.itemFoe(b,e);
 switch(b.h){
 case'classic':this.grow(b);
  if(ev[0]===2&&this.t-b.A>.5){b.A=this.t;this.e('boom',{x:(b.x+e.x)/2,y:(b.y+e.y)/2,r:P.boomR,c:'gold'});this.area(b,b.x,b.y,P.boomR-b.r*.5,q=>{this.hurt(q,b.dmg*P.boom,b,'boom');this.stun(q,P.boomStun)})}
  if(ev[1]===2&&b.c.foe%this.bn(b,2)===0){this.stun(e,P.stun2);this.hurt(e,e.max*P.pct,b,'boom')}break;
 case'valerius':if(b.bash>0){b.bash=0;b.launch=0;this.stun(e,P.bashStun);e.sil=Math.max(e.sil,P.bashStun);this.say(e,'CÂM LẶNG')}b.thrust=false;break;
 case'koda':{if(e.dead)break;const m=e.bleed[b.id],mx=ev[0]===2?P.max2:P.max;
  if(ev[1]===0&&m&&m.n>=mx){delete e.bleed[b.id];this.e('boom',{x:e.x,y:e.y,r:110,c:'blood'});this.say(e,'XÉ TOẠC!');this.hurt(e,m.n*P.bleed*P.burst+(e.max-e.hp)*P.miss,b,'boom');this.slow(e,.6,1.5)}
  else this.bleed(b,e,ev[0]===0||ev[0]===2?2:1);
  if(ev[0]===1&&b.launch>0&&e.immune<=0)e.root=P.root;if(ev[1]===2&&b.c.foe%this.bn(b,2)===0)this.heal(b,P.heal+b.D/2);b.bit=ev[2]===1&&b.launch>0;b.launch=0;b.long=false;break}
 case'roxie':if(b.zero>0){const l=len(e.x-b.x,e.y-b.y);this.push(e,(e.x-b.x)/l,(e.y-b.y)/l,420)}
  if(ev[0]===2)for(const u of this.balls)if(u.own===b&&u.kind==='turret'&&!u.dead&&len(u.x-e.x,u.y-e.y)<P.detR+e.r){u.dead=true;this.e('pop',{b:u.id,x:u.x,y:u.y});this.e('boom',{x:u.x,y:u.y,r:P.detR,c:'fire'});this.say(b,'KHAI TÂM!');this.area(b,u.x,u.y,P.detR,q=>this.hurt(q,b.dmg*P.det,b,'boom'));b.gear=Math.min(P.gearMax,b.gear+2);break}break;
 case'boran':this.boranHit(b);break;
 case'wukong':this.conHit(b,e);if(ev[0]===0&&!e.dead){b.spin=P.whirlT;if(this.emp(b,e)){const l=len(b.x-e.x,b.y-e.y);this.push(e,(b.x-e.x)/l,(b.y-e.y)/l,P.pull,b);this.e('dash',{b:b.id})}}break;
 case'alice':if(b.bk&&ev[0]===1)this.stun(e,P.backStun);break;
 case'lyra':if(ev[0]===2)this.zones.push({x:e.x,y:e.y,r:85,t:P.pool,src:b,a:{},w:1});break;
 case'okta':if(b.own&&!b.own.dead)this.note(b.own,1);break;
 case'borg':{b.rush=false;const l=len(e.x-b.x,e.y-b.y),x=(e.x-b.x)/l,y=(e.y-b.y)/l;
  if(ev[0]===0&&this.t-b.A>P.grabCd&&!e.dead&&e.kind!=='turret'&&e.immune<=0){b.A=this.t;const o=b.r+e.r+6;e.x=clamp(b.x-x*o,this.lo+e.r,this.hi-e.r);e.y=clamp(b.y-y*o,this.lo+e.r,this.hi-e.r);e.vx=e.vy=0;this.say(b,'QUẬT!');this.push(e,-x,-y,P.grab,b,P.grabStun)}
  else if(b.c.foe%(ev[0]===1?P.hook2:P.hookN)===0){this.stun(e,P.hookStun);this.push(e,x,y,P.hookPush,b);this.say(b,'ĐẤM MÓC!')}
  if(ev[0]===2&&b.hp<b.max*P.heatAt)e.hot={s:b,t:P.heatT,a:0};if(ev[1]===2&&b.c.foe%this.bn(b,P.madN)===0&&b.mad<5){b.mad++;b.dmg+=P.madD;this.say(b,'NỔI ĐIÊN!')}break}
 case'florian':this.sealHit(b,e);if(ev[0]===0&&!e.dead&&!(b.tf>this.t)&&!this.flowers.some(f=>f.on===e.id&&f.src===b.id)){b.tf=this.t+P.stick;this.flowers.push({x:e.x,y:e.y,src:b.id,on:e.id,t:0})}break;
 }
 const K=RULE[b.h];if(K&&K.foe)K.foe(this,b,e,P,ev)
}
onBy(b,e){
 b.c.by++;b.lastBy=this.t;if(b.items.length&&this.act(b))this.itemBy(b,e);if(b.h==='roxie'&&b.ev[1]===0&&b.c.by%this.bn(b,2)===0&&!b.dead)this.flip(b,e);if(!this.act(b))return;const P=b.P,ev=b.ev;let dx=e.x-b.x,dy=e.y-b.y;const l=len(dx,dy);dx/=l;dy/=l;
 switch(b.h){
 case'elara':
  if(ev[1]===0&&b.c.by%this.bn(b,P.hopN)===0)this.hop(b,e,true);
  if(ev[1]===2&&b.c.by%this.bn(b,P.coneN)===0)for(let i=-1;i<2;i++){const c=dcos(i*.35),s=dsin(i*.35);this.shoot(b,{vx:(dx*c-dy*s)*800,vy:(dx*s+dy*c)*800,r:11,d:P.cone,push:420,life:.35})}break;
 case'valerius':b.count=Math.min(3,b.count+1);b.sh2=false;if(ev[1]===0&&b.c.by%this.bn(b,3)===0&&b.guard<=0){b.guard=1;this.say(b,'KHIÊN CHẮN!')}break;
 case'alice':if(ev[1]===0&&b.c.by%this.bn(b,P.swapN)===0){let u=null,m=-1;for(const q of this.balls)if(q.own===b&&q.kind==='decoy'&&!q.dead){const w=len(q.x-e.x,q.y-e.y);if(w>m){m=w;u=q}}if(u){this.e('blink',{b:b.id,x:b.x,y:b.y});this.swap(b,u);b.immune=P.swapSafe;this.say(b,'HOÁN ĐỔI!')}}break;
 case'lyra':if(ev[1]===1&&b.c.by%this.bn(b,2)===0){b.ward=Math.max(b.ward,P.flowSh);b.haste=2;b.hasteM=1.3;this.heal(b,(b.max-b.hp)*P.flowHeal)}break;
 case'borg':if(ev[1]===0&&b.c.by%this.bn(b,P.guardN)===0){b.guard=P.guardT;b.ret=0;this.say(b,'GỒNG!')}break;
 case'boran':this.addNu(b,P.rHurt);if(ev[1]===1&&b.c.by%this.bn(b,P.chainN)===0){const L=[[b.x-this.lo,-1,0],[this.hi-b.x,1,0],[b.y-this.lo,0,-1],[this.hi-b.y,0,1]];let m=L[0];for(const q of L)if(q[0]>m[0])m=q;b.haul={nx:m[1],ny:m[2],t:1.2,hit:[],m:P.chainX,cb:()=>this.boranHit(b)};this.say(b,'XÍCH KÉO!');this.e('dash',{b:b.id})}break;
 case'wukong':this.con(b,P.cHurt);if(ev[1]===1&&b.c.by%this.bn(b,P.vaultN)===0){this.say(b,'KÌNH THIÊN!');b.emp=this.emp(b,null);this.jump(b,e,P.vaultT)}break;
 case'ariston':this.addNu(b,P.fHurt);if(ev[1]===0&&b.c.by%this.bn(b,P.guardN)===0&&b.guard<=0){b.guard=P.guardT;this.say(b,'THẾ THỦ!')}
  if(ev[1]===1&&b.c.by%this.bn(b,P.prayN)===0&&b.hp<b.max*.5){b.regen=P.prayT;b.regenV=P.prayHeal;this.say(b,'LỜI NGUYỆN!')}break;
 case'aria':this.note(b,2);if(ev[1]===0&&b.c.by%this.bn(b,P.rideN)===0&&this.kid(b,'okta')){b.ride=P.rideT;this.say(b,'GẮN KẾT!')}break;
 case'zero':if(ev[1]===1&&b.c.by%this.bn(b,P.hopN)===0){this.push(b,-dx,-dy,650);b.guard=1;b.ward=Math.max(b.ward,P.hopSh);b.mag=this.magMax(b);b.load=0;this.e('dash',{b:b.id})}break;
 case'ignatius':if(ev[1]===1&&b.c.by%this.bn(b,2)===0){let bx=b.x,by=b.y,m=-1;for(let i=0;i<6;i++){const sz=this.hi-this.lo-120,x=this.lo+60+this.rnd()*sz,y=this.lo+60+this.rnd()*sz;let q=1e9;for(const o of this.balls)if(o!==b&&!o.dead)q=Math.min(q,len(o.x-x,o.y-y)*(o.team===b.team?2:1));if(q>m){m=q;bx=x;by=y}}
   const ox=b.x,oy=b.y;this.e('blink',{b:b.id,x:ox,y:oy,x2:bx,y2:by});b.x=bx;b.y=by;this.e('boom',{x:ox,y:oy,r:160,c:'fire'});this.area(b,ox,oy,130,q=>{const k=len(q.x-ox,q.y-oy);this.hurt(q,b.dmg*P.blink,b,'boom');this.mark(b,q,2);this.push(q,(q.x-ox)/k,(q.y-oy)/k,500)});this.fire(b,this.near(b),false)}break;
 case'florian':if(ev[1]===2&&b.c.by%this.bn(b,3)===0){b.guard=P.guard;b.immune=Math.max(b.immune,P.guard);this.say(b,'THẾ THỦ!')}break;
 }
 const K=RULE[b.h];if(K&&K.by)K.by(this,b,e,P,ev)
}
swap(a,b){const x=a.x,y=a.y;a.x=b.x;a.y=b.y;b.x=x;b.y=y;for(const q of[a,b]){q.x=clamp(q.x,this.lo+q.r,this.hi-q.r);q.y=clamp(q.y,this.lo+q.r,this.hi-q.r)}}
flip(b,e){const x=b.x,y=b.y,l=len(x-e.x,y-e.y),d=b.P.flipD;b.x=clamp(x+(x-e.x)/l*d,this.lo+b.r,this.hi-b.r);b.y=clamp(y+(y-e.y)/l*d,this.lo+b.r,this.hi-b.r);b.stun=0;this.say(b,'BẤT NGỜ!');this.e('boom',{x,y,r:110,c:'gold'});this.area(b,x,y,90,q=>this.stun(q,b.P.flipStun))}
dropGear(b,x,y){const sz=this.hi-this.lo-120;this.flowers.push({x:x===undefined?this.lo+60+this.rnd()*sz:x,y:y===undefined?this.lo+60+this.rnd()*sz:y,src:b.id,on:-1,t:0,g:1,vx:0,vy:0,k:0})}
tick(b){
 const dn=k=>{if(b[k]>0)b[k]-=DT};
 ['stun','stunCD','sil','root','slowT','immune','vuln','haste','free','launch','undy','wallCD','spin','ride','firm','stone','king','frz'].forEach(dn);if(b.items.length&&b.egg<=0)this.itemTick(b);
 if(b.firm>0){b.slowT=0;b.root=0}if(b.wardT>0){b.wardT-=DT;if(b.wardT<=0)b.ward=0}
 if(b.beast>0){b.beast-=DT;if(b.beast<=0)b.r/=b.P.wakeSize}
 if(b.judge){const j=b.judge,e=j.e,P=b.P;j.t-=DT;if(j.t<=0){b.judge=null;if(!e.dead){const k=b.ev[2]===2;this.e('judge',{b:b.id,x:e.x,y:e.y});this.hurt(e,b.dmg*P.judgeX,b,k?'true':'big');if(!e.dead)this.hurt(e,(e.max-e.hp)*P.judgeTrue,b,'true');if(k&&!e.dead){e.sil=Math.max(e.sil,P.judgeSil);this.say(e,'CÂM LẶNG')}const l=len(e.x-b.x,e.y-b.y);this.push(e,(e.x-b.x)/l,(e.y-b.y)/l,P.bladePush*1.6,b)}}}
 if(b.egg>0){b.egg-=DT;if(b.egg<=0&&b.eggI){const m=b.eggI,own=b.h==='dracula'?b.P.mistHp:b.h==='ignatius'&&b.ev[2]===2?b.P.egg:0;b.eggI=null;if(m.hp>=own||!b.phx){b.hp=b.max*m.hp;b.immune=.5;b.lcd=0;this.say(b,'HỒI SINH!');this.e('feather',{b:b.id});return}}if(b.egg<=0&&b.h==='dracula'){b.hp=b.max*b.P.mistHp;b.immune=.5;b.lcd=0;this.say(b,'HỒI SINH!');this.e('rage',{b:b.id,f:1});return}if(b.egg<=0){b.hp=b.max*b.P.egg;this.e('boom',{x:b.x,y:b.y,r:170,c:'fire'});this.area(b,b.x,b.y,130,q=>{this.hurt(q,b.dmg*2,b,'boom');this.mark(b,q,2)})}return}
 for(const k in b.bleed){const m=b.bleed[k];m.t-=DT;m.a+=DT;if(m.a>=.5){m.a-=.5;const s=this.balls[this.bi(+k)];this.hurt(b,m.n*s.P.bleed*.5,s,'dot');if(b.dead)return}if(m.t<=0)delete b.bleed[k]}
 for(const k in b.burn){const m=b.burn[k];m.t-=DT;m.a+=DT;if(m.a>=.5){m.a-=.5;const s=this.balls[this.bi(+k)];this.hurt(b,(s.P.burn+s.P.per*m.n)*.5*(s.ev[2]===1&&this.t>6*s.cd?s.P.hot:1),s,'dot');if(b.dead)return;if(b.egg>0)return}if(m.t<=0)delete b.burn[k]}
 if(b.brn){const m=b.brn;m.t-=DT;m.a+=DT;if(m.a>=.5){m.a-=.5;this.hurt(b,m.v*m.n*.5,m.s,'dot');if(b.dead||b.egg>0)return}if(m.t<=0)b.brn=null}
 if(b.hot){const m=b.hot;m.t-=DT;m.a+=DT;if(m.a>=.5){m.a-=.5;this.hurt(b,m.s.P.heat*.5,m.s,'dot');if(b.dead)return}if(m.t<=0)b.hot=null}
 if(b.regen>0){b.regen-=DT;b.hp=Math.min(b.max,b.hp+b.regenV*DT)}
 if(b.seal){b.seal.t-=DT;if(b.seal.t<=0)b.seal=null}
 if(b.guard>0){b.guard-=DT;if(b.guard<=0&&b.h==='valerius'&&this.act(b)){const e=this.near(b);if(e){b.bash=1;this.launch(b,e.x-b.x,e.y-b.y,2.2,1)}}}
 if(b.cling>0){b.cling-=DT;if(b.cling<=0){const e=this.near(b);if(e)this.launch(b,e.x-b.x,e.y-b.y,b.long?3:2,1.2)}return}
 if(b.kind&&b.kind!=='turret'&&b.life!==undefined){b.life-=DT;if(b.life<=0||b.own.dead){b.dead=true;this.unitDie(b);return}}
 if(!this.act(b))return;
 b.T+=DT;b.C+=DT;const P=b.P,ev=b.ev;{const K=RULE[b.h];if(K&&K.tick){K.tick(this,b,P,ev);if(b.dead)return}}
 switch(b.h){
 case'classic':if(ev[2]===2&&b.C>=P.regenT*b.cd){b.C=0;this.heal(b,P.regen+b.D/2)}break;
 case'turret':b.life-=DT;b.F-=DT;if(b.life<=0||b.own.dead){b.dead=true;this.e('pop',{b:b.id,x:b.x,y:b.y});break}{const e=this.near(b);if(e){const l=len(e.x-b.x,e.y-b.y);b.ax=(e.x-b.x)/l;b.ay=(e.y-b.y)/l;if(b.F<=0){b.F=P.turT;this.at(b,e,{type:'shell',r:13,d:P.tur,home:e,life:2},780)}}}break;
 case'roxie':{b.F=(b.F===undefined?P.gearT-1:b.F)+DT;if(b.F>=P.gearT*(ev[2]===1&&b.T>P.fastT*b.cd?.5:1)){b.F=0;if(this.flowers.filter(f=>f.src===b.id).length<P.gearMax)this.dropGear(b)}
  for(const f of this.flowers)if(f.src===b.id){const l=len(f.x-b.x,f.y-b.y);if(l<b.r+P.reach){this.flowers.splice(this.flowers.indexOf(f),1);b.gear=Math.min(P.gearMax,b.gear+1);b.c.pick++;this.e('pick',{b:b.id,x:f.x,y:f.y,g:1});if(ev[1]===2&&b.c.pick%this.bn(b,3)===0)this.dropGear(b,b.x,b.y);break}if(ev[0]===0&&l<P.mag){f.x+=(b.x-f.x)/l*340*DT;f.y+=(b.y-f.y)/l*340*DT}}
  const n=this.kids(b,'turret'),need=n?2:P.need;if(n<(ev[1]===1?2:1)&&b.gear>=need){b.gear-=need;this.turret(b)}
  else if(n&&b.gear>=P.need){b.gear-=P.need;const u=this.kid(b,'turret'),e=this.near(b);if(u){u.life=P.turLife;u.hp=u.max;this.e('focus',{b:u.id});if(e)for(let i=-1;i<2;i++){const q=this.at(u,e,{type:'shell',r:13,d:P.tur,home:e,life:2},780),c=dcos(i*.5),z=dsin(i*.5),x=q.vx;q.vx=x*c-q.vy*z;q.vy=x*z+q.vy*c}}}
  if(ev[2]===2&&b.C>=P.fixT*b.cd){b.C=0;if(n)this.heal(b,P.fix*n)}
  if(ev[2]===0){if(b.zero>0){b.zero-=DT;if(b.zero<=0){b.r/=1.5;b.kn/=2;b.ward=0;this.e('boom',{x:b.x,y:b.y,r:190,c:'fire'});this.area(b,b.x,b.y,170,q=>this.hurt(q,b.dmg*P.zeroBoom,b,'big'))}}else if(b.zero===undefined&&(b.T>P.zeroT*b.cd||b.c.pick>=P.zeroGears)){b.zero=P.zeroLife;b.r*=1.5;b.kn*=2;b.ward+=P.zeroSh;this.say(b,'T-ZERO!');this.e('focus',{b:b.id})}}break}
 case'alice':if(b.box>0){b.box-=DT;if(b.box<=0){b.boxD=0;const e=this.near(b);if(e){const l=len(e.vx,e.vy),o=e.r+b.r+6;this.e('blink',{b:b.id,x:b.x,y:b.y});b.x=clamp(e.x-e.vx/l*o,this.lo+b.r,this.hi-b.r);b.y=clamp(e.y-e.vy/l*o,this.lo+b.r,this.hi-b.r);this.say(b,'SAU LƯNG!');this.hurt(e,b.dmg*P.boxHit,b,'lunge');this.stun(e,P.boxStun)}}break}
  b.F=(b.F===undefined?P.decoyT-2:b.F)+DT;if(b.F>=P.decoyT){b.F=0;if(this.kids(b,'decoy')<P.decoyMax)this.decoy(b)}
  if(ev[2]===0&&b.C>=P.boxT*b.cd){b.C=0;b.box=P.boxDur;b.boxD=0;this.say(b,'VÀO HỘP!')}
  if(ev[2]===1&&!b.wild&&b.T>P.wildT*b.cd){b.wild=true;this.say(b,'VẠN BIẾN!');this.addHype(b,100)}break;
 case'lyra':if(ev[2]===0&&b.C>=P.floodT*b.cd){b.C=0;const e=this.near(b);if(e)this.met.push({x:e.x,y:e.y,t:.9,src:b,r:120,on:e,w:1})}
  if(ev[2]===2&&b.C>=P.bubT*b.cd){b.C=0;b.ward=Math.max(b.ward,P.bubSh);b.bubW=true}break;
 case'borg':if(ev[2]===0&&b.C>=P.arenaT*b.cd&&!this.cage){const e=this.near(b);if(e&&len(e.x-b.x,e.y-b.y)<250){b.C=0;const R=P.arenaR,x=clamp((e.x+b.x)/2,this.lo+R,this.hi-R),y=clamp((e.y+b.y)/2,this.lo+R,this.hi-R);this.cage={x,y,r:R,t:P.arenaDur,src:b,in:this.balls.filter(q=>!q.dead&&q.kind!=='turret'&&len(q.x-x,q.y-y)<R+60).map(q=>q.id)};this.say(b,'ĐẤU TRƯỜNG!');this.e('cage',{x,y,r:R})}}break;
 case'aria':if(b.wq.length&&(b.wqT-=DT)<=0){b.wqT=P.waveGap;this.swave(b,b.wq.shift())}
  if(b.okT>0){b.okT-=DT;if(b.okT<=0)this.callOkta(b)}
  {const o=this.kid(b,'okta');if(ev[2]===2&&b.C>=P.harmT*b.cd){b.C=0;this.heal(b,P.harm);if(o)this.heal(o,P.harm)}
  if(o&&ev[0]===2)for(const e of this.balls)if(e.team!==b.team&&!e.dead&&!(b.sw[e.id]>this.t)&&segD(e.x,e.y,b.x,b.y,o.x,o.y)<e.r+4){b.sw[e.id]=this.t+P.ropeT;this.hurt(e,P.rope,b,'sword')}}break;
 case'zero':if(b.T<=DT*1.5)b.mag=P.mag;this.gun(b);break;
 case'elara':b.ang+=TAU/1.5*DT;b.F=(b.F||0)+DT;{const iv=P.every*(ev[0]===2?P.pullT:1)*(ev[2]===1&&b.T>P.hasteT*b.cd?P.haste:1);if(b.F>=iv){b.F=0;this.arrow(b,{})}}
  if(this.t>=b.hopT&&b.launch<=0&&b.root<=0){const e=this.near(b);if(e){const x=e.x-b.x,y=e.y-b.y,l=len(x,y);if(l<b.r+e.r+P.hopR&&(x*b.vx+y*b.vy)>.5*l*len(b.vx,b.vy)){b.hopT=this.t+P.hopCd*b.cd;this.hop(b,e)}}}
  if(ev[2]===2&&b.C>=P.bigT*b.cd){b.C=0;const e=this.near(b);if(e){const l=len(e.x-b.x,e.y-b.y);this.say(b,'THẦN TIỄN!');this.shoot(b,{type:'big',vx:(e.x-b.x)/l*1050,vy:(e.y-b.y)/l*1050,r:28,d:P.big,pass:true,far:true,grow:true})}}break;
 case'boran':{b.ang+=b.wd*TAU/P.axTurn*DT*(1+P.rSpin*Math.floor(b.nu/10))*(b.spin>0?P.spinX:1);this.nuTick(b,ev[2]===1);if(ev[2]===1&&b.T>P.floorT*b.cd&&b.nu<P.floor)b.nu=P.floor;
  if(ev[2]===0&&b.C>=P.wakeT*b.cd&&b.nu>=P.wakeNeed&&!(b.beast>0)){b.C=-P.wakeDur;b.nu=0;b.beast=b.firm=P.wakeDur;b.r*=P.wakeSize;this.say(b,'THỨC TỈNH!');this.e('rage',{b:b.id,f:1})}break}
 case'wukong':b.ang+=b.wd*TAU/P.stTurn*DT*(b.spin>0?2:1);this.nuTick(b);
  if(ev[2]===0&&b.C>=P.kingT*b.cd){b.C=0;b.king=b.firm=b.haste=P.kingDur;b.hasteM=P.kingSpd;this.say(b,'ĐẠI THÁNH!');this.e('boom',{x:b.x,y:b.y,r:300,c:'gold'});this.area(b,b.x,b.y,260,q=>{const l=len(q.x-b.x,q.y-b.y);this.push(q,(q.x-b.x)/l,(q.y-b.y)/l,P.kingPush,b)})}break;
 case'ariston':{const auto=ev[2]===0&&b.T>P.autoT*b.cd;if(b.guard<=0)b.ang+=b.wd*TAU/(P.bladeTurn*(ev[0]===2?P.heavyTurn:1))*DT;this.nuTick(b,auto);if(auto&&b.nu<100){const o=b.nuT;this.addNu(b,P.autoF*DT);b.nuT=o}break}
 case'valerius':{b.ang+=b.wd*TAU/2*DT*(b.spin>0?3:1);
  if(ev[2]===1&&b.C>=P.whirlT*b.cd){b.C=0;b.haste=1.5;b.hasteM=1.45;this.say(b,'CUỒNG PHONG!');this.e('boom',{x:b.x,y:b.y,r:b.r+110,c:'steel'});this.area(b,b.x,b.y,b.r+80,q=>{this.hurt(q,b.dmg*P.whirl,b,'sword');this.slow(q,.3,1.5)})}
  if(ev[2]===2&&!b.sh2&&this.t-b.lastBy>P.sh2*b.cd)b.sh2=true;
  break}
 case'koda':if(ev[2]===0&&b.C>=P.formT*b.cd){b.C=0;b.phase=P.form;this.say(b,'THÚ TÍNH!')}if(b.phase>0)b.phase-=DT;break;
 case'ignatius':if(ev[2]===0&&b.C>=P.metT*b.cd){b.C=0;let bx=null,m=-1;for(const e of this.balls)if(e.team!==b.team&&!e.dead){let n=0;this.area(b,e.x,e.y,150,()=>n++);if(n>m){m=n;bx=e}}if(bx)this.met.push({x:bx.x,y:bx.y,t:1,src:b,r:150,on:bx})}break;
 case'florian':{b.F=(b.F||P.every-1.5)+DT;const iv=ev[0]===1?P.every2:P.every,mx=ev[0]===1?P.max2:P.max;if(b.F>=iv){b.F=0;if(this.flowers.filter(f=>f.src===b.id).length<mx){const sz=this.hi-this.lo-120;this.flowers.push({x:this.lo+60+this.rnd()*sz,y:this.lo+60+this.rnd()*sz,src:b.id,on:-1,t:0})}}
  if(ev[2]===0&&b.C>=P.kT*b.cd){b.C=0;this.say(b,'KIẾM THẾ!');for(const e of this.balls)if(e.team!==b.team&&!e.dead)e.seal={src:b.id,m:15,t:4,k:true}}
  if(b.charge>0){b.charge-=DT;if(b.charge<=0){const e=this.near(b);if(e){b.dash=.9;b.dh=[];b.dt=e;b.dx=e.x-b.x;b.dy=e.y-b.y;this.e('dash',{b:b.id,big:true})}}}
  for(const f of this.flowers)if(f.src===b.id&&f.on<0){const l=len(f.x-b.x,f.y-b.y);if(l<P.mag&&l>1){f.x+=(b.x-f.x)/l*260*DT;f.y+=(b.y-f.y)/l*260*DT}}
  if(!(b.charge>0)&&!b.dash)for(const f of this.flowers)if(f.src===b.id&&(f.on<0?len(f.x-b.x,f.y-b.y)<b.r+22:f.t>.6&&len(f.x-b.x,f.y-b.y)<b.r+this.balls[this.bi(f.on)].r+8)){this.pickFlower(b,f);break}
  break}
 }
}
bi(id){for(let i=0;i<this.balls.length;i++)if(this.balls[i].id===id)return i;return 0}
move(b){
 if(b.lat||b.hold>this.t)return;if(b.gh&&RULE[b.h].mv(this,b))return;
 if(b.fly){const f=b.fly,v=1400;f.t-=DT;f.o-=DT;b.vx=f.x*v;b.vy=f.y*v;b.x+=b.vx*DT;b.y+=b.vy*DT;const c=this.cage,hit=b.x-b.r<=this.lo||b.x+b.r>=this.hi||b.y-b.r<=this.lo||b.y+b.r>=this.hi||(c&&c.in.includes(b.id)&&len(b.x-c.x,b.y-c.y)+b.r>c.r)||this.fw.some(w=>Math.abs((w.v?b.x:b.y)-w.p)<b.r);b.x=clamp(b.x,this.lo+b.r,this.hi-b.r);b.y=clamp(b.y,this.lo+b.r,this.hi-b.r);if(hit&&f.o<=.09)this.flyHit(b,null);else if(f.t<=0)b.fly=null;return}
 if(b.air){const A=b.air,e=A.e;A.t-=DT;if(A.t>.12&&!e.dead){A.tx=e.x;A.ty=e.y}const q=clamp(1-A.t/A.T,0,1);b.x=clamp(A.x+(A.tx-A.x)*q,this.lo+b.r,this.hi-b.r);b.y=clamp(A.y+(A.ty-A.y)*q,this.lo+b.r,this.hi-b.r);if(A.t<=0)this.land(b);return}
 if(b.haul){const h=b.haul,v=h.v||SPEED*2.8;h.t-=DT;b.vx=h.nx*v;b.vy=h.ny*v;b.x+=b.vx*DT;b.y+=b.vy*DT;for(const e of this.balls)if(e.team!==b.team&&!e.dead&&!h.hit.includes(e.id)&&len(e.x-b.x,e.y-b.y)<b.r+e.r+6){h.hit.push(e.id);b.last=this.t;this.hurt(e,b.dmg*h.m,b,'lunge');if(!h.thru)this.push(e,h.nx,h.ny,380,b);if(h.cb&&!b.dead)h.cb(e);if(!b.haul||b.dead)return}
  const o=(h.nx<0&&b.x-b.r<=this.lo)||(h.nx>0&&b.x+b.r>=this.hi)||(h.ny<0&&b.y-b.r<=this.lo)||(h.ny>0&&b.y+b.r>=this.hi);b.x=clamp(b.x,this.lo+b.r,this.hi-b.r);b.y=clamp(b.y,this.lo+b.r,this.hi-b.r);if(o||h.t<=0){b.haul=null;const k=o?-1:1,v=SPEED*b.spd;b.vx=k*h.nx*v+(o?h.ny*200:0);b.vy=k*h.ny*v+(o?h.nx*200:0);if(o)this.onWall(b,-h.nx,-h.ny,false);if(h.end&&!b.dead&&!b.haul)h.end()}return}
 if(b.h==='ariston'&&b.guard>0)return;
 if(b.fix||b.box>0||b.egg>0||b.stun>0||b.cling>0||b.charge>0)return;
 if(b.dash){if(!b.dh.includes(b.dt.id)&&!b.dt.dead){const q=len(b.dt.x-b.x,b.dt.y-b.y);b.fl={x:clamp(b.dt.x+(b.dt.x-b.x)/q*130,this.lo+b.r,this.hi-b.r),y:clamp(b.dt.y+(b.dt.y-b.y)/q*130,this.lo+b.r,this.hi-b.r)}}const f=b.fl;b.dash-=DT;const dx=f.x-b.x,dy=f.y-b.y,l=len(dx,dy),v=SPEED*b.spd*2.5;b.vx=dx/l*v;b.vy=dy/l*v;const st=Math.min(l,v*DT);b.x+=dx/l*st;b.y+=dy/l*st;
  for(const e of this.balls)if(e.team!==b.team&&!e.dead&&!b.dh.includes(e.id)&&len(e.x-b.x,e.y-b.y)<b.r+e.r+6){b.dh.push(e.id);b.last=this.t;this.hurt(e,b.dmg*(b.ev[0]===2?b.P.lunge3:b.P.lunge)*(b.quick?b.P.quick:1),b,'lunge');if(b.ev[0]===2){const s=(e.x-b.x)*-dy+(e.y-b.y)*dx>0?1:-1;this.push(e,-dy/l*s,dx/l*s,620)}this.sealHit(b,e)}
  if(l<=26||b.dash<=0||this.over)this.endLunge(b);b.x=clamp(b.x,this.lo+b.r,this.hi-b.r);b.y=clamp(b.y,this.lo+b.r,this.hi-b.r);return}
 if(b.root>0)return;
 let tg=SPEED*b.spd*(b.haste>0?b.hasteM:1)*(b.slowT>0?1-b.slow:1)*(b.launch>0?b.launchM:1);
 if(b.h==='classic'&&b.ev[2]===1&&b.T>5*b.cd)tg*=b.P.fast;
 if(b.h==='boran')tg*=1+b.P.rSpd*Math.floor(b.nu/10);if(b.h==='roxie')tg*=1+b.P.gearSpd*b.gear;if(b.mad)tg*=1+b.P.mad*b.mad;if(b.h==='lyra'&&b.ev[2]===1&&b.T>b.P.tideT*b.cd)tg*=1.25;
 const KR=RULE[b.h];if(KR&&KR.spd&&!b.kind)tg*=KR.spd(this,b);tg*=this.itemSpd(b);
 const hu=b.H.hunt;let e=this.near(b),pull=(hu&&b.ev[hu[0]]===hu[1])||b.kind==='monkey'||b.zero>0||b.hunt6?HUNTF:0;if(b.charm){if(b.charm.t<this.t||b.charm.k.dead)b.charm=null;else{e=b.charm.k;pull=2600}}
 else if(b.kind==='okta')e=null;else if(b.ev[0]===(b.h==='florian'?1:0)&&(b.h==='florian'||(b.h==='roxie'&&!(b.zero>0)))){let m=1e9;for(const f of this.flowers)if(f.src===b.id&&f.on<0){const l=len(f.x-b.x,f.y-b.y);if(l<m){m=l;e=f;pull=b.h==='roxie'?900:1100}}}
 if(e){let dx=e.x-b.x,dy=e.y-b.y;const l=len(dx,dy);
  if(b.h==='elara'){if(dx*b.vx+dy*b.vy<0)tg*=1.2}else if(pull&&b.launch<=0&&b.free<=0){b.vx+=dx/l*pull*DT;b.vy+=dy/l*pull*DT}}
 const s=len(b.vx,b.vy),n=s+(tg-s)*Math.min(1,3.2*DT),m=Math.min(n,1500)/s;b.vx*=m;b.vy*=m;
 const oy=b.y,ox=b.x;b.x+=b.vx*DT;b.y+=b.vy*DT;
 const lo=this.lo+b.r,hi=this.hi-b.r;let nx=0,ny=0;if(b.x<lo){b.x=lo;nx=1;b.vx=Math.abs(b.vx)}else if(b.x>hi){b.x=hi;nx=-1;b.vx=-Math.abs(b.vx)}
 if(b.y<lo){b.y=lo;ny=1;b.vy=Math.abs(b.vy)}else if(b.y>hi){b.y=hi;ny=-1;b.vy=-Math.abs(b.vy)}
 if(nx||ny){this.slamWall(b);if(b.dead)return;this.onWall(b,nx,ny,false)}
 const K=this.cage;if(K&&K.in.includes(b.id)){const dx=b.x-K.x,dy=b.y-K.y,l=len(dx,dy);if(l>K.r+70)K.in=K.in.filter(i=>i!==b.id);else if(l+b.r>K.r){const x=dx/l,y=dy/l,o=K.r-b.r;b.x=K.x+x*o;b.y=K.y+y*o;const v=b.vx*x+b.vy*y;if(v>0){b.vx-=2*v*x;b.vy-=2*v*y;this.slamWall(b);if(b.dead)return;this.onWall(b,-x,-y,true)}}}
 for(const f of this.fw){const p=f.v?b.x:b.y,o=f.v?ox:oy;if(Math.abs(p-f.p)<b.r&&Math.abs(p-f.p)<Math.abs(o-f.p)+1e-9){const s=o>f.p?1:-1;if(f.v)b.vx=Math.abs(b.vx)*s;else b.vy=Math.abs(b.vy)*s;
   if(b.team!==f.src.team&&!(f.a[b.id]>this.t)){f.a[b.id]=this.t+.5;this.hurt(b,f.src.dmg,f.src,'proj');this.mark(f.src,b,1)}if(!b.dead)this.onWall(b,f.v?s:0,f.v?0:s,true)}}
}
collide(a,b){
 let dx=b.x-a.x,dy=b.y-a.y;const l=len(dx,dy),R=a.r+b.r;if(l>=R)return;
 if(a.gh||b.gh||a.soft||b.soft)return;if(a.dash||b.dash||a.air||b.air||a.haul||b.haul||a.lat||b.lat||a.chaos||b.chaos||a.vd||b.vd||a.bat>0||b.bat>0)return;if(a.fly||b.fly){const m=a.fly?a:b,o=m===a?b:a;if(o===m.fly.s&&m.fly.o>-.1)return;this.flyHit(m,o);return}
 if(a.thru>0||b.thru>0){const m=a.thru>0?a:b,o=m===a?b:a;if(o.team!==m.team)RULE[m.h].through(this,m,o,m.P);return}const foe=a.team!==b.team;dx/=l;dy/=l;
 if(foe&&(a.phase>0||b.phase>0)){for(const[p,q]of[[a,b],[b,a]])if(p.phase>0&&!(p.pair[q.id]>this.t)){p.pair[q.id]=this.t+.6;p.last=this.t;this.hurt(q,p.dmg,p,'sword');if(!q.dead)this.bleed(p,q,1)}return}
 if(a.fix||b.fix){if(!foe)return;const m=a.fix?b:a,f=m===b?a:b,s=m===b?1:-1;m.x+=dx*(R-l)*s;m.y+=dy*(R-l)*s;const vn=(m.vx*dx+m.vy*dy)*s;if(vn<0){m.vx-=2*vn*dx*s;m.vy-=2*vn*dy*s}
  if(!(m.pair[f.id]>this.t)){m.pair[f.id]=this.t+.3;const d=m.stun>0||m.zs?0:this.contact(m,f),x=f.x+dx*f.r*s,y=f.y+dy*f.r*s;this.e('clash',{a:m.id,b:f.id,x,y,p:300+d*8});const K=RULE[f.h];if(d&&!(K&&K.tough&&K.tough(this,f)))this.hurt(f,d,m,'hit',x,y);if(K&&K.touched&&!m.dead)K.touched(this,f,m)}return}
 if(a.cling>0||b.cling>0){const m=a.cling>0?b:a,s=m===b?1:-1,o=R-l;m.x+=dx*o*s;m.y+=dy*o*s;m.x=clamp(m.x,this.lo+m.r,this.hi-m.r);m.y=clamp(m.y,this.lo+m.r,this.hi-m.r);const vn=(m.vx*dx+m.vy*dy)*s;if(vn<0){m.vx-=2*vn*dx*s;m.vy-=2*vn*dy*s}return}
 const fa=a.zs||a.stun>0||a.egg>0||a.box>0||(a.h==='ariston'&&a.guard>0),fb=b.zs||b.stun>0||b.egg>0||b.box>0||(b.h==='ariston'&&b.guard>0),ma=fa?0:1,mb=fb?0:1,o=R-l,tm=ma+mb||1;
 a.x-=dx*o*(ma||(!mb?1:0))/tm;a.y-=dy*o*(ma||(!mb?1:0))/tm;b.x+=dx*o*mb/tm;b.y+=dy*o*mb/tm;
 const va=a.vx*dx+a.vy*dy,vb=b.vx*dx+b.vy*dy,rel=va-vb;a.bk=vb>40;b.bk=va<-40;
 if(rel>0){const wa=a.r*a.r,wb=b.r*b.r,k=2*rel/(wa+wb);a.vx-=k*wb*dx;a.vy-=k*wb*dy;b.vx+=k*wa*dx;b.vy+=k*wa*dy}
 if(!foe||a.egg>0||b.egg>0)return;
 if(a.pair[b.id]>this.t)return;a.pair[b.id]=this.t+.3;
 const x=a.x+dx*a.r,y=a.y+dy*a.r;
 const ga=a.h==='florian'&&a.guard>0,gb=b.h==='florian'&&b.guard>0;
 const da=a.stun>0||a.zs?0:this.contact(a,b),db=b.stun>0||b.zs?0:this.contact(b,a);
 this.push(a,-dx,-dy,KICK*b.kn,b);this.push(b,dx,dy,KICK*a.kn,a);
 this.e('clash',{a:a.id,b:b.id,x,y,p:Math.abs(rel)+da*8+db*8});
 const Ka=RULE[a.h],Kb=RULE[b.h],ta=Ka&&Ka.pure&&Ka.pure(this,a)?'true':'hit',tb=Kb&&Kb.pure&&Kb.pure(this,b)?'true':'hit';
 if(da)this.hurt(b,da,a,ta,x,y);if(db)this.hurt(a,db,b,tb,x,y);
 for(const[p,q,d]of[[a,b,db],[b,a,da]])if(d&&!q.dead&&p.I.thorn){this.hurt(q,d*p.I.thorn.x,p,'dot');if(!q.dead)this.crackOn(q,p.I.thorn.t)}
 if(ga)this.stun(b,1);if(gb)this.stun(a,1);
 for(const[p,q]of[[a,b],[b,a]])if(p.box>0&&!p.dead&&!q.dead){p.box=0;const d=p.boxD*p.P.boxBack;p.boxD=0;this.say(p,'BỊ LỪA!');this.e('blink',{b:p.id,x:p.x,y:p.y});this.swap(p,q);this.hurt(q,d,p,'big');this.stun(q,1);return}
 if(!a.dead)this.onFoe(a,b);if(!b.dead)this.onFoe(b,a);if(!a.dead&&(db||!b.kind))this.onBy(a,b);if(!b.dead&&(da||!a.kind))this.onBy(b,a);
}
projs(){const zt=this.zst;
 for(const p of this.proj){if(zt&&(p.w5||p.team!==zt.b.team))continue;
  p.life-=DT;if(p.home&&!p.home.dead){const l=len(p.home.x-p.x,p.home.y-p.y),v=len(p.vx,p.vy);p.vx+=(p.home.x-p.x)/l*v*4*DT;p.vy+=(p.home.y-p.y)/l*v*4*DT;const n=len(p.vx,p.vy);p.vx*=v/n;p.vy*=v/n}
  if(p.big&&p.r<46)p.r+=14*DT;
  p.x+=p.vx*DT;p.y+=p.vy*DT;const b=p.src;
  const lo=this.lo,hi=this.hi;if(p.x<lo||p.y<lo||p.x>hi||p.y>hi){if(p.ric>0){p.ric--;p.hit=[];if(p.x<lo||p.x>hi)p.vx=-p.vx;if(p.y<lo||p.y>hi)p.vy=-p.vy;p.x=clamp(p.x,lo,hi);p.y=clamp(p.y,lo,hi)}
   else if(p.on&&p.type!=='shuri'&&p.type!=='kknife'&&p.type!=='knife'){p.life=0;p.x=clamp(p.x,lo+8,hi-8);p.y=clamp(p.y,lo+8,hi-8);p.on(this,p,null);this.e('pwall',{x:p.x,y:p.y,type:p.type})}
   else if(!p.pass||p.x<lo-90||p.y<lo-90||p.x>hi+90||p.y>hi+90){p.life=0;if(p.type==='fire'){p.x=clamp(p.x,lo+8,hi-8);p.y=clamp(p.y,lo+8,hi-8);this.boomFire(b,p,null)}if(p.type==='bubble')this.bubble(b,p,null);if(p.ex){this.e('boom',{x:clamp(p.x,lo,hi),y:clamp(p.y,lo,hi),r:b.P.boomR,c:'steel'});this.area(b,p.x,p.y,b.P.boomR,q=>this.hurt(q,b.dmg*p.d*b.P.boom,b,'proj'))}this.e('pwall',{x:clamp(p.x,lo,hi),y:clamp(p.y,lo,hi),type:p.type})}continue}
  if(p.life<=0)continue;
  if(SMALL[p.type])for(const e of this.balls)if(e.h==='wukong'&&e.team!==p.team)for(const A of e.arm)if(p.life>0&&segD(p.x,p.y,A.x0,A.y0,A.x1,A.y1)<p.r+7){p.life=0;this.e('block',{b:e.id,x:p.x,y:p.y})}
  if(p.life<=0)continue;
  if(p.eat)for(const q of this.proj)if(q.team!==p.team&&q.life>0&&len(q.x-p.x,q.y-p.y)<q.r+p.r){q.life=0;this.e('block',{b:b.id,x:q.x,y:q.y})}
  let rf=false;if(!p.thr)for(const e of this.balls){const K=RULE[e.h];if(K&&K.guard&&e.team!==p.team&&!e.dead&&p.type!=='beam'&&p.type!=='kibeam')for(const A of e.arm)if(!rf&&p.life>0&&segD(p.x,p.y,A.x0,A.y0,A.x1,A.y1)<p.r+A.w){const g=K.guard(this,e,p);if(!g)continue;rf=true;if(g===2)p.life=0;this.e('block',{b:e.id,x:p.x,y:p.y})}}
  if(rf)continue;
  for(const e of this.balls){if(e.team===p.team||e.dead||p.hit.includes(e.id))continue;const dx=p.x-e.x,dy=p.y-e.y,l=len(dx,dy);if(l>e.r+p.r)continue;
   if(e.cling>0||e.egg>0||e.air)continue;{const K=RULE[e.h];if(K&&K.block&&(!p.thr||e.smk>this.t)&&K.block(this,e,p)){if(!(e.smk>this.t)){p.life=0;this.e('block',{b:e.id,x:p.x,y:p.y});break}continue}}p.hit.push(e.id);
   if(p.type!=='beam'&&p.type!=='ghost'&&!p.thr&&this.act(e)&&this.shielded(e,dx/l,dy/l)){this.e('block',{b:e.id,x:p.x,y:p.y});if(e.ev[1]===2){e.spin=2.5;e.count=Math.min(3,e.count+1)}
    if(e.ev[0]===1){p.team=e.team;const o=p.src,q=len(o.x-p.x,o.y-p.y),v=len(p.vx,p.vy);p.vx=(o.x-p.x)/q*v;p.vy=(o.y-p.y)/q*v;p.d*=b.dmg/Math.max(1,e.dmg);p.src=e;p.hit=[];p.home=null;p.life=2;p.grow=false;if(p.type==='fire'||p.type==='bubble')p.type='rfire';p.ex=false;p.ric=0;p.st=0;break}
    p.life=0;break}
   if(p.on&&p.type==='tfire'){p.on(this,p,e);p.life=0;break}
   if(p.type==='fire'){this.boomFire(b,p,e);p.life=0;break}
   if(p.type==='bubble'){this.bubble(b,p,e);p.life=0;break}
   const dealt=this.hurt(e,b.dmg*p.d*(p.ex?1+b.P.boomHit:1),b,p.type==='beam'||p.type==='big'?'big':'proj',p.x,p.y);
   if(dealt>0&&p.on)p.on(this,p,e);
   if(dealt>0){if(p.grow&&!b.dead){b.dmg+=b.P.grow;b.last=this.t}
    if(p.type==='axe'&&b.h==='boran'){this.boranHit(b);if(this.t-b.axH<2&&b.axH)this.stun(e,b.P.twinStun);b.axH=this.t}
    if(p.st)this.stun(e,p.st);if(p.type==='bullet'&&b.h==='zero'&&b.ev[0]===0)b.lk=Math.min(b.P.lockMax,b.lk+b.P.lock);
    if(p.sl)this.slow(e,p.sl,1.5);const v=len(p.vx,p.vy);this.push(e,p.vx/v,p.vy/v,p.push||(p.type==='big'||p.type==='beam'?420:70));
    if(p.far)this.stun(e,clamp(len(p.x-p.d0x,p.y-p.d0y)/500,.5,1.5))}
   if(!p.pierce){p.life=0;break}}
 }
 this.proj=this.proj.filter(p=>p.life>0);
}
step(){
 if(this.over)return;this.t+=DT;
 if(this.born.length)this.bear();if(this.balls.length>2)this.balls=this.balls.filter(b=>b.main||!b.dead);this.pre5();if(this.cage&&this.cage.w)this.cage.r=this.wR();
 if(this.cage){this.cage.t-=DT;if(this.cage.t<=0||this.cage.src.dead||this.cage.x-this.cage.r<this.lo||this.cage.x+this.cage.r>this.hi||this.cage.y-this.cage.r<this.lo||this.cage.y+this.cage.r>this.hi)this.cage=null}
 {const q=clamp((this.t-BO0)/(BO1-BO0),0,1),m=(W-BOMIN)/2*q;if(m!==this.lo){this.lo=m;this.hi=W-m;for(const f of this.flowers){f.x=clamp(f.x,m+30,W-m-30);f.y=clamp(f.y,m+30,W-m-30)}this.fw=this.fw.filter(f=>f.p>m+20&&f.p<W-m-20)}}
 for(const b of this.balls)if(!b.dead&&!b.zs){const a1=b.ang,a2=b.ang2;this.tick(b);if(b.jam>this.t){b.ang=a1;if(a2!==undefined)b.ang2=a2}else if(b.I.oil){b.ang+=(b.ang-a1)*b.I.oil.x;if(a2!==undefined)b.ang2+=(b.ang2-a2)*b.I.oil.x}}
 for(const f of this.flowers){f.t+=DT;if(f.g){f.x=clamp(f.x+f.vx*DT,this.lo+24,this.hi-24);f.y=clamp(f.y+f.vy*DT,this.lo+24,this.hi-24);f.vx*=.96;f.vy*=.96;if(f.k<this.t)for(const e of this.balls)if(!e.dead&&e.team!==(f.src>2?1:0)&&len(e.x-f.x,e.y-f.y)<e.r+16){f.k=this.t+.4;f.vx=e.vx*.9;f.vy=e.vy*.9;break}}if(f.on>=0){const e=this.balls[this.bi(f.on)];f.x=e.x;f.y=e.y}}
 for(const b of this.balls)if(!b.dead&&!b.zs)this.move(b);this.post5();const zt=this.zst,zf=o=>zt&&o.src.team!==zt.b.team;
 for(const o of this.balls)if(o.kind==='okta'&&!o.org9&&!o.dead&&!o.own.dead&&!o.zs)this.elastic(o.own,o);
 const B=this.balls;for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++)if(!B[i].dead&&!B[j].dead)this.collide(B[i],B[j]);
 for(const b of B){b.x=clamp(b.x,this.lo+b.r,this.hi-b.r);b.y=clamp(b.y,this.lo+b.r,this.hi-b.r)}
 this.latches();this.weapons();this.projs();
 for(const z of this.zones.slice()){if(zf(z))continue;z.t-=DT;if(z.fn){z.fn(this,z);continue}if(z.ice){for(const e of B)if(e.team!==z.src.team&&!e.dead&&len(e.x-z.x,e.y-z.y)<z.r+e.r*.5)e.icy=this.t+.1;continue}if(z.w){for(const e of B)if(e.team!==z.src.team&&!e.dead&&e.kind!=='turret'){const dx=z.x-e.x,dy=z.y-e.y,l=len(dx,dy);if(l<z.r+e.r*.5){this.slow(e,this.sl(z.src,z.src.P.poolS),.3);if(z.v&&e.immune<=0){e.vx+=dx/l*1500*DT;e.vy+=dy/l*1500*DT}}}continue}for(const e of B)if(e.team!==z.src.team&&!e.dead&&!(z.a[e.id]>this.t)&&len(e.x-z.x,e.y-z.y)<z.r+e.r*.5){z.a[e.id]=this.t+1;this.mark(z.src,e,1);this.hurt(e,1,z.src,'dot')}}
 this.zones=this.zones.filter(z=>z.t>0);
 for(const f of this.fw)if(!zf(f))f.t-=DT;this.fw=this.fw.filter(f=>f.t>0);
 for(const m of this.met.slice()){if(zf(m))continue;m.t-=DT;if(m.t>(m.lk||(m.w?.35:m.src.P.lock))&&!m.on.dead){m.x=m.on.x;m.y=m.on.y}if(m.t<=0&&m.fn)m.fn(this,m);else if(m.t<=0&&m.w){this.e('boom',{x:m.x,y:m.y,r:m.r*1.3,c:'water'});this.area(m.src,m.x,m.y,m.r-25,q=>{this.hurt(q,m.src.dmg*m.src.P.flood,m.src,'big');this.stun(q,m.src.P.floodStun)});this.zones.push({x:m.x,y:m.y,r:150,t:m.src.P.vortex,src:m.src,a:{},w:1,v:1})}
  else if(m.t<=0){this.e('meteor',{x:m.x,y:m.y,r:m.r});this.area(m.src,m.x,m.y,m.r-25,q=>{this.hurt(q,m.src.dmg*m.src.P.met,m.src,'big');this.mark(m.src,q,6)})}}
 this.met=this.met.filter(m=>m.t>0);
 if(this.t>65)for(const b of B)if(!b.dead)this.hurt(b,b.max*.06*DT,null,'storm');
 const a=[0,0],h=[0,0];for(const b of B)if(!b.dead&&b.main){a[b.team]++;h[b.team]+=b.hp/b.max}
 if(!a[0]||!a[1]){this.over=true;this.winner=a[0]?0:a[1]?1:-1}
 else if(this.t>90){this.over=true;this.winner=h[0]>=h[1]?0:1}
 if(this.over)this.e('end',{w:this.winner});
}
run(){while(!this.over){this.step();this.ev.length=0}return this}
}
G.MATH={dsin,dcos,len,clamp,segD,cross};G.Sim=Sim;G.SPEED=SPEED;G.addItemRules(Sim.prototype,{DT,SPEED,TAU,len,clamp,dcos,dsin});G.ARENA=W;G.BALL_R=BASE_R;G.GS=GS;G.START_X=START;G.BO_T=[BO0,BO1];G.SIM_DT=DT;
})(typeof globalThis!=='undefined'?globalThis:self);
