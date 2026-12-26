// A slow phone held upright waits in the menu, then plays: the court behind the fighters must be there, and must keep up with the camera.
// Needs: npm i playwright. Run: node tests/stage.test.js [auto|low|high]
const {chromium}=require('playwright'),path=require('path');let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'pass':'FAIL',n,x)};
(async()=>{const gfx=process.argv[2]||'auto',b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();
p.on('pageerror',e=>ok('no page errors',false,e.message));await p.route(/fonts\.g/,r=>r.abort());await p.addInitScript(g=>localStorage.setItem('arnis-opt2',JSON.stringify({gfx:g})),gfx);
await p.goto('file://'+path.join(__dirname,'../index.html'),{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>Stage.ready&&!document.getElementById('go').disabled,null,{timeout:45000});
await p.waitForFunction(()=>Stage.saving(),null,{timeout:30000}).catch(()=>{});ok(gfx+': this machine is slow enough to test with',await p.evaluate(()=>Stage.saving()));
await p.tap('#so');await p.tap('#go');await p.waitForFunction(()=>__t.G.phase==='fight',null,{timeout:30000});
// the strip above the fighters' heads, away from the buttons. The screen is turned, so that is the right-hand side
const look=async()=>{const s=(await p.screenshot()).toString('base64');return p.evaluate(async s=>{const i=await createImageBitmap(await (await fetch('data:image/png;base64,'+s)).blob()),c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(200,330,110,180).data;let t=0;for(let k=0;k<d.length;k+=4)t+=d[k]+d[k+1]+d[k+2];return t/(d.length/4*3)},s)};
const v=await look();ok(gfx+': the court is drawn behind them after the screen turns',v>50,'brightness '+v.toFixed(0)+' of 255');
const a=await p.evaluate(()=>Stage.drawn());await p.waitForTimeout(3000);const n=await p.evaluate(()=>Stage.drawn())-a;ok(gfx+': and it keeps being redrawn',n>2,n+' times in 3 s');
console.log(bad?bad+' failed':'stage test passes');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)});
