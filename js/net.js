/* Kết nối server.py; tự nối lại khi rớt mạng (điện thoại khóa màn hình, đổi Wi-Fi/4G). Đổi server: ?server=wss://... */
/* Máy chủ online khi game chạy trên GitHub Pages (Pages không chạy được Python). Để trống = chưa có máy chủ. Có rồi thì điền, ví dụ 'wss://bg-bong-dau.onrender.com/ws'. */
const BG_SERVER='';
(function(G){'use strict';
let ws=null,token=null,seen=0,last={},until=0,name='',retry=0,turn=0;const wait=ms=>new Promise(r=>setTimeout(r,ms));
const N=G.Net={on:null,none:()=>!location.host||!N.url(),
 url(){const q=new URLSearchParams(location.search).get('server');if(q&&/^wss?:\/\//.test(q))return q;if(location.hostname.endsWith('.github.io'))return BG_SERVER;return(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws'},
 open(ms){return new Promise((ok,no)=>{if(!location.host||!N.url())return no();let w;try{w=new WebSocket(N.url())}catch(e){return no(e)}
  const to=setTimeout(()=>{w.close();no()},ms||6000);w.onopen=()=>{clearTimeout(to);ws=w;ok()};w.onerror=()=>{clearTimeout(to);no()};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
   if(m.n){if(m.n<=seen)return;seen=m.n}
   if(m.t==='match')token=m.token;if(m.t==='over'){token=null;last={}}
   if(m.t==='resumed'){until=0;for(const k in last)N.raw(last[k])}
   if(m.t==='lost'){token=null;until=0;N.emit({t:'closed'});return}N.emit(m)};
  w.onclose=()=>{if(ws!==w)return;ws=null;if(token){until=performance.now()+24000;N.emit({t:'relink'});N.again()}else N.emit({t:'closed'})}})},
 again(){clearTimeout(retry);if(ws||!token)return;if(performance.now()>until){token=null;N.emit({t:'closed'});return}
  N.open().then(()=>N.raw({t:'resume',token,seen})).catch(()=>{retry=setTimeout(N.again,1200)})},
 /* máy chủ miễn phí ngủ khi vắng người và cần khoảng 1 phút để dậy: thử lại tới 100 giây, báo cho người chơi biết */
 far:()=>N.url().startsWith('wss:'),
 async connect(n){name=n;const me=++turn,end=performance.now()+(N.far()?100000:0);
  while(!ws||ws.readyState!==1)try{await N.open(N.far()?15000:6000)}catch(e){if(me!==turn||performance.now()>end)throw e;N.emit({t:'waking'});await wait(2000);if(me!==turn)throw e}
  N.raw({t:'hello',name})},
 stop(){turn++},
 start(m){token=null;seen=0;last={};N.raw(m)},
 emit(m){if(N.on)N.on(m)},raw(m){if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))},
 /* tin của vòng hiện tại được nhớ lại, gửi bù sau khi nối lại; server tự bỏ bản trùng */
 send(m){if(m.t==='ball')last={ball:m};else if(m.t==='result')last.result=m;N.raw(m)}};
/* mở lại màn hình: kiểm tra kết nối ngay thay vì chờ */
/* gọi dậy ngay khi mở game; đang nối thì báo còn sống mỗi phút để máy chủ không ngủ giữa chừng */
if(location.host&&N.far())fetch(N.url().replace(/^wss/,'https').replace(/\/ws$/,'/health'),{mode:'no-cors',cache:'no-store'}).catch(()=>{});
setInterval(()=>N.raw({t:'ping'}),60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token&&!ws){until=Math.max(until,performance.now()+8000);N.again()}});addEventListener('online',()=>N.again());
})(globalThis);
