/* Kết nối server.py. Không có server (vd. GitHub Pages) → chỉ chơi với máy. Đổi server: ?server=wss://... */
(function(G){'use strict';
let ws=null;const N=G.Net={on:null,
 url(){const q=new URLSearchParams(location.search).get('server');if(q&&/^wss?:\/\//.test(q))return q;return(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws'},
 connect(name){return new Promise((ok,no)=>{if(ws&&ws.readyState===1){N.send({t:'hello',name});return ok()}
  if(!location.host)return no();let w;try{w=new WebSocket(N.url())}catch(e){return no(e)}const to=setTimeout(()=>{w.close();no()},6000);
  w.onopen=()=>{clearTimeout(to);ws=w;N.send({t:'hello',name});ok()};w.onerror=()=>{clearTimeout(to);no()};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(N.on)N.on(m)};w.onclose=()=>{if(ws===w){ws=null;if(N.on)N.on({t:'closed'})}}})},
 send(m){if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))},close(){const w=ws;ws=null;if(w)w.close()}};
})(globalThis);
