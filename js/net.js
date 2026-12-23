/* Kết nối server.py; tự nối lại khi rớt mạng (điện thoại khóa màn hình, đổi Wi-Fi/4G). Đổi server: ?server=wss://... */
(function(G){'use strict';
let ws=null,token=null,seen=0,last={},until=0,name='',retry=0;
const N=G.Net={on:null,
 url(){const q=new URLSearchParams(location.search).get('server');if(q&&/^wss?:\/\//.test(q))return q;return(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws'},
 open(){return new Promise((ok,no)=>{if(!location.host)return no();let w;try{w=new WebSocket(N.url())}catch(e){return no(e)}
  const to=setTimeout(()=>{w.close();no()},6000);w.onopen=()=>{clearTimeout(to);ws=w;ok()};w.onerror=()=>{clearTimeout(to);no()};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
   if(m.n){if(m.n<=seen)return;seen=m.n}
   if(m.t==='match')token=m.token;if(m.t==='over'){token=null;last={}}
   if(m.t==='resumed'){until=0;for(const k in last)N.raw(last[k])}
   if(m.t==='lost'){token=null;until=0;N.emit({t:'closed'});return}N.emit(m)};
  w.onclose=()=>{if(ws!==w)return;ws=null;if(token){until=performance.now()+24000;N.emit({t:'relink'});N.again()}else N.emit({t:'closed'})}})},
 again(){clearTimeout(retry);if(ws||!token)return;if(performance.now()>until){token=null;N.emit({t:'closed'});return}
  N.open().then(()=>N.raw({t:'resume',token,seen})).catch(()=>{retry=setTimeout(N.again,1200)})},
 async connect(n){name=n;if(!ws||ws.readyState!==1)await N.open();N.raw({t:'hello',name})},
 start(m){token=null;seen=0;last={};N.raw(m)},
 emit(m){if(N.on)N.on(m)},raw(m){if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))},
 /* tin của vòng hiện tại được nhớ lại, gửi bù sau khi nối lại; server tự bỏ bản trùng */
 send(m){if(m.t==='ball')last={ball:m};else if(m.t==='result')last.result=m;N.raw(m)}};
/* mở lại màn hình: kiểm tra kết nối ngay thay vì chờ */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token&&!ws){until=Math.max(until,performance.now()+8000);N.again()}});addEventListener('online',()=>N.again());
})(globalThis);
