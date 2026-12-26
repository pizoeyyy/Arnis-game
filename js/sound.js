// Sound: one small pack of effects, a crowd that never quite stops, and the announcer. Browsers only allow any of it after the first touch.
window.Sound=(()=>{
let ac=null,bus,room,mouth,duck,loop=null,want=.1,hype=0,hushed=false;const on={sound:true,voice:true};
// a pack is one file: the length of the index, the index (name: [from, bytes, volume, seconds spoken before the echo]), then the clips
const pack=file=>{const P={i:null,b:{},g:{},n:{},last:{},has:null,ask:null};let raw=null,from=0;
 P.load=()=>P.ask||(P.ask=(location.protocol==='file:'?Promise.reject():fetch(file)).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(d=>{const n=new DataView(d).getUint32(0,true);P.i=JSON.parse(new TextDecoder().decode(new Uint8Array(d,4,n)));raw=d;from=4+n;P.has=true;for(const k in P.i){const m=/^(.*?)(\d)$/.exec(k),b=m?m[1]:k;(P.n[b]=P.n[b]||[]).push(k)}P.open()}).catch(()=>{P.has=false}).then(()=>tell(P)));
 // one at a time, so a slow phone never stops to unpack them all at once
 let busy=false;P.open=async()=>{if(busy||!raw||!ac)return;busy=true;for(const k in P.i){if(P.b[k])continue;const[a,n,v]=P.i[k];try{const b=await ac.decodeAudioData(raw.slice(from+a,from+a+n)),x=b.getChannelData(0);let top=0;for(let i=0;i<x.length;i+=7)top=Math.max(top,Math.abs(x[i]));let s=0;while(s<x.length&&Math.abs(x[s])<top*.03)s++;P.b[k]={b,s:Math.max(0,s/b.sampleRate-.001)};P.g[k]=v;if(k==='crowd')air()}catch{P.b[k]=null}}raw=null;busy=false};
 // the same sound never comes twice in a row when there is another take of it
 P.pick=k=>{const L=P.b[k]?[k]:P.n[k];if(!L)return null;let q=L[Math.random()*L.length|0];if(L.length>1&&q===P.last[k])q=L[(L.indexOf(q)+1)%L.length];P.last[k]=q;return P.b[q]?q:null};return P};
const fx=pack('snd/fx.bin'),vo=pack('snd/voice.bin');let tell=()=>{},heard=0;
const to=(g,v,s=.15)=>{if(!ac)return;const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,s)};
function wake(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{ac=new C({latencyHint:'interactive'})}catch{return}
  const z=ac.createDynamicsCompressor();z.threshold.value=-13;z.knee.value=9;z.ratio.value=5;z.attack.value=.002;z.release.value=.14;z.connect(ac.destination);bus=ac.createGain();bus.gain.value=on.sound?.95:0;bus.connect(z);room=ac.createGain();room.gain.value=0;duck=ac.createGain();room.connect(duck);duck.connect(z);mouth=ac.createGain();mouth.gain.value=1.05;mouth.connect(z);fx.load();if(on.voice)vo.load();fx.open();vo.open()}
 if(ac.state!=='running'&&!document.hidden)ac.resume?.().catch?.(()=>{})}
// v volume, r speed (and pitch), p left to right, d seconds from now
function play(k,{v=1,r=1,p=0,d=0,j=.035}={}){if(!ac||!on.sound||ac.state!=='running'||heard>22)return;const q=fx.pick(k);if(!q)return;const s=ac.createBufferSource(),g=ac.createGain(),c=fx.b[q];s.buffer=c.b;s.playbackRate.value=r*(1+(Math.random()*2-1)*j);g.gain.value=v*fx.g[q];s.connect(g);if(p&&ac.createStereoPanner){const e=ac.createStereoPanner();e.pan.value=Math.max(-.7,Math.min(.7,p));g.connect(e);e.connect(bus)}else g.connect(bus);heard++;s.onended=()=>{heard--;g.disconnect()};s.start(ac.currentTime+d,c.s)}
// the crowd: a loop that repeats every 7 seconds exactly. want: how loud the moment calls for, hype: what just happened
function air(){if(loop||!fx.b.crowd)return;const c=fx.b.crowd;loop=ac.createBufferSource();loop.buffer=c.b;loop.loop=true;loop.loopStart=.06;loop.loopEnd=7.06;loop.connect(room);loop.start(0,.06+Math.random()*6);level()}
const level=()=>{if(ac)to(room,on.sound?(want+hype)*(fx.g.crowd||.3)*1.6:0,.5)};
const crowd=v=>{if(v===want)return;want=v;level()},stir=v=>{hype=Math.max(hype,v);level();clearTimeout(stir.t);stir.t=setTimeout(()=>{hype=0;level()},2200)};
// the announcer says one thing at a time. A line that matters more cuts in; one that matters less is dropped, not saved up for later
let now=null;function hush(){if(now){const t=ac.currentTime;for(const [s,g] of now.L)try{g.gain.setTargetAtTime(0,t,.03);s.stop(t+.16)}catch{}now=null}if(ac)to(duck,1,.3)}
function say(L,{w=1,d=0}={}){if(!ac||!on.voice||ac.state!=='running'||!vo.has)return false;L=[].concat(L).map(k=>vo.pick(k)).filter(Boolean);if(!L.length||(now&&now.w>w&&ac.currentTime<now.end))return false;hush();const me=now={w,L:[],end:0};let t=ac.currentTime+d;to(duck,.45,.08);
 L.forEach((k,i)=>{const c=vo.b[k],s=ac.createBufferSource();s.buffer=c.b;const g=ac.createGain();g.gain.value=vo.g[k];s.connect(g);g.connect(mouth);s.start(t,c.s);t+=(vo.i[k][3]||c.b.duration-c.s)+.06;me.end=t;me.L.push([s,g]);if(i===L.length-1)s.onended=()=>{if(now===me){now=null;to(duck,1,.4)}}});return true}
function set(k,v){on[k]=v;if(k==='voice'){if(!v)hush();else if(ac){vo.load();vo.open()}}else if(ac){to(bus,v?.95:0,.03);level()}}
for(const e of ['pointerdown','keydown','touchend'])addEventListener(e,wake,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){hush();ac.suspend?.()}else ac.resume?.()});
return{play,say,hush,wake,set,crowd,stir,fx,vo,on,ready:f=>{tell=f},get ac(){return ac}}})();
