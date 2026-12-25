// The cast, from the design sheets. b: how each bone is scaled, sc: height, tail: hair that swings.
const Cast=(()=>{
const PK={kit:'team',pants:'#e2382b',tee:'#fbf8ff'},S=(ch,sp,pe,ua,fa,th,sh,hd=1)=>({chest:ch,spine:sp,pelvis:pe,ua,fa,th,sh,head:hd});
const L={
 jell:{n:'Jell',sc:.9,...PK,skin:'#f3b179',shoe:['#33406f','#f2e4cb','#f2e4cb'],hair:'#7a3b22',iris:'#c98a1e',b:S([.95,1,.92],[.9,1,.86],[.94,1,.94],[.92,1,.92],[.94,1,.94],[.92,1,.92],[.96,1,.96],1.05),tail:{k:'curl',at:[-.125,1.655],n:5,len:.2,m:22,r:.022,a:.066},say:'Low and square. Blocks come up at once and cost half. Her longjump falls short, but the extended one starts sooner and carries far.'},
 khelsy:{n:'Khelsy',sc:1.05,...PK,skin:'#f3b27c',shoe:['#f0569d','#fff4f7','#ffd3e4'],hair:'#9c4526',iris:'#8a8f2e',b:S([.97,1,.93],[.88,1,.84],[.97,1,.96],[.96,1,.96],[.95,1,.95],[.97,1,.97],[.95,1,.95],.96),tail:{k:'wave',at:[-.12,1.7],n:12,len:.6,m:28,r:.036,a:.074},say:'Long and leaning in. Her longjump goes furthest and starts soonest, but she’s slow to get back out.'},
 jasmin:{n:'Jasmin',sc:1.01,kit:'carl',pants:'#e6dccd',tee:'#4a2f63',skin:'#eaa36e',shoe:['#f4efe6','#4a2f63','#c9a4e0'],hair:'#2b1b20',iris:'#8a4f22',b:S([.97,1,.94],[.89,1,.86],[.98,1,.97],[.96,1,.96],[.96,1,.96],[1,1,1],[.98,1,.98],.98),tail:{k:'wave',at:[-.12,1.72],n:12,len:.5,m:26,r:.036,a:.05},say:'Stick chambered over the shoulder. Her bagsak drops sooner and reaches further, and the extended longjump comes round early. Abot and block are slow.'},
 cate:{n:'Cate',sc:.98,...PK,skin:'#efa871',shoe:['#2b2830','#e8402c','#e8402c'],hair:'#2a3468',iris:'#6d83a8',b:S([.96,1,.92],[.89,1,.85],[.95,1,.95],[.93,1,.93],[.94,1,.94],[.95,1,.95],[.95,1,.95],.98),tail:{k:'sleek',at:[-.12,1.69],n:12,len:.56,m:5,r:.034,a:.02},say:'Stick held high. Bagsak and abot come out sooner. Her kamay is slower.'},
 jello:{n:'Jello',sc:1.05,...PK,skin:'#f0ab74',shoe:['#2f3f7d','#ffffff','#5a6db5'],hair:'#6a3b25',iris:'#6b3d1f',pad:1,b:S([1.1,1,1.08],[1.04,1,1],[1.02,1,1.02],[1.12,1,1.12],[1.06,1,1.06],[1.04,1,1.04],[1.03,1,1.03],.96),nape:'curl',say:'His own odd stance, stick already out at your hand. Kamay is faster and longer. The bad knee shortens his skip.'},
 ceejay:{n:'Ceejay',sc:.95,...PK,skin:'#f2b07a',shoe:['#17a3c9','#ffffff','#7fe0f2'],hair:'#5b4c4c',iris:'#3c342f',b:S([.97,1,.95],[.93,1,.9],[.95,1,.95],[.96,1,.96],[.96,1,.96],[.95,1,.95],[.97,1,.97],1.03),nape:'spike',say:'Back heel up, ready to go. The longest skip and backstep of the group. His block comes up late.'},
 carl:{n:'Carl',sc:.98,kit:'carl',pants:'#86818f',tee:'#312d36',skin:'#efa66c',shoe:['#f0e9df','#ffffff','#5d5a72'],hair:'#33262a',iris:'#3f2a22',eye:1.14,b:S([1.12,1,1.1],[1.12,1,1.08],[1.06,1,1.04],[1.18,1,1.18],[1.12,1,1.12],[1.08,1,1.08],[1.04,1,1.04],1),nape:'tuft',say:'Deep and still. The cheapest block and a long backstep. He gives up skip distance.'},
 vj:{n:'VJ',sc:1.06,kit:'vj',shorts:1,pants:'#3b363e',tee:'#a39fab',skin:'#f0a868',shoe:['#453f4a','#ffffff','#76707e'],hair:'#241c20',iris:'#4a2c1c',brow:1.5,b:S([1.28,1,1.24],[1.4,1,1.28],[1.28,1,1.24],[1.42,1,1.42],[1.32,1,1.32],[1.4,1,1.4],[1.38,1,1.38],1.04),say:'Very low, very wide, light on his feet. Abot and longjump both carry further. No weak spot, but nothing starts early.'}};
// ---- faces, drawn from the sheets and wrapped round a sculpted head. 326 px is one radian, 3417 px one metre.
// eye: half width, height, inner and outer corner, iris, lash weight, wing, frown. brow: weight, inner, arch, outer.
const FC={
 jell:{e:[70,52,10,10,34,14,1,.34],b:[15,-66,-100,-92],m:'grin',fr:'curl',j:.94},
 khelsy:{e:[74,40,12,20,30,15,1.3,.36],b:[13,-56,-96,-98],m:'smirk',fr:'wave',j:.9},
 jasmin:{e:[73,41,8,24,31,15,1.25,.22],b:[12,-60,-98,-96],m:'smirk',fr:'wave',j:.89},
 cate:{e:[71,42,6,18,32,14,1.1,.12],b:[11,-68,-94,-88],m:'calm',fr:'part',j:.87},
 jello:{e:[68,44,8,8,30,11,0,.1],b:[21,-82,-112,-88],m:'laugh',fr:'curl',j:1.02},
 ceejay:{e:[62,64,6,4,21,9,0,-.1],b:[13,-104,-130,-108],m:'daze',fr:'spike',j:.95},
 carl:{e:[72,37,10,14,28,14,.2,.36],b:[21,-54,-84,-80],m:'set',fr:'spike',j:1},
 vj:{e:[62,30,8,12,23,13,0,.5],b:[31,-44,-78,-76],m:'roar',fr:'short',j:1.2}};
// Moods: undefined is the look on their sheet. focus, grit, hit (the shout), shock, hurt, tired, win, blink are what a match does to it.
function face(id,mood,side=0){const c=L[id],F=FC[id],k=document.createElement('canvas'),ks=mood==='hit'||mood==='focus'||mood==='win'||!mood?1:.7;k.width=Math.round(1024*ks);k.height=Math.round(820*ks);const x=k.getContext('2d'),ink='#2a120e',K=(h,a)=>'#'+new THREE.Color(h).multiply(new THREE.Color(...a)).getHexString(),sh=K(c.skin,[.8,.56,.46]),sd=K(c.skin,[.6,.34,.28]),dk=K(c.hair,[.34,.3,.34]),g=side?-1:1;x.scale(ks,ks);x.lineCap=x.lineJoin='round';
 const P=(p,f,s,w)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=6)x.bezierCurveTo(...p.slice(i,i+6));if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke()}};
 const hurt=mood==='hurt',tired=mood==='tired',hit=mood==='hit',win=mood==='win',blink=mood==='blink',focus=mood==='focus',grit=mood==='grit',shock=mood==='shock',hard=hit||grit;
 // hairline, and the shade the fringe and helmet throw on the brow
 const top=F.fr==='short'?278:F.fr==='part'||F.fr==='wave'?205:190;x.fillStyle=sh;x.beginPath();x.moveTo(0,0);x.lineTo(1024,0);x.lineTo(1024,430);x.bezierCurveTo(900,430,850,top+130,760,top+62);x.quadraticCurveTo(512,top+(F.fr==='part'||F.fr==='wave'?10:70),264,top+62);x.bezierCurveTo(174,top+130,124,430,0,430);x.fill();
 x.fillStyle=c.hair;x.beginPath();x.moveTo(0,0);x.lineTo(1024,0);x.lineTo(1024,600);x.bezierCurveTo(884,560,880,330,770,top+30);if(F.fr==='part'||F.fr==='wave'){x.quadraticCurveTo(620,top-20,520,top-60);x.quadraticCurveTo(400,top-20,254,top+30)}else x.quadraticCurveTo(512,top-(F.fr==='short'?26:0),254,top+30);x.bezierCurveTo(144,330,140,560,0,600);x.fill();
 x.strokeStyle=dk;x.lineWidth=7;for(let i=0;i<11;i++){const a=130+i*76;x.beginPath();x.moveTo(a,40);x.quadraticCurveTo(a+(512-a)*.1,top-60,a+(a-512)*.16,top+(i%2?6:-14));x.stroke()}
 // cheeks: a little warmth and the three pencil strokes from the sheets
 for(const s of [-1,1]){const gx=512+s*196,q=x.createRadialGradient(gx,585,6,gx,585,78);q.addColorStop(0,'rgba(236,96,60,.34)');q.addColorStop(1,'rgba(236,96,60,0)');x.fillStyle=q;x.fillRect(gx-90,500,180,180);x.strokeStyle='#cf6a44';x.lineWidth=5;if(c.tail||F.m==='laugh'||F.m==='daze')for(let i=0;i<3;i++){x.beginPath();x.moveTo(512+s*(190+i*17),572);x.lineTo(512+s*(178+i*17),594);x.stroke()}}
 const [w0,h0,ia,ob,ir0,la,wing,fr]=F.e,ir=ir0*1.1,ES=F.fr==='short'?1.2:1.15;
 for(const s of [-1,1]){x.save();x.translate(512+s*142,486);x.scale(s*ES,ES); // x runs outward from the nose
  const happy=(F.m==='laugh'&&!mood)||(win&&F.m!=='calm'&&F.m!=='set'),shut=hurt||happy||blink,w=w0,f=hard?Math.max(.46,fr+.14):shock?-.16:focus?Math.max(.2,fr+.05):fr,h=h0*(hit?1.14:shock?1.3:grit?(s*g>0?.7:.92):focus?.9:tired?.52:1);
  if(shut){if(hurt){P([-w,-26,-30,-14,20,-2,w-4,14],null,ink,15);P([-w+4,40,-26,24,20,12,w-4,14],null,ink,12);P([-w-8,2,-w-2,8,-w+4,10,-w+8,12],null,sd,6)}
   else if(happy)P([-w,16,-w*.5,-46,w*.45,-46,w+4,10,w*.4,-28,-w*.45,-28,-w,16],ink,ink,6);
   else{P([-w,2,-w*.5,26,w*.4,26,w+4,-4,w*.4,40,-w*.5,38,-w,2],ink,ink,5);if(wing)P([w-6,2,w+6,2,w+14,-4,w+20,-12],null,ink,8)}}
  else{const it=-h*(1.32-f*1.5),ot=-h*1.36,I=[-w,ia+f*10],O=[w,-ob],eye=[...I,-w*.72,it,w*.3,ot,...O,w*.82,h*.86,-w*.35,h*1.12,...I];
   P(eye,'#fffaf6');x.save();x.beginPath();x.moveTo(I[0],I[1]);x.bezierCurveTo(...eye.slice(2,8));x.bezierCurveTo(...eye.slice(8,14));x.clip();
   const dz=F.m==='daze'&&!mood,ix=dz?(s<0?-14:12):s*g*13-2,iy=dz?(s*g<0?-10:8):-h*.06+(tired?5:0),r=ir*(shock?.56:hit?.86:1),ry=r*(shock?1.05:1.2);
   const G=x.createLinearGradient(0,iy-ry,0,iy+ry);G.addColorStop(0,K(c.iris,[.16,.12,.14]));G.addColorStop(.5,c.iris);G.addColorStop(1,K(c.iris,[2.3,2.2,2]));x.fillStyle=G;x.beginPath();x.ellipse(ix,iy,r,ry,0,0,7);x.fill();x.save();x.clip();x.lineWidth=2.4;for(let q=0;q<22;q++){const an=q/22*6.283+.1;x.strokeStyle=q%2?'rgba(255,255,255,.22)':'rgba(20,6,8,.28)';x.beginPath();x.moveTo(ix+Math.cos(an)*r*.5,iy+Math.sin(an)*ry*.5);x.lineTo(ix+Math.cos(an)*r*.92,iy+Math.sin(an)*ry*.92);x.stroke()}x.restore();x.beginPath();x.ellipse(ix,iy,r,ry,0,0,7);x.lineWidth=6;x.strokeStyle='#1d0d0c';x.stroke();
   x.fillStyle='#150807';x.beginPath();x.ellipse(ix,iy-1,r*.46,ry*.5,0,0,7);x.fill();
   x.fillStyle='rgba(96,58,86,.38)';x.beginPath();x.moveTo(I[0],I[1]);x.bezierCurveTo(...eye.slice(2,8));x.bezierCurveTo(w*.3,ot+h*.5,-w*.72,it+h*.5,I[0],I[1]);x.fill();
   x.fillStyle='#fff';x.beginPath();x.ellipse(ix-s*r*.36,iy-ry*.42,r*.32,r*.38,0,0,7);x.fill();x.beginPath();x.ellipse(ix+s*r*.34,iy+ry*.42,r*.15,r*.17,0,0,7);x.fill();x.restore();
   // upper lash: thin at the nose, heavy at the outer corner
   const l=la;P([I[0]-3,I[1]+3,-w*.74,it-l*.55,w*.3,ot-l*1.5,w+5+wing*13,-ob-5-wing*13,w+4,-ob+4,w+2,-ob+5,w-2,-ob+7,w*.28,ot+l*.2,-w*.7,it+l*.2,I[0]-3,I[1]+3],ink,ink,3);
   if(wing>.5){P([w*.62,-ob-h*.42,w*.8,-ob-h*.55,w*.96,-ob-h*.62,w*1.06,-ob-h*.86],null,ink,6);P([w*.86,-ob-h*.16,w*1.05,-ob-h*.2,w*1.16,-ob-h*.32,w*1.24,-ob-h*.5],null,ink,6)}
   P([-w*.5,it*.95-l-8,-w*.1,ot-l*.9-6,w*.45,ot-l*.7-4,w*.86,-ob-h*.55-l],null,sd,4.5);
   P([-w*.3,h*.83,w*.1,h*.92,w*.5,h*.78,w*.78,h*.32],null,ink,5);if(tired)P([-w*.5,h+18,-w*.1,h+34,w*.3,h+32,w*.6,h+16],null,sh,8)}
  // brow, thick at the inner end
  let [bt,bi,bm,bo]=F.b;if(hard){bi+=24;bm+=4;bo-=12}if(focus)bi+=8;if(shock){bi-=34;bm-=40;bo-=22}if(hurt){bi=-52;bm=-74;bo=-62}if(tired){bi-=26;bm+=2;bo+=22}if(win||(happy&&F.m!=='laugh')){bi-=14;bm-=16}
  P([-w-2,bi,-w*.3,(bi+bm)/2-8,w*.3,bm-8,w+20,bo,w*.36,bm+bt*.95,-w*.3,(bi+bm)/2+bt*1.1,-w+2,bi+bt*1.25,-w-6,bi+bt,-w-6,bi+4,-w-2,bi],F.fr==='short'?ink:dk,F.fr==='short'?ink:dk,3);
  if(f>.3&&!blink||hurt)P([-w-22,-46,-w-16,-34,-w-15,-24,-w-20,-12],null,sd,5);x.restore()}
 // nose: a shaded plane on the far side and the tip's shadow
 P([512+g*2,574,512+g*13,588,512+g*17,597,512+g*4,602],null,sd,6);P([512-g*13,603,512-g*8,607,512-g*4,607,512,605],null,sd,4);
 // mouths
 const inside=(p,t,tg)=>{P(p,'#6d1a22');x.save();x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=6)x.bezierCurveTo(...p.slice(i,i+6));x.clip();x.fillStyle='#fffdfa';x.beginPath();x.ellipse(512,632+t*.2,130,t,0,0,7);x.fill();if(tg){x.fillStyle='#ee7f7a';x.beginPath();x.ellipse(514,tg,62,34,0,0,7);x.fill()}x.restore();P(p,null,ink,8)},
  teeth=(p,ln)=>{P(p,'#fffdfa',ink,8);P(ln,null,'#c4b2bd',4)},
  lip=(y,w)=>P([512-w,y,512-w*.4,y+9,512+w*.4,y+9,512+w,y],null,sh,8),d=g*14;
 const m=F.m;
 if(hurt){teeth([424,676,450,640,574,640,600,676,612,704,592,718,570,708,540,698,484,698,454,708,432,718,412,704,424,676],[432,682,480,674,544,674,592,682]);lip(732,30)}
 else if(tired){inside([460,662,480,646,544,646,564,662,578,706,548,730,512,730,476,730,446,706,460,662],10,722);lip(746,26)}
 else if(hit){ // the shout: jaw dropped, both rows of teeth, a crease either side
  const q=[404,632,450,644,574,644,620,632,640,694,592,766,512,766,432,766,384,694,404,632];inside(q,24,752);x.save();x.beginPath();x.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=6)x.bezierCurveTo(...q.slice(i,i+6));x.clip();x.fillStyle='#f3ecec';x.beginPath();x.ellipse(512,772,70,15,0,0,7);x.fill();x.restore();P(q,null,ink,8);for(const s of [-1,1])P([512+s*138,612,512+s*156,640,512+s*158,676,512+s*146,700],null,sd,6);P([486,560,500,552,512,556,524,552],null,sd,5)}
 else if(grit){teeth([408,652,456,634,568,634,616,652,628,690,598,718,570,716,540,710,484,710,454,716,426,718,396,690,408,652],[404,678,470,672,554,672,620,678]);for(let i=0;i<5;i++)P([452+i*30,644,452+i*30,660,452+i*30,690,452+i*30,708],null,'#c4b2bd',3);for(const s of [-1,1])P([512+s*128,622,512+s*142,646,512+s*142,672,512+s*132,690],null,sd,5);lip(740,30)}
 else if(shock){inside([470,652,488,640,536,640,554,652,570,690,548,728,512,728,476,728,454,690,470,652],8,740);lip(748,22)}
 else if(focus&&(m==='grin'||m==='smirk'||m==='roar'||m==='laugh')){ // sure of themselves: a grin up one side, teeth together
  const q=[446,656+d*.5,484,670,548,664,596,640-d,606,666,572,696,528,699,486,700,452,684,446,656+d*.5];teeth(q,[456,678+d*.2,496,686,548,682,594,662-d*.5]);P([590,630-d,600,632-d,608,638-d,612,646-d],null,ink,7);P([438,650+d*.5,442,654+d*.5,446,658+d*.5,450,664+d*.5],null,ink,5);lip(724,22)}
 else if(focus&&m==='daze'){inside([470,656,490,664,540,662,560,650,566,680,544,700,516,701,488,701,466,684,470,656],11,698);lip(722,20)}
 else if(focus){P([462,672,488,664,536,664,562,672],null,ink,8);P([456,664,460,670,462,674,468,678],null,ink,5);lip(700,24)}
 else if(m==='grin'||(win&&(m==='set'||m==='smirk')))teeth([414,642,470,664,560,662,616,628,622,676,574,712,514,712,456,712,420,684,414,642],[424,676,480,692,556,690,612,664]),P([402,634,408,642,414,648,420,650],null,ink,7),lip(730,26);
 else if(m==='smirk')teeth([430,652+d*.4,480,668,560,660,606,634-d,612,672,570,698,520,700,470,700,438,684,430,652+d*.4],[440,678,490,688,556,682,602,658]),P([596,624,606,626,614,630,618,638],null,ink,7),lip(718,24);
 else if(m==='roar')inside([398,628,460,650,564,650,626,628,638,694,578,744,512,744,446,744,386,694,398,628],32,730),lip(760,34);
 else if(m==='laugh')inside([402,626,460,650,564,650,622,626,632,696,576,750,512,750,448,750,392,696,402,626],30,732),lip(766,30);
 else if(m==='daze')inside([424,648,470,664,566,652,612,622,622,676,574,726,520,728,466,728,430,694,424,648],20,714),lip(744,26);
 else{P([m==='calm'?466:458,664,490,670,534,670,m==='calm'?556:566,m==='calm'?660:664],null,ink,8);P([m==='calm'?462:454,658,464,662,466,664,470,665],null,ink,6);lip(694,24)}
 if(tired||hurt||shock){x.fillStyle='#e3f5ff';x.strokeStyle='#4f9fd2';x.lineWidth=4;for(const [a,b] of tired?[[262,400],[752,540],[322,640]]:[[262,540],[762,540]]){x.beginPath();x.moveTo(a,b-26);x.quadraticCurveTo(a+22,b+12,a,b+18);x.quadraticCurveTo(a-22,b+12,a,b-26);x.fill();x.stroke()}}
 const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// chest print: a plain badge and the school's name
let ch;const chest=()=>{if(ch)return ch;const k=document.createElement('canvas');k.width=1024;k.height=512;const x=k.getContext('2d');x.fillStyle=x.strokeStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='800 190px "Saira Condensed",Impact,sans-serif';x.fillText('PAMPANGA',512,372,880);x.lineWidth=13;x.beginPath();x.moveTo(512,56);x.lineTo(590,86);x.lineTo(580,176);x.lineTo(512,232);x.lineTo(444,176);x.lineTo(434,86);x.closePath();x.stroke();x.lineWidth=17;x.beginPath();x.moveTo(470,186);x.lineTo(556,100);x.moveTo(554,186);x.lineTo(468,100);x.stroke();ch=new THREE.CanvasTexture(k);ch.anisotropy=8;return ch};
// drawn cloth folds: pointed slashes. Around the limb by up the limb.
let fo;const folds=()=>{if(fo)return fo;const k=document.createElement('canvas');k.width=1024;k.height=1024;const x=k.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.fillStyle='#fff';let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;const slash=(a,b,l,w,g)=>{for(const o of [-1024,0,1024]){x.save();x.translate(a+o,b);x.rotate(g);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.35,-w,l,-w*.15);x.quadraticCurveTo(l*.45,w*.25,l*.3,w*.9);x.quadraticCurveTo(l*.16,w*.4,0,0);x.fill();x.restore()}};
 // rows: crotch, thigh, behind the knee, shin, ankle bunch (canvas y down = body y down)
 for(const [y,n,l,w,g] of [[110,4,330,62,.8],[300,3,330,50,1.05],[480,5,300,56,.4],[560,4,300,50,-.45],[700,3,300,46,.95],[845,5,270,50,.3]])for(let i=0;i<n;i++)slash((i+r()*.6)/n*1024,y+(r()-.5)*60,l*(.7+r()*.6),w*(.8+r()*.5),g+(r()-.5)*.4);
 fo=new THREE.CanvasTexture(k);fo.wrapS=1000;fo.anisotropy=4;return fo};
return{L,FC,face,chest,folds}})();
