/* Hình ảnh trong trận của tướng đợt 8 và hệ dùng chung: ray, tàu, đàn chạy, dải sàn, vật cản, bong bóng, giáo xích */
(function(G){'use strict';
const T=Math.PI*2,INK=G.INK,{circ,poly}=G.DRAW,FX=G.FX,GR=FX.gear,EV=FX.ev,ZN=FX.zone,W=G.ARENA,Z=(k,...a)=>G.Snd.sfx(k,...a);
const ink=(c,w)=>{c.lineWidth=w||5;c.strokeStyle=INK;c.lineJoin='round';c.stroke()};
const box=(c,x,y,w,h,col,k)=>{c.beginPath();c.rect(x,y,w,h);c.fillStyle=col;c.fill();ink(c,k||4)};
const streak=(A,x,y,X,Y,w,col,l)=>A.slashes.push({x:(x+X)/2,y:(y+Y)/2,a:Math.atan2(Y-y,X-x),s:Math.hypot(X-x,Y-y)/2+8,l:l||.26,m:l||.26,w,c:col});
const CANDY=['#ff7ab0','#ffe45c','#7fe0d0','#b48cff'];
G.H8R={ink,box,streak,CANDY,run:{},lane:{},obs:{}};const RN=G.H8R.run,LN=G.H8R.lane,OB=G.H8R.obs;
/* xích từ (0,0) tới (L,0) */
const chain=(c,x,L,col)=>{c.lineCap='butt';c.lineWidth=11;c.strokeStyle=INK;c.beginPath();c.moveTo(x,0);c.lineTo(L,0);c.stroke();c.setLineDash([9,5]);c.lineWidth=5;c.strokeStyle=col;c.stroke();c.setLineDash([])};
G.H8R.chain=chain;
/* ---- đồ cầm tay ---- */
GR.rannata=(c,b,r)=>{if(b.dr8)return;c.rotate(Math.atan2(b.vy,b.vx)+.7);box(c,r-6,-4,32,8,'#8a5a2a');box(c,r+20,-13,15,26,'#8a93a8',4.5)};
GR.july=(c,b,r,t)=>{const w=b.cl8<.5?1:0;c.rotate(Math.atan2(b.vy,b.vx));c.translate(r-6,r*.2);c.scale(1+w*.25,1+w*.25);c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(24,-2,34,-26);c.lineTo(54,-14);c.quadraticCurveTo(42,16,0,8);c.closePath();c.fillStyle='#f2e2b8';c.fill();ink(c,4.5);c.lineWidth=4;c.strokeStyle='#8a6a34';c.beginPath();c.moveTo(14,-4);c.lineTo(18,9);c.stroke()};
GR.kurena=(c,b,r,t)=>{c.rotate(b.ang);const w=b.ev[0]===0,L=b.P.spLen*(w?b.P.whipX:1)*G.reach(b),e=r+L;if(w)chain(c,r,e-24,'#c8a8a8');else for(let i=0;i<3;i++){const x=r+2+i*L*.28;box(c,x,-5,L*.22,10,'#8a2018',3.5);if(i<2){c.lineWidth=4;c.strokeStyle='#d8c8c8';c.beginPath();c.moveTo(x+L*.22,0);c.lineTo(x+L*.28,0);c.stroke()}}
 poly(c,[[e-30,-11],[e+4,0],[e-30,11],[e-22,0]]);c.fillStyle='#ffd8c8';c.fill();ink(c,4.5);poly(c,[[e-34,-7],[e-26,0],[e-34,7]]);c.fillStyle='#e8443a';c.fill()};
GR.mochi=(c,b,r,t)=>{const w=b.cl8<.5?1:0;c.rotate(Math.atan2(b.vy,b.vx));c.translate(r-4,r*.24);c.scale(1+w*.3,1+w*.3);c.beginPath();c.moveTo(0,-5);c.lineTo(30,-6);c.lineTo(48,-15);c.lineTo(48,15);c.lineTo(30,6);c.lineTo(0,5);c.closePath();c.fillStyle='#8fd8ff';c.fill();ink(c,4.5);circ(c,18,-8,6);c.fillStyle='#ffe45c';c.fill();ink(c,3)};
/* ---- thanh ---- */
const soul=b=>[(b.ou||0)/100,b.ou>70?'#c02af0':'#b48cff',[.5]];
Object.assign(FX.bar,{rannata:b=>[b.tr8&&b.tr8.length?1:(b.rl8||[]).length/(b.ev[1]===1?b.P.railNeed2:b.P.railNeed),'#ffb52e',b.ev[1]===1?[.5]:[1/3,2/3]],july:b=>[Math.min(1,(b.cl8||0)/(b.ev[2]===1&&b.T>b.P.fastT*b.cd?b.P.callT2:b.P.callT)),'#e8c86a',[]],kurena:soul,mochi:soul});
/* ---- ray và tàu ---- */
const rail=(c,q,a,hot)=>{const l=Math.hypot(q.x1-q.x0,q.y1-q.y0);c.save();c.translate(q.x0,q.y0);c.rotate(Math.atan2(q.y1-q.y0,q.x1-q.x0));c.globalAlpha=a;c.fillStyle='#5a4028';c.beginPath();for(let x=8;x<l;x+=26)c.rect(x-4,-15,9,30);c.fill();c.lineCap='butt';for(const y of[-9,9])for(const[w,k]of[[7,INK],[3.5,hot?'#fff0a0':'#b8c0d0']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(0,y);c.lineTo(l,y);c.stroke()}c.restore();c.globalAlpha=1};
const train=(c,s,t,col)=>{c.scale(s,s);const g=c.createLinearGradient(40,0,190,0);g.addColorStop(0,'rgba(255,245,180,.6)');g.addColorStop(1,'rgba(255,245,180,0)');c.fillStyle=g;c.beginPath();c.moveTo(38,-9);c.lineTo(190,-46);c.lineTo(190,46);c.lineTo(38,9);c.closePath();c.fill();
 for(let i=2;i>0;i--){box(c,-40-i*52,-21,46,42,i%2?'#8a5a2a':'#6a4420',5);c.fillStyle='#ffb52e';c.fillRect(-32-i*52,-9,30,18)}box(c,-44,-24,58,48,col,6);box(c,-38,-17,20,34,'#ffe9a0',4);c.beginPath();c.moveTo(12,-20);c.lineTo(34,-16);c.quadraticCurveTo(48,0,34,16);c.lineTo(12,20);c.closePath();c.fillStyle='#3a4256';c.fill();ink(c,6);circ(c,40,0,7);c.fillStyle='#fffbd0';c.fill();ink(c,3.5);circ(c,8,0,8);c.fillStyle='#22283a';c.fill();for(let i=0;i<3;i++){const q=(t*2.4+i/3)%1;c.globalAlpha=.55*(1-q);circ(c,6-q*70,Math.sin(i*4+t*3)*8,9+q*16);c.fillStyle='#d8dce8';c.fill()}c.globalAlpha=1};
/* ---- đàn chạy ---- */
RN.bullet=(c,q,t)=>train(c,1.75,t,'#e04a3a');
RN.goat=(c,q,t)=>{const s=q.r/24*1.05,k=Math.sin(t*26+q.x0*.1)*5;c.scale(s,s);c.globalAlpha=.4;for(let i=0;i<3;i++){circ(c,-34-i*15,((i*7+t*60)%14)-7,9+i*3);c.fillStyle='#d8b888';c.fill()}c.globalAlpha=1;c.lineWidth=7;c.lineCap='round';c.strokeStyle=INK;c.beginPath();for(const x of[-14,10]){c.moveTo(x,-9);c.lineTo(x+k,-19);c.moveTo(x,9);c.lineTo(x-k,19)}c.stroke();c.beginPath();c.ellipse(-3,0,25,14,0,0,T);c.fillStyle=q.big?'#fff0c8':'#c89a5a';c.fill();ink(c,5);c.beginPath();c.ellipse(24,0,12,9,0,0,T);c.fillStyle=q.big?'#fff8e0':'#e0b878';c.fill();ink(c,4.5);c.lineWidth=8;c.strokeStyle=INK;for(const y of[-1,1]){c.beginPath();c.moveTo(20,y*6);c.quadraticCurveTo(12,y*22,-4,y*19);c.stroke()}c.lineWidth=4;c.strokeStyle='#f4e8c8';for(const y of[-1,1]){c.beginPath();c.moveTo(20,y*6);c.quadraticCurveTo(12,y*22,-4,y*19);c.stroke()}c.fillStyle=INK;for(const y of[-4,4]){circ(c,28,y,2.2);c.fill()}};
RN.candy=(c,q,t)=>{const k=CANDY[q.c||0];c.rotate(t*13);circ(c,0,0,q.r);c.fillStyle=k;c.fill();ink(c,5);c.save();circ(c,0,0,q.r-2);c.clip();c.lineWidth=5;c.strokeStyle='#fff';c.beginPath();for(let i=0;i<3;i++){const a=i*T/3;c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a+.8)*q.r*.6,Math.sin(a+.8)*q.r*.6,Math.cos(a)*q.r,Math.sin(a)*q.r)}c.stroke();c.restore()};
RN.cake=(c,q,t)=>{const r=q.r;c.rotate(Math.sin(t*9)*.06);for(const[s,k]of[[1,'#ffd9a8'],[.72,'#ff9ec8'],[.42,'#fff']]){c.beginPath();for(let i=0;i<=24;i++){const a=i*T/24,o=r*s*(1+(i%2?.06:-.03));c.lineTo(Math.cos(a)*o,Math.sin(a)*o)}c.closePath();c.fillStyle=k;c.fill();ink(c,6)}for(let i=0;i<8;i++){const a=i*T/8+t;circ(c,Math.cos(a)*r*.86,Math.sin(a)*r*.86,8);c.fillStyle=CANDY[i%4];c.fill();ink(c,3)}circ(c,0,0,15);c.fillStyle='#e8303a';c.fill();ink(c,4)};
const RC={bullet:'#ff5a3a',goat:'#ff6a4a',candy:'#ff7ab0',cake:'#ff7ab0',wheel:'#7ad0ff',love:'#ff8ad0',rider:'#ff8a3a'};
/* đường cảnh báo: dải mờ đậm dần, mũi tên chạy theo hướng lao */
const lane=(c,q,S,t)=>{const p=1-q.t/q.T,g=S.chord(q.x,q.y,q.nx,q.ny),x=q.from?q.x:g[0],y=q.from?q.y:g[1],l=Math.hypot(g[2]-x,g[3]-y);c.save();c.translate(x,y);c.rotate(Math.atan2(q.ny,q.nx));c.fillStyle=RC[q.k]||'#ff5a3a';c.globalAlpha=.08+.2*p;c.fillRect(0,-q.r,l,q.r*2);c.globalAlpha=.25+.65*p;c.fillRect(0,-q.r,l*p,3);c.fillRect(0,q.r-3,l*p,3);c.beginPath();for(let o=(t*340)%90;o<l;o+=90){c.moveTo(o,-q.r*.4);c.lineTo(o+16,0);c.lineTo(o,q.r*.4);c.lineTo(o+7,0);c.closePath()}c.fill();c.restore();c.globalAlpha=1};
LN.dust=(c,q,l,f,t)=>{for(let x=10;x<l;x+=30){c.globalAlpha=.3*f;circ(c,x,Math.sin(x+t*2)*7,q.w*.9+Math.sin(x*3+t*3)*4);c.fillStyle='#c8a068';c.fill()}};
/* ---- dưới chân ---- */
const under0=FX.under;FX.under=(c,A,t)=>{const S=A.sim,n=S.t;
 for(const q of S.lanes||[]){c.save();c.translate(q.x0,q.y0);c.rotate(Math.atan2(q.y1-q.y0,q.x1-q.x0));LN[q.k](c,q,Math.hypot(q.x1-q.x0,q.y1-q.y0),Math.min(1,q.t*2),t);c.restore();c.globalAlpha=1}
 for(const b of S.balls)if(!b.dead&&b.rl8){for(const q of b.rl8)rail(c,q,Math.min(1,q.t)*(q.t<1.5&&Math.sin(t*20)>0?.5:1),n-q.n<.3||b.ev[0]===0&&Math.sin(t*24+q.x0)>.6);for(const L of b.tr8)for(const q of L.L)rail(c,q,1,true)}
 for(const q of S.runs||[])if(!q.on)lane(c,q,S,t);
 for(const o of S.obs||[]){c.save();c.translate(o.x,o.y);OB[o.k](c,o,t);c.restore();c.globalAlpha=1}
 for(const b of S.balls)if(!b.dead&&b.cd8)for(const q of b.cd8){c.save();c.translate(q.x,q.y+Math.sin(t*5+q.x)*3);c.globalAlpha=q.t<1&&Math.sin(t*22)>0?.4:1;for(const s of[-1,1]){poly(c,[[s*10,0],[s*24,-10],[s*24,10]]);c.fillStyle='#fff';c.fill();ink(c,3.5)}circ(c,0,0,13);c.fillStyle=CANDY[q.c];c.fill();ink(c,4);circ(c,-4,-4,3.5);c.fillStyle='#fff';c.fill();c.restore()}
 under0(c,A,t);
 for(const b of S.balls)if(!b.dead&&b.pl8)for(const q of b.pl8){c.save();c.translate(q.x,q.y+Math.sin(t*4)*3);c.rotate(.6+Math.sin(t*3)*.3);c.globalAlpha=Math.min(1,q.t*2);c.shadowColor='#8ab0ff';c.shadowBlur=14;c.beginPath();c.moveTo(-20,0);c.quadraticCurveTo(0,-13,22,0);c.quadraticCurveTo(0,13,-20,0);c.fillStyle='#4a5a88';c.fill();c.shadowBlur=0;ink(c,3.5);c.lineWidth=2.5;c.strokeStyle='#c8d8ff';c.beginPath();c.moveTo(-24,0);c.lineTo(16,0);c.stroke();c.restore();c.globalAlpha=1}};
const arcs0=FX.arcs;FX.arcs=(c,A,t)=>{const S=A.sim;for(const b of S.balls)if(!b.dead&&b.tr8)for(const L of b.tr8)for(const u of L.T){c.save();c.translate(u.x,u.y);c.rotate(Math.atan2(u.ny,u.nx));train(c,.82,t,u.off?'#e04a3a':'#c8862a');c.restore()}
 for(const q of S.runs||[])if(q.on){c.save();c.translate(q.x,q.y);c.rotate(Math.atan2(q.ny,q.nx));RN[q.k](c,q,t);c.restore();c.globalAlpha=1}arcs0(c,A,t)};
/* ---- vùng, đòn rơi ---- */
ZN.fence8=(c,q,t)=>{const f=Math.min(1,q.t*3,(q.T-q.t)*6);c.globalAlpha=.12*f;circ(c,q.x,q.y,q.r);c.fillStyle='#ff5a4a';c.fill();c.globalAlpha=f;for(const[w,k]of[[13,INK],[6,'#e8c8c8']]){c.lineWidth=w;c.strokeStyle=k;if(w<9){c.setLineDash([14,8]);c.lineDashOffset=-t*90}circ(c,q.x,q.y,q.r);c.stroke()}c.setLineDash([]);for(let i=0;i<8;i++){const a=i*T/8+t*1.4;c.save();c.translate(q.x+Math.cos(a)*q.r,q.y+Math.sin(a)*q.r);c.rotate(a);poly(c,[[-6,-8],[20,0],[-6,8]]);c.fillStyle='#e8443a';c.fill();ink(c,3.5);c.restore()}};
FX.met.lotus=(c,m,t)=>{const q=1-m.t/m.T;c.globalAlpha=.18+.22*q;circ(c,m.x,m.y,m.r);c.fillStyle='#ff2a3a';c.fill();c.globalAlpha=1;c.lineWidth=m.t<m.lk?10:6;c.strokeStyle=m.t<m.lk&&Math.sin(t*40)>0?'#fff':'#ff5a4a';c.stroke();for(let i=0;i<8;i++){c.save();c.translate(m.x,m.y);c.rotate(i*T/8+q*.8);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(m.r*.4,-m.r*.3,m.r*q,0);c.quadraticCurveTo(m.r*.4,m.r*.3,0,0);c.globalAlpha=.5;c.fillStyle='#ff8a7a';c.fill();c.restore()}c.globalAlpha=1};
/* ---- phủ lên bóng ---- */
const over0=FX.over;FX.over=(c,b,x,y,t,A)=>{over0(c,b,x,y,t,A);const n=A.sim.t,r=b.r;
 if(b.bub8>n||b.bb8){const s=r+(b.bb8?14:20)+Math.sin(t*7)*2;c.globalAlpha=.28;circ(c,x,y,s);c.fillStyle=b.bb8?'#ffd0e8':'#a8e8ff';c.fill();c.globalAlpha=.95;c.lineWidth=4;c.strokeStyle='#fff';c.stroke();c.lineWidth=6;c.beginPath();c.arc(x,y,s-8,3.6,4.5);c.stroke();c.globalAlpha=1}
 if(b.net8>n){c.save();circ(c,x,y,r+6);c.clip();c.lineWidth=4;c.strokeStyle='#e8dcb0';c.beginPath();for(let i=-r*2;i<r*2;i+=17){c.moveTo(x+i,y-r-8);c.lineTo(x+i+r,y+r+8);c.moveTo(x+i+r,y-r-8);c.lineTo(x+i,y+r+8)}c.stroke();c.restore();circ(c,x,y,r+6);c.lineWidth=5;c.stroke()}
 if(b.gm8){c.save();c.translate(x-r*.75,y-r*.75);circ(c,0,0,10+Math.sin(t*9));c.fillStyle='#ff5aa8';c.fill();ink(c,3.5);c.restore()}};
/* ---- sự kiện ---- */
EV.morph=(A,e,b)=>{const h=G.HEROES[e.h],v=A.v[b.id];if(v){v.tr=[];v.px=b.x;v.py=b.y}A.ring(b.x,b.y,b.r*4,h.c1,26,.55);A.ring(b.x,b.y,b.r*2.4,'#fff',12,.3);A.burst(b.x,b.y,30,[h.c1,h.c2,'#fff'],620,14,.7);A.kick(16);A.stopF(.08);Z('glass');Z('roar')};
EV.rail=(A,e)=>{streak(A,e.x,e.y,e.x2,e.y2,16,'#ffe9a0',.35);A.burst(e.x,e.y,10,['#ffb52e','#fff'],340,9,.3);A.kick(4);Z('rail')};
EV.horn8=(A,e,b)=>{const c=b.h==='july'?'#e8c86a':'#ffb52e';for(const k of[2,3.2,4.6])A.ring(e.x,e.y,b.r*k,c,9,.18+k*.09);Z(b.h==='july'?'tuva':'horn')};
EV.train=(A,e)=>{A.ring(e.x,e.y,110,'#ffb52e',18,.28);A.burst(e.x,e.y,14,['#ffb52e','#d8dce8','#fff'],560,12,.4);A.kick(9);Z('clang')};
EV.spark8=(A,e)=>{A.burst(e.x,e.y,5,['#fff0a0','#8fe0ff'],300,7,.22);Z('zapp')};
EV.run=(A,e)=>{if(e.t==='bullet'||e.t==='love'||e.t==='cake'){A.ring(e.x,e.y,160,RC[e.t],22,.4);A.kick(16);Z('big');return}A.burst(e.x,e.y,5,[RC[e.t],'#fff'],260,8,.3);A.kick(2);Z(e.t==='candy'?'bubble':'gallop')};
EV.snack=(A,e,b)=>{A.burst(b.x,b.y-b.r,7,['#ffe45c','#ff8a7a','#fff'],180,8,.4);Z('munch')};
EV.lotus=(A,e)=>{for(let i=0;i<10;i++){const a=i*T/10;streak(A,e.x,e.y,e.x+Math.cos(a)*e.r*1.2,e.y+Math.sin(a)*e.r*1.2,24,i%2?'#ff5a4a':'#ffb0a0',.42)}streak(A,e.x,e.y+40,e.x,e.y-340,54,'#ff3a3a',.4);streak(A,e.x,e.y+40,e.x,e.y-340,20,'#fff',.32);A.ring(e.x,e.y,e.r*1.4,'#ff5a4a',28,.45);A.burst(e.x,e.y,26,['#ff5a4a','#fff'],700,14,.6);A.kick(20);A.stopF(.09);A.buzz(35);Z('gsword')};
EV.kazoo=(A,e,b)=>{for(let i=0;i<3;i++)A.ring(b.x,b.y,b.r*(1.6+i*.7),CANDY[i],7,.25+i*.09);A.burst(b.x,b.y,10,CANDY,320,10,.45);Z('kazoo')};
EV.bubpop=(A,e)=>{A.ring(e.x,e.y,90,'#fff',9,.25);A.burst(e.x,e.y,14,['#ffd0e8','#fff'],360,8,.35);Z('bubble')};
EV.halfcut=(A,e)=>{const a=Math.atan2(e.fy,e.fx);for(let i=0;i<9;i++){const q=a-T/4+(i+.5)*T/18,X=e.x+Math.cos(q)*e.r*.6,Y=e.y+Math.sin(q)*e.r*.6;A.slashes.push({x:X,y:Y,a:q+T/4,s:e.r*.42,l:.2+i*.02,m:.2+i*.02,w:52,c:i%2?'#ffe45c':'#fff'})}A.ring(e.x,e.y,e.r,'#ffd98a',26,.42);A.burst(e.x+e.fx*e.r*.7,e.y+e.fy*e.r*.7,26,['#ffe45c','#fff','#c8a070'],720,15,.55);A.kick(24);A.stopF(.1);A.buzz(45);Z('gsword');Z('big');G.Snd.duck()};
/* đại kiếm Gideon dựng thẳng lúc vận chiêu */
const gd0=GR.gideon;GR.gideon=(c,b,r,t,A)=>{if(!b.warn)return gd0(c,b,r,t,A);const s={qk:.1};gd0(c,new Proxy(b,{get:(o,k)=>k in s?s[k]:o[k]}),r,t,A)};
})(globalThis);
