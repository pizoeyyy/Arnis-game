// Faces, painted from the design sheets. Millimetres on the sculpted head seen from the front: z out from the nose, y up from the chin.
const Faces=(()=>{
const INK='#24100a';
// e: inner corner, outer corner, two points on the upper lid, two on the lower lid. ir: iris half width and height. la: lash weight, w: wing, b: brow heights at the
// nose, middle, arch and end, then its thickness. m: the look on their sheet. hd: how the shared head is reshaped (width, jaw, cheeks, neck, nose).
const F={
 khelsy:{e:[[13.5,105.6],[58.5,118],[23.5,115],[42,120.4],[30,102],[49,106.4]],ir:[8.8,10.4],la:3.3,w:1,b:[121.8,133.2,141.6,138.2,3.4],m:'grin',hd:[1,1,1,1,1]},
 jell:{e:[[13,105.5],[57,116.5],[23,119],[41,125],[30,99.3],[49.5,103.8]],ir:[9.6,11.6],la:3,w:.6,b:[122.5,133,140,136,2.9],m:'grin',hd:[1.02,.95,1.02,.88,.85]},
 jasmin:{e:[[13.5,106],[58,117],[23,118.5],[41,124.4],[30,101.2],[49,105]],ir:[9,11],la:3.1,w:.8,b:[126,136.5,143,137.5,2.5],m:'grin',lip:'#e79a80',hd:[.98,.95,.98,.92,.95]},
 cate:{e:[[13,106],[59,118],[23.5,116.6],[42,121.8],[31,102.8],[50,106.6]],ir:[9,10.4],la:3.1,w:1,b:[123,133.5,140.5,137.5,2.6],m:'calm',hd:[.97,.93,.97,.92,1]},
 jello:{e:[[14,107],[57,115],[24,117.2],[42,121],[31,102],[50,105.4]],ir:[8,9.6],la:2,w:.1,b:[124,133.5,140,136,4.3],m:'laugh',hd:[1,1.06,1,1.14,1.05]},
 ceejay:{e:[[14,105.5],[57,112],[24,123],[42,127.4],[30,96.5],[50,100.5]],ir:[5.8,6.8],la:1.6,w:0,b:[133,139.5,142.5,137,2.4],m:'daze',hd:[1,.95,1.01,.97,.9]},
 carl:{e:[[13,106],[59,115],[24,119.6],[43,124.2],[31,99.6],[50,103]],ir:[8.4,10],la:2.4,w:.1,b:[121,133,142.5,139,5],m:'laugh',hd:[1.03,1.14,1.03,1.2,1.05]},
 vj:{e:[[13,108],[54,115.5],[23,115.6],[39,119],[28,103],[45,106]],ir:[6.4,7.4],la:2.3,w:0,b:[119,130.5,139,137,5.4],m:'laugh',hard:1,hd:[1.08,1.3,1.12,1.55,1.15]},
 raf:{e:[[14,105.5],[57,113.5],[24,121],[42,125.8],[30,97.6],[50,101.5]],ir:[6.6,7.6],la:2,w:0,b:[126,136,142,137.5,4.1],m:'laugh',hd:[1.01,.98,1.02,.98,.9]},
 thirdy:{e:[[13,103.5],[58,112],[23.5,120.5],[41,126.6],[30,95.8],[50,99.6]],ir:[10.4,13],la:1.9,w:0,b:[131,138,142.5,138.5,3],m:'beam',hd:[1.04,.97,1.08,.84,.8]},
 mj:{e:[[13,105.5],[59,116],[23.5,117],[42,121.4],[31,101],[50,104.2]],ir:[9.4,11.2],la:2.2,w:.1,b:[123,132.5,139,136,2.7],m:'calm',hd:[1,.97,1.02,.92,.88]}};
const lerp=(a,b,t)=>a+(b-a)*t,hex=(h,k)=>'rgb('+[1,3,5].map((i,n)=>Math.max(0,Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*(k[n]??k))))).join()+')';
// a smooth curve through the given rows
function curve(P,n=28){const o=[],m=P.length-1,q=i=>P[Math.max(0,Math.min(m,i))];for(let k=0;k<n;k++){const u=k/(n-1)*m,i=Math.min(m-1,u|0),t=u-i,a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}return o}
function paint(id,mood,side,look){const c=look,f=F[id],small=!!mood&&!['hit','focus','win'].includes(mood),S=small?640:912,k=document.createElement('canvas');k.width=k.height=S;const x=k.getContext('2d'),K=S/164;x.lineJoin=x.lineCap='round';
 const X=z=>(z+82)*K,Y=y=>(164-y)*K,sh=hex(c.skin,[.82,.56,.46]),sd=hex(c.skin,[.62,.36,.28]),g=side?-1:1;
 const path=P=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(X(p[0]),Y(p[1])):x.moveTo(X(p[0]),Y(p[1])));x.closePath()},fill=(P,col)=>{path(P);x.fillStyle=col;x.fill()};
 // a stroke that swells and tapers: rows are z, y, half width
 const rib=(R,s,col,n)=>{const C=curve(R,n),L=[],Q=[];C.forEach((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(C.length-1,i+1)];let u=b[0]-a[0],v=b[1]-a[1];const l=Math.hypot(u,v)||1,w=Math.max(.04,p[2]);u/=l;v/=l;L.push([(p[0]-v*w)*s,p[1]+u*w]);Q.unshift([(p[0]+v*w)*s,p[1]-u*w])});fill(L.concat(Q),col)};
 const M=mood||'ready',hard=M==='hit'||M==='grit',smiler=f.m!=='calm',shut=M==='hurt'?'tight':M==='blink'?'down':(M==='win'&&smiler)||(M==='ready'&&id==='jello')?'up':'';
 // hairline, and the hair behind it
 const hl=f.m&&c.kit==='vj'?[[0,163],[40,161],[58,150],[63,132],[70,128],[76,100]]:[[0,161],[22,158],[46,150],[63,137],[70,122],[76,98]];
 x.fillStyle=c.hair;for(const s of[-1,1]){const C=curve(hl,30).map(p=>[p[0]*s,p[1]]);path([[0,166],...C,[84*s,98],[84*s,166]]);x.fill()}
 // eyes
 const dn=hard?3:M==='focus'?1.6:M==='shock'?-3:M==='tired'?-1:0;
 for(const s of[-1,1]){const E=f.e,far=s*g<0,op=M==='hit'?1.08:M==='shock'?1.22:M==='grit'?(far?.92:.74):M==='focus'?.9:M==='tired'?.56:1,mid=z=>lerp(E[0][1],E[1][1],(z-E[0][0])/(E[1][0]-E[0][0])),o=(p,q=0)=>[p[0],mid(p[0])+(p[1]-mid(p[0]))*op-q];
  const I=E[0],O=E[1],u1=o(E[2],dn),u2=o(E[3],dn*.35),l1=o(E[4]),l2=o(E[5]),U=curve([I,u1,[(u1[0]+u2[0])/2,(u1[1]+u2[1])/2+1.3],u2,[(u2[0]+O[0])/2+1,(u2[1]+O[1])/2+1.2],O],40),D=curve([O,l2,[(l1[0]+l2[0])/2,(l1[1]+l2[1])/2-.8],l1,[(l1[0]+I[0])/2,(l1[1]+I[1])/2-.7],I],40),la=f.la,w=f.w;
  if(shut){const cy=(I[1]+O[1])/2-1,a=I[0]+1,b=O[0]+1,m=(a+b)/2;
   if(shut==='tight'){rib([[a+2,cy+9,.4],[m,cy+5,1.5],[b,cy-1.5,2]],s,INK);rib([[a+2,cy-9,.4],[m,cy-5,1.3],[b,cy-1.5,2]],s,INK);rib([[b+3,cy+4,.2],[b+7,cy+7.5,.6]],s,sd)}
   else if(shut==='up'){rib([[a,cy-4,.5],[a+8,cy+5,1.5],[m,cy+9,2],[b-7,cy+5.5,2],[b+1,cy-3.5,.9]],s,INK);rib([[a+4,cy-6,.1],[m,cy-3.4,.45],[b-5,cy-6,.1]],s,sd)}
   else{rib([[a,cy,.6],[a+9,cy-6,1.5],[m,cy-8,1.9],[b-7,cy-5,2],[b+2+w*3,cy+1+w,.7]],s,INK)}
   if(w>.3)for(const q of[[b-1,cy-(shut==='up'?1:0),5],[b-6,cy+(shut==='up'?4:-2),4]])rib([[q[0],q[1],.9],[q[0]+q[2]*.6,q[1]+2,.6],[q[0]+q[2],q[1]+5,.1]],s,INK)}
  else{const eye=U.concat(D).map(p=>[p[0]*s,p[1]]);fill(eye,'#fffaf6');x.save();path(eye);x.clip();
   const cz=(I[0]+O[0])/2,daze=id==='ceejay'&&M==='ready',iz=(daze?(far?31:38):34.4+(s*g>0?-1:1.4)),iy=(I[1]+O[1])/2+(daze?(far?3:-3):0)-(M==='tired'?2:0),r=f.ir[0]*(M==='shock'?.6:M==='hit'?.88:1),ry=f.ir[1]*(M==='shock'?.6:M==='hit'?.88:1),el=(a,b,p,q,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(X(a),Y(b),p*K,q*K,0,0,7);x.fill()};
   el(iz*s,iy,r,ry,'#180b08');const G=x.createLinearGradient(0,Y(iy+ry),0,Y(iy-ry));G.addColorStop(0,hex(c.iris,.42));G.addColorStop(.45,hex(c.iris,.86));G.addColorStop(1,hex(c.iris,[1.5,1.45,1.35]));el(iz*s,iy,r*.87,ry*.88,G);
   el(iz*s,iy+.4,r*.44,ry*.47,'#150807');
   // the lid's shadow over the eye
   path([...U.map(p=>[p[0]*s,p[1]+3]),...U.slice().reverse().map(p=>[p[0]*s,p[1]-4.6])]);x.fillStyle='rgba(74,44,70,.34)';x.fill();
   el(iz*s-r*.36,iy+ry*.42,r*.3,ry*.29,'#fff');el(iz*s+r*.4,iy-ry*.46,r*.14,ry*.13,'#fff');x.restore();
   // lashes: thin at the nose, heavy at the outer corner, with a wing on some
   const n=U.length;rib(U.filter((_,i)=>i%4===0||i===n-1).map((p,i,a)=>{const t=i/(a.length-1);return[p[0]+(t<.1?-.6:0),p[1]+la*.35,la*(.25+.75*Math.min(1,t*1.9))*.62]}).concat([[O[0]+2+w*4,O[1]+w*2.2,la*.5],[O[0]+3+w*9,O[1]+1+w*7,.1]]),s,INK,60);
   if(w>.3)for(const q of[[O[0]-1.6,O[1]+2.4,6.5],[O[0]-6.4,O[1]+4.4,5.6]])rib([[q[0],q[1],1.2],[q[0]+q[2]*.55,q[1]+3.4*w,.7],[q[0]+q[2],q[1]+7.6*w,.1]],s,INK);
   rib(D.filter((_,i)=>i%5===0).slice(0,6).map((p,i)=>[p[0],p[1],[.8,.62,.5,.4,.28,.1][i]]),s,INK);
   if(M!=='shock'||w)rib([[I[0]+8,u1[1]+4.2,.15],[(u1[0]+u2[0])/2,u2[1]+5,.45],[u2[0]+6,u2[1]+5.2,.4],[O[0]-5,O[1]+7,.1]],s,sd);
   if(M==='tired')rib([[I[0]+8,l1[1]-6,.1],[cz,l1[1]-8,.6],[O[0]-8,l2[1]-5,.1]],s,sh)}
  // brows: thick by the nose, run to a point
  let[bi,bm,ba,bo,bt]=f.b;const q={hit:[-3,-1,-1,-1],grit:[-3.4,-2,far?0:-5,far?0:-4],focus:[-1.4,-1,0,0],shock:[9,9,7,3],hurt:[-4,-6,-9,-7],tired:[7,2,-3,-6],win:[4,5,4,1]}[M]||[0,0,0,0];if(id==='jello'&&M==='ready'){bi+=5;bm+=6;ba+=5}bi+=q[0];bm+=q[1];ba+=q[2];bo+=q[3];
  rib([[10.5,bi,bt*.62],[15,bi+2.2,bt*.95],[22,lerp(bi,bm,.55),bt],[31,bm,bt*.93],[42,lerp(bm,ba,.6),bt*.78],[52,ba,bt*.58],[60,ba+.1,bt*.36],[68,bo,.2]],s,c.kit==='vj'||id==='carl'||id==='raf'?'#1d1110':hex(c.hair,.5),50);
  // a frown line by the nose, and the three pencil strokes on the cheek
  if(hard||(f.hard&&!shut)||M==='hurt')rib([[6.5,121+q[0],.1],[4.6,125+q[0],.55],[5.6,131+q[0],.1]],s,sd);
  if(!f.hard)for(let i=0;i<3;i++)rib([[50+i*4.2,88.5,.12],[48+i*4.2,84,.34],[46.6+i*4.2,81.4,.1]],s,hex(c.skin,[.9,.5,.36]))}
 // nose: one side in shade, the shadow under the tip and a nostril each side
 rib([[-g*7.4,84,.1],[-g*8.6,78.5,.8],[-g*6.2,74.6,.2]],1,sh);fill([[-6.4,73],[0,70.4],[6.4,73],[3,68.6],[-3,68.6]],hex(c.skin,[.86,.62,.52]));
 rib([[-4.5,73.6,.1],[-1.5,72.2,.55],[2,72.2,.55],[4.6,73.8,.1]],1,sh);for(const s of[-1,1])rib([[2.6,73.4,.2],[4.6,72.6,.8],[6.4,73.6,.2]],s,sd);
 mouth(M,f,{x,X,Y,K,g,rib,fill,path,sh,sd,skin:c.skin,lip:f.lip});
 // sweat, or a tear held back
 const drop=(z,y,s=1)=>{x.fillStyle='#e6f6ff';x.strokeStyle='#4f9fd2';x.lineWidth=.6*K;x.beginPath();x.moveTo(X(z),Y(y+4.5*s));x.quadraticCurveTo(X(z+3.4*s),Y(y-2*s),X(z),Y(y-3*s));x.quadraticCurveTo(X(z-3.4*s),Y(y-2*s),X(z),Y(y+4.5*s));x.fill();x.stroke()};
 if(M==='tired'){drop(-44,142,1.1);drop(50,92,1);drop(-55,86,.9)}else if(M==='shock')drop(54,130,1.1);else if(M==='hurt'){drop(-61,106,1);drop(61,106,1)}
 return k}
function mouth(M,f,c){const{x,X,Y,K,g,rib,fill,path,sh,sd}=c,m=f.m,big=f.hard?1.12:1,W0=f.hard?1.42:m==='calm'?1.12:1.32,H0=f.hard?1.36:m==='calm'?1.1:1.26;
 // an outline from the corners in: w half width, t top edge drop in the middle, b depth, sk one corner higher
 const shape=(w,y,t,b,sk=0)=>{w*=W0;b*=H0;y+=b*.1;const T=curve([[-w,y-sk],[-w*.5,y-t*.75-sk*.5],[0,y-t],[w*.5,y-t*.75+sk*.5],[w,y+sk]],24),B=curve([[w,y+sk],[w*.86,y-b*.55+sk*.7],[w*.44,y-b*.95+sk*.3],[0,y-b],[-w*.44,y-b*.95-sk*.3],[-w*.86,y-b*.55-sk*.7],[-w,y-sk]],34);return[T,B]};
 const edge=([T,B],a=.9)=>{rib(T.filter((_,i)=>i%4===0||i===T.length-1).map((p,i,L)=>[p[0],p[1],a*(i===0||i===L.length-1?.9:1)]),1,INK,40);rib(B.filter((_,i)=>i%5===0||i===B.length-1).map(p=>[p[0],p[1],a*.8]),1,INK,50)};
 const open=(w,y,t,b,sk,tg=1,low=0)=>{const S=shape(w,y,t,b,sk),P=S[0].concat(S[1]);fill(P,'#5e1620');x.save();path(P);x.clip();if(tg){x.fillStyle='#ec817b';x.beginPath();x.ellipse(X(1*g),Y(y-b*1.12),w*.8*K,b*.56*K,0,0,7);x.fill()}
   x.fillStyle='#fffdfa';const T=S[0];path([...T.map(p=>[p[0],p[1]+2]),...T.slice().reverse().map(p=>[p[0],p[1]-Math.min(8.4,b*.34)*(1-.35*Math.abs(p[0]/w)**3)])]);x.fill();if(low){path([...S[1].map(p=>[p[0],p[1]-2]),...S[1].slice().reverse().map(p=>[p[0]*.86,p[1]+b*.13])]);x.fill()}x.restore();edge(S)};
 const teeth=(w,y,t,b,sk,bars=0)=>{const S=shape(w,y,t,b,sk),P=S[0].concat(S[1]);fill(P,'#fffdfa');x.save();path(P);x.clip();rib([[-w,y-b*.42-sk*.8,.1],[-w*.4,y-(t+b)*.52-sk*.3,.3],[w*.4,y-(t+b)*.52+sk*.3,.3],[w,y-b*.42+sk*.8,.1]],1,'#c9b6bf');for(let i=1-bars;i<bars;i++)rib([[i*w/bars,y,.12],[i*w/bars*.97,y-b,.12]],1,'#d6c6cd');x.restore();edge(S)};
 const line=(w,y,up,sk=0,a=.7)=>rib([[-w,y+up-sk,.15],[-w*.55,y+up*.2-sk*.5,a],[0,y,a*.8],[w*.55,y+up*.2+sk*.5,a],[w,y+up+sk,.25]],1,INK),low=(y,w=6)=>rib([[-w,y,.1],[0,y-1,.8],[w,y,.1]],1,c.lip||sh),
  cheek=(w,y,h=8)=>{w*=W0;h*=1.15;for(const s of[-1,1])rib([[w+2.4,y+h*.5,.1],[w+4.6,y,.5],[w+3.6,y-h*.6,.1]],s,sd)},sk=1.6*g;
 if(M==='hit'){open(17*big,58,1.8,24,0,1,1);cheek(19*big,52,10)}
 else if(M==='hurt'){teeth(17*big,54,-1.4,14,0,4);cheek(18.5*big,51);low(29.5)}
 else if(M==='grit'){teeth(18*big,55,1.6,13,sk*.6,4);cheek(19.5*big,52);low(32)}
 else if(M==='tired'){open(10,52,.6,12.5,0,1);low(30)}
 else if(M==='shock'){open(9.5,54,-.6,16,0,1);low(28)}
 else if(M==='focus'){if(m==='daze'){open(8,51,.3,7,0,0);low(38)}else if(m==='calm'||m==='beam'){line(13,50,-1.2);low(42)}else{teeth(15*big,51.5,2,7,sk*1.5);low(39)}}
 else if(M==='win'&&m==='calm'){line(15,49.5,2.4,sk*.6);low(42)}
 else if(m==='grin'){teeth(17.5*big,54,3.6,11.5,sk*1.3);rib([[23*g,59.4,.2],[26*g,58.6,.9],[27*g,56.4,.2]],1,INK);low(33.5)}
 else if(m==='beam'){teeth(17,56,3.4,13,0);cheek(18.4,56);low(34)}
 else if(m==='laugh'){open(19*big,60,3.4,26,0,1,f.hard);cheek(20.5*big,57,9);low(20.5,7)}
 else if(m==='daze'){open(16.5,57,3.4,19,sk*.8,1);low(26.5)}
 else{line(12,49.6,-1.1);low(42)}}
return{F,paint}})();
