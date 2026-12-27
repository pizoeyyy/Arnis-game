// Sound: one small pack of effects, the announcer, and the court in the background. Browsers only allow any of it after the first touch.
window.Sound=(()=>{
let ac=null,bus,mouth;const on={sound:true,voice:true,air:true};
// a pack is one file: the length of the index, the index (name: [from, bytes, volume, seconds spoken before the echo]), then the clips
const pack=file=>{const P={i:null,b:{},g:{},n:{},last:{},has:null,ask:null};let raw=null,from=0;
 P.load=()=>P.ask||(P.ask=(location.protocol==='file:'?Promise.reject():fetch(file)).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(d=>{const n=new DataView(d).getUint32(0,true);P.i=JSON.parse(new TextDecoder().decode(new Uint8Array(d,4,n)));raw=d;from=4+n;P.has=true;for(const k in P.i){const m=/^(.*?)(\d)$/.exec(k),b=m?m[1]:k;(P.n[b]=P.n[b]||[]).push(k)}P.open()}).catch(()=>{P.has=false}).then(()=>tell(P)));
 // one at a time, so a slow phone never stops to unpack them all at once
 let busy=false;P.open=async()=>{if(busy||!raw||!ac)return;busy=true;for(const k in P.i){if(P.b[k])continue;const[a,n,v]=P.i[k];try{const b=await ac.decodeAudioData(raw.slice(from+a,from+a+n)),x=b.getChannelData(0);let top=0;for(let i=0;i<x.length;i+=7)top=Math.max(top,Math.abs(x[i]));let s=0;while(s<x.length&&Math.abs(x[s])<top*.03)s++;P.b[k]={b,s:Math.max(0,s/b.sampleRate-.001)};P.g[k]=v}catch{P.b[k]=null}}raw=null;busy=false};
 // the same sound never comes twice in a row when there is another take of it
 P.pick=k=>{const L=P.b[k]?[k]:P.n[k];if(!L)return null;let q=L[Math.random()*L.length|0];if(L.length>1&&q===P.last[k])q=L[(L.indexOf(q)+1)%L.length];P.last[k]=q;return P.b[q]?q:null};return P};
// asked for under the same number as this script, so a new version never plays an old file the browser kept
const num=(document.currentScript?.src.match(/\?.*/)||[''])[0],fx=pack('snd/fx.bin'+num),vo=pack('snd/voice.bin'+num);let tell=()=>{},heard=0;
const to=(g,v,s=.15)=>{if(!ac)return;const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,s)};
function wake(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{ac=new C({latencyHint:'interactive'})}catch{return}
  // the effects have a looser hold on them than the voice, so a hit stands well clear of a swing
  const hold=(t,k,r,a,l)=>{const z=ac.createDynamicsCompressor();z.threshold.value=t;z.knee.value=k;z.ratio.value=r;z.attack.value=a;z.release.value=l;z.connect(ac.destination);return z},z=hold(-13,9,5,.002,.14);bus=ac.createGain();bus.gain.value=on.sound?.85:0;bus.connect(hold(-7,6,6,.003,.1));mouth=ac.createGain();mouth.gain.value=1.05;mouth.connect(z);gap=ac.createGain();gap.connect(ac.destination);fx.load().then(bed);if(on.voice)vo.load();fx.open();vo.open();bed()}
 if(ac.state!=='running'&&!document.hidden)ac.resume?.().catch?.(()=>{})}
// the background: a short loop of the court (seconds, volume), played twice over, the second slower and from the other side, so it never comes round the same way. tense is a low bronze hum for the last point.
// It goes past the compressor, so a hit can't drag it along. It steps back by itself instead: a little for a hit or a line, to nothing for the touch that ends a round
const BG={day:[18,.21],dusk:[12.4,.11],tense:[12,.085]},air={};let gap=null,place=null,nerve=0;
const need=k=>!on.sound||!on.air?0:k==='tense'?nerve:k===place?1:0;
function bed(){if(!ac||!fx.has)return;for(const k in BG){const w=need(k),[len,vol]=BG[k],a=air[k]=air[k]||{};
 if(w&&!a.ask)a.ask=fetch('snd/'+k+'.mp3'+num).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(d=>ac.decodeAudioData(d)).then(b=>{a.b=b;bed()}).catch(()=>{});
 if(!a.b)continue;
 // the file runs on a little past both ends of the loop, because an mp3 never starts exactly at nought
 if(w&&!a.s){a.g=ac.createGain();a.g.gain.value=0;a.g.connect(gap);a.s=[[1,-.5,0],[.955,.5,len*.43]].map(([r,p,o])=>{const s=ac.createBufferSource();s.buffer=a.b;s.loop=true;s.loopStart=.12;s.loopEnd=.12+len;s.playbackRate.value=r;if(ac.createStereoPanner){const e=ac.createStereoPanner();e.pan.value=p;s.connect(e);e.connect(a.g)}else s.connect(a.g);s.start(0,.12+o);return s})}
 if(a.g&&a.w!==w){a.w=w;to(a.g,w*vol,w?1:.35);if(!w)setTimeout(()=>{if(!need(k)&&a.s){for(const s of a.s)try{s.stop()}catch{}a.g.disconnect();a.s=a.g=null;a.w=undefined}},2500)}}}
const DIP={smash:[0,1.5,1.2],body:[.4,.25,.5],head:[.4,.25,.5],hand:[.5,.2,.4],leg:[.4,.25,.5],block:[.5,.2,.4],gong:[.5,.8,.7],bell:[.5,1.2,.7]};
function dip(v,hold,back,d=0){if(!gap)return;const t=ac.currentTime+d,g=gap.gain;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.025);g.setTargetAtTime(1,t+hold,back)}
// v volume, r speed (and pitch), p left to right, d seconds from now
function play(k,{v=1,r=1,p=0,d=0,j=.045}={}){if(!ac||!on.sound||ac.state!=='running'||heard>22)return;const q=fx.pick(k);if(!q)return;const s=ac.createBufferSource(),g=ac.createGain(),c=fx.b[q];s.buffer=c.b;s.playbackRate.value=r*(1+(Math.random()*2-1)*j);g.gain.value=v*fx.g[q]*(1-Math.random()*.14);s.connect(g);if(p&&ac.createStereoPanner){const e=ac.createStereoPanner();e.pan.value=Math.max(-.7,Math.min(.7,p));g.connect(e);e.connect(bus)}else g.connect(bus);heard++;s.onended=()=>{heard--;g.disconnect()};s.start(ac.currentTime+d,c.s);if(DIP[k])dip(...DIP[k],d)}
// the announcer says one thing at a time. A line that matters more cuts in; one that matters less is dropped, not saved up for later
let now=null;function hush(){if(now){const t=ac.currentTime;for(const [s,g] of now.L)try{g.gain.setTargetAtTime(0,t,.03);s.stop(t+.16)}catch{}now=null}}
function say(L,{w=1,d=0}={}){if(!ac||!on.voice||ac.state!=='running'||!vo.has)return false;L=[].concat(L).map(k=>vo.pick(k)).filter(Boolean);if(!L.length||(now&&now.w>w&&ac.currentTime<now.end))return false;hush();const me=now={w,L:[],end:0};let t=ac.currentTime+d;
 L.forEach((k,i)=>{const c=vo.b[k],s=ac.createBufferSource();s.buffer=c.b;const g=ac.createGain();g.gain.value=vo.g[k];s.connect(g);g.connect(mouth);s.start(t,c.s);t+=(vo.i[k][3]||c.b.duration-c.s)+.06;me.end=t;me.L.push([s,g]);if(i===L.length-1)s.onended=()=>{if(now===me)now=null}});dip(.45,me.end-ac.currentTime-d,.5,d);return true}
function set(k,v){on[k]=v;if(k==='voice'){if(!v)hush();else if(ac){vo.load();vo.open()}}else if(ac){if(k==='sound')to(bus,v?.85:0,.03);bed()}}
// which court it is, and how close the bout is to its end (0 to 1)
const scene=k=>{if(place!==k){place=k;bed()}},tense=v=>{if(nerve!==v){nerve=v;bed()}};
for(const e of ['pointerdown','keydown','touchend'])addEventListener(e,wake,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){hush();ac.suspend?.()}else ac.resume?.()});
return{play,say,hush,wake,set,scene,tense,fx,vo,air,on,ready:f=>{tell=f},get ac(){return ac}}})();
