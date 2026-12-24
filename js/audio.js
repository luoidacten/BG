/* Âm thanh: hiệu ứng tổng hợp theo lực đánh + nhạc nền CC0 (audio/CREDITS.md) */
(function(G){'use strict';
let ac,out,mus,sfx,noise,cur=null,want=null;const buf={},last={};
const FILES={hub:'audio/hub.mp3',shop:'audio/shop.mp3',battle:'audio/battle.ogg'},GAIN={hub:.5,shop:.5,battle:.55};
const A=G.Snd={music:.6,sound:.8,
 init(){if(ac){if(ac.state==='suspended')ac.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();const cp=ac.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;cp.connect(ac.destination);out=cp;
  mus=ac.createGain();sfx=ac.createGain();mus.connect(out);sfx.connect(out);A.vol();
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  if(want)A.play(want)},
 vol(){if(!ac)return;mus.gain.setTargetAtTime(A.music,ac.currentTime,.05);sfx.gain.setTargetAtTime(A.sound,ac.currentTime,.05)},
 async play(k){want=k;if(!ac||(cur&&cur.k===k))return;
  if(!buf[k])buf[k]=fetch(FILES[k]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(()=>{buf[k]=null;return null});
  const b=await buf[k];if(!b||want!==k||(cur&&cur.k===k))return;const t=ac.currentTime;
  if(cur){cur.g.gain.setTargetAtTime(0,t,.25);cur.s.stop(t+1.5)}
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(GAIN[k],t,.35);s.connect(g);g.connect(mus);s.start();cur={k,s,g}},
 duck(){if(!cur)return;const t=ac.currentTime,g=cur.g.gain;g.cancelScheduledValues(t);g.setTargetAtTime(GAIN[cur.k]*.25,t,.02);g.setTargetAtTime(GAIN[cur.k],t+.45,.3)}
};
const gate=(k,ms)=>{const n=performance.now();if(n-(last[k]||0)<ms)return true;last[k]=n;return false};
function tone(type,f0,f1,d,v,at=0){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(sfx);o.start(t);o.stop(t+d+.02)}
function hiss(type,f0,f1,d,v,at=0,q=1){const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(sfx);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const R=()=>.92+Math.random()*.16;
const S={
 hit(p=.5,n=0){const r=R();if(n>1){const f=392*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,n-2)]/12);tone('triangle',f,f*.99,.16,.13+p*.08);tone('sine',f*2,f*2,.1,.05)}tone('sine',(190-p*60)*r,42,.13+p*.12,.55+p*.4);hiss('bandpass',(2600-p*1100)*r,500,.06+p*.05,.35+p*.35,0,.8);tone('square',900*r,180,.025,.12+p*.1);if(p>.65){tone('sine',95,30,.32,.7);hiss('lowpass',900,120,.22,.4)}},
 wall(p=.3){tone('sine',(210+p*150)*R(),90,.1,.16+p*.2);tone('triangle',520*R(),260,.045,.06+p*.07)},
 boing(){tone('sine',150,520,.12,.4);tone('triangle',520,180,.22,.22,.1);tone('sine',300,90,.3,.35,.12)},stretch(){tone('sawtooth',90,310,.16,.07);tone('sine',180,620,.16,.16)},
 bell(){for(const[f,v]of[[660,.26],[1320,.14],[1762,.1],[2640,.05]])tone('sine',f,f*.995,.9,v)},drum(){tone('sine',170,60,.24,.5);tone('triangle',340,90,.09,.2)},ice(){for(const f of[2100,2790,3520])tone('sine',f*R(),f*.96,.22,.07);tone('triangle',900,1500,.1,.08)},steel(){tone('triangle',1500*R(),1400,.09,.09)},
 blade(){hiss('highpass',3000,7000,.09,.22);tone('triangle',1500*R(),2300,.1,.1);tone('sine',170,60,.1,.35)},
 arrow(){hiss('bandpass',1800,4200,.1,.16,0,3)},fire(){hiss('lowpass',500,1700,.2,.3)},
 pierce(){tone('triangle',700*R(),200,.07,.2);hiss('bandpass',3200,1200,.05,.25)},
 boom(){tone('sine',130,28,.42,.85);hiss('lowpass',1800,90,.38,.6)},
 big(){tone('sawtooth',90,24,.5,.35);tone('sine',110,24,.6,.9);hiss('lowpass',2600,70,.55,.75)},
 clang(){const r=R();tone('square',1900*r,1750,.16,.09);tone('triangle',2850*r,2700,.4,.16);tone('triangle',4100*r,3900,.28,.08);hiss('highpass',5000,8000,.08,.25)},
 roar(){tone('sawtooth',110,260,.35,.16);hiss('bandpass',400,1500,.4,.35,0,1.5)},
 cut(){hiss('highpass',4200*R(),7800,.06,.16);tone('triangle',2100*R(),1500,.04,.05)},
 slash(){hiss('bandpass',900,5200,.2,.5,0,1.2);tone('sawtooth',210*R(),50,.26,.26);tone('triangle',2400,1500,.22,.1,.05);tone('sine',90,28,.35,.7,.04)},
 bat(){tone('square',760*R(),330,.05,.3);tone('triangle',1240,620,.12,.35);hiss('bandpass',2400,700,.08,.5,0,.8);tone('sine',150,40,.2,.6)},
 whoosh(){hiss('bandpass',2600,420,.42,.5,0,1.6);tone('sine',620,150,.4,.12)},
 bite(){hiss('bandpass',1500,3200,.05,.4,0,2);hiss('lowpass',1200,240,.12,.4,.05);tone('square',170*R(),70,.1,.2)},
 sip(){tone('sine',240*R(),430,.09,.16);hiss('bandpass',600,1300,.08,.12,0,4)},
 zapp(){hiss('highpass',2600*R(),8200,.09,.3);tone('sawtooth',1500*R(),190,.09,.12);tone('square',90,60,.08,.12)},
 thunder(){hiss('lowpass',5200,90,.6,.8);tone('sawtooth',170,34,.45,.3);hiss('highpass',3200,9000,.12,.35);tone('sine',70,24,.7,.8,.04)},
 witch(){for(const[f,g]of[[196,185],[233,220],[294,139]])tone('sawtooth',f,g*.5,1.1,.09);tone('sine',120,26,1,.8);hiss('bandpass',5200,300,.8,.35,0,2);[2100,1660,1320,990].forEach((f,i)=>tone('triangle',f*R(),f*.9,.25,.08,i*.06))},
 glass(){for(let i=0;i<6;i++)tone('triangle',(2300+i*430)*R(),1500+i*200,.16,.07,i*.022);hiss('highpass',4200,9000,.16,.2)},
 stop(){tone('sine',1100,80,.5,.4);for(let i=0;i<4;i++)tone('square',1800,1700,.02,.12,.06+i*.13);hiss('bandpass',3000,200,.5,.3,0,3)},
 go(){tone('sine',90,900,.22,.35);hiss('bandpass',300,4200,.22,.35,0,2)},
 tock(){for(let i=0;i<3;i++)tone('square',i%2?1300:1700,1200,.025,.16,i*.16)},
 rew(){tone('sine',300,1400,.24,.2);tone('triangle',200,1900,.24,.1);hiss('bandpass',500,5200,.22,.18,0,4)},
 gun(){hiss('lowpass',4200,200,.12,.6);tone('square',300*R(),60,.07,.22);tone('sine',120,40,.12,.4)},
 ribbon(){hiss('bandpass',900,3600,.16,.25,0,3);tone('triangle',620,1240,.12,.14)},
 scythe(){hiss('bandpass',2200,6200,.16,.4,0,1.4);tone('triangle',1900*R(),700,.2,.13);tone('sine',140,45,.18,.4)},
 gsword(){tone('sine',120,26,.4,.8);hiss('bandpass',700,4200,.16,.5,0,1);tone('square',820*R(),760,.14,.07);tone('triangle',1640,1500,.34,.12)},
 chainp(){for(let i=0;i<5;i++)tone('square',(1500+i*160)*R(),900,.03,.09,i*.032);tone('sine',480,110,.2,.4)},
 ghosts(){for(const[f,g]of[[330,220],[392,262],[494,311]])tone('sine',f,g,.8,.12);hiss('bandpass',900,2600,.7,.18,0,5)},
 snap6(){tone('square',2300*R(),300,.06,.24);hiss('highpass',2600,7600,.14,.4);tone('triangle',3100,1400,.3,.12,.02);tone('sine',160,50,.16,.5)},
 stomp(){tone('sine',150,45,.2,.6);hiss('lowpass',900,200,.12,.35)},
 sniper(){hiss('lowpass',6500,140,.32,.8);tone('sawtooth',420,40,.16,.3);tone('sine',110,28,.3,.7);hiss('bandpass',2400,500,.5,.12,.08,2)},
 caw(){for(const a of[0,.13]){tone('sawtooth',880*R(),560,.1,.1,a);hiss('bandpass',1700,1100,.1,.2,a,5)}},
 laser(p=0){tone('sawtooth',(p?2600:2000)*R(),p?180:340,p?.2:.11,p?.16:.1);tone('sine',p?1300:980,120,.12,.2);if(p)hiss('highpass',3000,7000,.12,.2)},
 radar(){for(let i=0;i<3;i++)tone('sine',1320,1310,.16,.18-i*.05,i*.17)},
 bugle(n=0){[[523,784],[587,880],[440,659]][n].forEach((f,i)=>{tone('square',f,f*1.005,.13,.07,i*.1);tone('triangle',f,f,.18,.13,i*.1)})},
 rail(){tone('square',1500*R(),1420,.07,.09);tone('triangle',2300*R(),2200,.22,.12);tone('sine',180,70,.09,.3)},
 horn(){for(const f of[311,392,466]){tone('sawtooth',f,f*.99,.34,.07);tone('triangle',f,f,.4,.1)}hiss('bandpass',2400,1200,.4,.12,0,2)},
 tuva(){tone('sawtooth',147,196,.5,.15);tone('triangle',294,392,.5,.16);tone('sine',98,131,.55,.3);hiss('bandpass',500,900,.4,.1,0,3)},
 gallop(){for(const a of[0,.055,.13])tone('sine',(190-a*300)*R(),70,.05,.32,a);hiss('lowpass',800,240,.16,.16)},
 kazoo(){[523,659,587,784].forEach((f,i)=>{tone('sawtooth',f*R(),f*1.02,.09,.07,i*.075);tone('square',f*2,f*2,.07,.025,i*.075)})},
 bubble(){tone('sine',380*R(),1150,.09,.26);tone('sine',760*R(),1500,.06,.12,.05)},
 dice(){for(const a of[0,.05,.11,.19]){tone('triangle',(980-a*1500)*R(),420,.035,.16,a);hiss('highpass',3200,1800,.025,.14,a)}},
 shotgun(){hiss('lowpass',4200,120,.3,.75);tone('sawtooth',150,34,.2,.3);tone('sine',120,28,.32,.8);hiss('highpass',2600,1200,.05,.3)},
 scan(){tone('sine',980,1560,.1,.09);tone('sine',1960,2300,.07,.04,.08)},
 ray(){tone('sawtooth',1700,240,.3,.12);tone('sine',820,2400,.26,.16);hiss('bandpass',6200,1500,.28,.25,0,3)},
 fizz(){hiss('bandpass',3000,700,.22,.16,0,2);tone('sine',330,150,.18,.1)},
 bloom(){[330,415,494,622].forEach((f,i)=>tone('triangle',f,f*1.5,.34,.12,i*.03));tone('sine',150,40,.4,.6);hiss('bandpass',900,4200,.3,.25,0,1.4)},
 mech(){for(const a of[0,.07,.13]){tone('square',(520+a*2200)*R(),260,.035,.09,a);hiss('highpass',4200,2400,.03,.16,a)}tone('sawtooth',160,420,.13,.06,.04)},
 flame(){hiss('lowpass',500,2600,.75,.42);hiss('bandpass',900,1700,.6,.22,.05,1.2);tone('sawtooth',70,48,.6,.14)},
 slam(){tone('sine',150,34,.22,.7);hiss('lowpass',1300,160,.14,.5);tone('square',210,90,.06,.1)},
 steal(){tone('triangle',340,1080,.13,.18);tone('sine',1240,620,.12,.12,.1);hiss('bandpass',1800,5200,.14,.18,0,2)},
 spot(){tone('square',1900,1850,.025,.07);tone('triangle',784,790,.16,.12,.03);tone('triangle',1176,1180,.2,.09,.08)},
 cheer(){[523,659,784,1046].forEach((f,i)=>tone('square',f,f*1.01,.11,.06,i*.06));for(let i=0;i<7;i++)hiss('bandpass',(1300+i*160)*R(),1100,.035,.24,i*.055,2)},
 munch(){for(const a of[0,.09]){hiss('bandpass',1700,900,.045,.3,a,2);tone('triangle',320*R(),180,.05,.14,a)}},
 violin(){const f=[392,440,523,587][Math.random()*4|0];tone('sawtooth',f,f*1.01,.24,.07);tone('sawtooth',f*1.5,f*1.5,.2,.035);tone('sine',90,50,.14,.3)},
 guil(){hiss('highpass',2200,7600,.16,.4);tone('sawtooth',900,90,.16,.12);tone('sine',130,36,.24,.7,.1);tone('square',1400*R(),1300,.1,.09,.12)},
 sleep(){tone('sine',660,440,.3,.14);tone('sine',550,330,.4,.12,.18)},
 nt0(){tone('triangle',523,523,.32,.2);tone('sine',1046,1046,.2,.08)},nt1(){tone('triangle',659,659,.32,.2);tone('sine',1318,1318,.2,.08)},nt2(){tone('triangle',784,784,.32,.2);tone('sine',1568,1568,.2,.08)},
 song(){[523,659,784,1046].forEach((f,i)=>tone('triangle',f,f,.45,.17,i*.05))},
 swave(){tone('sine',330,150,.35,.4);tone('triangle',660,300,.3,.16);hiss('bandpass',700,2200,.25,.22,0,2)},
 ting(){tone('triangle',2200*R(),2180,.28,.1);tone('triangle',3300,3270,.2,.06)},
 block(){tone('square',1250*R(),1180,.12,.1);tone('triangle',2100,2000,.22,.15)},
 dash(){hiss('bandpass',500,2600,.18,.22,0,2)},charge(){tone('sine',280,900,.28,.09)},
 stun(){tone('triangle',1300,900,.1,.13);tone('triangle',1500,1000,.12,.12,.09)},
 heal(){tone('sine',660,880,.12,.07)},pick(){tone('triangle',880,890,.09,.14);tone('triangle',1318,1320,.14,.14,.07)},
 die(){tone('sine',150,22,.8,1);hiss('lowpass',3800,60,.7,.8);for(let i=0;i<5;i++)tone('triangle',1800-i*220*R(),500,.12,.12,.05+i*.045)},
 click(){tone('triangle',520,700,.05,.16)},pickEvo(){tone('triangle',620,940,.08,.18);tone('sine',200,120,.06,.2)},
 buy(){tone('square',990,1000,.05,.09);tone('square',1480,1490,.13,.09,.06)},no(){tone('square',190,140,.13,.12)},
 crank(){hiss('bandpass',1400,900,.05,.3,0,4);tone('triangle',300*R(),180,.05,.2)},
 pop(){tone('sine',240,900,.1,.4);hiss('highpass',1600,5000,.12,.3)},
 star(){[784,988,1175,1568].forEach((f,i)=>tone('triangle',f,f*1.01,.2,.13,i*.06))},
 bell(){for(const f of[620,1240,1870])tone('triangle',f,f*.99,.7,.16)},
 win(){[523,659,784,1047,1319].forEach((f,i)=>{tone('square',f,f,.2,.08,i*.1);tone('triangle',f,f,.35,.16,i*.1)})},
 lose(){[440,392,330,247].forEach((f,i)=>tone('triangle',f,f*.97,.32,.17,i*.16))}
};
const MIN={mech:90,flame:300,dice:90,shotgun:80,scan:120,ray:120,fizz:120,bloom:200,slam:150,steal:90,spot:200,cheer:400,hit:38,wall:60,blade:60,arrow:50,pierce:45,boom:90,heal:160,fire:60,dash:80,stun:120,block:60,clang:120,charge:80,cut:55,slash:120,bat:100,sip:110,ting:260,bite:120,whoosh:150,sleep:300,zapp:60,gun:55,ribbon:120,glass:120,thunder:200,steel:60,tock:200,rew:150,scythe:90,gsword:110,chainp:120,ghosts:400,snap6:120,stomp:100,sniper:120,caw:350,laser:55,radar:400,bugle:200,rail:90,horn:300,tuva:300,gallop:90,kazoo:250,bubble:70,munch:150,violin:180,guil:150};
A.sfx=(k,p,q)=>{if(!ac||ac.state!=='running'||A.sound<=0||gate(k,MIN[k]||20))return;S[k](p,q)};
addEventListener('pointerdown',()=>A.init());addEventListener('keydown',()=>A.init());
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else ac.resume()});
})(globalThis);
