/* Hình ảnh Roxie & T-Zero: robot có buồng kính, ô Mảnh Cơ Giới, phần lắp Cyborg, phun lửa, thanh máu hai lớp có khóa */
(function(G){'use strict';
const T=Math.PI*2,INK=G.INK,{circ,poly,fs,blob,line}=G.DRAW,D=G.FACE,B=G.BACK,FX=G.FX,EV=FX.ev,{ink,box,streak}=G.H8R,Z=(k,...a)=>G.Snd.sfx(k,...a),ZP=G.HEROES.tzero.P;
const STEEL='#b4bed2',DARK='#5a647c',ORG='#ff9a2e',FIRE=['#ff5a1f','#ffc93c','#fff0b0'],BOLT=['#ffd23f','#dfe6f5','#8a93a8'];
Object.defineProperty(G.HEROES,'tzeroA',{value:Object.assign({},G.HEROES.tzero),configurable:true});
/* ================= mặt T-Zero ================= */
const shell=(c,o)=>{ /* vỏ thép ôm quanh buồng kính, hàm có khe tản nhiệt */
 blob(c,-.9,.05,[[-.94,-.86,0,-.9],[.94,-.86,.9,.05],[.86,.92,0,.92],[-.86,.92,-.9,.05]]);fs(c,STEEL,.06);
 blob(c,-.86,.24,[[-.7,.92,0,.9],[.7,.92,.86,.24],[.4,.44,0,.44],[-.4,.44,-.86,.24]]);fs(c,DARK,.05);
 for(const q of[-1,1]){poly(c,[[q*.52,-.78],[q*.74,-.6],[q*.86,-.26],[q*.68,-.3]]);fs(c,ORG,.045);circ(c,q*.72,.12,.055);fs(c,'#fff',.03)}
 for(let i=-1;i<2;i++){c.beginPath();c.rect(i*.2-.055,.56,.11,.22);fs(c,o.hurt?'#ff6a4a':'#ffc93c',.04)}};
const glass=(c,o)=>{c.beginPath();c.ellipse(0,-.12,.6,.5,0,0,T);c.lineWidth=.075;c.strokeStyle=INK;c.stroke();c.lineWidth=.035;c.strokeStyle='#eaf4ff';c.stroke();c.globalAlpha=.3;poly(c,[[-.42,-.36],[-.14,-.52],[-.34,.18],[-.5,.06]]);c.fillStyle='#fff';c.fill();c.globalAlpha=1};
D.tzero=(c,o)=>{shell(c,o);c.save();c.beginPath();c.ellipse(0,-.12,.6,.5,0,0,T);c.fillStyle='#ffd08a';c.fill();c.clip();c.translate(0,-.08);c.scale(.64,.64);D.roxie(c,o);c.restore();glass(c,o)};
D.tzeroA=(c,o)=>{shell(c,o);c.beginPath();c.ellipse(0,-.12,.6,.5,0,0,T);c.fillStyle='#1c2436';c.fill();const x=(o.lx||0)*.09,y=(o.ly||0)*.07-.12;if(!o.blink)for(const q of[-1,1]){c.beginPath();c.rect(q*.24-.12+x,y-.13,.24,.25);c.fillStyle=o.hurt?'#ff6b4a':o.dizzy?'#9a9ac0':'#ffc93c';c.fill();c.lineWidth=.04;c.strokeStyle='#ff7a1a';c.stroke()}glass(c,o)};
const body=(c,t)=>{ /* vai, nắm đấm thép, ống xả, ăng ten */
 for(const q of[-1,1]){c.beginPath();c.rect(q*.52-.1,-1.24,.2,.5);fs(c,DARK,.05);circ(c,q*.52,-1.27,.12);fs(c,'#3a4358',.045);
  poly(c,[[q*.7,-.5],[q*1.2,-.5],[q*1.32,-.12],[q*.86,.1]]);fs(c,ORG,.055);const k=Math.sin(t*6+q)*.04;circ(c,q*1.2,.34+k,.27);fs(c,STEEL,.06);for(let i=0;i<3;i++)line(c,INK,.035,[[q*(1.08+i*.11),.2+k],[q*(1.08+i*.11),.34+k]])}
 line(c,INK,.09,[[0,-.85],[0,-1.22]]);circ(c,0,-1.26,.09);fs(c,Math.sin(t*8)>0?'#ff5a4a':'#ffd23f',.04)};
B.tzero=B.tzeroA=body;
/* ================= Roxie: mảnh và phần lắp ================= */
const cog=(...a)=>G.cog(...a);
/* biểu tượng mảnh: 0 tay, 1 thân, 2 chân */
const icon=(c,i,x,y,s,on)=>{c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.rect(-10,-10,20,20);c.fillStyle=on?'#ffb347':'#1d1838';c.fill();c.lineWidth=3.4;c.strokeStyle=on?'#fff3d0':'#6a6390';c.stroke();c.fillStyle=on?INK:'#6a6390';c.beginPath();
 if(i===0){c.rect(-7,-2,8,5);c.rect(0,-6,7,12)}else if(i===1){c.moveTo(-6,-6);c.lineTo(6,-6);c.lineTo(4,7);c.lineTo(-4,7);c.closePath()}else{c.rect(-6,-7,4,10);c.rect(2,-7,4,10);c.rect(-8,3,7,4);c.rect(1,3,7,4)}c.fill();c.restore()};
FX.gear.roxie=(c,b,r,t)=>{const X=b.rx;for(let i=0;i<b.gear;i++){const a=t*2.4+i*T/4;cog(c,Math.cos(a)*(r+30),Math.sin(a)*(r+30),12,t*3)}if(!X||b.pil)return;
 if(X.cy>=3){const a=Math.atan2(b.vy,b.vx),f=b.launch>0?2:1;c.save();c.rotate(a);for(const q of[-1,1]){box(c,-r-12,q*r*.5-9,22,18,DARK,4);poly(c,[[-r-12,q*r*.5-7],[-r-(26+8*Math.sin(t*30+q))*f,q*r*.5],[-r-12,q*r*.5+7]]);c.fillStyle='#ffc93c';c.fill();ink(c,3)}c.restore()}
 if(X.cy>=1){const k=Math.sin(t*7)*4;for(const q of[-1,1]){c.save();c.translate(q*(r+7),10+k*q);c.rotate(q*.15);box(c,-11,-20,22,24,ORG,4);circ(c,0,14,14);c.fillStyle=STEEL;c.fill();ink(c,4.5);c.lineWidth=3;c.beginPath();for(const x of[-5,1,7]){c.moveTo(x,8);c.lineTo(x,17)}c.stroke();c.restore()}}
 if(X.cy>=2){const f=X.pla/(b.P.plate+b.P.plateUp*X.up);if(f>0){c.lineCap='butt';for(const[w,q]of[[15,INK],[8,STEEL]]){c.lineWidth=w;c.strokeStyle=q;c.beginPath();c.arc(0,0,r+3,T*.25-1.1*f,T*.25+1.1*f);c.stroke()}}}
 for(let i=0;i<X.mod;i++){const a=-T/4+(i-(X.mod-1)/2)*.34;cog(c,Math.cos(a)*(r+12),Math.sin(a)*(r+12),8,-t*4,'#7fe6ff')}};
/* ---- thanh hai lớp khi đang lái: thép ngoài là robot, cam mờ có khóa là Roxie ---- */
FX.pil=(c,b,x,y,w,u,t,col,lag)=>{const h=14*u,f=Math.max(0,b.hp/b.max),g=Math.max(0,b.pil.hp/b.pil.max);y-=7*u;c.fillStyle=INK;c.fillRect(x-3*u,y-3*u,w+6*u,h+6*u);c.fillStyle='#fff';c.fillRect(x,y,w*Math.max(0,Math.min(1,lag/b.max)),8*u);c.fillStyle=f<.3&&Math.sin(t*14)>0?'#fff':'#aebbd6';c.fillRect(x,y,w*f,8*u);c.fillStyle=col;c.fillRect(x,y+6*u,w*f,2*u);
 c.globalAlpha=.55;c.fillStyle='#ffb347';c.fillRect(x,y+10*u,w*g,4*u);c.globalAlpha=1;const X=x-10*u,Y=y+9*u;c.lineWidth=5*u;c.strokeStyle=INK;c.beginPath();c.arc(X,Y-3*u,3.6*u,Math.PI,T);c.stroke();c.lineWidth=2*u;c.strokeStyle='#ffd23f';c.stroke();c.fillStyle='#ffd23f';c.fillRect(X-5.5*u,Y-3*u,11*u,8.5*u);c.lineWidth=2*u;c.strokeStyle=INK;c.strokeRect(X-5.5*u,Y-3*u,11*u,8.5*u);c.fillStyle=INK;c.fillRect(X-u,Y-u,2*u,4*u)};
/* ================= lớp phủ ================= */
const cone=(c,x,y,m,R,t,k)=>{const a=Math.atan2(m.y,m.x);c.save();c.translate(x,y);c.rotate(a);const g=c.createRadialGradient(0,0,20,0,0,R);g.addColorStop(0,'rgba(255,240,160,.85)');g.addColorStop(.45,'rgba(255,150,40,.6)');g.addColorStop(1,'rgba(255,70,20,0)');c.globalAlpha=k;c.fillStyle=g;c.beginPath();c.moveTo(0,0);for(let i=0;i<=8;i++){const p=(i/8-.5)*T/6,o=R*(.92+.08*Math.sin(t*40+i*2));c.lineTo(Math.cos(p)*o,Math.sin(p)*o)}c.closePath();c.fill();
 for(let i=0;i<9;i++){const h=(t*3+i*.137)%1,p=Math.sin(i*2.4)*.42,o=40+h*(R-50);c.globalAlpha=(1-h)*.85*k;circ(c,Math.cos(p)*o,Math.sin(p)*o,8+h*24);c.fillStyle=FIRE[i%3];c.fill()}c.restore();c.globalAlpha=1};
const over0=FX.over;FX.over=(c,b,x,y,t,A)=>{over0(c,b,x,y,t,A);const r=b.r,u=A.u,X=b.rx;if(b.mz&&b.mz.fl>0&&!(b.stun>0)&&!(b.sil>0)&&!b.zs)cone(c,x+b.mz.x*r*.8,y+b.mz.y*r*.8,b.mz,ZP.fireR-r*.8+40,t,Math.min(1,b.mz.fl*5));
 if((b.pil||b.kind==='tzero')&&b.hp<b.max*.35)for(let i=0;i<3;i++){const h=(t*1.3+i/3)%1;c.globalAlpha=(1-h)*.5;circ(c,x+Math.sin(i*4+t)*r*.4,y-r*.6-h*50,7+h*13);c.fillStyle='#3a3648';c.fill();c.globalAlpha=1}
 if(b.mz&&b.mz.ch){c.save();c.translate(x,y);c.rotate(Math.atan2(b.vy,b.vx));c.lineWidth=7;c.strokeStyle='#ffc93c';c.globalAlpha=.8;c.beginPath();c.arc(0,0,r+16,-.7,.7);c.stroke();c.restore();c.globalAlpha=1}
 if(!X||b.dead||b.kind||b.pil||b.egg>0)return;
 if(X.call>0){const q=1-X.call/b.P.callT;for(let i=0;i<6;i++){const a=i*T/6+q*4,o=r+100*(1-q);cog(c,x+Math.cos(a)*o,y+Math.sin(a)*o,13+q*8,t*6,i%2?STEEL:ORG)}}
 if(b.ev[2]!==2){const n=X.call>0?3:X.part,ny=y-r*1.28-26*u,busy=A.sim.balls.some(q=>q.kind==='tzero'&&!q.dead&&(q.own===b||q.org9===b));if(!busy)for(let i=0;i<3;i++)icon(c,i,x+(i-1)*23*u,ny,.82*u,i<n)}
 else if(X.cy<3){const ny=y-r*1.28-26*u;for(let i=0;i<3;i++)icon(c,i,x+(i-1)*23*u,ny,.82*u,i<X.cy)}};
FX.bar.roxie=b=>b.rx&&b.rx.cy>=2&&!b.pil?[.998*b.rx.pla/(b.P.plate+b.P.plateUp*b.rx.up),STEEL,[]]:null;
/* ================= sự kiện ================= */
EV.part10=(A,e,b)=>{A.ring(b.x,b.y,b.r*1.9,ORG,9,.25);A.burst(b.x,b.y-b.r,9,BOLT,260,8,.4);Z('mech')};
EV.zride=(A,e,b)=>{A.ring(b.x,b.y,150,ORG,20,.35);A.ring(b.x,b.y,90,'#fff',12,.25);A.burst(b.x,b.y,28,BOLT,520,13,.6);A.kick(12);A.buzz(25);A.stopF(.07);Z('mech');Z('slam')};
EV.zeject=(A,e,b)=>{for(let i=0;i<4;i++)A.burst(e.x,e.y,8,i%2?BOLT:FIRE,360+i*150,15-i*2,.8);A.ring(b.x,b.y,b.r*2.4,'#7fe6ff',10,.4)};
EV.zboom=(A,e)=>{A.ring(e.x,e.y,e.r*1.25,FIRE[0],30,.45);A.ring(e.x,e.y,e.r*.8,FIRE[1],18,.32);A.ring(e.x,e.y,e.r*.45,'#fff',14,.2);A.burst(e.x,e.y,46,[...FIRE,...BOLT],820,17,.8);A.kick(24);A.buzz(55);A.stopF(.1);Z('boom');Z('big')};
EV.zfire=(A,e)=>{Z('flame');A.kick(4)};
EV.zstomp=(A,e)=>{A.ring(e.x,e.y,e.r*1.1,ORG,22,.35);A.ring(e.x,e.y,e.r*.7,'#fff',12,.24);for(let i=0;i<8;i++){const a=i*T/8+.2;streak(A,e.x+Math.cos(a)*50,e.y+Math.sin(a)*50,e.x+Math.cos(a)*e.r,e.y+Math.sin(a)*e.r,14,'#ffd9a0',.28)}A.kick(14);A.buzz(20);Z('slam')};
EV.zpunch=(A,e)=>{for(let i=-1;i<2;i++){const a=Math.atan2(e.fy,e.fx)+i*.5;streak(A,e.x,e.y,e.x+Math.cos(a)*95,e.y+Math.sin(a)*95,20,i?'#ffd23f':'#fff',.22)}A.burst(e.x,e.y,14,BOLT,560,11,.4);A.kick(11);A.buzz(15);A.stopF(.055);Z('slam')};
EV.zguard=(A,e,b)=>{streak(A,b.x,b.y,e.x,e.y,22,'#7fe6ff',.3);A.ring(e.x,e.y,95,'#7fe6ff',14,.3);A.kick(7);Z('clang')};
EV.zplate=(A,e)=>{A.burst(e.x,e.y,20,[STEEL,'#fff',DARK],520,13,.6);A.ring(e.x,e.y,90,STEEL,14,.3);A.kick(9);A.stopF(.05);Z('clang')};
EV.zfix=(A,e)=>{A.burst(e.x,e.y,8,['#7fe6ff','#fff'],220,8,.35);Z('mech')};
EV.zgone=(A,e)=>{A.burst(e.x,e.y,24,[STEEL,DARK],260,12,.7);A.ring(e.x,e.y,110,DARK,12,.4)};
})(globalThis);
