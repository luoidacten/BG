importScripts('../js/heroes.js','../js/sim.js');
// Chạy n trận 3v3 ngẫu nhiên, trả về thắng/thua theo tướng và theo từng tiến hóa
onmessage=m=>{const{n,seed,P,mix}=m.data;if(P)for(const h in P)Object.assign(HEROES[h],P[h].H||{}),Object.assign(HEROES[h].P,P[h].P||{});
 let s=seed;const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},out={h:{},e:{},t:[],draw:0,left:0,n:0,mm:0};
 const team=()=>{const k=HKEYS.slice(),o=[];for(let i=0;i<3;i++)o.push({h:k.splice(Math.floor(r()*k.length),1)[0],ev:[0,0,0].map(()=>Math.floor(r()*3)),star:mix?1+Math.floor(r()*3):1,item:mix&&r()<.7?IKEYS[Math.floor(r()*IKEYS.length)]:null});return o};
 for(let i=0;i<n;i++){const A=team(),B=team(),sd=Math.floor(r()*4e9),g=new Sim(sd,A,B).run();out.n++;out.t.push(g.t);if(i%40===0){const q=new Sim(sd,A,B).run();if(q.t!==g.t||q.winner!==g.winner||q.balls.some((b,j)=>b.hp!==g.balls[j].hp))out.mm++}
  if(g.winner<0){out.draw++;continue}if(g.winner===0)out.left++;
  [A,B].forEach((T,ti)=>T.forEach((b,j)=>{const w=g.winner===ti?1:0,add=(o,k)=>{(o[k]=o[k]||[0,0,0]);o[k][0]+=w;o[k][1]++;o[k][2]+=g.balls[ti*3+j].done};add(out.h,b.h);if(mix){add(out.h,b.h+' '+b.star+'sao');add(out.h,'~'+b.item)}b.ev.forEach((v,x)=>add(out.e,b.h+' '+'ABC'[x]+(v+1)))}))}
 postMessage(out)};
