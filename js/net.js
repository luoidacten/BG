/* Kết nối server.py; tự nối lại khi rớt mạng (điện thoại khóa màn hình, đổi Wi-Fi/4G). Đổi server: ?server=wss://... */
/* Máy chủ online khi game chạy trên GitHub Pages (Pages không chạy được Python). Để trống = đấu trực tiếp hai máy (peer.js). Có máy chủ rồi thì điền, ví dụ 'wss://bg-bong-dau.onrender.com/ws'. */
const BG_SERVER='';
(function(G){'use strict';
let ws=null,token=null,seen=0,last={},until=0,name='',retry=0,turn=0,busy=false,quiet=false;const wait=ms=>new Promise(r=>setTimeout(r,ms));
let re=null,side=0,score=[0,0],fin=false;
const N=G.Net={on:null,none:()=>!location.host||!N.url(),
 /* không có máy chủ (hoặc thêm ?p2p=1): một trong hai máy làm máy chủ */
 p2p:()=>!!(G.Peer&&G.Peer.ok&&(N.none()||/[?&]p2p=1/.test(location.search))),
 url(){const q=new URLSearchParams(location.search).get('server');if(q&&/^wss?:\/\//.test(q))return q;if(location.hostname.endsWith('.github.io'))return BG_SERVER;return(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws'},
 open(ms){return new Promise((ok,no)=>{if(!location.host||!N.url())return no();let w;try{w=new WebSocket(N.url())}catch(e){return no(e)}
  const to=setTimeout(()=>{w.close();no()},ms||6000);w.onopen=()=>{clearTimeout(to);ws=w;ok()};w.onerror=()=>{clearTimeout(to);no()};
  N.wire(w)})},
 wire(w){w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
   if(m.n){if(m.n<=seen)return;seen=m.n}
   if(m.t==='match'){token=m.token;re=m.re||null;side=m.side;score=[0,0]}if(m.t==='scored')score=m.score;if(m.t==='over'){token=null;last={}}if(m.t==='over'||m.t==='err')fin=true;
   if(m.t==='resumed'){until=0;for(const k in last)N.raw(last[k])}
   if(m.t==='lost'){token=null;until=0;N.emit({t:'closed'});return}N.emit(m)};
  w.onclose=()=>{if(ws!==w)return;ws=null;if(token){until=performance.now()+24000;N.emit({t:'relink'});N.again()}else if(!N.p2p())N.emit({t:'closed'});else if(!fin)N.emit({t:'err',m:'Đối thủ vừa rời đi. Bấm tìm lại nhé.'})}},
 take(w){ws=w;N.wire(w)},
 again(){clearTimeout(retry);if(ws||!token||busy)return;if(performance.now()>until||(N.p2p()&&!re)){token=null;if(N.p2p()&&quiet&&navigator.onLine){last={};N.emit({t:'over',w:side,why:'quit',score})}else N.emit({t:'closed'});return}
  if(N.p2p()){busy=true;G.Peer.dial(re).then(L=>{busy=false;if(!token){L.close();return}N.take(L);N.raw({t:'resume',token,seen})}).catch(e=>{busy=false;quiet=e.message==='quiet';retry=setTimeout(N.again,800)});return}
  N.open().then(()=>N.raw({t:'resume',token,seen})).catch(()=>{retry=setTimeout(N.again,1200)})},
 /* máy chủ miễn phí ngủ khi vắng người và cần khoảng 1 phút để dậy: thử lại tới 100 giây, báo cho người chơi biết */
 far:()=>N.url().startsWith('wss:'),
 async connect(n){name=n;if(N.p2p())return;const me=++turn,end=performance.now()+(N.far()?100000:0);
  while(!ws||ws.readyState!==1)try{await N.open(N.far()?15000:6000)}catch(e){if(me!==turn||performance.now()>end)throw e;N.emit({t:'waking'});await wait(2000);if(me!==turn)throw e}
  N.raw({t:'hello',name})},
 stop(){turn++;if(N.p2p())G.Peer.stop()},
 start(m){token=null;seen=0;last={};fin=false;if(N.p2p()){const o=ws;ws=null;if(o)o.close();G.Peer.start(m,name,N.take,N.emit)}else N.raw(m)},
 emit(m){if(N.on)N.on(m)},raw(m){if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))},
 /* tin của vòng hiện tại được nhớ lại, gửi bù sau khi nối lại; server tự bỏ bản trùng */
 send(m){if(m.t==='ball')last={ball:m};else if(m.t==='result')last.result=m;N.raw(m)}};
/* mở lại màn hình: kiểm tra kết nối ngay thay vì chờ */
/* gọi dậy ngay khi mở game; đang nối thì báo còn sống mỗi phút để máy chủ không ngủ giữa chừng */
if(!N.p2p()&&location.host&&N.far())fetch(N.url().replace(/^wss/,'https').replace(/\/ws$/,'/health'),{mode:'no-cors',cache:'no-store'}).catch(()=>{});
setInterval(()=>N.raw({t:'ping'}),60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token&&!ws){until=Math.max(until,performance.now()+8000);N.again()}});addEventListener('online',()=>N.again());
})(globalThis);
