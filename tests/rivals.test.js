// The computer rivals: difficulty, what each of them gives away, and feints you can tell from the real thing. Split over processes, because it plays about a thousand matches.
const {fork}=require('child_process');global.Bout=require('../js/bout.js');const B=Bout,R=require('../js/rivals.js'),rng=s=>()=>{s=s*16807%2147483647;return s/2147483647},by=id=>R.LIST.find(r=>r.id===id);
if(process.argv[2]){const [,,lv,who]=process.argv;let w=0;for(const id of who.split(','))for(let k=1;k<=60;k++){const G=B.create({a:{who:id,sc:1},b:{who:'jello',sc:1}}),x=R.brain(R.level(by(id),lv),rng(k*7919)),y=R.brain(by('jello'),rng(k*104729));for(let n=0;G.phase!=='over'&&n<24000;n++){x(G,0);y(G,1);B.step(G)}if(G.over?.w===0)w++}process.send(w);return}
let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'pass':'FAIL',n)};
{const p=R.LIST[1],n=R.level(p,'normal');ok('Normal is the rival as written',['react','def','rate','save','ctr','read','pun'].every(k=>n[k]===p[k]));
 ok('every rival gives away an attack they really use',R.LIST.every(r=>r.atk[r.tell]&&r.sign))}
// you walk in and out and do nothing else; the rival attacks as they like
for(const lv of ['easy','normal','expert']){const T={},len=R.LEVELS.find(l=>l.id===lv).tell,A={jump:'longjump'};let real=[0,0],fake=[0,0],told=0,not=0,min=99,stray=0;
 for(const p of R.LIST)for(let k=1;k<=4;k++){const G=B.create({a:{who:'jello',sc:1},b:{who:p.id,sc:1}}),y=R.brain(R.level(p,lv),rng(k*104729)),go=A[p.tell]||p.tell;let t=0,pa='idle',L=null;for(let n=0;n<4200;n++){G.clock=6000;G.score=[0,0];G.f[1].st=100;G.f[0].walk=n%240<120?1:-1;y(G,1);const f=G.f[1];if(f.tell>0)t=f.tell;else if(f.act==='idle'&&t){t=0;stray++}
   if(f.act!==pa){if((f.act==='lunge'?f.t===0&&go==='longjump':f.act===go&&go!=='longjump')&&t){min=Math.min(min,t+1);told++}if(f.act==='lunge')L={r:null};if(pa==='lunge'&&L){const q=L.r?real:fake;q[f.act==='longjump'?0:1]++}t=0;pa=f.act}if(f.act==='lunge'&&f.t===2)L.r=!!f.real;B.step(G);if(f.act!==pa&&f.act==='longjump'&&pa==='lunge'){(L.r?real:fake)[0]++;pa='longjump'}}}
 ok(`${lv}: ${told} attacks announced, each at least ${min} frames ahead (${len} meant), ${stray} called off`,told>40&&min>=len-1);
 ok(`${lv}: a dash that looks real is real ${real[0]} times of ${real[0]+real[1]}, one that looks like a feint stays one ${fake[1]} of ${fake[0]+fake[1]}`,real[0]>30&&fake[1]>30&&real[0]/(real[0]+real[1])>.9&&fake[1]/(fake[0]+fake[1])>.9)}
// difficulty: the same rival wins more at each step up, with a seeded coin so the answer never wobbles
const jobs=R.LEVELS.flatMap((l,i)=>[['jell,cate',i],['khelsy,carl',i]].map(([w])=>[i,l.id,w])),wins=R.LEVELS.map(()=>0);let left=jobs.length;
const next=()=>{const j=jobs.shift();if(!j)return;const c=fork(__filename,[j[1],j[2]]);c.on('message',w=>wins[j[0]]+=w);c.on('exit',e=>{if(e)ok('a match crashed',false);if(--left)return next();ok('each difficulty wins more than the one below ('+R.LEVELS.map((l,i)=>l.n+' '+wins[i]+'/240').join(', ')+')',wins.every((w,i)=>!i||w>wins[i-1]));console.log(bad?'FAILED '+bad:'all good');process.exit(bad?1:0)})};
for(let i=0;i<4;i++)next();
