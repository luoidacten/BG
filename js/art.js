/* Vẽ tướng bằng vector: dùng chung cho sân đấu, shop, gacha, thư viện */
(function(G){'use strict';
const INK=G.INK='#120c2c',T=Math.PI*2;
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
  G.flower(c,-.56,-.5,.25,'#ff3b6b','#ffd23f')},
 roxie(c,o){
  c.beginPath();c.ellipse(0,.18,.64,.58,0,0,T);fs(c,'#ffd9b0',.05);
  c.beginPath();c.moveTo(-.74,.3);c.quadraticCurveTo(-.95,-.5,-.1,-.8);c.quadraticCurveTo(.85,-.75,.76,.28);c.quadraticCurveTo(.6,-.05,.42,-.18);c.lineTo(.12,.02);c.lineTo(-.08,-.18);c.lineTo(-.4,.04);c.quadraticCurveTo(-.62,.02,-.74,.3);fs(c,'#e8622c',.05);
  c.lineWidth=.13;c.strokeStyle='#4a2a14';c.beginPath();c.arc(0,.1,.88,Math.PI*1.17,Math.PI*1.83);c.stroke();
  for(const q of[-1,1]){circ(c,q*.27,-.56,.22);fs(c,'#ffd23f',.055);circ(c,q*.27,-.56,.13);fs(c,'#7fe6ff',.035);circ(c,q*.27-.04,-.61,.04);c.fillStyle='#fff';c.fill()}
  eyes(c,o,.27,.2,.13,.18,'#c4581a');brow(c,.28,-.03,.1,-.03,'#8a3210');
  c.lineWidth=.055;c.strokeStyle=INK;c.beginPath();c.arc(.02,.42,.17,.05*Math.PI,.85*Math.PI);c.stroke();c.fillStyle='rgba(60,30,10,.5)';circ(c,-.45,.38,.06);c.fill();circ(c,.4,.44,.045);c.fill()},
 alice(c,o){
  c.beginPath();c.ellipse(0,.18,.62,.58,0,0,T);fs(c,'#ffe6da',.05);
  c.beginPath();c.moveTo(-.72,.42);c.quadraticCurveTo(-.95,-.4,-.3,-.68);c.lineTo(.4,-.68);c.quadraticCurveTo(.95,-.35,.72,.42);c.quadraticCurveTo(.62,.0,.5,-.2);c.quadraticCurveTo(.1,-.02,-.25,-.24);c.quadraticCurveTo(-.55,.0,-.72,.42);fs(c,'#f3d6ff',.05);
  eyes(c,o,.26,.18,.14,.19,'#a02be0');brow(c,.27,-.07,.11,.03,'#7a2fb0');
  poly(c,[[-.27,.36],[-.21,.46],[-.27,.58],[-.33,.46]]);c.fillStyle='#ff4fa3';c.fill();
  c.lineWidth=.06;c.strokeStyle=INK;c.beginPath();c.moveTo(-.12,.46);c.quadraticCurveTo(.12,.6,.28,.38);c.stroke()},
 lyra(c,o){
  c.beginPath();c.ellipse(0,.18,.63,.58,0,0,T);fs(c,'#ffe3cf',.05);
  c.beginPath();c.moveTo(-.7,.5);c.quadraticCurveTo(-1,.1,-.8,-.3);c.quadraticCurveTo(-.5,-.88,.1,-.8);c.quadraticCurveTo(.98,-.7,.8,.1);c.quadraticCurveTo(.8,.4,.66,.52);c.quadraticCurveTo(.68,.1,.46,-.14);c.quadraticCurveTo(.2,-.34,-.1,-.08);c.quadraticCurveTo(-.4,.12,-.58,.02);c.quadraticCurveTo(-.7,.2,-.7,.5);fs(c,'#2f8fd6',.05);
  c.lineWidth=.05;c.strokeStyle='#9be4ff';c.beginPath();c.moveTo(-.55,-.3);c.quadraticCurveTo(-.2,-.68,.25,-.55);c.moveTo(.45,-.42);c.quadraticCurveTo(.68,-.2,.64,.12);c.stroke();
  c.beginPath();c.moveTo(0,-.78);c.quadraticCurveTo(.2,-.5,0,-.4);c.quadraticCurveTo(-.2,-.5,0,-.78);fs(c,'#bff3ff',.045);
  eyes(c,o,.27,.19,.13,.19,'#1273b8');brow(c,.28,-.04,.1,-.04,'#1b5f96');
  c.lineWidth=.055;c.strokeStyle=INK;c.beginPath();c.arc(0,.42,.12,.15*Math.PI,.85*Math.PI);c.stroke()},
 borg(c,o){
  c.beginPath();c.ellipse(0,.1,.7,.66,0,0,T);fs(c,'#d98b62',.05);
  c.beginPath();c.moveTo(-.72,.12);c.quadraticCurveTo(-.7,.86,0,.88);c.quadraticCurveTo(.7,.86,.72,.12);c.quadraticCurveTo(.5,.34,.26,.3);c.lineTo(-.26,.3);c.quadraticCurveTo(-.5,.34,-.72,.12);fs(c,'#7a2410',.05);
  c.beginPath();c.moveTo(-.16,-.94);c.quadraticCurveTo(0,-.5,.16,-.94);c.lineTo(.2,-.34);c.lineTo(-.2,-.34);c.closePath();fs(c,'#7a2410',.05);
  eyes(c,o,.3,.02,.14,.13,'#ff4a1a');brow(c,.31,-.17,.19,.1,'#4a1408');
  c.lineWidth=.05;c.strokeStyle='#fff';c.beginPath();c.moveTo(.42,-.34);c.lineTo(.3,.2);c.stroke();
  c.beginPath();c.moveTo(-.26,.5);c.quadraticCurveTo(0,.4,.26,.5);c.lineTo(.2,.62);c.lineTo(-.2,.62);c.closePath();fs(c,'#fff',.045);c.lineWidth=.03;c.beginPath();c.moveTo(-.08,.47);c.lineTo(-.08,.62);c.moveTo(.08,.47);c.lineTo(.08,.62);c.stroke()},
 aria(c,o){ // tinh linh: da ánh sáng, tóc sương, ngọc trên trán
  c.beginPath();c.ellipse(0,.18,.63,.58,0,0,T);fs(c,'#f2feff',.045);
  c.beginPath();c.moveTo(-.76,.42);c.quadraticCurveTo(-.95,-.6,-.1,-.82);c.quadraticCurveTo(.92,-.72,.76,.42);c.quadraticCurveTo(.7,.02,.5,-.12);c.quadraticCurveTo(.3,-.02,.14,-.34);c.quadraticCurveTo(-.06,.02,-.4,-.1);c.quadraticCurveTo(-.66,.04,-.76,.42);fs(c,'#ff9ee0',.05);
  c.lineWidth=.05;c.strokeStyle='#ffe0f6';c.lineCap='round';c.beginPath();c.moveTo(-.55,-.2);c.quadraticCurveTo(-.45,-.6,-.12,-.68);c.moveTo(.32,-.6);c.quadraticCurveTo(.58,-.46,.62,-.14);c.stroke();
  poly(c,[[.02,-.6],[.14,-.44],[.02,-.27],[-.1,-.44]]);fs(c,'#ffd23f',.045);
  eyes(c,o,.27,.19,.15,.21,'#3fb8ff');
  c.fillStyle='rgba(255,120,190,.5)';for(const q of[-1,1]){c.beginPath();c.ellipse(q*.44,.4,.1,.06,0,0,T);c.fill()}
  c.beginPath();c.ellipse(.01,.5,.09,o.hurt?.05:.08,0,0,T);fs(c,'#d2457e',.04)},
 zero(c,o){
  c.beginPath();c.ellipse(0,.18,.63,.6,0,0,T);fs(c,'#f3d3bb',.05);
  poly(c,[[-.76,.14],[-.72,-.46],[-.3,-.84],[.42,-.82],[.76,-.36],[.76,.14],[.52,-.16],[.3,-.3],[.12,-.08],[-.12,-.32],[-.36,-.1],[-.56,-.18]]);fs(c,'#25344d',.05);
  c.beginPath();c.moveTo(-.7,-.02);c.lineTo(.7,-.02);c.quadraticCurveTo(.68,.36,.34,.36);c.lineTo(.08,.26);c.lineTo(-.08,.26);c.lineTo(-.34,.36);c.quadraticCurveTo(-.68,.36,-.7,-.02);fs(c,o.hurt?'#ff6b6b':'#38e0ff',.055);
  if(!o.dizzy){c.fillStyle='#fff';const x=(o.lx||0)*.12;if(!o.blink)for(const q of[-1,1]){poly(c,[[q*.3-.1+x,.06],[q*.3+.1+x,.06],[q*.3+.06+x,.2],[q*.3-.06+x,.2]]);c.fill()}else for(const q of[-1,1])c.fillRect(q*.3-.1,.13,.2,.04)}
  c.lineWidth=.055;c.strokeStyle=INK;c.beginPath();c.moveTo(-.1,.56);c.lineTo(.16,.52);c.stroke();
  c.lineWidth=.06;c.beginPath();c.moveTo(-.84,.1);c.quadraticCurveTo(-.7,.72,-.3,.66);c.stroke();circ(c,-.3,.66,.07);fs(c,'#ff5d5d',.03)},
 wukong(c,o){
  c.beginPath();c.moveTo(0,-.42);c.quadraticCurveTo(.3,-.62,.56,-.3);c.quadraticCurveTo(.74,.02,.5,.26);c.quadraticCurveTo(.56,.78,0,.8);c.quadraticCurveTo(-.56,.78,-.5,.26);c.quadraticCurveTo(-.74,.02,-.56,-.3);c.quadraticCurveTo(-.3,-.62,0,-.42);c.closePath();fs(c,'#ffe0b8',.05);
  c.lineWidth=.17;c.strokeStyle=INK;c.beginPath();c.arc(0,.12,.86,Math.PI*1.2,Math.PI*1.8);c.stroke();c.lineWidth=.1;c.strokeStyle='#ffd23f';c.stroke();
  circ(c,0,-.74,.13);fs(c,'#ff4a3d',.05);
  eyes(c,o,.27,-.02,.15,.17,'#e0541a','#fff3c4');brow(c,.29,-.25,.16,.08,'#7a2c08');
  c.fillStyle=INK;for(const q of[-1,1]){circ(c,q*.07,.27,.035);c.fill()}
  c.beginPath();c.moveTo(-.28,.42);c.quadraticCurveTo(0,.52,.3,.36);c.quadraticCurveTo(.14,.68,-.1,.62);c.closePath();fs(c,'#fff',.045)},
 boran(c,o){
  c.beginPath();c.ellipse(0,.06,.66,.56,0,0,T);fs(c,'#f0c8a8',.05);
  c.beginPath();c.moveTo(-.74,.1);c.quadraticCurveTo(-.76,.8,-.3,.84);c.lineTo(-.14,1.02);c.lineTo(0,.84);c.lineTo(.16,1.02);c.lineTo(.3,.84);c.quadraticCurveTo(.76,.8,.74,.1);c.quadraticCurveTo(.5,.36,.2,.28);c.lineTo(-.2,.28);c.quadraticCurveTo(-.5,.36,-.74,.1);fs(c,'#eaf8ff',.05);
  c.beginPath();c.moveTo(-.86,-.16);c.quadraticCurveTo(-.7,-.92,0,-.94);c.quadraticCurveTo(.7,-.92,.86,-.16);c.quadraticCurveTo(0,-.46,-.86,-.16);fs(c,'#6d7f96',.055);
  poly(c,[[-.1,-.92],[.1,-.92],[.12,-.06],[0,.1],[-.12,-.06]]);fs(c,'#a9bccf',.045);
  eyes(c,o,.3,.02,.13,.13,'#1aa0e8');brow(c,.31,-.14,.17,.09,'#cfe9f7');
  c.lineWidth=.06;c.strokeStyle=INK;c.beginPath();c.moveTo(-.18,.5);c.quadraticCurveTo(0,.42,.18,.5);c.stroke()},
 ariston(c,o){
  c.beginPath();c.ellipse(0,.18,.61,.58,0,0,T);fs(c,'#ffe2c8',.05);
  c.beginPath();c.moveTo(-.66,.66);c.quadraticCurveTo(-1,.1,-.78,-.36);c.quadraticCurveTo(-.5,-.88,0,-.86);c.quadraticCurveTo(.5,-.88,.78,-.36);c.quadraticCurveTo(1,.1,.66,.66);c.quadraticCurveTo(.6,.26,.5,-.02);c.quadraticCurveTo(.2,-.08,.02,-.34);c.quadraticCurveTo(-.2,-.06,-.5,-.02);c.quadraticCurveTo(-.6,.26,-.66,.66);fs(c,'#ffe07a',.05);
  c.lineWidth=.04;c.strokeStyle='#d9a531';c.beginPath();for(const q of[-1,1]){c.moveTo(q*.72,-.1);c.quadraticCurveTo(q*.78,.2,q*.68,.44)}c.stroke();
  poly(c,[[-.46,-.42],[-.5,-.68],[-.24,-.56],[0,-.86],[.24,-.56],[.5,-.68],[.46,-.42],[0,-.34]]);fs(c,'#ffc02e',.055);circ(c,0,-.55,.085);fs(c,'#4ab8ff',.04);
  eyes(c,o,.26,.2,.14,.19,'#2f8fd6');
  if(!o.blink&&!o.hurt&&!o.dizzy){c.lineWidth=.055;c.lineCap='round';c.strokeStyle=INK;c.beginPath();for(const q of[-1,1]){c.moveTo(q*.36,.08);c.lineTo(q*.47,.0);c.moveTo(q*.4,.15);c.lineTo(q*.5,.11)}c.stroke()}
  brow(c,.27,-.05,.1,.02,'#b98518');
  c.fillStyle='rgba(255,110,120,.4)';for(const q of[-1,1]){c.beginPath();c.ellipse(q*.42,.38,.09,.055,0,0,T);c.fill()}
  c.lineWidth=.055;c.strokeStyle=INK;c.beginPath();c.moveTo(-.1,.5);c.quadraticCurveTo(0,.56,.11,.48);c.stroke()},
 okta(c,o){ // hộ vệ: thân là đầu nốt nhạc, mũ sắt vàng, khuông nhạc trước ngực
  c.save();circ(c,0,0,.93);c.clip();c.lineWidth=.045;c.strokeStyle='rgba(255,226,140,.75)';for(let i=0;i<4;i++){c.beginPath();c.moveTo(-1,.46+i*.13);c.quadraticCurveTo(0,.6+i*.13,1,.4+i*.13);c.stroke()}c.restore();
  c.beginPath();c.moveTo(-.86,.2);c.quadraticCurveTo(-.9,-.72,0,-.86);c.quadraticCurveTo(.9,-.72,.86,.2);c.lineTo(.5,.34);c.lineTo(.16,.16);c.lineTo(0,.42);c.lineTo(-.16,.16);c.lineTo(-.5,.34);c.closePath();fs(c,'#ffd257',.06);
  c.beginPath();c.moveTo(-.7,-.16);c.lineTo(.7,-.16);c.lineTo(.56,.16);c.lineTo(.12,.02);c.lineTo(-.12,.02);c.lineTo(-.56,.16);c.closePath();c.fillStyle=INK;c.fill();
  if(!o.blink)for(const q of[-1,1]){const l=(o.lx||0)*.06;poly(c,[[q*.2+l,-.09],[q*.54+l,-.11],[q*.47+l,.08],[q*.24+l,.01]]);c.fillStyle=o.hurt?'#ff6b6b':o.dizzy?'#9a9ac0':'#7ff4ff';c.fill()}
  poly(c,[[0,-.8],[.13,-.52],[0,-.26],[-.13,-.52]]);fs(c,'#ff7ad0',.045)},
 turret(c){circ(c,0,0,.6);fs(c,'#5d6b86',.08);for(let i=0;i<4;i++){const a=i*T/4+T/8;circ(c,Math.cos(a)*.78,Math.sin(a)*.78,.1);fs(c,'#ffd23f',.05)}}
};
D.decoy=D.alice;D.monkey=D.wukong;
const BK={};G.DRAW={circ,poly,fs,eyes,brow};G.FACE=D;G.BACK=BK;
function back(c,h,t){ // phần nhô ra ngoài bóng
 if(BK[h]){BK[h](c,t);return}
 if(h==='roxie')for(const q of[-1,1]){c.beginPath();c.moveTo(q*.7,-.4);c.quadraticCurveTo(q*1.5,-.75,q*1.32,.12);c.quadraticCurveTo(q*1.1,-.1,q*.85,.1);c.closePath();fs(c,'#e8622c',.055)}
 if(h==='alice'||h==='decoy'){c.save();c.translate(.12,-.86);c.rotate(.16);c.beginPath();c.moveTo(-.42,0);c.lineTo(-.5,-.66);c.quadraticCurveTo(0,-.8,.5,-.66);c.lineTo(.42,0);c.closePath();fs(c,'#3a1560',.055);c.fillStyle='#ff4fa3';c.fillRect(-.44,-.2,.88,.17);c.beginPath();c.ellipse(0,.02,.78,.15,0,0,T);fs(c,'#3a1560',.055);c.restore()}
 if(h==='lyra')for(const q of[-1,1]){c.beginPath();c.moveTo(q*.75,-.35);c.quadraticCurveTo(q*1.4,-.2,q*1.15,.35);c.quadraticCurveTo(q*1.45,.55,q*1.05,.85);c.quadraticCurveTo(q*1,.4,q*.7,.3);c.closePath();fs(c,'#2f8fd6',.055)}
 if(h==='borg')for(const q of[-1,1]){c.beginPath();c.moveTo(q*.55,-.72);c.quadraticCurveTo(q*1.15,-.7,q*1.12,-1.28);c.quadraticCurveTo(q*1.5,-.7,q*.9,-.35);c.closePath();fs(c,'#fff1d6',.055)}
 if(h==='aria')for(const q of[-1,1]){const k=Math.sin(t*9+(q>0?.3:0))*.12;const al=c.globalAlpha;c.globalAlpha=al*.92;for(const[w,y,v]of[[1.95,-.95,'#d9fbff'],[1.6,.5,'#ffd0f2']]){c.beginPath();c.moveTo(q*.55,-.05);c.quadraticCurveTo(q*w*.75,y*1.35+k,q*w,y+k);c.quadraticCurveTo(q*w*.95,y*.25+k,q*.55,.2);c.closePath();fs(c,v,.05)}c.globalAlpha=al;poly(c,[[q*.72,-.12],[q*1.38,-.42],[q*.8,.3]]);fs(c,'#f2feff',.05)}
 if(h==='okta'){const k=Math.sin(t*4)*.05;c.beginPath();c.moveTo(.78,-1.98);c.quadraticCurveTo(1,-1.5,1.55,-1.32+k);c.quadraticCurveTo(1.95,-1.05,1.62,-.42+k);c.quadraticCurveTo(1.66,-.92,.92,-1.12);c.closePath();fs(c,'#ffd257',.07);c.beginPath();c.moveTo(.7,-.2);c.lineTo(.7,-2);c.lineTo(.95,-2);c.lineTo(.95,-.2);c.closePath();fs(c,'#ffd257',.07)}
 if(h==='zero'){poly(c,[[.5,-.7],[1.05,-1.15],[.82,-.5]]);fs(c,'#25344d',.055)}
 if(h==='wukong'||h==='monkey')for(const q of[-1,1]){circ(c,q*.95,-.08,.27);fs(c,'#c8641e',.055);circ(c,q*.95,-.08,.14);c.fillStyle='#ffe0b8';c.fill();if(h==='wukong'){const k=Math.sin(t*4+q)*.08;c.beginPath();c.moveTo(q*.12,-.8);c.quadraticCurveTo(q*.35,-1.6,q*1.15,-1.38+k);c.quadraticCurveTo(q*.5,-1.42,q*.3,-.78);c.closePath();fs(c,'#ff4a3d',.05)}}
 if(h==='boran')for(const q of[-1,1]){c.beginPath();c.moveTo(q*.6,-.6);c.quadraticCurveTo(q*1.2,-.45,q*1.38,-1.1);c.quadraticCurveTo(q*1.55,-.3,q*.85,-.12);c.closePath();fs(c,'#eaf8ff',.055)}
 if(h==='ariston'){for(const q of[-1,1]){const k=Math.sin(t*4+q)*.05;c.beginPath();c.moveTo(q*.6,-.55);c.quadraticCurveTo(q*1.35,-.3,q*1.12,.3+k);c.quadraticCurveTo(q*1.4,.6,q*1,.98+k);c.quadraticCurveTo(q*.98,.5,q*.6,.4);c.closePath();fs(c,'#ffe07a',.055)}c.lineWidth=.17;c.strokeStyle=INK;c.beginPath();c.ellipse(0,-1.16,.52,.15,0,0,T);c.stroke();c.lineWidth=.09;c.strokeStyle='#ffe45c';c.stroke()}
 if(h==='elara')for(const s of[-1,1]){poly(c,[[s*.75,-.2],[s*1.42,-.48],[s*.85,.3]]);fs(c,'#ffdcb8',.055)}
 if(h==='koda')for(const s of[-1,1]){poly(c,[[s*.3,-.85],[s*.88,-1.32],[s*.95,-.35]]);fs(c,'#5b2a91',.055);poly(c,[[s*.5,-.85],[s*.8,-1.1],[s*.84,-.6]]);c.fillStyle='#ff9ecb';c.fill()}
 if(h==='valerius'){c.beginPath();c.moveTo(-.12,-.85);c.quadraticCurveTo(0,-1.55,.75,-1.3);c.quadraticCurveTo(.5,-1.12,.92,-.86);c.quadraticCurveTo(.4,-.95,.12,-.85);c.closePath();fs(c,'#ff5d5d',.055)}
 if(h==='ignatius')for(const[l,f]of[[1,'#ff5a1f'],[.72,'#ffc93c']]){c.beginPath();c.moveTo(-.85,-.3);for(let i=0;i<5;i++){const x=-.66+i*.33,k=(1.12+.3*Math.sin(t*9+i*1.9))*l+(i===2?.22:0);c.quadraticCurveTo(x-.12,-k*.9,x,-k-.08);c.quadraticCurveTo(x+.04,-k*.9,x+.175,-.96)}c.lineTo(.85,-.3);c.closePath();fs(c,f,l===1?.055:0)}
}
G.flower=function(c,x,y,r,col,mid){c.save();c.translate(x,y);for(let i=0;i<5;i++){c.rotate(T/5);c.beginPath();c.ellipse(0,-r*.62,r*.42,r*.52,0,0,T);c.fillStyle=col;c.fill();c.lineWidth=r*.12;c.strokeStyle=INK;c.stroke()}circ(c,0,0,r*.36);c.fillStyle=mid;c.fill();c.stroke();c.restore()};
/* o: t, lx, ly (hướng nhìn), blink, hurt, dizzy, flash(0..1) */
const bad={};
G.drawHero=function(c,h,x,y,r,o){o=o||{};const H=G.HEROES[h];c.save();c.translate(x,y);c.scale(r,r);
 c.save();try{back(c,h,o.t||0)}catch(e){}c.restore();
 const g=c.createRadialGradient(-.35,-.45,.1,0,0,1.05);g.addColorStop(0,'#fff');g.addColorStop(.28,H.c1);g.addColorStop(1,H.c2);circ(c,0,0,.97);fs(c,g,.075);
 c.save();try{D[h](c,o)}catch(e){if(!bad[h]){bad[h]=1;console.error('Vẽ hỏng: '+h,e)}}c.restore();
 c.beginPath();c.ellipse(-.42,-.62,.24,.11,-.6,0,T);c.fillStyle='rgba(255,255,255,.55)';c.fill();
 if(o.flash>0){c.globalAlpha=Math.min(1,o.flash);circ(c,0,0,1);c.fillStyle='#fff';c.fill()}
 c.restore()};
/* Ảnh tĩnh cho giao diện */
G.heroCanvas=function(h,size){const k=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);k.width=k.height=size*d;k.style.width=k.style.height=size+'px';k.className='hero-c';const c=k.getContext('2d');c.scale(d,d);G.drawHero(c,h,size/2,size*.56,size*.335,{t:.3,ly:.1});k.setAttribute('role','img');k.setAttribute('aria-label',G.HEROES[h].name);return k};
})(globalThis);
