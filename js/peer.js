/* Đấu trực tiếp hai máy: máy vào trước (hoặc tạo phòng) kiêm luôn máy chủ, máy kia nối thẳng tới qua WebRTC.
   Dịch vụ công cộng PeerJS chỉ giới thiệu hai máy với nhau lúc đầu và lúc nối lại; tin trong trận không đi qua đó.
   Luật ghép trận và tính điểm dưới đây là bản dịch của server.py, sửa một bên thì sửa cả bên kia. */
(function(G){'use strict';
const q=new URLSearchParams(location.search),BROKER=/^wss?:\/\//.test(q.get('broker')||'')?q.get('broker'):'wss://0.peerjs.com/peerjs';
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],PRE='bgdau-';
const PREP=80,NEXT=50,WIN=3,GRACE=25,GOLD0=6,GOLD=8;
const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>'abcdefghjkmnpqrstuvwxyz23456789'[v%31]).join(''),wait=ms=>new Promise(r=>setTimeout(r,ms));
/* dấu phiên bản: hai máy khác số liệu tướng thì không ghép với nhau */
const VER=(()=>{let h=7;const s=JSON.stringify([G.ARENA,G.SPEED,G.BO,G.WITCH,G.HKEYS.map(k=>[k,G.HEROES[k].hp,G.HEROES[k].P]),G.WKEYS.concat('tzero').map(k=>[G.HEROES[k].hp,G.HEROES[k].P]),G.IKEYS.map(k=>[k,G.ITEMS[k].cost,G.ITEMS[k].st,G.ITEMS[k].P])]);for(let i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;return(h>>>0).toString(36)})();
/* ---- người giới thiệu ---- */
function broker(id){return new Promise((ok,no)=>{let w,beat;try{w=new WebSocket(`${BROKER}?key=peerjs&id=${id}&token=${rnd(10)}&version=1.5.4`)}catch(e){return no(e)}
 const B={id,on:null,close(){clearInterval(beat);clearTimeout(to);B.on=null;w.close()},send(type,dst,cid,sdp){if(w.readyState===1)w.send(JSON.stringify({type,dst,payload:{sdp:{type:sdp.type,sdp:sdp.sdp},type:'data',connectionId:cid,label:cid,reliable:true,serialization:'json',browser:'chrome'}}))}};
 const to=setTimeout(()=>{w.close();no(Error('net'))},9000);
 w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(m.type==='OPEN'){clearTimeout(to);beat=setInterval(()=>w.readyState===1&&w.send('{"type":"HEARTBEAT"}'),5000);ok(B)}else if(m.type==='ID-TAKEN'){clearTimeout(to);w.close();no(Error('taken'))}else if(B.on)B.on(m)};
 w.onclose=w.onerror=()=>{clearTimeout(to);clearInterval(beat);if(B.lost)B.lost();no(Error('net'))}})}
/* ---- đường nối thẳng, bọc lại cho giống WebSocket ---- */
const lines=new Set();addEventListener('pagehide',e=>{if(!e.persisted)for(const l of lines)l.close()});
function line(pc,dc){let off=0;const L={get readyState(){return dc.readyState==='open'?1:3},onmessage:null,onclose:null,send(s){if(dc.readyState==='open')dc.send(s)},close(){try{dc.close();pc.close()}catch(e){}end()}};
 const end=()=>{if(!lines.delete(L))return;clearTimeout(off);try{pc.close()}catch(e){}if(L.onclose)L.onclose()};lines.add(L);
 dc.onmessage=e=>{if(typeof e.data==='string'&&e.data.length<20000&&L.onmessage)L.onmessage(e)};dc.onclose=end;
 pc.oniceconnectionstatechange=()=>{const s=pc.iceConnectionState;clearTimeout(off);if(s==='failed'||s==='closed')end();else if(s==='disconnected')off=setTimeout(end,4000)};return L}
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
/* máy khách gọi tới máy chủ. Lỗi: 'net' = không tới được người giới thiệu, 'quiet' = máy kia không trả lời, 'p2p' = trả lời rồi mà mạng hai bên không nối thẳng được */
async function dial(id){const B=await broker(PRE+'g-'+rnd(16)),pc=new RTCPeerConnection({iceServers:ICE}),cid='dc_'+rnd(12),dc=pc.createDataChannel('bg');let heard=false;
 try{await pc.setLocalDescription(await pc.createOffer());await gathered(pc);
  await new Promise((ok,no)=>{let t=setTimeout(()=>no(Error('quiet')),9000);dc.onopen=()=>{clearTimeout(t);ok()};
   B.on=m=>{if(m.type==='EXPIRE'&&!heard){clearTimeout(t);no(Error('quiet'))}if(m.type!=='ANSWER'||heard||!m.payload||m.payload.connectionId!==cid)return;heard=true;clearTimeout(t);t=setTimeout(()=>no(Error('p2p')),14000);pc.setRemoteDescription(m.payload.sdp).catch(no)};B.send('OFFER',id,cid,pc.localDescription)});
  return line(pc,dc)}catch(e){pc.close();throw e}finally{B.close()}}
/* máy chủ trả lời lời gọi */
async function answer(B,m,got){const p=m.payload;if(m.type!=='OFFER'||!p||!p.sdp||typeof m.src!=='string')return;const pc=new RTCPeerConnection({iceServers:ICE}),t=setTimeout(()=>{if(pc.connectionState!=='connected')pc.close()},16000);
 pc.ondatachannel=e=>{const dc=e.channel,go=()=>{clearTimeout(t);got(line(pc,dc))};if(dc.readyState==='open')go();else dc.onopen=go};
 try{await pc.setRemoteDescription(p.sdp);await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);B.send('ANSWER',m.src,p.connectionId,pc.localDescription)}catch(e){pc.close()}}
/* ================= phần máy chủ (dịch từ server.py) ================= */
const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
function validBall(b,r){if(!b||typeof b!=='object'||!int(b.aim,3600)||typeof b.h!=='string'||!G.HKEYS.includes(b.h)||!Array.isArray(b.ev)||b.ev.length!==3||!b.ev.every(x=>int(x,3)))return null;const it=b.items;
 if(!Array.isArray(it)||it.length>G.MAX_ITEMS||!it.every(x=>typeof x==='string'&&G.IKEYS.includes(x))||new Set(it).size!==it.length||it.reduce((s,x)=>s+G.ITEMS[x].cost,0)>GOLD0+GOLD*(r-1)||it.filter(x=>G.ITEMS[x].leg).length>(r>=G.LEG_ROUND?1:0))return null;return{h:b.h,ev:b.ev.slice(),items:it.slice(),aim:b.aim}}
const validState=s=>s&&typeof s==='object'&&typeof s.hp==='number'&&s.hp>0&&s.hp<=400?{hp:s.hp,used:s.used===true,phx:s.phx===true}:null;
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N}_ \-]/gu,'').slice(0,14).trim()||'Khách';
class Seat{constructor(name,link){this.name=name;this.link=link;this.token=rnd(24);this.log=[];this.gone=0}
 raw(m){if(this.link)this.link.send(JSON.stringify(m))}
 send(m){m.n=this.log.length+1;this.log.push(m);this.raw(m)}}
class Match{
 constructor(a,b,re,done){this.p=[a,b];this.score=[0,0];this.round=0;this.live=[null,null];this.dead=[[],[]];this.over=false;this.timer=0;this.done=done;this.balls=[null,null];this.res=[null,null];
  [a,b].forEach((p,i)=>p.send({t:'match',side:i,foe:this.p[1-i].name,token:p.token,re}));this.prep()}
 both(m){for(const p of this.p)p.send({...m})}
 arm(s,fn){clearTimeout(this.timer);this.timer=setTimeout(fn,s*1000)}
 prep(){this.round++;this.balls=[null,null];this.res=[null,null];const sec=this.round===1?PREP:NEXT;this.both({t:'prep',round:this.round,sec,score:this.score.slice()});
  this.arm(sec+12,()=>{const m=[0,1].filter(i=>!this.balls[i]);if(m.length)this.finish(m.length===2?-1:1-m[0],'timeout')})}
 recv(i,m){if(this.over||!m)return;if(m.t==='ball')this.ball(i,m.ball,m.round);else if(m.t==='result')this.result(i,m);else if(m.t==='quit')this.finish(1-i,'quit')}
 ball(i,x,r){if(r!==this.round||this.balls[i])return;const b=validBall(x,r),L=this.live[i];if(!b||this.dead[i].includes(b.h))return;if(L){if(b.h!==L.h)return;Object.assign(b,L)}this.balls[i]=b;this.p[1-i].send({t:'foeready'});
  if(this.balls[0]&&this.balls[1]){this.both({t:'fight',seed:crypto.getRandomValues(new Uint32Array(1))[0],balls:this.balls,round:r});this.arm(150,()=>{const g=this.res.find(Boolean);g?this.settle(g.w,g.s):this.finish(-1,'timeout')})}}
 result(i,m){if(m.round!==this.round||!this.balls[0]||!this.balls[1]||this.res[i]||![-1,0,1].includes(m.w))return;const s=validState(m.s);if(m.w>=0&&!s)return;this.res[i]={w:m.w,h:String(m.h).slice(0,60),s:m.w>=0?s:null};
  const[a,b]=this.res;if(a&&b)this.settle(a.w,a.s,JSON.stringify(a)!==JSON.stringify(b))}
 settle(w,s,desync){desync=!!desync;if(desync)w=-1;else for(const i of[0,1]){const b=this.balls[i];if(i===w)this.live[i]={h:b.h,ev:b.ev,...s};else{this.live[i]=null;this.dead[i].push(b.h);this.score[1-i]++}}
  this.both({t:'scored',w,score:this.score.slice(),desync});const[a,b]=this.score;if(Math.max(a,b)>=WIN||this.round>=9)this.finish(a===b?-1:b>a?1:0,'score');else this.prep()}
 finish(w,why){if(this.over)return;this.over=true;clearTimeout(this.timer);for(const p of this.p)clearTimeout(p.gone);this.both({t:'over',w,why,score:this.score.slice()});this.done()}
 drop(i){if(this.over)return;const p=this.p[i];p.link=null;this.p[1-i].send({t:'foegone',sec:GRACE});clearTimeout(p.gone);p.gone=setTimeout(()=>this.finish(1-i,'quit'),GRACE*1000)}
 back(i,link,seen){const p=this.p[i],old=p.link;clearTimeout(p.gone);if(p.gone&&!this.over)this.p[1-i].send({t:'foeback'});p.gone=0;p.link=link;if(old&&old!==link){old.onclose=null;old.close()}p.raw({t:'resumed'});for(const m of p.log.slice(seen))p.raw(m)}
}
/* mở cửa chờ khách ở địa chỉ B; có khách thì mở trận. attach(link): đưa đầu nối của chính máy này cho net.js */
function host(S,B,name,attach,emit){let match=null,busy=0;S.close=()=>{B&&B.close();S.priv&&S.priv.close()};
 const mine={readyState:1,onmessage:null,onclose:null,send(s){const m=JSON.parse(s);setTimeout(()=>{if(match)match.recv(0,m)},0)},close(){}};
 const me={send:s=>setTimeout(()=>mine.onmessage&&mine.onmessage({data:s}),0)};
 const wire=L=>{let seat=-1;L.onclose=()=>{if(seat===1&&match&&match.p[1].link===L)match.drop(1)};
  L.onmessage=async e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(!m||typeof m!=='object')return;
   if(m.t==='hello'&&!match&&seat<0&&!S.dead){if(m.v!==VER){L.send(JSON.stringify({t:'err',m:'Hai máy đang ở hai phiên bản khác nhau. Cả hai tải lại trang rồi thử lại.'}));return}
    seat=1;S.busy=true;const re=PRE+'m-'+rnd(16);try{S.priv=await broker(re);S.priv.on=x=>answer(S.priv,x,wire)}catch(_){S.priv=null}
    if(S.dead||match||L.readyState!==1){if(S.priv)S.priv.close();S.busy=false;L.close();return}
    B.close();B=null;S.on=true;attach(mine);match=new Match(new Seat(cleanName(name),me),new Seat(cleanName(m.name),L),S.priv?re:null,()=>setTimeout(()=>{S.priv&&S.priv.close();for(const p of match.p)if(p.link&&p.link.close)p.link.close()},GRACE*1000))}
   else if(m.t==='resume'&&match&&m.token===match.p[1].token&&int(m.seen,1e6)){seat=1;match.back(1,L,m.seen)}
   else if(m.t==='resume')L.send('{"t":"lost"}');
   else if(seat===1&&match&&match.p[1].link===L)match.recv(1,m)}};
 B.on=m=>{if(m.type!=='OFFER'||performance.now()<busy||S.busy)return;busy=performance.now()+9000;answer(B,m,L=>{wire(L)})};
 B.lost=()=>{if(!S.on&&!S.dead){S.dead=true;emit({t:'err',m:'Mất mạng khi đang chờ. Thử lại nhé.'})}}}
let cur=null;
const stop=()=>{if(cur&&!cur.on){cur.dead=true;if(cur.close)cur.close()}cur=null};
/* m: {t:'queue'|'create'|'join',code} */
async function start(m,name,attach,emit){stop();const S=cur={};const err=t=>{if(!S.dead){S.dead=true;emit({t:'err',m:t})}},NET='Không có mạng, hoặc dịch vụ ghép trận đang bận. Thử lại sau ít phút.',P2P='Thấy đối thủ rồi nhưng mạng hai bên không cho nối thẳng. Thử cùng Wi-Fi, hoặc đổi giữa Wi-Fi và 4G.';
 const join=async id=>{const L=await dial(id);if(S.dead){L.close();return}S.on=true;attach(L);L.send(JSON.stringify({t:'hello',name,v:VER}))};
 const open=async(id,say)=>{const B=await broker(id);if(S.dead){B.close();return}host(S,B,name,attach,emit);emit(say)};
 try{
  if(m.t==='create'){const c=rnd(5).toUpperCase();return await open(PRE+'r-'+c.toLowerCase(),{t:'room',code:c})}
  if(m.t==='join'){const c=String(m.code).toLowerCase().replace(/[^a-z0-9]/g,''),id=PRE+'r-'+c;let there=false;try{(await broker(id)).close()}catch(e){if(e.message!=='taken')throw e;there=true}if(!there||c.length!==5)return err('Không tìm thấy phòng này');emit({t:'dial'});return await join(id)}
  /* ghép ngẫu nhiên: ai giữ được tên sảnh thì làm máy chủ, người đến sau gọi vào */
  const id=PRE+'q-'+VER;for(let i=0;!S.dead;i++){try{return await open(id,{t:'queued'})}catch(e){if(e.message!=='taken')throw e}
   if(S.dead)return;emit({t:'dial'});try{return await join(id)}catch(e){if(e.message==='net')throw e;if(e.message==='p2p'&&i>1)return err(P2P)}await wait(600+Math.random()*1500)}
 }catch(e){err(e.message==='p2p'?P2P:e.message==='quiet'?'Máy tạo phòng không trả lời. Bảo bạn mình mở lại màn hình chờ rồi thử lại.':NET)}}
G.Peer={ok:typeof RTCPeerConnection==='function',start,stop,dial,VER,validBall,Match,Seat};
})(globalThis);
