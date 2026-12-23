/* Vẽ tướng bằng vector: dùng chung cho sân đấu, shop, gacha, thư viện */
(function(G){'use strict';
const INK='#120c2c',T=Math.PI*2;
function circ(c,x,y,r){c.beginPath();c.arc(x,y,r,0,T)}
function poly(c,p){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath()}
function fs(c,f,w){c.fillStyle=f;c.fill();if(w){c.lineWidth=w;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}}
function eyes(c,o,x,y,rx,ry,iris,white){
 for(const s of[-1,1]){const ex=s*x;
  if(o.dizzy){c.lineWidth=.07;c.strokeStyle=INK;c.lineCap='round';c.beginPath();c.moveTo(ex-.1,y-.1);c.lineTo(ex+.1,y+.1);c.moveTo(ex+.1,y-.1);c.lineTo(ex-.1,y+.1);c.stroke();continue}
  if(o.blink||o.hurt){c.lineWidth=.07;c.strokeStyle=INK;c.lineCap='round';c.beginPath();if(o.hurt){c.moveTo(ex-s*-.11,y-.09);c.lineTo(ex-s*.07,y);c.lineTo(ex-s*-.11,y+.09)}else{c.moveTo(ex-.11,y);c.lineTo(ex+.11,y)}c.stroke();continue}
  c.beginPath();c.ellipse(ex,y,rx,ry,0,0,T);fs(c,white||'#fff',.045);
  c.save();c.beginPath();c.ellipse(ex,y,rx,ry,0,0,T);c.clip();circ(c,ex+(o.lx||0)*rx*.45,y+(o.ly||0)*ry*.4,rx*.72);c.fillStyle=iris;c.fill();circ(c,ex+(o.lx||0)*rx*.45,y+(o.ly||0)*ry*.4,rx*.36);c.fillStyle=INK;c.fill();c.restore();
  circ(c,ex-rx*.25,y-ry*.4,rx*.24);c.fillStyle='#fff';c.fill()}
}
function brow(c,x,y,w,t,col){c.lineCap='round';c.lineWidth=.075;c.strokeStyle=col||INK;for(const s of[-1,1]){c.beginPath();c.moveTo(s*(x-w),y+t);c.lineTo(s*(x+w),y-t);c.stroke()}}
const D={
 classic(c,o){
  c.lineWidth=.2;c.strokeStyle='#e8433f';c.beginPath();c.arc(0,-.02,.93,Math.PI*1.13,Math.PI*1.87);c.stroke();
  c.save();circ(c,0,0,.95);c.clip();c.beginPath();c.ellipse(0,-.5,1.05,.17,0,0,T);fs(c,'#e8433f',.05);c.restore();
  poly(c,[[.85,-.5],[1.35,-.72],[1.2,-.45],[1.38,-.2]]);fs(c,'#e8433f',.055);
  eyes(c,o,.32,-.02,.17,.24,'#7a3b10');brow(c,.33,-.33,.15,.07);
  c.lineWidth=.07;c.strokeStyle=INK;c.beginPath();c.arc(0,.3,.24,.15*Math.PI,.85*Math.PI);c.stroke()},
 elara(c,o){
  c.beginPath();c.ellipse(0,.14,.66,.62,0,0,T);fs(c,'#ffdcb8',.05);
  poly(c,[[-.72,.12],[-.62,-.5],[0,-.72],[.62,-.5],[.72,.12],[.44,-.14],[.2,-.28],[-.02,-.06],[-.18,-.3],[-.46,-.12]]);fs(c,'#ffe07a',.05);
  eyes(c,o,.27,.16,.13,.19,'#1f9d63');brow(c,.28,-.08,.11,.02,'#b98518');
  c.lineWidth=.055;c.strokeStyle=INK;c.beginPath();c.arc(0,.42,.13,.15*Math.PI,.85*Math.PI);c.stroke();
  c.beginPath();c.moveTo(.42,-.62);c.quadraticCurveTo(.62,-1.02,1.02,-.96);c.quadraticCurveTo(.9,-.6,.42,-.62);fs(c,'#c8ff8f',.05)},
 valerius(c,o){
  c.beginPath();c.moveTo(-.78,-.2);c.quadraticCurveTo(-.72,-.84,0,-.88);c.quadraticCurveTo(.72,-.84,.78,-.2);c.lineTo(.6,.62);c.lineTo(0,.86);c.lineTo(-.6,.62);c.closePath();fs(c,'#dfe8ff',.055);
  poly(c,[[-.62,-.12],[-.1,.02],[-.1,.7],[.1,.7],[.1,.02],[.62,-.12],[.56,.22],[.17,.3],[.17,.7],[-.17,.7],[-.17,.3],[-.56,.22]]);c.fillStyle=INK;c.fill();
  if(!o.blink){c.fillStyle=o.hurt?'#ff6b6b':o.dizzy?'#8a8aa8':'#6fe3ff';for(const s of[-1,1]){poly(c,[[s*.16,.1],[s*.48,0],[s*.45,.16],[s*.2,.22]]);c.fill()}}
  poly(c,[[-.09,-.86],[.09,-.86],[.07,0],[-.07,0]]);fs(c,'#ffd23f',.045)},
 koda(c,o){
  c.beginPath();c.ellipse(0,.36,.42,.3,0,0,T);c.fillStyle='#ead2ff';c.fill();
  c.fillStyle=INK;for(const s of[-1,1]){for(const y of[.12,.3]){poly(c,[[s*.95,y],[s*.6,y+.06],[s*.93,y+.12]]);c.fill()}}
  poly(c,[[-.1,-.95],[0,-.55],[.1,-.95]]);c.fill();
  eyes(c,o,.35,-.05,.19,.18,'#ffd23f','#fff6c4');brow(c,.34,-.27,.2,.1);
  poly(c,[[-.1,.2],[.1,.2],[0,.31]]);c.fillStyle=INK;c.fill();
  c.lineWidth=.055;c.strokeStyle=INK;c.beginPath();c.moveTo(-.28,.42);c.quadraticCurveTo(0,.58,.28,.42);c.stroke();
  for(const s of[-1,1]){poly(c,[[s*.22,.46],[s*.1,.5],[s*.15,.68]]);fs(c,'#fff',.035)}},
 ignatius(c,o){
  c.beginPath();c.ellipse(0,.16,.66,.6,0,0,T);fs(c,'#8a4632',.05);
  poly(c,[[-.68,.02],[-.55,-.4],[-.25,-.2],[-.1,-.55],[.12,-.2],[.38,-.5],[.68,.02],[.4,-.06],[0,0],[-.4,-.06]]);fs(c,'#ffb02e',.05);
  eyes(c,o,.27,.16,.14,.15,'#ff7a1a','#fff0b8');brow(c,.27,-.01,.14,.06);
  c.beginPath();c.moveTo(-.22,.42);c.quadraticCurveTo(.02,.62,.26,.38);c.closePath();fs(c,'#fff',.045)},
 florian(c,o){
  c.beginPath();c.ellipse(0,.16,.65,.6,0,0,T);fs(c,'#ffe3d0',.05);
  c.beginPath();c.moveTo(-.74,.24);c.quadraticCurveTo(-.86,-.6,-.05,-.76);c.quadraticCurveTo(.8,-.72,.74,.2);c.quadraticCurveTo(.56,-.18,.3,-.3);c.quadraticCurveTo(-.1,.06,-.5,-.02);c.quadraticCurveTo(-.66,.06,-.74,.24);fs(c,'#8d5bd6',.05);
  eyes(c,o,.27,.17,.12,.17,'#d6286f');brow(c,.28,-.06,.11,.045,'#5b2f9c');
  c.lineWidth=.055;c.strokeStyle=INK;c.beginPath();c.moveTo(-.1,.45);c.quadraticCurveTo(.1,.55,.2,.4);c.stroke();
  G.flower(c,-.56,-.5,.25,'#ff3b6b','#ffd23f')}
};
function back(c,h,t){ // phần nhô ra ngoài bóng
 if(h==='elara')for(const s of[-1,1]){poly(c,[[s*.75,-.2],[s*1.42,-.48],[s*.85,.3]]);fs(c,'#ffdcb8',.055)}
 if(h==='koda')for(const s of[-1,1]){poly(c,[[s*.3,-.85],[s*.88,-1.32],[s*.95,-.35]]);fs(c,'#5b2a91',.055);poly(c,[[s*.5,-.85],[s*.8,-1.1],[s*.84,-.6]]);c.fillStyle='#ff9ecb';c.fill()}
 if(h==='valerius'){c.beginPath();c.moveTo(-.12,-.85);c.quadraticCurveTo(0,-1.55,.75,-1.3);c.quadraticCurveTo(.5,-1.12,.92,-.86);c.quadraticCurveTo(.4,-.95,.12,-.85);c.closePath();fs(c,'#ff5d5d',.055)}
 if(h==='ignatius')for(const[l,f]of[[1,'#ff5a1f'],[.72,'#ffc93c']]){c.beginPath();c.moveTo(-.85,-.3);for(let i=0;i<5;i++){const x=-.66+i*.33,k=(1.12+.3*Math.sin(t*9+i*1.9))*l+(i===2?.22:0);c.quadraticCurveTo(x-.12,-k*.9,x,-k-.08);c.quadraticCurveTo(x+.04,-k*.9,x+.175,-.96)}c.lineTo(.85,-.3);c.closePath();fs(c,f,l===1?.055:0)}
}
G.flower=function(c,x,y,r,col,mid){c.save();c.translate(x,y);for(let i=0;i<5;i++){c.rotate(T/5);c.beginPath();c.ellipse(0,-r*.62,r*.42,r*.52,0,0,T);c.fillStyle=col;c.fill();c.lineWidth=r*.12;c.strokeStyle=INK;c.stroke()}circ(c,0,0,r*.36);c.fillStyle=mid;c.fill();c.stroke();c.restore()};
/* o: t, lx, ly (hướng nhìn), blink, hurt, dizzy, flash(0..1) */
G.drawHero=function(c,h,x,y,r,o){o=o||{};const H=G.HEROES[h];c.save();c.translate(x,y);c.scale(r,r);
 back(c,h,o.t||0);
 const g=c.createRadialGradient(-.35,-.45,.1,0,0,1.05);g.addColorStop(0,'#fff');g.addColorStop(.28,H.c1);g.addColorStop(1,H.c2);circ(c,0,0,.97);fs(c,g,.075);
 D[h](c,o);
 c.beginPath();c.ellipse(-.42,-.62,.24,.11,-.6,0,T);c.fillStyle='rgba(255,255,255,.55)';c.fill();
 if(o.flash>0){c.globalAlpha=Math.min(1,o.flash);circ(c,0,0,1);c.fillStyle='#fff';c.fill()}
 c.restore()};
/* Ảnh tĩnh cho giao diện */
G.heroCanvas=function(h,size){const k=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);k.width=k.height=size*d;k.style.width=k.style.height=size+'px';k.className='hero-c';const c=k.getContext('2d');c.scale(d,d);G.drawHero(c,h,size/2,size*.56,size*.335,{t:.3,ly:.1});k.setAttribute('role','img');k.setAttribute('aria-label',G.HEROES[h].name);return k};
G.INK=INK;
})(globalThis);
