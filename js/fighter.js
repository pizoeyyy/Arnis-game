// Sculpts a fighter from blended shapes, skins it to a skeleton, and poses it. Local axes: x forward, y up, z right. Metres.
const Fighter=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),A2=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// ---- rest skeleton (arms and legs spread so the skin separates cleanly)
const J={};for(const [s,k] of [[1,'R'],[-1,'L']]){J['sh'+k]=[0,1.42,.185*s];J['el'+k]=[0,1.225,.38*s];J['wr'+k]=[0,1.045,.56*s];J['ha'+k]=[0,.96,.645*s];J['hp'+k]=[0,.92,.095*s];J['kn'+k]=[0,.525,.235*s];J['an'+k]=[0,.13,.37*s];J['to'+k]=[.17,.03,.40*s]}
const UA=.277,FA=.255,TH=.419,SH=.417;
// ---- shapes: capsule [a,b,ra,rb], ellipsoid {c,r}
const cap=(a,b,ra,rb=ra)=>{const ax=a[0],ay=a[1],az=a[2],X=b[0]-ax,Y=b[1]-ay,Z=b[2]-az,L=1/(X*X+Y*Y+Z*Z);return p=>{const x=p[0]-ax,y=p[1]-ay,z=p[2]-az,t=Math.max(0,Math.min(1,(x*X+y*Y+z*Z)*L)),u=x-X*t,v=y-Y*t,w=z-Z*t;return Math.sqrt(u*u+v*v+w*w)-(ra+(rb-ra)*t)}};
// a muscle: thin where it ties on at each end, fullest in the belly (m says where along it that is)
const mus=(a,b,r,m=.45,e=.3)=>{const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],L=1/(X*X+Y*Y+Z*Z),g=Math.log(.5)/Math.log(m),T=new Float32Array(66);for(let i=0;i<66;i++)T[i]=r*(e+(1-e)*Math.sin(Math.PI*Math.pow(Math.min(1,i/64),g)));return p=>{const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],t=Math.max(0,Math.min(1,(x*X+y*Y+z*Z)*L)),i=t*64|0,u=x-X*t,v=y-Y*t,w=z-Z*t;return Math.sqrt(u*u+v*v+w*w)-T[i]-(T[i+1]-T[i])*(t*64-i)}};
// creases between muscles go dark, so the drawn shadow follows the anatomy
const crease=(f,w=.018,k=.58)=>(p,n)=>{const d=f([p[0]+n[0]*w,p[1]+n[1]*w,p[2]+n[2]*w])/w,v=1-k*Math.max(0,Math.min(1,(1-d)*2.6));return[v,v,v]};
const ell=(c,r)=>p=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],a=Math.hypot(x/r[0],y/r[1],z/r[2]),b=Math.hypot(x/r[0]**2,y/r[1]**2,z/r[2]**2);return b<1e-6?-Math.min(...r):a*(a-1)/b};
const smax=(a,b,k)=>-smin(-a,-b,k);
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const blend=(L,k)=>p=>{let d=9;for(const f of L)d=smin(d,f(p),k);return d};
// ---- surface nets
function skin(f,lo,hi,h){const n=lo.map((v,i)=>Math.ceil((hi[i]-v)/h)+1),[nx,ny,nz]=n,G=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
 // sample coarse blocks first and only fill in the ones near the surface
 const q=5,far=q*h*1.5;for(let k=0;k<nz;k+=q)for(let j=0;j<ny;j+=q)for(let i=0;i<nx;i+=q){const m=(q-1)/2*h,c=f([lo[0]+i*h+m,lo[1]+j*h+m,lo[2]+k*h+m]),skip=Math.abs(c)>far;for(let w=k;w<Math.min(nz,k+q);w++)for(let v=j;v<Math.min(ny,j+q);v++)for(let u=i;u<Math.min(nx,i+q);u++)G[id(u,v,w)]=skip?c:f([lo[0]+u*h,lo[1]+v*h,lo[2]+w*h])}
 const vi=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let sx=0,sy=0,sz=0,c=0;const g=(a,b,e)=>G[id(i+a,j+b,k+e)];
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){let u=g(0,a,b),v=g(1,a,b);if(u<0!==v<0){sx+=u/(u-v);sy+=a;sz+=b;c++}u=g(a,0,b);v=g(a,1,b);if(u<0!==v<0){sx+=a;sy+=u/(u-v);sz+=b;c++}u=g(a,b,0);v=g(a,b,1);if(u<0!==v<0){sx+=a;sy+=b;sz+=u/(u-v);c++}}
  if(c){vi[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+sx/c)*h,lo[1]+(j+sy/c)*h,lo[2]+(k+sz/c)*h)}}
 const quad=(a,b,c,d,fl)=>{if(Math.min(a,b,c,d)<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=G[id(i,j,k)]<0;
  if(a!==G[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],a);
  if(a!==G[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],a);
  if(a!==G[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],a)}
 return{P,I}}
// ---- bones
const BN=['pelvis','spine','chest','head','uaR','faR','haR','uaL','faL','haL','thR','shR','ftR','thL','shL','ftL','neck','utR','umR','fmR','utL','umL','fmL'],BI=Object.fromEntries(BN.map((b,i)=>[b,i]));
const SEG={pelvis:[[0,.9,0],[0,1.0,0],.13],spine:[[0,1.08,0],[0,1.2,0],.12],chest:[[0,1.3,0],[0,1.45,0],.15],head:[[0,1.56,0],[0,1.72,0],.08]};
for(const k of 'RL'){SEG['ua'+k]=[J['sh'+k],J['el'+k],.055];SEG['fa'+k]=[J['el'+k],J['wr'+k],.045];SEG['ha'+k]=[J['wr'+k],J['ha'+k],.045];SEG['th'+k]=[A2(J['hp'+k],J['kn'+k],.18),J['kn'+k],.085];SEG['sh'+k]=[J['kn'+k],J['an'+k],.06];SEG['ft'+k]=[J['an'+k],J['to'+k],.05];SEG['fm'+k]=[...SEG['fa'+k]]}
for(const b in SEG)SEG[b].f=cap(SEG[b][0],SEG[b][1],0);
// Twist bones. A real arm turns along its whole length, not at one ring round the shoulder or the wrist: ut keeps the shoulder's turn, um half, ua all of it,
// and fm carries half of the wrist's turn up the forearm.
const TWIST={};for(const k of 'RL'){TWIST['ua'+k]=[[.12,'ut'+k],[.5,'um'+k],[.9,'ua'+k]];TWIST['fa'+k]=[[.2,'fa'+k],[.62,'fm'+k]]}
const along=(b,p)=>{const [a,c]=SEG[b],D=c.map((v,i)=>v-a[i]),l=D.reduce((q,v)=>q+v*v,0);return D.reduce((q,v,i)=>q+v*(p[i]-a[i]),0)/l};
const split=(b,p)=>{const L=TWIST[b];if(!L)return[[b,1]];const u=along(b,p);if(u<=L[0][0])return[[L[0][1],1]];for(let i=1;i<L.length;i++)if(u<L[i][0]){const w=(u-L[i-1][0])/(L[i][0]-L[i-1][0]);return[[L[i-1][1],1-w],[L[i][1],w]]}return[[L[L.length-1][1],1]]};
function basis(dir,ref){const y=dir.clone().normalize(),x=y.clone().cross(ref).normalize(),z=x.clone().cross(y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
const REST={neck:[V(0,1.43,0)],pelvis:[V(0,.95,0)],spine:[V(0,1.08,0)],chest:[V(0,1.30,0)],head:[V(0,1.54,0)]};
for(const k of 'RL'){const j=n=>V(...J[n+k]);const limb=(a,b,c,bx,n1,n2)=>{const d=j(b).sub(j(a)),ref=V(bx,0,0).cross(d).normalize();REST[n1+k]=[j(a),basis(d,ref)];REST[n2+k]=[j(b),basis(j(c).sub(j(b)),ref)];return ref};
 const r=limb('sh','el','wr',-1,'ua','fa');REST['ha'+k]=[j('wr'),basis(j('ha').sub(j('wr')),r)];limb('hp','kn','an',1,'th','sh');REST['ft'+k]=[j('an'),new THREE.Quaternion()];REST['ut'+k]=REST['um'+k]=REST['ua'+k];REST['fm'+k]=REST['fa'+k]}
// ---- parts
function part(f,lo,hi,h,bones,ao,col,nrm){h*=(h<.0045?1.12:h<.0075?1.32:1.45)*COARSE;const {P,I}=skin(f,lo,hi,h),n=P.length/3,N=new Float32Array(n*3),W=new Float32Array(n*4),B=new Uint16Array(n*4),Cl=new Float32Array(n*3),e=h*.7;
 for(let i=0;i<n;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]],g=[0,1,2].map(a=>{const u=[...p],v=[...p];u[a]+=e;v[a]-=e;return f(u)-f(v)}),l=Math.hypot(...g)||1;g.forEach((v,a)=>N[i*3+a]=v/l);if(nrm)nrm(p,N,i*3);
  const s=bones.flatMap(b=>{const w=1/(Math.max(0,SEG[b].f(p))/SEG[b][2]+.12)**5;return split(b,p).map(([q,v])=>[BI[q],w*v])}).sort((a,b)=>b[1]-a[1]).slice(0,4),t=s.reduce((a,b)=>a+b[1],0);s.forEach(([b,w],a)=>{B[i*4+a]=b;W[i*4+a]=w/t});
  const o=p.map((v,a)=>v+g[a]/l*.05),q=.5+.5*Math.max(0,Math.min(1,ao(o)/.05)),c=col?col(p,[g[0]/l,g[1]/l,g[2]/l]):[1,1,1];for(let a=0;a<3;a++)Cl[i*3+a]=c[a]*q}
 const G=new THREE.BufferGeometry();G.setIndex(I);G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));G.setAttribute('skinIndex',new THREE.BufferAttribute(B,4));G.setAttribute('color',new THREE.BufferAttribute(Cl,3));return G}
let COARSE=1,BASE=1;let LOW=false,LITE=false;const detail=(v,low,lite)=>{COARSE=BASE=v;LOW=!!low;LITE=!!lite};
// Loose cloth, in the vertex shader: below the knee the trousers trail behind the leg and swing past it, the thigh sags, and a fast move ripples them.
const CLOTH=(o,part)=>part?`{float wL=step(position.z,0.),lo=smoothstep(.62,.12,position.y);vec3 sw=mix(uSwR,uSwL,wL);
 transformed+=sw*lo*(.3+.35*lo);transformed.y=max(transformed.y,.014);}`:'';
// Muscles work: the biceps bunches and rises as the elbow folds, the triceps hardens as it straightens, the calf stands out when the heel is off the mat.
const FLEX=`{float R=step(0.,position.z),sz=R*2.-1.;vec3 q=position-vec3(0.,1.42,.185*sz);float a=dot(q,vec3(0.,-.7071,.7071*sz)),wA=smoothstep(.02,.06,a)*step(.8,position.y),bn=mix(uFx.y,uFx.x,R);
 float bi=exp(-pow((a-.158+.012*bn)/.05,2.))*smoothstep(-.004,.022,position.x),tr=exp(-pow((a-.15)/.055,2.))*smoothstep(.004,-.02,position.x),fo=exp(-pow((a-.33)/.05,2.));transformed+=normal*wA*(bi*(.015*bn-.002)+tr*.007*(1.-bn)+fo*.004*bn);
 float c=(.525-position.y)/.943,ca=exp(-pow((c-.09)/.065,2.))*smoothstep(.0,-.022,position.x)*step(position.y,.62);transformed+=normal*ca*.013*mix(uFx.w,uFx.z,R);}`;
const flexOn=(s,u,on)=>{if(!on)return;s.uniforms.uFx=u.uFx;s.vertexShader='uniform vec4 uFx;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+FLEX)};
const LAYER={3:'.045*smoothstep(1.09,1.03,position.y)',4:'.024'};
const clothOn=(s,u,on)=>{if(LAYER[on])s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 nr=projectionMatrix*vec4(mvPosition.xy,mvPosition.z+'+LAYER[on]+',1.);gl_Position.z=nr.z/nr.w*gl_Position.w;}');if(on===2||on===3)return flexOn(s,u,1);if(on!==1)return;s.uniforms.uSwR=u.uSwR;s.uniforms.uSwL=u.uSwL;s.uniforms.uWv=u.uWv;s.vertexShader='uniform vec3 uSwR,uSwL;uniform float uWv;\n'+s.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\n'+CLOTH(0,1))};
const bump=(v,c,w)=>Math.exp(-(((v-c)/w)**2)),wob=(p,a,f)=>a*(Math.sin(p[1]*f+p[2]*31+Math.sin(p[0]*38)*1.4)+.6*Math.sin(p[1]*f*.53-p[0]*44+p[2]*17));
// A sculpted head: skull, cheeks, jaw and chin, a small nose, lips, and shallow sockets so the drawn eyes sit back in the face.
const headOf=j=>{const big=blend([ell([-.008,1.693,0],[.104,.097,.097]),ell([.02,1.636,0],[.08,.072,.081+.01*(j-1)]),cap([-.014,1.594,.057*j],[.07,1.552,.011*j],.021,.0165),cap([-.014,1.594,-.057*j],[.07,1.552,-.011*j],.021,.0165),ell([.084,1.5515,0],[.019,.0155,.016*j]),ell([.056,1.612,.041],[.031,.027,.028]),ell([.056,1.612,-.041],[.031,.027,.028]),cap([-.016,1.43,0],[-.008,1.57,0],.05*(.4+.6*j),.045*(.4+.6*j))],.03),
 fine=blend([cap([.099,1.638,0],[.1105,1.612,0],.004,.0062),ell([-.008,1.636,.1],[.018,.027,.009]),ell([-.008,1.636,-.1],[.018,.027,.009])],.004),nk=blend([1,-1].flatMap(q=>[cap([-.018,1.6,.054*q],[.03,1.435,.013*q],.0125,.0095),cap([-.034,1.56,.022*q],[-.028,1.45,.075*q],.024,.026)]),.008),so=[ell([.121,1.6405,.042],[.03,.021,.027]),ell([.121,1.6405,-.042],[.03,.021,.027])];
 return p=>{let d=smin(big(p),fine(p),.012);if(p[1]<1.6)d=smin(d,nk(p),.011);for(const q of so)d=-smin(-d,q(p),.014);return d}};
const headPart=id=>{const f=headOf(Cast.FC[id].j),geo=part(f,[-.13,1.38,-.13],[.15,1.8,.13],.0054,['chest','head'],()=>9,null,(p,N,i)=>{if(p[1]>1.545&&p[0]>.0){const x=p[0]+.05,y=(p[1]-1.63)*.5,z=p[2]*1.05,l=Math.hypot(x,y,z),a=.62,q=[x/l,y/l,z/l].map((v,k)=>v*a+N[i+k]*(1-a)),m=Math.hypot(...q);for(let k=0;k<3;k++)N[i+k]=q[k]/m}}),A=geo.attributes,c=BI.chest,h=BI.head,nk=BI.neck,sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};for(let i=0;i<A.position.count;i++){const y=A.position.getY(i),a=sm(1.415,1.475,y),b=sm(1.49,1.55,y);A.skinIndex.setXYZW(i,h,nk,c,0);A.skinWeight.setXYZW(i,b,a*(1-b),(1-a)*(1-b),0)}return[['face',geo]]};
// locks that fall out from under the helmet edge
const fringe=st=>{if(st==='short')return[];const S=[],at=(a,y,r)=>[r*Math.cos(a)-.004,y,r*.97*Math.sin(a)],n=st==='curl'?11:st==='part'?2:9;
 if(st==='part'||st==='wave'){const W=st==='wave'?1.35:1;if(W>1)for(const s of [1,-1]){const q=[at(.62*s,1.712,.1),at(.86*s,1.68,.108),at(.8*s,1.65,.108),at(.98*s,1.618,.107),at(.9*s,1.588,.104),at(1.02*s,1.562,.1)];for(let i=0;i<5;i++)S.push(cap(q[i],q[i+1],.0085-i*.0013,.0072-i*.0013))}for(const s of [1,-1]){const q=[at(.04*s,1.742,.088),at(.42*s,1.716,.1),at(.86*s,1.678,.102),at(1.06*s,1.63,.101)];for(let i=0;i<3;i++)S.push(cap(q[i],q[i+1],(.0115-i*.002)*W,(.0095-i*.002)*W))}}
 else for(let i=0;i<n;i++){const u=i/(n-1)*2-1,a=u*1.12,e=Math.abs(u),o=((i*7)%4-1.5);
  if(st==='curl'){let y=1.72-e*.022;for(let q=0;q<(e>.7?6:3);q++)S.push(ell(at(a+.07*Math.sin(q*2.1+i)*1.3,y-q*.0125,.107-.001*q),[.011,.0092,.0115]))}
  else{const q=[at(a*.92,1.73,.088),at(a+.05*o,1.706,.106),at(a+.12*o*.7,1.672-(i%3)*.007-(e>.8?.03:0),.108)];S.push(cap(q[0],q[1],.0135,.0105),cap(q[1],q[2],.0105,.0012))}}
 return[['hair',part(blend(S,st==='curl'?.004:.005),[-.04,1.54,-.13],[.135,1.77,.13],.0048,['head'],()=>9)]]};
const PARTS={
 base(){const arm=k=>{const s=k==='R'?1:-1,sh=J['sh'+k],el=J['el'+k],wr=J['wr'+k],D=[0,-.7071,.7071*s],U=[0,.7071,.7071*s],at=(q,a,u,x)=>[q[0]+x,q[1]+D[1]*a+U[1]*u,q[2]+D[2]*a+U[2]*u];
  // deltoid in its three heads, tying in halfway down the arm; biceps in front; the triceps' long and lateral heads behind, and their flat tendon to the point of the elbow;
  // then the forearm: brachioradialis over the elbow on the thumb side, flexors inside, extensors outside, all gone to tendon by the wrist
  const L=[cap(sh,el,.043,.033),mus(at(sh,-.03,.006,.022),at(sh,.13,.022,.008),.043,.36,.3),mus(at(sh,-.035,.022,0),at(sh,.145,.026,0),.049,.38,.24),mus(at(sh,-.03,.006,-.024),at(sh,.13,.02,-.01),.042,.36,.3),
   mus(at(sh,.05,.004,.021),at(el,.004,-.004,.02),.037,.58,.26),mus(at(sh,.05,-.014,.012),at(sh,.23,-.012,.016),.026,.5,.3),mus(at(sh,.05,.02,-.02),at(sh,.235,.016,-.024),.0315,.45,.25),mus(at(sh,.03,-.012,-.024),at(sh,.245,-.01,-.025),.0335,.52,.28),cap(at(sh,.2,.002,-.026),at(el,.0,.0,-.029),.012,.0135),
   cap(el,wr,.031,.0225),mus(at(el,-.075,.022,.008),at(el,.155,.008,.016),.0265,.42,.25),mus(at(el,-.012,-.022,.006),at(el,.18,-.008,.008),.027,.36,.3),mus(at(el,-.01,.018,-.014),at(el,.18,.01,-.006),.0245,.36,.3),cap(at(wr,-.09,-.002,.012),at(wr,0,-.004,.01),.011,.009)];
  const H=[cap(at(wr,.01,0,0),at(wr,.055,0,0),.028,.033)];
  for(let i=0;i<4;i++){const x=.034-i*.022,q=k==='R'?[at(wr,.075,.004,x),at(wr,.108,-.022,x),at(wr,.082,-.05,x),at(wr,.05,-.038,x)]:[at(wr,.072,.003,x*1.04),at(wr,.112,-.012,x*1.08),at(wr,.112,-.046,x*1.08),at(wr,.08,-.054,x*1.05)];for(let n=0;n<3;n++)H.push(cap(q[n],q[n+1],.0125-n*.001,.0118-n*.001))}
  H.push(cap(at(wr,.025,-.008,.026),at(wr,.055,-.03,.05),.0145,.013),k==='R'?cap(at(wr,.055,-.03,.05),at(wr,.088,-.05,.034),.013,.0115):cap(at(wr,.055,-.032,.05),at(wr,.096,-.052,.04),.013,.0112));
  const a=blend(L,.0095),h=blend(H,.011);return p=>smin(a(p),h(p),.02)};
 const armR=arm('R'),armL=arm('L'),cut=f=>p=>{const a=((Math.abs(p[2])-.185)-(p[1]-1.42))*.7071;return Math.max(f(p)+.013*Math.max(0,Math.min(1,(.158-a)/.014)),.134-a)};
 const head=headOf(1);
 const under=blend([ell([.0,1.33,0],[.105,.15,.15]),ell([.02,1.36,.06],[.08,.065,.078]),ell([.02,1.36,-.06],[.08,.065,.078]),cap([0,1.08,0],[0,1.2,0],.102),ell([0,.965,0],[.136,.17,.178]),cap([-.012,1.43,-.12],[-.012,1.43,.12],.05)],.05),far=p=>(Math.abs(p[2])-.185)*.7071-(p[1]-1.42)*.7071,hole=cap([-.005,1.45,0],[0,1.62,0],.062);
 const drR=cap(J.shR,[0,1.307,.298],.054,.05),drL=cap(J.shL,[0,1.307,-.298],.054,.05);const tee=p=>{const f=far(p);return Math.max(smin(under(p)-.014,Math.max(smin(Math.min(armR(p),armL(p)),Math.min(drR(p),drL(p)),.03)-.0165-.045*Math.max(0,f-.05),f-.158),.03)-.006*Math.max(0,Math.min(1,(1.02-p[1])/.1)),-hole(p),.918-p[1])};
 // padded vest: three foam rows under a plain chest panel, shoulder straps, curved hem
 const chest=blend([ell([.006,1.32,0],[.132,.17,.168]),cap([.004,1.1,-.045],[.004,1.1,.045],.13),ell([.035,1.32,0],[.115,.14,.14]),cap([-.005,1.44,-.1],[-.005,1.44,.1],.06)],.05),ah=(s)=>cap([0,1.45,.225*s],[0,1.3,.262*s],.098),aR=ah(1),aL=ah(-1),nk=cap([.02,1.43,0],[.05,1.62,0],.088),nb=cap([-.05,1.47,0],[-.05,1.62,0],.085);
 const vest=p=>{const v=Math.abs(p[2]),side=v>.12?.012*Math.max(0,Math.min(1,(.062-Math.abs(p[0]))/.014)):0;let d=chest(p)-.012+side+(p[1]<1.235?.009*(bump(p[1],1.215,.0055)+bump(p[1],1.15,.0055)+bump(p[1],1.085,.0055)):0)+.006*bump(p[1],1.4,.005);for(const q of [aR,aL,nk,nb])d=smax(d,-q(p),.022);return Math.max(d,1.0+Math.max(0,v-.07)*.42-p[1],p[1]-1.505)};
 // open-faced foam helmet with raised pads, ear blocks and a chin cup
 const hs0=blend([ell([-.008,1.688,0],[.13,.122,.12]),ell([.006,1.604,0],[.1,.074,.108]),ell([-.05,1.612,0],[.08,.08,.092])],.035),op=ell([.15,1.6285,0],[.152,.0885,.108]),box=(p,z)=>{const q=[Math.abs(p[0]+.012)-.03,Math.abs(p[1]-1.632)-.036,Math.abs(p[2]-z)-.016];return Math.hypot(Math.max(q[0],0),Math.max(q[1],0),Math.max(q[2],0))+Math.min(Math.max(...q),0)-.008};
 const helm=p=>{const v=Math.abs(p[2]),top=p[1]>1.7;let d=hs0(p)+.01*(bump(v,.036,.005)*(top?1:0)+bump(p[1],1.7,.005)*(v>.05||p[0]<0?1:0)+(top?bump(p[0],-.055,.005)+bump(p[0],.035,.005):0));d=smin(d,box(p,.116*Math.sign(p[2]||1)),.008);const e=[Math.abs(p[0]+.012)-.013,Math.abs(p[1]-1.632)-.018];d=Math.max(d,-Math.max(e[0],e[1],.116-v));return smax(Math.max(d,1.52-p[1]),-op(p),.016)};
 const guard=(a,b,r1,r2)=>{const f=cap(A2(a,b,.1),A2(a,b,.9),r1,r2);return p=>{const D=a.map((v,i)=>b[i]-v),l=Math.hypot(...D),t=p.reduce((s,v,i)=>s+(v-a[i])*D[i],0)/l/l;return Math.max(f(p)+.006*(bump(t,.3,.018)+bump(t,.72,.018)),t-.95,.12-t)}};
 const shoe=k=>{const s=k==='R'?1:-1,Z=x=>s*(.37+x*.16),up=blend([ell([-.035,.075,Z(-.035)],[.05,.05,.042]),cap([-.01,.07,Z(0)],[.13,.052,Z(.13)],.044,.036),cap([-.012,.1,Z(0)],[-.012,.145,Z(0)],.047,.045),cap([.01,.125,Z(.01)],[.09,.078,Z(.09)],.034,.03)],.03),c2=(p)=>{const t=Math.max(-.045,Math.min(.142,p[0]));return Math.hypot(p[0]-t,p[2]-Z(t))-(.05-.004*Math.abs(t-.05)/.1)};const sole=p=>{const q=[c2(p)-.0,Math.abs(p[1]-.042-Math.max(0,p[0]-.11)*.2)-.016];return Math.hypot(Math.max(q[0]+.006,0),Math.max(q[1]+.006,0))+Math.min(Math.max(q[0]+.006,q[1]+.006),0)-.006};return p=>Math.min(Math.max(up(p),.045-p[1]),sole(p))};
 const R=['chest','uaR','faR','haR'],Lf=['chest','uaL','faL','haL'],G=[],add=(m,...a)=>G.push([m,part(...a)]);const all=p=>Math.min(armR(p),armL(p),tee(p),vest(p)),no=()=>9;
 add('skin',cut(armR),[-.1,.86,.1],[.12,1.52,.76],.0056,R,all,crease(armR));add('skin',cut(armL),[-.1,.86,-.76],[.12,1.52,-.1],.0056,Lf,all,crease(armL));
 add('tee',tee,[-.22,.88,-.44],[.22,1.54,.44],.0115,['pelvis','thR','thL','spine','chest','uaR','uaL'],all);
 add('vest',vest,[-.2,.98,-.24],[.22,1.54,.24],.0068,['spine','chest'],no);add('helm',helm,[-.17,1.49,-.16],[.18,1.84,.16],.0058,['head'],p=>Math.min(helm(p),head(p)));
 for(const k of 'RL'){const s=k==='R'?1:-1,z=(a,b)=>s>0?[a,b]:[-b,-a],bx=(x0,y0,a,b)=>[x0,y0,z(a,b)[0]],tx=(x1,y1,a,b)=>[x1,y1,z(a,b)[1]],g=guard(J['el'+k],J['wr'+k],.055,.044);add('guard',g,bx(-.1,1.0,.34,.62),tx(.1,1.28,.34,.62),.0072,['fm'+k],no);add('shoe',shoe(k),bx(-.13,.0,.28,.5),tx(.21,.21,.28,.5),.0066,['ft'+k],no)}
 // cage: bent wire on the head
 return G},
 // wide-legged: they hang from the hip, widen all the way down and break over the shoe, with an open hem
 long(){const L=[ell([0,.97,0],[.116,.1,.148]),ell([-.035,.92,.062],[.106,.1,.094]),ell([-.035,.92,-.062],[.106,.1,.094])],E=[];let hem=()=>-9;for(const k of 'RL'){const h=J['hp'+k],n=J['kn'+k],a=J['an'+k];L.push(cap(h,n,.118,.107),cap(n,A2(n,a,1.12),.107,.156));E.push([n,a])}
  const along=p=>{const [n,a]=E[p[2]>0?0:1],d=a.map((v,i)=>v-n[i]),l=Math.hypot(...d);return p.reduce((q,v,i)=>q+(v-n[i])*d[i],0)/l/l},rad=p=>{const [n,a]=E[p[2]>0?0:1],t=along(p);return Math.hypot(...p.map((v,i)=>v-n[i]-(a[i]-n[i])*t))};
  // the hem: cut square to the leg, a little lower at the heel, hollowed so the shoe goes up inside
  const cutH=p=>{const t=along(p),r=rad(p);return(t-.93-(p[0]<0?.05:.0)*Math.min(1,-p[0]*9)*(p[0]<0?1:0)+Math.max(0,1-(r/.124)**4)*.1)*SH};
  const flute=p=>{const t=along(p),k=Math.max(0,Math.min(1,(t-.12)/.7));if(!k)return 0;const s=p[2]>0?1:-1,y=p[1]-.525,z=p[2]-.235*s;return .0105*k*k*(3-2*k)*Math.cos(6*Math.atan2(y*.323+z*.946*s,p[0]))};
  const t0=blend(L,.05),tr=p=>smax(t0(p)+(p[1]<.55?flute(p):0),p[1]<.5?cutH(p):-9,.006);return[['pants',part(tr,[-.21,.02,-.6],[.21,1.12,.6],.0105,['pelvis','thR','shR','thL','shL'],tr)]]},
 short(){const L=[ell([0,.97,0],[.115,.1,.15]),ell([-.035,.92,.06],[.1,.1,.09]),ell([-.035,.92,-.06],[.1,.1,.09])],S=[];for(const k of 'RL'){const h=J['hp'+k],n=J['kn'+k],a=J['an'+k],s=k==='R'?1:-1;L.push(cap(h,n,.116,.134));const at=(q,a,u,x)=>[q[0]+x,q[1]-.943*a+.333*u,q[2]+(.333*a+.943*u)*s],m=blend([cap(h,n,.082,.052),
   // quadriceps: the two vastus heads bulge either side above the knee, rectus between them; hamstrings behind
   mus(at(n,-.27,.032,.026),at(n,-.012,.036,.022),.05,.62,.3),mus(at(n,-.2,-.032,.026),at(n,.004,-.035,.026),.05,.68,.3),cap(at(n,-.27,0,.036),at(n,-.05,0,.036),.046,.02),mus(at(n,-.27,.024,-.034),at(n,.03,.03,-.02),.036,.45,.3),mus(at(n,-.27,-.024,-.034),at(n,.03,-.028,-.02),.036,.45,.3),
   // kneecap and its tendon, the shin's edge, and the muscle beside it
   ell(at(n,-.004,0,.036),[.021,.028,.023]),cap(at(n,.02,0,.04),at(n,.062,-.003,.032),.0115,.012),cap(n,a,.046,.028),cap(at(n,.06,-.006,.026),at(a,-.02,-.005,.012),.0165,.013),mus(at(n,.025,.02,.018),at(n,.3,.01,.018),.03,.35,.3),
   // calf: inner head lower and fuller than the outer, soleus under them, then nothing but Achilles tendon
   mus(at(n,-.025,-.02,-.02),at(n,.25,-.017,-.034),.054,.46,.25),mus(at(n,-.025,.021,-.02),at(n,.22,.02,-.034),.049,.44,.25),mus(at(n,.06,0,-.012),at(n,.345,0,-.022),.041,.42,.32),cap(at(n,.23,0,-.03),at(a,-.01,0,-.037),.0145,.013),ell(at(a,-.03,.021,0),[.013,.015,.01]),ell(at(a,-.038,-.021,.004),[.013,.015,.01])],.0105);S.push(['skin',part(p=>Math.max(m(p),p[1]-n[1]-.15),s>0?[-.12,.12,.08]:[-.12,.12,-.48],s>0?[.13,.78,.48]:[.13,.78,-.08],.0062,['th'+k,'sh'+k],()=>9,crease(m))])}const t0=blend(L,.05),tr=p=>Math.max(t0(p),.585-p[1]);return[['pants',part(tr,[-.24,.56,-.46],[.24,1.12,.46],.012,['pelvis','thR','thL'],tr)],...S]},
 pad(){const n=J.knL,f=blend([ell([.004,n[1]+.01,n[2]],[.136,.15,.134])],.01);return[['pad',part(p=>Math.max(f(p)+.003*Math.sin(p[1]*160),Math.abs(p[1]-n[1]-.01)-.07),[-.17,.4,-.42],[.18,.66,-.06],.009,['thL','shL'],()=>9)]]},
 curl(){const S=[];for(let i=0;i<26;i++){const a=i*2.4,u=(i+.5)/26,y=1.575+u*.085,z=Math.sin(a)*.085*(1-u*.1),x=-.105-.03*Math.cos(i*1.7);S.push(ell([x,y,z],[.024,.022,.024]))}return hair(S,.005,.0044)},
 spike(){const S=[];for(let i=0;i<15;i++){const z=(i/14-.5)*.17,y=1.6+((i*7)%5)*.016;S.push(cap([-.075,y,z*.8],[-.155-((i*3)%4)*.012,y-.045+((i*5)%4)*.022,z*1.45],.024,.002))}return hair(S,.008)},
 tuft(){const S=[];for(let i=0;i<17;i++){const z=(i/16-.5)*.15,y=1.615+((i*7)%6)*.014;S.push(cap([-.085,y,z*.7],[-.185-((i*3)%5)*.014,y+.01+((i*5)%5-2)*.024,z*1.5],.028,.002))}return hair(S,.01)}};
const hair=(S,k,h=.006)=>{const f=blend(S,k);return[['hair',part(f,[-.27,1.5,-.17],[-.02,1.76,.17],h,['head'],()=>9)]]};
// ---- fighter object
let tn;const tones=()=>{if(!tn){tn=new THREE.DataTexture(new Uint8Array([10,10,10,10,24,168,255,255].flatMap(v=>[v,v,v,255])),8,1);tn.needsUpdate=true}return tn};
// ink line: the same mesh, pushed out along its normals and drawn inside out. It turns gold while a fighter is exposed.
const ink=(w,u,fc,cl)=>{const m=new THREE.MeshBasicMaterial({color:0x1c0f14,side:1,fog:false,toneMapped:false});u=u||{uOpen:{value:0},uGold:{value:new THREE.Color('#ffcf33')}};m.onBeforeCompile=s=>{s.uniforms.uOpen=u.uOpen;s.uniforms.uGold=u.uGold;s.uniforms.uInv=u.uInv||{value:0};s.vertexShader='uniform float uOpen;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*('+w.toFixed(4)+'+uOpen*.0085)'+(fc?'*(position.x>.078&&position.y>1.562&&position.y<1.69?(position.x>.099?-1.2:.12):1.)':'')+';');clothOn(s,u,cl);s.fragmentShader='uniform float uOpen,uInv;uniform vec3 uGold;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(mix(outgoingLight,uGold,uOpen),vec3(.96,.93,.88),uInv);\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'ink'+w+!!fc+(cl||0);return m};
// Light shared by everyone: flat light colour, flat shadow colour, thin bright rim.
const LG={lit:{value:new THREE.Color(1,1,1)},sh:{value:new THREE.Color(1,1,1)},k:{value:1},rim:{value:new THREE.Color(1,1,1)},rimD:{value:V(.6,.45,-1)},keyD:{value:V(-.5,.8,.6)}};
// shadow tint per material: warm for skin, lilac for white cloth, deep for the kit
const TN={skin:[.86,.6,.5],face:[.86,.6,.5],tee:[.68,.65,.8],pants:[.6,.47,.55],vest:[.56,.56,.68],helm:[.56,.56,.68],guard:[.56,.56,.68],shoe:[.62,.58,.7],pad:[.55,.55,.62],hair:[.56,.5,.56],stick:[.56,.56,.7]};
const LINE='float ln(float d,float w){float a=fwidth(d)+1e-5;return 1.-smoothstep(w-a*.5,w+a*.5,abs(d));}\nfloat ed(float d){float a=fwidth(d)+1e-5;return smoothstep(-a*.5,a*.5,d);}\n'+
 // p in metres along and around the limb, from A to B, bowed; w ink half-width, s how far the shadow reaches and to which side
 'vec2 ms(vec2 p,vec2 A,vec2 B,float bow,float w,float s){vec2 e=B-A;float L=length(e),t=dot(p-A,e)/(L*L),d=(e.x*(p.y-A.y)-e.y*(p.x-A.x))/L-bow*4.*t*(1.-t),k=t<=0.||t>=1.?0.:pow(4.*t*(1.-t),.6),a=max(fwidth(p.x),.0002);a=min(a,.003);float n=d*sign(s);return k<=0.?vec2(0.):vec2((1.-smoothstep(w*k-a*.5,w*k+a*.5,abs(d)))*min(1.,w*k/a*1.5),smoothstep(-a*.5,a*.5,n)*(1.-smoothstep(abs(s)*k-a*.5,abs(s)*k+a*.5,n)));}\n#define MS(p,A,B,bw,w,s) {vec2 m_=ms(p,A,B,bw,w,s);line=max(line,m_.x*.62);fold=max(fold,m_.y);}\n#define MF(p,A,B,bw,s) {vec2 m_=ms(p,A,B,bw,.0013,s);line=max(line,m_.x*.5);fold=max(fold,m_.y);}\n';
const PAINT={
 face:`{float an=atan(vR.z,vR.x+.01);vec4 f=texture2D(uFace,vec2(.5-an/3.14159,(vR.y-1.54)/.24));if(vR.y>1.542&&vR.x>-.01)diffuseColor.rgb=mix(diffuseColor.rgb,f.rgb,f.a);if(vR.x<=-.01&&vR.y>1.6)diffuseColor.rgb=uHair;if(vR.y<1.555)fold=max(fold,ed(1.55-vR.y+vR.x*.12));}`,
 tee:`{float az=abs(vR.z),a=((az-.185)-(vR.y-1.42))*.7071;
  // folds run out from the armpit across the sleeve, and up from the hem where the body turns
  if(az>.15&&vR.y>1.14){float sz=sign(vR.z),h=atan(vR.x,dot(vR-vec3(0.,1.42,.185*sz),vec3(0.,.7071,.7071*sz)));vec2 p=vec2(a,abs(h)*.06);float fr=step(0.,h);MF(p,vec2(.025,.16),vec2(.132,.085),.008,.013);MF(p,vec2(.068,.178),vec2(.15,.125),.006,.010);MF(p,vec2(-.005,.045),vec2(.075,.072),-.006,-.010*fr-.004);line=max(line,ln(a-.147,.0008)*step(uKit,.5));}
  else if(vR.y<1.12){vec2 p=vec2(vR.y,abs(atan(vR.z,vR.x))*.17);MF(p,vec2(.905,.10),vec2(1.03,.05),.006,.013);MF(p,vec2(.955,.30),vec2(1.03,.215),.005,.010);MF(p,vec2(.965,.44),vec2(1.03,.36),.004,.010);MF(p,vec2(.905,.165),vec2(.975,.20),.004,-.009);line=max(line,ln(vR.y-.934,.0008));}
  {float rr=length(vR.xz+vec2(.005,0.));line=max(line,ln(rr-.078,.0009)*ed(vR.y-1.4)*step(uKit,.5));}
  if(uKit>.5){float rr=length(vR.xz+vec2(.005,0.));vec3 bl=vec3(.03,.33,.95),ye=vec3(1.,.63,.02);diffuseColor.rgb=mix(diffuseColor.rgb,bl,ed(vR.y-1.415)*ed(.083-rr));
   diffuseColor.rgb=mix(diffuseColor.rgb,bl,ed(a-.122)*step(1.18,vR.y));diffuseColor.rgb=mix(diffuseColor.rgb,ye,ed(a-.139)*step(1.18,vR.y));line=max(line,ln(a-.122,.0012)*step(1.18,vR.y));
   vec2 q=vec2(vR.x,a-.078)/.046;float zz=q.x*1.05-q.y*.42+(q.y>0.?.2:-.2);diffuseColor.rgb=mix(diffuseColor.rgb,ye,ed(.42*(1.-abs(q.y))-abs(zz))*step(.0,vRN.y)*step(.12,az));
   float u=vR.z*sign(vR.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.55,1.),ed(1.06-vR.y-abs(u-.05)*1.5));diffuseColor.rgb=mix(diffuseColor.rgb,ye,ed(.012-abs(u+.045-(vR.y-.98)*.5))*step(vR.y,1.1));}}`,
 vest:`{float az=abs(vR.z);for(int i=0;i<3;i++)line=max(line,ln(vR.y-1.085-float(i)*.065,.0019));
  // dark binding round the armholes, neck and hem with a stitched line inside it
  {vec3 q=vec3(vR.x,vR.y,az),A=vec3(0.,1.45,.225),e=vec3(0.,-.15,.037);float t=clamp(dot(q-A,e)/dot(e,e),0.,1.),d=length(q-A-e*t)-.098;vec3 N0=vec3(.02,1.43,0.),N1=vec3(.03,.19,0.),M0=vec3(-.05,1.47,0.);
   d=min(d,min(length(vR-N0-N1*clamp(dot(vR-N0,N1)/dot(N1,N1),0.,1.))-.088,length(vec2(vR.x+.05,vR.z))-.085+9.*step(vR.y,1.4)));d=min(d,vR.y-1.0-max(0.,az-.07)*.42);
   float bd=ed(.017-d);diffuseColor.rgb*=mix(1.,.42,bd);line=max(line,ln(d-.017,.0014));line=max(line,ln(d-.026,.0008)*step(.0,sin((vR.y+vR.x*.7+vR.z)*420.))*.9);}
  // chest: a yoke, and a panel each side of the breastbone and the spine
  line=max(line,ln(vR.y-1.4-.03*smoothstep(.02,.12,az),.0015)*step(az,.14));if(vR.y>1.235&&vR.y<1.41)line=max(line,ln(az-.115-(vR.y-1.235)*.1,.0014));
  float sd=ed(.052-abs(vR.x))*ed(az-.12)*step(vR.y,1.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.02,.035),sd);line=max(line,ln(abs(vR.x)-.052,.0016)*step(.12,az)*step(vR.y,1.3));
  for(int i=0;i<2;i++){vec2 q=abs(vec2(vR.x,vR.y-1.12-float(i)*.085));float b=max(q.x-.03,q.y-.016),c=max(q.x-.019,q.y-.007);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.64,.72),ed(-b)*ed(c)*step(.12,az));}
  if(uKit>.5&&abs(vRN.x)>.25){vec2 t=vec2(.5-vR.z*sign(vR.x)/.25,(vR.y-1.238)/.14);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),texture2D(uChest,t).a);}}`,
 helm:`{float az=abs(vR.z);float up=step(1.7,vR.y);line=max(line,up*ln(az-.036,.0018));line=max(line,ln(vR.y-1.7,.0016)*max(step(.05,az),step(vR.x,0.)));line=max(line,up*max(ln(vR.x+.055,.0018),ln(vR.x-.035,.0018)));
  vec2 q=abs(vec2(vR.x+.012,vR.y-1.632));if(az>.1){line=max(line,ln(max(q.x-.033,q.y-.039),.0018));diffuseColor.rgb*=mix(1.,.35,ed(-max(q.x-.014,q.y-.019)));}diffuseColor.rgb*=mix(1.,.45,ed(1.548-vR.y));}`,
 guard:`{float w=(abs(vR.z)-.38)/.18;line=max(line,max(ln(w-.3,.012),ln(w-.72,.012)));hi=max(hi,ed(.0045-abs(vR.x-.022))*step(.36,w)*step(w,.66)*step(0.,vRN.y));}`,
 pad:`{for(int i=0;i<3;i++)line=max(line,ln(vR.y-.5-float(i)*.036,.0015));}`,
 pants:`{float zc=.095+(.92-vR.y)*.354,o=abs(vR.z)-zc,ph=atan(vR.x,o);
  {float sz=vR.z<0.?-1.:1.;vec3 q=vR-vec3(0.,.525,.235*sz);float c=dot(q,vec3(0.,-.946,.323*sz)),h=atan(dot(q,vec3(0.,.323,.946*sz)),vR.x),g=h<0.?h+6.2832:h;vec2 p=vec2(c+.012*sz,h*.13),b=vec2(c+.012*sz,g*.13);
   // thigh: pulled from the crotch across to the knee, and under the seat
   MF(p,vec2(-.35,-.16),vec2(-.10,-.035),.016,.020);MF(p,vec2(-.27,-.20),vec2(-.03,-.085),.014,.018);MF(p,vec2(-.37,.03),vec2(-.20,.085),-.010,.014);MF(b,vec2(-.31,.52),vec2(-.10,.43),-.014,-.020);MF(b,vec2(-.33,.41),vec2(-.17,.335),-.010,-.015);
   if(uKit>-.5){
    // knee: two pulls off the cap in front, stacked creases behind
    MF(p,vec2(-.055,-.055),vec2(.115,-.10),.010,-.014);MF(p,vec2(-.05,.06),vec2(.12,.095),-.010,.014);MF(b,vec2(-.045,.33),vec2(-.005,.47),.012,.013);MF(b,vec2(.012,.35),vec2(.045,.485),.012,.012);
    // shin: the flutes, opening toward the hem
    MF(p,vec2(.10,.004),vec2(.385,.0),.006,.024);MF(p,vec2(.17,.125),vec2(.385,.136),.004,-.019);MF(p,vec2(.13,-.125),vec2(.385,-.136),-.004,.021);MF(b,vec2(.15,.285),vec2(.385,.272),-.004,.020);MF(b,vec2(.09,.415),vec2(.385,.408),.005,-.022);MF(b,vec2(.16,.53),vec2(.385,.544),.004,-.019);}
   else{MF(p,vec2(-.17,.10),vec2(.0,.12),-.006,.014);MF(b,vec2(-.15,.30),vec2(.0,.29),.006,-.014);MF(p,vec2(-.14,-.13),vec2(.0,-.15),-.006,.015);}
   // side seam and slant pocket
   line=max(line,ln(vR.x+.004,.0008)*step(0.,o)*step(uKit,.5));{vec2 k=vec2(vR.x-.045,vR.y-.885);line=max(line,ln(k.x+k.y*.55,.0011)*step(abs(k.y),.06)*step(.0,o));}}
  if(uKit>.5){float s=step(0.,o)*step(vR.y,1.02);float x=vR.x;vec3 c=diffuseColor.rgb;c=mix(c,vec3(1.),ed(.029-abs(x))*s);c=mix(c,vec3(.03,.22,.75),ed(.0075-abs(x+.009))*s);c=mix(c,vec3(1.,.62,.02),ed(.0065-abs(x-.0195))*s);diffuseColor.rgb=c;line=max(line,ln(abs(x)-.029,.0011)*s);fold*=1.-.65*ed(.029-abs(x))*s;}
  else if(uKit>-.5&&vR.x>0.){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),ed(.0045-abs(abs(vR.z)-.014+(vR.y-.9)*.05))*step(.84,vR.y)*step(vR.y,.97));}
  if(uKit>-.5){float t=((.525-vR.y)*.395+(abs(vR.z)-.235)*.135)/.1743;line=max(line,max(ln(t-.835,.0035),ln(t-.86,.0035)*.8)*step(vR.y,.4));float dn=dot(vRN,vec3(0.,-.946,.323*sign(vR.z)));diffuseColor.rgb*=mix(1.,.2,step(.88,t)*smoothstep(.35,.6,dn));}else{line=max(line,max(ln(vR.y-.614,.0011),ln(vR.y-.622,.0008)));line=max(line,step(vR.y,.603));}}`,
 shoe:`{fold=max(fold,step(vRN.y,-.6));float z=abs(vR.z)-(.37+vR.x*.16),s=vR.y-.056-max(0.,vR.x-.11)*.2;diffuseColor.rgb=mix(uS2,diffuseColor.rgb,ed(s));line=max(line,ln(s,.0018));if(s>0.){float b=vR.x-.03+(vR.y-.09)*.9;diffuseColor.rgb=mix(diffuseColor.rgb,uS3,step(.016,abs(z))*max(ed(.007-abs(b)),ed(.006-abs(b+.028))));
   line=max(line,ln(length(vec2(vR.x-.155,vR.y-.03))-.055,.0014));float tg=ed(.024-abs(z))*step(.02,vR.x)*step(vR.x,.105)*step(.2,vRN.y);diffuseColor.rgb=mix(diffuseColor.rgb,uS2,tg*ed(sin(vR.x*300.)-.1));line=max(line,ln(abs(z)-.024,.0014)*step(.02,vR.x)*step(vR.x,.105)*step(.2,vRN.y));}}`,
 // muscle edges, laid out along the limb and around it: a tapered ink stroke with a hard shadow on one side
 skin:`{float sz=vR.z<0.?-1.:1.;if(vR.y>.8){vec3 q=vR-vec3(0.,1.42,.185*sz);float a=dot(q,vec3(0.,-.7071,.7071*sz)),h=atan(q.x,dot(q,vec3(0.,.7071,.7071*sz))),g=h<0.?h+6.2832:h;
   if(a<.36){MS(vec2(a,h*.04),vec2(.13,.018),vec2(.25,.002),.004,.0014,-.009);MS(vec2(a,g*.04),vec2(.13,.126),vec2(.25,.136),.003,.0014,.009);MS(vec2(a,h*.04),vec2(.262,.034),vec2(.266,.084),-.004,.0011,.004);
    MS(vec2(a,h*.04),vec2(.13,-.056),vec2(.205,-.05),-.003,.0011,.006);MS(vec2(a,h*.04),vec2(.258,-.076),vec2(.258,-.04),.010,.0011,.005);MS(vec2(a,h*.04),vec2(.248,.022),vec2(.33,.04),.004,.0012,.006);}}
  else{vec3 q=vR-vec3(0.,.525,.235*sz);float c=dot(q,vec3(0.,-.946,.323*sz)),h=atan(dot(q,vec3(0.,.323,.946*sz)),q.x),g=h<0.?h+6.2832:h;vec2 p=vec2(c,h*.045),b=vec2(c,g*.045);
   MS(p,vec2(-.022,.032),vec2(.034,.004),-.010,.0014,-.006);MS(p,vec2(-.022,-.032),vec2(.034,-.004),.010,.0014,.006);MS(p,vec2(-.11,-.02),vec2(-.012,-.052),.010,.0013,-.008);MS(p,vec2(-.12,.024),vec2(-.03,.046),-.006,.0013,.008);
   MS(p,vec2(.06,-.008),vec2(.24,-.012),.003,.0012,-.012);MS(p,vec2(.04,.058),vec2(.215,.07),.006,.0013,.011);MS(p,vec2(.03,-.052),vec2(.21,-.066),-.006,.0013,-.011);
   MS(b,vec2(.03,.141),vec2(.205,.141),.002,.0013,.007);MS(b,vec2(.15,.088),vec2(.212,.137),.010,.0013,.008);MS(b,vec2(.165,.196),vec2(.232,.146),.010,.0013,.008);}}`,
 hair:`{fold=max(fold,step(.35,sin(vR.y*150.+vR.x*90.+vR.z*60.)));}`};
const FR=`uniform vec3 uLit,uSh,uTint,uRim,uRimD,uKey,uSilC,uHair,uS2,uS3;uniform vec3 uSilD;uniform float uSil,uOpen,uK,uKit;uniform sampler2D uFace,uChest,uFold;\n`;
function cel(kind,col,u,skinned=true){const m=new THREE.MeshToonMaterial({color:col,vertexColors:skinned,gradientMap:tones(),toneMapped:false,fog:false,side:kind==='tee'||kind==='pants'?2:0}),sp={vest:.3,helm:.4,guard:.35,shoe:.2,hair:.14,stick:.5,skin:.22}[kind]||0;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uTint:{value:new THREE.Color(...(TN[kind]||TN.vest))}});s.vertexShader='varying vec3 vR;varying vec3 vRN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;vRN=normal;');clothOn(s,u,{pants:1,skin:2,tee:3,vest:4}[skinned&&kind]||0);
  s.fragmentShader='varying vec3 vR;varying vec3 vRN;\n'+FR+(LOW?LINE.slice(0,LINE.indexOf('vec2 ms('))+'#define MS(p,A,B,bw,w,s)\n#define MF(p,A,B,bw,s)\n':LINE)+s.fragmentShader.replace('#include <color_fragment>','float fold=0.,line=0.,hi=0.;'+(skinned?PAINT[kind]||'':'')).replace('#include <opaque_fragment>',`
  float lq=dot(reflectedLight.directDiffuse,vec3(1.))/max(dot(diffuseColor.rgb,vec3(1.)),.002)/uK;float lt=smoothstep(.3,.58,lq);${skinned?'lt*=smoothstep(.6,.74,vColor.r);':''}${kind==='face'?'if(vR.y>1.548)lt=smoothstep(-.42,-.2,dot(normal,normalize((viewMatrix*vec4(uKey,0.)).xyz)));':''}float fd=1.-fold*(1.-lt)*.2;lt*=1.-fold*.72;
  vec3 vv=normalize(vViewPosition);vec3 kd=normalize((viewMatrix*vec4(uKey,0.)).xyz);float nl=dot(normal,kd),up=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 c=diffuseColor.rgb*mix(uTint*uSh,uLit,lt);
  // form: light rolls off across every surface, creases darken, the floor bounces a little warmth back up
  c*=fd*(.76+.34*smoothstep(-.7,.95,nl));c*=.95+.09*up;${skinned?'c*=mix(.66,1.,smoothstep(.5,.98,vColor.r));':''}c+=diffuseColor.rgb*vec3(.16,.1,.08)*max(-up,0.);${kind==='face'||kind==='skin'?'c*=vec3(1.16,1.13,1.12);':''}float nh=dot(normal,normalize(vv+normalize((viewMatrix*vec4(uKey,0.)).xyz)));
  c+=${sp.toFixed(2)}*uLit*lt*(max(smoothstep(.97,.985,nh),hi)*.8+pow(max(nh,0.),22.)*.42);
  float rm=1.-saturate(dot(vv,normal));c+=uRim*.13*pow(rm,2.5)*(.4+.6*max(up,0.));c=mix(c,c*.55+uRim*.5,smoothstep(.64,.76,rm*smoothstep(-.1,.45,dot(normal,normalize((viewMatrix*vec4(uRimD,0.)).xyz)))));
  c=mix(c,c*.16+vec3(.012,.004,.012),clamp(line,0.,1.)*.85);outgoingLight=uSil>1.5?mix(uSilD,uSilC,smoothstep(.3,.36,max(c.r,max(c.g,c.b)))):mix(c,uSilC,uSil);
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'cel'+kind+skinned;return m}
// wire cage, built once: five hoops across, five down
let cg;function cage(){if(cg)return cg;const c=[.03,1.642],r=[.146,.114,.124],P=(y,a)=>{const q=Math.sqrt(Math.max(0,1-(y/r[1])**2));return V(c[0]+r[0]*q*Math.cos(a),c[1]+y,r[2]*q*Math.sin(a))},rim=t=>P(-.006+.093*Math.sin(t),1.32*Math.cos(t)),L=[];
 // three hoops across, at the brow, under the eyes and over the chin, so nothing crosses the eyes
 for(const [y,w] of [[.046,1.06],[-.036,1.22],[-.079,.8]])L.push(Array.from({length:15},(_,i)=>P(y,(i/14*2-1)*w)));for(const a of [-.86,0,.86])L.push(Array.from({length:11},(_,i)=>P((a?-.076:-.099)+i/10*(a?.139:.186),a)));
 L.push(Array.from({length:33},(_,i)=>rim(i/32*6.2832)));const g=L.map((l,i)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l),l.length*2,i===L.length-1?.0021:.001,5));return cg=[World.fuse(g.map(q=>[q])),g[g.length-1]]}
const cache={},need=n=>cache[n]||(cache[n]=n.startsWith('head:')?headPart(n.slice(5)):n.startsWith('fringe:')?fringe(n.slice(7)):PARTS[n]());
const kits=id=>{const c=Cast.L[id];return['base','head:'+id,'fringe:'+Cast.FC[id].fr,c.shorts?'short':'long',...(c.pad?['pad']:[]),...(c.nape?[c.nape]:[])]};
const ghostParts=()=>{if(!cache.ghost){COARSE=1.9;cache.ghost=[['all',World.fuse([...PARTS.base(),...headPart('jell'),...PARTS.long()].map(q=>[q[1]]))]];COARSE=BASE}return cache.ghost};
// both shoes, both arms and so on in one draw each
const whole=id=>cache['whole:'+id]||(cache['whole:'+id]=(()=>{const L=new Map();for(const n of kits(id)){const fr=n.startsWith('fringe');for(const [k,g] of need(n)){const q=k+fr;L.has(q)||L.set(q,[k,[],fr]);L.get(q)[1].push([g])}}return[...L.values()].map(([k,l,fr])=>[k,l.length>1?World.fuse(l):l[0][0],fr])})());
function rig(){const g=new THREE.Group(),bones=BN.map(n=>{const b=new THREE.Bone();b.position.copy(REST[n][0]);if(REST[n][1])b.quaternion.copy(REST[n][1]);return b});bones.forEach(b=>g.add(b));g.updateMatrixWorld(true);return{g,sk:new THREE.Skeleton(bones),bones:Object.fromEntries(BN.map((n,i)=>[n,bones[i]]))}}
function ghost(){const r=rig(),m=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.5,fog:false,toneMapped:false});for(const [,geo] of ghostParts()){const s=new THREE.SkinnedMesh(geo,m);s.bind(r.sk,new THREE.Matrix4());s.frustumCulled=false;r.g.add(s)}const st=new THREE.Group();r.g.add(st);return{...r,m,stick:st,k:Cast.L.jell}}
function make(id,side){const c=Cast.L[id],{g,sk,bones}=rig(),C=x=>new THREE.Color(x),gear=side?'#c8242c':'#2a41a6',navy='#2a3a86';
 const faces={ready:Cast.face(id,undefined,side),hit:Cast.face(id,'hit',side),focus:Cast.face(id,'focus',side),grit:Cast.face(id,'grit',side),shock:Cast.face(id,'shock',side),hurt:Cast.face(id,'hurt',side),tired:Cast.face(id,'tired',side),win:Cast.face(id,'win',side),blink:Cast.face(id,'blink',side)};
 const u={uSwR:{value:V(0,0,0)},uSwL:{value:V(0,0,0)},uWv:{value:0},uFx:{value:new THREE.Vector4()},uOpen:{value:0},uGold:{value:C('#ffcf33')},uSil:{value:0},uSilC:{value:C('#fff')},uSilD:{value:C('#0a1030')},uInv:{value:0},uLit:LG.lit,uSh:LG.sh,uK:LG.k,uRim:LG.rim,uRimD:LG.rimD,uKey:LG.keyD,uHair:{value:C(c.hair)},uS2:{value:C(c.shoe[1])},uS3:{value:C(c.shoe[2])},uKit:{value:c.kit==='team'?1:c.kit==='carl'?0:-1},uFace:{value:faces.ready},uChest:{value:Cast.chest()},uFold:{value:Cast.folds()}};
 const col={skin:c.skin,face:c.skin,tee:c.tee,pants:c.pants,vest:gear,helm:gear,guard:navy,shoe:c.shoe[0],pad:'#2b2930',hair:c.hair},M={},ol=ink(.0052,u),olF=ink(.0046,u,1),olH=ink(.0024,u),olP=ink(.0052,u,0,1),olS=ink(.0052,u,0,2),olT=ink(.0052,u,0,3),olV=ink(.0052,u,0,4);
 for(const [k,geo,fr] of whole(id)){const s=new THREE.SkinnedMesh(geo,M[k]||(M[k]=cel(k,col[k],u)));s.bind(sk,new THREE.Matrix4());s.castShadow=!LITE;s.receiveShadow=!LITE&&k!=='face';s.frustumCulled=false;g.add(s);const q=new THREE.SkinnedMesh(geo,k==='face'?olF:fr?olH:k==='pants'?olP:k==='skin'?olS:k==='tee'?olT:k==='vest'?olV:ol);q.bind(sk,new THREE.Matrix4());q.frustumCulled=false;g.add(q)}
 // on phones one rough body casts the shadow on the mat, and nobody looks up their own shadow for every pixel
 if(LITE&&!LOW){const s=new THREE.SkinnedMesh(ghostParts()[0][1],new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));s.bind(sk,new THREE.Matrix4());s.castShadow=true;s.frustumCulled=false;g.add(s)}
 const wire=new THREE.Group(),wm=new THREE.MeshBasicMaterial({color:'#f3f1f6',toneMapped:false,fog:false});wire.position.set(0,-1.54,0);{const [all,rim]=cage();wire.add(new THREE.Mesh(all,wm),new THREE.Mesh(rim,wi))}bones.head.add(wire);
 const st=stick(u);g.add(st);return{id,g,u,bones,stick:st,k:c,faces,wm,wire,mats:M,ol}}
const wi=ink(.0009);
function stick(u){const s=new THREE.Group(),B=new Map(),c=(r,h,y,mt)=>{B.has(mt)||B.set(mt,[]);B.get(mt).push([new THREE.CylinderGeometry(r,r,h,12).translate(0,y,0)])},n=cel('stick','#31419a',u,false),w=cel('stick','#f3ece0',u,false);c(.0185,.7,.26,n);for(const y of [.47,.525,.085])c(.0189,.024,y,w);c(.0195,.03,.6,n);c(.0195,.03,-.095,n);c(.0185,.76,.253,ink(.005,u));for(const [mt,l] of B){const m=new THREE.Mesh(l.length>1?World.fuse(l):l[0][0],mt);m.castShadow=mt===n;s.add(m)}return s}
// ---- pose
const Y=V(0,1,0),Q=(yaw,pitch)=>new THREE.Quaternion().setFromAxisAngle(Y,yaw).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-pitch));
function ik(a,t,l1,l2,pole){const d=t.clone().sub(a),D=Math.min(d.length(),(l1+l2)*.995);d.normalize();const b=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));return{m:a.clone().addScaledVector(d,x).addScaledVector(b,h),e:a.clone().addScaledVector(d,D),n:b.cross(d).normalize()}}
// p: {root,drop,lean,tw,nod,hr,hl,st,fr,fl} -> joint positions in local space
const C1=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a))),RAD=Math.PI/180,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)},ZZ=V(0,0,1);
// lean first, toward the rival, then bend to the side (+ is the stick side), then turn about the leaning spine
const XX=V(1,0,0),QT=(yaw,pitch,roll=0)=>{const q=new THREE.Quaternion().setFromAxisAngle(ZZ,-pitch*RAD);if(roll)q.multiply(new THREE.Quaternion().setFromAxisAngle(XX,roll*RAD));return q.multiply(new THREE.Quaternion().setFromAxisAngle(Y,yaw*RAD))};
const ry=a=>new THREE.Quaternion().setFromAxisAngle(Y,a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const RD0={};for(const k of 'RL'){const q=REST['fa'+k][1].clone().invert().multiply(REST['ha'+k][1]);RD0[k]={dir:V(0,1,0).applyQuaternion(REST['ua'+k][1]),rel:q.invert()}}
// the hand that holds the stick: the palm wraps the stick, and the knuckles follow the forearm as far as that allows
const gripQ=(()=>{const rx=V(1,0,0),r=V(0,-.7071,.7071),inv=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(rx,r,rx.clone().cross(r))).invert();return(sd,fd)=>{const y=fd.clone().addScaledVector(sd,-fd.dot(sd));if(y.lengthSq()<.0025)y.add(V(0,-.05,.02)).addScaledVector(sd,-y.dot(sd));y.normalize();return{y,dq:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(sd,y,sd.clone().cross(y))).multiply(inv)}}})();
const twistOf=(fa,ha,k)=>{const d=fa.clone().invert().multiply(ha).multiply(RD0[k].rel);return wrap(2*Math.atan2(d.y,d.w))};
// Elbow. The hand and shoulder fix everything but which way the elbow points. Try the ways round and take the one a body would:
// near its natural side, out of the ribs, with neither the shoulder nor the wrist wrung further than a joint can turn.
function elbow(a,t,s,k,qc,cc,rx,sd,mem,fix){const d=t.clone().sub(a),D=d.length();d.divideScalar(D||1);const x=(UA*UA-FA*FA+D*D)/(2*D),h=Math.sqrt(Math.max(0,UA*UA-x*x)),ic=qc.clone().invert(),l=d.clone().applyQuaternion(ic);l.z*=s;
 const up=ss(.05,.85,l.y),cr=ss(.15,.8,-l.z)*(1-up),n0=V(-.32,-.85,.5).lerp(V(.12,-.3,1),up).lerp(V(.15,-.75,.75),cr);n0.z*=s;n0.applyQuaternion(qc);
 const e1=n0.addScaledVector(d,-n0.dot(d)),m=e1.length();if(mem&&mem.b&&m<.4)e1.addScaledVector(mem.b.clone().addScaledVector(d,-mem.b.dot(d)),(.4-m)*2);e1.normalize();const e2=d.clone().cross(e1);
 const sw=new THREE.Quaternion().setFromUnitVectors(RD0[k].dir.clone().applyQuaternion(qc),d);
 const at=f=>{const b=e1.clone().multiplyScalar(Math.cos(f)).addScaledVector(e2,Math.sin(f)),M=a.clone().addScaledVector(d,x).addScaledVector(b,h),n=b.clone().cross(d).normalize(),ud=M.clone().sub(a).normalize(),fd=t.clone().sub(M).normalize(),ua=basis(ud,n),fa=basis(fd,n),v0=RD0[k].dir.clone().applyQuaternion(qc),ut=new THREE.Quaternion().setFromUnitVectors(v0,ud).multiply(qc).multiply(REST['ua'+k][1]),r=ut.clone().invert().multiply(ua),psi=wrap(2*Math.atan2(r.y,r.w));let ha,y,dq,th;
  if(k==='R'){const g=gripQ(sd,fd);y=g.y;dq=g.dq;ha=dq.clone().multiply(REST.haR[1]);th=twistOf(fa,ha,k)}else{ha=basis(fd.clone().addScaledVector(Y,.3).normalize(),n);th=0}
  return{m:M,e:t,n,b,ua,fa,ut,ha,psi,th,y,dq,fd}};
 let f;if(fix&&mem&&mem.f!==undefined)f=mem.f;else{const C=[],N=17,W=2.3;for(let i=0;i<N;i++){const g=(i/(N-1)*2-1)*W,o=at(g),q=o.m.clone().sub(cc).applyQuaternion(ic),in1=q.y>-.4&&q.y<.16?Math.max(0,1.25-Math.hypot(q.x/rx[0],q.z/rx[1])):0,ov=v=>Math.max(0,Math.abs(v)-1.25);C.push([g,(g/1.3)**2+.5*(o.psi/1.5)**2+9*ov(o.psi)**2+.6*(o.th/1.3)**2+9*ov(o.th)**2+7*in1*in1+(mem&&mem.f!==undefined?.8*(g-mem.f)**2:0)])}
  let i=0;C.forEach((c,q)=>{if(c[1]<C[i][1])i=q});f=C[i][0];if(i>0&&i<N-1){const [p,q,r]=[C[i-1][1],C[i][1],C[i+1][1]],dn=p-2*q+r;if(dn>1e-6)f+=cl(.5*(p-r)/dn,-.5,.5)*(C[1][0]-C[0][0])}
  if(mem){if(mem.f!==undefined){const g=.26*(mem.fr??1)+.02;f=mem.f+cl(f-mem.f,-g,g)}mem.f=f}}
 const o=at(f);if(mem&&!fix)mem.b=o.b.clone();return o}
// p: {root,drop,lean,tw,nod,hr,hl,st,fr,fl} -> joint positions in local space. mem remembers the elbows from one frame to the next.
const LK=1.085,LEG=.07;
function solve(p,k=Cast.L.jell,cam=0,mem=null,fix=false){const B=k.b,W=B.chest[2]*1.02,HW=B.pelvis[2],r=RAD,o={},tw=cl(p.tw,-52,80),lean=cl(p.lean,-34,64),hip=V(p.root*.72+p.sway,.95+LEG-p.drop,0),rl=cl(p.rl||0,-26,26),hw=cl(p.hw||0,-38,38),qp=QT(tw*.5+hw,lean*.35,-rl*.35),qs=QT(tw*.75+hw*.45,lean*.72,rl*.45),qc=QT(tw,lean,rl),T=(b,x,y,z,q)=>b.clone().add(V(x,y,z).applyQuaternion(q));
 // the head can only turn and tip so far from the chest it sits on
 const qh=QT(cl(tw*.2-cam*(cam>0?46:32),tw-61,tw+61),cl(lean*.25+p.nod,lean-46,lean+32),cl(rl*.25+(p.tl||0),-32,32)),qn=qc.clone().slerp(qh,.5);
 const w=T(hip,0,.13,0,qp),c=T(w,0,.22,0,qs),nk=T(c,0,.13,0,qc),h=T(nk,0,.11,0,qn);Object.assign(o,{hip,w,c,h,nk,qp,qs,qc,qh,qn,head:T(h,.03,.12,0,qh)});o.sd=V(...p.st).normalize();
 const MX=UA+FA,ic=qc.clone().invert(),rx=[.165*B.chest[0],.19*W],hc=T(h,.0,.1,0,qh);
 for(const [k,s] of [['R',1],['L',-1]]){const sh=T(c,0,.12,.185*s*W,qc),t=V(...(k==='R'?p.hr:p.hl)).add(V(p.root*.8+p.sway,LEG-p.drop*.8,0));if(s<0&&p.cf>0)t.lerp(T(c,p.cg[0]*(.35+.65*B.chest[0]),p.cg[1],p.cg[2],qc),p.cf);
  // hands go round the body and the helmet, never through them
  {const q=t.clone().sub(c).applyQuaternion(ic),e=Math.hypot(q.x/rx[0],q.z/rx[1]);if(q.y>-.42&&q.y<.14&&e<1.12){const f=1.12/Math.max(e,.05);q.x*=f;q.z*=f;t.copy(q.applyQuaternion(qc).add(c))}const g=t.clone().sub(hc),l=g.length();if(l<.215)t.copy(hc).addScaledVector(g.lengthSq()>1e-5?g.normalize():V(0,0,s),.215)}
  // the shoulder itself slides forward with a long reach and rises with a high one
  {const d=t.clone().sub(sh),l=d.length();d.normalize();sh.addScaledVector(d,.025+.05*ss(.4,.62,l));sh.addScaledVector(V(0,1,0).applyQuaternion(qc),.03*Math.max(0,d.y))}
  // the elbow never folds shut or locks dead straight
  const d=t.clone().sub(sh);let l=d.length();d.normalize();const k0=.93*MX,k1=.996*MX;if(l>k0)l=k1-(k1-k0)*Math.exp(-(l-k0)/(k1-k0));l=Math.max(.2,l);
  // an arm swings only so fast: a hand that has to get from behind the hip to the front goes round, over a few frames
  const me=mem?(mem[k]||(mem[k]={})):null;if(me){if(me.d&&!fix){const mv=(k==='R'?.62:.46)*(mem.fr??1),an=me.d.angleTo(d);if(an>mv){let x=me.d.clone().cross(d);if(x.lengthSq()<1e-4)x=V(0,0,-s);x.normalize();if(an>2.2){const out=V(0,.2,s).applyQuaternion(qc),z=me.d.clone().cross(out);if(z.lengthSq()>.01)x.lerp(z.normalize(),C1(an,2.2,2.9)).normalize()}d.copy(me.d).applyAxisAngle(x,mv);const q=me.l+(l-me.l)*Math.min(1,mv/an);l=Math.max(.24,q)}}if(!fix){me.d=d.clone();me.l=l}}
  const e=sh.clone().addScaledVector(d,l);
  o['a'+k]={s:sh,...elbow(sh,e,s,k,qc,c,rx,o.sd,me,fix)};if(me)me.fr=mem.fr;if(k==='R'){const a=o.aR;
   // past what a wrist can turn, the stick turns with the hand
   const ex=Math.max(0,Math.abs(a.th)-1.3);if(ex>0){const sg=-Math.sign(a.th)*ex,ro=new THREE.Quaternion().setFromAxisAngle(a.fd,sg);a.y.applyQuaternion(ro);a.dq.premultiply(ro);a.ha.premultiply(ro);o.sd.applyQuaternion(ro);a.th+=sg}o.grip=a.e.clone().addScaledVector(a.y,.078).add(V(0,-.032*.7071,-.032*.7071).applyQuaternion(a.dq));o.tip=o.grip.clone().addScaledVector(o.sd,.64)}
  // legs: the knee points where the toes point, the heel rises before the ankle folds too far, and it rises about the toes
  const f=k==='R'?p.fr:p.fl,hp=T(hip,0,-.03,.095*s*HW,qp);let pt=k==='R'?p.pr:p.pl;const yw=(k==='R'?-6+10*ss(25,60,pt):43-32*ss(18,60,pt)),fx=V(Math.cos(yw*r),0,-Math.sin(yw*r)),f0=k==='R'?V(.9945,0,.1045):V(.7314,0,-.682),an=V(),kp=V(Math.cos(yw*.8*r),.05,-Math.sin(yw*.8*r));let g;
  for(let n=0;n<3;n++){const a=pt*r,b=.17*Math.cos(a)-.1*Math.sin(a);an.set(f[0]+(pt>0?.17*f0.x-fx.x*b:0),.105+(f[1]||0)+Math.max(0,.17*Math.sin(a)-.1*(1-Math.cos(a))),f[2]+(pt>0?.17*f0.z-fx.z*b:0));{const v=an.clone().sub(hp),q=v.length();if(q<.32)an.copy(hp).addScaledVector(v.normalize(),.32)}g=ik(hp,an,TH*LK,SH*LK,kp);const sx=(g.m.x-g.e.x)*fx.x+(g.m.z-g.e.z)*fx.z,tl=Math.atan2(sx,g.m.y-g.e.y)/r,df=tl-pt;if(df>34)pt+=df-34;else if(df<-52)pt+=df+52;else break}
  o['l'+k]={s:hp,t:an,...g};o['p'+k]=pt*r;o['y'+k]=yw*r}
 return o}
function apply(F,o,armed){const B=F.bones,set=(b,p,q)=>{B[b].position.copy(p);B[b].quaternion.copy(q)};set('pelvis',o.hip,o.qp);set('spine',o.w,o.qs);set('chest',o.c,o.qc);set('neck',o.nk,o.qn);set('head',o.h,o.qh);
 for(const k of 'RL'){const a=o['a'+k],l=o['l'+k];set('ut'+k,a.s,a.ut);set('um'+k,a.s,a.ut.clone().multiply(ry(a.psi*.5)));set('ua'+k,a.s,a.ua);set('fa'+k,a.m,a.fa);set('fm'+k,a.m,a.fa.clone().multiply(ry(a.th*.5)));set('ha'+k,a.e,a.ha);
  set('th'+k,l.s,basis(l.m.clone().sub(l.s),l.n));set('sh'+k,l.m,basis(l.e.clone().sub(l.m),l.n));set('ft'+k,l.e,Q(o['y'+k],o['p'+k]))}
 const Z=F.k.b;for(const b of ['chest','spine','pelvis'])B[b].scale.set(...Z[b]);B.neck.scale.set(1,1,1);B.head.scale.setScalar(Z.head*1.14);for(const s of 'RL'){for(const b of ['ut','um','ua'])B[b+s].scale.set(...Z.ua);for(const b of ['fa','fm'])B[b+s].scale.set(Z.fa[0]*1.03,1,Z.fa[2]*1.03);const h=1.02+(Z.fa[0]-1)*.5;B['ha'+s].scale.set(h,h,h);B['th'+s].scale.set(Z.th[0],LK,Z.th[2]);B['sh'+s].scale.set(Z.sh[0],LK,Z.sh[2]);const q=1.04+(Z.sh[0]-1)*.35;B['ft'+s].scale.set(q,1.03,q)}
 F.stick.visible=armed;F.stick.position.copy(o.grip);F.stick.quaternion.setFromUnitVectors(Y,o.sd)}
return{reach:(TH+SH)*LK*.985,make,ghost,solve,apply,stick,V,ink,tones,cel,LG,need,kits,detail,lite:()=>LITE}})();
