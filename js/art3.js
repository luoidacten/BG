/* Mặt tướng đợt 3 và đợt 4 (cùng khuôn với art.js) */
(function(G){'use strict';
const{circ,poly,fs,eyes,brow}=G.DRAW,D=G.FACE,B=G.BACK,INK=G.INK,T=Math.PI*2;
const mouth=(c,x0,y0,x1,y1,x2,y2,col)=>{c.lineWidth=.055;c.lineCap='round';c.strokeStyle=col||INK;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke()};
const blush=c=>{c.fillStyle='rgba(255,110,120,.38)';for(const q of[-1,1]){c.beginPath();c.ellipse(q*.43,.39,.09,.055,0,0,T);c.fill()}};
/* đường cong kín từ danh sách [cx,cy,x,y] */
const blob=(c,x,y,L)=>{c.beginPath();c.moveTo(x,y);for(const[a,b,p,q]of L)c.quadraticCurveTo(a,b,p,q);c.closePath()};
Object.assign(D,{
kip(c,o){
 c.beginPath();c.ellipse(0,.14,.64,.62,0,0,T);fs(c,'#17103a',.05);
 blob(c,-.78,.34,[[-.98,-.5,-.36,-.84],[0,-1,.36,-.84],[.98,-.5,.78,.34],[.62,-.2,.3,-.34],[0,-.44,-.3,-.34],[-.62,-.2,-.78,.34]]);fs(c,'#4a3ab8',.055);
 c.lineWidth=.05;c.strokeStyle='#a59aff';c.beginPath();c.moveTo(-.6,-.3);c.quadraticCurveTo(0,-.76,.6,-.3);c.stroke();
 const x=(o.lx||0)*.08,y=(o.ly||0)*.06;c.fillStyle=o.hurt?'#ff8a9a':'#8ff2ff';for(const q of[-1,1]){c.save();c.translate(q*.27+x,.1+y);if(o.dizzy){c.rotate(.78);c.fillRect(-.16,-.035,.32,.07);c.fillRect(-.035,-.16,.07,.32)}else if(o.blink||o.hurt)c.fillRect(-.14,-.03,.28,.06);else{c.beginPath();c.ellipse(0,0,.13,.19,q*.22,0,T);c.fill();c.fillStyle='#fff';circ(c,-.03,-.06,.05);c.fill();c.fillStyle='#8ff2ff'}c.restore()}
 poly(c,[[0,-.8],[.13,-.6],[0,-.4],[-.13,-.6]]);fs(c,'#8ff2ff',.045);mouth(c,-.13,.5,.02,.6,.18,.46,'#a59aff')},
kazuki(c,o){
 c.beginPath();c.ellipse(0,.16,.62,.6,0,0,T);fs(c,'#ffe3cc',.05);
 poly(c,[[-.74,.42],[-.84,-.3],[-.52,-.78],[-.1,-.88],[.4,-.8],[.8,-.36],[.76,.44],[.58,.02],[.4,-.24],[.26,.04],[.08,-.3],[-.1,-.02],[-.3,-.28],[-.54,.02]]);fs(c,'#e9ecf6',.05);
 c.lineWidth=.035;c.strokeStyle='#a9b0c8';c.beginPath();c.moveTo(-.4,-.66);c.lineTo(-.5,-.24);c.moveTo(.1,-.76);c.lineTo(.14,-.36);c.moveTo(.5,-.6);c.lineTo(.54,-.18);c.stroke();
 eyes(c,o,.26,.18,.13,.14,'#5a6bd8');brow(c,.27,.0,.12,.05,'#7a8098');
 c.lineWidth=.05;c.strokeStyle='#d8323f';c.beginPath();c.moveTo(.3,.3);c.lineTo(.42,.48);c.stroke();mouth(c,-.1,.52,0,.5,.12,.53)},
tsukiyo(c,o){
 c.beginPath();c.ellipse(0,.14,.63,.6,0,0,T);fs(c,'#ffdfcf',.05);
 blob(c,-.66,.3,[[0,.16,.66,.3],[.66,.86,0,.88],[-.66,.86,-.66,.3]]);fs(c,'#2a1f5a',.05);c.lineWidth=.035;c.strokeStyle='#7a68c8';c.beginPath();c.moveTo(-.36,.5);c.quadraticCurveTo(0,.42,.36,.5);c.moveTo(-.28,.66);c.quadraticCurveTo(0,.6,.28,.66);c.stroke();
 blob(c,-.74,.32,[[-.98,-.4,-.5,-.76],[0,-1,.5,-.76],[.98,-.4,.74,.32],[.7,-.02,.42,-.16],[.2,-.06,.06,-.36],[-.14,-.04,-.44,-.14],[-.7,-.02,-.74,.32]]);fs(c,'#7a5ad8',.05);
 c.beginPath();c.moveTo(-.76,-.3);c.quadraticCurveTo(0,-.62,.76,-.3);c.lineTo(.72,-.12);c.quadraticCurveTo(0,-.44,-.72,-.12);c.closePath();fs(c,'#20184a',.045);
 circ(c,0,-.42,.15);fs(c,'#ffe9a0',.04);circ(c,.06,-.45,.115);c.fillStyle='#20184a';c.fill();
 eyes(c,o,.27,.12,.14,.16,'#9a4af0');brow(c,.28,-.06,.1,.03,'#4a3590')},
ryoma(c,o){
 c.beginPath();c.ellipse(0,.16,.62,.6,0,0,T);fs(c,'#f8d8bd',.05);
 poly(c,[[-.76,.3],[-.92,-.1],[-.66,-.34],[-.74,-.7],[-.3,-.68],[-.08,-1],[.2,-.7],[.62,-.84],[.62,-.42],[.94,-.16],[.76,.3],[.56,-.06],[.34,-.2],[.16,.06],[-.06,-.24],[-.28,.02],[-.52,-.1]]);fs(c,'#2a1420',.05);
 c.beginPath();c.moveTo(-.78,-.14);c.quadraticCurveTo(0,-.42,.78,-.14);c.lineTo(.74,.02);c.quadraticCurveTo(0,-.26,-.74,.02);c.closePath();fs(c,'#ff3b56',.045);
 eyes(c,o,.26,.2,.14,.15,'#d8203f');brow(c,.28,.04,.15,.07,'#2a1420');
 c.lineWidth=.045;c.strokeStyle='#c8574f';c.beginPath();c.moveTo(-.46,.34);c.lineTo(-.22,.46);c.stroke();mouth(c,-.14,.54,.1,.62,.24,.46)},
mirage(c,o){
 c.beginPath();c.ellipse(0,.18,.61,.58,0,0,T);fs(c,'#ffe9df',.05);
 blob(c,-.72,.5,[[-1,-.1,-.7,-.5],[-.3,-.96,.2,-.86],[.96,-.72,.8,.1],[.82,.36,.68,.5],[.68,.1,.5,-.1],[.1,-.1,-.16,-.42],[-.3,.0,-.58,.06],[-.7,.2,-.72,.5]]);fs(c,'#d9a8ff',.05);
 c.lineWidth=.04;c.strokeStyle='#fff';c.beginPath();c.moveTo(.1,-.7);c.quadraticCurveTo(.56,-.62,.66,-.1);c.stroke();
 eyes(c,o,.26,.18,.14,.18,'#8a3ae0');brow(c,.27,-.04,.1,-.02,'#9a5ad0');
 c.beginPath();c.moveTo(.04,.1);c.quadraticCurveTo(.26,-.12,.52,.06);c.quadraticCurveTo(.56,.36,.28,.4);c.quadraticCurveTo(.06,.36,.04,.1);c.closePath();c.lineWidth=.05;c.strokeStyle='#ffd23f';c.stroke();
 poly(c,[[.28,.42],[.34,.52],[.28,.64],[.22,.52]]);c.fillStyle='#ff4fa3';c.fill();mouth(c,-.2,.48,-.04,.6,.12,.46)},
phong(c,o){
 c.beginPath();c.ellipse(0,.16,.61,.6,0,0,T);fs(c,'#ffe6cf',.05);
 blob(c,-.7,.5,[[-1,-.2,-.6,-.62],[-.2,-.98,.3,-.84],[.92,-.66,.8,-.02],[.84,.3,.7,.5],[.68,.12,.5,-.12],[.2,-.02,-.04,-.36],[-.22,-.02,-.52,.0],[-.68,.2,-.7,.5]]);fs(c,'#234a44',.05);
 c.lineWidth=.045;c.strokeStyle='#7ad0b0';c.beginPath();c.moveTo(-.5,-.4);c.quadraticCurveTo(-.1,-.76,.36,-.62);c.moveTo(-.62,-.1);c.quadraticCurveTo(-.6,-.3,-.4,-.44);c.stroke();
 eyes(c,o,.26,.18,.13,.14,'#1f9a78');brow(c,.27,.0,.12,.02,'#1c3a36');
 poly(c,[[0,-.12],[.05,-.02],[0,.08],[-.05,-.02]]);c.fillStyle='#30c890';c.fill();mouth(c,-.12,.5,.02,.57,.16,.48)},
harika(c,o){
 c.beginPath();c.ellipse(0,.16,.63,.6,0,0,T);fs(c,'#ffdcc8',.05);
 blob(c,-.72,.62,[[-1.02,0,-.76,-.46],[-.4,-.94,0,-.9],[.4,-.94,.76,-.46],[1.02,0,.72,.62],[.74,.2,.56,-.08],[.3,-.18,0,-.12],[-.3,-.18,-.56,-.08],[-.74,.2,-.72,.62]]);fs(c,'#1d0c14',.05);
 blob(c,.1,-.88,[[.72,-.86,.8,-.3],[.98,.1,.72,.62],[.74,.2,.56,-.08],[.44,-.5,.1,-.88]]);fs(c,'#c81e30',.045);
 eyes(c,o,.27,.18,.14,.15,'#d8202a');brow(c,.28,-.01,.15,.08,'#1d0c14');
 c.lineWidth=.04;c.strokeStyle=INK;c.beginPath();c.moveTo(-.4,.36);c.lineTo(-.4,.52);c.moveTo(-.47,.44);c.lineTo(-.33,.44);c.stroke();mouth(c,-.13,.55,0,.5,.14,.55)},
hakari(c,o){
 c.beginPath();c.ellipse(0,.16,.62,.6,0,0,T);fs(c,'#ffe2c8',.05);
 poly(c,[[-.76,.36],[-.86,-.26],[-.5,-.74],[0,-.88],[.5,-.74],[.86,-.26],[.76,.36],[.6,-.04],[.36,-.36],[.02,-.42],[-.1,.06],[-.26,-.3],[-.46,.04],[-.6,-.06]]);fs(c,'#14384c',.05);
 c.lineWidth=.04;c.strokeStyle='#4ad8ff';c.beginPath();c.moveTo(-.5,-.5);c.lineTo(-.62,-.12);c.moveTo(.3,-.68);c.lineTo(.56,-.36);c.stroke();
 eyes(c,o,.26,.18,.14,.13,'#18a8d8');brow(c,.27,.02,.14,.07,'#14384c');mouth(c,-.08,.52,.06,.54,.16,.48);
 c.lineWidth=.045;c.strokeStyle='#4ad8ff';c.beginPath();c.moveTo(-.5,.3);c.lineTo(-.28,.36);c.stroke()},
batter(c,o){
 c.beginPath();c.ellipse(0,.16,.63,.6,0,0,T);fs(c,'#f3c79f',.05);
 blob(c,-.72,.04,[[-.8,-.88,0,-.92],[.8,-.88,.72,.04],[0,-.3,-.72,.04]]);fs(c,'#2b55d8',.055);
 blob(c,-.6,-.06,[[0,-.36,.86,-.1],[1,.08,.8,.1],[.1,-.2,-.6,-.06]]);fs(c,'#1f3fa8',.05);
 c.save();c.translate(-.02,-.52);c.scale(.01,.01);c.font='38px Bungee, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=9;c.strokeStyle=INK;c.strokeText('B',0,2);c.fillStyle='#fff';c.fillText('B',0,2);c.restore();
 eyes(c,o,.27,.18,.14,.15,'#2b55d8');brow(c,.28,.02,.13,.06,'#5a3010');
 c.fillStyle='rgba(20,12,44,.75)';for(const q of[-1,1])c.fillRect(q*.27-.12,.37,.24,.055);
 c.beginPath();c.moveTo(-.16,.52);c.quadraticCurveTo(.06,.6,.26,.46);c.quadraticCurveTo(.16,.7,-.04,.66);c.closePath();fs(c,'#fff',.04)},
dracula(c,o){
 c.beginPath();c.ellipse(0,.16,.63,.6,0,0,T);fs(c,'#e6dcf0',.05);
 blob(c,-.76,.3,[[-.96,-.6,-.3,-.84],[0,-.94,.3,-.84],[.96,-.6,.76,.3],[.64,-.24,.36,-.34],[.1,-.3,0,.06],[-.1,-.3,-.36,-.34],[-.64,-.24,-.76,.3]]);fs(c,'#1a0c1e',.05);
 c.lineWidth=.04;c.strokeStyle='#5a3a68';c.beginPath();c.moveTo(-.5,-.46);c.quadraticCurveTo(-.2,-.74,.1,-.7);c.stroke();
 eyes(c,o,.27,.14,.14,.14,'#e0102a','#ffe9ec');brow(c,.28,-.05,.16,.09,'#1a0c1e');
 c.beginPath();c.moveTo(-.34,.42);c.quadraticCurveTo(0,.5,.34,.42);c.quadraticCurveTo(.26,.76,0,.78);c.quadraticCurveTo(-.26,.76,-.34,.42);c.closePath();fs(c,'#5a0a18',.05);
 for(const q of[-1,1]){poly(c,[[q*.24,.44],[q*.1,.47],[q*.16,.68]]);fs(c,'#fff',.03)}},
mirror(c,o){D.mirage(c,o);c.globalAlpha*=.55;c.fillStyle='#e8d0ff';circ(c,0,0,.93);c.fill();c.lineWidth=.06;c.strokeStyle='#fff';c.beginPath();c.moveTo(-.5,.3);c.lineTo(.2,-.6);c.moveTo(-.2,.55);c.lineTo(.5,-.35);c.stroke()}
});
D.ghost=D.kip;D.mclone=D.mirage;
/* phần nhô ra ngoài bóng */
Object.assign(B,{
kip(c,t){for(const q of[-1,1]){const k=Math.sin(t*3+q)*.05;poly(c,[[q*.55,-.74],[q*1.02,-1.34+k],[q*.98,-.34]]);fs(c,'#4a3ab8',.055);poly(c,[[q*.68,-.8],[q*.93,-1.1+k],[q*.9,-.52]]);c.fillStyle='#8ff2ff';c.fill()}},
kazuki(c,t){const k=Math.sin(t*3)*.08;blob(c,.1,-.86,[[.6,-1.5,1.3,-1.1+k],[1.05,-1.08,.96,-.8],[.7,-1,.36,-.74]]);fs(c,'#e9ecf6',.055);circ(c,.3,-.88,.12);fs(c,'#d8323f',.045)},
tsukiyo(c,t){for(const q of[0,1]){const k=Math.sin(t*5+q*1.4)*.1;blob(c,-.72,-.26,[[-1.2,-.4-q*.2,-1.62,-.1-q*.36+k],[-1.3,-.08-q*.1,-.78,-.02]]);fs(c,'#20184a',.05)}blob(c,.3,-.8,[[.6,-1.36,1.16,-1.2],[.8,-1.02,.62,-.66]]);fs(c,'#7a5ad8',.055)},
ryoma(c,t){for(const q of[0,1]){const k=Math.sin(t*6+q)*.12;blob(c,.74,-.12,[[1.2,-.34+q*.2,1.62,-.14+q*.34+k],[1.24,.0+q*.2,.76,.06]]);fs(c,'#ff3b56',.05)}},
mirage(c){c.save();c.translate(-.3,-.86);c.rotate(-.24);c.beginPath();c.moveTo(-.32,0);c.lineTo(-.36,-.6);c.quadraticCurveTo(0,-.72,.36,-.6);c.lineTo(.32,0);c.closePath();fs(c,'#fff',.055);c.fillStyle='#c25aff';c.fillRect(-.33,-.18,.66,.16);c.beginPath();c.ellipse(0,.02,.6,.12,0,0,T);fs(c,'#fff',.055);c.restore()},
phong(c,t){const k=Math.sin(t*2.4)*.1;blob(c,.2,-.82,[[.9,-1.4,1.42,-.5+k],[1.5,.1,1.16,.5+k],[1.2,-.3,.84,-.4]]);fs(c,'#234a44',.055);circ(c,.34,-.9,.13);fs(c,'#7ad0b0',.045)},
harika(c){for(const q of[-1,1]){blob(c,q*.6,-.6,[[q*1.24,-.7,q*1.16,-1.36],[q*1.5,-.6,q*.88,-.26]]);fs(c,q>0?'#c81e30':'#2c1220',.055)}},
hakari(c,t){const k=Math.sin(t*4)*.12;blob(c,-.16,-.86,[[-.7,-1.62,-1.5,-1.02+k],[-1.24,-1.04,-1.1,-.72+k],[-.78,-1.1,-.46,-.74]]);fs(c,'#14384c',.055);circ(c,-.26,-.9,.12);fs(c,'#4ad8ff',.045)},
dracula(c,t){for(const q of[-1,1]){poly(c,[[q*.7,-.16],[q*1.3,-.52],[q*.9,.22]]);fs(c,'#e6dcf0',.055);const k=Math.sin(t*3+q)*.05;blob(c,q*.5,.7,[[q*1.2,.7,q*1.34,-.1+k],[q*1.5,.7,q*1.02,1.06],[q*.8,.9,q*.5,.7]]);fs(c,'#b0182c',.055)}},
batter(c){for(const q of[-1,1]){circ(c,q*.9,.08,.17);fs(c,'#f3c79f',.05)}}
});
B.ghost=B.kip;B.mclone=B.mirror=B.mirage;
})(globalThis);
