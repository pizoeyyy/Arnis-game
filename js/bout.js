// The match itself: no drawing. Metres and frames (60 per second). A touch anywhere scores a point.
const Bout=(()=>{
const FOOT=.27; // front foot ahead of the hips
// Two phones must get exactly the same answer from the same moves, and browsers round Math.sin and friends differently. These use only + - * / and sqrt.
const PI=Math.PI,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const sin=x=>{x-=2*PI*Math.round(x/(2*PI));if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const q=x*x;let t=x,r=x;for(let n=2;n<20;n+=2){t*=-q/(n*(n+1));r+=t}return r},cos=x=>sin(x+PI/2);
const atan=z=>{if(z>1)return PI/2-atan(1/z);if(z<-1)return -PI/2-atan(1/z);z/=1+Math.sqrt(1+z*z);z/=1+Math.sqrt(1+z*z);const q=z*z;let t=z,r=z;for(let n=3;n<24;n+=2){t*=-q;r+=t/n}return 4*r};
const atan2=(y,x)=>x>0?atan(y/x):x<0?(y<0?atan(y/x)-PI:atan(y/x)+PI):y>0?PI/2:y<0?-PI/2:0;
// Every distance in the rules below is written for a small fighter and multiplied by K, so the reach fits a real arm and a real stick.
const K=typeof KTEST==='undefined'?1.2:KTEST;
// s = frames before the stick is live, a = live frames, r = recovery, go = metres travelled, rc = hip distance at which it touches.
// Range rule of thumb: both arms and sticks out, and each tip reaches the other's hand (2.1 m between hips) is comfortably in range; the edge is a step further, 2.4 m. A skip first adds .45 m.
const MV={
 kamay:{n:'Kamay',s:11,a:3,r:23,go:.16,rc:1.60,at:'hand',low:0},
 abot:{n:'Abot',s:12,a:4,r:21,go:.42,rc:1.40,at:'head',low:0},
 dukot:{n:'Dukot',s:17,a:4,r:25,go:.33,rc:1.46,at:'foot',low:1},
 // The longjump is two taps. The first is a burst forward (lunge); alone, it's a feint. The second commits to the dash.
 lunge:{n:'Feint',len:28,go:.24,burst:8,from:3,to:18,free:8},
 longjump:{n:'Longjump',s:13,a:4,r:36,go:.74,far:1,rc:1.52,at:'head',low:0},
 // The extended longjump: a longjump with a doblete in it. A long wind-up, then one dash with two palos on the same line: the first on the way in, the second as they land (gap frames later, go2 further on), which is there for whoever stepped back.
 extended:{n:'Extended longjump',s:27,a:4,r:38,go:.68,go2:.60,chase:.56,gap:12,rc:1.52,at:'head',low:0},
 // Double tap forward: a hop that carries into an abot, a longjump or a block, no feint tap needed.
 // Into a dukot it slides in low and loads again on the spot (low frames), about as long as a plain dukot takes. With the hop in front of it there is still time to answer.
 skip:{n:'Skip',len:20,go:.46,mv:10,from:5,to:18,guard:2,low:18,into:['abot','dukot','longjump','block']},
 // Bagsak waits with the stick up and drops by itself on the helmet of whoever attacks into it.
 bagsak:{n:'Bagsak',s:4,a:20,r:44,out:8,slow:8,go:0,rc:1.22,catch:1.62,at:'head',low:0},
 // a third tap back while it's still going adds a second hop (go*far)
 // With the edge right behind (less than edge metres of mat) there is nowhere to step: both feet are pulled back to the edge and the head stays where it was.
 // From frame in to frame out a dukot finds no foot there; everything else lands as if they had stood still.
 backstep:{n:'Backstep',len:19,go:.62,mv:12,lean:.46,more:17,far:1.4,guard:4,edge:.35,in:3,out:21,tlen:25},sidestep:{n:'Sidestep',len:21,go:.62,mv:12},
 block:{n:'Block',s:2,tap:26,again:20,late:3},bounce:{n:'',len:30},stun:{n:'',len:9,push:20}};for(const a in MV)for(const k of ['go','go2','chase','rc','catch','edge'])if(MV[a][k])MV[a][k]*=K;
const SKIPC=1.6; // catching a strike in a skip costs this many times what a standing block does, on top of the hop
const CTR=46; // frames a counter stays open. A rally has no limit but stamina: each recovery costs more
// A block out of a backstep is the safest answer there is, so what comes after it is slow: the weight is still going back. It also costs more to raise (COST.bguard) and to catch with (SKIPC, as in a skip).
// For BB frames any counter it wins starts MV.block.late frames later; the dash itself is as fast as ever.
const BB=44;
// stamina: move costs follow the simulation's energy table. A tired fighter is slower and travels less; the ceiling drops over the match.
const COST={kamay:9,abot:11,dukot:11,longjump:15,counter:6,extended:25,lunge:6,bagsak:11,backstep:7,sidestep:8,skip:7,guard:4,bguard:8,low:23},TIRED=35;
// RULE: points that win a round, seconds in a round, rounds that win the bout
const ATK=['kamay','abot','dukot','longjump','extended','bagsak'],MAT=3.75*K,START=1.55*K,RULE={win:5,time:105,rounds:2};
const mk=(x,o)=>({x,z:0,h:x<0?0:Math.PI,act:'idle',t:0,walk:0,round:0,sc:1,quick:1,side:1,held:false,delay:0,step:0,buf:null,n:1,used:[],ctr:0,bb:0,cb:false,bt:0,dodge:0,dlow:false,tuck:false,far:0,lag:0,last:null,lastAt:-999,rep:0,paid:0,carry:0,skip:false,palo:0,gp:0,back:false,bk:0,owe:0,hs:0,fnt:0,slow:0,spent:0,past:false,gd:0,met:false,wu:0,shift:false,pad:0,chase:false,S1:0,run:0,dbl:false,d2:0,st:100,cap:100,up:1,drain:OWN[o?.who]?.drain||1,...o});
function create(o={}){const G={f:[mk(-START,o.a),mk(START,o.b)],score:[0,0],adv:-1,rd:1,won:[0,0],res:[],clock:RULE.time*60,idle:0,phase:'ready',pt:0,sudden:false,ev:[],log:[],frame:0,clinch:0,rally:0,over:null,lean:o.lean!==false,slow:o.slow||0};return G}
const dist=G=>hypot(G.f[1].x-G.f[0].x,G.f[1].z-G.f[0].z),gap=G=>dist(G)-FOOT*(G.f[0].sc+G.f[1].sc);
// Metres of mat straight behind them, and whether that is too little to step back at all.
const room=f=>{const c=-cos(f.h),s=-sin(f.h),q=(p,d)=>d>1e-6?(MAT-p)/d:d<-1e-6?(-MAT-p)/d:1e9;return Math.max(0,Math.min(q(f.x,c),q(f.z,s)))},cornered=f=>room(f)<MV.backstep.edge;
const free=f=>f.act==='idle'||f.act==='block',// Out of breath: nothing above TIRED, then it hits at once and grows to 1 on an empty bar.
 heavy=f=>f.st>=TIRED?0:.45+.55*(1-f.st/TIRED),spd=f=>f.quick*(f.up||1)*(1-.5*heavy(f));
// A tired arm has to be swung: frames of heaving back before the strike even starts, and as many again (HEAVE.r) to get the stick back afterwards.
const HEAVE={kamay:11,abot:13,dukot:13,longjump:11,extended:13,bagsak:7,r:15},tireUp=(f,h)=>{if(!h)return;const w=Math.round(HEAVE[f.act]*h);f.wu+=w;f.S+=w;if(f.S0)f.S0+=w;f.lag+=Math.round(HEAVE.r*h);if(f.act==='extended')f.gp=Math.round(6*h)};
const live=f=>{const m=MV[f.act];return ATK.includes(f.act)&&f.t>=f.S&&f.t<f.S+m.a};
const pay=(f,a,k=1)=>{const c=(COST[a]||0)*k*f.drain;f.st=Math.max(0,f.st-c);f.cap=Math.max(55,f.cap-c*.07)};
// a guard that met nothing takes a moment before it can go up again (MV.block.again), so nobody can sit behind block, block, block. One that stopped a strike is ready at once, and one that is held stays with them through a skip or a backstep
const set=(f,a)=>{if(f.act==='block'&&a!=='block'&&!f.met&&!(f.wantBlock&&(a==='skip'||a==='backstep')))f.gd=MV.block.again;if(a==='block')f.met=false;f.act=a;f.t=0;f.delay=0;f.hit=false;f.slip=0;f.lag=0;f.carry=0;f.skip=false;f.lt=0;f.palo=0;f.gp=0;f.back=false;f.owe=0;f.hs=0;f.slow=0;f.past=false;f.wu=0;f.shift=false;f.pad=0;f.S0=0;f.chase=false;f.run=0;f.dbl=false;f.d2=0;f.tuck=false};
const mixed=(G,f,a)=>{f.last=a;f.lastAt=G.frame;f.rep=0};
// A hand is only a target when its owner has put it out there: striking, recovering, faking, knocked open, or too tired to hold it up.
const open=f=>{const m=MV[f.act];if(f.slow&&f.t<f.slow)return true;if(f.st<20&&f.act!=='block')return true;if(f.act==='bounce'||f.act==='stun')return true;if(f.act==='lunge')return f.t>=9&&f.t<24;if(f.act==='bagsak')return f.t>=f.S+m.a;return ATK.includes(f.act)&&f.t>(f.act==='longjump'?3:f.act==='extended'&&f.palo<2?f.S-14:f.act==='extended'?0:f.act==='abot'?f.S-8:f.S-6)&&f.t<f.S+m.a+m.r-5};
// try to start a move; returns true if it began, otherwise remembers it for a few frames
// Strings: an attack that finds nothing can flow into a different one. Each link costs more, no move repeats, and a blocked arm can't continue.
const LINK=[1,1.5,2],need=(f,a)=>COST[a]*LINK[f.n]*f.drain;
const canLink=(f,a)=>ATK.includes(f.act)&&ATK.includes(a)&&a!=='extended'&&f.act!=='extended'&&f.act!=='bagsak'&&!f.hit&&f.n<LINK.length&&!f.used.includes(a)&&f.act!=='longjump',
 forward=f=>f.fnt>0;
// A longjump, either kind, is the end of an attack: they are stretched out flat. A block is all that comes out of it, and f.spent keeps that block from being a way round:
// no attack until the longjump would have been over. A block that stops something earns the next one.
const LONG=a=>a==='longjump'||a==='extended',OFFENCE=a=>ATK.includes(a)||a==='skip'||a==='lunge',
 spent=f=>f.spent>0||(f.act==='longjump'&&f.t>f.S+MV.longjump.a)||(f.act==='extended'&&f.palo===2&&f.t>f.S+MV.extended.a)||(f.act==='bounce'&&LONG(f.bm));
// Stances trade one thing for another. go: how far moves carry. s: frames added to the wind-up.
const STANCE={fwd:{go:{longjump:1.12,extended:1.08,skip:1.15,abot:1.25,lunge:1.15,backstep:.65},s:{longjump:-1,abot:-1,extended:-1},block:4},back:{go:{longjump:.8,extended:.85,skip:.85,abot:.7,lunge:.85,backstep:1.25},s:{longjump:2,abot:2,extended:2},block:0,save:.5}};
// How much further than usual a counter may dash, and how late a guard comes up after a strike that was stepped away from: the weight is out over the front foot.
const CHASE=.75,LATE=10;
// Every fighter's own stance comes first; leaning forward or back changes it further.
const OWN={jell:{go:{longjump:.92,extended:1.1,backstep:1.12},s:{extended:-4},block:-2,save:.5},jasmin:{go:{extended:1.06,abot:.94},s:{extended:-4,bagsak:-2,abot:1,kamay:1},catch:1.08,block:2},khelsy:{go:{longjump:1.07,backstep:.7},s:{longjump:-1},block:1},cate:{go:{abot:1.02},s:{abot:-1,kamay:2,bagsak:-1}},jello:{go:{kamay:1.2,skip:.8,longjump:.95},s:{kamay:-1}},ceejay:{go:{skip:1.18,backstep:1.12,longjump:1.12,abot:1.14}},carl:{go:{backstep:1.12,skip:.85},block:-1,save:.5},vj:{go:{abot:1.02},block:2},
 // Raf is quicker while he is behind on points. Thirdy's clean form costs him less. MJ's counter starts sooner.
 raf:{go:{abot:1.16,longjump:1.09,backstep:1},s:{extended:-1},behind:1.09},thirdy:{go:{skip:1.12,longjump:1.15,abot:1.2},s:{bagsak:-1,abot:-1},drain:.8},mj:{go:{backstep:1.06,abot:1.2,longjump:1.15},s:{kamay:-1,abot:-1},block:-2,ctr:-2}};
const goK=f=>(STANCE[f.stance]?.go[f.act]||1)*(OWN[f.who]?.go[f.act]||1),sK=(f,a)=>(STANCE[f.stance]?.s[a]||0)+(OWN[f.who]?.s?.[a]||0),blkS=f=>(f.skip?1:f.back?3:0)+f.slow+Math.round(5*heavy(f))+Math.max(0,MV.block.s+(STANCE[f.stance]?.block||0)+(OWN[f.who]?.block||0)),blkC=f=>(STANCE[f.stance]?.save||1)*(OWN[f.who]?.save||1);
// Right after abot, kamay or dukot finds nothing there is a stretch where you can do nothing at all: no block, no combo.
const LOCK=16,lock=f=>f.act==='abot'||f.act==='kamay'||f.act==='dukot'?LOCK:0,exposed=f=>f.act==='bagsak'?!f.hit&&f.t>f.S+MV.bagsak.a&&f.t<=f.S+MV.bagsak.a+30:lock(f)>0&&f.slip>0?f.t<=f.S+MV[f.act].a+LOCK:lock(f)>0&&!f.hit&&f.t>f.S+MV[f.act].a&&f.t<=f.S+MV[f.act].a+LOCK;
const LEAN={on:9,off:20},ROUND=1.1; // ROUND: metres a second walking round somebody
// The furthest hip distance at which a move still lands on somebody standing still.
const reach=(f,a)=>{const m=MV[a],k=n=>(STANCE[f.stance]?.go[n]||1)*(OWN[f.who]?.go?.[n]||1),r=m.rc*(.45+.55*f.sc);return a==='extended'?r+(m.go+m.go2)*k(a)*f.sc:a==='longjump'?r+f.sc*(m.go*k(a)+.255*K*k('lunge')):r+m.go*k(a)*f.sc};
const linkNow=f=>f.t>=f.S+MV[f.act].a+lock(f)&&f.t<=f.S+MV[f.act].a+16+lock(f);
// Blocked or dodged, you can still save yourself: pay stamina to pull back into a block before the counter lands.
const saveCost=G=>10+4*G.rally;
const canSave=(G,i)=>{const f=G.f[i],m=MV[f.act];return ((f.act==='bounce'&&f.t>=3)||(ATK.includes(f.act)&&f.act!=='bagsak'&&f.t>f.S+m.a+lock(f)))};
const coming=o=>o.act==='lunge'?o.commit:ATK.includes(o.act)&&o.act!=='bagsak'&&!o.hit&&o.t<=o.S+MV[o.act].a+(o.act==='extended'&&o.palo<2?20:0);
const canCounter=(G,i)=>{const f=G.f[i];return f.ctr>0&&(free(f)||f.act==='stun'||((f.act==='backstep'||f.act==='sidestep')&&f.t>=8))};
// The same strike again within four seconds is read: slower to start, slower to recover, dearer each time.
const STALE={kamay:1,abot:1,dukot:1},FADE=240;
function repeat(G,f,a){if(!STALE[a])return 0;const n=f.last===a&&G.frame-f.lastAt<FADE?Math.min(3,f.rep+1):0;f.prev=[f.last,f.lastAt,f.rep];f.last=a;f.lastAt=G.frame;f.rep=n;return n}
function act(G,i,a,o={}){const f=G.f[i],h=heavy(o.swap?{st:f.st+(a==='extended'?COST.lunge*f.drain:f.paid)}:f),r=act0(G,i,a,o);if(r&&f.t===0&&ATK.includes(f.act)){const k=sK(f,f.act);f.S+=k;if(f.S0)f.S0+=k;tireUp(f,h)}return r}
function windmill(G,f,lt,carry){set(f,'extended');f.buf=null;f.n=1;f.used=['extended'];f.far=0;f.cnt=false;f.palo=1;f.carry=carry;f.q=spd(f);pay(f,'extended');mixed(G,f,'extended');f.S=Math.max(12,Math.round(MV.extended.s/f.q)-lt);return true}
// Over a line the rival sees a dash late and their answer arrives late, so between two phones the three quickest ways in land G.slow frames later for both.
// An abot out of a skip gets HOP more, which gives it the window a longjump has. Whoever just missed has nothing to react with, so a punish goes at full speed.
const HOP=2,late=(G,o,a)=>G.slow&&!exposed(o)?G.slow+(a==='abot'?HOP:0):0;
function hopIn(G,i,f,a,left){const r=repeat(G,f,a),st0=f.st;set(f,a);f.buf=null;f.n=1;f.used=[a];f.cnt=false;f.commit=false;f.far=1;f.carry=left;f.skip=true;f.q=spd(f);pay(f,a==='dukot'?'low':a,1+.4*r);f.lag=r*5;f.paid=st0-f.st;
 if(a==='longjump')mixed(G,f,a);f.S=f.S0=Math.round((a==='longjump'?15+(f.bwelo||0):(a==='dukot'?MV.skip.low:11)+r*2)/f.q)+(f.pad=late(G,G.f[1-i],a));say(G,{k:'skip',by:i,m:a});return true}
function act0(G,i,a,o={}){const f=G.f[i];if(G.phase!=='fight')return false;
 if(OFFENCE(a)&&spent(f)&&!(a==='longjump'&&canCounter(G,i))){f.buf={a,o:o.swap&&f.buf?{}:o,n:9,late:true};return false}
 // the strike button flicked down in a skip: the abot that just began, or is waiting to, becomes a dukot
 if(o.swap&&a==='dukot'){if(f.act==='skip'&&f.buf&&f.buf.a==='abot'){f.buf.a=a;return false}
  if(f.act==='abot'&&f.skip){if(f.t>5)return false;const left=f.carry*Math.max(0,1-f.t/(f.S-f.wu));f.st=Math.min(f.cap,f.st+f.paid);if(f.prev)[f.last,f.lastAt,f.rep]=f.prev;return hopIn(G,i,f,a,left)}}
 // the strike button pressed a moment before the arrow
 if(o.swap&&f.buf&&f.buf.a==='bagsak'&&a!=='extended'){f.buf.a=a;if(!canLink(f,a))return false;f.buf=null;o={}}
 if(o.swap&&a!=='extended'){if(!(f.act==='abot'?f.t<=5:f.act==='bagsak'&&f.t<=11&&!f.hit)||f.n>1||f.skip||f.act===a)return false;f.st=Math.min(f.cap,f.st+f.paid);if(f.act==='abot'&&f.prev)[f.last,f.lastAt,f.rep]=f.prev;set(f,'idle')}
 // the longjump button flicked: the burst that just began turns into the wind-up of an extended longjump. The time and ground already used count toward it
 if(a==='extended'&&o.swap){if(f.buf&&f.buf.a==='longjump'&&f.act!=='skip'&&!canLink(f,'longjump')&&!(f.ctr>0)){f.buf={a,o:{},n:9};return false}
  if(f.act!=='lunge'||f.t>18||f.commit)return false;const lt=f.t,run=f.run;f.st=Math.min(f.cap,f.st+COST.lunge*f.drain);return windmill(G,f,lt,-run)}
 if(a==='extended'&&(free(f)||(f.act==='lunge'&&f.t>=MV.lunge.free)))return windmill(G,f,0,0);
 if(a==='backstep'&&f.act==='backstep'&&!f.dbl&&!f.tuck&&!cornered(f)&&f.t<=MV.backstep.more+f.hs+f.slow){pay(f,a);f.dbl=true;f.d2=Math.max(MV.backstep.mv+f.slow,f.t);f.dodge=44;f.buf=null;say(G,{k:'double',by:i});return true}
 if(a==='longjump'&&canCounter(G,i)){const o=G.f[1-i],D=hypot(o.x-f.x,o.z-f.z);set(f,'longjump');f.buf=null;f.commit=false;f.ctr=0;f.n=1;f.used=['longjump'];f.far=1;f.q=spd(f);pay(f,'counter');// the dash of a counter never slows down: a tired one only winds up first (tireUp)
  f.S=f.S0=Math.round((12+(OWN[f.who]?.ctr||0))/Math.max(1,f.q));f.cnt=true;
  // out of a backstep block the weight comes forward first, on the spot (f.wu), and then the counter goes as fast as any other
  if(f.cb){f.cb=false;f.shift=true;f.wu=MV.block.late;f.S+=f.wu;f.S0=f.S}
  // it goes as far as they stepped away, up to CHASE
  f.carry=Math.max(0,Math.min(CHASE,D-MV.longjump.rc*(.45+.55*f.sc)-MV.longjump.far*goK(f)*f.sc*(.72+.28*f.q/f.quick)+.1));mixed(G,f,'longjump');G.rally++;say(G,{k:'counter',by:i,n:G.rally});return true}
 if(a==='longjump'&&f.ctr>0&&(f.act==='backstep'||f.act==='sidestep')){f.buf={a,o,n:14};return false}
 // pressed while still stepping away, before the strike has missed: it waits for the miss and goes then
 if(a==='longjump'&&(f.act==='backstep'||f.act==='sidestep')&&coming(G.f[1-i])){f.buf={a,o,n:40,wait:true};return false}
 if(a==='block'&&canSave(G,i)){const c=saveCost(G);if(f.st<c){say(G,{k:'tired',by:i});return false}f.st-=c;const m=MV[f.act];f.spent=LONG(f.act)?f.S+m.a+m.r+f.slip+f.lag-f.t:f.act==='bounce'&&LONG(f.bm)?m.len-f.t:0;const late=f.past?LATE:0;set(f,'block');f.buf=null;f.slow=late;f.bt=MV.block.tap+late;say(G,{k:'save',by:i});return true}
 if(a==='block'&&f.act==='block')return false;
 // in a backstep the press is never lost: it waits for as long as the guard needs
 if(a==='block'&&f.gd>0){f.buf={a,o,n:f.act==='backstep'?f.gd+8:7};return false}
 if(canLink(f,a)){if(!linkNow(f)){if(f.t<f.S+MV[f.act].a+lock(f))f.buf={a,o,n:45};return false}
  if(f.st<need(f,a)){f.buf=null;say(G,{k:'tired',by:i});return false}
  const n=f.n,u=[...f.used,a];set(f,a);f.buf=null;f.q=spd(f);pay(f,a,LINK[n]);f.n=n+1;f.used=u;f.far=1;mixed(G,f,a);f.S=f.S0=Math.round((MV[a].s+(a==='longjump'?5+(f.bwelo||0):0))/f.q);say(G,{k:'link',by:i,n:f.n});return true}
 const m=MV[f.act];
 // feet back at the edge: a guard is all that comes out of it, as soon as out of any other backstep. The feet are back in reach then, so a dukot goes under it
 if(f.act==='backstep'&&f.tuck&&a==='block'){if(f.t<m.guard+f.slow){f.buf={a,o,n:m.guard+f.slow+2};return false}set(f,'block');f.buf=null;f.bt=MV.block.tap;f.bb=BB;f.cb=f.ctr>0;pay(f,'bguard');return true}
 // backstep block: the guard comes up while the feet are still sliding back, and they slide just as far
 if(f.act==='backstep'&&a==='block'){if(f.t<m.guard+f.slow){f.buf={a,o,n:m.guard+f.slow+5};return false}
  const p=m0(f),left=p*(1-slid(f.t-f.slow))+f.owe+(f.dbl?p*m.far*(1-slid(f.t-f.d2)):0);set(f,'block');f.buf=null;f.carry=-left;f.back=true;f.bt=MV.block.tap;f.bb=BB;f.cb=f.ctr>0;pay(f,'bguard');say(G,{k:'back',by:i});return true}
 // skip block: the hop slides on behind the stick. The guard comes up a little later than a standing one, and dukot still goes under it
 if(f.act==='skip'&&a==='block'&&f.t<=m.to){if(f.t<m.guard){f.buf={a,o,n:9};return false}
  const left=m.go*goK(f)*f.sc*f.q*Math.max(0,1-f.t/m.mv);set(f,'block');f.buf=null;f.carry=left;f.skip=true;f.bt=MV.block.tap;pay(f,'guard');say(G,{k:'skip',by:i,m:a});return true}
 // out of a skip: whatever is left of the hop is carried into the strike, so timing never costs reach
 if(f.act==='skip'&&m.into.includes(a)&&f.t<=m.to){if(f.t<m.from){f.buf={a,o,n:9};return false}
  return hopIn(G,i,f,a,m.go*goK(f)*f.sc*f.q*Math.max(0,1-f.t/m.mv))}
 if(a==='longjump'){if(f.act==='lunge'){if(f.t<=m.to)f.commit=true;return f.t<=m.to}if(free(f)){f.commit=false;a='lunge'}}
 // a bagsak that found nobody leaves the weight far forward. They can drag a guard or a step back out of it, but late, and not at once
 if(f.act==='bagsak'&&(a==='block'||a==='backstep')){if(!canRise(f)){f.buf={a,o,n:5};return false}
  set(f,a);f.buf=null;f.n=1;f.cnt=false;f.slow=MV.bagsak.slow;f.q=spd(f);pay(f,a);if(a==='block')f.bt=MV.block.tap+f.slow;else{f.dodge=44+f.slow;f.dlow=f.tuck=cornered(f)}return true}
 // a feint throws the weight forward, and a bagsak needs it back. So none until the feint would have been over, not even by way of a block
 if(a==='bagsak'&&f.fnt>0){f.buf={a,o,n:11};return false}
 if(!(free(f)||(f.act==='lunge'&&f.t>=m.free))){f.buf={a,o,n:a==='block'?16:9,late:LONG(f.act)&&ATK.includes(a)&&a!=='longjump'};return false}
 const st0=f.st;set(f,a);f.buf=null;f.n=1;f.used=[a];f.far=0;f.cnt=false;f.q=spd(f);pay(f,a);if(a==='sidestep')f.side=o.side||1;
 // the first of the two back taps counts as the start of the step: up to HEAD frames of it are made up at once
 if(a==='backstep'&&f.bk>1&&f.bk<=20){const h=Math.min(f.tuck?2:HEAD,f.bk-1);f.t=f.hs=h;if(!f.tuck)f.owe=m0(f)*slid(h)}if(a==='lunge')f.fnt=MV.lunge.len;if(a==='block')f.bt=MV.block.tap;if(a==='backstep'||a==='sidestep'){f.dodge=44;f.dlow=f.tuck=a==='backstep'&&cornered(f)}
 if(ATK.includes(a)){const r=repeat(G,f,a);if(r){const c=COST[a]*.4*r*f.drain;f.st=Math.max(0,f.st-c);say(G,{k:'stale',by:i,n:r})}f.lag=r*5;f.paid=st0-f.st;f.S=Math.round((MV[a].s+r*2)/f.q)}return true}
// a press acts between two steps, so what it says is kept for the step that follows: whoever looks after a step sees both
let inside=false;const say=(G,e)=>G.ev.push(inside?{...e,frame:G.frame}:{...e,frame:G.frame+1,pre:true});
function halt(G,why){G.phase='halt';G.pt=0;G.why=why}
// Stamina has to matter: a point gives back one short breath, and standing still gives the rest slowly.
const BREATH=10;
function line(G){G.f.forEach((f,i)=>{Object.assign(f,mk(i?START:-START),{up:G.score[i]<G.score[1-i]&&OWN[f.who]?.behind||1,sc:f.sc,quick:f.quick,bwelo:f.bwelo,who:f.who,sw:f.sw,drain:f.drain,cap:f.cap,st:Math.min(f.cap,f.st+BREATH),wantBlock:f.wantBlock,round:f.round,last:f.last,lastAt:f.lastAt,rep:f.rep})});G.idle=0;G.clinch=0;G.rally=0}
// A round is over. Two of them win the bout; until then both walk back and the next one starts by itself, with whatever stamina they have left.
const BREAK=112,CALL=-22;
function settle(G,w,how,rules){G.won[w]++;G.res.push({w,how,score:[...G.score]});if(G.won[w]>=rules.rounds)return finish(G,w,how);G.phase='round';G.pt=0;G.end=null;say(G,{k:'round',by:w,n:G.rd,how})}
function next(G,rules){G.rd++;G.score=[0,0];G.adv=-1;G.sudden=false;G.clock=rules.time*60;line(G);G.phase='ready';G.pt=CALL;say(G,{k:'next',n:G.rd})}
function finish(G,w,how){G.phase='over';G.over={w,how};G.pt=0;say(G,{k:'over',w,how})}
const canRise=f=>f.act==='bagsak'&&!f.hit&&f.t>=f.S+MV.bagsak.a+MV.bagsak.out;
const HEAD=5,m0=f=>MV.backstep.go*goK(f)*f.q*(f.slow?.85:1);
// a backstep is a push: most of the ground is covered in the first few frames. How much of it is behind them by frame t, 0 to 1
const slid=t=>{t=Math.max(0,Math.min(1,t/MV.backstep.mv));return t*(1.9-.9*t)};
function step(G,rules=RULE){let n=0;for(const e of G.ev)if(e.pre){delete e.pre;G.ev[n++]=e}G.ev.length=n;inside=true;try{step0(G,rules)}finally{inside=false}}
function step0(G,rules){G.frame++;G.pt++;
 if(G.phase==='ready'){if(G.pt>50){G.phase='fight';say(G,{k:'go'})}return}
 if(G.phase==='halt'){if(G.pt>58){if(G.end){settle(G,...G.end,rules);return}line(G);G.phase='ready';G.pt=26}return}
 if(G.phase==='round'){if(G.pt>BREAK)next(G,rules);return}
 if(G.phase==='over')return;
 const F=G.f,ax=atan2(F[1].z-F[0].z,F[1].x-F[0].x);
 for(const i of [0,1]){const f=F[i],o=F[1-i],m=MV[f.act],want=i?ax+Math.PI:ax;f.t++;if(f.fnt>0)f.fnt--;f.bk=f.walk<0||f.bk?f.bk+1:0;if(f.bk>20)f.bk=f.walk<0?21:0;
  if(free(f)||f.act==='backstep'||f.act==='skip'||f.act==='lunge'||(f.act==='sidestep'&&f.t>m.mv)||(ATK.includes(f.act)&&f.t<(f.act==='longjump'?4:5))){let d=want-f.h;d=atan2(sin(d),cos(d));f.h+=d*.35}
  const c=cos(f.h),s=sin(f.h);let go=0,sd=0;
  if(free(f)){
   // walking is how you lean: hold a direction for a moment and the weight goes that way, and stays there for a moment after
   if(G.lean){if(f.walk){if((f.lw||0)*f.walk<0)f.lw=0;f.lw=(f.lw||0)+f.walk;if(Math.abs(f.lw)>=LEAN.on)f.stance=f.walk>0?'fwd':'back';if(f.stance)f.lk=LEAN.off}else{f.lw=0;if(f.stance&&--f.lk<=0)f.stance=null}}
   const v=f.walk*(f.walk>0?1.25:1.15)*K*spd(f)/f.quick/60*(f.act==='block'?.6:1);go=f.walk<0?-Math.min(-v,room(f)):v;
   // round them: sideways, always facing them
   if(f.round)sd=f.round*ROUND*K*spd(f)/f.quick/60*(f.act==='block'?.6:1)*(f.walk?.7:1);const way=sd; // way: before it is bent onto the circle. The body turns a little late, so without that they drift apart
   if(sd){const e=want-f.h;go-=sd*sin(e);sd*=cos(e)}
   if(f.act==='block'&&f.back&&f.t<=12){go=f.carry*.27;f.carry-=go}else if(f.act==='block'&&f.carry&&f.t<=8)go=f.carry/8;f.step+=Math.max(Math.abs(f.walk?go:0),Math.abs(way))}
  else if(f.wu&&f.t<=f.wu&&ATK.includes(f.act))go=f.t<f.wu*.5?-.006*K:0; // heaving back, going nowhere
  else if(f.act==='longjump'){const n=f.S0-f.wu+2,T=f.t-f.wu;if(f.t<=f.S+2)go=f.carry/n+(f.far?m.far:m.go)*goK(f)*f.sc*(.72+.28*f.q/f.quick)/n*(1.45-.9*Math.min(1,(T-.5)/n));else if(f.t<f.S+12&&!f.hit)go=.022*K*(1-(f.t-f.S-2)/10);
   // the dash strikes as soon as they come into reach, so a close longjump lands sooner
   const rc=m.rc*(.45+.55*f.sc),D=hypot(o.x-f.x,o.z-f.z);if(f.S===f.S0&&T>=(f.n>1?14:f.skip?13:7)+f.pad&&f.t<f.S-3&&D<=rc+go*3)f.S=f.t+3}
  else if(f.act==='extended'){const pw=goK(f)*f.sc*(.72+.28*f.q/f.quick);
   // sink and wind up on the spot, then go. After the first palo they turn to follow you, and the arm comes round again
   if(f.palo===1&&!f.hit&&f.t>=f.S+m.a){f.palo=2;f.S1=f.S;f.S+=m.gap+f.gp}
   const S1=f.palo===2?f.S1:f.S,N=S1-f.wu,w=Math.round(N*.4);if(f.t<=S1)go=(m.go*pw+f.carry)*(f.t-f.wu<=w?.2:1)/(w*.2+N-w);else if(!f.hit&&f.t<=S1+m.gap+f.gp){go=(m.go2+(o.act==='backstep'&&!o.tuck||o.back||f.chase?m.chase:0))*pw/(m.gap+f.gp);if(o.act==='backstep'&&!o.tuck||o.back)f.chase=true;let d=want-f.h;d=atan2(sin(d),cos(d));f.h+=d*.1}}
  // the low skip: what is left of the hop, then loading on the spot, then the last push
  else if(f.act==='dukot'&&f.skip){const w=f.wu;if(f.t-w<=7)go=f.carry/7;else if(f.t>f.S-8&&f.t<=f.S)go=m.go*goK(f)*f.sc/8;else if(f.t>f.S+m.a+4&&f.t<f.S+m.a+14)go=-m.go*.02;if(f.t<f.S-8){let d=want-f.h;d=atan2(sin(d),cos(d));f.h+=d*.35}}
  else if(ATK.includes(f.act)){
   // an abot brings its hand to you: a kamay thrown with it snaps out to meet it
   if(f.act==='kamay'&&o.act==='abot'&&!o.hit&&f.t>=3&&f.t<f.S-2&&o.t>=o.S-4&&o.t<=o.S&&hypot(o.x-f.x,o.z-f.z)<=(m.rc+.2*K)*(.45+.55*f.sc)+.1)f.S=f.t+2;
   if(f.t<=f.S)go=(m.go*goK(f)*f.sc+f.carry)/(f.S-f.wu);else if(f.t>f.S+m.a+4&&f.t<f.S+m.a+14)go=-m.go*.02}
  else if(f.act==='lunge'){const L=MV.lunge;if(f.t<=L.burst){go=L.go*goK(f)*f.sc/L.burst*(1.5-(f.t-.5)/L.burst);f.run+=go}else if(f.t>L.to)go=-L.go*.75/(L.len-L.to);
   if(f.commit&&f.t>=L.from){const lt=f.t,h=heavy(f);f.commit=false;set(f,'longjump');f.lt=lt;f.n=1;f.used=['longjump'];f.q=spd(f);pay(f,'longjump');mixed(G,f,'longjump');f.S=f.S0=Math.round((MV.longjump.s+(f.bwelo||0))/f.q)+sK(f,'longjump')+(f.pad=late(G,o,'longjump'));f.S0=f.S;tireUp(f,h)}}
  else if(f.act==='skip'&&f.t<=m.mv)go=m.go*goK(f)/m.mv*f.sc*f.q;
  else if(f.act==='backstep'&&f.tuck){if(f.t>f.slow&&f.t<=f.slow+5)go=-room(f)/(f.slow+6-f.t)}
  else if(f.act==='backstep'&&f.t<=m.mv+f.slow){go=-m0(f)*(slid(f.t-f.slow)-slid(f.t-f.slow-1));if(f.owe>0){const w=Math.min(f.owe,m0(f)*.27);f.owe-=w;go-=w}}
  else if(f.act==='backstep'&&f.dbl&&f.t>f.d2&&f.t<=f.d2+m.mv)go=-m0(f)*m.far*(slid(f.t-f.d2)-slid(f.t-f.d2-1));
  else if(f.act==='sidestep'&&f.t<=m.mv){sd=m.go/m.mv*f.side*f.q;go=.004*K}
  else if((f.act==='bounce'||f.act==='stun')&&f.t<8)go=-.02*K;
  if(f.act==='extended'&&f.t===f.S&&!f.hit)say(G,{k:'palo',by:i,n:f.palo});
  const px=f.x,pz=f.z;f.x+=c*go-s*sd;f.z+=s*go+c*sd;f.x=Math.max(-MAT,Math.min(MAT,f.x));f.z=Math.max(-MAT,Math.min(MAT,f.z));
  const D=hypot(o.x-f.x,o.z-f.z);if(D<.68*K){f.x=px;f.z=pz}f.v=go;if(f.ctr>0)f.ctr--;if(f.dodge>0)f.dodge--;if(f.bb>0)f.bb--;if(f.bt>0)f.bt--;if(f.gd>0)f.gd--;if(f.spent>0)f.spent--;
  f.st=Math.max(0,Math.min(f.cap,f.st+(f.act==='idle'?(f.walk?4:6):f.act==='block'?-8:0)/60))}
 // touches
 const D=dist(G);for(const i of F[1].act==='kamay'&&F[0].act==='abot'?[1,0]:[0,1]){const f=F[i],o=F[1-i],m=MV[f.act];if(!live(f)||f.hit||(G.first&&(G.first.by===i||G.first.m==='bagsak'||(G.first.m==='kamay'&&f.act==='abot')||(G.first.m==='abot'&&f.act==='bagsak'))))continue;
  const dx=o.x-f.x,dz=o.z-f.z,al=dx*cos(f.h)+dz*sin(f.h),off=Math.abs(-dx*sin(f.h)+dz*cos(f.h));
  let rc=m.rc*(.45+.55*f.sc);const op=open(o),bag=f.act==='bagsak';
  if(bag){if(o.act==='abot'&&!o.hit&&o.t<=o.S+MV.abot.a)continue; // the abot goes straight in under it
   if(ATK.includes(o.act)&&o.act!=='bagsak'&&op&&!o.hit&&o.t<=o.S+MV[o.act].a+6)rc=MV.bagsak.catch*(OWN[f.who]?.catch||1);else if(o.act==='block')continue}
  else if(m.at==='hand'&&op)rc+=(o.act==='longjump'||o.act==='extended'?.3:.2)*K; // a dasher runs onto your stick
  else if(m.at==='foot'&&o.act==='backstep'){if(o.tuck){if(o.t>=MV.backstep.in+o.slow&&o.t<=MV.backstep.out+o.slow)continue}else rc-=.12*K}
  // the head and hands pull back before the feet have gone anywhere. The second palo of an extended longjump comes in after it
  const bb=o.act==='block'&&o.back&&o.t<=8;if((o.act==='backstep'&&!o.tuck||bb)&&!bag&&m.at!=='foot'&&f.act!=='extended')rc-=MV.backstep.lean*(bb?1:Math.max(0,Math.min(1,(o.t-o.slow)/3)));
  if(al>rc||al<.2*K||off>(bag?.42:m.at==='hand'?.3:.36)*K)continue;
  const guard=o.act==='block'&&o.t>=blkS(o)&&o.st>0&&!m.low&&!bag;f.hit=true;G.idle=0;
  if(f.act==='kamay'&&!op&&!guard){f.slip=12;say(G,{k:'slip',by:i});continue}
  if(guard){o.met=true;o.spent=0;const sg=o.skip,bk=o.back;o.st=Math.max(0,o.st-({longjump:8,extended:10,kamay:2}[f.act]||4)*blkC(o)*(sg||o.bb>0?SKIPC:1));const big=f.act==='longjump'||f.act==='extended';o.ctr=CTR;o.cb=o.bb>0;say(G,{k:'clash',by:i,m:f.act,sg,bk,cb:o.cb});f.bm=f.act;set(f,'bounce');if(big||sg){set(o,'stun');o.skip=sg}else{o.t=99;o.bt=Math.max(o.bt,8)}continue}
  if(!G.first)G.first={by:i,m:f.act,at:m.at,vs:o.act,n:0,d:false,str:[...f.used],cnt:f.cnt,skip:f.skip,dry:o.act==='block'&&o.st<=0,tuck:o.tuck,wall:cornered(o)};else{G.first.d=true;G.first.m2=f.act}}
 if(G.first){if(G.first.n++>=2){const h=G.first;G.first=null;if(!h.d)G.score[h.by]++; // both land: walang malinaw, nobody scores
   if(G.adv<0&&!h.d&&G.score[0]+G.score[1]===1)G.adv=h.by;
   say(G,{k:'point',...h});G.log.push({by:h.d?2:h.by,m:h.m,m2:h.m2,vs:h.vs,str:h.str,cnt:h.cnt,skip:h.skip,tuck:h.tuck,wall:h.wall,sec:Math.ceil(G.clock/60),rd:G.rd,score:[...G.score]});halt(G,'point');
   if(G.sudden&&G.score[0]!==G.score[1])G.end=[G.score[0]>G.score[1]?0:1,'sudden death'];
   else if(Math.max(...G.score)>=rules.win){G.end=[G.score[0]>G.score[1]?0:1,'points']}return}}
 // finishing a move, and moves waiting in the buffer
 for(const i of [0,1]){const f=F[i];
  // block already held down while skipping: the guard goes in with them
  if(f.act==='skip'&&f.wantBlock&&!f.gd&&!f.buf&&f.t>=MV.skip.guard&&f.t<=MV.skip.to)act(G,i,'block');
  // held through a backstep: late enough that a third tap can still make it a double
  if(f.act==='backstep'&&f.wantBlock&&!f.gd&&!f.buf&&f.t>=(f.dbl?f.d2+6:10+f.slow))act(G,i,'block');
  const m=MV[f.act];let done=false;
  if(ATK.includes(f.act)){const e=f.S+m.a+m.r+f.slip+f.lag;if(!f.hit&&f.t===f.S+m.a+1&&f.act!=='bagsak'&&D<3.2*K){G.idle=0;const dg=F[1-i].dodge>0&&(!F[1-i].dlow||!!m.low);if(dg){F[1-i].ctr=CTR;F[1-i].cb=F[1-i].bb>0;f.past=true}say(G,{k:'miss',by:i,m:f.act,dg,low:dg&&F[1-i].dlow})}
   if(!f.hit&&f.act==='bagsak'&&f.t===f.S+m.a)say(G,{k:'empty',by:i});done=f.t>=e}else if(m&&m.len)done=f.t>=(f.dbl?f.d2+m.len:(f.act==='stun'&&f.skip?m.push:f.tuck?m.tlen:m.len)+f.slow)/(f.act==='bounce'||f.act==='stun'?1:f.q||1);
  if(done)set(f,f.wantBlock&&!f.gd?'block':'idle');if(f.buf&&--f.buf.n<0){if(f.buf.a==='bagsak'&&forward(f))say(G,{k:'fwd',by:i});else if(f.buf.late&&f.ctr<=0)say(G,{k:'spent',by:i});f.buf=null}if(f.buf&&!(f.buf.wait&&!(f.ctr>0)&&coming(F[1-i]))&&!(OFFENCE(f.buf.a)&&spent(f))&&!(f.buf.a==='bagsak'&&f.fnt>0)&&!(f.buf.a==='block'&&f.gd>0)&&(free(f)||(f.buf.a==='longjump'&&canCounter(G,i))||(f.act==='lunge'&&f.t>=MV.lunge.free&&!f.commit)||(f.act==='backstep'&&f.buf.a==='block'&&f.t>=m.guard+f.slow)||(canRise(f)&&(f.buf.a==='block'||f.buf.a==='backstep'))||(f.act==='skip'&&f.t>=(f.buf.a==='block'?m.guard:m.from)&&m.into.includes(f.buf.a))||(canLink(f,f.buf.a)&&linkNow(f)))){const b=f.buf;f.buf=null;act(G,i,b.a,b.o)}
  if(f.act==='idle'&&f.wantBlock&&!f.gd)set(f,'block');if(f.act==='block'&&!f.wantBlock&&f.bt<=0)set(f,'idle')}
 if(F.every(f=>f.act==='idle'&&f.ctr<=0))G.rally=0;
 // clinch, clock. G.idle only tells the rivals how long nothing has happened
 G.clinch=D<.85*K?G.clinch+1:0;if(G.clinch>75){say(G,{k:'break'});halt(G,'break');return}
 if(!G.first&&G.idle<900)G.idle++;
 if(!G.sudden&&--G.clock<=0&&!G.first){const [a,b]=G.score;G.clock=0;if(a!==b)settle(G,a>b?0:1,'points',rules);else if(a===0||G.adv<0){G.sudden=true;say(G,{k:'sudden'});halt(G,'sudden')}else settle(G,G.adv,'first-point advantage',rules)}}
return{trig:{sin,cos,atan2,hypot},K,MAT,START,room,cornered,STANCE,OWN,LEAN,reach,exposed,heavy,forward,spent,LOCK,canSave,canCounter,saveCost,LINK,COST,TIRED,MV,ATK,RULE,FOOT,create,step,act,open,canLink,linkNow,need,gap,dist,free,live}})();
if(typeof module!=='undefined')module.exports=Bout;
