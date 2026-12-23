/* Lõi trận đấu: tất định theo seed (không Math.random, không Math.sin) → hai máy online ra cùng kết quả. */
(function(G){
'use strict';
const DT=1/60,W=1000,BASE_R=40,GS=BASE_R/54,SPEED=500,BO0=6,BO1=38,BOMIN=400,PI=3.141592653589793,TAU=PI*2,START=190;
function dsin(x){x-=TAU*Math.floor(x/TAU+.5);if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const q=x*x;return x*(1-q/6*(1-q/20*(1-q/42*(1-q/72*(1-q/110)))))}
const dcos=x=>dsin(x+PI/2);
const len=(x,y)=>Math.sqrt(x*x+y*y)||1e-6;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function segD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1),0,1);return len(px-ax-dx*t,py-ay-dy*t)}

const P2=b=>b.P.extra;
class Sim{
constructor(seed,A,B){
 this.s=seed>>>0;this.t=0;this.balls=[];this.proj=[];this.zones=[];this.flowers=[];this.fw=[];this.met=[];this.ev=[];this.over=false;this.winner=-1;this.lo=0;this.hi=W;this.uid=1;this.hits=[0,0];
 [A,B].forEach((T,ti)=>T.forEach((d,i)=>this.balls.push(this.mk(d,ti,i,T.length))));
}
rnd(){this.s=(this.s+0x6D2B79F5)>>>0;let t=this.s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
mk(d,team,i,n){
 const H=G.HEROES[d.h],P=H.P,it=d.items||[],has=k=>it.includes(k),D=has('edge')?1:0;
 const hp=H.hp+(has('armor')?25:0),a0=(this.rnd()-.5)*1.8+(team?PI:0),a=d.aim>=0?d.aim*PI/1800:a0;
 const spd=H.spd*(has('boots')?1.22:1);
 return {id:team*3+i,team,h:d.h,H,P,ev:d.ev,items:it,D,dmg:P.dmg+D,hp:d.hp>0?Math.min(d.hp,hp):hp,max:hp,spd,r:BASE_R*H.size,
  bnc:H.bounce*(has('spring')?1.25:1),kn:H.knock*(has('spring')?1.6:1),cd:has('hourglass')?.7:1,ward:has('ward')?20:0,
  x:team?W-START:START,y:W*(i+1)/(n+1),vx:dcos(a)*SPEED*spd,vy:dsin(a)*SPEED*spd,
  ang:this.rnd()*TAU,stun:0,stunCD:0,sil:0,root:0,slow:0,slowT:0,immune:0,vuln:0,guard:0,haste:d.aim>=0?1:0,hasteM:1.7,free:d.aim>=0?1.4:0,phase:0,launch:0,launchM:1,
  cling:0,egg:0,dead:false,wallCD:0,pair:{},sw:{},bleed:{},burn:{},seal:null,
  c:{touch:0,wall:0,foe:0,by:0,cl:0,dash:0,pick:0},T:0,A:0,B:0,C:0,last:0,lastBy:0,count:0,used:!!d.used,phx:!!d.phx,undy:0,sh2:false,spin:0,done:0,pounce:false};
}
e(k,o){o.k=k;this.ev.push(o)}
act(b){return!b.dead&&b.egg<=0&&b.stun<=0&&b.sil<=0}
near(b,low){let r=null,m=1e9;for(const e of this.balls)if(e.team!==b.team&&!e.dead&&e.egg<=0){const v=low?e.hp:len(e.x-b.x,e.y-b.y);if(v<m){m=v;r=e}}return r}
heal(b,v){if(b.dead||b.egg>0)return;v=Math.min(v,b.max-b.hp);if(v>.05){b.hp+=v;this.e('heal',{b:b.id,v})}}
stun(e,t){if(e.dead||e.egg>0||e.stunCD>0||e.immune>0||e.cling>0)return;e.stun=t;e.stunCD=t+1.2;e.dash=null;e.charge=0;e.launch=0;this.e('stun',{b:e.id,t})}
slow(e,s,t){if(e.immune>0)return;if(s>=e.slow||e.slowT<=0)e.slow=s;e.slowT=Math.max(e.slowT,t)}
push(e,nx,ny,f){if(e.h==='valerius'&&e.ev[0]===0&&this.act(e))return;if(e.cling>0||e.egg>0||e.immune>0)return;e.vx+=nx*f;e.vy+=ny*f}
shielded(v,dx,dy){if(v.h!=='valerius'||v.stun>0||v.dead)return false;const d=dcos(v.ang)*dx+dsin(v.ang)*dy;return d>.55||(v.sh2&&d<-.55)}
hurt(e,a,s,type,x,y){
 if(e.dead||this.over)return 0;
 if(e.egg>0||e.immune>0||(e.cling>0&&type!=='dot')){if(type!=='dot')this.e('miss',{b:e.id});return 0}
 if(this.t>42)a*=1+(this.t-42)*.08;
 if(s){if(s.h==='classic'&&s.ev[2]===0&&s.T>5*s.cd)a*=s.P.mul;if(s.undy>0)a*=s.P.undy;if(s.hp<s.max*.4&&s.items.includes('rage'))a*=1.35}
 if(e.vuln>0)a*=1.25;
 if(e.h==='valerius'){a*=1-e.P.red;if(e.guard>0)a*=1-e.P.guard}
 if(e.ward>0){const w=Math.min(e.ward,a);e.ward-=w;a-=w;this.e('ward',{b:e.id});if(a<=0)return 0}
 e.hp-=a;if(s)s.done+=a;
 if(type!=='dot'&&s)this.hits[s.team]++;
 this.e('hit',{b:e.id,s:s?s.id:-1,v:a,type,x:x===undefined?e.x:x,y:y===undefined?e.y:y});
 if(s&&s.items.includes('fang')&&!s.dead)this.heal(s,a*.15);
 if(e.h==='valerius'&&e.ev[2]===0){if(!e.used&&e.hp<e.max*.25){e.used=true;e.undy=e.P.undyT;this.say(e,'BẤT TỬ!')}if(e.undy>0&&e.hp<1)e.hp=1}
 if(e.hp<=0){
  if(e.h==='ignatius'&&e.ev[2]===2&&!e.phx){e.phx=true;e.egg=e.P.eggT;e.hp=1;e.bleed={};e.burn={};e.stun=0;this.say(e,'PHƯỢNG HOÀNG!')}
  else{e.hp=0;e.dead=true;this.flowers=this.flowers.filter(f=>f.on!==e.id&&f.src!==e.id);this.e('die',{b:e.id,s:s?s.id:-1,x:e.x,y:e.y})}
 }
 return a;
}
say(b,s){this.e('say',{b:b.id,s})}
area(b,x,y,r,fn){for(const e of this.balls)if(e.team!==b.team&&!e.dead&&len(e.x-x,e.y-y)<r+e.r)fn(e)}
shoot(b,o){const p=Object.assign({id:this.uid++,x:b.x,y:b.y,team:b.team,src:b,r:12,life:3,hit:[],type:'arrow',d0x:b.x,d0y:b.y},o);this.proj.push(p);this.e('shoot',{b:b.id,type:p.type,x:p.x,y:p.y});return p}
launch(b,dx,dy,m,t){const l=len(dx,dy);b.vx=dx/l*SPEED*b.spd*m;b.vy=dy/l*SPEED*b.spd*m;b.launch=t;b.launchM=m;this.e('dash',{b:b.id})}
/* ---- Elara ---- */
arrow(b,aim){
 const P=b.P,ev=b.ev;let ax=dcos(b.ang),ay=dsin(b.ang);
 const ox=b.x+ax*b.r*1.6,oy=b.y+ay*b.r*1.6;
 if(ev[0]===0||aim){const e=this.near(b);if(e){const l=len(e.x-ox,e.y-oy);ax=(e.x-ox)/l;ay=(e.y-oy)/l}}
 let m=1;const ft=ev[2]===0?P.focusT2*b.cd:P.focusT;if(this.t-b.last>ft){m=ev[2]===0?P.focus2:P.focus;b.last=this.t;this.e('focus',{b:b.id})}
 const n=ev[0]===1?3:1,pull=ev[0]===2;
 for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.24,c=dcos(o),s=dsin(o),x=ax*c-ay*s,y=ax*s+ay*c;
  this.shoot(b,{x:ox,y:oy,vx:x*1000,vy:y*1000,d:m*(n>1?P.fan:1)*(pull?P.pull:1)*(ev[0]===0?P.aim:1),pierce:pull,r:pull?16:11,grow:true})}
}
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
 const e=this.near(b);if(!e)return;if(b.ev[1]===0&&b.c.pick%3===0)e.seal={src:b.id,m:15,t:5,k:false};
 b.quick=b.ev[2]===1&&this.t-b.A>2*b.cd;b.charge=b.quick?.03:P.charge;b.fl=e;this.e('charge',{b:b.id})}
sealHit(b,e){const s=e.seal;if(!s||s.src!==b.id||e.dead)return;const dx=b.x-e.x,dy=b.y-e.y,i=Math.abs(dx)>Math.abs(dy)?(dx>0?0:1):(dy>0?2:3);
 if(!(s.m>>i&1))return;s.m&=~(1<<i);this.e('seal',{b:e.id});this.hurt(e,b.dmg*b.P.seal,b,'seal');
 if(!s.m){e.seal=null;this.stun(e,b.P.sealStun);this.say(e,'PHÁ TỨ ẤN!');if(s.k){const l=len(dx,dy);this.shoot(b,{type:'beam',vx:-dx/l*1500,vy:-dy/l*1500,r:34,d:b.P.beam,pierce:true,life:1})}}}
endLunge(b){const P=b.P,l=len(b.vx,b.vy);b.dash=null;b.vx*=SPEED*b.spd/l;b.vy*=SPEED*b.spd/l;b.A=this.t;b.c.dash++;
 if(b.ev[1]===1&&b.c.dash%2===0){const q=len(b.dx,b.dy),ux=b.dx/q,uy=b.dy/q;this.shoot(b,{type:'ghost',x:clamp(b.x+ux*160,this.lo+20,this.hi-20),y:clamp(b.y+uy*160,this.lo+20,this.hi-20),vx:-ux*900,vy:-uy*900,r:40,d:P.ghost,pierce:true,life:.7})}
 if(b.ev[2]===2){b.immune=P.safe;this.heal(b,P.heal+b.D/2)}}
/* ---- chạm ---- */
onWall(b,nx,ny,fw){
 if(b.wallCD>0)return;b.wallCD=.1;b.c.touch++;b.c.wall++;this.e('wall',{b:b.id,x:b.x-nx*b.r,y:b.y-ny*b.r,v:len(b.vx,b.vy)});
 if(!this.act(b))return;const P=b.P,ev=b.ev;
 if(b.bnc>1){b.vx*=b.bnc;b.vy*=b.bnc}
 switch(b.h){
 case'classic':this.grow(b);if(ev[0]===1){b.vx*=P.boost;b.vy*=P.boost;this.heal(b,P.healWall+b.D/2)}
  if(ev[1]===1&&b.c.wall%3===0){b.haste=P.surgeT;b.hasteM=P.surge;this.say(b,'SIÊU TỐC!');this.e('dash',{b:b.id})}break;
 case'elara':if(ev[1]===1&&b.c.wall%3===0)this.arrow(b,true);break;
 case'valerius':if(ev[1]===1&&b.c.wall%2===0){b.thrust=true;this.launch(b,b.vx,b.vy,2,.9);this.say(b,'ĐÂM THẲNG!')}break;
 case'koda':if(fw)break;b.c.cl++;b.long=ev[1]===1&&b.c.cl%3===0;b.cling=b.long?P.cling2:P.cling;b.nx=nx;b.ny=ny;b.launch=0;this.e('cling',{b:b.id});break;
 case'ignatius':{const e=this.near(b);if(ev[1]===0&&b.c.wall%3===0)this.fire(b,e,true);else this.fire(b,e,false);
  if(ev[1]===2&&b.c.wall%P.fwN===0){const v=this.rnd()<.5,sz=this.hi-this.lo,p=this.lo+sz*(.3+this.rnd()*.4);this.fw.push({v,p,t:4,src:b,a:{}});this.say(b,'TƯỜNG LỬA!')}break}
 }
}
grow(b){let g=(b.ev[0]===0?b.P.gainA:b.P.gain)+b.D*b.P.gD;if(b.ev[1]===0&&b.c.touch%3===0)g*=b.P.third;b.dmg+=g;this.e('grow',{b:b.id,v:g})}
contact(b,e){ // sát thương b gây khi chạm e
 let d=b.dmg;const P=b.P,on=this.act(b);
 if(b.h==='ignatius')d*=.5;if(b.h==='elara')d*=.5;
 if(on)switch(b.h){
 case'valerius':if(b.count){d+=b.count*(P.counter+b.D);b.count=0}if(b.thrust&&b.launch>0){d+=(e.max-e.hp)*P.miss}break;
 case'koda':if(b.ev[0]===0)d*=P.scratch;if(b.ev[0]===1&&b.launch>0)d*=P.pounce;if(b.long&&b.launch>0)d*=1.5;if(b.ev[2]===1&&b.launch>0&&this.t>5*b.cd)d*=P.scent;if(b.ev[2]===2&&this.t-b.last>5*b.cd){d*=P.hunger;this.say(b,'ĐÓI KHÁT!')}break}
 if(b.items.includes('glove')&&this.rnd()<.25)d*=2;
 if(this.shielded(e,(b.x-e.x)/len(b.x-e.x,b.y-e.y),(b.y-e.y)/len(b.x-e.x,b.y-e.y))){d*=.5;if(e.ev[1]===2&&this.act(e)){e.spin=2.5;e.count=Math.min(3,e.count+1)}}
 return d}
bleed(b,e,n){const mx=b.ev[0]===2?b.P.max2:b.P.max,m=e.bleed[b.id]||(e.bleed[b.id]={n:0,t:0,a:0});m.n=Math.min(mx,m.n+n);m.t=4;return m.n>=mx}
onFoe(b,e,mine){ // sau khi đã tính sát thương
 b.c.touch++;b.c.foe++;const gap=this.t-b.last;b.last=this.t;if(!this.act(b))return;const P=b.P,ev=b.ev;if(b.items.includes('ice'))this.slow(e,.35,1);
 switch(b.h){
 case'classic':this.grow(b);
  if(ev[0]===2&&this.t-b.A>.5){b.A=this.t;this.e('boom',{x:(b.x+e.x)/2,y:(b.y+e.y)/2,r:P.boomR,c:'gold'});this.area(b,b.x,b.y,P.boomR-b.r*.5,q=>{this.hurt(q,b.dmg*P.boom,b,'boom');this.stun(q,P.boomStun)})}
  if(ev[1]===2&&b.c.foe%2===0){this.stun(e,P.stun2);this.hurt(e,e.max*P.pct,b,'boom')}break;
 case'valerius':if(b.bash>0){b.bash=0;b.launch=0;this.stun(e,P.bashStun);e.sil=Math.max(e.sil,P.bashStun);this.say(e,'CÂM LẶNG')}b.thrust=false;break;
 case'koda':{if(e.dead)break;const m=e.bleed[b.id],mx=ev[0]===2?P.max2:P.max;
  if(ev[1]===0&&m&&m.n>=mx){delete e.bleed[b.id];this.e('boom',{x:e.x,y:e.y,r:110,c:'blood'});this.say(e,'XÉ TOẠC!');this.hurt(e,m.n*P.bleed*P.burst+(e.max-e.hp)*P.miss,b,'boom');this.slow(e,.6,1.5)}
  else this.bleed(b,e,ev[0]===0||ev[0]===2?2:1);
  if(ev[0]===1&&b.launch>0&&e.immune<=0)e.root=P.root;if(ev[1]===2&&b.c.foe%2===0)this.heal(b,P.heal+b.D/2);b.launch=0;b.long=false;break}
 case'florian':this.sealHit(b,e);if(ev[0]===0&&!e.dead&&!(b.tf>this.t)&&!this.flowers.some(f=>f.on===e.id&&f.src===b.id)){b.tf=this.t+P.stick;this.flowers.push({x:e.x,y:e.y,src:b.id,on:e.id,t:0})}break;
 }
}
onBy(b,e){
 b.c.by++;b.lastBy=this.t;if(!this.act(b))return;const P=b.P,ev=b.ev;let dx=e.x-b.x,dy=e.y-b.y;const l=len(dx,dy);dx/=l;dy/=l;
 switch(b.h){
 case'elara':
  if(ev[1]===0&&this.t-b.B>P.starCd){b.B=this.t;this.push(b,-dx,-dy,600);for(let i=-1;i<2;i++){const c=dcos(i*.3),s=dsin(i*.3);this.shoot(b,{type:'star',vx:(dx*c-dy*s)*640,vy:(dx*s+dy*c)*640,r:15,d:P.star,sl:.4,life:1.5})}}
  if(ev[1]===2&&b.c.by%2===0)for(let i=-1;i<2;i++){const c=dcos(i*.35),s=dsin(i*.35);this.shoot(b,{vx:(dx*c-dy*s)*800,vy:(dx*s+dy*c)*800,r:11,d:P.cone,push:420,life:.35})}break;
 case'valerius':b.count=Math.min(3,b.count+1);b.sh2=false;if(ev[1]===0&&b.c.by%3===0&&b.guard<=0){b.guard=1;this.say(b,'KHIÊN CHẮN!')}break;
 case'ignatius':if(ev[1]===1&&b.c.by%2===0){let bx=b.x,by=b.y,m=-1;for(let i=0;i<6;i++){const sz=this.hi-this.lo-120,x=this.lo+60+this.rnd()*sz,y=this.lo+60+this.rnd()*sz;let q=1e9;for(const o of this.balls)if(o!==b&&!o.dead)q=Math.min(q,len(o.x-x,o.y-y)*(o.team===b.team?2:1));if(q>m){m=q;bx=x;by=y}}
   this.e('blink',{b:b.id,x:b.x,y:b.y,x2:bx,y2:by});b.x=bx;b.y=by;this.e('boom',{x:bx,y:by,r:160,c:'fire'});this.area(b,bx,by,130,q=>{const k=len(q.x-bx,q.y-by);this.hurt(q,b.dmg*P.blink,b,'boom');this.mark(b,q,2);this.push(q,(q.x-bx)/k,(q.y-by)/k,500)});this.fire(b,this.near(b),false)}break;
 case'florian':if(ev[1]===2&&b.c.by%3===0){b.guard=P.guard;b.immune=Math.max(b.immune,P.guard);this.say(b,'THẾ THỦ!')}break;
 }
}
tick(b){
 const dn=k=>{if(b[k]>0)b[k]-=DT};
 ['stun','stunCD','sil','root','slowT','immune','vuln','haste','free','launch','undy','wallCD','spin'].forEach(dn);
 if(b.egg>0){b.egg-=DT;if(b.egg<=0){b.hp=b.max*b.P.egg;this.e('boom',{x:b.x,y:b.y,r:170,c:'fire'});this.area(b,b.x,b.y,130,q=>{this.hurt(q,b.dmg*2,b,'boom');this.mark(b,q,2)})}return}
 for(const k in b.bleed){const m=b.bleed[k];m.t-=DT;m.a+=DT;if(m.a>=.5){m.a-=.5;const s=this.balls[this.bi(+k)];this.hurt(b,m.n*s.P.bleed*.5,s,'dot');if(b.dead)return}if(m.t<=0)delete b.bleed[k]}
 for(const k in b.burn){const m=b.burn[k];m.t-=DT;m.a+=DT;if(m.a>=.5){m.a-=.5;const s=this.balls[this.bi(+k)];this.hurt(b,(s.P.burn+s.P.per*m.n)*.5*(s.ev[2]===1&&this.t>6*s.cd?s.P.hot:1),s,'dot');if(b.dead)return;if(b.egg>0)return}if(m.t<=0)delete b.burn[k]}
 if(b.seal){b.seal.t-=DT;if(b.seal.t<=0)b.seal=null}
 if(b.guard>0){b.guard-=DT;if(b.guard<=0&&b.h==='valerius'&&this.act(b)){const e=this.near(b);if(e){b.bash=1;this.launch(b,e.x-b.x,e.y-b.y,2.2,1)}}}
 if(b.cling>0){b.cling-=DT;if(b.cling<=0){const e=this.near(b,b.ev[2]===1&&this.t>5*b.cd);if(e)this.launch(b,e.x-b.x,e.y-b.y,(b.long?3:2)*(b.ev[2]===1&&this.t>5*b.cd?1.2:1),1.2)}return}
 if(b.items.includes('potion')){b.rg=(b.rg||0)+DT;if(b.rg>=2){b.rg=0;this.heal(b,1.5)}}
 if(!this.act(b))return;
 b.T+=DT;b.C+=DT;const P=b.P,ev=b.ev;
 switch(b.h){
 case'classic':if(ev[2]===2&&b.C>=P.regenT*b.cd){b.C=0;this.heal(b,P.regen+b.D/2)}break;
 case'elara':b.ang+=TAU/1.5*DT;b.F=(b.F||0)+DT;{const iv=P.every*(ev[0]===2?P.pullT:1)*(ev[2]===1&&b.T>5*b.cd?P.haste:1);if(b.F>=iv){b.F=0;this.arrow(b)}}
  if(ev[2]===2&&b.C>=P.bigT*b.cd){b.C=0;const e=this.near(b);if(e){const l=len(e.x-b.x,e.y-b.y);this.say(b,'THẦN TIỄN!');this.shoot(b,{type:'big',vx:(e.x-b.x)/l*1050,vy:(e.y-b.y)/l*1050,r:28,d:P.big,pass:true,far:true,grow:true})}}break;
 case'valerius':{b.ang+=TAU/2*DT*(b.spin>0?3:1);
  if(ev[2]===1&&b.C>=P.whirlT*b.cd){b.C=0;b.haste=1.5;b.hasteM=1.45;this.say(b,'CUỒNG PHONG!');this.e('boom',{x:b.x,y:b.y,r:b.r+110,c:'steel'});this.area(b,b.x,b.y,b.r+80,q=>{this.hurt(q,b.dmg*P.whirl,b,'sword');this.slow(q,.3,1.5)})}
  if(ev[2]===2&&!b.sh2&&this.t-b.lastBy>P.sh2*b.cd)b.sh2=true;
  if(!b.sh2){const L=b.r+(ev[0]===2?114:76)*GS,cx=-dcos(b.ang),cy=-dsin(b.ang);for(const e of this.balls)if(e.team!==b.team&&!e.dead&&!(b.sw[e.id]>this.t)&&segD(e.x,e.y,b.x+cx*b.r,b.y+cy*b.r,b.x+cx*L,b.y+cy*L)<e.r+7){b.sw[e.id]=this.t+.5;const tx=b.x+cx*L,ty=b.y+cy*L;this.hurt(e,b.dmg+(ev[0]===2?P.long:0),b,'sword',(tx+e.x)/2,(ty+e.y)/2);if(ev[0]===2)this.slow(e,.2,1)}}break}
 case'koda':if(ev[2]===0&&b.C>=P.formT*b.cd){b.C=0;b.phase=P.form;this.say(b,'THÚ TÍNH!')}if(b.phase>0)b.phase-=DT;break;
 case'ignatius':if(ev[2]===0&&b.C>=P.metT*b.cd){b.C=0;let bx=null,m=-1;for(const e of this.balls)if(e.team!==b.team&&!e.dead){let n=0;this.area(b,e.x,e.y,150,()=>n++);if(n>m){m=n;bx=e}}if(bx)this.met.push({x:bx.x,y:bx.y,t:1,src:b,r:150,on:bx})}break;
 case'florian':{b.F=(b.F||P.every-1.5)+DT;const iv=ev[0]===1?P.every2:P.every,mx=ev[0]===1?P.max2:P.max;if(b.F>=iv){b.F=0;if(this.flowers.filter(f=>f.src===b.id).length<mx){const sz=this.hi-this.lo-120;this.flowers.push({x:this.lo+60+this.rnd()*sz,y:this.lo+60+this.rnd()*sz,src:b.id,on:-1,t:0})}}
  if(ev[2]===0&&b.C>=P.kT*b.cd){b.C=0;this.say(b,'KIẾM THẾ!');for(const e of this.balls)if(e.team!==b.team&&!e.dead)e.seal={src:b.id,m:15,t:4,k:true}}
  if(b.charge>0){b.charge-=DT;if(b.charge<=0){const e=this.near(b);if(e){b.dash=.9;b.dh=[];b.dt=e;b.dx=e.x-b.x;b.dy=e.y-b.y;this.e('dash',{b:b.id,big:true})}}}
  else if(!b.dash)for(const f of this.flowers)if(f.src===b.id&&(f.on<0?len(f.x-b.x,f.y-b.y)<b.r+22:f.t>.6&&len(f.x-b.x,f.y-b.y)<b.r+this.balls[this.bi(f.on)].r+8)){this.pickFlower(b,f);break}
  break}
 }
}
bi(id){for(let i=0;i<this.balls.length;i++)if(this.balls[i].id===id)return i;return 0}
move(b){
 if(b.egg>0||b.stun>0||b.cling>0||b.charge>0)return;
 if(b.dash){if(!b.dh.includes(b.dt.id)&&!b.dt.dead){const q=len(b.dt.x-b.x,b.dt.y-b.y);b.fl={x:clamp(b.dt.x+(b.dt.x-b.x)/q*130,this.lo+b.r,this.hi-b.r),y:clamp(b.dt.y+(b.dt.y-b.y)/q*130,this.lo+b.r,this.hi-b.r)}}const f=b.fl;b.dash-=DT;const dx=f.x-b.x,dy=f.y-b.y,l=len(dx,dy),v=SPEED*b.spd*2.5;b.vx=dx/l*v;b.vy=dy/l*v;const st=Math.min(l,v*DT);b.x+=dx/l*st;b.y+=dy/l*st;
  for(const e of this.balls)if(e.team!==b.team&&!e.dead&&!b.dh.includes(e.id)&&len(e.x-b.x,e.y-b.y)<b.r+e.r+6){b.dh.push(e.id);b.last=this.t;this.hurt(e,b.dmg*(b.ev[0]===2?b.P.lunge3:b.P.lunge)*(b.quick?b.P.quick:1),b,'lunge');if(b.ev[0]===2){const s=(e.x-b.x)*-dy+(e.y-b.y)*dx>0?1:-1;this.push(e,-dy/l*s,dx/l*s,620)}this.sealHit(b,e)}
  if(l<=26||b.dash<=0||this.over)this.endLunge(b);b.x=clamp(b.x,this.lo+b.r,this.hi-b.r);b.y=clamp(b.y,this.lo+b.r,this.hi-b.r);return}
 if(b.root>0)return;
 let tg=SPEED*b.spd*(b.haste>0?b.hasteM:1)*(b.slowT>0?1-b.slow:1)*(b.launch>0?b.launchM:1);
 if(b.h==='classic'&&b.ev[2]===1&&b.T>5*b.cd)tg*=b.P.fast;
 let e=this.near(b),pull=330;if(b.h==='florian'){let m=1e9;for(const f of this.flowers)if(f.src===b.id&&f.on<0){const l=len(f.x-b.x,f.y-b.y);if(l<m){m=l;e=f;pull=1100}}}
 if(e){let dx=e.x-b.x,dy=e.y-b.y;const l=len(dx,dy);
  if(b.h==='elara'){if(dx*b.vx+dy*b.vy<0)tg*=1.2}else if(b.launch<=0&&b.free<=0){b.vx+=dx/l*pull*DT;b.vy+=dy/l*pull*DT}}
 const s=len(b.vx,b.vy),n=s+(tg-s)*Math.min(1,3.2*DT),m=Math.min(n,1500)/s;b.vx*=m;b.vy*=m;
 const oy=b.y,ox=b.x;b.x+=b.vx*DT;b.y+=b.vy*DT;
 const lo=this.lo+b.r,hi=this.hi-b.r;let nx=0,ny=0;if(b.x<lo){b.x=lo;nx=1;b.vx=Math.abs(b.vx)}else if(b.x>hi){b.x=hi;nx=-1;b.vx=-Math.abs(b.vx)}
 if(b.y<lo){b.y=lo;ny=1;b.vy=Math.abs(b.vy)}else if(b.y>hi){b.y=hi;ny=-1;b.vy=-Math.abs(b.vy)}
 if(nx||ny)this.onWall(b,nx,ny,false);
 for(const f of this.fw){const p=f.v?b.x:b.y,o=f.v?ox:oy;if(Math.abs(p-f.p)<b.r&&Math.abs(p-f.p)<Math.abs(o-f.p)+1e-9){const s=o>f.p?1:-1;if(f.v)b.vx=Math.abs(b.vx)*s;else b.vy=Math.abs(b.vy)*s;
   if(b.team!==f.src.team&&!(f.a[b.id]>this.t)){f.a[b.id]=this.t+.5;this.hurt(b,f.src.dmg,f.src,'proj');this.mark(f.src,b,1)}if(!b.dead)this.onWall(b,f.v?s:0,f.v?0:s,true)}}
}
collide(a,b){
 let dx=b.x-a.x,dy=b.y-a.y;const l=len(dx,dy),R=a.r+b.r;if(l>=R)return;
 if(a.dash||b.dash)return;const foe=a.team!==b.team;dx/=l;dy/=l;
 if(foe&&(a.phase>0||b.phase>0)){for(const[p,q]of[[a,b],[b,a]])if(p.phase>0&&!(p.pair[q.id]>this.t)){p.pair[q.id]=this.t+.6;p.last=this.t;this.hurt(q,p.dmg,p,'sword');if(!q.dead)this.bleed(p,q,1)}return}
 if(a.cling>0||b.cling>0){const m=a.cling>0?b:a,s=m===b?1:-1,o=R-l;m.x+=dx*o*s;m.y+=dy*o*s;m.x=clamp(m.x,this.lo+m.r,this.hi-m.r);m.y=clamp(m.y,this.lo+m.r,this.hi-m.r);const vn=(m.vx*dx+m.vy*dy)*s;if(vn<0){m.vx-=2*vn*dx*s;m.vy-=2*vn*dy*s}return}
 const fa=a.stun>0||a.egg>0,fb=b.stun>0||b.egg>0,ma=fa?0:1,mb=fb?0:1,o=R-l,tm=ma+mb||1;
 a.x-=dx*o*(ma||(!mb?1:0))/tm;a.y-=dy*o*(ma||(!mb?1:0))/tm;b.x+=dx*o*mb/tm;b.y+=dy*o*mb/tm;
 const va=a.vx*dx+a.vy*dy,vb=b.vx*dx+b.vy*dy,rel=va-vb;
 if(rel>0){const wa=a.r*a.r,wb=b.r*b.r,k=2*rel/(wa+wb);a.vx-=k*wb*dx;a.vy-=k*wb*dy;b.vx+=k*wa*dx;b.vy+=k*wa*dy}
 if(!foe||a.egg>0||b.egg>0)return;
 if(a.pair[b.id]>this.t)return;a.pair[b.id]=this.t+.3;
 const x=a.x+dx*a.r,y=a.y+dy*a.r;
 const ga=a.h==='florian'&&a.guard>0,gb=b.h==='florian'&&b.guard>0;
 const da=a.stun>0?0:this.contact(a,b),db=b.stun>0?0:this.contact(b,a);
 this.push(a,-dx,-dy,190*b.kn);this.push(b,dx,dy,190*a.kn);
 this.e('clash',{a:a.id,b:b.id,x,y,p:Math.abs(rel)+da*8+db*8});
 if(da)this.hurt(b,da,a,'hit',x,y);if(db)this.hurt(a,db,b,'hit',x,y);
 if(db&&!b.dead&&a.items.includes('thorn'))this.hurt(b,db*.3,a,'dot');if(da&&!a.dead&&b.items.includes('thorn'))this.hurt(a,da*.3,b,'dot');
 if(ga)this.stun(b,1);if(gb)this.stun(a,1);
 if(!a.dead)this.onFoe(a,b);if(!b.dead)this.onFoe(b,a);if(!a.dead)this.onBy(a,b);if(!b.dead)this.onBy(b,a);
}
projs(){
 for(const p of this.proj){
  p.life-=DT;if(p.home&&!p.home.dead){const l=len(p.home.x-p.x,p.home.y-p.y),v=len(p.vx,p.vy);p.vx+=(p.home.x-p.x)/l*v*4*DT;p.vy+=(p.home.y-p.y)/l*v*4*DT;const n=len(p.vx,p.vy);p.vx*=v/n;p.vy*=v/n}
  if(p.big&&p.r<46)p.r+=14*DT;
  p.x+=p.vx*DT;p.y+=p.vy*DT;const b=p.src;
  const lo=this.lo,hi=this.hi;if(p.x<lo||p.y<lo||p.x>hi||p.y>hi){if(!p.pass||p.x<lo-90||p.y<lo-90||p.x>hi+90||p.y>hi+90){p.life=0;if(p.type==='fire'){p.x=clamp(p.x,lo+8,hi-8);p.y=clamp(p.y,lo+8,hi-8);this.boomFire(b,p,null)}this.e('pwall',{x:clamp(p.x,lo,hi),y:clamp(p.y,lo,hi),type:p.type})}continue}
  if(p.life<=0)continue;
  for(const e of this.balls){if(e.team===p.team||e.dead||p.hit.includes(e.id))continue;const dx=p.x-e.x,dy=p.y-e.y,l=len(dx,dy);if(l>e.r+p.r)continue;
   if(e.cling>0||e.egg>0)continue;p.hit.push(e.id);
   if(p.type!=='beam'&&p.type!=='ghost'&&this.act(e)&&this.shielded(e,dx/l,dy/l)){this.e('block',{b:e.id,x:p.x,y:p.y});if(e.ev[1]===2){e.spin=2.5;e.count=Math.min(3,e.count+1)}
    if(e.ev[0]===1){p.team=e.team;const o=p.src,q=len(o.x-p.x,o.y-p.y),v=len(p.vx,p.vy);p.vx=(o.x-p.x)/q*v;p.vy=(o.y-p.y)/q*v;p.d*=b.dmg/Math.max(1,e.dmg);p.src=e;p.hit=[];p.home=null;p.life=2;p.grow=false;if(p.type==='fire')p.type='rfire';break}
    p.life=0;break}
   if(p.type==='fire'){this.boomFire(b,p,e);p.life=0;break}
   const dealt=this.hurt(e,b.dmg*p.d,b,p.type==='beam'||p.type==='big'?'big':'proj',p.x,p.y);
   if(dealt>0){if(p.grow&&!b.dead){b.dmg+=b.P.grow;b.last=this.t}
    if(p.sl)this.slow(e,p.sl,1.5);const v=len(p.vx,p.vy);this.push(e,p.vx/v,p.vy/v,p.push||(p.type==='big'||p.type==='beam'?420:70));
    if(p.far)this.stun(e,clamp(len(p.x-p.d0x,p.y-p.d0y)/500,.5,1.5))}
   if(!p.pierce){p.life=0;break}}
 }
 this.proj=this.proj.filter(p=>p.life>0);
}
step(){
 if(this.over)return;this.t+=DT;
 {const q=clamp((this.t-BO0)/(BO1-BO0),0,1),m=(W-BOMIN)/2*q;if(m!==this.lo){this.lo=m;this.hi=W-m;for(const f of this.flowers){f.x=clamp(f.x,m+30,W-m-30);f.y=clamp(f.y,m+30,W-m-30)}this.fw=this.fw.filter(f=>f.p>m+20&&f.p<W-m-20)}}
 for(const b of this.balls)if(!b.dead)this.tick(b);
 for(const f of this.flowers){f.t+=DT;if(f.on>=0){const e=this.balls[this.bi(f.on)];f.x=e.x;f.y=e.y}}
 for(const b of this.balls)if(!b.dead)this.move(b);
 const B=this.balls;for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++)if(!B[i].dead&&!B[j].dead)this.collide(B[i],B[j]);
 for(const b of B){b.x=clamp(b.x,this.lo+b.r,this.hi-b.r);b.y=clamp(b.y,this.lo+b.r,this.hi-b.r)}
 this.projs();
 for(const z of this.zones){z.t-=DT;for(const e of B)if(e.team!==z.src.team&&!e.dead&&!(z.a[e.id]>this.t)&&len(e.x-z.x,e.y-z.y)<z.r+e.r*.5){z.a[e.id]=this.t+1;this.mark(z.src,e,1);this.hurt(e,1,z.src,'dot')}}
 this.zones=this.zones.filter(z=>z.t>0);
 for(const f of this.fw)f.t-=DT;this.fw=this.fw.filter(f=>f.t>0);
 for(const m of this.met){m.t-=DT;if(m.t>m.src.P.lock&&!m.on.dead){m.x=m.on.x;m.y=m.on.y}if(m.t<=0){this.e('meteor',{x:m.x,y:m.y,r:m.r});this.area(m.src,m.x,m.y,m.r-25,q=>{this.hurt(q,m.src.dmg*m.src.P.met,m.src,'big');this.mark(m.src,q,6)})}}
 this.met=this.met.filter(m=>m.t>0);
 if(this.t>65)for(const b of B)if(!b.dead)this.hurt(b,b.max*.06*DT,null,'storm');
 const a=[0,0],h=[0,0];for(const b of B)if(!b.dead){a[b.team]++;h[b.team]+=b.hp/b.max}
 if(!a[0]||!a[1]){this.over=true;this.winner=a[0]?0:a[1]?1:-1}
 else if(this.t>90){this.over=true;this.winner=h[0]>=h[1]?0:1}
 if(this.over)this.e('end',{w:this.winner});
}
run(){while(!this.over){this.step();this.ev.length=0}return this}
}
G.Sim=Sim;G.ARENA=W;G.BALL_R=BASE_R;G.GS=GS;G.START_X=START;G.BO_T=[BO0,BO1];G.SIM_DT=DT;
})(typeof globalThis!=='undefined'?globalThis:self);
