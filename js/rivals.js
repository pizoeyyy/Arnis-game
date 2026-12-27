// Rivals built from the series bible and the simulation's habit types. The brain only sees you a few frames late, like a person.
// tell: the attack each of them gives away first, sign: what it looks like (drawn in moves.js). It lasts TELL frames, shorter on the higher levels.
// atk: what they open with. jump = two taps, fake = one tap. d: how they answer. hand: how sharply they hunt an open hand. read: chance to follow a lunge with whatever beats your answer.
const Rivals=(()=>{
const LIST=[
 {id:'ceejay',tell:'jump',sign:'bounces twice before a real longjump',skip:.35,link:.2,n:'Ceejay',e:'Start here. Whatever you score with, he throws back at you. Gets nervous once he’s ahead.',react:17,def:.76,rate:.52,gap:2.25,save:.4,ctr:.5,hand:.06,read:.24,pun:.42,choke:1,copy:1,atk:{jump:4,abot:4,dukot:1,fake:2.5,extended:1},d:{backstep:3,block:4,sidestep:1,bagsak:1}},
 {id:'raf',tell:'abot',sign:'crouches forward before an abot',skip:.45,link:.15,n:'Raf',e:'Swings first, thinks later. Most dangerous when he’s losing.',react:18,def:0.7,rate:.6,gap:2.25,save:.35,ctr:.4,hand:.05,read:.15,pun:.3,atk:{jump:4,abot:4,extended:2,fake:1,dukot:1},d:{backstep:3,block:3,bagsak:2,kamay:1}},
 {id:'thirdy',tell:'abot',sign:'stands up straight before an abot',skip:.35,link:.2,n:'Thirdy',e:'All anyo until this year. Clean strikes, slow to trust a dodge.',react:17,def:0.78,rate:.45,gap:2.1,save:0.42,ctr:.4,hand:.05,read:.25,pun:.35,atk:{jump:3,abot:4,extended:2,fake:2},d:{block:5,bagsak:3,backstep:2}},
 {id:'cate',tell:'abot',sign:'drops the stick low before an abot',skip:.2,link:.25,n:'Cate',e:'Bagsakan. Feints you into swinging first.',react:16,def:.8,rate:.45,gap:2.18,save:.4,ctr:.45,hand:.08,read:.45,pun:.45,atk:{abot:3,fake:5,jump:2,dukot:1},d:{bagsak:4,backstep:2,block:2}},
 {id:'jasmin',tell:'extended',sign:'circles the stick before an extended longjump',skip:.15,link:.25,n:'Jasmin',e:'Trained in anyo. Waits with a bagsak, then comes round like a windmill.',react:15,def:.85,rate:.44,gap:2.35,save:.5,ctr:.5,hand:.08,read:.5,pun:.5,atk:{extended:5,fake:3,abot:2,jump:1.5},d:{bagsak:5,block:2,backstep:2}},
 {id:'jell',tell:'extended',sign:'sits deep on the back leg before an extended longjump',skip:.2,link:.15,n:'Jell',e:'Backsteps, blocks, then swings the long one when you relax.',react:17,def:0.8,rate:.4,gap:2.2,save:0.5,ctr:.5,hand:.1,read:0.34,pun:0.5,atk:{abot:4,dukot:2,jump:1,fake:2,extended:3.5},d:{backstep:5,block:5,bagsak:1}},
 {id:'jello',tell:'dukot',sign:'looks down at your feet before a dukot',skip:.15,link:0.28,n:'Jello',e:'Hunts your hand the moment you put it out.',react:17,def:0.7,rate:.42,gap:2.13,save:.45,ctr:0.45,hand:0.2,read:0.3,pun:0.42,atk:{fake:5,abot:2,dukot:2,jump:2},d:{kamay:3,bagsak:1,backstep:4,block:4}},
 {id:'mj',tell:'abot',sign:'throws the free hand up behind before an abot',skip:.15,link:.3,n:'MJ',e:'Hardly speaks. Waits for your miss, then counters.',react:16,def:0.74,rate:.36,gap:2.15,save:0.48,ctr:0.62,hand:.12,read:0.36,pun:0.5,atk:{abot:4,fake:3,jump:2,dukot:2},d:{block:5,backstep:4,sidestep:2,bagsak:1}},
 {id:'khelsy',tell:'jump',sign:'rises on the toes before a real longjump',skip:.4,link:.4,n:'Khelsy',e:'Tall. You never know if the dash is real.',react:15,def:.92,rate:.44,gap:2.5,save:.78,ctr:.75,hand:.08,read:.6,pun:.65,atk:{jump:4,fake:5,abot:3,extended:1},d:{backstep:2,sidestep:2,block:4}},
 {id:'carl',tell:'abot',sign:'lifts the chin before an abot',skip:.15,link:.4,n:'Kuya Carl',e:'Goes quiet and waits. Miss once and he takes the point.',react:15,def:.9,rate:.34,gap:2.25,save:.7,ctr:.75,hand:.15,read:.7,pun:.7,atk:{abot:4,dukot:3,fake:3,jump:2},d:{block:6,backstep:4,bagsak:2,sidestep:1}},
 {id:'vj',tell:'jump',sign:'rolls the stick shoulder back before a real longjump',skip:.45,link:.6,n:'Kuya VJ',e:'“Ay, hindi ako marunong.”',react:12,def:.95,rate:.5,gap:2.35,save:.8,ctr:.8,hand:.18,read:.75,pun:.8,atk:{fake:5,jump:4,abot:3,dukot:2,extended:1.5},d:{backstep:4,sidestep:3,bagsak:2,kamay:2,block:3}}];
const pick=(w,r)=>{let t=0;for(const k in w)t+=w[k];r*=t;for(const k in w)if((r-=w[k])<0)return k;return Object.keys(w)[0]};
// save: how often they pull back into a block after being stopped. ctr: how often they take the counter.
// pun: how often they walk into a miss and take the point while you’re exposed. choke: loses some nerve when ahead. copy: throws back whatever last scored on them.
// Difficulty changes the head, never the body: same speed, reach and stamina, and still the same person. k scales what they get right; more moves it that far toward perfect.
const LEVELS=[{id:'easy',n:'Easy',e:'Slow to react, and forgives most misses.',tell:24,react:10,k:.3},{id:'normal',n:'Normal',e:'As they really fight.',tell:17,react:0},{id:'hard',n:'Hard',e:'Reacts sooner, reads your habits, punishes misses.',tell:12,react:-2,more:.35},{id:'expert',n:'Expert',e:'Rarely fooled. Repeat yourself and you lose the point.',tell:8,react:-4,more:.7}];
function level(p,id){const l=LEVELS.find(x=>x.id===id)||LEVELS[1],q={...p,tn:l.tell,react:Math.max(Math.min(p.react,10),p.react+l.react)};for(const n of ['def','save','ctr','hand','read','pun','link'])q[n]=l.k?p[n]*l.k:l.more?p[n]+(Math.max(p[n],{hand:.35,link:.7}[n]||.97)-p[n])*l.more:p[n];q.rate=p.rate*(l.k?.6:1+(l.more||0)*.35);if(l.more>.5)q.choke=0;return q}
function brain(P0,rnd=Math.random){const cold={...P0,react:P0.react+3,def:P0.def*.85,rate:P0.rate*.8,ctr:P0.ctr*.7};let p=P0;const A=Bout,B={hist:[],cool:20,seen:-1,plan:null,guard:0,goal:p.gap,fakes:[],habit:[],copy:null,yp:'idle',when:0,save:0,ctr:0};
 return(G,i)=>{const me=G.f[i],you=G.f[1-i],H=B.hist;p=P0.choke&&G.score[i]>=2&&G.score[i]>G.score[1-i]?cold:P0;H.push({act:you.act,t:you.t,id:G.frame-you.t,open:A.open(you),S:you.S,skip:you.skip});if(H.length>40)H.shift();
  for(const e of G.ev){if(e.k==='point'&&!e.d&&e.by!==i&&P0.copy)B.copy={longjump:'jump',extended:'extended',abot:'abot',dukot:'dukot'}[e.m]||B.copy;if(e.k==='go'){B.cool=30+rnd()*60;B.guard=B.save=B.ctr=0;B.plan=null;me.wantBlock=false}
   // stopped: maybe get the guard back up. Stopped them: maybe take the counter.
   if((e.k==='clash'||(e.k==='miss'&&e.dg))&&e.by===i)B.save=rnd()<p.save?5+rnd()*11+(e.k==='miss'&&e.m!=='longjump'?A.LOCK:0):0;
   if((e.k==='clash'||(e.k==='miss'&&e.dg))&&e.by!==i)B.ctr=rnd()<p.ctr?p.react*.5+3+rnd()*9:0}
  // remember whether your first taps turn out to be real, and which attack you lean on
  if(B.yp==='lunge'&&you.act!=='lunge'){B.fakes.push(you.act==='longjump'?0:1);if(B.fakes.length>4)B.fakes.shift()}
  if(B.yp!==you.act&&A.ATK.includes(you.act)){B.habit.push(you.act);if(B.habit.length>6)B.habit.shift()}B.yp=you.act;const top=A.ATK.find(a=>B.habit.filter(x=>x===a).length>=3&&B.habit.slice(-3).filter(x=>x===a).length>=2)||null,know=top&&p.read>0,sa=x=>x==='lunge'||x==='skip'?'longjump':x;
  if(B.tell&&(me.act!=='idle'||B.guard>0||G.phase!=='fight')){B.tell=null;me.tell=0}
  if(G.phase!=='fight'){me.walk=me.round=0;me.wantBlock=false;B.rd=0;return}
  const d=A.dist(G)/A.K,far0=(f,a)=>A.reach(f,a)/A.K,at=n=>H[Math.max(0,H.length-1-Math.round(n))],s=at((p.react-(know?3+4*p.read:0))*(.85+rnd()*.3)),edge=A.room(me)/A.K,stuck=A.cornered(me),go=(a,o)=>A.act(G,i,a,o);me.round=0;
  const strike=a=>{if(a==='jump'||a==='fake'){B.plan=a;B.when=rnd()<.35?13+rnd()*4:6+rnd()*3;go('longjump');B.cool=a==='fake'?70+rnd()*80:130+rnd()*120}else{go(a);B.cool=80+rnd()*80}B.goal=p.gap};
  if(B.save>0&&--B.save<=0){B.save=0;if(go('block')){B.guard=14+rnd()*10;return}}
  if(B.ctr>0&&--B.ctr<=0){B.ctr=0;const q=at(p.react*.6);B.guard=0;me.wantBlock=false;if(q.act==='block'&&rnd()<p.read+.15&&d<1.78)go('dukot');else if(q.act!=='block'||rnd()<.4)go('longjump');B.cool=50+rnd()*50;return}
  if(me.act==='skip'){me.walk=0;if(!B.plan||me.t<B.when)return;const q=at(p.react*.55);if(B.plan==='guard'){B.plan=null;B.guard=16+rnd()*16;me.wantBlock=true;go('block');return}
   // a guard that is already up is what the low one is for
   if(q.act==='block'&&me.st>50&&d<A.reach(me,'dukot')/A.K+.3&&rnd()<p.read*.6)B.plan='dukot';if(q.act==='bagsak'&&rnd()<p.read){B.plan=null;return}go(B.plan==='abot'||B.plan==='dukot'?B.plan:'longjump');B.plan=null;return}
  if(me.act==='lunge'){me.walk=0;if(me.t<=1)me.real=B.plan==='jump';if(me.t===24)B.bait=you.act==='block'&&rnd()<p.read*.8;if(!B.plan)return;const q=at(p.react*.55); // already waiting for your answer, so they see it sooner
   if(me.t>=8&&rnd()<p.read){if(q.open&&d<1.9){go('kamay');B.plan=null;return}if(q.act==='block'&&d<1.78){go('dukot');B.plan=null;return}if(q.act==='bagsak'){B.plan=null;B.cool=60;return}if((q.act==='backstep'||q.act==='sidestep')&&B.plan!=='jump'&&me.t>=12&&rnd()<.5){go('longjump');B.plan=null;return}}
   if(B.plan==='jump'&&me.t>=B.when){go('longjump');B.plan=null}return}
  if(B.guard>0){B.guard--;me.wantBlock=true;if(B.ctr>0)return;if(B.guard<=0||you.act==='bounce'){me.wantBlock=false;B.guard=0}return}
  // their own strings: decide once, as the attack finds nothing
  if(A.ATK.includes(me.act)&&!B.save&&!B.linked&&A.linkNow(me)&&(B.linked=1)&&rnd()<p.link/me.n){const o=A.open(you)&&d<1.9?'kamay':s.act==='block'&&d<1.78?'dukot':d<1.8?'abot':d<2.4?'longjump':null;if(o&&A.canLink(me,o)&&me.st>=A.need(me,o)+12)go(o)}
  // their own bagsak found nobody: drag a guard or a step back out of it, some sooner than others
  if(me.act==='bagsak'&&!me.hit&&me.t===me.S+A.MV.bagsak.a+1)B.rise=rnd()<p.save*.9?A.MV.bagsak.out+(rnd()*(14-8*p.read)|0):0;
  if(me.act==='bagsak'&&B.rise>0&&--B.rise<=0){if(rnd()<.6){B.guard=22+rnd()*12;me.wantBlock=true;go('block')}else go('backstep');return}
  // some of them cover the retreat
  if(me.act==='backstep'&&!B.dbl&&me.t===6&&B.bb!==G.frame-me.t){B.bb=G.frame-me.t;if(rnd()<.12+.4*p.read){B.guard=16+rnd()*14;me.wantBlock=true;go('block');return}}
  if(B.dbl>0&&--B.dbl<=0&&me.act==='backstep'&&rnd()<p.read+.2)go('backstep');
  if(me.act!=='idle')return;B.linked=0;
  // the feint drew a block: go again while it can't come back up
  if(B.bait){B.bait=false;if(d<far0(me,'longjump')-.05&&me.st>30){B.plan='jump';B.when=3;go('longjump');B.cool=90;return}}
  // a short strike that falls short leaves you exposed: step in and take it
  if(['abot','kamay','dukot'].includes(you.act)&&s.act===you.act&&s.id===G.frame-you.t&&B.pun!==s.id&&you.t>=you.S&&!you.hit){const R=A.MV[you.act].rc/A.K*(.45+.55*you.sc)+.05;if(d>R){B.pun=s.id;if(rnd()<p.pun){if(d<far0(me,'abot')-.02){go('abot');B.cool=60;return}if(d<far0(me,'longjump')-.05&&me.st>30){B.plan='jump';B.when=3;go('longjump');B.cool=90;return}}}}
  // you pulled your feet back at the edge, but your head is still there
  if(you.act==='backstep'&&you.tuck&&you.t>=4&&you.t<14&&B.pun!==G.frame-you.t){B.pun=G.frame-you.t;if(rnd()<p.pun*.7&&d<far0(me,'abot')-.02){go('abot');B.cool=60;return}}
  // a bagsak that comes down on nothing leaves you leaning in: a longjump has time to land
  if(you.act==='bagsak'&&!you.hit&&B.pun!==G.frame-you.t&&you.t>=you.S+A.MV.bagsak.a-3&&d>1.25){B.pun=G.frame-you.t;if(rnd()<p.pun*.7&&d<far0(me,'longjump')-.05&&me.st>30){B.plan='jump';B.when=3;go('longjump');B.cool=90;return}}
  // they know your abot is coming: a kamay takes the hand it brings
  if(top==='abot'&&know&&you.act==='abot'&&you.t<=5&&B.ak!==G.frame-you.t&&d<far0(you,'abot')+.05){B.ak=G.frame-you.t;if(rnd()<.1+.4*p.read){go('kamay');B.cool=50;return}}
  const fake=B.fakes.length?B.fakes.reduce((a,b)=>a+b)/B.fakes.length:.3,L=far0(you,'longjump')+.1,rch={extended:far0(you,'extended')+.1,skip:L+.35,lunge:L,longjump:L+(s.skip?.4:0),abot:far0(you,'abot')+.12,kamay:1.95,dukot:s.skip?2.3:1.9}[s.act]||0;
  if(rch&&s.id!==B.seen&&d<rch+.1){B.seen=s.id;if(rnd()<Math.min(.95,p.def*(s.act==='lunge'?1-.4*fake:1)+(sa(s.act)===top&&know?.12+.5*p.read:0))){const w={...p.d};if(me.fnt>0)w.bagsak=0;if(me.gd>4)w.block=0;const low=s.act==='dukot';if(stuck)w.backstep=low?2+6*p.read:0;else if(edge<.8){w.backstep=0;w.sidestep=(w.sidestep||0)+2}// two palos: a step back only delays it, so anyone who has learned waits behind a block or drops a bagsak into it
    if(s.act==='abot'){w.bagsak=0;w.kamay=(w.kamay||0)+2*p.read}
    if(s.act==='extended'){w.block=(w.block||1)*(1+2*p.read);w.bagsak=(w.bagsak||0)+4*p.read;w.backstep=(w.backstep||0)*(1-p.read);w.sidestep=(w.sidestep||0)*(1-.6*p.read)}
    if(s.act==='lunge'||s.act==='skip')w.kamay=(w.kamay||0)*.3;if(low){w.block=0;if(p.read>0){w.sidestep=s.skip?w.sidestep:0;w.bagsak=(w.bagsak||0)+(know&&top==='dukot'?4:1)}}else if(know&&sa(s.act)===top){w.block=(w.block||1)*4;w.kamay=0;if(top==='kamay')w.bagsak=0}const a=pick(w,rnd());
    if(a==='block'){B.guard=(s.act==='extended'?30:18)+rnd()*14;me.wantBlock=true}else{go(a,{side:rnd()<.5?1:-1});if(a==='backstep'&&s.act==='extended')B.dbl=9+rnd()*6|0}B.cool=Math.max(B.cool,30+rnd()*40);return}}
  // you keep throwing the same short attack: wait behind a block for it
  if(know&&(top==='abot'||top==='kamay')&&d<1.95&&me.st>32&&!A.ATK.includes(you.act)&&rnd()<.18+.2*p.read){B.guard=36+rnd()*25;me.wantBlock=true;return}
  if(know&&top==='dukot'&&d<1.9&&!A.ATK.includes(you.act)&&rnd()<.05){go(rnd()<.6?'bagsak':'backstep');B.cool=Math.max(B.cool,30);return}
  // a bagsak always comes down at the same moment: be there
  if(you.act==='bagsak'&&you.t>=you.S+A.MV.bagsak.a-6&&you.t<you.S+A.MV.bagsak.a+12&&d<1.88&&p.read>0&&rnd()<(know&&top==='bagsak'?.3:.04+.08*p.read)){go('kamay');B.cool=50;return}
  // out of breath, your hand hangs: anyone who reads takes it
  if(you.st<20&&you.act!=='block'&&d<1.88&&p.read>0&&rnd()<.05+.06*p.read){go('kamay');B.cool=50;return}
  // punish: an open hand in reach, or a long recovery
  if(s.open&&A.open(you)&&d<1.88&&rnd()<p.hand){go('kamay');B.cool=60;return}
  const m=A.MV[s.act],rec=m&&m.r&&s.t>s.S+m.a+2&&you.act===s.act;
  if(rec&&rnd()<.13*(.4+p.def)){if(d<1.8){go(know&&top==='kamay'&&A.open(you)&&rnd()<.6?'kamay':'abot');B.cool=60;return}}
  if(s.act==='block'&&s.t>12&&d<1.75&&rnd()<.035){go('dukot');B.cool=80;return}
  // the tell: a moment of it, standing still, and then the attack, if you are still there to be hit
  if(B.tell){me.walk=0;me.tell=++B.tell.t;if(B.tell.t<B.tell.n)return;const a=B.tell.a;B.tell=null;me.tell=0;if(d<=B.far+.12)strike(a);else B.cool=20+rnd()*20;return}
  if(--B.cool<=0){const down=G.score[i]<G.score[1-i]||(G.score[i]===G.score[1-i]&&G.adv===1-i),bored=G.idle/900,tired=me.st<34?.3:1,rate=Math.min(.95,tired*p.rate*(1+.4*down+1.6*bored*bored));B.cool=60+rnd()*90;
   if(rnd()<rate){const w={...p.atk};if(B.copy)w[B.copy]=(w[B.copy]||0)*1.5+4;if(s.act==='bagsak'||(know&&top==='bagsak')){w.jump=0;w.extended=0;w.abot=(w.abot||0)*.5+(d<far0(me,'abot')?3*p.read:0);w.dukot=0;w.fake=4}if(know&&(top==='kamay'||top==='dukot'))w.fake*=.2;if(know&&top==='abot'){w.fake*=.25;w.jump*=.4}if(know&&top==='abot'){w.abot*=.15;w.dukot=(w.dukot||0)*.3}
     const a=B.want && w[B.want]?B.want:pick(w,rnd()),far={jump:far0(me,'longjump')-.06,fake:far0(me,'longjump')+.05,extended:far0(me,'extended')-.12,abot:far0(me,'abot')-.02,dukot:far0(me,'dukot')-.02}[a];
     if((a==='jump'&&me.st<30)||(a==='extended'&&me.st<40))return;if(d>far&&(a==='jump'||a==='abot')&&d<far+.42&&rnd()<p.skip&&me.st>36){B.want=null;B.plan=rnd()<.28?'guard':a;B.when=6+rnd()*5;go('skip');B.cool=120+rnd()*110;return}if(d>far){B.goal=far-.1;B.want=B.want?null:a;B.cool=16+rnd()*22;return}
     B.want=null;if(a===p.tell&&p.tn){B.tell={a,t:0,n:p.tn};B.far=far;me.walk=0;return}strike(a);return}
   B.goal=p.gap+(rnd()-.5)*.4}
  // the edge is right behind: walk round you to the side with more mat, and stop once there is room to step back again
  if(edge<.55&&!B.rd&&(B.rw=(B.rw||0)-1)<=0){B.rw=24;if(rnd()<.35+.5*p.read){const side=q=>{const a=q*.95,x=me.x-you.x,z=me.z-you.z,c=Math.cos(a),n=Math.sin(a);return A.room({x:you.x+x*c-z*n,z:you.z+x*n+z*c,h:me.h+a})},l=side(1),r=side(-1);B.rd=(Math.abs(l-r)<.2?rnd()<.5:l>r)?-1:1;B.rn=0}}
  if(B.rd){if(edge>1.1||++B.rn>170||d>3.4)B.rd=0;else{me.round=B.rd;me.walk=0;return}}
  if(know&&(top==='abot'||top==='kamay'||top==='dukot')&&B.goal<2.15)B.goal=2.15+rnd()*.2;
  // one decision, one walk: they set off only when it's worth a step, take whole steps, and stand a moment before changing their mind
  {const off=d-B.goal,want=off>.16?1:off<-.2&&edge>.5?-1:0,w=B.wk||0;B.wt=(B.wt||0)-1;if(w&&(w>0?off<.03:off>-.05||edge<=.5)&&B.wt<=0){B.wk=0;B.wt=9}else if(!w&&want&&B.wt<=0){B.wk=want;B.wt=12}else if(w&&want===-w&&B.wt<=0){B.wk=0;B.wt=5}me.walk=B.wk||0}}}
// Practice: the rival throws one chosen attack over and over, from a distance where it lands, and waits for you in between.
// ask() says what to throw now: {kind, slow}. Their own sign comes before the attack it belongs to, as it does in a match.
// low: a skip into a dukot. corner: the same attacks, with the edge right behind you
const DRILLS={longjump:['jump'],feint:['jump','fake'],extended:['extended'],abot:['abot'],dukot:['dukot','low'],bagsak:['bagsak'],corner:['dukot','low','dukot','jump','abot'],all:['jump','fake','extended','abot','dukot','low'],none:[]};
function drill(who,ask,rnd=Math.random){const A=Bout,p=LIST.find(r=>r.id===who)||LIST[0];let wait=40,a=null,when=0,tell=0;const rest=()=>{a=null;tell=0;wait=45+rnd()*55};
 return(G,i)=>{const me=G.f[i],you=G.f[1-i],o=ask(),L=DRILLS[o.kind]||[];me.tell=0;if(G.phase!=='fight'){me.walk=0;me.wantBlock=false;rest();return}
  if(me.act==='lunge'){me.walk=0;if(me.t<=1)me.real=a==='jump';if(a!=='jump')rest();else if(me.t>=when){A.act(G,i,'longjump');rest()}return}
  if(me.act==='skip'){me.walk=0;if(a==='low'&&me.t>=6){A.act(G,i,'dukot');rest()}return}
  if(me.act!=='idle'){me.walk=0;rest();return}
  if(a&&!L.includes(a))rest();if(!a)a=L[rnd()*L.length|0]||null;
  const d=A.dist(G)/A.K,far={jump:A.reach(me,'longjump')/A.K-.12,fake:A.reach(me,'longjump')/A.K-.12,extended:A.reach(me,'extended')/A.K-.3,abot:A.reach(me,'abot')/A.K-.08,dukot:A.reach(me,'dukot')/A.K-.08,low:A.reach(me,'dukot')/A.K+.3,bagsak:2.1}[a]||2.3,off=d-far,edge=A.room(me)/A.K;
  // wait a step further out than the attack reaches, so a short one has to walk in first
  const home=Math.max(far,2.05),go=wait>0?home:far;if(!tell)me.walk=d-go>.05?1:d-go<-.12&&edge>.5?-1:0;if(!a)return;if(!tell&&(--wait>0||off>.06))return;
  me.walk=0;const n=a===p.tell?o.slow?24:17:1;if(++tell<n){me.tell=tell;return}
  if(a==='jump'||a==='fake'){when=6+rnd()*3;A.act(G,i,'longjump')}else if(a==='low')A.act(G,i,'skip');else{A.act(G,i,a);rest()}}}
return{LIST,LEVELS,DRILLS,level,brain,drill}})();
if(typeof module!=='undefined')module.exports=Rivals;
