// Joins two browsers directly. A small free matchmaking service (PeerJS) introduces them; after that the presses go from phone to phone.
const Link=(()=>{
const NAME='arnis-sparring-',OPT=window.LINK_OPTIONS||{},LATE=8000; // LATE: silence that counts as a lost connection
let peer=null,conn=null,ch=null,on=null,room='',host=false,timer=0,again=0,heard=0,rtt=0,tries=0,gen=0,asked=0;
const code=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(n=>'abcdefghjkmnpqrstuvwxyz23456789'[n%31]).join('');
const load=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
const later=(f,ms)=>{clearTimeout(again);const g=gen;again=setTimeout(()=>g===gen&&f(),ms)};
function open(c,h,cb){close();room=c;host=h;on=cb;tries=0;const g=gen;if(!window.RTCPeerConnection){on.state('failed','none');return}
 load().then(()=>{if(g!==gen)return;boot();timer=setInterval(beat,500)},()=>g===gen&&on.state('failed','none'))}
function boot(){try{peer?.destroy()}catch{}const g=gen,p=peer=new Peer(host?NAME+room:undefined,{debug:0,...OPT}),mine=()=>g===gen&&p===peer;
 p.on('open',()=>{if(!mine())return;if(conn)return;on.state(host?'waiting':'joining');if(!host)call()});
 p.on('connection',c=>{if(!mine()||!host)return c.close();if(conn&&conn.open&&performance.now()-heard<3000){c.on('open',()=>{c.send({t:'full'});setTimeout(()=>c.close(),800)});return}drop();take(c)});
 // the matchmaking service hung up, as it does when a phone sleeps. A match in progress doesn't need it
 p.on('disconnected',()=>{if(mine()&&!p.destroyed)later(()=>{if(p.destroyed)boot();else if(p.disconnected)p.reconnect()},1200)});
 p.on('error',e=>{if(!mine())return;if(e.type==='browser-incompatible'){on.state('failed','none');return}if(conn&&conn.open)return;
  if(e.type==='peer-unavailable'){drop();on.state('joining');later(()=>peer.disconnected?boot():call(),2000);return}
  later(boot,Math.min(8000,1500+700*tries++))})}
function call(){if(conn||!peer||peer.destroyed)return;asked=performance.now();take(peer.connect(NAME+room,{serialization:'json',reliable:true}))}
function take(c){conn=c;const g=gen,mine=()=>g===gen&&c===conn;
 c.on('open',()=>{if(!mine())return;heard=performance.now();tries=0;rtt=0;try{ch=c.peerConnection.createDataChannel('fast',{negotiated:true,id:20,ordered:false,maxRetransmits:0});ch.onmessage=e=>{if(mine()&&e.data.length<4000)try{got(JSON.parse(e.data))}catch{}}}catch{ch=null}on.state('linked')});
 c.on('data',m=>{if(mine())got(m)});c.on('close',()=>{if(mine())lost()});c.on('error',()=>{if(mine()&&!c.open)lost()})}
function got(m){if(!m||typeof m!=='object')return;heard=performance.now();
 if(m.t==='p')fast({t:'q',n:m.n});else if(m.t==='q'){const r=performance.now()-m.n;if(r>=0&&r<5000){rtt=rtt?rtt*.8+r*.2:r;on.rtt(rtt)}}
 else if(m.t==='full'){gen++;clearTimeout(again);clearInterval(timer);on.state('failed','full')}else on.msg(m)}
const drop=()=>{const c=conn;conn=null;ch=null;try{c?.close()}catch{}};
function lost(why){drop();on.state(host?'waiting':'joining',why);if(!host)later(()=>!peer||peer.destroyed||peer.disconnected?boot():call(),1500);else if(peer.disconnected)later(()=>peer.destroyed?boot():peer.reconnect(),500)}
function beat(){const t=performance.now();if(conn&&conn.open){if(t-heard>LATE)lost();else fast({t:'p',n:t})}else if(conn&&!host&&t-asked>15000)lost('blocked')}
const send=m=>{if(conn&&conn.open)conn.send(m)},fast=m=>{if(ch&&ch.readyState==='open'){if(ch.bufferedAmount<20000)ch.send(JSON.stringify(m))}else send(m)};
function close(){gen++;clearTimeout(again);clearInterval(timer);const p=peer,c=conn;peer=conn=ch=null;setTimeout(()=>{try{c?.close();p?.destroy()}catch{}},c?150:0)}
addEventListener('pagehide',e=>{if(!e.persisted)try{peer?.destroy()}catch{}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&peer&&!conn){if(peer.destroyed)boot();else if(peer.disconnected)try{peer.reconnect()}catch{boot()}}});
return{open,close,send,fast,code}})();window.Link=Link;
