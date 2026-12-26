{
const $=i=>document.getElementById(i),A=Bout,L=Rivals.LIST,still=matchMedia('(prefers-reduced-motion:reduce)');
const O={me:'khelsy',rival:'ceejay',mode:'buttons',reach:true,sound:true,lj:'fast',mood:'day',level:'normal',gfx:'auto',fps:false};try{Object.assign(O,JSON.parse(localStorage.getItem('arnis-opt2')||'{}'))}catch{}
const CL=Cast.L;if(!CL[O.me])O.me='khelsy';if(!L.some(r=>r.id===O.rival))O.rival=L[0].id;if(O.mood!=='dusk')O.mood='day';const LV=Rivals.LEVELS,lvl=()=>LV.find(l=>l.id===O.level)||LV[1];O.level=lvl().id;
// graphics: auto steps down to light by itself on a phone that kept struggling last time
const GFX=['auto','low','high'],slowed=()=>{try{return localStorage.getItem('arnis-slow')==='1'}catch{return false}},light=()=>O.gfx==='low'||(O.gfx==='auto'&&slowed());if(!GFX.includes(O.gfx))O.gfx='auto';let pf={n:0,t:0,js:0};
// net: a match against a friend over a link, or null. {host,state,foe,ready,foeReady,duel,rtt}
let campaign = null;
const player = () => campaign ? 'khelsy' : O.me;
let net=null;const foe=()=>net?.foe||campaign?.opponent||O.rival,online=()=>!!(net&&net.duel);
const side=id=>({who:id,sc:CL[id].sc}),fresh=()=>A.create({a:side(player()),b:side(foe()),untimed:!!campaign});
let slow=0,pun=false;const buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
let intro=0,ends=0;let G=fresh(),brain=null,playing=false,stop=0,callT=0,keys={},stick=0;
const save=()=>{try{localStorage.setItem('arnis-opt2',JSON.stringify(O))}catch{}},rv=()=>L.find(r=>r.id===foe())||L[0];
// ---- sound: short wooden knocks, made on the spot
let ac=null;const tok=(f,d,v)=>{if(!O.sound||!ac)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++){const t=i/ac.sampleRate;x[i]=(Math.sin(6.283*f*t)*.7+(Math.random()*2-1)*.5*Math.exp(-t*220))*Math.exp(-t*(6/d))*v}const s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start()};
// ---- call-outs
const call=(t,s='',n=60)=>{$('call').innerHTML='';$('call').append(t);if(s){const e=document.createElement('small');e.textContent=s;$('call').append(e)}callT=n};
// dash speeds: frames from the second tap to the strike at full distance
const LJ={slow:['slow',17],fast:['fast',13],max:['very fast',10]},ljs=()=>LJ[O.lj]||LJ.fast;
// reaction clock: from the first frame of the rival's attack to your first answer
let rx=null,was='idle';const sec=n=>(n/60).toFixed(2)+' s';
function react(){const r=G.f[1],f=P();if((A.ATK.includes(r.act)||r.act==='lunge'||r.act==='skip')&&was!==r.act&&!((r.act==='longjump'||was==='skip')&&rx))rx={m:r.act==='lunge'||r.act==='skip'?'longjump':r.act,from:G.frame,at:A.free(f)&&f.act!=='block'?null:'busy'};if(was==='longjump'||(was==='lunge'||was==='skip')&&!A.ATK.includes(r.act)){if(A.free(r))rx=null}was=r.act;if(rx&&rx.at===null&&f.act!=='idle')rx.at=G.frame-rx.from}
const again=()=>playing&&P().act==='lunge'&&P().t<=A.MV.lunge.to&&!P().commit;
// true while one tap on longjump continues a string
const linked=()=>{const f=P();return playing&&A.canLink(f,'longjump')&&(f.t<f.S+A.MV[f.act].a||A.linkNow(f))&&f.st>=A.need(f,'longjump')&&f.buf?.a!=='longjump'};
const canC=()=>playing&&P().ctr>0&&P().act!=='longjump'&&G.phase==='fight',canS=()=>playing&&G.phase==='fight'&&A.canSave(G,0)&&(P().act==='bounce'||G.f[1].ctr>0||P().slip>0)&&P().st>=A.saveCost(G);
const skp=()=>playing&&P().act==='skip'&&P().t<=A.MV.skip.to;
const rxt=()=>!rx?'':rx.at==='busy'?'':rx.at===null?'You didn’t react in time. ':`You reacted in ${sec(rx.at)}. `;
const NAME={idle:'an open guard',block:'a block',backstep:'a backstep',sidestep:'a sidestep',lunge:'a feint',skip:'a skip',bounce:'a blocked attack',stun:'a shaken guard'},nm=k=>NAME[k]||((k==='extended'||k==='abot'?'an ':'a ')+(A.MV[k]?.n||k).toLowerCase()),who=i=>i?rv().n:'You';
function events(){for(const e of G.ev){
 if(e.k==='go'){
   const m=A.RULE.win-1,[a,b]=G.score;
   if(!G.sudden&&(a===m||b===m)){
     const title = campaign ? 'Round point' : (a===b?'Last point':'Match point');
     const tied = campaign ? 'Next touch wins the round' : 'Next touch wins';
     call(title,a===b?tied:a===m?'You need one more':`${rv().n} needs one more`,60);
   }else call('Laban!','',38)
 }
 else if(e.k==='point'){stop=still.matches?3:9;slow=still.matches?0:G.end||e.last?34:22;tok(e.at==='head'?420:620,.12,.9);buzz(e.by===1?60:28);if(e.d)call('Walang malinaw','You both landed. No point.',75);else call((e.skip?'Skip ':'')+(e.str?.length>1?e.str.map(k=>A.MV[k].n).join(', '):A.MV[e.m].n)+'!',e.by?(pun?'You missed and they caught you open.':e.dry?'You had no stamina left to block.':e.vs==='block'&&e.m==='dukot'?'Dukot goes under a block. Dodge or bagsak it.':e.cnt?'Countered. Press Block after you’re stopped.':`${rxt()||'You were caught mid-move. '}It landed in ${sec(rx?G.frame-rx.from:0)}.`):pun?'They missed and you caught them open':e.cnt?'Your counter landed':`You score against ${nm(e.vs)}`,75);if(!e.d&&(G.end||pun||e.cnt))Stage.cutin(e.by,G.end?(G.score[e.by]>=A.RULE.win?'TAPOS!':'SUDDEN DEATH!'):pun?'EXPOSED!':'COUNTER!',G.end?44:34);if(e.by===1&&!e.d)G.log[G.log.length-1].rx=rxt();rx=null;logs()}
 else if(e.k==='undo'){stop=slow=0;$('call').innerHTML='';callT=0}
 else if(e.k==='clash'){stop=still.matches?2:6;tok(880,.07,.7);buzz(12);if(e.by===1)call(e.sg?'Skip block!':e.bk?'Backstep block!':'Blocked!','Longjump now to counter',e.sg||e.bk?44:34);else call('','Blocked. Press Block to recover!',34)}
 else if(e.k==='miss'&&e.dg){if(e.by===1)call('Dodged!','Longjump now to counter',34);else call('','They slipped it. Press Block to recover!',34)}
 else if(e.k==='counter'){tok(240,.09,.8);if(e.by===0||e.n>1)call(e.n>1?`Counter ${e.n}!`:'Counter!','',30)}
 else if(e.k==='save'&&!e.by)call('Recovered!','',22);
 else if(e.k==='stale'&&!e.by)call('','Same strike again: slower, and it costs more',34);
 else if(e.k==='empty')e.by?call('','They’re leaning in. Longjump!',30):call('','Nobody swung. Time a block or a backstep!',36);
 else if(e.k==='slip')call('Slipped',e.by?'Your hand was guarded. Punish it!':'Their hand was guarded',30);
 else if(e.k==='link')tok(300,.05,.5);
 else if(e.k==='palo'){tok(e.n>1?250:330,.06,.5);if(!e.by)buzz(e.n>1?18:10)}
 else if(e.k==='fwd'&&!e.by)call('','No bagsak yet: your weight is forward',42);
 else if(e.k==='spent'&&!e.by)call('','No attack after a longjump. Block, or get your feet back',42);
 else if(e.k==='tired'&&!e.by)call('','Not enough stamina for that',36);
 else if(e.k==='break')call('Break','Too close. Back to your lines.',60);
 else if(e.k==='sudden')call('Sudden death','Next touch wins.',90);
 else if(e.k==='over')over(e)}}
// after a match: how it ran on this phone, so a slow one can be explained
function report(){if(pf.n<120)return;const g=Stage.gpu(),fps=Math.round(1000*pf.n/pf.t);$('pr').textContent=g.soft?`${fps} frames a second. This browser isn’t using your graphics chip: try Chrome, or turn on hardware acceleration.`:`${fps} frames a second, ${(pf.js/pf.n).toFixed(1)} ms of work each, ${g.w}×${g.h}, ${g.name}`;if(net&&net.rtt)$('pr').textContent+=` Your friend’s phone answers in ${Math.round(net.rtt)} ms.`;$('pr').hidden=false}
function over(e){if(campaign)return finishCampaignRound();playing=false;report();const w=e.w,s=G.score;Stage.O.hero=w;if(w>=0)call(CL[w?foe():O.me].n+' wins!',`${s[w]} to ${s[1-w]}`,200);clearTimeout(ends);$('mt').textContent=w===0?'You win':`${rv().n} wins`;ui();$('ms').textContent=`${s[0]} to ${s[1]}, on ${e.how}.${G.log.length&&G.adv>=0?` ${who(G.adv)} scored first.`:''}`;$('go').textContent='Again';$('menu').dataset.m='end';if(net){net.ready=net.foeReady=false;lobby()}ends=setTimeout(()=>{if(!playing){$('call').innerHTML='';$('menu').hidden=false}},w<0?1500:3200)}
function logs(){
 const q=campaign ? [...campaign.rounds.map(r=>r.log),G.log].flatMap((log,i)=>log.map(p=>({...p,round:i+1}))) : G.log;$('log').innerHTML=q.length?q.slice().reverse().map(p=>`<div><span>${p.round?'R'+p.round:clock(p.sec)}</span><b>${p.score[0]}–${p.score[1]}</b><span>${p.by===2?'Walang malinaw: '+A.MV[p.m].n+' and '+A.MV[p.m2].n+' landed together, no point':who(p.by)+(p.by?' scored':' scored')+' with '+(p.str?.length>1?p.str:[p.m]).map(k=>A.MV[k].n).join(', then ')+' against '+nm(p.vs)+(p.rx?'. '+p.rx:'')}</span></div>`).join(''):'<p>Fight a match and every point shows up here: what scored, what it beat and how fast you reacted.</p>'}
const clock=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
let winded=false;function hud(){{const t=playing&&A.heavy(P())>0;if(t&&!winded&&callT<=0){winded=true;call('Tired!','Your strikes wind up and come slow. Stand still to breathe.',52)}else if(!t&&P().st>A.TIRED+8)winded=false}for(const i of [0,1]){const f=G.f[i],b=$('t'+i);b.children[0].style.width=f.cap+'%';b.children[1].style.width=f.st+'%';b.classList.toggle('low',f.st<A.TIRED);$('s'+i).textContent=G.score[i];[...$('p'+i).children].forEach((q,n)=>q.classList.toggle('on',(i?4-n:n)<G.score[i]));$('a'+i).hidden=!!campaign||G.adv!==i}
 const w=canC()?'Counter!':skp()?'Skip!':again()?'Again!':P().act==='extended'&&playing?'Doblete!':linked()?'Combo!':'Longjump',v=canS()?'Recover!':skp()?'Skip block':playing&&P().act==='backstep'?'Back block':'Block';if(bb.textContent!==v){bb.textContent=v;bb.classList.toggle('hot',v!=='Block')}ab.classList.toggle('fwd',playing&&A.forward(P()));{const v=playing&&A.spent(P())&&!canC();ab.classList.toggle('off',v);lb.classList.toggle('off',v)}bb.classList.toggle('fwd',playing&&P().gd>0&&!canS());
 for(const b of $('btns').children){const k=b.dataset.k,c=k==='longjump'?A.COST.lunge:k==='bagsak'?A.COST[aim()]:0;b.classList.toggle('low',playing&&P().st<c)}
 {const a=performance.now()-shownAt<350?shown:aim(),q=ab.querySelector('b'),n=A.MV[a].n;if(q.textContent!==n){q.textContent=n;ab.classList.toggle('alt',a!=='bagsak')}ab.classList.toggle('hot',skp()&&a==='abot')}
 {const q=lb.querySelector('b');if(q.textContent!==w){q.textContent=w;lb.classList.toggle('hot',w!=='Longjump')}const D=A.dist(G),on=playing&&O.reach&&G.phase==='fight',ra=on&&D<=A.reach(P(),'abot');ab.classList.toggle('in',ra);lb.classList.toggle('in',on&&!ra&&D<=A.reach(P(),'longjump'))}
 $('clk').textContent=G.sudden?'0:00':clock(Math.ceil(G.clock/60))}
// before the first bell: a look at each face, then the bow-in. Any tap or key skips it.
const INTRO=150,meet=()=>{const k=intro>75?1:0,id=k?foe():player();if(intro===INTRO||intro===75)call(CL[id].n,k?'Red corner':'Blue corner',74);Stage.O.close=k;Stage.O.face=intro%75<44&&intro%75>0?'focus':null;if(--intro<=0)met()},met=()=>{intro=0;Stage.O.close=-1;Stage.O.face=null;call('Handa','',45)};
// A campaign bout owns the round history and observations. Every round gets fresh fighters.
function showStory(title, text, details, action, proceed) {
  const {index, chapter, wins, rounds} = campaign;
  const cleared = Campaign.progress();
  const introCard = !rounds.length;
  $('menu').hidden = false;
  $('panel').hidden = true;
  $('story').hidden = false;
  $('chapter').textContent = chapter;
  $('boutCount').textContent = `Bout ${index + 1} / ${Campaign.count}`;
  $('route').replaceChildren();
  for (let i = 0; i < Campaign.count; i++) {
    const segment = document.createElement('i');
    if (i < cleared) segment.className = 'done';
    if (i === index) segment.className = 'current';
    $('route').append(segment);
  }
  $('storyTitle').textContent = title;
  $('series').textContent = introCard ? 'VS' : wins.join(' – ');
  $('opponent').textContent = rv().n;
  $('storyText').textContent = text;
  $('details').textContent = details;
  $('saveWarning').hidden = Campaign.saved;
  $('prevBout').hidden = $('nextBout').hidden = !introCard || !cleared;
  $('prevBout').disabled = index === 0;
  $('nextBout').disabled = index >= Math.min(cleared, Campaign.count - 1);
  $('continue').textContent = action;
  $('continue').onclick = proceed;
  $('menu').scrollTop = 0;
  $('continue').focus({preventScroll: true});
}

function previewBout(index) {
  campaign = Campaign.create(index);
  pose();
  const level = LV.find(l => l.id === campaign.level);
  showStory(campaign.title, campaign.story,
    `${level.n} · Best of 3 rounds · First to 5 each round`,
    index < Campaign.progress() ? 'Replay bout' : 'Start bout', () => start());
}

function coachingTip(round) {
  const scored = round.log.filter(point => point.by === 1);
  if (!scored.length) return 'They’ve seen your moves. Change your opener next round.';
  const last = scored[scored.length - 1];
  if (last.cnt) return 'They scored on a counter. Tap Block when your attack gets stopped.';
  const tips = {
    longjump: 'Time a backstep as the dash begins, then counter with a longjump.',
    extended: 'Block both swings of the extended longjump before you counter.',
    bagsak: 'Wait for the bagsak to miss, then longjump while their guard is down.',
    abot: 'Watch for the start of the abot. A quick kamay can catch their hand.',
    kamay: 'Your hand is open during a feint. Feint from farther away to avoid the kamay.',
    dukot: 'Dukot slips under your guard. Try a backstep or bagsak.'
  };
  return tips[last.m];
}

function showResult() {
  const {index, rounds, winner} = campaign;
  const last = rounds[rounds.length - 1];
  const summary = rounds.map((r, i) => `R${i + 1}   ${r.score.join('–')}`).join('    ·    ');
  const name = rv().n;
  if (winner === undefined) {
    const title = last.w === 0 ? `You win round ${rounds.length}` : `${name} wins round ${rounds.length}`;
    const stakes = rounds.length === 2 ? 'One round each. Next round wins the bout.'
      : last.w === 0 ? 'One more round takes the bout.' : 'Win the next round to stay in it.';
    showStory(title, stakes + ' ' + coachingTip(last), summary, `Start round ${rounds.length + 1}`, () => start());
  } else if (winner === 1) {
    showStory(`${name} wins the bout`, `Try again from round one. ${coachingTip(last)}`, summary,
      'Retry bout', () => {
        campaign = Campaign.create(index);
        start();
      });
  } else if (index === Campaign.count - 1) {
    showStory('Regional champion', Campaign.ending, summary, 'Replay season', () => previewBout(0));
  } else {
    const next = Campaign.create(index + 1);
    showStory('You win the bout', `Next up, ${CL[next.opponent].n} in the ${next.chapter.toLowerCase()}.`,
      summary, 'Next bout', () => previewBout(index + 1));
  }
}

function updateRoundScore() {
  $('roundScore').textContent = campaign.wins.join(' – ');
  $('roundScore').setAttribute('aria-label', `Rounds won. You ${campaign.wins[0]}, ${rv().n} ${campaign.wins[1]}`);
}

function finishCampaignRound() {
  playing = false;
  Campaign.finishRound(campaign, G);
  const {rounds, winner} = campaign;
  const w = G.over.w;
  updateRoundScore();
  Stage.O.hero = w;
  const subject = w === 0 ? 'You win' : rv().n + ' wins';
  call(subject + (winner === undefined ? ` round ${rounds.length}` : ' the bout'), G.score.join(' – '), 120);
  clearTimeout(ends);
  ends = setTimeout(() => {
    $('call').replaceChildren();
    showResult();
  }, still.matches ? 300 : 1500);
}

function closeCampaign() {
  campaign = null;
  $('story').hidden = true;
  $('panel').hidden = false;
  $('rounds').hidden = true;
  $('clk').hidden = false;
  $('menu').dataset.m = '';
  $('continue').onclick = null;
}

$('campaign').onclick = () => previewBout(Math.min(Campaign.progress(), Campaign.count - 1));
$('prevBout').onclick = () => previewBout(campaign.index - 1);
$('nextBout').onclick = () => previewBout(campaign.index + 1);
$('backMenu').onclick = () => $('ps').click();

function start(m) {
  const r = rv();
  G = fresh();
  if (m?.id) net.duel = Duel.create({me: net.host ? 0 : 1, id: m.id, delay: m.delay, sides: [side(m.a), side(m.b)]});
  brain = net ? null : Rivals.brain(Rivals.level(r, campaign?.level || O.level), Math.random, campaign?.memory);
  dress();
  Stage.reset();
  Stage.before(G);
  acc = 0;
  rx = null;
  was = 'idle';
  playing = true;
  stop = slow = 0;
  $('menu').hidden = true;
  if (campaign) {
    $('story').hidden = true;
    ui();
    $('clk').hidden = true;
    $('rounds').hidden = false;
    $('roundNumber').textContent = `Round ${campaign.rounds.length + 1}`;
    updateRoundScore();
  }
  logs();
  clearTimeout(ends);
  pf = {n: 0, t: 0, js: 0};
  intro = still.matches || campaign?.rounds.length ? 0 : INTRO;
  if (!intro) call('Handa', '', 45);
  if (!net) wake();
  if (!full && (innerHeight < innerWidth || innerWidth < 700)) $('arena').scrollIntoView({block: 'start'});
}
const wake=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}if(!full&&matchMedia('(pointer:coarse)').matches)setFull(true)};
// ---- full screen landscape. If the browser won't turn the screen, the game turns itself.
let full=false,native=false;const turned=()=>$('arena').classList.contains('rot');
const fit=()=>$('arena').classList.toggle('rot',full&&innerHeight>innerWidth);
async function setFull(v){full=v;document.documentElement.classList.toggle('fs',v);$('arena').classList.toggle('fs',v);$('fs').setAttribute('aria-label',v?'Leave full screen':'Full screen landscape');fit();
 try{if(v){await document.documentElement.requestFullscreen?.();native=!!document.fullscreenElement;if(matchMedia('(pointer:coarse)').matches)await screen.orientation?.lock?.('landscape')}else if(document.fullscreenElement)await document.exitFullscreen()}catch{}fit()}
addEventListener('resize',fit);document.addEventListener('fullscreenchange',()=>{if(native&&!document.fullscreenElement){native=false;if(full)setFull(false)}});$('fs').onclick=()=>setFull(!full);
// ---- the player
const P=()=>G.f[0],go=(a,o)=>playing&&!intro&&(online()?net.duel.push(a==='sidestep'?(o.side<0?'up':'down'):o?.swap?a+'+':a):A.act(G,0,a,o)),
 block=v=>{const f=P();if(online())net.duel.held=v;else f.wantBlock=v;if(v)go('block')};
// One button for four strikes: a tap is bagsak, a flick right abot (the head), up kamay (the hand), down dukot (the foot). On a keyboard an arrow held with the strike key does the same
let near=null,nearAt=0;const DIR={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'},FLICK={up:'kamay',down:'dukot',right:'abot'},let_go=(d,since,t)=>{if(d==='right'?t-since<220:(d==='up'||d==='down')&&P().act!=='sidestep'){near=d;nearAt=performance.now()}};
const aim=()=>{const d=keys.arrowup||keys.w?'up':keys.arrowdown||keys.s?'down':keys.arrowright||keys.d?'right':performance.now()-nearAt<(near==='right'?250:150)?near:null;return FLICK[d]||(skp()?'abot':'bagsak')};
const swap=d=>{const a=FLICK[d],f=P();return !!a&&(online()?net.duel.fresh():f.act==='bagsak'||f.buf&&f.buf.a==='bagsak'||(f.act==='abot'&&a!=='abot'))&&go(a,{swap:true})};
let held=null;const flash=t=>{$('ink').innerHTML=t};
// ---- direction pad: hold left or right to step, double tap back to backstep, tap up or down to sidestep
const DBL=280;let tap={d:null,t:-1e9},hop=-1e9;
// double tap: back is a backstep, forward a skip, up or down a sidestep
const twice=(d,t)=>{if(d==='left'&&t-hop<DBL){hop=-1e9;tap={d:null,t:-1e9};go('backstep');return true}if(tap.d===d&&t-tap.t<DBL){tap={d:null,t:-1e9};nearAt=0;near=null;if(d==='left'){hop=t;go('backstep')}else if(d==='right')go('skip');else go('sidestep',{side:d==='up'?-1:1});return true}tap={d,t};return false};
function dir(d,t,fresh){if(d===held)return;t=t||performance.now();held=d;for(const e of $('pad').children)e.classList.toggle('on',e.dataset.d===d);stick=d==='right'?1:d==='left'?-1:0;
 if(d&&fresh)twice(d,t)}
// inside the turned landscape view, the screen's down is the game's right
const at=e=>{const r=$('arena').getBoundingClientRect();return turned()?[e.clientY-r.top,r.right-e.clientX]:[e.clientX-r.left,e.clientY-r.top]};
{const z=$('pad');let id=null;const read=(e,f)=>{const r=z.getBoundingClientRect(),cx=e.clientX-(r.left+r.width/2),cy=e.clientY-(r.top+r.height/2),[x,y]=turned()?[cy,-cx]:[cx,cy];if(Math.hypot(x,y)<r.width*.08)return;dir(Math.abs(x)>=Math.abs(y)?(x>0?'right':'left'):y>0?'down':'up',e.timeStamp,f)};
z.onpointerdown=e=>{e.preventDefault();id=e.pointerId;try{z.setPointerCapture(id)}catch{}held=null;read(e,true)};z.onpointermove=e=>{if(e.pointerId===id)read(e,false)};const up=e=>{if(e.pointerId===id){id=null;dir(null)}};z.onpointerup=up;z.onpointercancel=up}
{ // right thumb pad: forward is the first longjump tap, a tap while you're in it commits
const z=$('rz');let p=null;const line=()=>{flash(`<polyline points="${p.q.map(a=>a.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`)};
z.onpointerdown=e=>{e.preventDefault();try{z.setPointerCapture(e.pointerId)}catch{}z.classList.add('used');const c=again()||linked()||canC();p={o:at(e),t:e.timeStamp,s:c?'dash':'block',q:[at(e)]};if(c)go('longjump');else block(true)};
z.onpointermove=e=>{if(!p)return;const q=at(e),dx=q[0]-p.o[0],dy=q[1]-p.o[1],X=Math.abs(dx),Y=Math.abs(dy);p.q.push(q);line();if(p.s==='longjump'&&dx>110){p.s='extended';go('extended',{swap:true});return}if(p.s!=='block'||Math.max(X,Y)<25)return;p.s=X>Y?(dx>0?'longjump':'bagsak'):dy<0?'abot':'dukot';block(false);go(p.s)};
const up=e=>{if(!p)return;if(p.s==='block'){block(false);if(e.type==='pointerup'&&e.timeStamp-p.t<170)go('kamay')}p=null;setTimeout(()=>{if(!p)flash('')},160)};z.onpointerup=up;z.onpointercancel=up}
const press=(k,d)=>{if(k==='block')block(d);else if(d)go(k==='bagsak'?aim():k)};
// longjump is the big one in the corner, with block beside it and the strike button above
$('btns').innerHTML=[['longjump','<b>Longjump</b><small>Extended →</small>'],['bagsak','<small>↑ Kamay</small><b>Bagsak</b><small>Abot →</small><small>↓ Dukot</small>'],['block','Block']].map(([k,n])=>`<button class="rb" data-k="${k}">${n}</button>`).join('');
// The strike goes off as the thumb lands, so a tap loses no time, and a flick just after turns it into another. In the middle of a move it waits a moment for the flick instead.
let fk=null,shown=null,shownAt=-1e9;const FAR=13,drop=()=>{if(fk&&!fk.done){fk.done=true;go(aim())}},flickOn=e=>{fk={o:at(e),done:false,used:false};const f=P();if(A.free(f)||skp()||f.act==='lunge')drop();else{const k=fk;setTimeout(()=>{if(k===fk)drop()},130)}},
 flickMove=e=>{if(!fk||fk.used)return;const q=at(e),x=q[0]-fk.o[0],y=q[1]-fk.o[1];if(Math.hypot(x,y)<FAR)return;const d=Math.abs(x)>=Math.abs(y)?(x>0?'right':'left'):y>0?'down':'up';fk.used=true;if(!FLICK[d])return drop();if(fk.done)swap(d);else{fk.done=true;go(FLICK[d])}shown=FLICK[d];shownAt=performance.now()},flickOff=e=>{if(e.type==='pointerup'){flickMove(e);drop()}fk=null};
// the longjump button flicked right (or up, away from the edge of the screen): the first tap turns into the extended longjump
let lj=null;const ljOn=e=>{lj={o:at(e),ok:!(canC()||skp()||linked()||again())};go('longjump')},ljMove=e=>{if(!lj||!lj.ok)return;const q=at(e),x=q[0]-lj.o[0],y=q[1]-lj.o[1];if(Math.max(x,-y)<18||y>Math.abs(x))return;lj.ok=false;go('extended',{swap:true})},ljOff=e=>{if(e.type==='pointerup')ljMove(e);lj=null};
const lb=$('btns').children[0],bb=$('btns').querySelector('[data-k=block]'),ab=$('btns').querySelector('[data-k=bagsak]');$('btns').oncontextmenu=$('pad').oncontextmenu=e=>e.preventDefault();
for(const b of $('btns').children){const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}k==='bagsak'?flickOn(e):k==='longjump'?ljOn(e):press(k,true)};if(k==='bagsak')b.onpointermove=flickMove;if(k==='longjump')b.onpointermove=ljMove;b.onpointerup=b.onpointercancel=e=>k==='bagsak'?flickOff(e):k==='longjump'?ljOff(e):press(k,false)}
const KEY={k:'bagsak',i:'bagsak',l:'longjump',j:'extended',o:'block'};
addEventListener('keydown',e=>{if(!playing||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();if(KEY[k]||/^(arrow|a$|d$|w$|s$| $)/.test(k))e.preventDefault();if(e.repeat)return;keys[k]=e.timeStamp;const d=DIR[k];if(KEY[k])press(KEY[k],true);else if(d){if(!swap(d))twice(d,e.timeStamp)}else if(k===' ')go('backstep')});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(DIR[k]&&keys[k])let_go(DIR[k],keys[k],e.timeStamp);delete keys[k];if(KEY[k])press(KEY[k],false)});addEventListener('blur',()=>{keys={};dir(null);block(false)});
// ---- menu and options
function ui(){A.MV.longjump.s=net?LJ.fast[1]:ljs()[1];$('lj').textContent=`Dash: ${ljs()[0]}`;$('riv').innerHTML=L.map(r=>`<button class="b" data-k="${r.id}" aria-pressed="${r.id===O.rival}">${r.n}</button>`).join('');$('lv').innerHTML=LV.map(l=>`<button class="b" data-k="${l.id}" aria-pressed="${l.id===O.level}">${l.n}</button>`).join('');$('ld').textContent=lvl().e;$('gq').innerHTML=`Graphics<br>${{auto:slowed()?'Auto (light)':'Auto',low:'Light',high:'High'}[O.gfx]}`;$('me').innerHTML=Object.entries(CL).map(([k,c])=>`<button class="b" data-k="${k}" aria-pressed="${k===O.me}">${c.n}</button>`).join('');$('md').textContent=CL[O.me].say;$('rd').textContent=rv().e;$('rn').textContent=net||campaign||O.level==='normal'?rv().n:`${rv().n} (${lvl().n})`;$('yn').textContent=`${CL[player()].n} (you)`;$('mo').textContent=O.mood==='day'?'Court: afternoon':'Court: dusk';$('fr').setAttribute('aria-pressed',O.fps);$('fp').hidden=!O.fps;$('mS').setAttribute('aria-pressed',O.mode==='swipe');$('mB').setAttribute('aria-pressed',O.mode!=='swipe');$('rg').setAttribute('aria-pressed',O.reach);Stage.O.reach=O.reach&&playing;$('sn').setAttribute('aria-pressed',O.sound);$('rz').hidden=O.mode!=='swipe';$('btns').hidden=O.mode==='swipe';save()}
$('riv').onclick=e=>{const b=e.target.closest('button');if(b){O.rival=b.dataset.k;ui();pose()}};$('me').onclick=e=>{const b=e.target.closest('button');if(b){O.me=b.dataset.k;ui();pose();if(net){net.ready=false;tell();lobby()}}};$('lv').onclick=e=>{const b=e.target.closest('button');if(b){O.level=b.dataset.k;ui()}};$('gq').onclick=()=>{O.gfx=GFX[(GFX.indexOf(O.gfx)+1)%GFX.length];try{localStorage.removeItem('arnis-slow')}catch{}save();$('go').disabled=true;$('mt').textContent='Changing the graphics…';location.reload()};$('mo').onclick=()=>{O.mood=O.mood==='day'?'dusk':'day';if(Stage.ready)Stage.mood(O.mood);ui()};$('fr').onclick=()=>{O.fps=!O.fps;ui()};$('go').onclick=()=>net?ready():start();$('mS').onclick=()=>{O.mode='swipe';ui()};$('mB').onclick=()=>{O.mode='buttons';ui()};$('rg').onclick=()=>{O.reach=!O.reach;ui()};$('lj').onclick=()=>{const k=Object.keys(LJ);O.lj=k[(k.indexOf(O.lj)+1)%k.length];ui()};$('sn').onclick=()=>{O.sound=!O.sound;ui()};
// swap in the chosen pair, behind the menu
const dress=()=>{if(Stage.ready)[player(),foe()].forEach((id,i)=>{if(Stage.who[i]!==id)Stage.cast(i,id)})};
let posing=0;const pose=()=>{clearTimeout(posing);posing=setTimeout(()=>{if(playing||!Stage.ready)return;dress();G=fresh();Stage.reset();Stage.before(G);logs()},30)};
addEventListener('pointerdown',()=>{if(!net&&playing&&intro>0&&intro<INTRO-6)met()},true);addEventListener('keydown',e=>{if(!net&&playing&&intro>0&&!e.repeat)met()},true);
$('ps').onclick=()=>{if(net)return leave();clearTimeout(ends);if(campaign)closeCampaign();if(intro)met();playing=false;$('call').innerHTML='';pose();menu();$('menu').hidden=false};const menu=()=>{ui();$('mt').textContent='Choose your fighters';$('ms').textContent='You’re in blue, on the left. Any touch scores, and the first to 5 wins.';$('go').textContent='Laban!';$('go').disabled=false;lobby()};
// ---- a friend by link. The one who makes the room is the host; the link carries the room's code
const VER=12,hasNet=!!(window.Link&&window.Duel),FAIL={old:'Your friend has an older version of the game. Ask them to reload the page.',full:'That match already has two players. You’ll get in if one of them leaves.',blocked:'You found each other, but your two networks won’t connect. Get both phones on the same Wi-Fi, or let one use the other’s hotspot.',asleep:'Your friend’s page is asleep. Ask them to open the game again and keep it on the screen.',offline:'Can’t reach the matchmaking service. Check your internet. Trying again…',tab:'You opened this match in another tab. Carry on there.',none:'This browser can’t play online. Open the link in Chrome or Safari.'};
const tell=()=>net?.state==='linked'&&Link.send({t:'hi',v:VER,who:O.me,ready:net.ready});
function lobby(){const n=net;$('campaign').hidden=!!n||!Stage.ready;$('lr').parentElement.hidden=$('lw').hidden=!!n;$('ol').hidden=!n;$('pf').hidden=!hasNet;$('gq').hidden=!!n;$('pf').textContent=n?'Leave':'Play a friend';if(!n)return;
 const link=n.state==='linked',name=n.foe?CL[n.foe].n:'';$('inv').hidden=!n.mine||link;
 $('os').textContent=n.say||(link?(n.foe?`${name} is across the mat. ${n.foeReady?'They’re ready.':n.ready?'Waiting for them to press Ready.':'Press Ready when you are.'}${n.rtt?` Connection: ${n.rtt<90?'good':n.rtt<180?'fair, some hits may look late':'slow, expect corrections'} (${Math.round(n.rtt)} ms).`:''}`:'Connected.'):n.state==='waiting'?(n.mine?'Send this link to your friend, then come straight back here. The match can’t start while this page is in the background.':'Your friend isn’t here yet. Keep this page on the screen; they join when they open the link.'):n.host?'Opening a room…':'Finding your friend. They need to have the game open.');
 if(!playing&&$('menu').dataset.m!=='end'){$('mt').textContent=n.mine?'Play a friend':'You’ve been challenged';$('ms').textContent='You both see yourselves in blue, on the left. First to 5.'}
 $('go').textContent=n.ready?'Not ready':'Ready';$('go').disabled=!link||!n.foe||!Stage.ready}
let found=()=>{};
function join(code,host){if(campaign)$('ps').click();leave(true);net={host,mine:host,code,state:'opening',foe:null,ready:false,foeReady:false,duel:null,rtt:0,say:''};
 history.replaceState(null,'',(host?'#host=':'#join=')+code);$('ou').value=location.href.split('#')[0]+'#join='+code;ui();lobby();
 Link.open(code,host,{state(s,why,seat){if(!net)return;const was=net.state;net.state=s;net.host=seat;if(s==='linked'||s==='failed'||(s==='waiting'&&seat))setTimeout(found,120);net.say=FAIL[why]||'';if(s==='linked')tell();else if(was==='linked'){net.ready=net.foeReady=false;if(playing)halted('The connection dropped, so this match was stopped.');else if(!why)net.say='Your friend left or lost the connection. Trying again…'}lobby()},
  rtt(ms){if(net){net.rtt=ms;if(!playing)lobby()}},msg(m){if(net)heard(m)}})}
// the friend has a newer version: fetch it and come back to the same room, once
function renew(v){const k='arnis-new';let did='';try{did=sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch{}if(did===String(v)){net.say='The game was just updated. Reload this page in a few minutes.';lobby();return}location.replace(location.pathname+'?u='+v+location.hash)}
function heard(m){if(m.t==='i'){net.duel?.take(m);return}
 if(m.t==='hi'){if(m.v!==VER){if(m.v>VER)renew(m.v);else{net.say=FAIL.old;lobby()}return}if(!Object.hasOwn(CL,m.who))return;const c=net.foe!==m.who;net.say='';if(playing)return;net.foe=m.who;net.foeReady=!!m.ready;if(c){ui();pose()}lobby();begin()}
 else if(m.t==='go'&&!net.host&&!playing&&Number.isInteger(m.id)&&m.a===net.foe&&m.b===O.me&&m.delay>=1&&m.delay<=6){net.ready=true;net.moved=performance.now();$('menu').dataset.m='';start(m)}
 else if(m.t==='bye'){if(playing)halted('Your friend left the match.');else{net.foe=null;net.ready=net.foeReady=false;net.say='Your friend left.';lobby()}}}
// the host starts it once both are ready, and picks how many frames to hold presses back
function begin(){if(!net.host||!net.ready||!net.foeReady||playing||!Stage.ready)return;const m={t:'go',id:Date.now()%1e9|0,a:O.me,b:net.foe,delay:Duel.hold(net.rtt)};Link.send(m);net.moved=performance.now();$('menu').dataset.m='';start(m)}
function ready(){net.ready=!net.ready;if(net.ready)wake();tell();lobby();begin()}
function halted(why){playing=false;intro=stop=slow=0;Stage.O.close=-1;Stage.O.face=null;clearTimeout(ends);$('call').innerHTML='';if(net){net.duel=null;net.ready=net.foeReady=false}ui();$('menu').hidden=false;$('menu').dataset.m='end';$('mt').textContent='Match stopped';$('ms').textContent=why;if(net)net.say=why;lobby();tell()}
function leave(quiet){if(!net)return;Link.send({t:'bye'});Link.close();net=null;history.replaceState(null,'',location.pathname+location.search);if(quiet)return;$('menu').dataset.m='';playing=false;intro=stop=slow=0;Stage.O.close=-1;Stage.O.face=null;clearTimeout(ends);$('call').innerHTML='';pose();menu();$('menu').hidden=false}
// presses go out every frame; while waiting for the other phone, say so, and give up after a while
let sent=0,sentAt=-1;function pump(n){const d=net.duel;if(d.now!==sentAt||n-sent>=30){sent=n;sentAt=d.now;Link.fast(d.packet())}if(playing&&!intro&&d.stuck()){const w=n-net.moved;if(w>15000)halted('Your friend stopped answering.');else if(w>900&&callT<2)call('',`Waiting for ${rv().n}…`,20);if(callT>0&&w>900)callT=20}}
const invited=()=>{const m=/^#(host|join)=([a-z0-9]{6,20})$/.exec(location.hash);if(m&&hasNet)join(m[2],m[1]==='host')};
$('pf').onclick=()=>net?leave():join(Link.code(),true);
$('oc').onclick=async()=>{const u=$('ou');try{await navigator.clipboard.writeText(u.value)}catch{u.select();document.execCommand?.('copy')}$('oc').textContent='Copied';setTimeout(()=>$('oc').textContent='Copy link',1600)};
$('oh').hidden=!navigator.share;$('oh').onclick=()=>navigator.share({title:'Arnis sparring',text:'Fight me in arnis. First to 5.',url:$('ou').value}).catch(()=>{});
addEventListener('hashchange',()=>{const m=location.hash.slice(6);if(!playing&&m&&m!==net?.code)invited()});
// ---- move list and table
const ar=(d,x='')=>`<svg viewBox="0 0 58 58" aria-hidden="true"><circle cx="29" cy="29" r="29" fill="#1c1511"/><g fill="none" stroke="#f0c864" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></g>${x}</svg>`,dot='<circle cx="29" cy="29" r="8" fill="#f0c864"/>';
$('mv').innerHTML=[['Longjump','tap twice','First tap: you burst forward. Second tap: you commit. It reaches a step past where both your sticks touch the other’s hand. During a counter or a combo, one tap is enough. Nothing follows it: once it’s out you can only block until your feet are back under you.',ar('M9 29h40M40 20l9 9-9 9')],['Extended longjump','Longjump, flick →','A longjump with a doblete in it: a slow wind-up, then two quick palos on the same line while you dash. Stepping back from the first almost always walks you into the second. Beat it with a block or a bagsak, or hit it while it winds up. Like the longjump, only a block can follow it.',ar('M29 12a17 17 0 1 1-16 11M8 14l4 10 9-5')],['Skip','→ →','Double tap forward to slide in along the floor, then strike for an abot, Longjump, or Block. It adds just over half a metre, and the longjump needs only one tap.',ar('M8 38q9-18 18 0q9-18 18 0M40 30l5 8-9 2')],['Feint','tap once','Just the first tap. Draw a bagsak or a block, then hit what it opened: a block that met nothing can’t come straight back up with an abot, kamay or dukot. Your weight is forward, so there’s no bagsak until your feet are back under you. Your own hand is out while you do it.',ar('M15 23h26q6 6 0 12H17M24 28l-8 7 8 7')],['Skip block','→ → Block','Slide in behind your guard. It stops a longjump and both palos of an extended one, throws their stick aside and opens a counter. It burns far more stamina than a normal block, and dukot still goes under it.',ar('M8 38q9-18 18 0M36 14v30M44 14v30')],['Backstep block','← ← Block','The guard comes up while you’re still sliding back. Tap Block during the backstep or hold it through. It’s a little late going up, and dukot still goes under it.',ar('M44 38q-9-18-18 0M22 14v30M14 14v30')],['Lean in','hold →','Walk in and your weight goes forward for a moment: longjump, skip and abot reach further, but your block comes up later and your backstep is short.',ar('M20 45L36 13M30 13h8v8')],['Lean back','hold ←','Walk back and your weight sits behind you: a longer backstep and blocks that cost half as much, but your attacks fall short.',ar('M38 45L22 13M28 13h-8v8')],['Out of breath','bar under a third','Every strike heaves back first, lands late and takes longer to recover, and your block comes up late. The emptier the bar, the worse it gets. Stand still to get it back.',ar('M17 23h20v12H17zM37 27h4v4h-4M20 26v6')],['Kamay','Bagsak, flick ↑','Goes for the hand. Only lands on an open hand, marked with a gold ring. It’s the answer to an abot: throw it as the abot starts and it takes the hand first. Miss and you’re exposed.',ar('',dot)],['Abot','Bagsak, flick →','Step in and strike the head. Shorter than the longjump. Up close it goes in under a bagsak, but a kamay beats it. Miss and you’re exposed. Repeat any strike within four seconds and it gets slower and costs more.',ar('M17 29h22M32 21l8 8-8 8')],['Dukot','Bagsak, flick ↓','Goes for the foot, under a block. Miss and you’re exposed.',ar('M29 13v32M20 36l9 9 9-9')],['Bagsak','','Tap the strike button. Wait for their attack and drop one strike on it with the wrist. It beats a longjump, not an abot. If nobody comes, your weight is too far forward and a longjump can punish you: a block or a backstep still gets you out, but late, so time it.',ar('M41 17Q19 15 17 41M9 33l8 8 9-7')],['Block','','Tap or hold. The stick hangs across your face at once, stops everything except dukot and bagsak, and opens a counter. If nothing hits it, it needs a third of a second before it can go up again, so don’t throw it at every feint.',ar('',dot+'<circle cx="29" cy="29" r="17" fill="none" stroke="#f0c864" stroke-width="4"/>')],['Backstep','← ←','Double tap back. The head pulls away first, so step as the dash starts and a longjump falls short. Your counter reaches from there: tap Longjump during the step or right after they miss, before they get a block up. Abot is too quick to wait for: step before it. An extended longjump follows you.',ar('M41 29H19M26 21l-8 8 8 8')],['Double backstep','← ← ←','A third tap adds a second hop. About twice as far, but you’re busy for longer and it costs two backsteps.',ar('M30 21l-8 8 8 8M44 21l-8 8 8 8M18 21l-8 8 8 8')],['Sidestep','↑ ↑ or ↓ ↓','Double tap up or down. The dash runs past you, and you can counter.',ar('M29 13v32M21 21l8-8 8 8M21 37l8 8 8-8')]].map(([n,k,t,s])=>`<div>${s}<b>${n}${k?`<kbd>${k}</kbd>`:''}</b><span>${t} ${n==='Out of breath'?'':n.startsWith('Lean')?'Free.':n==='Block'?'Holding it drains stamina.':`Costs ${n==='Feint'?A.COST.lunge:n==='Longjump'?A.COST.lunge+A.COST.longjump:n==='Skip block'?A.COST.skip+A.COST.guard:n==='Extended longjump'?A.COST.extended:n==='Double backstep'?A.COST.backstep*2:n==='Backstep block'?A.COST.backstep+A.COST.guard:A.COST[n.toLowerCase()]} stamina.`}</span></div>`).join('');
const TB={Kamay:[[35,35],[30,30],[45,15],[40,25],[50,15]],Abot:[[52,14],[20,40],[55,12],[35,30],[55,12]],Dukot:[[20,55],[60,15],[50,15],[35,30],[50,18]],Longjump:[[40,35],[45,25],[60,10],[20,45],[62,10]],'Delayed longjump':[[22,50],[30,40],[65,10],[30,35],[45,20]],Feint:[[55,12],[45,18],[10,8],[25,15],[20,15]]};
$('mx').innerHTML='<span></span>'+['Bagsak','Block','Back-step','Side-step','Stand still'].map(t=>`<span class="c">${t}</span>`).join('')+Object.entries(TB).map(([k,r])=>`<span>${k}</span>`+r.map(([a,b])=>{const v=a-b,q=Math.min(1,Math.abs(v)/52);return`<i style="background:${v>0?`color-mix(in srgb,#f0c864 ${30+q*70|0}%,#1c1511)`:v<0?`color-mix(in srgb,#d92a1f ${30+q*70|0}%,#1c1511)`:'#3a3029'};color:${v>0&&q>.35?'#1c1511':'#fff'}">${v>0?'+':v<0?'−':''}${Math.abs(v)}</i>`}).join('')).join('');
// ---- loop
// against a friend: this phone's presses go in, and G and its events come from the best guess of right now. Only the score waits until it is certain
function netTick(){const d=net.duel;if(d.early())return;const k=keys,was=d.now;d.tick(stick||((k.arrowright||k.d?1:0)-(k.arrowleft||k.a?1:0)));const by=d.show(G);if(d.now>was)net.moved=performance.now();
 for(const i of [0,1])Stage.track(G.f[i],i);G.ev=d.news.map(by);for(const e of G.ev)if(e.k==='point')pun=e.pun;react();events();for(const e of G.ev)if(e.k==='point'||e.k==='clash'||e.k==='undo')Stage.event(e,G,e.k==='point'&&pun);
 if(d.bad&&playing)halted('The two phones fell out of step, so this match was stopped.')}
let last=0,acc=0,on=true;const io=new IntersectionObserver(e=>on=e[e.length-1].isIntersecting);io.observe($('arena'));
let nf=0,tf=0,cine=false;
// one frame of the match: the rules, then what they looked like
function tick(){if(intro>0&&playing){Stage.before(G);meet();return}if(callT>0&&--callT===0)$('call').innerHTML='';if(slow>0)slow--;Stage.before(G);if(!playing){G.ev.length=0;G.pt++;return}
 if(online())return netTick();
 const k=keys,ex=G.f.map(A.exposed);P().walk=stick||((k.arrowright||k.d?1:0)-(k.arrowleft||k.a?1:0));brain(G,1);A.step(G);for(const i of [0,1])Stage.track(G.f[i],i);
 for(const e of G.ev)if(e.k==='point')pun=!e.d&&ex[1-e.by];react();events();for(const e of G.ev)if(e.k==='point'||e.k==='clash')Stage.event(e,G,e.k==='point'&&pun)}
function frame(n){requestAnimationFrame(frame);const raw=n-last,dt=Math.min(.06,raw/1000);last=n;if(!on||document.hidden)return;const w0=performance.now();
 if(O.fps){nf++;tf+=raw;if(tf>500){$('fp').textContent=Math.round(nf*1000/tf)+' frames a second';nf=tf=0}}
 let g=slow>0?dt*.34:dt;if(playing||G.phase==='over'){if(stop>0){stop-=dt*60;g=0}else{acc+=(online()?Math.min(.3,raw/1000)*(slow>0?.34:1):g)*60;while(acc>=1){acc--;tick();if(stop>0){acc=1;break}}}}else acc=1;
 if(online())pump(n);
 Stage.O.reach=O.reach&&playing&&!intro;{const c=intro>0||G.phase==='over';if(c!==cine)$('arena').classList.toggle('cine',cine=c)}Stage.draw(G,stop>0||slow<=0?dt:dt*.45,stop>0?1:Math.min(1,acc),g);hud();if(playing&&!intro&&raw<1000){pf.n++;pf.t+=raw;pf.js+=performance.now()-w0}}
ui();hud();const fonts=Promise.race([document.fonts?.load?.('800 40px "Saira Condensed"'),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
// an invite: meet the friend first, while the page is idle, then build the 3D with the line already open. Building freezes a slow phone for seconds, which would break the handshake
const met0=new Promise(r=>{found=r;setTimeout(r,5000)});if(hasNet)Link.busy=true;invited();fonts.then(()=>net&&met0).then(()=>{Stage.who[0]=O.me;Stage.who[1]=O.rival;Stage.O.mood=O.mood;return Stage.init($('stage'),{still:still.matches,drag:false,reach:true,low:light(),high:O.gfx==='high',slow:()=>{if(O.gfx==='auto')try{localStorage.setItem('arnis-slow','1')}catch{}},progress:t=>$('mt').textContent=t+'…'})}).then(()=>{if(hasNet)Link.busy=false;menu();if(net)pose();Stage.before(G);requestAnimationFrame(frame)}).catch(e=>{console.error(e);$('mt').textContent='3D couldn’t start';$('ms').textContent='Try another browser, or turn on hardware acceleration.'});
const snap=()=>({playing,rival:O.rival});window.claude?.hot?.snapshot(snap);
window.__t={get net(){return net},get G(){return G},set G(v){G=v},start,play:v=>playing=v,get stop(){return stop}};
}
