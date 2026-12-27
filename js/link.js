// Joins two browsers directly. A small free matchmaking service (PeerJS) introduces them; after that the presses go from phone to phone.
// Nobody has to be the host for good: the room is a name at the matchmaking service, and whoever holds it is the host. If nobody does, whoever comes next takes it.
const Link=(()=>{
// Two networks that refuse to meet, as many mobile ones do, need a relay: a server that passes the presses on. PeerJS stopped running free ones, so relay.json says whose to use.
// {"app","key"}: a Metered account, asked for fresh servers each time. The key is the one made for web pages, not the account's secret. {"servers"}: any other relay, as {urls,username,credential}.
// ?relay in the address uses nothing but the relay, to see whether it works at all.
const only=/[?&]relay\b/.test(location.search);let relays=[],asked0=-1e9;
const soon=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),ms))]),good=s=>s&&s.urls&&[].concat(s.urls).every(u=>/^(stun|turns?):/.test(u));
const getRelays=()=>performance.now()-asked0<18e5?Promise.resolve():soon(fetch('relay.json',{cache:'no-cache'}).then(r=>r.json()).then(async q=>{let L=q.servers||[];if(/^[\w-]+$/.test(q.app||'')&&q.key){const r=await fetch(`https://${q.app}.metered.live/api/v1/turn/credentials?apiKey=${encodeURIComponent(q.key)}`);if(!r.ok)throw Error('relay '+r.status);L=L.concat(await r.json())}relays=L.filter(good);asked0=performance.now()}),4000).catch(e=>console.warn('No relay:',e.message));
const NAME='arnis-sparring-',LATE=8000,SLACK=40000, // silence that counts as a lost connection, and the same for a page still building its 3D, which can freeze for a while
 OPT={config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],sdpSemantics:'unified-plan'},...window.LINK_OPTIONS};
let peer=null,conn=null,ch=null,on=null,room='',seat=false,key='',timer=0,again=0,heard=0,rtts=[],tries=0,gen=0,asked=0,quiet=0,why='',busy=false,slack=true;
const rand=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(n=>'abcdefghjkmnpqrstuvwxyz23456789'[n%31]).join(''),code=()=>rand(10),me=rand(8);
const load=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.append(s)});
const later=(f,ms)=>{clearTimeout(again);const g=gen;again=setTimeout(()=>g===gen&&f(),ms)},tell=s=>on.state(s,why,seat),wait=()=>tell(seat?'waiting':'joining');
// the same room in two tabs of one phone would fill it with one person: the newest tab keeps it
let tabs=null;try{tabs=new BroadcastChannel('arnis-room');tabs.onmessage=e=>{if(on&&room&&e.data?.room===room&&e.data.me!==me){const f=on;close();room='';f.state('failed','tab',false)}}}catch{}
function open(c,h,cb){close();room=c;seat=h;on=cb;tries=quiet=0;why='';const g=gen;if(!window.RTCPeerConnection){on.state('failed','none',seat);return}
 // the key proves to the matchmaking service that a page coming back is the one that held the name before
 try{const k=sessionStorage.getItem('arnis-key')||'';key=k.startsWith(c+':')?k:c+':'+rand(12);sessionStorage.setItem('arnis-key',key)}catch{key=c+':'+rand(12)}
 tabs?.postMessage({room,me});const go=()=>Promise.all([load(),getRelays()]).then(()=>{if(g!==gen)return;boot();beaten=performance.now();timer=setInterval(beat,500)},()=>{if(g!==gen)return;why='offline';wait();later(go,3000)});go()}
// let go of the old one before closing it, or its goodbye starts this again, forever
function boot(){clearTimeout(again);drop();const old=peer;peer=null;try{old?.destroy()}catch{}const g=gen,p=peer=new Peer(seat?NAME+room:undefined,{debug:0,...OPT,config:{...OPT.config,iceServers:[...OPT.config.iceServers,...relays],...(only?{iceTransportPolicy:'relay'}:{})},...(seat?{token:key.replace(':','')}:{})}),mine=()=>g===gen&&p===peer;
 p.on('open',()=>{if(!mine())return;tries=0;if(why==='offline')why='';if(conn)return;wait();if(!seat)call()});
 p.on('connection',c=>{if(!mine()||!seat)return c.close();if(conn&&conn.open&&performance.now()-heard<3000){c.on('open',()=>{c.send({t:'full'});setTimeout(()=>c.close(),800)});return}drop();take(c)});
 // the matchmaking service hung up. A match in progress doesn't need it
 p.on('disconnected',()=>{if(mine()&&!p.destroyed)later(()=>{if(p.destroyed)boot();else if(p.disconnected)p.reconnect()},1200)});
 p.on('error',e=>{if(!mine())return;if(e.type==='browser-incompatible'){on.state('failed','none',seat);return}if(conn&&conn.open)return;
  // someone else holds the room: visit them. Nobody does (the service waits a few seconds before saying so): hold it, so two people with the same link always meet
  if(e.type==='unavailable-id'){seat=false;later(boot,200+Math.random()*500);return}
  if(e.type==='peer-unavailable'){drop();why='';quiet=0;seat=true;later(boot,Math.random()*700);return}
  if(/network|server|socket/.test(e.type)){why='offline';wait()}
  later(boot,Math.min(8000,1500+700*tries++))})}
function call(){if(conn||!peer)return;if(peer.destroyed||peer.disconnected)return boot();take(peer.connect(NAME+room,{serialization:'json',reliable:true}))}
const answered=c=>!!c.peerConnection?.remoteDescription;
function take(c){if(!c)return;conn=c;slack=true;asked=performance.now();const g=gen,mine=()=>g===gen&&c===conn;
 c.on('open',()=>{if(!mine())return;heard=performance.now();tries=quiet=0;rtts=[];why='';try{ch=c.peerConnection.createDataChannel('fast',{negotiated:true,id:20,ordered:false,maxRetransmits:0});ch.onmessage=e=>{if(mine()&&e.data.length<4000)try{got(JSON.parse(e.data))}catch{}}}catch{ch=null}tell('linked')});
 const gone=()=>{if(!mine())return;if(asked&&!heardFrom(c))why=answered(c)?'blocked':why;lost()};
 c.on('data',m=>{if(mine())got(m)});c.on('close',gone);c.on('error',()=>{if(!c.open)gone()})}
const heardFrom=c=>c.open||heard>=asked;
// rtt: the best of the last few answers. The slower ones are a busy page, not the line
function got(m){if(!m||typeof m!=='object')return;heard=performance.now();slack=!!m.b;
 if(m.t==='p')fast({t:'q',n:m.n});else if(m.t==='q'){const r=performance.now()-m.n;if(r>=0&&r<5000){rtts.push(r);if(rtts.length>8)rtts.shift();on.rtt(Math.min(...rtts))}}
 else if(m.t==='full'){why='full';drop();wait();later(call,4000)}else on.msg(m)}
const drop=()=>{const c=conn;conn=null;ch=null;try{c?.close()}catch{}};
function lost(){drop();wait();if(!seat)later(call,1500);else if(!peer||peer.destroyed)later(boot,500);else if(peer.disconnected)later(()=>peer.destroyed?boot():peer.disconnected&&peer.reconnect(),500)}
// no answer, twice, means their page is asleep; an answer and then nothing means the two networks can't meet
// time this page itself was frozen (building the 3D, or a busy phone) is not silence from the friend: whatever came in meanwhile is still waiting to be read
let beaten=0;function beat(){const t=performance.now(),froze=t-beaten-500;beaten=t;if(froze>700){asked+=froze+500;heard+=froze+500;if(conn&&!document.hidden)return}if(!conn)return;if(conn.open){if(t-heard>(slack?SLACK:LATE))lost();else fast({t:'p',n:t})}
 else if(!answered(conn)&&t-asked>4000){if(++quiet>1)why='asleep';lost()}else if(t-asked>12000){why='blocked';lost()}}
const send=m=>{if(conn&&conn.open)conn.send(busy?{...m,b:1}:m)},fast=m=>{if(busy)m={...m,b:1};if(ch&&ch.readyState==='open'){if(ch.bufferedAmount<20000)ch.send(JSON.stringify(m))}else send(m)};
function close(){gen++;clearTimeout(again);clearInterval(timer);const p=peer,c=conn;peer=conn=ch=null;setTimeout(()=>{try{c?.close();p?.destroy()}catch{}},c?150:0)}
addEventListener('pagehide',e=>{if(!e.persisted)try{peer?.destroy()}catch{}});
// Back from another app or another network. The line to the matchmaking service may be dead with nobody told, so make a new one
const wake=()=>{if(!document.hidden&&peer&&!(conn&&conn.open)){tries=0;boot()}};
document.addEventListener('visibilitychange',wake);addEventListener('online',wake);addEventListener('pageshow',e=>{if(e.persisted)wake()});
// how the presses travel: straight from phone to phone, or through the relay
async function way(){try{const s=await conn.peerConnection.getStats();let r='';s.forEach(x=>{if(x.type==='transport'&&x.selectedCandidatePairId){const p=s.get(x.selectedCandidatePairId),l=s.get(p?.localCandidateId),m=s.get(p?.remoteCandidateId);if(l)r=l.candidateType==='relay'||m?.candidateType==='relay'?'relay':'direct'}});return r}catch{return''}}
return{open,close,send,fast,code,way,set busy(v){busy=v}}})();window.Link=Link;
