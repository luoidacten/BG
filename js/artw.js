/* Mặt 6 phù thủy và đồ theo: hình tự vẽ, không dựa vào nhân vật có sẵn */
(function(G){'use strict';
const{circ,poly,fs,mouth,blob,line}=G.DRAW,D=G.FACE,B=G.BACK,INK=G.INK,T=Math.PI*2;
const glow=(c,x,y,r,col,o)=>{if(o.blink){line(c,col,.06,[[x-r,y],[x+r,y]]);return}c.beginPath();c.ellipse(x+(o.lx||0)*.05,y+(o.ly||0)*.05,r,r*1.2,0,0,T);c.fillStyle=o.hurt?'#fff':col;c.fill();circ(c,x+(o.lx||0)*.09,y+(o.ly||0)*.09,r*.42);c.fillStyle='#fff';c.fill()};
const flame=(c,x,y,s,t,a,b)=>{const k=Math.sin(t*13)*.12*s;for(const[q,f]of[[1,a],[.55,b]]){blob(c,x-s*.5*q,y,[[x-s*.62*q,y-s*.7*q,x+k*q,y-s*1.5*q],[x+s*.66*q,y-s*.7*q,x+s*.5*q,y],[x,y+s*.42*q,x-s*.5*q,y]]);if(q===1)fs(c,f,.05);else{c.fillStyle=f;c.fill()}}};
Object.assign(D,{
/* bóng đen, ba mắt hồng khép hờ, quầng sáng vỡ */
miraW(c,o){circ(c,0,0,.9);fs(c,'#1a0816',.05);for(let i=0;i<5;i++){const a=.5+i*.55;line(c,'#5a1f4a',.06,[[Math.cos(a)*.3,Math.sin(a)*.3],[Math.cos(a+.2)*.6,Math.sin(a+.2)*.6],[Math.cos(a)*.88,Math.sin(a)*.88]])}
 for(const[x,y,r]of[[-.34,.02,.15],[.34,.02,.15],[0,-.32,.11]])glow(c,x,y,r,'#ff5ab0',o);
 c.lineWidth=.06;c.strokeStyle='#ff9cd8';c.beginPath();c.moveTo(-.3,.4);c.quadraticCurveTo(0,.62,.3,.4);c.stroke();for(const x of[-.34,.34])line(c,'#ff9cd8',.04,[[x,.22],[x-.02,.44]]);
 poly(c,[[0,.34],[.1,.5],[0,.68],[-.1,.5]]);fs(c,'#ff5ab0',.04)},
/* ngai đen, đuốc tím thay đầu */
serenW(c,o){poly(c,[[-.7,.86],[-.78,-.5],[-.5,-.86],[-.3,-.56],[0,-.96],[.3,-.56],[.5,-.86],[.78,-.5],[.7,.86]]);fs(c,'#4a3f8a',.055);line(c,'#b48cff',.05,[[-.62,.7],[-.66,-.36],[-.5,-.62]]);line(c,'#b48cff',.05,[[.62,.7],[.66,-.36],[.5,-.62]]);
 blob(c,-.5,.8,[[-.62,0,0,-.1],[.62,0,.5,.8],[0,.96,-.5,.8]]);fs(c,'#1c1740',.05);line(c,'#8f7ad8',.04,[[0,.1],[0,.8]]);for(const y of[.3,.52,.74]){circ(c,0,y,.05);c.fillStyle='#ffd23f';c.fill()}
 flame(c,0,-.02,.6,(o.t||0),'#a06aff','#f0e0ff');for(const q of[-1,1]){circ(c,q*.14+(o.lx||0)*.04,-.2,.065);c.fillStyle=o.blink?'#a06aff':INK;c.fill()}},
/* mũ giáp xanh thép, khe mắt sáng, vương miện vây */
rinneW(c,o){blob(c,-.84,.5,[[-1,-.8,0,-.94],[1,-.8,.84,.5],[.5,.98,0,.98],[-.5,.98,-.84,.5]]);fs(c,'#3a5a98',.055);
 poly(c,[[-.66,-.1],[0,.1],[.66,-.1],[.58,.22],[0,.42],[-.58,.22]]);fs(c,'#0a1430',.05);for(const q of[-1,1])glow(c,q*.3,.1,.1,'#7ad0ff',o);
 poly(c,[[-.08,-.9],[.08,-.9],[.1,.0],[0,.12],[-.1,.0]]);fs(c,'#a8c8f0',.045);line(c,'#a8c8f0',.05,[[-.62,.44],[-.3,.74],[0,.82],[.3,.74],[.62,.44]]);for(const q of[-1,1])line(c,'#8ab0e0',.04,[[q*.3,.5],[q*.26,.7]]);line(c,'#8ab0e0',.05,[[-.66,-.3],[-.46,-.6]])},
/* búp bê tròn, mũ trà vàng, mắt cúc áo, miệng khâu */
aureliaW(c,o){c.beginPath();c.ellipse(0,.14,.7,.68,0,0,T);fs(c,'#fff0d0',.05);
 for(const q of[-1,1]){circ(c,q*.28,.14,.16);fs(c,o.hurt?'#ff8a6a':'#c8801a',.045);if(o.blink)line(c,INK,.05,[[q*.28-.1,.14],[q*.28+.1,.14]]);else{line(c,INK,.04,[[q*.28-.06,.08],[q*.28+.06,.2]]);line(c,INK,.04,[[q*.28+.06,.08],[q*.28-.06,.2]])}}
 line(c,'#a83a3a',.05,[[-.2,.5],[0,.55],[.2,.5]]);for(const x of[-.14,0,.14])line(c,'#a83a3a',.035,[[x,.46],[x,.6]]);c.fillStyle='rgba(255,120,110,.45)';for(const q of[-1,1]){circ(c,q*.48,.38,.09);c.fill()}
 blob(c,-.86,-.14,[[-.7,-.96,0,-.94],[.7,-.96,.86,-.14],[.6,-.3,.44,-.12],[.22,-.32,0,-.12],[-.22,-.32,-.44,-.12],[-.6,-.3,-.86,-.14]]);fs(c,'#ffd04a',.055);line(c,'#fff3c0',.05,[[-.54,-.5],[-.2,-.76],[.2,-.78]]);circ(c,0,-.94,.1);fs(c,'#a83a3a',.045)},
/* cổ giáp đỏ sẫm, nến cháy thay đầu */
kurenaW(c,o){blob(c,-.86,.5,[[-.8,-.1,-.34,-.1],[0,.04,.34,-.1],[.8,-.1,.86,.5],[.5,.98,0,.98],[-.5,.98,-.86,.5]]);fs(c,'#6a1410',.055);line(c,'#ffb05a',.05,[[-.6,.3],[0,.52],[.6,.3]]);line(c,'#ffb05a',.05,[[0,.52],[0,.94]]);
 poly(c,[[-.24,.1],[-.24,-.4],[.24,-.4],[.24,.1]]);fs(c,'#f4e8cc',.05);line(c,'#fff',.05,[[-.24,-.36],[-.16,-.16]]);
 flame(c,0,-.4,.34,(o.t||0),'#ff7a2a','#fff0a0');if(!o.blink)for(const q of[-1,1]){circ(c,q*.11+(o.lx||0)*.03,-.14,.05);c.fillStyle='#c8202a';c.fill()}},
/* đầu rắn kẹo: hàm răng to, mắt tròn hai màu */
mochiW(c,o){circ(c,0,0,.92);fs(c,'#ff9ec8',.05);line(c,'#fff',.07,[[-.62,-.44],[-.36,-.7],[0,-.78]]);
 for(const[q,k]of[[-1,'#ffe45c'],[1,'#7fe0d0']]){circ(c,q*.36,-.24,.25);fs(c,k,.05);if(o.blink)line(c,INK,.06,[[q*.36-.16,-.24],[q*.36+.16,-.24]]);else{circ(c,q*.36+(o.lx||0)*.09,-.24+(o.ly||0)*.09,.1);c.fillStyle=INK;c.fill()}}
 blob(c,-.74,.12,[[0,.32,.74,.12],[.6,.86,0,.86],[-.6,.86,-.74,.12]]);fs(c,'#7a1440',.055);const n=7;for(let i=0;i<n;i++){const x=-.6+i*1.2/(n-1),q=1-x*x;poly(c,[[x-.1,.15+q*.06],[x+.1,.15+q*.06],[x,.36+q*.05]]);fs(c,'#fff',.03)}for(let i=0;i<5;i++){const x=-.4+i*.2,y=.8-x*x*.5;poly(c,[[x-.09,y],[x+.09,y],[x,y-.18]]);fs(c,'#fff',.03)}},
doll(c,o){c.beginPath();c.ellipse(0,.24,.64,.6,0,0,T);fs(c,'#d8d0f0',.09);for(const q of[-1,1]){circ(c,q*.24,.2,.1);c.fillStyle=INK;c.fill()}c.lineWidth=.08;c.strokeStyle='#a83a5a';c.beginPath();c.arc(0,.34,.24,.3,2.84);c.stroke();poly(c,[[-.66,-.02],[0,-1.2],[.66,-.02]]);fs(c,'#4a3a90',.09);circ(c,0,-1.12,.14);fs(c,'#ffd23f',.07)},
/* nhạc công mảnh, đàn vĩ cầm */
player(c,o){const a=Math.sin((o.t||0)*8)*.3;poly(c,[[-.44,.9],[-.2,-.2],[.2,-.2],[.44,.9]]);fs(c,'#1c2c58',.08);circ(c,0,-.48,.32);fs(c,'#cfe6ff',.08);line(c,INK,.07,[[-.14,-.5],[-.02,-.46]]);line(c,INK,.07,[[.04,-.46],[.16,-.5]]);
 c.save();c.translate(.3,.12);c.rotate(-.6);c.beginPath();c.ellipse(0,0,.34,.2,0,0,T);fs(c,'#c8782a',.07);line(c,INK,.08,[[.3,0],[.74,0]]);c.rotate(1.3+a);line(c,'#fff',.07,[[-.6,0],[.6,0]]);c.restore()},
/* tách trà có chân */
maid(c,o){const k=Math.sin((o.t||0)*14)*.14;for(const q of[-1,1])line(c,INK,.14,[[q*.24,.5],[q*.3,.98+k*q]]);c.lineWidth=.16;c.strokeStyle=INK;c.beginPath();c.arc(.74,.06,.26,-1.6,1.8);c.stroke();c.lineWidth=.08;c.strokeStyle='#fff';c.stroke();
 blob(c,-.76,-.34,[[-.7,.7,0,.72],[.7,.7,.76,-.34]]);fs(c,'#fff6e6',.09);c.beginPath();c.ellipse(0,-.34,.76,.2,0,0,T);fs(c,'#b8602a',.08);for(const q of[-1,1]){circ(c,q*.24,.08,.09);c.fillStyle=INK;c.fill()}line(c,'#ff8a9a',.08,[[-.5,.3],[.5,.3]])},
/* viên kẹo thân rắn; màu theo thứ tự ở renderw */
seg(c){circ(c,0,0,.86);fs(c,'#ffe45c',.1)}
});
Object.assign(B,{
miraW(c,t){for(let i=0;i<9;i++){const a=.35+i*.31,k=Math.sin(t*2+i)*.12;blob(c,Math.cos(a-.1)*.8,Math.sin(a-.1)*.8,[[Math.cos(a+k)*1.2,Math.sin(a+k)*1.2,Math.cos(a+k*1.6)*1.56,Math.sin(a+k*1.6)*1.5],[Math.cos(a+.14+k)*1.16,Math.sin(a+.14+k)*1.16,Math.cos(a+.12)*.8,Math.sin(a+.12)*.8]]);fs(c,'#1a0816',.045)}
 c.save();c.translate(0,-1.02);c.scale(1,.42);for(const[w,k]of[[.2,INK],[.11,'#ff7ac8']]){c.lineWidth=w;c.strokeStyle=k;for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,.66,i*T/4+t*.5,i*T/4+t*.5+1.15);c.stroke()}}c.restore()},
serenW(c,t){for(const q of[-1,1]){const k=Math.sin(t*2.4+q)*.08;blob(c,q*.6,.3,[[q*1.3,.3+k,q*1.24,.9+k],[q*1.05,.8,q*.9,1.16],[q*.7,.96,q*.4,.86]]);fs(c,'#2e2860',.055)}},
rinneW(c,t){const k=Math.sin(t*5)*.14;blob(c,-.3,.6,[[-.9,1.2,-1.2,.96+k],[-1.6,.7+k,-1.66,.3+k*1.4],[-1.3,.6+k,-1.16,.66+k],[-1.4,1.1+k,-1.5,1.5+k*1.4],[-.9,1.4,-.1,.9]]);fs(c,'#5aa0e8',.055);
 for(let i=-2;i<3;i++){const a=-Math.PI/2+i*.3,o=1.36-Math.abs(i)*.08;poly(c,[[Math.cos(a-.1)*.84,Math.sin(a-.1)*.84],[Math.cos(a)*o,Math.sin(a)*o],[Math.cos(a+.1)*.84,Math.sin(a+.1)*.84]]);fs(c,'#7ad0ff',.045)}},
aureliaW(c,t){for(const q of[-1,1])for(let j=0;j<2;j++){const k=Math.sin(t*4+j)*.1;blob(c,q*.5,.5+j*.1,[[q*1.1,.4+j*.4+k,q*1.36,.66+j*.4+k],[q*1.04,.62+j*.4+k,q*.44,.7+j*.12]]);fs(c,j?'#ffb02e':'#ffd76a',.05)}},
kurenaW(c,t){const k=Math.sin(t*10)*.07;blob(c,-.5,.5,[[.2,.3,.9,.44],[1.2,.1+k,1.34,-.2+k],[1.7,-.1+k,1.66,.24+k],[1.4,.3+k,1.2,.6],[1.1,1.1,.4,1.12],[-.6,1.2,-1,.94],[-1.1,.6,-.5,.5]]);fs(c,'#e8e0cc',.055);circ(c,1.42,.02+k,.06);c.fillStyle='#ff4a2a';c.fill();for(let i=0;i<4;i++)line(c,INK,.04,[[-.5+i*.3,.86],[-.44+i*.3,1.08]]);
 flame(c,-1.02,.7+k,.32,t,'#ff7a2a','#ffe08a')},
mochiW(c,t){const k=Math.sin(t*6)*.06;for(const q of[-1,1]){poly(c,[[q*.3,-.76],[q*.62,-1.36+k],[q*.76,-.52]]);fs(c,q<0?'#7fe0d0':'#ffe45c',.055)}poly(c,[[-.2,-.86],[0,-1.3-k],[.2,-.86]]);fs(c,'#fff',.05)}
});
})(globalThis);
