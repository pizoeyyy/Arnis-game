// Two copies of the match joined by a bad connection: they must agree on everything.
const D=require('../js/duel.js'),B=require('../js/bout.js');let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'pass':'FAIL',n)};
let e=0;for(let i=0;i<2e5;i++){const x=(Math.random()-.5)*40,y=(Math.random()-.5)*8,z=(Math.random()-.5)*8;e=Math.max(e,Math.abs(B.trig.sin(x)-Math.sin(x)),Math.abs(B.trig.cos(x)-Math.cos(x)),Math.abs(B.trig.atan2(y,z)-Math.atan2(y,z)))}
ok(`own sin, cos and atan2 match the built-in ones (worst ${e.toExponential(1)})`,e<1e-12);
ok('atan2 on the axes',[[0,1],[0,-1],[1,0],[-1,0],[0,0]].every(([y,x])=>Math.abs(B.trig.atan2(y,x)-Math.atan2(y,x))<1e-15));
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647,ids=['jell','khelsy','cate','jello','ceejay','carl','vj','raf','thirdy','mj','jasmin'],SC={};
function player(r){let w=0,h=0,n=0;return d=>{if(--n<0){n=r()*30|0;w=[-1,0,1,1,1][r()*5|0];h=r()<.15}d.held=h;if(r()<.07)d.push(D.ACT[1+(r()*12|0)]);return w}}
// one way delay in frames, jitter, loss, and how much slower the second phone runs
function match(seed,{lag=3,jit=2,loss=.05,slow=0,delay=2,freeze=0}){const r=rng(seed),s=[{who:ids[seed%11],sc:1},{who:ids[(seed*3+1)%11],sc:.95}],d=[0,1].map(me=>D.create({me,id:7,sides:D.copy(s),delay})),pl=[player(rng(seed+11)),player(rng(seed+99))],wire=[],ev=[[],[]],G=[0,1].map(()=>B.create({}));let deep=0,stuck=0,ear=0,t=0,agree=true;
 for(;t<45000&&!(d[0].C.over&&d[1].C.over);t++){for(let i=wire.length-1;i>=0;i--)if(wire[i].at<=t){const w=wire.splice(i,1)[0];d[w.to].take(w.p)}
  for(const i of [0,1]){if(i&&slow&&t%slow===0)continue;if(i&&freeze&&t>600&&t<600+freeze)continue;
   if(!d[i].C.over){if(d[i].early())ear++;else{if(d[i].stuck())stuck++;const w=d[i].stuck()?0:pl[i](d[i]);for(const e of d[i].tick(w))ev[i].push(e);deep=Math.max(deep,d[i].guessed);const by=d[i].show(G[i]);if(i&&Math.abs(G[1].f[0].x+d[1].S.f[1].x)>1e-12)agree=false}}
   if(r()>loss)wire.push({at:t+Math.max(1,Math.round(lag+(r()-.3)*jit)),to:1-i,p:JSON.parse(JSON.stringify(d[i].packet()))})}}
 return{d,ev,G,deep,stuck,ear,t,agree}}
for(const [n,o] of Object.entries({'good Wi-Fi':{lag:1,jit:1,loss:0},'mobile data, 50 ms each way':{lag:3,jit:3,loss:.05},'poor signal, 130 ms each way, 20% lost':{lag:8,jit:8,loss:.2},'one phone 10% slower':{slow:10},'one phone frozen for 5 seconds':{freeze:300}})){let same=true,evs=true,views=true,over=0,deep=0,stuck=0,frames=0,badm=false,lens=[];
 for(let q=1;q<=12;q++){const m=match(q*37,o),[a,b]=m.d;same=same&&D.mark(a.C)===D.mark(b.C);evs=evs&&JSON.stringify(m.ev[0])===JSON.stringify(m.ev[1])&&m.ev[0].length>5;badm=badm||a.bad||b.bad;over+=!!(a.C.over&&b.C.over);deep=Math.max(deep,m.deep);stuck+=m.stuck;frames+=a.now;
  const [g,h]=m.G;views=views&&m.agree&&g.score[0]===h.score[1]&&g.score[1]===h.score[0]&&g.won[0]===h.won[1]&&g.won[1]===h.won[0]&&g.res.length===h.res.length&&g.log.length===h.log.length&&(!g.over||g.over.w<0||g.over.w===1-h.over.w)}
 ok(`${n}: same match on both phones, ${over} of 12 finished, guessed up to ${deep} frames, waited ${(100*stuck/frames).toFixed(1)}%`+(same&&evs&&views&&!badm?"":` [same ${same} events ${evs} views ${views} desync ${badm}]`),same&&evs&&views&&!badm&&over===12)}
// what is shown at once: every touch exactly once on each phone, wrong ones taken back, and shown before the other phone has confirmed it
for(const [n,lag] of [['50 ms',3],['130 ms',8]]){let sure=0,shown=0,undone=0,first=0,off=0;for(let q=1;q<=10;q++){const r=rng(q*53),d=[0,1].map(me=>D.create({me,id:7,sides:[{who:'jell',sc:1},{who:'vj',sc:.95}],delay:D.hold(lag*33)})),pl=[player(rng(q+5)),player(rng(q+77))],wire=[],c=[0,0],v=[0,0];
 for(let t=0;t<45000&&!(d[0].C.over&&d[1].C.over);t++){for(let i=wire.length-1;i>=0;i--)if(wire[i].at<=t){const w=wire.splice(i,1)[0];d[w.to].take(w.p)}
  for(const i of [0,1]){const x=d[i];if(!x.C.over&&!x.early()){const w=x.stuck()?0:pl[i](x),was=x.C.log.length,ev=x.tick(w).filter(e=>e.k==='point').length;c[i]+=ev;sure+=ev;for(const e of x.news){if(e.k==='point'){shown++;v[i]++;if(x.C.log.length<v[i])first++}if(e.k==='undo'&&e.was==='point'){undone++;v[i]--}}}
   if(r()>.05)wire.push({at:t+lag+(r()*3|0),to:1-i,p:JSON.parse(JSON.stringify(x.packet()))})}}
 for(const i of [0,1])if(c[i]!==v[i])off++}
 ok(`${n} away: ${sure} touches, ${first} shown before they were confirmed, ${undone} taken back, none missing or doubled`+(off?` [${off} wrong]`:''),!off&&first>sure*.7&&undone<sure*.05)}
{const [a,b]=match(5,{}).d;const c=D.create({me:0,id:1,sides:[{who:'jell',sc:1},{who:'vj',sc:1}],delay:2});c.take({m:1,s:2,i:[999],k:1,f:1,v:0,c:[0,0]});c.take({m:1,s:2,i:'x'});c.take({m:2,s:2,i:[1],k:3});c.take({});ok('nonsense from the other side is ignored',c.packet().k===2)}
{const mk=me=>D.create({me,id:1,sides:[{who:'jell',sc:1},{who:'vj',sc:me?1:1.01}],delay:2}),a=mk(0),b=mk(1);for(let i=0;i<200;i++){a.tick(1);b.tick(1);a.take(b.packet());b.take(a.packet())}ok('two matches that differ are noticed on both sides',a.bad&&b.bad)}
// a press acts between two steps: its counter and its recovery are shown once on each phone, over a line with delay
{const s=[{who:'vj',sc:1},{who:'cate',sc:1}],d=[0,1].map(me=>D.create({me,id:9,sides:D.copy(s),delay:2})),wire=[],seen=[{},{}],real=[{},{}];let n=0;for(let t=0;t<9000;t++){for(let i=wire.length-1;i>=0;i--)if(wire[i].at<=t){const w=wire.splice(i,1)[0];d[w.to].take(w.p)}
 for(const i of [0,1]){const f=d[i].S.f[i],o=d[i].S.f[1-i];d[i].held=o.act==='longjump'||o.act==='abot';if(t%9===0){if(f.ctr>0)d[i].push('longjump');else if(f.act==='bounce'||f.slip>0)d[i].push('block');else if((t/9+i*7)%16===0)d[i].push('abot')}for(const e of d[i].tick(Math.abs(f.x-o.x)>1.7?1:0))real[i][e.k]=(real[i][e.k]||0)+1;for(const e of d[i].news)seen[i][e.k]=(seen[i][e.k]||0)+1;wire.push({at:t+3,to:1-i,p:d[i].packet()})}if(d[0].C.over)break}
 const c=real[0].counter||0,v=real[0].save||0,near=(a,b)=>a>=b&&a<=b*1.25+1;ok(`counters and recoveries are shown once on both phones (${c} and ${v}; shown ${seen.map(q=>(q.counter||0)+' and '+(q.save||0)).join(', ')})`,c>5&&v>2&&seen.every(q=>near(q.counter||0,c)&&near(q.save||0,v)))}
console.log(bad?bad+' failed':'all duel tests pass');process.exit(bad?1:0);
