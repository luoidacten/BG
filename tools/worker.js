importScripts('../js/heroes.js','../js/heroes3.js','../js/heroes5.js','../js/heroes6.js','../js/heroes8.js','../js/heroes9.js','../js/heroesw.js','../js/items.js','../js/sim.js','../js/sim3.js','../js/sim5.js','../js/sim6.js','../js/sim8.js','../js/simw.js','../js/sim9.js','../js/simr.js');
// Chạy n trận 1v1 ngẫu nhiên, trả về thắng/thua theo tướng và theo từng tiến hóa
onmessage=m=>{const{n,seed,P,mix,only}=m.data;if(P)for(const h in P)Object.assign(HEROES[h],P[h].H||{}),Object.assign(HEROES[h].P,P[h].P||{});
 let s=seed;const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},out={h:{},v:{},e:{},t:[],draw:0,left:0,n:0,mm:0};
 const mk=l=>{const h=l?l[Math.floor(r()*l.length)]:HKEYS[Math.floor(r()*HKEYS.length)],it=[];let k=IKEYS.filter(x=>works(h,x));if(mix)for(let i=0;i<mix;i++){const x=k.splice(Math.floor(r()*k.length),1)[0];it.push(x);if(ITEMS[x].leg)k=k.filter(y=>!ITEMS[y].leg)}return{h,ev:[0,0,0].map(()=>Math.floor(r()*3)),items:it,aim:Math.floor(r()*3600)}};
 const add=(o,k,w,d)=>{o[k]=o[k]||[0,0,0];o[k][0]+=w;o[k][1]++;o[k][2]+=d};
 for(let i=0;i<n;i++){const T=[mk(only),mk()],sd=Math.floor(r()*4e9),g=new Sim(sd,[T[0]],[T[1]]).run();out.n++;out.t.push(g.t);
  if(i%40===0){const q=new Sim(sd,[T[0]],[T[1]]).run();if(q.t!==g.t||q.winner!==g.winner||q.balls.some((b,j)=>b.hp!==g.balls[j].hp))out.mm++}
  if(g.winner<0){out.draw++;continue}if(g.winner===0)out.left++;
  T.forEach((b,t)=>{const o=T[1-t],w=g.winner===t?1:0,d=g.balls[t].done;for(const x of b.items)add(out.h,'~'+x,w,d);if(o.h===b.h)return;add(out.h,b.h,w,d);add(out.v,b.h+'>'+o.h,w,d);b.ev.forEach((v,x)=>add(out.e,b.h+' '+'ABC'[x]+(v+1),w,d))})}
 postMessage(out)};
