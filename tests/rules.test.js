const B=require('../js/bout.js');let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'pass':'FAIL',n)};
const run=(G,n,fn)=>{const seen=[];for(let i=0;i<n;i++){fn&&fn(G,i);B.step(G);seen.push(...G.ev.map(e=>e.k))}return seen};
const at=(d,o)=>{const G=B.create(o);G.phase='fight';G.f[0].x=-d/2*B.K;G.f[1].x=d/2*B.K;return G};
const jump=(g,i,n=60,c=8,fn)=>run(g,n,(g,k)=>{if(k===0||k===c)B.act(g,i,'longjump');fn&&fn(g,k)});
const tap=(g,i)=>{g.f[i].wantBlock=true;B.act(g,i,'block');g.f[i].wantBlock=false};
let G=B.create();G.phase='fight';run(G,60*60);ok('nobody attacks for a minute: no penalty, the match goes on',G.phase==='fight'&&!G.over&&G.score.join()==='0,0');
// a block that met nothing can't come straight back up; one that stopped a strike, or is held, can
{const up=g=>g.f[0].act==='block'&&g.f[0].t>=B.MV.block.s,go=(n,f)=>{const g=at(3);let on=[];run(g,n,(g,i)=>{f(g,i);on.push(up(g))});return on};
 const first=go(6,(g,i)=>{if(!i)B.act(g,0,'block')}).indexOf(true);ok('the first block is still up in '+(first+1)+' frames',first>=0&&first<=3);
 const on=go(600,(g,i)=>{if(i%6===0)B.act(g,0,'block')}),p=on.filter(Boolean).length/600;ok('mashing block covers only '+Math.round(p*100)+'% of the time',p<.6);
 let gap=0,best=0;on.slice(10).forEach(u=>{gap=u?0:gap+1;best=Math.max(best,gap)});ok('and leaves gaps of '+best+' frames',best>=18&&best<=26);
 const g=at(1.7);B.act(g,0,'block');run(g,3);B.act(g,1,'abot');run(g,20);ok('a block that stopped a strike leaves no wait',g.f[0].gd===0);
 const c=B.COST;ok('a longjump costs more than a double backstep, even as a one-tap counter ('+c.longjump+' against '+c.backstep*2+')',c.longjump>c.backstep*2&&c.extended>c.longjump+c.lunge)}
G=B.create();
G=at(2.4);G.score=[1,1];G.adv=1;G.clock=1;run(G,3);ok('1-1 at time: first scorer wins',G.over?.w===1);
G=at(1.9);G.clock=1;run(G,3);ok('0-0 at time: sudden death',G.sudden&&!G.over);run(G,1500,g=>{if(g.phase==='fight'){g.f[0].walk=1;if(B.dist(g)<1.9*B.K)B.act(g,0,'longjump')}});ok('sudden death ends on next touch',G.over?.w===0);
G=at(1.75);B.act(G,0,'abot');run(G,24);ok('abot in reach scores',G.score.join()==='1,0'&&G.adv===0);
G=at(1.95);B.act(G,0,'abot');run(G,30);ok('abot out of reach misses',G.score[0]===0);
{let far=0;for(let d=1.5;d<4;d+=.02){const g=at(d);jump(g,0);if(g.score[0])far=d}ok('longjump reaches '+far.toFixed(2)+' (x '+B.K+' = '+(far*B.K).toFixed(2)+' m between hips)',far>2.42&&far<2.6)}
for(const [a,lo,hi] of [['longjump',2.8,3.1],['abot',2.1,2.4]])for(const k of [2,6,11,17]){let far=0;for(let d=1.5;d<4;d+=.02){const g=at(d);run(g,70,(g,i)=>{if(!i)B.act(g,0,'skip');if(i===k)B.act(g,0,a)});if(g.score[0])far=d}ok('skip '+a+' pressed '+k+' frames in reaches '+far.toFixed(2)+' m',far>lo&&far<hi)}
G=at(2.6);run(G,60,(g,i)=>{if(!i)B.act(g,0,'skip')});ok('a skip alone never strikes',G.score[0]===0&&G.f[0].act==='idle');
G=at(2.6);run(G,60,(g,i)=>{if(!i)B.act(g,0,'skip');if(i===6)B.act(g,0,'longjump');if(i===12)tap(g,1)});ok('a block stops a skip longjump',G.score[0]===0&&B.canCounter(G,1)||G.f[1].ctr>0);
G=at(2.6);run(G,60,(g,i)=>{if(!i)B.act(g,0,'skip');if(i===6)B.act(g,0,'longjump');if(i===12)B.act(g,1,'sidestep',{side:1})});ok('a sidestep avoids it',G.score[0]===0)
G=at(2.05);jump(G,0,60,16);ok('a late second tap still lands',G.score[0]===1);
G=at(1.9);run(G,40,(g,k)=>{if(!k)B.act(g,0,'longjump')});ok('one tap never strikes',G.score[0]===0&&G.f[0].act==='idle');
G=at(1.95);jump(G,0,60,8,(g,k)=>{if(k===9)B.act(g,1,'sidestep',{side:1})});ok('sidestep avoids the dash',G.score[0]===0);
G=at(1.7);tap(G,1);run(G,3);B.act(G,0,'abot');let s=run(G,20);ok('a tap on block stops an abot',s.includes('clash')&&G.score[0]===0);ok('and opens a counter',B.canCounter(G,1));
B.act(G,1,'longjump');ok('one tap counters, no feint',G.f[1].act==='longjump'&&G.rally===1);run(G,25);ok('the counter scores if they do nothing',G.score[1]===1);
G=at(1.7);tap(G,1);run(G,3);B.act(G,0,'abot');run(G,20);const st=G.f[0].st;B.act(G,1,'longjump');run(G,3);tap(G,0);ok('the blocked attacker can recover into a block for '+(st-G.f[0].st)+' stamina',G.f[0].act==='block'&&st-G.f[0].st===14);s=run(G,14);ok('which stops the counter and opens a new one',s.includes('clash')&&B.canCounter(G,0)&&G.score[1]===0);
{let n=1;while(n<20&&G.score.join()==='0,0'){const a=n%2?0:1;if(!B.act(G,a,'longjump'))break;n++;run(G,3);tap(G,1-a);run(G,18)}ok('a rally ends by stamina alone, after '+G.rally+' counters',G.rally>=2&&G.rally<10)}
const score=(g,i)=>{g.phase='fight';g.end=null;g.f.forEach((f,k)=>Object.assign(f,{act:'idle',t:0,x:k?.85:-.85,z:0,buf:null,hit:false,st:100,cap:100}));B.act(g,i,'abot');run(g,100)};
G=at(1.7);G.score=[4,3];G.adv=1;score(G,0);ok('fifth point ends the match at once',G.phase==='over'&&G.over.w===0&&G.score[0]===5&&G.clock>0);
G=at(1.7);G.score=[3,2];G.adv=0;score(G,0);ok('fourth point does not',G.phase!=='over'&&G.score[0]===4);
G=at(1.6);G.score=[4,4];G.adv=1;B.act(G,0,'abot');B.act(G,1,'abot');run(G,100);ok('double hit at 4-4: no point, the match goes on',!G.over&&G.score.join()==='4,4'&&G.phase==='fight');
G=at(1.6);G.sudden=true;G.score=[2,2];B.act(G,0,'abot');B.act(G,1,'abot');run(G,100);ok('nor does it end sudden death',!G.over&&G.score.join()==='2,2');
G=at(1.75);B.act(G,0,'abot');run(G,45,(g,k)=>{if(k===8)B.act(g,1,'backstep')});ok('a backstep that makes them miss opens a counter',B.canCounter(G,1)||G.f[1].ctr>0);
G=at(1.75);B.act(G,0,'abot');s=run(G,70,(g,k)=>{if(k===8)B.act(g,1,'backstep');if(k===22)B.act(g,1,'longjump')});ok('and the counter reaches them',G.score[1]===1);
G=at(1.7);G.f[0].st=5;G.f[0].cap=5;G.f[1].wantBlock=true;B.act(G,1,'block');run(G,3);B.act(G,0,'abot');run(G,34);tap(G,0);ok('no stamina: no recovery',G.f[0].act==='bounce');
for(const [a,d] of [['dukot',1.7],['longjump',2]])for(const k of [0,8]){G=at(d);run(G,60,(g,i)=>{if(i===0||(a==='longjump'&&i===8))B.act(g,1,a);if(i===k)B.act(g,0,'bagsak')});ok('bagsak started '+k+' frames in beats '+a,G.score.join()==='1,0')}
G=at(1.7);run(G,60,(g,i)=>{if(!i)B.act(g,1,'bagsak');if(i===2)B.act(g,0,'longjump');if(i===30)B.act(g,0,'kamay')});ok('a feint draws the bagsak out, then kamay takes the hand',G.score.join()==='1,0');
G=at(1.6);s=(B.act(G,0,'kamay'),run(G,30));ok('kamay at a guarded hand slips',s.includes('slip')&&G.score[0]===0);
G=at(1.7);G.f[1].wantBlock=true;B.act(G,1,'block');run(G,60,(g,k)=>{if(!k)B.act(g,0,'longjump');if(k===10)B.act(g,0,'dukot')});ok('one tap then dukot beats a block',G.score[0]===1);
{const g=at(1.7);const ev=[];const seq=['abot','kamay','dukot','bagsak','longjump'];let q=1;g.f[1].x=3.6*B.K;g.f[0].x=-3*B.K;B.act(g,0,seq[0]);for(let i=0;i<400;i++){if(q<5&&g.f[0].n===q&&g.f[0].t===2)B.act(g,0,seq[q++]);B.step(g);for(const e of g.ev)if(e.k==='link')ev.push(e.n)}ok('three different attacks link, no more ('+ev.join()+')',ev.join()==='2,3')}
{const g=at(3);const S=[];for(let k=0;k<4;k++){B.act(g,0,'abot');S.push(g.f[0].S);run(g,70)}ok('abot again and again starts slower ('+S.join()+')',S[1]>S[0]&&S[2]>S[1]);B.act(g,0,'dukot');run(g,110);g.f[0].st=g.f[0].cap=100;B.act(g,0,'abot');ok('mixing in another strike resets it',g.f[0].S===S[0])}
{const g=at(3);B.act(g,0,'abot');run(g,280);B.act(g,0,'abot');ok('so does waiting',g.f[0].S===B.MV.abot.s)}
{const g=at(3);B.act(g,0,'abot');run(g,3);B.act(g,0,'dukot',{swap:true});ok('abot a moment before down is still dukot, paid once ('+(100-g.f[0].st)+')',g.f[0].act==='dukot'&&100-g.f[0].st<12)}
G=at(1.6);B.act(G,0,'abot');B.act(G,1,'abot');run(G,25);ok('simultaneous abot is walang malinaw: no point to anyone, and back to the lines',G.score.join()==='0,0'&&G.adv===-1&&G.phase==='halt'&&G.log[0].by===2);
{const g=at(2.3);B.act(g,0,'skip');let up=-1;const x=g.f[0].x;run(g,40,(g,i)=>{if(i===6){g.f[0].wantBlock=true;B.act(g,0,'block')}if(up<0&&g.f[0].act==='block')up=i});ok('skip block: slides in as far as a skip ('+(g.f[0].x-x).toFixed(2)+' m) and holds the guard',g.f[0].act==='block'&&g.f[0].x-x>.45*B.K&&g.f[0].x-x<.62*B.K)}
{const hit=(m,w)=>{const g=at(1.75);g.f[0].wantBlock=true;B.act(g,0,'skip');const k=run(g,80,(g,i)=>{if(i===6)B.act(g,0,'block');if(i===w)B.act(g,1,m)});return{k,g}};const a=hit('abot',6),d=hit('dukot',6);ok('skip block stops an abot and opens the counter',a.k.includes('clash')&&a.g.score[1]===0);ok('dukot still goes under a skip block',d.g.score[1]===1)}
{const g=at(1.75);g.f[0].wantBlock=true;B.act(g,0,'skip');run(g,7);B.act(g,0,'block');const need=[];const down=g.f[0].t/60*8,used=100-g.f[0].st-down;ok('skip and block cost 11 stamina ('+used.toFixed(1)+', and '+down.toFixed(1)+' for holding it)',Math.abs(used-11)<.5)}
{const f=(m,n)=>{const g=at(3);B.act(g,0,'bagsak');run(g,n);B.act(g,0,m,{swap:true});return g.f[0]};ok('strike a moment before an arrow becomes that strike, paid once',f('abot',3).act==='abot'&&f('kamay',2).act==='kamay'&&100-f('abot',3).st<12);ok('too late and it stays a bagsak',f('abot',12).act==='bagsak')}
{const g=at(2.3);let up=-1;B.act(g,0,'skip');run(g,40,(g,i)=>{if(i===4)g.f[0].wantBlock=true;if(up<0&&g.f[0].act==='block')up=i});ok('holding Block during a skip is a skip block (frame '+up+')',up>0&&up<14&&!!g.f[0].skip)}
{const g=at(2.3);g.f[0].wantBlock=true;B.act(g,0,'block');run(g,20);const x=g.f[0].x,r=B.act(g,0,'skip');const seen=[];run(g,30,g=>{const a=g.f[0].act;if(seen[seen.length-1]!==a)seen.push(a)});ok('already in a block, a skip goes in and stays covered ('+seen.join(' > ')+', '+(g.f[0].x-x).toFixed(2)+' m)',g.f[0].act==='block'&&!!g.f[0].skip&&g.f[0].x-x>.4*B.K)}
// extended longjump: slow to set up, two palos, hard to step back from, beaten by a block or a bagsak
{const ext=(d,n,fn,w='extended')=>{const g=at(d);const seen=run(g,n,(g,k)=>{if(!k)B.act(g,0,w);fn&&fn(g,k)});return{g,seen}},won=r=>r.g.score.join();
 let far=0,first=0;for(let d=1.4;d<4;d+=.02){const r=ext(d,75);if(won(r)==='1,0'){far=d;if(r.g.f[0].palo===1)first=d}}ok('extended longjump: first palo reaches '+(first*B.K).toFixed(2)+' m, second '+(far*B.K).toFixed(2)+' m',far>first+.4&&far<3.3);
 const lj=B.MV.longjump.s+B.MV.lunge.from;ok('it takes twice as long to land as a longjump ('+B.MV.extended.s+' frames against '+lj+')',B.MV.extended.s>lj*1.5);
 // one backstep against two, over every distance a longjump is played at and every moment to press it
 const back=(two,mv='extended')=>{let n=0,out=0;for(let d=1.7;d<=2.45;d+=.05)for(let k=6;k<=30;k+=2){const g=at(d);run(g,80,(g,i)=>{if(!i)B.act(g,0,mv);if(mv==='longjump'&&i===8)B.act(g,0,mv);if(i===k||(two&&i===k+9))B.act(g,1,'backstep')});n++;if(!g.score[0])out++}return Math.round(100*out/n)},b1=back(0),b2=back(1),l1=back(0,'longjump');ok('a backstep escapes it '+b1+'% of the time (a longjump: '+l1+'%), a double backstep '+b2+'%',b1<=10&&b2>b1+20&&l1>b1+15);
 for(const d of [1.7,2.1,2.5]){const r=ext(d,80,(g,k)=>{if(k===16)g.f[1].wantBlock=true,B.act(g,1,'block')});ok('a block stops it from '+d+' and opens a counter',r.seen.includes('clash')&&won(r)==='0,0')}
 for(const d of [1.7,2.1,2.5])for(const k of [12,20]){const r=ext(d,80,(g,i)=>{if(i===k)B.act(g,1,'bagsak')});ok('bagsak '+k+' frames in beats it from '+d,won(r)==='0,1')}
 ok('an abot during the set-up beats it',won(ext(1.7,60,(g,k)=>{if(k===8)B.act(g,1,'abot')}))==='0,1');
 {const g=at(3.6);const x=g.f[0].x;B.act(g,0,'longjump');run(g,6);B.act(g,0,'extended',{swap:true});const paid=100-g.f[0].st;run(g,60);const h=at(3.6),y=h.f[0].x;B.act(h,0,'extended');run(h,66);ok('flicked out of the first tap it goes as far ('+(g.f[0].x-x).toFixed(2)+' and '+(h.f[0].x-y).toFixed(2)+' m) and is paid once',Math.abs(g.f[0].x-x-(h.f[0].x-y))<.03&&Math.abs(paid-B.COST.extended)<.5)}
 {const g=at(3);B.act(g,0,'longjump');run(g,4);B.act(g,0,'longjump');run(g,2);ok('a longjump already committed stays one',!B.act(g,0,'extended',{swap:true})&&g.f[0].act==='longjump')}
 {const go=(two)=>{const g=at(2);const x=g.f[0].x;run(g,60,(g,i)=>{if(!i||(two&&i===12))B.act(g,0,'backstep')});return x-g.f[0].x};const a=go(0),b=go(1);ok('a third tap back goes further ('+a.toFixed(2)+' to '+b.toFixed(2)+' m)',b>a*1.8&&b<a*2.25)}
 const me=w=>{const g=B.create({a:{who:w}});g.phase='fight';B.act(g,0,'extended');return g.f[0].S+sK(w)},sK=()=>0;ok('Jell and Jasmin start it sooner',me('jell')<me('carl')&&me('jasmin')<me('carl'))}
// up close: abot goes in under a bagsak, kamay takes the hand of an abot. The user's rules
{const duel=(d,a,b,k)=>{const g=at(d),A0=Math.max(0,-k),B0=Math.max(0,k);run(g,90,(g,i)=>{if(i===A0)B.act(g,0,a);if(i===B0)B.act(g,1,b)});return g.score.join()},all=(a,b,ds,ks,w)=>ds.every(d=>ks.every(k=>duel(d,a,b,k)===w));
 ok('abot beats a bagsak at every distance and timing in its reach',all('abot','bagsak',[1.3,1.5,1.7],[-3,0,2,4,6,8,10,14],'1,0'));
 ok('kamay beats an abot, thrown up to 7 frames after it',all('kamay','abot',[1.1,1.3,1.5,1.7],[0,-1,-3,-5,-7],'1,0'));ok('any later and the abot is in',duel(1.5,'kamay','abot',-10)==='0,1');
 ok('kamay with no abot to meet only slips',(()=>{const g=at(1.5);run(g,60,(g,i)=>{if(!i)B.act(g,0,'kamay')});return g.score.join()==='0,0'})())}
// a bagsak nobody ran into: the weight is forward, a longjump has time to land, and a guard or a step back comes late
{const go=(lj,def,when)=>{const g=at(2.3);let first=0;run(g,110,(g,i)=>{if(!i)B.act(g,0,'bagsak');if(i===lj)B.act(g,1,'longjump');if(i===lj+5)B.act(g,1,'longjump');if(def&&i===when)B.act(g,0,def);if(!first&&def&&g.f[0].act===def)first=i});return{hit:g.score[1],first,g}};
 ok('longjump begun 12 to 40 frames after it lands, if they stand there',[12,18,24,30,36,40].every(k=>go(k).hit===1));
 for(const d of ['block','backstep']){const early=[25,28].map(w=>go(99,d,w).first),ok1=go(99,d,34);ok(d+' out of it: not in the first '+B.MV.bagsak.out+' frames (pressed at 25, 28: '+early+'), then at 34: '+ok1.first,early[0]===0&&ok1.first>=32&&ok1.first<=35);
  const saves=k=>[...Array(40)].map((_,i)=>i+25).filter(w=>go(k,d,w).hit===0).length;ok(d+' saves them from a longjump only if timed: '+[14,18,22,26,30].map(k=>k+': '+saves(k)).join(', ')+' of 40 moments',saves(14)===0&&saves(26)>0&&saves(26)<30)}
 const g=at(3);run(g,64,(g,i)=>{if(!i)B.act(g,0,'bagsak');if(i>24)B.act(g,0,'abot')});ok('nothing else comes out of it',g.f[0].act==='bagsak')}
// a feint flows into anything but a bagsak, however early the next press comes
for(const a of ['kamay','dukot','abot','block','backstep'])ok('feint, then '+a+' pressed 1 to 20 frames later',[1,2,4,6,7,8,12,20].every(k=>{const g=at(3.4);let hit=false;run(g,40,(g,i)=>{if(!i)B.act(g,0,'longjump');if(i===k)B.act(g,0,a);if(g.f[0].act===a)hit=true});return hit}));
// the weight is forward after a feint (the user's rule): no bagsak until it would have been over, whatever is tried in between
{const first=(k,via)=>{const g=at(3.4);let t=0;run(g,60,(g,i)=>{if(!i)B.act(g,0,'longjump');if(via&&i===9)B.act(g,0,via);if(i>=k&&i%2===0)B.act(g,0,'bagsak');if(!t&&g.f[0].act==='bagsak')t=i});return t};
 for(const v of [null,'block','backstep'])ok('feint'+(v?', '+v:'')+', then mashing bagsak: it comes out at frame '+first(1,v),first(1,v)>=27&&first(1,v)<=32);
 let told=0;{const g=at(3.4);const e=run(g,60,(g,i)=>{if(!i)B.act(g,0,'longjump');if(i===4)B.act(g,0,'bagsak')});told=e.filter(k=>k==='fwd').length;ok('one early press is refused and says so once',told===1&&g.f[0].act==='idle')}
}
// a skip block stops both kinds of longjump, for more stamina than a standing block, and earns the counter
{const go=(kind,k,skip)=>{const g=at(skip?2.6:2.2);let r=null,ctr=0;run(g,80,(g,i)=>{if(!i)B.act(g,0,kind);if(i===5&&kind==='longjump')B.act(g,0,kind);if(i===k){g.f[1].wantBlock=true;B.act(g,1,skip?'skip':'block')}if(!r)for(const e of g.ev)if(e.k==='clash'||e.k==='point')r={k:e.k,sg:e.sg,cost:100-g.f[1].st};if(g.f[1].ctr>0)ctr=1});return{...r,ctr}};
 for(const [kind,last] of [['longjump',10],['extended',20]]){const all=[];for(let k=0;k<=last;k++)all.push(go(kind,k,true));const plain=go(kind,kind==='longjump'?8:20,false),c=Math.min(...all.map(r=>r.cost));ok('a skip block stops the '+kind+' if begun up to '+last+' frames in, and earns a counter',all.every(r=>r.k==='clash'&&r.sg&&r.ctr));ok('it costs more than a standing block ('+c.toFixed(0)+' against '+plain.cost.toFixed(0)+')',plain.k==='clash'&&c>plain.cost*1.5)}}
// longjump and extended longjump are equals: whichever lands first scores, and landing together (within 2 frames) is walang malinaw, whoever threw which
{let two=0,one=0,bad=0;const mixed={};for(const a of ['longjump','extended'])for(const b of ['longjump','extended'])for(let d=2;d<=4;d+=.2)for(let k=0;k<=24;k++){const g=at(d),h=[0,0];let p=null;for(let i=0;i<130&&!p;i++){if(!i)B.act(g,0,a);if(i===5&&a==='longjump')B.act(g,0,a);if(i===k)B.act(g,1,b);if(i===k+5&&b==='longjump')B.act(g,1,b);B.step(g);for(const q of [0,1])if(g.f[q].hit&&!h[q])h[q]=i+1;p=g.ev.find(e=>e.k==='point')}
  if(!p)continue;const both=h[0]&&h[1]&&Math.abs(h[0]-h[1])<=2;if(!!p.d!==!!both||(!p.d&&h[1-p.by]))bad++;if(p.d){two++;mixed[a+b]=1;if(g.score[0]||g.score[1])bad++}else{one++;if(g.score[p.by]!==1)bad++}}
 ok('two dashes: '+two+' landed together, all walang malinaw; '+one+' did not, all a point for the first',!bad&&two>20&&one>200&&mixed.longjumplongjump&&mixed.extendedlongjump&&mixed.extendedextended)}
// a backstep that made them miss leaves the counter in reach, single or double, even against someone who blocks as soon as they can
{const go=(kind,two,when,tb)=>{let n=0,h=0;for(let d=1.3;d<=(kind==='abot'?2.4:3);d+=.1)for(let k=4;k<=26;k+=2){const g=at(d);let m=-1,p=-1;run(g,150,(g,i)=>{for(const e of g.ev){if(e.k==='miss'&&e.dg&&e.by===0&&m<0)m=i;if(e.k==='point'&&p<0)p=e.by}if(!i)B.act(g,0,kind);if(i===5&&kind==='longjump')B.act(g,0,kind);if(i===k||(two&&i===k+8))B.act(g,1,'backstep');if(when==='early'?i===k+(two?14:7):m>=0&&i===m+when)B.act(g,1,'longjump');if(tb&&m>=0&&i===m+tb){g.f[0].wantBlock=true;B.act(g,0,'block')}});if(m>=0){n++;if(p===1)h++}}return Math.round(100*h/n)};
 for(const kind of ['longjump','abot'])for(const two of [false,true]){const v=[go(kind,two,'early',0),go(kind,two,2,0),go(kind,two,2,17)];ok((two?'double ':'')+'backstep from '+kind+', then counter: lands '+v[0]+'% pressed during the step, '+v[1]+'% just after the miss, '+v[2]+'% if they block 17 frames later',Math.min(...v)>=90);const slow=go(kind,two,20,8);ok('and a slow counter is still blocked ('+slow+'%)',slow<=10)}}
// nothing but a block follows a longjump of either kind, landed on nobody or on a guard, and the block is no way round it
{const A2=['abot','kamay','dukot','bagsak','longjump','extended','skip'],OFF=[...A2,'lunge'];
 // the longjump, then `press` as often as a thumb can from the frame it strikes; first: when an attack begins. Compared with when they would have been free anyway
 const go=(kind,wall,via,press)=>{const g=at(wall?2.0:3.6);if(wall){g.f[1].wantBlock=true;B.act(g,1,'block')}let out=0,first=0,home=0,blocked=0,told=0,done=false;run(g,140,(g,i)=>{const f=g.f[0];if(!i)B.act(g,0,kind);if(i===4&&kind==='longjump')B.act(g,0,kind);
   if(f.act===kind)out=i;if(!wall&&g.f[1].act!=='idle')throw 0;g.f[1].ctr=0;const struck=(f.act==='bounce'&&f.t>=3)||(f.act===kind&&f.t>f.S+B.MV[kind].a&&(kind==='longjump'||f.palo===2));
   if(struck)done=true;if(via&&struck&&!blocked)B.act(g,0,'block');if(f.act==='block')blocked=blocked||i;if(press&&(struck||blocked||home)&&i%3===0)B.act(g,0,press);if(done&&!struck&&!first&&OFF.includes(f.act))first=i;if(!home&&out&&i>30&&f.act==='idle')home=i;for(const e of g.ev)if(e.k==='spent')told++});return{first,home,blocked,told}};
 for(const kind of ['longjump','extended'])for(const wall of [false,true]){const free=go(kind,wall,false,null).home,name=kind+(wall?' into a guard':' that misses');
  const a=A2.map(p=>go(kind,wall,false,p).first).filter(Boolean),b=A2.map(p=>go(kind,wall,true,p)),e=b.map(r=>r.first).filter(Boolean);
  ok(name+': over at frame '+free+', first attack after it at '+Math.min(...a)+', and with a block in between at '+Math.min(...e),Math.min(...a)>=free&&Math.min(...e)>=free);
  ok(name+': the block itself comes up at once',b.every(r=>r.blocked>0&&r.blocked<free-12))}
 {const g=at(3.6),e=run(g,90,(g,i)=>{if(!i||i===4)B.act(g,0,'longjump');if(g.f[0].act==='longjump'&&g.f[0].t===20)B.act(g,0,'abot')});ok('one early press is refused and says so once',e.filter(k=>k==='spent').length===1&&g.f[0].act==='idle')}
 {const g=at(1.8);let block=0,won=0,back=0;run(g,120,(g,i)=>{const [a,b]=g.f;if(!i){b.wantBlock=true;B.act(g,1,'block')}if(!i||i===4)B.act(g,0,'longjump');if(a.act==='bounce'&&a.t===4)B.act(g,0,'block');if(a.act==='block'&&!block){block=i;b.wantBlock=false;a.wantBlock=true}
   if(block&&b.ctr>0)B.act(g,1,'longjump');if(block&&a.ctr>0&&!won){won=i;a.wantBlock=false}if(won&&!back){B.act(g,0,'longjump');if(a.act==='longjump')back=i}});ok('blocked, recovered, then blocked their counter: that earns a counter back (frames '+[block,won,back].join()+')',block>0&&won>block&&back>=won&&back-won<20)}
 const g=at(3.6);let got=0;run(g,90,(g,i)=>{if(!i)B.act(g,0,'abot');if(i===6)B.act(g,0,'longjump');if(g.f[0].act==='longjump')got=1});ok('an abot that misses still flows into a longjump',got===1)}
{const g=at(3.4);run(g,14,(g,i)=>{if(!i)B.act(g,0,'longjump');if(i===2)B.act(g,0,'bagsak');if(i===4)B.act(g,0,'kamay',{swap:true})});ok('and a flick still turns that press into kamay',g.f[0].act==='kamay')}
// stepping back works at the speed of a real thumb: both back taps, 7 frames apart, done 20 frames after the dash begins would be too late, 14 is in time
{const go=(m,k,taps)=>{let n=0,out=0;for(let d=2.0;d<=2.6;d+=.05){const g=at(d);run(g,70,(g,i)=>{if(!i)B.act(g,1,m);if(i===5&&m==='longjump')B.act(g,1,m);if(taps)g.f[0].walk=i>=k-7&&i<k-3||i===k?-1:0;if(i===k)B.act(g,0,'backstep')});n++;if(!g.score[1])out++}return Math.round(100*out/n)},a=go('longjump',14,true),b=go('longjump',14,false),e=go('extended',14,true);
 ok('longjump, both back taps done 14 frames in: escapes '+a+'% (without counting the first tap '+b+'%), an extended longjump '+e+'%',a>=80&&a>=b&&e<=25)}
{const g=at(2.6),x=g.f[0].x;run(g,40,(g,i)=>{g.f[0].walk=i<4||i===7?-1:0;if(i===7)B.act(g,0,'backstep')});const h=at(2.6),y=h.f[0].x;run(h,40,(g,i)=>{if(i===7)B.act(g,0,'backstep')});const w=(x-g.f[0].x)-(y-h.f[0].x);ok('counting the first tap changes the timing, not the distance (+'+w.toFixed(2)+' m of walking)',w>=0&&w<.2)}
// adding the block to a backstep never loses a point the backstep alone would have saved, and it does stop strikes that would have landed
{let worse=0,saved=0,n=0;for(const m of ['abot','longjump'])for(let d=1.2;d<=2.7;d+=.1)for(const k of [2,6,10,14,18])for(const w of [4,6,9]){const go=b=>{const g=at(d);run(g,70,(g,i)=>{if(!i)B.act(g,1,m);if(i===5&&m==='longjump')B.act(g,1,m);if(i===k)B.act(g,0,'backstep');if(b&&i===k+w)B.act(g,0,'block')});return g.score[1]},x=go(false),y=go(true);n++;if(y>x)worse++;if(x>y)saved++}ok('backstep block against backstep alone, '+n+' tries: '+saved+' points saved, '+worse+' lost',!worse&&saved>5)}
// backstep block
{const go=(how,n=60)=>{const g=at(2.2),x=g.f[0].x;let up=0;run(g,n,(g,i)=>{if(how==='held'&&!i)g.f[0].wantBlock=true;if(i===1)B.act(g,0,'backstep');if(how>0&&i===how)B.act(g,0,'block');if(!up&&g.f[0].act==='block'&&i>1)up=i});return{g,d:x-g.f[0].x,up}},plain=go(0);
 for(const h of [3,7,11,'held']){const r=go(h,34);ok('backstep, block '+(h==='held'?'held':'pressed at '+h)+': guard up at '+r.up+', slides '+r.d.toFixed(2)+' of '+plain.d.toFixed(2)+' m',r.up>0&&r.up<=13&&Math.abs(r.d-plain.d)<.1)}
 const hit=m=>{const g=at(1.35);const s=run(g,50,(g,i)=>{if(!i)B.act(g,1,m);if(i===3)B.act(g,0,'backstep');if(i===8)B.act(g,0,'block');if(i===8&&m==='longjump')B.act(g,1,m)});return{g,s}};const l=hit('longjump');ok('a longjump at a backstep block never scores ('+l.s.filter(k=>k==='clash'||k==='point').join()+')',l.g.score[1]===0);
 const g=at(2.2),x=g.f[0].x;g.f[0].wantBlock=true;run(g,60,(g,i)=>{if(i===1||i===10)B.act(g,0,'backstep')});ok('holding block, a third tap still goes further ('+(x-g.f[0].x).toFixed(2)+' m) and ends in a guard',x-g.f[0].x>plain.d*1.7&&g.f[0].act==='block')}
// low stamina: the wind-up shows, the strike is late, and it never costs reach
{const t=(a,st)=>{const g=at(3.4);g.f[0].st=st;B.act(g,0,a);return g.f[0]},row=a=>[100,34,18,0].map(s=>t(a,s).S);
 for(const a of ['abot','kamay','dukot','extended','bagsak']){const r=row(a);ok(a+' lands later the emptier the bar ('+r.join(', ')+' frames)',r[1]>=r[0]+(a==='bagsak'?4:7)&&r[2]>r[1]&&r[3]>r[2]&&t(a,100).wu===0&&t(a,34).wu>2)}
 const jl=st=>{const g=at(2.3);g.f[0].st=st;let n=0;jump(g,0,90,8,g=>{if(!g.score[0])n++});return g.score[0]?n:0};ok('so does a longjump ('+jl(100)+' then '+jl(20)+' frames)',jl(20)>jl(100)+12);
 const far=st=>{let m=0;for(let d=1.4;d<2.2;d+=.02){const g=at(d);g.f[0].st=st;B.act(g,0,'abot');run(g,70);if(g.score[0])m=d}return m};ok('a tired abot still reaches as far ('+far(100).toFixed(2)+', '+far(15).toFixed(2)+')',Math.abs(far(100)-far(15))<.06)}
// difficulty: the same rival wins more at each step up, with a seeded coin so the answer never wobbles
{global.Bout=B;const R=require('../js/rivals.js'),rng=s=>()=>{s=s*16807%2147483647;return s/2147483647},wins=R.LEVELS.map(l=>{let w=0;for(const id of ['jell','cate','khelsy','carl'])for(let k=1;k<=60;k++){const me=R.LIST.find(r=>r.id===id),G=B.create({a:{who:id,sc:1},b:{who:'jello',sc:1}}),x=R.brain(R.level(me,l.id),rng(k*7919)),y=R.brain(R.LIST.find(r=>r.id==='jello'),rng(k*104729));for(let n=0;G.phase!=='over'&&n<24000;n++){x(G,0);y(G,1);B.step(G)}if(G.over?.w===0)w++}return w});
 ok('each difficulty wins more than the one below ('+R.LEVELS.map((l,i)=>l.n+' '+wins[i]+'/240').join(', ')+')',wins.every((w,i)=>!i||w>wins[i-1]));
 const p=R.LIST[1],n=R.level(p,'normal');ok('Normal is the rival as written',['react','def','rate','save','ctr','read','pun'].every(k=>n[k]===p[k]))}
console.log(bad?'FAILED '+bad:'all rules pass');if(bad)process.exitCode=1;
