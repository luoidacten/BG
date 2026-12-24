/* Mặt tướng đợt 5 và 4 dạng phù thủy (cùng khuôn với art.js) */
(function(G){'use strict';
const{circ,poly,fs,eyes,brow}=G.DRAW,D=G.FACE,B=G.BACK,INK=G.INK,T=Math.PI*2;
const mouth=(c,x0,y0,x1,y1,x2,y2,col)=>{c.lineWidth=.055;c.lineCap='round';c.strokeStyle=col||INK;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke()};
const blush=c=>{c.fillStyle='rgba(255,110,120,.38)';for(const q of[-1,1]){c.beginPath();c.ellipse(q*.43,.39,.09,.055,0,0,T);c.fill()}};
const blob=(c,x,y,L)=>{c.beginPath();c.moveTo(x,y);for(const[a,b,p,q]of L)c.quadraticCurveTo(a,b,p,q);c.closePath()};
const skin=(c,col)=>{c.beginPath();c.ellipse(0,.16,.62,.6,0,0,T);fs(c,col,.05)};
const bolt=(c,x,y,s,col)=>{poly(c,[[x+.1*s,y-.5*s],[x-.26*s,y+.08*s],[x-.02*s,y+.08*s],[x-.12*s,y+.52*s],[x+.27*s,y-.1*s],[x+.03*s,y-.1*s]]);fs(c,col,.045)};
/* viên ngọc hình giọt, k: độ vẩn đục */
const gem=(c,x,y,s,col)=>{c.beginPath();c.moveTo(x,y-s*1.3);c.quadraticCurveTo(x+s*1.2,y,x,y+s);c.quadraticCurveTo(x-s*1.2,y,x,y-s*1.3);c.closePath();fs(c,col,.045);circ(c,x-s*.2,y,s*.2);c.fillStyle='#fff';c.fill()};
Object.assign(D,{
tesla(c,o){skin(c,'#ffe0c4');
 poly(c,[[-.76,.3],[-.98,-.06],[-.7,-.3],[-.88,-.66],[-.44,-.66],[-.3,-1],[.02,-.74],[.34,-1],[.46,-.64],[.88,-.62],[.7,-.28],[.98,-.02],[.76,.3],[.54,-.12],[.2,-.22],[0,-.08],[-.2,-.22],[-.54,-.12]]);fs(c,'#e9f6ff',.05);
 eyes(c,o,.27,.17,.14,.15,'#1f8fe0');
 c.lineWidth=.07;c.strokeStyle='#7a4a1a';for(const q of[-1,1]){circ(c,q*.27,.17,.21);c.stroke()}c.beginPath();c.moveTo(-.07,.15);c.lineTo(.07,.15);c.moveTo(-.48,.14);c.lineTo(-.68,.06);c.moveTo(.48,.14);c.lineTo(.68,.06);c.stroke();
 mouth(c,-.13,.5,.06,.64,.24,.46)},
loi(c,o){skin(c,'#f6cfa4');
 blob(c,-.74,.32,[[-.98,-.4,-.44,-.8],[0,-1,.44,-.8],[.98,-.4,.74,.32],[.66,-.12,.4,-.24],[.16,-.12,.02,-.4],[-.16,-.1,-.42,-.22],[-.66,-.12,-.74,.32]]);fs(c,'#2a1a3a',.05);
 poly(c,[[-.8,-.24],[-.34,-.44],[0,-.34],[.34,-.44],[.8,-.24],[.74,-.06],[.3,-.24],[0,-.12],[-.3,-.24],[-.74,-.06]]);fs(c,'#ffd23f',.045);
 eyes(c,o,.27,.18,.14,.13,'#e0a000');brow(c,.28,.02,.15,.09,'#2a1a3a');
 c.lineWidth=.05;c.strokeStyle='#ffb000';for(const q of[-1,1]){c.beginPath();c.moveTo(q*.5,.3);c.lineTo(q*.4,.4);c.lineTo(q*.5,.44);c.lineTo(q*.38,.56);c.stroke()}
 mouth(c,-.13,.55,0,.5,.14,.55);bolt(c,0,-.56,.4,'#fff7b0')},
mira(c,o){skin(c,'#ffe6da');
 blob(c,-.74,.44,[[-1.02,-.3,-.56,-.72],[0,-1.02,.56,-.72],[1.02,-.3,.74,.44],[.66,.02,.44,-.14],[.22,-.06,.1,-.36],[-.06,-.02,-.3,-.06],[-.62,-.08,-.74,.44]]);fs(c,'#ff9cc8',.05);
 c.lineWidth=.04;c.strokeStyle='#ffd8ec';c.beginPath();c.moveTo(-.5,-.42);c.quadraticCurveTo(-.2,-.78,.2,-.72);c.stroke();
 eyes(c,o,.27,.19,.15,.19,'#e0508a');brow(c,.28,-.06,.09,-.02,'#c9446e');blush(c);mouth(c,-.12,.48,0,.6,.12,.48);gem(c,0,-.58,.12,'#ff5a9a')},
seren(c,o){skin(c,'#ffe9e0');
 blob(c,-.72,.66,[[-1.04,0,-.76,-.5],[-.4,-.96,0,-.92],[.4,-.96,.76,-.5],[1.04,0,.72,.66],[.72,.2,.56,-.1],[.34,-.02,.2,-.34],[0,-.08,-.14,-.34],[-.3,-.04,-.56,-.1],[-.72,.2,-.72,.66]]);fs(c,'#2a2548',.05);
 c.lineWidth=.04;c.strokeStyle='#6a62a0';c.beginPath();c.moveTo(-.56,-.4);c.quadraticCurveTo(-.3,-.74,.1,-.76);c.stroke();
 c.beginPath();c.moveTo(-.74,-.36);c.quadraticCurveTo(0,-.78,.74,-.36);c.lineWidth=.09;c.strokeStyle=INK;c.stroke();c.lineWidth=.045;c.strokeStyle='#c8c2f0';c.stroke();
 eyes(c,o,.27,.19,.14,.16,'#7a5ad8');brow(c,.28,.0,.11,.03,'#2a2548');mouth(c,-.1,.53,0,.52,.1,.53);
 circ(c,.42,-.58,.15);fs(c,'#e8e6fa',.045);c.lineWidth=.04;c.strokeStyle=INK;c.beginPath();c.moveTo(.42,-.67);c.lineTo(.42,-.58);c.lineTo(.49,-.54);c.stroke()},
rinne(c,o){skin(c,'#ffe2cf');
 poly(c,[[-.76,.4],[-.88,-.2],[-.56,-.72],[-.06,-.9],[.48,-.76],[.86,-.26],[.78,.4],[.62,.0],[.46,-.24],[.34,-.02],[.14,-.36],[-.06,-.02],[-.22,-.32],[-.44,.0],[-.58,-.12]]);fs(c,'#4a90e8',.05);
 c.lineWidth=.04;c.strokeStyle='#bfe0ff';c.beginPath();c.moveTo(-.5,-.52);c.lineTo(-.62,-.16);c.moveTo(.06,-.76);c.lineTo(.2,-.46);c.stroke();
 eyes(c,o,.27,.19,.14,.16,'#1f6fd8');brow(c,.28,.01,.13,.06,'#1f4a90');blush(c);mouth(c,-.12,.5,.04,.6,.2,.47);
 poly(c,[[-.52,-.62],[-.4,-.5],[-.52,-.38],[-.64,-.5]]);fs(c,'#ffd23f',.04);gem(c,.02,-.6,.09,'#8ff2ff')},
aurelia(c,o){skin(c,'#ffe8d0');
 blob(c,-.74,.4,[[-1,-.3,-.54,-.74],[0,-1,.54,-.74],[1,-.3,.74,.4],[.64,.0,.46,-.16],[.2,-.02,-.02,-.4],[-.2,-.02,-.46,-.12],[-.64,.0,-.74,.4]]);fs(c,'#ffd35a',.05);
 c.lineWidth=.045;c.strokeStyle='#fff3c0';c.beginPath();c.moveTo(-.46,-.5);c.quadraticCurveTo(-.1,-.82,.3,-.72);c.stroke();
 eyes(c,o,.27,.19,.14,.17,'#d88a10');brow(c,.28,-.05,.11,.0,'#a86a10');blush(c);mouth(c,-.13,.49,.02,.6,.16,.48);
 c.beginPath();c.ellipse(-.1,-.74,.42,.13,-.12,0,T);fs(c,'#6a3a1a',.05);gem(c,-.1,-.76,.1,'#ffb000')},
pole(c,o){poly(c,[[-.5,.86],[-.28,-.2],[.28,-.2],[.5,.86]]);fs(c,'#4a6a90',.09);c.lineWidth=.12;c.strokeStyle='#d98a3a';for(const y of[.05,.32,.6]){c.beginPath();c.moveTo(-.36-y*.1,y);c.lineTo(.36+y*.1,y);c.stroke()}circ(c,0,-.46,.42);fs(c,'#d8f2ff',.09)},
gun(c,o){c.beginPath();c.ellipse(0,0,.7,.7,0,0,T);fs(c,'#fff0c0',.09)}
});
/* phù thủy: cùng khuôn mặt nhưng đảo tông tối, thêm dấu riêng */
const witch=(h,fn)=>(c,o)=>{c.save();D[h](c,o);c.restore();c.save();circ(c,0,0,.95);c.clip();c.globalCompositeOperation='multiply';c.fillStyle='#6a4a8a';c.fillRect(-1.1,-1.1,2.2,2.2);c.restore();
 for(const q of[-1,1]){const x=q*.27+(o.lx||0)*.05,y=.19;circ(c,x,y,.17);c.fillStyle='#08040f';c.fill();circ(c,x,y,.08);c.fillStyle=fn.eye;c.fill();c.lineWidth=.045;c.strokeStyle=fn.eye;c.beginPath();c.moveTo(x,y+.17);c.lineTo(x-q*.03,y+.42);c.stroke()}
 mouth(c,-.2,.52,0,.7,.2,.52,fn.eye);fn(c,o)};
const mk=(eye,fn)=>Object.assign(fn,{eye});
D.miraW=witch('mira',mk('#ff5ab0',c=>{c.lineWidth=.05;c.strokeStyle='#ff9cd8';c.beginPath();c.moveTo(-.1,-.9);c.lineTo(.04,-.5);c.lineTo(-.12,-.3);c.moveTo(.04,-.5);c.lineTo(.3,-.36);c.stroke()}));
D.serenW=witch('seren',mk('#c8b4ff',c=>{circ(c,0,-.5,.26);fs(c,'#e8e6fa',.05);c.lineWidth=.05;c.strokeStyle=INK;c.beginPath();c.moveTo(0,-.68);c.lineTo(0,-.5);c.lineTo(.14,-.42);c.moveTo(-.2,-.62);c.lineTo(.1,-.3);c.stroke()}));
D.rinneW=witch('rinne',mk('#7ad0ff',c=>{for(const[x,a]of[[-.4,-.3],[.0,0],[.4,.3]]){c.save();c.translate(x,-.6);c.rotate(a);c.fillStyle='#cfe6ff';c.beginPath();c.moveTo(-.05,.2);c.lineTo(0,-.34);c.lineTo(.05,.2);c.closePath();fs(c,'#cfe6ff',.035);c.restore()}}));
D.aureliaW=witch('aurelia',mk('#ffd23f',c=>{c.lineWidth=.12;c.strokeStyle='#ffcf5a';c.beginPath();c.moveTo(-.8,-.4);c.quadraticCurveTo(0,.0,.84,-.44);c.stroke();c.lineWidth=.03;c.strokeStyle=INK;c.stroke()}));
/* phần nhô ra ngoài bóng */
const spikes=(col)=>(c,t)=>{for(let i=0;i<11;i++){const a=i*T/11+t*.35,k=1.24+.12*Math.sin(t*5+i*2);poly(c,[[Math.cos(a-.16)*.88,Math.sin(a-.16)*.88],[Math.cos(a)*k,Math.sin(a)*k],[Math.cos(a+.16)*.88,Math.sin(a+.16)*.88]]);fs(c,col,.045)}};
Object.assign(B,{
tesla(c,t){for(const q of[-1,1]){c.lineWidth=.13;c.strokeStyle=INK;c.beginPath();c.moveTo(q*.5,-.7);c.lineTo(q*.74,-1.16);c.stroke();c.lineWidth=.06;c.strokeStyle='#d98a3a';c.stroke();circ(c,q*.76,-1.2,.14);fs(c,'#7fd4ff',.05)}const k=Math.sin(t*22)*.08;c.lineWidth=.06;c.strokeStyle='#eafcff';c.beginPath();c.moveTo(-.62,-1.2);c.lineTo(-.3,-1.1+k);c.lineTo(-.05,-1.3-k);c.lineTo(.25,-1.1+k);c.lineTo(.62,-1.2);c.stroke()},
loi(c,t){const k=Math.sin(t*4)*.1;blob(c,-.1,-.84,[[-.6,-1.6,-1.36,-1.1+k],[-1.1,-1,-1,-.66+k],[-.7,-1,-.4,-.72]]);fs(c,'#2a1a3a',.055);bolt(c,.98,-.72,.62,'#ffe14a')},
mira(c,t){const k=Math.sin(t*3)*.06;for(const q of[-1,1]){blob(c,q*.56,-.6,[[q*1.2,-1.24,q*1.36,-.5+k],[q*1.4,-.06,q*1.1,.16+k],[q*1.02,-.3,q*.84,-.3]]);fs(c,'#ff9cc8',.055);poly(c,[[q*.56,-.66],[q*.86,-1],[q*.92,-.6]]);fs(c,'#fff',.045)}},
seren(c,t){const k=Math.sin(t*2.2)*.06;for(const q of[-1,1]){blob(c,q*.6,-.3,[[q*1.24,.1,q*1.12,1+k],[q*.8,.86,q*.56,.7]]);fs(c,'#2a2548',.055)}},
rinne(c,t){for(const q of[0,1]){const k=Math.sin(t*5+q*1.3)*.12;blob(c,-.6,.4,[[-1.2,.4+q*.3,-1.5,.2+q*.4+k],[-1.2,.9,-.5,.72]]);fs(c,q?'#fff':'#dfeaff',.05)}poly(c,[[.44,-.7],[.86,-1.14],[.84,-.46]]);fs(c,'#4a90e8',.055)},
aurelia(c,t){const k=Math.sin(t*3)*.05;for(const q of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.ellipse(q*(1.02+.05*Math.sin(t*3+i)),-.24+i*.34+k,.2-i*.025,.17,0,0,T);fs(c,i%2?'#ffe08a':'#ffd35a',.05)}},
miraW:spikes('#8a1f5a'),serenW:spikes('#4a4480'),rinneW:spikes('#2a5a9a'),aureliaW:spikes('#c88a1a')
});
})(globalThis);
