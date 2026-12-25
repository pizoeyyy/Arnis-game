// Every pose and its timing. Attacks follow one recipe: sink back, hold, explode in three frames, stop dead on contact, then settle.
const Moves=(()=>{
const ID={root:0,drop:.2,lean:10,tw:38,nod:2,sway:0,hr:[.44,1.06,.1],hl:[-.26,1.0,-.34],st:[.55,.82,-.1],fr:[.38,0,.1],fl:[-.42,0,-.15],pr:0,pl:8,cf:1,cg:[.2,.03,-.03]},
 // The free hand never hangs. cf 1: it's folded in front of the chest and moves with it, at cg. cf 0: it goes to hl.
 P=o=>({...ID,...o,cf:o.cf??(o.hl?0:1)});
const T={
 // abot: hand behind the ear, long step, hips through
 a0:P({root:-.1,drop:.22,lean:-4,tw:-10,hr:[-.1,1.48,.36],st:[-.82,.42,.38],hl:[.44,1.3,-.16],fr:[.34,.11,.1],pr:-16,pl:6}),
 a1:P({root:.08,drop:.18,lean:12,tw:12,hr:[-.02,1.6,.3],st:[-.62,.74,.3],hl:[.4,1.25,-.2],fr:[.56,.1,.1],pr:-22,fl:[-.42,0,-.14],pl:34}),
 a2:P({root:.18,drop:.28,lean:22,tw:62,nod:-12,hr:[.74,1.4,-.02],st:[.985,.1,-.12],hl:[-.46,1.36,-.46],fr:[.58,0,.1],fl:[-.52,0,-.16],pl:52}),
 a3:P({root:.18,drop:.27,lean:20,tw:76,nod:-8,hr:[.44,1.06,-.32],st:[.36,-.34,-.87],hl:[-.5,1.44,-.44],fr:[.58,0,.1],fl:[-.5,0,-.16],pl:46}),
 // the whip: hips and chest have turned, the elbow is already coming through, and the stick is still behind
 aL:P({root:.14,drop:.25,lean:17,tw:40,nod:-10,hr:[.36,1.6,.24],st:[-.5,.84,.24],hl:[.06,1.32,-.44],fr:[.6,.02,.1],pr:-8,fl:[-.46,0,-.15],pl:46}),
 kL:P({root:.08,drop:.21,lean:12,tw:42,nod:-6,hr:[.48,1.34,.16],st:[-.1,.98,.12],hl:[.1,1.28,-.42],fr:[.46,.01,.1],fl:[-.44,0,-.15],pl:34}),
 dL:P({root:.1,drop:.4,lean:34,tw:34,nod:-20,hr:[.4,1.06,.3],st:[-.5,.66,.52],hl:[.06,1.3,-.46],fr:[.56,.01,.11],fl:[-.46,0,-.18],pl:50}),
 // the first half of a longjump: the hand goes before the foot does. A feint is exactly this much of it, and then it's gone again.
 jd:P({root:.22,drop:.31,lean:31,tw:32,nod:-14,hr:[.72,1.22,.1],st:[.86,.48,.0],hl:[-.34,1.34,-.48],fr:[.66,.04,.1],pr:-14,fl:[-.48,0,-.14],pl:54}),
 // nothing there: the swing drags the body round and off balance
 am:P({root:.32,drop:.3,lean:38,tw:92,nod:-20,hr:[.3,.86,-.46],st:[-.42,-.5,-.76],hl:[-.4,1.52,-.4],fr:[.62,0,.1],fl:[-.36,.1,-.08],pl:66}),
 an:P({root:.24,drop:.36,lean:42,tw:66,nod:-24,hr:[.44,.74,-.26],st:[.42,-.86,-.3],hl:[-.06,1.42,-.6],fr:[.62,0,.1],fl:[-.3,0,-.24],pl:38}),
 k0:P({root:-.06,drop:.17,lean:2,tw:20,hr:[.16,1.34,.22],st:[-.25,.95,.18],hl:[.34,1.24,-.18],fr:[.32,.06,.1],pr:-10}),
 k1:P({root:.14,drop:.24,lean:20,tw:58,nod:-8,hr:[.74,1.2,.02],st:[.98,-.14,-.1],hl:[-.4,1.3,-.46],fr:[.5,0,.1],fl:[-.46,0,-.15],pl:44}),
 km:P({root:.26,drop:.28,lean:35,tw:78,nod:-20,hr:[.7,.92,-.24],st:[.6,-.74,-.3],hl:[-.3,1.46,-.44],fr:[.54,0,.1],fl:[-.4,.08,-.1],pl:60}),
 kn:P({root:.18,drop:.32,lean:36,tw:56,nod:-20,hr:[.56,.84,-.1],st:[.5,-.84,-.1],cg:[.22,.06,-.04],fr:[.54,0,.1],fl:[-.34,0,-.2],pl:34}),
 d0:P({root:-.04,drop:.28,lean:12,tw:-6,nod:-4,hr:[-.02,1.32,.42],st:[-.74,.55,.4],hl:[.4,1.12,-.16],fr:[.36,.06,.1],pr:-10,pl:24}),
 d1:P({root:.18,drop:.46,lean:48,tw:62,nod:-30,hr:[.68,.7,.02],st:[.85,-.52,-.1],hl:[-.3,1.52,-.46],fr:[.58,0,.12],fl:[-.46,0,-.2],pl:60}),
 dm:P({root:.24,drop:.46,lean:58,tw:96,nod:-38,hr:[.26,.56,-.5],st:[-.5,-.22,-.84],hl:[-.4,1.36,-.3],fr:[.6,0,.12],fl:[-.36,.05,-.16],pl:64}),
 dn:P({root:.16,drop:.48,lean:50,tw:70,nod:-34,hr:[.42,.62,-.3],st:[.5,-.8,-.3],cg:[.22,.02,-.04],fr:[.6,0,.12],fl:[-.34,0,-.24],pl:46}),
 // skip: never leaves the floor. Sit down, back foot slides up to the front heel, front foot shoots out. The head stays level.
 s0:P({root:-.07,drop:.31,lean:22,tw:28,nod:-10,hr:[.06,1.3,.34],st:[-.66,.66,.34],cg:[.2,.04,-.03],fr:[.3,0,.1],fl:[-.4,0,-.14],pl:44}),
 s1:P({root:.1,drop:.29,lean:27,tw:16,nod:-13,hr:[-.02,1.36,.38],st:[-.86,.4,.34],cg:[.2,.05,-.04],fr:[.3,.01,.1],pr:-4,fl:[.06,.015,-.1],pl:40}),
 s2:P({root:.12,drop:.35,lean:24,tw:10,nod:-10,hr:[.0,1.42,.38],st:[-.78,.52,.36],hl:[-.12,1.26,-.42],fr:[.66,.015,.1],pr:-14,fl:[-.4,0,-.14],pl:46}),
 l0:P({root:.05,drop:.27,lean:22,tw:10,nod:-8,hr:[.04,1.44,.34],st:[-.56,.74,.36],hl:[.28,1.28,-.28],fr:[.52,.03,.1],pr:-8,fl:[-.42,0,-.14],pl:40}),
 l1:P({root:.02,drop:.24,lean:16,tw:6,nod:-4,hr:[.3,1.12,.2],st:[.3,.92,.08],cg:[.21,.06,-.04],fr:[.44,0,.1],fl:[-.4,0,-.14],pl:32}),
 // longjump, from the reference clip and Khelsy's sheet: stick hand low behind the hip, stick-side heel up and knee in beside the front leg,
 // then the arm punches out level and stays out while the other leg crosses past and leads; a short lift and chop at the very end.
 // It travels forward, not up: the hips and head stay at stance height and the feet skim the mat.
 j0:P({root:.18,drop:.35,lean:31,tw:-4,nod:-12,hr:[-.28,.82,.36],st:[-.4,-.9,.12],hl:[.36,1.2,-.26],fr:[.24,0,.1],pr:20,fl:[-.4,.07,-.13],pl:62}),
 jx:P({root:.2,drop:.28,lean:27,tw:14,nod:-14,hr:[.22,1.02,.32],st:[.5,-.3,.2],hl:[-.14,1.2,-.44],fr:[-.16,.03,.14],pr:60,fl:[.24,.09,-.02],pl:8}),
 j2:P({root:.2,drop:.27,lean:34,tw:52,nod:-14,hr:[.82,1.28,.0],st:[.98,.18,-.06],hl:[-.56,1.4,-.46],fr:[-.8,.12,.16],pr:70,fl:[.7,.07,-.06],pl:-20}),
 jc:P({root:.2,drop:.27,lean:32,tw:44,nod:-12,hr:[.58,1.58,.08],st:[.25,.96,.05],hl:[-.56,1.46,-.46],fr:[-.82,.16,.16],pr:72,fl:[.74,.05,-.06],pl:-18}),
 j3:P({root:.24,drop:.29,lean:44,tw:56,nod:-16,hr:[.9,1.3,-.02],st:[.985,.12,-.08],hl:[-.6,1.52,-.44],fr:[-.8,.17,.16],pr:74,fl:[.74,.02,-.06],pl:-12}),
 j4:P({root:.22,drop:.4,lean:34,tw:62,nod:-14,hr:[.62,1.06,-.2],st:[.72,-.35,-.58],hl:[-.48,1.4,-.46],fr:[-.52,0,.17],pr:54,fl:[.62,0,-.08],pl:0}),
 j5:P({root:.1,drop:.24,lean:18,tw:46,nod:-6,hr:[.46,1.0,.02],st:[.7,.3,-.3],cg:[.21,.05,-.04],fr:[.14,.11,.17],pr:14,fl:[.16,0,-.13],pl:8}),
 jb:P({root:.02,drop:.24,lean:4,tw:44,nod:-4,hr:[.62,1.62,.1],st:[.62,.77,.1],hl:[-.52,1.1,-.4],fr:[-.62,0,.16],pr:40,fl:[.56,0,-.08],pl:-4}),
 // bagsak: a small lift of the hand, then one drop of the wrist onto theirs. The body barely moves.
 b0:P({root:-.05,drop:.17,lean:4,tw:24,nod:0,hr:[.36,1.42,.12],st:[.12,.99,.04],cg:[.2,.08,-.02],fr:[.38,0,.1],fl:[-.4,0,-.15],pl:12}),
 b1:P({root:.05,drop:.24,lean:16,tw:40,nod:-6,hr:[.6,1.16,.03],st:[.97,-.22,-.06],cg:[.2,.12,-.02],fr:[.42,0,.1],fl:[-.42,0,-.15],pl:28}),
 // block, from the clip: hand above and in front of the helmet, stick hanging tip-down across the face
 g0:P({drop:.2,lean:2,tw:16,nod:2,hr:[.38,1.86,.1],st:[-.16,-.98,-.12],cg:[.2,.17,-.04],fr:[.4,0,.1],fl:[-.44,0,-.16],pl:4}),
 g1:P({root:-.13,drop:.28,lean:-7,tw:20,nod:6,hr:[.28,1.8,.14],st:[-.08,-.99,-.12],cg:[.19,.28,-.03],fr:[.38,.04,.1],pr:-12,fl:[-.54,0,-.18],pl:0}),
 q0:P({root:-.14,drop:.13,lean:-18,tw:-4,nod:-12,hr:[-.08,1.62,.48],st:[-.78,.58,.24],hl:[.42,1.4,-.32],fr:[.4,.16,.1],pr:-24,fl:[-.42,0,-.16],pl:4}),
 q1:P({root:-.06,drop:.26,lean:-4,tw:10,hr:[.08,1.3,.44],st:[-.36,.84,.4],cg:[.21,.1,-.04],fr:[.34,0,.1],fl:[-.46,0,-.16],pl:14}),
 r0:P({root:-.14,drop:.16,lean:-8,tw:34,nod:6,hr:[.24,.92,.2],st:[.32,-.94,.1],hl:[.26,1.42,-.24],fr:[.3,.03,.1],pr:42,fl:[-.42,.03,-.14],pl:6}),
 r1:P({root:-.1,drop:.27,lean:0,tw:34,hr:[.34,1.0,.16],st:[.5,.3,.05],fr:[.36,0,.1],fl:[-.46,0,-.15],pl:10,cg:[.21,.1,-.04]}),
 // struck on the head: snapped back off the front foot, arms thrown
 h0:P({root:-.26,drop:.12,lean:-38,tw:-22,nod:-52,hr:[-.22,1.3,.56],st:[-.62,.3,.72],hl:[.34,1.66,-.46],fr:[.44,.2,.12],pr:-32,fl:[-.44,0,-.2],pl:-4}),
 // struck on the hand: the stick is knocked down and behind, the body folds after it, then they shake it out
 x0:P({root:-.1,drop:.22,lean:24,tw:52,nod:16,hr:[.02,.66,.46],st:[-.5,-.72,.48],hl:[.3,1.34,-.3],fr:[.38,0,.1],fl:[-.44,0,-.16],pl:20}),
 x1:P({root:-.14,drop:.15,lean:26,tw:4,nod:26,hr:[.3,1.12,.02],st:[.2,-.96,.2],hl:[.27,1.06,-.08],fr:[.3,0,.1],fl:[-.4,0,-.16],pl:12}),
 // struck on the foot: it comes straight off the mat
 y0:P({root:-.16,drop:.06,lean:26,tw:14,nod:20,hr:[.06,1.6,.52],st:[-.2,.94,.3],hl:[.04,1.52,-.56],fr:[.26,.4,.08],pr:34,fl:[-.12,0,-.1],pl:4}),
 y1:P({root:-.1,drop:.12,lean:22,tw:18,nod:22,hr:[.2,1.24,.42],st:[.2,.9,.38],hl:[.14,.96,-.3],fr:[.26,.1,.09],pr:24,fl:[-.2,0,-.12],pl:4}),
 // the last point: down on one knee, propped on the stick
 kd:P({root:-.02,drop:.47,lean:30,tw:12,nod:22,hr:[.44,.68,.2],st:[.12,-.98,.1],hl:[.3,.7,-.16],fr:[.4,0,.12],fl:[-.36,.02,-.14],pl:62}),
 h1:P({root:-.16,drop:.28,lean:-14,tw:4,nod:-8,hr:[.04,1.0,.42],st:[.1,-.4,.9],hl:[.3,1.2,-.4],fr:[.34,0,.1],fl:[-.54,0,-.2],pl:18}),
 h2:P({root:-.04,drop:.22,lean:20,tw:16,nod:16,hr:[.24,.94,.2],st:[.55,-.6,.3],hl:[.26,.96,-.16],pl:14}),
 w0:P({drop:.05,lean:-4,tw:22,nod:-6,hr:[.18,1.88,.2],st:[-.12,1,.05],hl:[.16,1.04,-.32],pl:6})};
// How each of them takes a point
const WN={khelsy:P({drop:.05,lean:-5,tw:-26,nod:-6,hr:[.08,1.46,.3],st:[-.86,.5,.05],hl:[-.02,1.02,-.3],fr:[.24,0,.12],fl:[-.24,0,-.16],pl:0}),
 jell:P({drop:.12,lean:-8,tw:-30,nod:-10,hr:[.26,1.2,.24],st:[.3,.94,.1],hl:[.18,1.62,-.24],fr:[.28,0,.12],fl:[-.3,0,-.16],pl:6}),
 cate:P({drop:.03,lean:-2,tw:-44,nod:4,hr:[-.04,.9,.36],st:[-.1,-.98,.14],hl:[-.06,.94,-.3],fr:[.12,0,.1],fl:[-.14,0,-.12],pl:0}),
 jello:P({drop:.06,lean:-14,tw:-24,nod:-18,hr:[.1,1.56,.6],st:[.1,.98,.2],hl:[.1,1.5,-.6],fr:[.26,0,.14],fl:[-.24,0,-.2],pl:0}),
 ceejay:P({drop:.05,lean:4,tw:-28,nod:10,hr:[.16,.98,.3],st:[.5,-.8,.2],hl:[-.02,1.74,-.18],fr:[.16,0,.1],fl:[-.16,0,-.13],pl:0}),
 carl:P({drop:.04,lean:0,tw:-34,nod:2,hr:[.22,1.02,.2],st:[.34,-.93,-.1],hl:[.02,.98,-.3],fr:[.2,0,.12],fl:[-.22,0,-.16],pl:0}),
 vj:P({drop:.07,lean:-6,tw:-22,nod:-8,hr:[-.02,1.6,.38],st:[-.1,.05,-.99],hl:[.3,1.2,-.36],fr:[.26,0,.16],fl:[-.26,0,-.2],pl:0})};
// How they wait: speed, sway, bounce, and how much the stick circles. Carl barely moves; Khelsy can't stand still.
const ID0={rate:3.1,sway:1,hop:1,circ:1},WAY={khelsy:{rate:4.1,sway:1.25,hop:1.7,circ:1.2},jell:{rate:4.6,sway:.8,hop:1.5,circ:.8},cate:{rate:2.6,sway:.7,hop:.5,circ:1.5},jello:{rate:3.3,sway:1.8,hop:1.1,circ:2.3},ceejay:{rate:2.2,sway:2,hop:.7,circ:.6},carl:{rate:1.5,sway:.45,hop:.2,circ:.35},vj:{rate:2.7,sway:1.6,hop:1.2,circ:1.7}};
const E={l:u=>u,s:u=>u*u*(3-2*u),o:u=>1-(1-u)**3,i:u=>u*u*u,h:u=>u<1?0:1,b:u=>1+2.2*(u-1)**3+1.2*(u-1)**2};
const mx=(a,b,t)=>{const o={};for(const k in ID)o[k]=Array.isArray(ID[k])?a[k].map((v,i)=>v+(b[k][i]-v)*t):a[k]+(b[k]-a[k])*t;return o};
// keys: [frame, pose, how to get there]
// always a fresh copy: callers add breathing and tiredness on top, and must never write into the pose itself
const kf=(L,t)=>{if(t<=L[0][0])return mx(L[0][1],L[0][1],0);for(let i=1;i<L.length;i++)if(t<=L[i][0]){const u=(t-L[i-1][0])/(L[i][0]-L[i-1][0]);return mx(L[i-1][1],L[i][1],E[L[i][2]||'s'](u))}const z=L[L.length-1][1];return mx(z,z,0)};
function swing(f,t,w,step,lead,hit,thru,miss,fall){const S=f.S,a=Bout.MV[f.act].a,e=S+a+Bout.MV[f.act].r+(f.slip||0);
 const K=[[0,B],[S*.34,w,'o'],[S*.5,w],[S-4.5,step],[S-1.8,lead,'i'],[S,hit,'o']];
 return f.hit&&!f.slip?kf([...K,[S+a+2,hit],[S+a+8,thru,'o'],[e,B]],t):kf([...K,[S+1,hit],[S+a+2,miss,'o'],[S+a+8,miss],[S+a+16,fall],[e+2,B]],t)}
// Everyone's own ready stance, taken from their design sheet.
const RD={jell:P({drop:.21,lean:8,hr:[.42,1.04,.1],st:[.52,.84,-.1],cg:[.2,.12,.0],fr:[.34,0,.1],fl:[-.36,0,-.17],pl:4}),
 khelsy:P({root:.1,drop:.25,lean:22,nod:-8,hr:[.56,1.0,.1],st:[.84,.54,-.08],cg:[.21,.06,-.03],fr:[.5,0,.1],fl:[-.6,0,-.16],pl:14}),
 cate:P({drop:.18,lean:6,hr:[.42,1.12,.1],st:[.24,.97,-.05],cg:[.19,.15,-.05],fr:[.36,0,.1],fl:[-.36,0,-.16],pl:4}),
 jello:P({root:.06,drop:.29,lean:28,nod:-12,hr:[.6,1.1,.08],st:[.86,.5,-.06],cg:[.21,.0,-.07],fr:[.48,0,.1],fl:[-.44,0,-.2],pl:6}),
 ceejay:P({root:.05,drop:.24,lean:27,nod:-12,hr:[.5,.94,.12],st:[.9,.42,-.06],cg:[.2,-.06,-.05],fr:[.36,0,.1],fl:[-.36,0,-.15],pl:46}),
 carl:P({drop:.27,lean:9,hr:[.52,1.16,.1],st:[.7,.71,-.08],cg:[.2,.05,.0],fr:[.48,0,.1],fl:[-.62,0,-.17],pl:8}),
 vj:P({root:.08,drop:.37,lean:34,nod:-18,hr:[.62,1.06,.1],st:[.94,.32,-.06],cg:[.22,.1,-.05],fr:[.54,0,.12],fl:[-.66,0,-.2],pl:10})};
// Weight forward or back, on top of that stance.
const LEAN={fwd:{root:.13,lean:11,drop:.02,hr:[.05,-.02,0],pl:34},back:{root:-.2,lean:-15,drop:.04,hr:[-.16,.12,0],pr:-16,pl:-10}},shift=(p,w,k)=>{const q=LEAN[k];if(w<.01)return p;p=mx(p,p,0);for(const n of ['root','lean','drop','pr','pl'])p[n]+=(q[n]||0)*w;p.pl=Math.max(0,p.pl);p.hr=p.hr.map((v,i)=>v+q.hr[i]*w);return p};
// Fatigue: the tip sags first, then the shoulders, and at the end a hand goes to the knee and the stick hangs
const Z1=P({root:.02,drop:.19,lean:21,tw:30,nod:8,hr:[.38,1.02,.14],st:[.86,.42,-.1],hl:[.24,1.0,-.2],pl:8}),Z2=P({root:-.02,drop:.27,lean:42,tw:22,nod:-4,hr:[.36,.74,.24],st:[.52,-.8,.06],hl:[.32,.68,-.12],fr:[.32,0,.12],fl:[-.32,0,-.18],pl:4});
let B=ID;const tire=f=>Math.max(0,Math.min(1,(62-f.st)/50));
function base(f){const w=f.sw||{fwd:0,back:0};let p=shift(shift(RD[f.who]||ID,w.fwd,'fwd'),w.back,'back');if(f.cam>0){p=mx(p,p,0);p.tw=-14}const u=tire(f);return u<=0?p:u<.62?mx(p,Z1,u/.62*.9):mx(mx(p,Z1,.9),Z2,(u-.62)/.38*.92)}
function pose(f,t,G,i,time){B=base(f);const u=tire(f),p=pick(f,t,G,i,time);if(u>.05&&f.act!=='idle'){const g=f.act==='block'?.25:1;p.drop+=.045*u*g;p.lean+=7*u*g;p.nod+=6*u*g;p.hr=[p.hr[0]-.03*u,p.hr[1]-.07*u*g,p.hr[2]];p.hl=[p.hl[0],p.hl[1]-.1*u,p.hl[2]];p.cg=[p.cg[0],p.cg[1]-.09*u,p.cg[2]]}return p}
// feint: load, throw the hand and the front foot exactly as a real longjump does, hold it out for a blink, snatch it back
const FT=[[3,T.j0,'o'],[8,T.jd,'o'],[11.5,T.jd]];
function pick(f,t,G,i,time){const S=f.S||1,m=Bout.MV[f.act];
 if(G.phase==='halt'&&G.why==='point'){const l=G.log[G.log.length-1];const n=G.pt+(t-f.t);if(l&&l.by!==i){const at=l.by===2?'head':Bout.MV[l.m].at;if(at==='hand'){const p=kf([[0,T.x0],[9,T.x0],[20,T.x1,'o'],[60,T.x1]],n);if(n>20){p.hr=[p.hr[0],p.hr[1]+.045*Math.sin(n*1.5)*Math.max(0,1-(n-20)/34),p.hr[2]]}return p}
   if(at==='foot'){const p=kf([[0,T.y0],[12,T.y0],[26,T.y1,'o'],[60,T.y1]],n);p.drop+=.05*Math.abs(Math.sin(n*.24))*(n<40?1:0);return p}return kf([[0,T.h0],[12,T.h0],[25,T.h1,'o'],[44,T.h2]],n)}
  if(l&&n>26)return kf([[26,f.act==='bagsak'?T.b1:f.act==='longjump'?T.j4:f.act==='dukot'?T.d1:f.act==='kamay'?T.k1:T.a3],[42,WN[f.who]||T.w0,'o']],n)}
 if(G.phase==='over'&&G.over.w>=0){const n=G.pt,q=Math.sin(time*2.1);if(G.over.w===i){const p=mx(WN[f.who]||T.w0,ID,0);p.drop+=.008*q;p.lean-=1.5*q;if(f.who==='jell')p.hl=[p.hl[0],p.hl[1]+.05*Math.sin(time*7)*Math.max(0,1-n/70),p.hl[2]];return p}const p=kf([[0,T.h2],[24,T.kd,'o']],n);p.lean-=3*q;p.nod+=3*q;return p}
 switch(f.act){
 case'abot':return swing(f,t,T.a0,T.a1,T.aL,T.a2,T.a3,T.am,T.an);
 case'kamay':return swing(f,t,T.k0,T.k0,T.kL,T.k1,T.k1,T.km,T.kn);
 case'dukot':return swing(f,t,T.d0,T.d0,T.dL,T.d1,T.d1,T.dm,T.dn);
 case'skip':return kf([[0,B],[2,T.s0,'o'],[6,T.s1,'o'],[9.5,T.s2,'i'],[15,T.s2],[20,B]],t);
 case'lunge':return kf([[0,B],...FT,[18,T.l1],[28,B]],t);
 case'longjump':return kf([...(f.lt?[[0,kf([[0,B],...FT],f.lt)],[S*(f.lt<7?.22:.08),T.jd,'o']]:[[0,f.skip?T.s2:T.l0],[S*.18,T.j0,'o'],[S*.36,T.jd]]),[S*.54,T.jx],[S*.7,T.j2,'o'],[S*.8,T.j2],[S-2,T.jc],[S,T.j3,'o'],[S+3,T.j3],[S+8,T.j4,'i'],[S+m.a+14,T.j4],[S+m.a+m.r*.72,T.j5],[S+m.a+m.r,B]],t);
 case'bagsak':{const e=S+m.a,d=f.hit?(f.hx??=t):e-2;return kf(f.hit&&d<5?[[0,B],[d-1,T.b0,'o'],[d+2,T.b1,'i'],[d+18,T.b1],[d+32,B]]:[[0,B],[4,T.b0,'o'],[d-1,T.b0],[d+2,T.b1,'i'],[d+18,T.b1],[d+32,B]],t)}
 case'block':return f.jolt>0?mx(T.g0,T.g1,Math.min(1,f.jolt/7)):kf([[0,B],[3,T.g0,'o']],t);
 case'bounce':if(f.bm==='longjump')return kf([[0,T.j3],[4,T.jb,'o'],[11,T.jb],[21,T.q1],[30,B]],t);return kf([[0,T.a2],[3,T.q0,'o'],[10,T.q0],[19,T.q1],[30,B]],t);case'stun':return kf([[0,T.g1],[9,T.g0]],t);
 case'backstep':return kf([[0,B],[3,T.r0,'o'],[8,T.r0],[12,T.r1,'i'],[19,B]],t);case'sidestep':return kf([[0,B],[4,T.r1,'o'],[12,T.r1],[21,B]],t)}
 // ready: weight rolls from foot to foot and the stick never quite rests
 const br=tire(f),Y=WAY[f.who]||ID0,hp=Y.hop*(1-br*.8),a=time*Y.rate+i*2.2,cc=Y.circ*(1-br*.6),p=mx(B,B,0);p.sway=.022*Y.sway*Math.sin(a);p.drop+=.017*hp*Math.sin(a*2)+.004;p.tw+=3*Y.sway*Math.sin(a+.6);p.hr=[p.hr[0]+.018*Math.cos(a),p.hr[1]+.016*Math.sin(a*2+.8),p.hr[2]+.02*Math.sin(a)];p.st=[p.st[0]+.08*cc*Math.sin(a*1.5+1.2),p.st[1]+.03*cc*Math.sin(a*1.5),p.st[2]+.12*cc*Math.cos(a*1.5+1.2)];p.hl=[p.hl[0]-.012*Math.cos(a),p.hl[1]+.014*Math.sin(a*2),p.hl[2]];
 {const c=Y.sway*(1-br*.7),up=Math.max(0,Math.sin(time*.62*Math.sqrt(Y.rate/3)+i*2.6+(f.who||'').length))**6;p.cg=[p.cg[0]+.018*c*(1+Math.sin(a*.8+1))+.05*up,p.cg[1]+.022*c*Math.sin(a*1.3)+.13*up,p.cg[2]+.028*c*Math.cos(a*.7)];if(f.shot)p.cg=[p.cg[0],Math.min(p.cg[1],-.07),p.cg[2]]} // it drifts, and now and then comes up to the chin; in a close-up it stays off the face
 p.pl+=(1-br)*(5+7*hp)*(1+Math.sin(a*2))*.5;p.pr+=(1-br)*3*hp*(1-Math.sin(a*2))*.5;
 // heavy breathing lifts and drops the whole upper body
 if(br>0){const q=Math.sin(time*(4.6+br*2.4)+i);p.lean-=br*5*q;p.drop-=br*.022*q;p.hl[1]+=br*.02*q;p.hr[1]+=br*.035*q;p.nod+=br*4*q}
 // footwork: the foot on the mat stays where it was put while the hips travel over it, then it's picked up and placed again
 const w=f.wk||0;if(w>.02){const D=f.wd||1,ph=f.step/.42,ft=o=>{const u=((ph+o)%1+1)%1;if(u<.6)return[D*(.126-.252*u/.6),0,0];const v=(u-.6)/.4,e=v*v*(3-2*v);return[D*(-.126+.252*e),.075*Math.sin(Math.PI*v),Math.sin(Math.PI*v)*(D>0?1:-.6)]},a1=ft(0),b1=ft(.5);p.fr=[p.fr[0]*(1-(D<0?.32:.1)*w)+a1[0]*w,p.fr[1]+a1[1]*w,p.fr[2]];p.pr+=(-16*a1[2])*w;p.fl=[p.fl[0]*(1-.42*w)+b1[0]*w,p.fl[1]+b1[1]*w,p.fl[2]];p.pl+=26*Math.max(0,b1[2])*w;const c=Math.cos(ph*12.566);p.drop+=(.012+.014*c)*w;p.sway+=.012*Math.sin(ph*6.283)*w;p.lean+=3*D*w;p.nod-=2*c*w}
 return p}
return{ID,T,RD,WN,pose,mx,tire,P}})();
