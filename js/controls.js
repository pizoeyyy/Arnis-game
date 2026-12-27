// Your own controls: which key does what, and where the buttons sit on the screen. Kept on this device only; the rules and online matches never see it.
window.Controls=(()=>{
const $=i=>document.getElementById(i),STORE='arnis-controls';
// every action: its name, what else does it, and its two usual keys (by place on the keyboard, so Shift and Caps Lock don't matter)
const ACT={left:['Walk back','twice: backstep','ArrowLeft','KeyA'],right:['Walk forward','twice: skip','ArrowRight','KeyD'],up:['Walk round, up','twice: sidestep','ArrowUp','KeyW'],down:['Walk round, down','twice: sidestep','ArrowDown','KeyS'],
 bagsak:['Bagsak','','KeyK','KeyI'],abot:['Abot','or forward + Bagsak'],kamay:['Kamay','or up + Bagsak'],dukot:['Dukot','or down + Bagsak'],longjump:['Longjump','twice to commit','KeyL'],extended:['Extended longjump','','KeyJ'],block:['Block','','KeyO'],
 backstep:['Backstep','or back twice','Space'],stepup:['Sidestep up','or up twice'],stepdown:['Sidestep down','or down twice'],skip:['Skip','or forward twice'],pause:['Pause','','KeyP']};
const ITEM={pad:'Arrows',longjump:'Longjump',bagsak:'Bagsak',block:'Block',backstep:'Backstep',pz:'Pause',fs:'Full screen'},MIN=.7,MAX=1.6;
const OK=/^(Key[A-Z]|Digit\d|Numpad\w+|Arrow(Up|Down|Left|Right)|Space|Enter|Shift(Left|Right)|Comma|Period|Slash|Semicolon|Quote|Bracket(Left|Right)|Backslash|Intl\w+|Minus|Equal|Backquote|Insert|Delete|Home|End|Page(Up|Down))$/;
const SAY={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',PageUp:'Page Up',PageDown:'Page Down',NumpadAdd:'Num +',NumpadSubtract:'Num -',NumpadMultiply:'Num *',NumpadDivide:'Num /',NumpadDecimal:'Num .'};
const usual=()=>Object.fromEntries(Object.entries(ACT).map(([a,v])=>[a,[v[2]||null,v[3]||null]]));

// ---- what is saved: k keys, n names of keys on other keyboard layouts, wide and tall button places as [right, down, size], o opacity
let me={k:usual(),n:{},wide:{},tall:{},o:1},map={};
try{const s=JSON.parse(localStorage.getItem(STORE)||'{}'),seen=new Set,num=(v,a,b)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):null;
 if(s.k)for(const a in ACT)if(Array.isArray(s.k[a]))me.k[a]=[0,1].map(i=>{const c=s.k[a][i];return typeof c==='string'&&OK.test(c)&&!seen.has(c)&&seen.add(c)?c:null});
 // a move added since they last saved: its usual key, unless they gave that key to something else
 for(const a in ACT)if(s.k&&!Array.isArray(s.k[a]))me.k[a]=me.k[a].map(c=>seen.has(c)?null:c);
 for(const c in s.n||{})if(OK.test(c)&&typeof s.n[c]==='string')me.n[c]=s.n[c].slice(0,3);
 for(const w of ['wide','tall'])for(const i in ITEM){const q=s[w]?.[i];if(Array.isArray(q)){const [x,y,z]=[num(q[0],-4e3,4e3),num(q[1],-4e3,4e3),num(q[2],MIN,MAX)];if(x!==null&&y!==null&&z!==null)me[w][i]=[x,y,z]}}
 me.o=num(s.o,.3,1)??1}catch{}
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(me))}catch{}};
const index=()=>{map={};for(const a in me.k)for(const c of me.k[a])if(c)map[c]=a};index();

// ---- keys
const id=e=>e.code||(/^[a-z]$/i.test(e.key)?'Key'+e.key.toUpperCase():/^\d$/.test(e.key)?'Digit'+e.key:e.key===' '?'Space':e.key);
const label=c=>!c?'':me.n[c]||SAY[c]||c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Num ');
let G={},arena=null,view=null,pick=null,back='',cap=null;
// a key already in use changes places with the one it replaces, so no move is left without a key by accident
function bind(a,i,c){const old=me.k[a][i],b=map[c];if(old===c)return`${ACT[a][0]} stays on ${label(c)}.`;if(b)me.k[b][me.k[b].indexOf(c)]=old;me.k[a][i]=c;index();save();
 return`${ACT[a][0]} is on ${label(c)} now.`+(b&&b!==a?old?` ${ACT[b][0]} moved to ${label(old)}.`:` ${label(c)} was ${ACT[b][0]}, which ${me.k[b].some(Boolean)?`still has ${label(me.k[b].find(Boolean))}`:'has no key of its own now'}.`:'')}
function rows(){$('kl').replaceChildren(...Object.entries(ACT).map(([a,[n,also]])=>{const r=document.createElement('div'),t=document.createElement('span');r.className='kr';t.append(n);if(also){const s=document.createElement('small');s.textContent=also;t.append(s)}
 r.append(t,...[0,1].map(i=>{const b=document.createElement('button'),c=me.k[a][i],on=cap&&cap.a===a&&cap.i===i;b.className='b';b.dataset.a=a;b.dataset.i=i;b.textContent=on?'Press…':label(c)||'None';b.classList.toggle('none',!c&&!on);b.setAttribute('aria-pressed',!!on);b.setAttribute('aria-label',`${n}, ${i?'second':'first'} key: ${on?'press a key':label(c)||'none'}`);return b}));return r}));tags()}
const tell=t=>$('ks').textContent=t,ASK='Pick a box, then press the key you want there.';
// on a computer, the on-screen buttons carry their key
const pc=matchMedia('(hover:hover) and (pointer:fine)');function tags(){for(const b of $('btns').children){const c=me.k[b.dataset.k]?.find(Boolean);if(pc.matches&&c)b.dataset.key=label(c);else delete b.dataset.key}}
function listen(e){if(view!=='keys')return;if(!cap){if(e.key==='Escape'){e.preventDefault();shut()}return}
 e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const c=id(e),{a,i}=cap,focus=()=>$('kl').querySelector(`[data-a=${a}][data-i="${i}"]`)?.focus();
 if(c==='Escape'){cap=null;rows();tell(ASK);return focus()}
 if(c==='Backspace'){me.k[a][i]=null;cap=null;index();save();rows();tell(me.k[a].some(Boolean)?`Cleared. ${ACT[a][0]} still has ${label(me.k[a].find(Boolean))}.`:`Cleared. ${ACT[a][0]} has no key of its own now.`);return focus()}
 if(!OK.test(c)||e.ctrlKey||e.metaKey||e.altKey){tell('The browser keeps that key for itself. Press another one, or Esc to stop.');return}
 if(/^(Key|Digit|Intl|Semi|Quote|Brac|Back|Comma|Period|Slash|Minus|Equal)/.test(c)&&!e.shiftKey&&e.key.length===1)me.n[c]=e.key.toUpperCase();
 cap=null;const t=bind(a,i,c);rows();tell(t);focus()}

// ---- layout. Every place is kept as a distance from the usual one, so buttons nobody moved keep following the screen
const shape=()=>arena.clientWidth<=600?'tall':'wide',el=i=>i==='pad'||i==='fs'||i==='pz'?$(i):$('btns').querySelector(`[data-k=${i}]`);
// a rectangle as the game sees it, also when the game has turned itself sideways
const box=e=>{const a=arena.getBoundingClientRect(),r=e.getBoundingClientRect();return G.turned()?{x:r.top-a.top,y:a.right-r.right,w:r.height,h:r.width}:{x:r.left-a.left,y:r.top-a.top,w:r.width,h:r.height}},mid=b=>[b.x+b.w/2,b.y+b.h/2];
function put(i){const e=el(i),q=me[shape()][i];e.style.translate=e.style.scale='';if(!q)return;const b=box(e);if(!b.w)return;
 if(i!=='pad')e.style.transform='none';const u=mid(box(e)),m=3,W=arena.clientWidth,H=arena.clientHeight;e.style.scale=q[2];const n=box(e),v=mid(n),k=i==='pad'||i==='fs'||i==='pz'?1:box($('btns')).w/$('btns').offsetWidth;
 const x=Math.min(W-m-n.w/2,Math.max(m+n.w/2,u[0]+q[0])),y=Math.min(H-m-n.h/2,Math.max(m+n.h/2,u[1]+q[1]));e.style.translate=`${(x-v[0])/k}px ${(y-v[1])/k}px`;e.style.transform='';return[x-u[0],y-u[1]]}
// 'edit' is on while measuring, because the menu moves the full screen button out of its place
function fit(){if(!arena)return;const was=arena.classList.contains('edit');arena.classList.add('edit');for(const i in ITEM)put(i);arena.style.setProperty('--op',me.o);arena.classList.toggle('edit',was);if(view==='edit')show()}
// two buttons on top of each other: the arrows answer anywhere in their square, everything else is round
function clash(){const L=Object.keys(ITEM).map(i=>[i,box(el(i))]).filter(([,b])=>b.w),hit=([i,a],[j,b])=>{if(j==='pad')[i,a,j,b]=[j,b,i,a];const [x,y]=mid(b),r=b.w/2;if(i==='pad')return Math.hypot(x-Math.min(a.x+a.w,Math.max(a.x,x)),y-Math.min(a.y+a.h,Math.max(a.y,y)))<r-3;const [p,q]=mid(a);return Math.hypot(x-p,y-q)<r+a.w/2-3};
 for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++)if(hit(L[a],L[b]))return[L[a][0],L[b][0]];return null}
function show(){const q=me[shape()][pick],c=clash(),swipe=$('btns').hidden;if(swipe&&pick!=='pad'&&pick!=='fs'&&pick!=='pz')pick='pad';for(const i in ITEM){el(i).classList.toggle('sel',i===pick);el(i).classList.toggle('bad',!!c&&c.includes(i))}
 $('en').textContent=ITEM[pick]+' size';$('ez').textContent=Math.round((q?q[2]:1)*100)+'%';$('eo').textContent=Math.round(me.o*100)+'%';$('es').textContent=c?`${ITEM[c[0]]} and ${ITEM[c[1]]} overlap. Move one of them.`:swipe?'Drag the arrows. Swipe controls have no other buttons.':'Drag a button to move it, or tap it to resize it.';$('es').classList.toggle('bad',!!c)}
function move(i,x,y,s){const w=me[shape()];w[i]=[x,y,s];const c=put(i);if(c)w[i]=[Math.round(c[0]),Math.round(c[1]),s];show()}
const now=i=>me[shape()][i]||[0,0,1];
const size=d=>{const q=now(pick);move(pick,q[0],q[1],Math.min(MAX,Math.max(MIN,Math.round((q[2]+d)*10)/10)))},fade=d=>{me.o=Math.min(1,Math.max(.3,Math.round((me.o+d)*10)/10));fit()};
let drag=null;
function grab(e){if(view!=='edit')return;const t=e.target.closest('#pad,.rb,#fs,#pz');if(!t)return;e.preventDefault();e.stopPropagation();if(drag)return;const i=t.id||t.dataset.k;try{t.setPointerCapture(e.pointerId)}catch{}pick=i;drag={id:e.pointerId,i,o:G.at(e),q:now(i),on:false};show()}
function pull(e){if(view!=='edit')return;if(e.target.closest?.('#pad,.rb,#fs,#pz'))e.stopPropagation();if(!drag||e.pointerId!==drag.id)return;const [x,y]=G.at(e),dx=x-drag.o[0],dy=y-drag.o[1];if(!drag.on&&Math.hypot(dx,dy)<5)return;drag.on=true;arena.classList.add('moving');move(drag.i,drag.q[0]+dx,drag.q[1]+dy,drag.q[2])}
function drop(e){if(view!=='edit')return;if(e.target.closest?.('#pad,.rb,#fs,#pz'))e.stopPropagation();if(drag&&e.pointerId===drag.id){drag=null;arena.classList.remove('moving')}}
function nudge(e){if(view!=='edit')return;if(e.key==='Escape'){e.preventDefault();return shut(false)}const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||!e.target.closest?.('#pad,.rb,#fs,#pz'))return;e.preventDefault();const q=now(pick);move(pick,q[0]+d[0]*6,q[1]+d[1]*6,q[2])}

// ---- opening and closing. Closing saves, except when Cancel puts the old layout back
function open(v){if(view)shut();G.pause();view=v;cap=null;if(v==='keys'){arena.classList.add('keys');rows();tell(ASK);$('kd').focus({preventScroll:true})}
 else{back=JSON.stringify([me.wide,me.tall,me.o]);pick=$('btns').hidden?'pad':'longjump';arena.classList.add('edit');$('pad').tabIndex=0;fit()}}
function shut(keep=true){if(!view)return;const v=view;view=cap=null;arena.classList.remove('edit','keys','moving');drag=null;$('pad').removeAttribute('tabindex');for(const i in ITEM)el(i).classList.remove('sel','bad');
 if(v==='edit'){if(!keep)[me.wide,me.tall,me.o]=JSON.parse(back);save();fit()}document.activeElement?.blur?.();G.resume()}
function init(o){G=o;arena=$('arena');tags();pc.addEventListener?.('change',tags);
 $('kl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,i=+b.dataset.i;cap=cap&&cap.a===a&&cap.i===i?null:{a,i};rows();tell(cap?`Press the new key for ${ACT[a][0]}. Backspace clears it, Esc leaves it as it was.`:ASK);$('kl').querySelector(`[data-a=${a}][data-i="${i}"]`).focus()};
 $('kd').onclick=()=>shut();$('kr').onclick=()=>{me.k=usual();me.n={};cap=null;index();save();rows();tell('All keys are back to the usual ones.')};$('kb2').onclick=()=>G.edit();
 $('ed').onclick=e=>{const k=e.target.closest('button')?.dataset.e;if(k==='s-')size(-.1);else if(k==='s+')size(.1);else if(k==='o-')fade(-.1);else if(k==='o+')fade(.1);else if(k==='reset'){me[shape()]={};me.o=1;fit()}else if(k==='cancel')shut(false);else if(k==='save')shut()};
 for(const [t,f] of [['pointerdown',grab],['pointermove',pull],['pointerup',drop],['pointercancel',drop]])arena.addEventListener(t,f,true);
 // or the browser takes a quick drag for a scroll flick, and swallows the next tap
 arena.addEventListener('touchstart',e=>{if(view==='edit'&&e.target.closest('#pad,.rb,#fs,#pz'))e.preventDefault()},{capture:true,passive:false});
 arena.addEventListener('click',e=>{if(view==='edit'&&e.target.closest('#fs,#pz'))e.stopPropagation()},true);addEventListener('keydown',listen,true);addEventListener('keydown',nudge,true);
 new ResizeObserver(fit).observe(arena);fit()}
return{init,open,shut,fit,id,act:c=>map[c],codes:a=>me.k[a],get view(){return view}}})();
