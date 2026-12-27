// Two players, two phones, one match. Both run the same rules and send each other only their button presses.
// C is the match as far as both players' presses are known. S is C carried on to now by guessing that the rival keeps doing what they were doing.
// When the real presses arrive, S is rebuilt from C, so a wrong guess corrects itself within a frame.
const Duel=(()=>{
const B=typeof Bout!=='undefined'?Bout:require('./bout.js');
const ACT=['','kamay','abot','dukot','longjump','bagsak','block','backstep','skip','up','down','kamay+','dukot+','abot+','extended','extended+'];
const AHEAD=15,CHECK=60; // most frames we guess ahead; how often both sides compare notes
// one number a frame: walking back or forward, block held, which button, and walking round them (1 up, 2 down)
const NONE=1,pack=(walk,held,a,round=0)=>(walk+1)|(held?4:0)|a<<3|(round<0?1:round>0?2:0)<<8,valid=n=>Number.isInteger(n)&&n>=0&&(n&3)<3&&(n>>3&31)<ACT.length&&n>>8<3;
// frames to hold a press back before it acts, from the round trip in ms. Less feels quicker; more means the rival's moves appear with fewer frames missing
const hold=rtt=>rtt<160?1:rtt<260?2:3;
// frames the quick ways in (longjump, and longjump or abot out of a skip) land later, so that they can still be reacted to: what the line takes from whoever defends. Half the round trip, and half a frame until the next one is drawn
const slow=rtt=>Math.max(1,Math.min(7,Math.round((rtt||0)/33.3+.5)));
// what may be shown the moment the guess says so, and how many frames off it may be and still count as the same one
const SOON=['point','clash','palo','counter','slip','miss','save','stale','link','tired','fwd','spent','empty'],NEAR=12;
const guess=n=>n&775; // keep walking or blocking, press nothing new
function press(G,i,n){const f=G.f[i],a=ACT[n>>3&31];f.walk=(n&3)-1;f.wantBlock=!!(n&4);f.round=[0,-1,1][n>>8];if(!a)return;
 if(a==='up'||a==='down')B.act(G,i,'sidestep',{side:(a==='up'?-1:1)});else if(a.endsWith('+'))B.act(G,i,a.slice(0,-1),{swap:true});else B.act(G,i,a)}
const copy=o=>{if(o===null||typeof o!=='object')return o;if(Array.isArray(o))return o.map(copy);const r={};for(const k in o)r[k]=copy(o[k]);return r};
const mark=G=>{const s=JSON.stringify([G.f,G.score,G.won,G.rd,G.clock,G.phase,G.pt]);let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return h};
// me: 0 for the one who made the room, 1 for the guest. sides: what Bout.create takes for each. delay: frames between a press and its effect, slow: frames the quick attacks land later, both the same on both phones.
function create({me,id,sides,delay,slow=0}){
 const C=B.create({a:sides[0],b:sides[1],slow}),mine=Array(delay).fill(NONE),his=Array(delay).fill(NONE),queue=[],marks={},theirs={};
 let S=copy(C),now=0,known=0,acked=delay,rf=0,lead=0,rlead=0,since=0,lastHit=-99,bad=false,logged=0,soon=[];
 const kin=(e,f,free)=>{let b=null;for(const p of soon)if(p.id===e.k+e.by+(e.k==='palo'?e.n:'')&&!(free&&p.used)&&Math.abs(p.f-f)<=NEAR&&(!b||Math.abs(p.f-f)<Math.abs(b.f-f)))b=p;return b};
 const D={me,id,held:false,news:[], // news: what to show this frame. Hits are in it as soon as they are guessed, and once only; {k:'undo'} takes a wrong one back
  get S(){return S},get C(){return C},get now(){return now},get bad(){return bad},get guessed(){return now-known},
  push(a){if(queue.length<4)queue.push(ACT.indexOf(a));if(a==='abot'||a==='bagsak')lastHit=now;return true},
  fresh:()=>now-lastHit<=delay+11, // a strike that a flick or an arrow can still turn into another
  // running ahead of the other phone: wait one frame so both share the lag evenly
  early(){if(since>=12&&(lead-rlead)/2>.75){since=0;return true}return false},
  stuck:()=>now-his.length>=AHEAD,
  // one frame. Returns what is now certain to have happened.
  tick(walk,round=0){if(!D.stuck()){mine[now+delay]=pack(walk,D.held,queue.shift()||0,round);now++;since++;lead+=(now-rf-lead)*.1}
   const ev=[],news=D.news=[],n=C.over?known:Math.min(now,his.length);
   while(known<n&&!C.over){const ex=C.f.map(B.exposed);press(C,0,(me?his:mine)[known]);press(C,1,(me?mine:his)[known]);B.step(C);known++;for(const e of C.ev){const q={...e,pun:e.k==='point'&&!e.d&&ex[1-e.by]},p=kin(e,known);ev.push(q);if(p)soon.splice(soon.indexOf(p),1);else news.push(q)}if(known%CHECK===0){marks[known]=mark(C);compare(known)}}
   for(const p of soon)p.used=false;
   S=copy(C);const last=guess(his[his.length-1]);for(let k=known;k<now;k++){const h=k<his.length?his[k]:last;const ex=S.f.map(B.exposed);press(S,0,me?h:mine[k]);press(S,1,me?mine[k]:h);B.step(S);
    for(const e of S.ev)if(SOON.includes(e.k)){let p=kin(e,k+1,true);if(!p){p={id:e.k+e.by+(e.k==='palo'?e.n:''),k:e.k,by:e.by,f:k+1};soon.push(p);news.push({...e,pun:e.k==='point'&&!e.d&&ex[1-e.by],last:!!S.end})}p.used=true}}
   for(let k=soon.length-1;k>=0;k--)if(!soon[k].used){const p=soon.splice(k,1)[0];if(p.k==='point'||p.k==='clash')news.unshift({k:'undo',by:p.by,was:p.k})}
   return ev},
  // every packet repeats all presses the other side hasn't confirmed, so a lost one costs nothing
  packet(){const c=known-known%CHECK;return{t:'i',m:id,s:acked,i:mine.slice(acked,acked+90),k:his.length,f:now,v:Math.round(lead*10)/10,c:[c,marks[c]||0]}},
  take(p){if(p.m!==id||!Array.isArray(p.i)||!Number.isInteger(p.s)||p.s<0)return;for(let q=0;q<p.i.length&&q<90;q++)if(p.s+q===his.length){if(!valid(p.i[q]))return;his.push(p.i[q])}
   if(Number.isInteger(p.k))acked=Math.max(acked,Math.min(p.k,mine.length));if(p.f>rf){rf=p.f;rlead=+p.v||0}if(Array.isArray(p.c)&&p.c[0]>0){theirs[p.c[0]]=p.c[1];compare(p.c[0])}},
  // Copies the match into the game's own G, seen from this phone: you are always fighter 0, on the left. For the guest the court is turned half round.
  show(G){const w=k=>me&&(k===0||k===1)?1-k:k,by=e=>{const r={...e};if('by' in r)r.by=w(r.by);if(me&&r.k==='over')r.w=w(r.w);return r};
   for(const i of [0,1]){const s=S.f[me?1-i:i],f=G.f[i];for(const k in s)if(s[k]!==undefined&&k!=='sw')f[k]=s[k];if(me){f.x=-s.x;f.z=-s.z;f.h=s.h+(i?PI:-PI)}}
   for(const k of ['frame','clock','idle','phase','pt','sudden','why','clinch','rally','rd'])G[k]=S[k];
   // the end of a round is only a guess until both sides have it: until then the moment before it goes on
   if((S.over&&!C.over)||(S.phase==='round'&&C.phase!=='round')){G.phase=C.phase;G.why=C.why;if(C.phase==='halt')G.pt=C.pt+S.frame-C.frame}
   G.first=S.first&&by(S.first);
   const two=a=>me?[a[1],a[0]]:[...a];G.score=two(C.score);G.adv=w(C.adv);G.won=two(C.won);G.res=C.res.map(r=>({...r,w:w(r.w),score:two(r.score)}));G.end=C.end&&[w(C.end[0]),C.end[1]];G.over=C.over&&{...C.over,w:w(C.over.w)};
   // the log runs along with the guess, so whoever was hit reacts at once; an entry that stays the same stays the same object
   for(let k=logged;k<S.log.length;k++){const l={...S.log[k],by:w(S.log[k].by),score:two(S.log[k].score)},o=G.log[k];if(o&&o.by===l.by&&o.m===l.m)Object.assign(o,l);else G.log[k]=l}G.log.length=S.log.length;logged=C.log.length;
   return by}};
 const PI=Math.PI,compare=n=>{if(n in marks&&n in theirs&&marks[n]!==theirs[n])bad=true};
 return D}
return{create,hold,slow,ACT,pack,press,copy,mark,AHEAD}})();
if(typeof window!=='undefined')window.Duel=Duel;
if(typeof module!=='undefined')module.exports=Duel;
