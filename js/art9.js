/* Mặt tướng đợt 9 (cùng khuôn với art.js; hàm dùng chung ở G.DRAW) */
(function(G){'use strict';
const{circ,poly,fs,eyes,brow,mouth,blob,skin,line}=G.DRAW,D=G.FACE,B=G.BACK,INK=G.INK,T=Math.PI*2;
/* hoa thược dược: nhiều lớp cánh nhọn */
const dahlia=G.dahlia=(c,x,y,r,a,cols)=>{c.save();c.translate(x,y);c.rotate(a||0);c.lineJoin='round';const C=cols||['#7a1f5a','#b83a88','#ff8ac8'];for(let k=0;k<3;k++){const R=r*(1-k*.3),n=10-k*2;c.beginPath();for(let i=0;i<n;i++){const p=(i+k*.5)*T/n;c.moveTo(0,0);c.quadraticCurveTo(Math.cos(p-.42)*R*.8,Math.sin(p-.42)*R*.8,Math.cos(p)*R,Math.sin(p)*R);c.quadraticCurveTo(Math.cos(p+.42)*R*.8,Math.sin(p+.42)*R*.8,0,0)}c.fillStyle=C[k];c.fill();c.lineWidth=r*.07;c.strokeStyle=k?'rgba(12,4,16,.6)':INK;c.stroke()}circ(c,0,0,r*.16);c.fillStyle='#ffc8e8';c.fill();c.restore()};
/* hoa hồng: xoáy cánh */
const rose=G.rose=(c,x,y,r)=>{c.save();c.translate(x,y);circ(c,0,0,r);c.fillStyle='#e8203a';c.fill();c.lineWidth=r*.24;c.strokeStyle=INK;c.stroke();c.lineWidth=r*.16;c.strokeStyle='#7a0a1e';c.beginPath();for(let i=0;i<16;i++){const a=i*.62,o=r*(.08+i*.047);c.lineTo(Math.cos(a)*o,Math.sin(a)*o)}c.stroke();c.restore()};
/* ngôi sao trên má: dấu của Luca, còn nguyên khi cải trang */
const star9=G.star9=(c,x,y,r,a)=>{c.save();c.translate(x,y);c.rotate(a||0);c.beginPath();for(let i=0;i<10;i++){const k=-T/4+i*T/10,o=i%2?r*.48:r;c.lineTo(Math.cos(k)*o,Math.sin(k)*o)}c.closePath();c.lineJoin='round';fs(c,'#ffd23f',r*.3);c.restore()};
/* mũ sân khấu đỏ có lá bài tím của Alice */
const stageHat=G.stageHat=(c,x,y,s)=>{c.save();c.translate(x,y);c.rotate(-.12);c.scale(s,s);c.beginPath();c.moveTo(-.38,0);c.lineTo(-.46,-.78);c.quadraticCurveTo(0,-.92,.46,-.78);c.lineTo(.38,0);c.closePath();fs(c,'#d42a4a',.055);c.fillStyle='#ffd23f';c.fillRect(-.39,-.17,.78,.14);c.beginPath();c.ellipse(0,.02,.7,.14,0,0,T);fs(c,'#d42a4a',.055);c.save();c.translate(.25,-.46);c.rotate(.3);c.beginPath();c.rect(-.12,-.18,.24,.36);fs(c,'#b06af0',.04);poly(c,[[0,-.1],[.07,0],[0,.1],[-.07,0]]);c.fillStyle='#fff';c.fill();c.restore();c.restore()};
/* mặt xúc xắc 1–6 */
const PIP=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]];
G.dieFace=(c,x,y,s,f,col)=>{c.save();c.translate(x,y);c.beginPath();c.moveTo(-s*.7,-s);c.quadraticCurveTo(-s,-s,-s,-s*.7);c.lineTo(-s,s*.7);c.quadraticCurveTo(-s,s,-s*.7,s);c.lineTo(s*.7,s);c.quadraticCurveTo(s,s,s,s*.7);c.lineTo(s,-s*.7);c.quadraticCurveTo(s,-s,s*.7,-s);c.closePath();fs(c,col||'#fff',s*.2);for(const[p,q]of PIP[f]||[]){circ(c,p*s*.5,q*s*.5,s*(f===1?.28:.19));c.fillStyle=f===1?'#e0303a':'#22283a';c.fill()}c.restore()};
Object.assign(D,{
/* mũ cao bồi, râu lún phún, ngậm que diêm */
jack(c,o){skin(c,'#f0c49a');c.fillStyle='rgba(90,60,40,.28)';c.beginPath();c.ellipse(0,.5,.44,.26,0,0,T);c.fill();
 blob(c,-.72,.34,[[-.86,-.2,-.56,-.42],[0,-.56,.56,-.42],[.86,-.2,.72,.34],[.6,.06,.5,-.14],[0,-.06,-.5,-.14],[-.6,.06,-.72,.34]]);fs(c,'#5a3418',.05);
 eyes(c,o,.27,.16,.13,.12,'#5a8a3a');brow(c,.28,-.04,.15,.08,'#3a200c');mouth(c,-.18,.5,.06,.6,.24,.42);line(c,'#e8c48a',.05,[[.18,.48],[.46,.58]]);circ(c,.48,.59,.05);c.fillStyle='#e0303a';c.fill();
 blob(c,-.98,-.3,[[-.6,-.44,-.48,-.42],[-.5,-.98,-.2,-.92],[0,-.8,.2,-.92],[.5,-.98,.48,-.42],[.6,-.44,.98,-.3],[.6,-.08,0,-.14],[-.6,-.08,-.98,-.3]]);fs(c,'#8a5a30',.055);line(c,'#3a200c',.1,[[-.46,-.44],[0,-.38],[.46,-.44]]);G.dieFace(c,.0,-.5,.13,5)},
/* thợ săn râu rậm, mũ len có che tai, kính bảo hộ trên trán */
clint(c,o){skin(c,'#e8b48a');
 blob(c,-.64,.12,[[-.72,.96,0,.98],[.72,.96,.64,.12],[.44,.4,.2,.36],[0,.28,-.2,.36],[-.44,.4,-.64,.12]]);fs(c,'#7a3e1a',.055);line(c,'#a85a2a',.045,[[-.34,.66],[-.2,.8]]);line(c,'#a85a2a',.045,[[.3,.68],[.16,.82]]);mouth(c,-.14,.52,.02,.56,.16,.48,'#2a1208');
 eyes(c,o,.27,.12,.13,.13,'#8a5a1a');brow(c,.28,-.07,.17,.09,'#5a2a10');
 blob(c,-.84,.3,[[-1.02,-.9,0,-.96],[1.02,-.9,.84,.3],[.66,.34,.6,.1],[.62,-.16,.5,-.2],[0,-.3,-.5,-.2],[-.62,-.16,-.6,.1],[-.66,.34,-.84,.3]]);fs(c,'#b8743a',.055);line(c,'#f0dcc0',.13,[[-.6,-.22],[-.3,-.32],[0,-.35],[.3,-.32],[.6,-.22]]);
 for(const q of[-1,1]){circ(c,q*.23,-.58,.18);fs(c,'#5a6478',.05);circ(c,q*.23,-.58,.1);fs(c,'#ff9a3a',.03)}},
/* mũ trụ chiến binh có mào đỏ, chỉ hở mắt và cằm */
theron(c,o){skin(c,'#dca070');
 blob(c,-.86,.5,[[-1.04,-.9,0,-.94],[1.04,-.9,.86,.5],[.66,.86,.4,.8],[.42,.4,.13,.34],[.1,.1,.13,-.06],[0,-.12,-.13,-.06],[-.1,.1,-.13,.34],[-.42,.4,-.4,.8],[-.66,.86,-.86,.5]]);fs(c,'#c89a4a',.06);
 for(const q of[-1,1]){c.beginPath();c.ellipse(q*.32,.1,.22,.17,q*.14,0,T);c.fillStyle='#2a1408';c.fill()}eyes(c,o,.31,.1,.12,.12,'#ff8a3a');
 line(c,'#f4d48a',.055,[[-.66,-.3],[-.36,-.62],[-.1,-.72]]);line(c,'#7a5a20',.045,[[-.56,.36],[-.5,.62]]);line(c,'#7a5a20',.045,[[.56,.36],[.5,.62]]);mouth(c,-.12,.62,0,.58,.12,.62);
 blob(c,-.17,-.5,[[-.24,-1.18,0,-1.2],[.24,-1.18,.17,-.5],[0,-.4,-.17,-.5]]);fs(c,'#d8382a',.055)},
/* tiến sĩ tóc trắng dựng, kính tròn phát sáng */
caelus(c,o){skin(c,'#f6dcc8');
 blob(c,-.74,.2,[[-1.1,-.4,-.7,-.6],[-.6,-1.04,-.3,-.76],[-.06,-1.14,.14,-.8],[.5,-1.06,.56,-.62],[1.06,-.5,.74,.2],[.62,-.04,.5,-.2],[.2,-.06,.0,-.26],[-.3,-.06,-.5,-.2],[-.62,-.04,-.74,.2]]);fs(c,'#e8f4fa',.055);line(c,'#9ad0e0',.045,[[-.46,-.42],[-.3,-.64]]);line(c,'#9ad0e0',.045,[[.16,-.5],[.3,-.72]]);
 eyes(c,o,.28,.14,.12,.12,'#1a8a9a');for(const q of[-1,1]){circ(c,q*.29,.14,.23);c.fillStyle='rgba(90,240,240,.28)';c.fill();c.lineWidth=.075;c.strokeStyle=INK;c.stroke();c.lineWidth=.04;c.strokeStyle='#5ae0e0';c.stroke();line(c,'#fff',.04,[[q*.29-.1,.04],[q*.29-.02,-.02]])}line(c,INK,.06,[[-.07,.13],[.07,.13]]);
 mouth(c,-.12,.54,.02,.58,.14,.52);line(c,'#5ae0e0',.05,[[.62,.36],[.66,.56],[.42,.66]]);circ(c,.4,.66,.05);fs(c,'#5ae0e0',.03)},
/* da xanh tái, tóc rối, quầng mắt, miệng khâu, lọ độc trên đầu */
galo(c,o){skin(c,'#c8dca0');
 blob(c,-.76,.3,[[-1.12,-.2,-.86,-.44],[-.9,-.8,-.52,-.66],[-.4,-1.06,-.08,-.76],[.24,-1.1,.44,-.7],[.86,-.86,.82,-.42],[1.1,-.2,.76,.3],[.66,.0,.5,-.1],[.36,.1,.16,-.2],[-.04,.06,-.24,-.16],[-.5,.1,-.76,.3]]);fs(c,'#4a6a2a',.055);line(c,'#8aba4a',.05,[[-.5,-.42],[-.3,-.62]]);line(c,'#8aba4a',.05,[[.3,-.5],[.5,-.52]]);
 for(const q of[-1,1]){c.beginPath();c.ellipse(q*.27,.2,.2,.19,0,0,T);c.fillStyle='rgba(90,40,120,.4)';c.fill()}eyes(c,o,.27,.17,.13,.13,'#d8e03a');brow(c,.28,-.05,.13,-.05,'#2a4014');
 line(c,INK,.05,[[-.28,.5],[-.1,.56],[.1,.56],[.28,.48]]);for(let i=-2;i<3;i++)line(c,INK,.035,[[i*.11,.48],[i*.11+.02,.62]])},
/* dạng thú: mõm dài, răng nhọn, mắt vàng */
galoB(c,o){blob(c,-.8,.1,[[-.9,-.8,0,-.82],[.9,-.8,.8,.1],[.72,.9,0,.92],[-.72,.9,-.8,.1]]);fs(c,'#5a9a2a',.055);
 for(let i=-1;i<2;i++)line(c,'#2f5a14',.08,[[i*.3,-.72],[i*.24,-.42]]);
 for(const q of[-1,1]){const x=q*.33;poly(c,[[x-.22,q*.1-.02],[x+.22,-q*.1-.02],[x+.16,.2],[x-.16,.2]]);c.fillStyle='#1a2a0a';c.fill();if(!o.blink){c.beginPath();c.ellipse(x+(o.lx||0)*.05,.08,.12,.1,0,0,T);c.fillStyle=o.hurt?'#ff5a5a':'#ffe83a';c.fill();c.beginPath();c.ellipse(x+(o.lx||0)*.07,.08,.035,.09,0,0,T);c.fillStyle=INK;c.fill()}else line(c,'#ffe83a',.05,[[x-.1,.09],[x+.1,.09]])}
 blob(c,-.56,.36,[[0,.2,.56,.36],[.5,.84,0,.84],[-.5,.84,-.56,.36]]);fs(c,'#2a0f18',.05);for(let i=-3;i<4;i++){poly(c,[[i*.14-.06,.32],[i*.14+.06,.32],[i*.14,.52]]);c.fillStyle='#fff';c.fill()}for(let i=-2;i<3;i++){poly(c,[[i*.15-.06,.8],[i*.15+.06,.8],[i*.15,.62]]);c.fillStyle='#fff';c.fill()}},
/* mũ cao đen cài thược dược, nửa mặt che mạng, một mắt lộ */
dahlia(c,o){skin(c,'#f4dce4');
 blob(c,-.78,.7,[[-1.02,-.2,-.56,-.52],[0,-.72,.56,-.52],[1.02,-.2,.78,.7],[.62,.5,.6,.1],[.56,-.14,.3,-.2],[0,-.02,-.3,-.2],[-.56,-.14,-.6,.1],[-.62,.5,-.78,.7]]);fs(c,'#4a1a44',.055);line(c,'#a84a88',.05,[[.62,-.1],[.7,.36]]);
 eyes(c,o,.27,.16,.14,.14,'#d8347a');brow(c,.28,-.04,.13,.07,'#1c0c1c');poly(c,[[.34,.36],[.38,.44],[.34,.54],[.3,.44]]);c.fillStyle='#8a1a4a';c.fill();c.lineWidth=.08;c.lineCap='round';c.strokeStyle='#8a1a4a';c.beginPath();c.moveTo(-.1,.55);c.quadraticCurveTo(.02,.6,.14,.52);c.stroke();
 c.save();c.beginPath();c.moveTo(-.72,-.3);c.lineTo(.02,-.3);c.quadraticCurveTo(.0,.3,-.16,.62);c.quadraticCurveTo(-.5,.6,-.7,.3);c.closePath();c.fillStyle='rgba(24,8,26,.42)';c.fill();c.clip();c.lineWidth=.022;c.strokeStyle='rgba(230,150,200,.75)';c.beginPath();for(let i=-8;i<8;i++){c.moveTo(i*.13,-.4);c.lineTo(i*.13+1,.7);c.moveTo(i*.13,-.4);c.lineTo(i*.13-1,.7)}c.stroke();c.restore();
 c.save();c.translate(.06,-.42);c.rotate(.1);c.beginPath();c.moveTo(-.4,0);c.lineTo(-.36,-.62);c.quadraticCurveTo(0,-.72,.36,-.62);c.lineTo(.4,0);c.closePath();fs(c,'#3a1a42',.055);line(c,'#8a5a9a',.045,[[.26,-.56],[.29,-.24]]);c.fillStyle='#e04a98';c.fillRect(-.4,-.18,.8,.14);c.beginPath();c.ellipse(0,.02,.76,.15,0,0,T);fs(c,'#3a1a42',.055);c.restore();dahlia(c,-.36,-.6,.34,.2)},
/* chàng trai trẻ: mắt to, tóc vàng hồng rẽ mái, sao trên má, cười nhếch, mũ đội lệch */
luca(c,o){skin(c,'#ffe6d6');
 blob(c,-.7,.5,[[-1,.1,-.84,-.3],[-.7,-.8,0,-.82],[.7,-.8,.84,-.3],[1,.1,.72,.46],[.7,.2,.6,.0],[.5,-.06,.42,-.24],[.36,-.02,.1,.02],[.18,-.12,.14,-.24],[-.1,.0,-.4,.06],[-.3,-.06,-.32,-.16],[-.56,.0,-.6,.16],[-.62,.34,-.7,.5]]);fs(c,'#ffc48e',.05);line(c,'#fff2d8',.05,[[-.62,-.24],[-.42,-.46],[-.2,-.56]]);line(c,'#e89a62',.035,[[.42,-.24],[.36,-.4]]);line(c,'#e89a62',.035,[[-.32,-.16],[-.3,-.34]]);
 eyes(c,o,.27,.24,.16,.21,'#e8305a');brow(c,.28,-.03,.11,.035,'#c07a40');
 c.fillStyle='rgba(255,110,140,.4)';for(const q of[-1,1]){c.beginPath();c.ellipse(q*.45,.47,.09,.045,0,0,T);c.fill()}star9(c,-.42,.5,.1,-.2);
 c.beginPath();c.moveTo(-.1,.52);c.quadraticCurveTo(.08,.68,.22,.46);c.quadraticCurveTo(.06,.55,-.1,.52);c.closePath();fs(c,'#fff',.045);stageHat(c,.3,-.62,.62)},
/* Rối Đen: hình nhân vải tím đen, mắt cúc áo */
pup9(c,o){blob(c,-.66,.1,[[-.7,-.62,0,-.66],[.7,-.62,.66,.1],[.6,.74,0,.76],[-.6,.74,-.66,.1]]);fs(c,'#7a3a78',.05);for(const q of[-1,1]){circ(c,q*.27,.06,.15);fs(c,'#ffc8e8',.045);line(c,INK,.04,[[q*.27-.06,0],[q*.27+.06,.12]]);line(c,INK,.04,[[q*.27+.06,0],[q*.27-.06,.12]])}line(c,INK,.05,[[-.26,.42],[.26,.42]]);for(let i=-2;i<3;i++)line(c,INK,.035,[[i*.1,.34],[i*.1,.5]])}
});
Object.assign(B,{
jack(c,t){const k=Math.sin(t*3)*.05;poly(c,[[-.7,.5],[-1.24,.66+k],[-1.1,.9+k],[-.5,.84]]);fs(c,'#c83a2a',.055)},
clint(c,t){c.save();c.translate(.7,-.62);c.rotate(.72);c.beginPath();c.rect(-.1,-.62,.2,.92);fs(c,'#5a6478',.055);c.beginPath();c.rect(-.13,.2,.26,.34);fs(c,'#7a4a24',.055);line(c,INK,.04,[[0,-.6],[0,.18]]);c.restore()},
theron(c,t){const k=Math.sin(t*4)*.06;blob(c,-.1,-1.02,[[-.8,-1.3,-1.16,-.7+k],[-1.4,-.1+k,-1.12,.42+k],[-1.02,-.1,-.7,-.4]]);fs(c,'#d8382a',.055);line(c,'#ff7a5a',.05,[[-.62,-.96],[-1,-.56+k],[-1.1,-.1+k]])},
caelus(c,t){for(let i=0;i<2;i++){c.save();c.rotate(t*(i?-1.1:.8)+i);c.scale(1,.34);c.beginPath();c.arc(0,0,1.32,0,T);c.lineWidth=.07;c.strokeStyle=INK;c.stroke();c.lineWidth=.035;c.strokeStyle='#5ae0e0';c.stroke();c.restore();const a=t*(i?-2:1.6)+i*2;circ(c,Math.cos(a)*1.2,Math.sin(a)*.8,.08);fs(c,'#fff',.04)}},
galo(c,t){const k=Math.sin(t*5)*.03;c.save();c.translate(.86,-.66);c.rotate(.5+k);c.beginPath();c.rect(-.09,-.42,.18,.2);fs(c,'#d8c8a0',.045);blob(c,-.1,-.24,[[-.3,.0,-.26,.2],[0,.42,.26,.2],[.3,.0,.1,-.24]]);fs(c,'#b0ff5a',.055);circ(c,-.04,.08,.05);c.fillStyle='#fff';c.fill();c.restore()},
galoB(c,t){const k=Math.sin(t*8)*.05;for(const q of[-1,1]){poly(c,[[q*.34,-.8],[q*.74,-1.4+k],[q*.86,-.48]]);fs(c,'#3a6a1a',.055)}blob(c,-.6,.6,[[-1.3,.8,-1.5,.2+k*3],[-1.36,1.1,-.4,.92]]);fs(c,'#3a6a1a',.055)},
dahlia(c,t){const k=Math.sin(t*2.6)*.05;for(const q of[-1,1])line(c,'rgba(232,150,205,.9)',.03,[[q*.6,.5],[q*1.02,.72+k],[q*1.18,1.1+k]]);blob(c,.5,-.3,[[1.2,-.1,1.16,.66+k],[.9,.5,.7,.6]]);fs(c,'#4a1a44',.055)},
luca(c,t){const k=Math.sin(t*3)*.05;blob(c,-.6,.2,[[-1.36,.3,-1.3,1+k],[-.8,1.16,0,1.02],[.8,1.16,1.3,1-k],[1.36,.3,.6,.2]]);fs(c,'#b01a3a',.055);line(c,'#ffd23f',.05,[[-1.2,.92+k],[-.6,1],[0,.98]])}
});
/* Alice cài đóa hồng đỏ của Luca trên tóc */
{const a0=D.alice;D.alice=D.decoy=(c,o)=>{a0(c,o);rose(c,-.56,-.3,.15)}}
const h0=G.HEROES;Object.defineProperty(h0,'galoB',{value:Object.assign({},h0.galo,{name:'Galo',c1:'#a0e04a',c2:'#1f3310'}),configurable:true});
})(globalThis);
