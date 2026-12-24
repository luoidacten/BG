/* Hình ảnh trong trận của tướng đợt 5: cột, giáo, súng, tia nối, tia sét, ruy băng, tường kiếm, kết giới phù thủy, ngưng thời */
(function(G){'use strict';
const T=Math.PI*2,INK=G.INK,{circ,poly}=G.DRAW,FX=G.FX,GR=FX.gear,PJ=FX.proj,EV=FX.ev,W=G.ARENA;
const ink=(c,w)=>{c.lineWidth=w||5;c.strokeStyle=INK;c.lineJoin='round';c.stroke()};
/* sét gãy khúc giữa hai điểm */
const zig=(c,x,y,X,Y,t,w,col,amp)=>{const l=Math.hypot(X-x,Y-y)||1,n=Math.max(3,Math.ceil(l/46)),nx=-(Y-y)/l,ny=(X-x)/l,s=Math.floor(t*26);c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(x,y);for(let i=1;i<n;i++){const q=i/n,o=(((s*37+i*61)%19)/9-1)*(amp||14);c.lineTo(x+(X-x)*q+nx*o,y+(Y-y)*q+ny*o)}c.lineTo(X,Y);for(const[k,f]of[[w+8,INK],[w,col],[w*.4,'#fff']]){c.lineWidth=k;c.strokeStyle=f;c.stroke()}};
function blade(c,L,w,col){c.beginPath();c.moveTo(0,-w);c.lineTo(L-w*2.2,-w);c.lineTo(L,0);c.lineTo(L-w*2.2,w);c.lineTo(0,w);c.closePath();c.fillStyle=col;c.fill();ink(c,4);c.lineWidth=2;c.strokeStyle='#fff';c.beginPath();c.moveTo(4,0);c.lineTo(L-w*2.4,0);c.stroke()}
function spear(c,L,on){c.lineCap='butt';c.lineWidth=13;c.strokeStyle=INK;c.beginPath();c.moveTo(-L*.5,0);c.lineTo(L*.4,0);c.stroke();c.lineWidth=6;c.strokeStyle='#8a5a2a';c.stroke();poly(c,[[L*.34,-11],[L*.72,0],[L*.34,11],[L*.42,0]]);c.fillStyle=on?'#fff':'#ffe14a';c.fill();ink(c,4);c.fillStyle='#ff5a3a';c.fillRect(L*.22,-8,6,16)}
function bow(c,r,L,col,str){c.lineCap='round';for(const[w,k]of[[13,INK],[7,col]]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.arc(r-6,0,L*.72,-1.25,1.25);c.stroke()}c.lineWidth=3;c.strokeStyle=str;c.beginPath();c.moveTo(r-6+Math.cos(1.25)*L*.72,-Math.sin(1.25)*L*.72);c.lineTo(r-6+Math.cos(1.25)*L*.72,Math.sin(1.25)*L*.72);c.stroke()}
/* ---- đồ cầm tay ---- */
GR.tesla=(c,b,r,t)=>{if(b.sfR){for(let i=0;i<3;i++){const a=i*T/3+t*4;zig(c,Math.cos(a)*r,Math.sin(a)*r,Math.cos(a+.9)*(r+26),Math.sin(a+.9)*(r+26),t+i,4,'#7fe0ff',8)}}};
GR.loi=(c,b,r,t)=>{if(b.bolt||b.sky)return;c.rotate(Math.atan2(b.vy,b.vx)+.5);c.translate(r+8,0);spear(c,74,b.lw>0)};
GR.mira=(c,b,r)=>{c.rotate(b.ang);bow(c,r,b.P.bowLen*G.reach(b),b.wit?'#5a1f4a':'#fff0f8',b.wit?'#ff5ab0':'#ffd23f')};
GR.seren=(c,b,r,t,A)=>{c.save();c.rotate(Math.atan2(b.vy,b.vx));c.fillStyle='#4a4668';c.beginPath();c.rect(r-4,-6,30,11);c.rect(r-2,2,9,14);c.fill();ink(c,4);c.restore();c.save();c.translate(-r*.78,r*.62);circ(c,0,0,17);c.fillStyle='#e8e6fa';c.fill();ink(c,4);c.lineWidth=3;const f=(b.sw5||0)/(b.ev[1]===1?b.P.stopN2:b.P.stopN);c.strokeStyle='#7a5ad8';c.beginPath();c.arc(0,0,11,-T/4,-T/4+T*Math.min(1,f));c.stroke();c.strokeStyle=INK;c.beginPath();c.moveTo(0,0);c.lineTo(0,-9);c.moveTo(0,0);c.lineTo(6,3);c.stroke();c.restore()};
GR.rinne=(c,b,r,t)=>{const h=b.haul,a=Math.atan2(h?h.ny:b.vy,h?h.nx:b.vx);c.rotate(a+(h?0:.6));if(b.wit){c.shadowColor='#7ad0ff';c.shadowBlur=20}c.translate(r-2,0);blade(c,b.wit?96:66,b.wit?13:7,b.wit?'#a8c8f0':'#dff0ff');c.fillStyle='#ffd23f';c.beginPath();c.rect(-2,-14,7,28);c.fill();ink(c,3.5)};
GR.aurelia=(c,b,r,t)=>{c.lineCap='round';for(const q of[-1,1])for(const[w,k]of[[11,INK],[6,'#ffcf5a']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(q*r*.8,r*.5);for(let i=1;i<7;i++)c.lineTo(q*(r*.8+i*6),r*.5+i*5+Math.sin(t*6+i)*6);c.stroke()}};
GR.pole=(c,b,r,t)=>{const k=b.ch||0;if(k>0){c.globalAlpha=.25+.35*k;circ(c,0,-r*.46,r*(.5+.55*k)+Math.sin(t*20)*2*k);c.fillStyle='#7fe0ff';c.fill();c.globalAlpha=1}c.lineWidth=5;c.strokeStyle='#7fe0ff';c.beginPath();c.arc(0,0,r+7,-T/4,-T/4+T*k);c.stroke();if(k>=1)for(let i=0;i<2;i++){const a=t*7+i*3.1;zig(c,0,-r*.46,Math.cos(a)*(r+16),Math.sin(a)*(r+16),t+i,3,'#bff3ff',6)}};
GR.gun=(c,b,r)=>{c.rotate(Math.atan2(b.ny,b.nx));c.fillStyle='#8a5a2a';c.beginPath();c.rect(-26,-7,34,14);c.fill();ink(c,4);c.fillStyle='#f4f0e0';c.beginPath();c.rect(2,-5.5,34,11);c.fill();ink(c,4);c.fillStyle='#ffcf5a';c.beginPath();c.rect(6,-8,6,16);c.fill();ink(c,3)};
/* ---- thanh ---- */
const soul=b=>[b.wit?Math.max(0,b.wit.t/b.wit.T):(b.ou||0)/100,b.wit?'#ff3b8a':b.ou>70?'#8a2ad0':'#b48cff',b.wit?[]:[.5]];
Object.assign(FX.bar,{mira:soul,seren:soul,rinne:soul,aurelia:soul,tesla:b=>[b.ev[1]===0?(b.sfR?1:(b.sf5||0)/b.P.selfN):b.net>0?b.net/b.P.stormDur:0,'#7fe0ff',[]],loi:b=>[b.sp?b.sp.length/(b.ev[1]===1?b.P.spearMax2:b.P.spearMax):0,'#ffe14a',b.ev[1]===1?[.25,.5,.75]:[1/3,2/3]]});
/* ---- đạn ---- */
PJ.light=(c,p,t,L)=>{L(90);c.shadowColor='#ff9cd8';c.shadowBlur=14;poly(c,[[24,0],[-4,-7],[-24,0],[-4,7]]);c.fillStyle='#fff';c.fill();c.shadowBlur=0;ink(c,3.5);c.fillStyle='#ff5a9a';circ(c,2,0,3);c.fill()};
PJ.spark=(c,p,t,L)=>{L(46);poly(c,[[13,0],[0,-4.5],[-13,0],[0,4.5]]);c.fillStyle='#ffd6f0';c.fill();ink(c,2.5)};
PJ.dark=(c,p,t,L)=>{L(p.r*6);const k=p.r/11;poly(c,[[24*k,0],[-6*k,-9*k],[0,0],[-6*k,9*k]]);c.fillStyle='#2a0a24';c.fill();c.lineWidth=3.5;c.strokeStyle='#ff5ab0';c.stroke()};
PJ.tick=(c,p,t,L)=>{L(70);c.fillStyle='#ffe9a0';c.beginPath();c.moveTo(16,0);c.quadraticCurveTo(12,-6,0,-6);c.lineTo(-12,-6);c.lineTo(-12,6);c.lineTo(0,6);c.quadraticCurveTo(12,6,16,0);c.fill();ink(c,3.5)};
PJ.musket=(c,p,t,L)=>{L(110);circ(c,0,0,p.r*1.05);c.fillStyle='#ffcf5a';c.fill();ink(c,4);circ(c,-3,-3,3);c.fillStyle='#fff';c.fill()};
PJ.spear=(c,p,t,L)=>{L(120);spear(c,80,true)};
/* ---- đòn rơi ---- */
FX.met.sky=(c,m,t)=>{const q=1-m.t/m.T;c.globalAlpha=.16+.2*q;c.fillStyle='#ffe14a';circ(c,m.x,m.y,m.r);c.fill();c.globalAlpha=1;c.lineWidth=m.t<m.lk?10:6;c.strokeStyle=m.t<m.lk?'#fff':'#ffe14a';c.stroke();c.lineWidth=5;c.beginPath();c.arc(m.x,m.y,m.r*(1-q),0,T);c.stroke();c.globalAlpha=.8;zig(c,m.x,m.y-900,m.x,m.y-60*(1-q)-20,t,4+q*8,'#ffe14a',26)};
FX.met.light=(c,m,t)=>{const q=1-m.t/m.T;c.lineWidth=4;c.strokeStyle='#ffd6f0';c.globalAlpha=.7;circ(c,m.x,m.y,m.r);c.stroke();c.globalAlpha=1;c.save();c.translate(m.x,m.y-(1-q)*620);c.rotate(Math.PI/2);poly(c,[[30,0],[-6,-9],[-46,0],[-6,9]]);c.fillStyle='#fff';c.fill();ink(c,4);c.restore()};
FX.met.graves=(c,m,t)=>{const q=1-m.t/m.T;c.globalAlpha=.3;c.fillStyle='#1a3a6a';circ(c,m.x,m.y,m.r);c.fill();c.globalAlpha=1;c.lineWidth=6;c.strokeStyle='#7ad0ff';c.stroke();for(let i=0;i<6;i++){const a=i*T/6;c.save();c.translate(m.x+Math.cos(a)*62,m.y+Math.sin(a)*62);c.rotate(-Math.PI/2);blade(c,10+34*q,7,'#cfe6ff');c.restore()}};
/* ---- dưới chân bóng ---- */
const under0=FX.under;
FX.under=(c,A,t)=>{const S=A.sim;c.lineJoin='round';
 const K=S.cage;if(K&&K.w)barrier(c,K,t);
 for(const o of S.orbs||[]){const f=Math.min(1,o.t*4,(6-o.t)*2),y=o.y+Math.sin(t*3+o.x)*4;c.globalAlpha=Math.max(0,f)*.35;circ(c,o.x,y,26+Math.sin(t*5)*3);c.fillStyle='#c8fff0';c.fill();c.globalAlpha=Math.max(0,f);c.save();c.translate(o.x,y);c.rotate(Math.sin(t*2)*.2);c.beginPath();c.moveTo(0,-20);c.quadraticCurveTo(19,0,0,16);c.quadraticCurveTo(-19,0,0,-20);c.fillStyle='#eafff8';c.fill();ink(c,4);circ(c,0,1,5);c.fillStyle='#3ad0a0';c.fill();c.restore();c.globalAlpha=1}
 for(const w of S.sws||[]){const n=6,k=Math.min(1,(w.T-w.t)*8,w.t*5);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*(w.h*2/n),x=w.x-w.ny*o,y=w.y+w.nx*o;c.save();c.translate(x,y+16);c.rotate(-Math.PI/2+(i-2.5)*.05);blade(c,(46+((i*17)%14))*k+4,7,w.x2?'#ffb0c0':'#cfe6ff');c.restore()}}
 for(const b of S.balls){if(b.dead)continue;
  if(b.beams)for(const q of b.beams)zig(c,q[0],q[1],q[2],q[3],t,7,'#7fe0ff',16);
  if(b.sp)b.sp.forEach((s,i)=>{c.save();c.translate(s.x,s.y);c.globalAlpha=.28;circ(c,0,0,24+Math.sin(t*6+i)*3);c.fillStyle='#ffe14a';c.fill();c.globalAlpha=1;c.save();c.rotate(Math.PI/2-.25+s.k*.3);spear(c,70,b.lw>0);c.restore();circ(c,20,-20,11);c.fillStyle='#ffe14a';c.fill();ink(c,3);c.fillStyle=INK;c.font='13px Bungee, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,20,-19);c.restore()});
  if(b.lw>0&&b.sp){c.globalAlpha=.55+.4*Math.sin(t*30);c.lineWidth=9;c.strokeStyle='#ffe14a';c.setLineDash([20,14]);c.beginPath();c.moveTo(b.x,b.y);for(const s of b.sp.slice().reverse())c.lineTo(s.x,s.y);c.stroke();c.setLineDash([]);c.globalAlpha=1}
  if(b.bm)for(const m of b.bm){circ(c,m.x,m.y,17);c.fillStyle='#2a2548';c.fill();ink(c,4);const hot=m.t<.7&&Math.sin(t*34)>0;circ(c,m.x,m.y,10);c.fillStyle=hot?'#ff4a4a':'#ffe9a0';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.beginPath();c.moveTo(m.x,m.y);c.lineTo(m.x+Math.cos(-t*5)*8,m.y+Math.sin(-t*5)*8);c.stroke()}
  if(b.rn){const n=b.rn;c.globalAlpha=Math.min(1,n.t*2);for(let j=-1;j<2;j++)for(const[w,k]of[[9,INK],[5,j?'#ffe08a':'#ffcf5a']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();for(let i=0;i<=14;i++){const q=i/14;c.lineTo(n.x+(n.x2-n.x)*q,n.y+(n.y2-n.y)*q+Math.sin(q*T*2+t*5+j*2)*14*Math.sin(q*Math.PI))}c.stroke()}c.globalAlpha=1}
  if(b.coc>S.t){c.globalAlpha=.5;circ(c,b.x,b.y,b.r+24);c.fillStyle='#ffcf5a';c.fill();c.globalAlpha=1}}
 under0(c,A,t)};
/* kết giới phù thủy: mỗi loại một kiểu */
const BC={mira:['#ff5ab0','#2a0a24'],seren:['#a89cff','#14102e'],rinne:['#6ab8ff','#0a1430'],aurelia:['#ffcf5a','#3a2408']};
function barrier(c,K,t){const[a,d]=BC[K.w];c.globalAlpha=.72;c.fillStyle=d;circ(c,K.x,K.y,K.r);c.fill();c.globalAlpha=1;
 c.save();circ(c,K.x,K.y,K.r);c.clip();c.translate(K.x,K.y);
 if(K.w==='seren'){const w=K.src.wit;c.strokeStyle=a;c.fillStyle=a;for(let i=0;i<12;i++){const q=i*T/12;c.save();c.rotate(q);c.fillRect(-3,-K.r+14,6,i%3?16:32);c.restore()}if(w&&w.a1!==undefined)for(const[g,L,h]of[[w.a1,.86,17],[w.a2,.64,11]]){c.save();c.rotate(g);poly(c,[[-30,0],[K.r*L*.2,-h],[K.r*L,0],[K.r*L*.2,h]]);c.fillStyle='#e8e6fa';c.fill();ink(c,5);c.restore()}circ(c,0,0,17);c.fillStyle='#ffd23f';c.fill();ink(c,5)}
 else if(K.w==='mira'){c.globalAlpha=.5;for(let i=0;i<10;i++){const q=i*T/10+Math.sin(t*.6)*.3;c.lineWidth=i%2?5:9;c.strokeStyle=i%2?'#fff':a;c.beginPath();c.moveTo(Math.cos(q)*K.r,Math.sin(q)*K.r);c.lineTo(Math.cos(q+.35)*K.r*.45,Math.sin(q+.35)*K.r*.45);c.lineTo(Math.cos(q+.1)*K.r*.2,Math.sin(q+.1)*K.r*.2);c.stroke()}c.globalAlpha=1}
 else if(K.w==='rinne'){for(let i=0;i<14;i++){const q=i*2.4,o=K.r*(.25+((i*29)%60)/90);c.save();c.globalAlpha=.4;c.translate(Math.cos(q)*o,Math.sin(q)*o);c.rotate(-Math.PI/2+Math.sin(i*5)*.3);blade(c,44,6,'#7a9ac8');c.restore()}}
 else{c.globalAlpha=.4;c.strokeStyle='#ffe9b0';c.lineWidth=4;for(const o of[.3,.55,.8]){c.beginPath();c.arc(0,0,K.r*o,0,T);c.stroke()}for(let i=0;i<8;i++){const q=i*T/8+t*.3;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(q)*K.r*.8,Math.sin(q)*K.r*.8);c.stroke()}c.globalAlpha=1}
 c.restore();for(const[w,q]of[[18,INK],[10,a],[3,'#fff']]){c.lineWidth=w;c.strokeStyle=q;circ(c,K.x,K.y,K.r+4);c.stroke()}
 if(K.w==='rinne')for(let i=0;i<22;i++){const q=i*T/22;c.save();c.translate(K.x+Math.cos(q)*(K.r+12),K.y+Math.sin(q)*(K.r+12));c.rotate(q+Math.PI);blade(c,30,6,'#cfe6ff');c.restore()}
 if(K.w==='aurelia'){const n=K.src.P.wGuns;for(let i=0;i<n;i++){const q=i*T/n;c.save();c.translate(K.x+Math.cos(q)*(K.r+10),K.y+Math.sin(q)*(K.r+10));GR.gun(c,{nx:-Math.cos(q),ny:-Math.sin(q)},18);c.restore()}}}
/* ---- phủ lên bóng ---- */
const over0=FX.over;
FX.over=(c,b,x,y,t,A)=>{over0(c,b,x,y,t,A);const now=A.sim.t,r=b.r;
 if(b.rib>now&&b.root>0){c.save();c.translate(x,y);circ(c,0,0,r+3);c.clip();for(const[w,k]of[[17,INK],[10,'#ffcf5a'],[3,'#fff3c0']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();for(const o of[-.5,.05,.6]){c.moveTo(-r*1.2,r*(o-.22));c.lineTo(r*1.2,r*(o+.22))}c.stroke()}c.restore();c.save();c.translate(x+r*.5,y+r*.2);for(const q of[-1,1]){c.beginPath();c.ellipse(q*11,0,11,7,q*.4,0,T);c.fillStyle='#ffe08a';c.fill();ink(c,3)}c.restore()}
 if(b.wit&&b.wit.ph===0){const q=1-b.wit.t/.8;c.globalAlpha=.55;circ(c,x,y,r*(1.2+q*1.2));c.fillStyle='#12041e';c.fill();c.globalAlpha=1;for(let i=0;i<9;i++){const a=i*T/9+q*5,o=r*(2.6-q*1.6);poly(c,[[x+Math.cos(a)*o,y+Math.sin(a)*o],[x+Math.cos(a+.14)*(o+22),y+Math.sin(a+.14)*(o+22)],[x+Math.cos(a-.12)*(o+16),y+Math.sin(a-.12)*(o+16)]]);c.fillStyle=i%2?'#ff5ab0':'#b48cff';c.fill();ink(c,3)}}
 if(b.dsp>now){c.globalAlpha=.35+.1*Math.sin(t*9);circ(c,x,y,r);c.fillStyle='#2a0a24';c.fill();c.globalAlpha=1;c.lineWidth=4;c.strokeStyle='#ff5ab0';c.stroke()}
 if(b.zs){c.globalAlpha=.5;circ(c,x,y,r);c.fillStyle='#8a86b0';c.fill();c.globalAlpha=1;c.lineWidth=5;c.strokeStyle='#e8e6fa';circ(c,x,y,r+12);c.stroke();for(let i=0;i<12;i++){const a=i*T/12;c.beginPath();c.moveTo(x+Math.cos(a)*(r+12),y+Math.sin(a)*(r+12));c.lineTo(x+Math.cos(a)*(r+(i%3?18:24)),y+Math.sin(a)*(r+(i%3?18:24)));c.stroke()}}
 if(b.bolt){c.save();c.translate(x,y);c.rotate(Math.atan2(b.vy,b.vx));poly(c,[[r*1.5,0],[-r*.1,-r*.95],[r*.05,-r*.2],[-r*2.1,0],[r*.05,r*.2],[-r*.1,r*.95]]);c.fillStyle='#ffe14a';c.fill();ink(c,6);c.restore()}};
/* phủ cả sân khi ngưng thời */
FX.top=(c,A,t)=>{const z=A.sim.zst;if(!z)return;c.save();c.globalAlpha=.2*Math.min(1,z.t*5);c.fillStyle='#8a86c8';c.fillRect(-60,-60,W+120,W+120);c.globalAlpha=.32;c.translate(W/2,W/2);c.strokeStyle='#e8e6fa';c.lineWidth=6;circ(c,0,0,300);c.stroke();for(let i=0;i<12;i++){c.save();c.rotate(i*T/12);c.fillStyle='#e8e6fa';c.fillRect(-4,-300,8,i%3?26:50);c.restore()}c.lineWidth=11;c.lineCap='round';const q=1-z.t/z.T;for(const[a,L]of[[q*T-T/4,250],[q*T/12-T/6,160]]){c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*L,Math.sin(a)*L);c.stroke()}c.restore()};
/* ---- sự kiện ---- */
const line=(A,x,y,X,Y,w,col,l)=>A.slashes.push({x:(x+X)/2,y:(y+Y)/2,a:Math.atan2(Y-y,X-x),s:Math.hypot(X-x,Y-y)/2+10,l:l||.26,m:l||.26,w,c:col});
const Z=(k,...a)=>G.Snd.sfx(k,...a);
EV.pop5=(A,e,b)=>{A.burst(e.x,e.y,8,[G.HEROES[b?b.h:'pole'].c1,'#fff'],240,8,.3)};
EV.arc=(A,e)=>{A.arcs=(A.arcs||[]).filter(q=>q.t>A.t);A.arcs.push({...e,t:A.t+.16});A.burst(e.x2,e.y2,10,['#7fe0ff','#fff'],420,8,.3);A.kick(6);Z('zapp')};
EV.spear=(A,e)=>{A.burst(e.x,e.y,8,['#ffe14a','#fff'],300,8,.3);A.kick(4);Z('blade')};
EV.boltgo=(A,e,b)=>{A.ring(b.x,b.y,b.r*3,'#ffe14a',16,.3);A.kick(12);A.stopF(.06);Z('thunder');G.Snd.duck()};
EV.bseg=(A,e)=>{line(A,e.x,e.y,e.x2,e.y2,e.s?20:44,e.s?'#8fd0ff':'#ffe14a',e.s?.22:.4);line(A,e.x,e.y,e.x2,e.y2,e.s?8:16,'#fff',e.s?.16:.3);if(e.s){A.kick(5);Z('blade')}else{A.burst(e.x2,e.y2,14,['#ffe14a','#fff'],520,11,.4);A.kick(12);Z('zapp')}};
EV.pure=(A,e,b)=>{A.ring(b.x,b.y,b.r*2.1,'#c8fff0',8,.35);A.burst(b.x,b.y,8,['#c8fff0','#fff'],200,8,.4);Z('heal')};
EV.witch=(A,e,b)=>{A.ring(e.x,e.y,b.r*5,'#b03aff',26,.7);A.burst(e.x,e.y,40,['#ff5ab0','#b48cff','#12041e'],620,15,.9);A.kick(20);A.stopF(.16);A.slow=Math.max(A.slow,.5);A.fx=e.x;A.fy=e.y;A.buzz(50);Z('witch');G.Snd.duck()};
EV.cage5=(A,e)=>{A.ring(e.x,e.y,e.r*1.25,'#ff5ab0',26,.45);A.kick(18);Z('big')};
EV.unwitch=(A,e,b)=>{A.ring(e.x,e.y,b.r*4,'#fff',18,.5);A.burst(e.x,e.y,30,['#fff','#c8fff0','#b48cff'],560,12,.7);A.kick(12);Z('glass')};
EV.zstop=(A,e,b)=>{A.ring(b.x,b.y,700,'#e8e6fa',34,.6);A.ring(b.x,b.y,420,'#a89cff',18,.5);A.kick(10);A.stopF(.08);Z('stop');G.Snd.duck()};
EV.zgo=(A,e,b)=>{A.ring(b.x,b.y,360,'#fff',18,.35);A.kick(9);Z('go')};
EV.tock=()=>Z('tock');
EV.rew=(A,e)=>{for(let i=0;i<5;i++){const q=i/4;A.ring(e.x+(e.x2-e.x)*q,e.y+(e.y2-e.y)*q,46,'#c8c2f0',6,.2+q*.25)}Z('rew')};
EV.swall=(A,e)=>{A.burst(e.x,e.y,10,['#cfe6ff','#fff'],320,8,.3);A.kick(5);Z('steel')};
EV.lite=(A,e)=>{A.ring(e.x,e.y,e.r*1.4,'#ffd6f0',9,.24);A.burst(e.x,e.y,8,['#fff','#ff9cd8'],340,8,.35);Z('pierce')};
EV.glass=(A,e,b)=>{A.ring(b.x,b.y,b.r*2.4,'#ff5ab0',12,.3);Z('glass')};
EV.graves=(A,e)=>{for(let i=0;i<6;i++){const a=i*T/6;A.slashes.push({x:e.x+Math.cos(a)*62,y:e.y+Math.sin(a)*62-20,a:-Math.PI/2,s:54,l:.26,m:.26,w:16,c:'#cfe6ff'})}A.kick(11);Z('slash')};
EV.gunf=(A,e)=>{A.burst(e.x,e.y,9,['#ffcf5a','#fff','#ff8a3d'],360,9,.25);A.kick(4);Z('gun')};
EV.bind=(A,e,b)=>{A.ring(b.x,b.y,b.r*1.9,'#ffcf5a',10,.28);Z('ribbon')};
EV.cannon=(A,e)=>{const X=e.x+e.fx*1500,Y=e.y+e.fy*1500;line(A,e.x,e.y,X,Y,e.w*1.3,'#ffcf5a',.45);line(A,e.x,e.y,X,Y,e.w*.6,'#fff',.35);A.ring(e.x,e.y,190,'#ffcf5a',26,.4);A.kick(26);A.stopF(.1);A.buzz(40);Z('bat');Z('big');G.Snd.duck()};
FX.arcs=(c,A,t)=>{for(const q of A.arcs||[])if(q.t>A.t)zig(c,q.x,q.y,q.x2,q.y2,t,8,'#7fe0ff',20)};
})(globalThis);
