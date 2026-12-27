// Every pose and its timing.
// What makes it read as a person and not a puppet, measured on real matches (body tracking on the reference videos):
//  - nothing arrives together. The foot lands first, the hips turn, the chest follows, the hand gets there, the stick whips last, and the body keeps sinking after contact.
//  - hands travel on arcs round the shoulder and the stick swings through angles; neither ever cuts straight across.
//  - a hold is never still: it keeps creeping the way it was going.
//  - a strike doesn't stop and rewind. The stick falls through, loops low and comes back up into the guard.
//  - waiting is not standing. Stance width goes from a third of a metre to a full one, the hips rise and fall by ten centimetres, and the free arm never rests.
const Moves=(()=>{
// rl: the spine bends sideways (+ toward the stick side). hw: the hips turned further than the chest pulls them. tl: the head tips sideways.
const ID={root:0,drop:.2,lean:10,tw:38,rl:0,hw:0,nod:2,tl:0,sway:0,hr:[.44,1.06,.1],hl:[-.26,1.0,-.34],st:[.55,.82,-.1],fr:[.38,0,.1],fl:[-.42,0,-.15],pr:0,pl:8,cf:1,cg:[.2,.03,-.03]},
 // The free hand never hangs. cf 1: it's folded in front of the chest and moves with it, at cg. cf 0: it goes to hl.
 P=o=>({...ID,...o,cf:o.cf??(o.hl?0:1)});
const T={
 // abot: no wind-up. The hand rises out of the guard as the front foot goes, and the stick snaps over with the hips
 a0:P({root:.05,drop:.25,lean:10,tw:26,rl:4,hw:14,nod:-2,tl:-2,hr:[.46,1.3,.18],st:[.34,.93,.1],hl:[.24,1.26,-.2],fr:[.52,.12,.1],pr:-18,fl:[-.44,0,-.14],pl:26}),
 aL:P({root:.16,drop:.32,lean:17,tw:42,rl:-4,hw:18,nod:-8,tl:3,hr:[.56,1.46,.16],st:[-.12,.98,.12],hl:[.02,1.28,-.42],fr:[.66,.0,.1],pr:0,fl:[-.5,0,-.15],pl:46}),
 a2:P({root:.22,drop:.36,lean:24,tw:66,rl:-13,hw:8,nod:-14,tl:8,hr:[.74,1.4,-.02],st:[.985,.1,-.12],hl:[-.46,1.36,-.5],fr:[.66,0,.1],fl:[-.58,0,-.16],pl:58}),
 a3:P({root:.25,drop:.4,lean:31,tw:80,rl:-9,hw:-4,nod:-20,tl:8,hr:[.26,.84,-.34],st:[-.2,-.62,-.76],hl:[-.58,1.5,-.34],fr:[.66,0,.1],fl:[-.56,0,-.16],pl:60}),
 // the way back: up past the free shoulder and over into the guard, weight coming off the front foot
 a5:P({root:.06,drop:.24,lean:10,tw:58,rl:4,hw:-10,nod:-2,hr:[.3,1.42,-.2],st:[-.42,.78,-.46],cg:[.22,-.02,.02],fr:[.5,.05,.1],pr:-10,fl:[-.46,0,-.16],pl:20}),
 // kamay: small and quick, all wrist, the chest snaps over the front knee
 k0:P({root:-.08,drop:.24,lean:-2,tw:4,rl:7,hw:14,nod:4,tl:-4,hr:[.1,1.34,.28],st:[-.42,.86,.28],hl:[.38,1.24,-.14],fr:[.3,.1,.1],pr:-14,pl:14}),
 kL:P({root:.1,drop:.27,lean:15,tw:36,rl:-4,hw:16,nod:-6,hr:[.48,1.36,.18],st:[-.16,.97,.16],hl:[.1,1.28,-.42],fr:[.54,0,.1],fl:[-.46,0,-.15],pl:38}),
 k1:P({root:.18,drop:.31,lean:24,tw:62,rl:-10,hw:6,nod:-12,tl:6,hr:[.76,1.2,.02],st:[.98,-.14,-.1],hl:[-.44,1.32,-.46],fr:[.56,0,.1],fl:[-.5,0,-.15],pl:50}),
 k3:P({root:.18,drop:.33,lean:28,tw:70,rl:-6,nod:-16,hr:[.42,.86,-.22],st:[.3,-.86,-.4],hl:[-.5,1.42,-.4],fr:[.56,0,.1],fl:[-.48,0,-.16],pl:46}),
 k5:P({root:.04,drop:.22,lean:8,tw:52,rl:4,hw:-8,hr:[.34,1.26,-.1],st:[-.2,.95,-.2],cg:[.22,.02,.0],fr:[.44,.05,.1],pr:-8,fl:[-.44,0,-.15],pl:16}),
 // dukot: drop under the guard. The hips go down first and the arm sweeps out from behind them
 d0:P({root:-.08,drop:.38,lean:10,tw:-22,rl:14,hw:22,nod:0,tl:-8,hr:[-.12,1.26,.46],st:[-.7,.46,.54],hl:[.44,1.16,-.12],fr:[.38,.11,.1],pr:-12,pl:30}),
 dL:P({root:.12,drop:.5,lean:36,tw:26,rl:12,hw:20,nod:-22,hr:[.36,1.0,.38],st:[-.5,.52,.66],hl:[.06,1.3,-.46],fr:[.62,0,.11],fl:[-.5,0,-.18],pl:54}),
 d1:P({root:.2,drop:.54,lean:50,tw:64,rl:4,hw:4,nod:-32,hr:[.68,.7,.02],st:[.85,-.52,-.1],hl:[-.34,1.62,-.5],fr:[.64,0,.12],fl:[-.54,0,-.2],pl:64}),
 d3:P({root:.2,drop:.52,lean:46,tw:80,rl:-6,hw:-6,nod:-32,hr:[.28,.74,-.44],st:[-.3,.1,-.94],hl:[-.46,1.6,-.36],fr:[.64,0,.12],fl:[-.52,0,-.2],pl:60}),
 d5:P({root:.04,drop:.34,lean:22,tw:58,rl:4,hw:-10,nod:-14,hr:[.32,1.3,-.24],st:[-.3,.86,-.4],cg:[.22,.0,.0],fr:[.52,.05,.11],pr:-8,fl:[-.46,0,-.18],pl:30}),
 // out of a skip: sliding in on a deep front knee with the stick dragged low behind, a long look at the foot, then the same sweep
 u0:P({root:.04,drop:.54,lean:40,tw:-40,rl:15,hw:28,nod:-24,tl:-7,hr:[-.4,.74,.5],st:[-.8,-.3,.5],hl:[.52,.92,-.16],fr:[.66,0,.11],pr:-8,fl:[-.64,0,-.18],pl:62}),
 u1:P({root:-.02,drop:.58,lean:44,tw:-52,rl:17,hw:32,nod:-28,tl:-9,hr:[-.46,.98,.5],st:[-.86,.28,.42],hl:[.56,.8,-.1],fr:[.66,0,.11],pr:-4,fl:[-.66,0,-.18],pl:64}),
 // the first half of a longjump: the hand goes before the foot does. A feint is exactly this much of it, and then it's gone again.
 jd:P({root:.24,drop:.36,lean:33,tw:36,rl:-6,hw:12,nod:-16,tl:4,hr:[.74,1.24,.1],st:[.86,.48,.0],hl:[-.38,1.36,-.48],fr:[.7,.05,.1],pr:-16,fl:[-.52,0,-.14],pl:58}),
 // nothing there: the swing drags the body round and off balance
 am:P({root:.36,drop:.36,lean:42,tw:80,rl:-16,hw:14,nod:-22,tl:10,hr:[.3,.86,-.46],st:[-.42,-.5,-.76],hl:[-.44,1.62,-.36],fr:[.64,0,.1],fl:[-.3,.16,-.04],pl:70}),
 an:P({root:.24,drop:.4,lean:40,tw:52,rl:10,hw:-8,nod:-18,tl:-6,hr:[.4,.74,-.22],st:[.36,-.88,-.3],hl:[.06,1.24,-.6],fr:[.6,0,.1],fl:[-.24,0,-.28],pl:34}),
 km:P({root:.3,drop:.33,lean:39,tw:76,rl:-12,hw:10,nod:-22,tl:8,hr:[.7,.92,-.24],st:[.6,-.74,-.3],hl:[-.36,1.56,-.4],fr:[.58,0,.1],fl:[-.36,.12,-.08],pl:64}),
 kn:P({root:.18,drop:.35,lean:32,tw:44,rl:8,hw:-6,nod:-16,hr:[.54,.84,-.1],st:[.5,-.84,-.1],cg:[.22,.06,-.04],fr:[.54,0,.1],fl:[-.32,0,-.24],pl:32}),
 dm:P({root:.28,drop:.52,lean:58,tw:80,rl:-12,hw:12,nod:-38,tl:8,hr:[.26,.56,-.5],st:[-.5,-.22,-.84],hl:[-.44,1.44,-.26],fr:[.64,0,.12],fl:[-.34,.1,-.14],pl:66}),
 dn:P({root:.16,drop:.5,lean:44,tw:58,rl:10,hw:-8,nod:-28,hr:[.42,.62,-.3],st:[.5,-.8,-.3],cg:[.22,.02,-.04],fr:[.6,0,.12],fl:[-.32,0,-.28],pl:44}),
 // skip: never leaves the floor. Sit down, back foot slides up to the front heel, front foot shoots out. The head stays level.
 s0:P({root:-.1,drop:.35,lean:14,tw:12,rl:6,hw:16,nod:-4,hr:[.02,1.26,.38],st:[-.66,.62,.42],cg:[.22,.06,-.05],fr:[.3,0,.1],fl:[-.44,0,-.14],pl:46}),
 s1:P({root:.16,drop:.33,lean:33,tw:2,rl:9,hw:24,nod:-18,tl:-5,hr:[-.1,1.3,.42],st:[-.9,.24,.36],cg:[.22,.1,-.06],fr:[.3,.01,.1],pr:-4,fl:[.08,.015,-.1],pl:42}),
 s2:P({root:.14,drop:.42,lean:26,tw:-6,rl:7,hw:26,nod:-12,tl:-4,hr:[-.06,1.38,.42],st:[-.84,.4,.36],hl:[.3,1.26,-.3],fr:[.72,.015,.1],pr:-14,fl:[-.44,0,-.14],pl:52}),
 l0:P({root:.05,drop:.3,lean:22,tw:6,rl:5,hw:14,nod:-8,hr:[.0,1.42,.38],st:[-.62,.68,.38],hl:[.32,1.28,-.26],fr:[.54,.03,.1],pr:-8,fl:[-.44,0,-.14],pl:44}),
 // a feint is only the first piece of it: chest up, tip up, free hand still home. The real one is low and flat with the free hand thrown back
 e0:P({root:.12,drop:.31,lean:20,tw:2,rl:3,hw:10,nod:-8,hr:[.1,1.12,.32],st:[-.14,.96,.2],cg:[.2,.14,-.04],fr:[.38,.05,.1],pr:0,fl:[-.42,.02,-.14],pl:44}),
 e1:P({root:.18,drop:.25,lean:12,tw:30,rl:2,hw:8,nod:-4,tl:-4,hr:[.62,1.4,.1],st:[.4,.91,.04],cg:[.2,.18,-.04],fr:[.58,.03,.1],pr:-12,fl:[-.42,0,-.14],pl:38}),
 l1:P({root:-.06,drop:.27,lean:8,tw:10,rl:5,hw:4,nod:2,hr:[.24,1.14,.24],st:[.1,.98,.1],cg:[.22,.1,-.04],fr:[.4,.05,.1],pr:-8,fl:[-.42,0,-.14],pl:20}),
 // skip block: shoulder first, low behind the stick, the free hand braced against its far end. Both arms push, so it goes in like a shield.
 g3:P({root:.02,drop:.4,lean:20,tw:10,rl:5,hw:12,nod:-8,hr:[.16,1.1,.26],st:[.1,.98,-.16],hl:[.26,1.34,-.02],fr:[.36,.02,.1],pr:-6,fl:[.0,.015,-.1],pl:42}),
 g4:P({root:.18,drop:.45,lean:25,tw:34,rl:-4,hw:14,nod:-14,hr:[.42,1.1,.18],st:[.02,.8,-.6],hl:[.42,1.42,-.12],fr:[.66,0,.1],fl:[-.52,0,-.15],pl:58}),
 g5:P({root:.04,drop:.5,lean:12,tw:30,rl:-2,hw:8,nod:-6,hr:[.32,1.1,.16],st:[.02,.82,-.57],hl:[.33,1.42,-.12],fr:[.6,0,.1],pr:-8,fl:[-.58,0,-.16],pl:46}),
 // it catches: the weight drops under the strike and the arms give, then the legs drive up and the stick sweeps theirs away
 g6:P({root:-.05,drop:.57,lean:15,tw:40,rl:-6,hw:16,nod:-10,hr:[.27,1.1,.2],st:[.0,.84,-.54],hl:[.29,1.42,-.1],fr:[.62,0,.1],pr:-4,fl:[-.6,0,-.16],pl:50}),
 g7:P({root:.14,drop:.36,lean:13,tw:-4,rl:7,hw:6,nod:-2,hr:[.46,1.52,.36],st:[.24,.72,.65],hl:[.3,1.2,-.36],fr:[.66,0,.1],fl:[-.5,0,-.15],pl:48}),
 // longjump, from the reference clip and Khelsy's sheet: stick hand low behind the hip, stick-side heel up and knee in beside the front leg,
 // then the arm punches out level and stays out while the other leg crosses past and leads; a short lift and chop at the very end.
 // It travels forward, not up: the hips and head stay at stance height and the feet skim the mat.
 j0:P({root:.16,drop:.42,lean:33,tw:-22,rl:9,hw:20,nod:-12,tl:-5,hr:[-.12,.8,.42],st:[-.42,-.88,.2],hl:[.42,1.22,-.2],fr:[.24,0,.1],pr:24,fl:[-.42,.07,-.13],pl:64}),
 jx:P({root:.22,drop:.33,lean:30,tw:8,rl:4,hw:20,nod:-16,hr:[.2,1.02,.34],st:[.5,-.3,.2],hl:[-.06,1.22,-.44],fr:[-.16,.03,.14],pr:60,fl:[.26,.1,-.02],pl:8}),
 j2:P({root:.22,drop:.3,lean:38,tw:56,rl:-10,hw:-10,nod:-16,tl:5,hr:[.82,1.28,.0],st:[.98,.18,-.06],hl:[-.6,1.42,-.46],fr:[-.84,.13,.16],pr:72,fl:[.74,.08,-.06],pl:-22}),
 jc:P({root:.22,drop:.29,lean:34,tw:42,rl:-4,hw:-4,nod:-12,hr:[.56,1.6,.1],st:[.12,.98,.08],hl:[-.6,1.48,-.46],fr:[-.86,.18,.16],pr:74,fl:[.78,.06,-.06],pl:-20}),
 j3:P({root:.26,drop:.33,lean:47,tw:62,rl:-13,hw:-14,nod:-18,tl:8,hr:[.9,1.3,-.02],st:[.985,.12,-.08],hl:[-.64,1.56,-.42],fr:[-.84,.18,.16],pr:76,fl:[.78,.02,-.06],pl:-12}),
 j4:P({root:.24,drop:.47,lean:40,tw:70,rl:-8,hw:-16,nod:-20,tl:5,hr:[.46,.94,-.32],st:[.2,-.6,-.76],hl:[-.56,1.5,-.4],fr:[-.58,0,.17],pr:58,fl:[.66,0,-.08],pl:0}),
 j5:P({root:.1,drop:.28,lean:16,tw:46,rl:4,hw:-6,nod:-4,hr:[.4,1.32,-.08],st:[.0,.94,-.3],cg:[.22,.03,-.02],fr:[.14,.12,.17],pr:14,fl:[.16,0,-.13],pl:8}),
 jb:P({root:-.16,drop:.27,lean:-20,tw:10,rl:16,hw:6,nod:4,tl:-8,hr:[.36,1.74,.3],st:[-.1,.98,.2],hl:[-.44,1.24,-.5],fr:[-.6,.04,.16],pr:40,fl:[.54,.06,-.08],pl:-16}),
 // extended longjump: one longjump with a doblete in it. Coil with the hand low behind, drive, and the first palo lands while the legs are still crossing.
 // The palm turns down, the tip drops outside and loops back past the ear, a small circle from elbow and wrist, and the second palo falls on the same line as the leading foot comes down.
 wa:P({root:-.08,drop:.42,lean:20,tw:-30,rl:9,hw:22,nod:-8,tl:-5,hr:[-.28,.9,.46],st:[-.72,-.66,.2],hl:[.44,1.3,-.16],fr:[.44,.0,.1],pr:-4,fl:[-.46,0,-.15],pl:46}),
 wb:P({root:.12,drop:.36,lean:28,tw:-8,rl:7,hw:22,nod:-14,hr:[-.16,1.5,.44],st:[-.86,.46,.2],hl:[.26,1.3,-.34],fr:[.18,.0,.12],pr:26,fl:[-.24,.09,-.09],pl:52}),
 wc:P({root:.2,drop:.32,lean:26,tw:18,rl:2,hw:14,nod:-14,hr:[.3,1.86,.24],st:[-.12,.99,.08],hl:[-.1,1.3,-.46],fr:[-.08,.01,.13],pr:46,fl:[.08,.13,-.05],pl:34}),
 w1:P({root:.22,drop:.33,lean:34,tw:48,rl:-9,hw:4,nod:-16,tl:4,hr:[.8,1.34,.03],st:[.98,.14,-.06],hl:[-.46,1.42,-.45],fr:[-.34,.03,.14],pr:58,fl:[.36,.12,-.04],pl:8}),
 w2:P({root:.22,drop:.32,lean:32,tw:32,rl:-2,hw:4,nod:-14,hr:[.52,1.3,.24],st:[.22,-.7,.67],hl:[-.36,1.4,-.46],fr:[-.48,.05,.15],pr:62,fl:[.5,.13,-.05],pl:0}),
 w3:P({root:.22,drop:.31,lean:28,tw:12,rl:7,hw:8,nod:-12,tl:-4,hr:[.18,1.58,.36],st:[-.88,-.12,.46],hl:[-.2,1.36,-.46],fr:[-.6,.07,.15],pr:66,fl:[.6,.12,-.05],pl:-6}),
 w4:P({root:.22,drop:.3,lean:26,tw:16,rl:6,hw:6,nod:-10,tl:-3,hr:[.3,1.88,.24],st:[-.16,.98,.1],hl:[-.24,1.38,-.46],fr:[-.72,.1,.16],pr:70,fl:[.7,.08,-.06],pl:-14}),
 w5:P({root:.28,drop:.36,lean:47,tw:66,rl:-13,hw:-12,nod:-18,tl:8,hr:[.9,1.26,-.03],st:[.985,.06,-.09],hl:[-.64,1.56,-.42],fr:[-.84,.17,.16],pr:76,fl:[.78,.01,-.06],pl:-10}),
 // out of breath: no snap left in the arm, so the whole body heaves the stick back first. High for the head and the hand, dragged low for the rest.
 hv:P({root:-.24,drop:.34,lean:-22,tw:-44,rl:18,hw:24,nod:16,tl:-14,hr:[-.26,1.72,.56],st:[-.86,.3,.42],hl:[.42,.96,-.16],fr:[.42,.12,.1],pr:-24,fl:[-.54,0,-.17],pl:26}),
 hd:P({root:-.2,drop:.44,lean:18,tw:-48,rl:16,hw:26,nod:-2,tl:-12,hr:[-.38,.84,.52],st:[-.66,-.72,.2],hl:[.48,.92,-.1],fr:[.44,.03,.1],pr:-10,fl:[-.56,0,-.17],pl:52}),
 hb:P({root:-.14,drop:.28,lean:-12,tw:-6,rl:12,hw:12,nod:12,tl:-8,hr:[.08,1.92,.34],st:[-.72,.6,.34],hl:[.3,.94,-.2],fr:[.38,.04,.1],pr:-10,fl:[-.48,0,-.16],pl:12}),
 // bagsak: the stick waits high, then one drop onto their helmet as they come in. The feet stay where they are.
 b0:P({root:-.08,drop:.24,lean:2,tw:16,rl:5,hw:8,nod:2,tl:-3,hr:[.24,1.72,.16],st:[-.3,.94,.1],cg:[.2,.08,-.02],fr:[.34,.0,.1],pr:-2,fl:[-.42,0,-.15],pl:10}),
 b1:P({root:.09,drop:.33,lean:20,tw:46,rl:-7,hw:4,nod:-10,tl:4,hr:[.62,1.42,.03],st:[.985,.02,-.06],cg:[.2,.12,-.02],fr:[.44,0,.1],fl:[-.44,0,-.15],pl:34}),
 b2:P({root:.05,drop:.3,lean:16,tw:42,rl:-3,nod:-8,hr:[.56,1.2,.06],st:[.93,-.34,-.04],cg:[.2,.1,-.02],fr:[.44,0,.1],fl:[-.44,0,-.15],pl:26}),
 // nobody was there: the weight runs on over the front foot, head down, the back heel off the floor. b4 is dragging it back
 b3:P({root:.2,drop:.38,lean:37,tw:46,rl:-6,hw:6,nod:-4,tl:5,hr:[.62,.74,.02],st:[.74,-.66,-.08],hl:[-.3,1.02,-.34],fr:[.44,0,.1],pr:4,fl:[-.5,.05,-.15],pl:48}),
 b4:P({root:.1,drop:.35,lean:22,tw:30,rl:3,hw:8,nod:6,tl:2,hr:[.5,.86,.1],st:[.8,-.55,.1],hl:[.02,1.06,-.36],fr:[.44,0,.1],fl:[-.48,.01,-.15],pl:32}),
 // block, from the clip: hand above and in front of the helmet, stick hanging tip-down across the face
 g0:P({root:-.03,drop:.25,lean:3,tw:18,rl:4,hw:6,nod:2,tl:-4,hr:[.38,1.86,.1],st:[-.16,-.98,-.12],cg:[.2,.17,-.04],fr:[.42,0,.1],fl:[-.48,0,-.16],pl:0}),
 // backstep block: sitting back on the rear leg, sliding, the stick already hanging in front of the face
 rb:P({root:-.24,drop:.4,lean:-17,tw:12,rl:8,hw:10,nod:10,tl:-6,hr:[.34,1.8,.14],st:[-.08,-.98,-.16],cg:[.2,.24,-.03],fr:[.46,.03,.1],pr:-16,fl:[-.6,0,-.17],pl:24}),
 gs:P({root:-.05,drop:.27,lean:6,tw:26,rl:-3,hw:2,nod:0,hr:[.3,1.5,.2],st:[.3,-.6,.5],cg:[.22,.1,-.03],fr:[.4,0,.1],fl:[-.44,0,-.16],pl:12}),
 g1:P({root:-.17,drop:.38,lean:-10,tw:4,rl:11,hw:10,nod:14,tl:-10,hr:[.2,1.76,.18],st:[-.02,-.99,-.1],cg:[.19,.3,-.03],fr:[.36,.05,.1],pr:-14,fl:[-.58,0,-.18],pl:-2}),
 g2:P({root:.02,drop:.3,lean:12,tw:26,rl:-2,nod:-8,hr:[.46,1.84,.08],st:[-.2,-.97,-.14],cg:[.21,.14,-.04],fr:[.42,0,.1],fl:[-.48,0,-.16],pl:22}),
 // blocked: the stick jumps back off theirs and takes the arm, the shoulder and then the whole body with it
 q0:P({root:-.2,drop:.2,lean:-22,tw:-30,rl:16,hw:16,nod:-10,tl:-14,hr:[-.2,1.66,.5],st:[-.86,.38,.34],hl:[.5,1.46,-.3],fr:[.44,.2,.1],pr:-26,fl:[-.42,0,-.16],pl:2}),
 q1:P({root:-.1,drop:.34,lean:8,tw:6,rl:6,hw:8,nod:-6,hr:[.02,1.24,.46],st:[-.4,.74,.52],cg:[.22,.12,-.04],fr:[.34,0,.1],fl:[-.52,0,-.18],pl:24}),
 // backstep: push off the front foot, sit back, stick swept across low
 r0:P({root:-.26,drop:.3,lean:-24,tw:22,rl:7,hw:10,nod:20,tl:-5,hr:[.24,.92,.24],st:[.32,-.94,.1],hl:[.4,1.38,-.2],fr:[.36,.06,.1],pr:44,fl:[-.5,.05,-.14],pl:2}),
 r1:P({root:-.14,drop:.38,lean:6,tw:34,rl:-3,hw:4,nod:-4,hr:[.36,1.0,.16],st:[.6,.2,.02],fr:[.4,0,.1],fl:[-.54,0,-.16],pl:26,cg:[.21,.1,-.04]}),
 // the edge right behind: both feet snatched back together onto their toes, hips behind them, and the chest and head still out in front
 fa:P({root:-.14,drop:.16,lean:24,tw:22,rl:4,hw:6,nod:-12,hr:[.52,1.2,.16],st:[.74,.66,-.06],hl:[-.1,1.34,-.46],fr:[.02,.12,.1],pr:24,fl:[-.4,0,-.13],pl:20}),
 fb:P({root:-.36,drop:.09,lean:39,tw:18,rl:3,hw:4,nod:-24,tl:3,hr:[.5,1.16,.2],st:[.8,.58,-.02],hl:[-.52,1.36,-.44],fr:[-.24,0,.09],pr:26,fl:[-.36,0,-.1],pl:24}),
 // sidestep: the head goes first, then the feet follow under it
 v0:P({root:.0,drop:.34,lean:14,tw:30,rl:0,nod:-6,hr:[.4,1.16,.12],st:[.36,.92,-.05],cg:[.22,.12,-.04],fr:[.34,.05,.1],fl:[-.36,.02,-.15],pr:-6,pl:26}),
 // struck on the head: the head goes first, the body follows it round, then the arms arrive late
 h0:P({root:-.02,drop:.2,lean:-14,tw:4,rl:12,hw:8,nod:-34,tl:26,hr:[.3,1.12,.24],st:[.3,.6,.7],hl:[.3,1.3,-.34],fr:[.4,.02,.1],pr:-10,fl:[-.42,0,-.16],pl:4}),
 h1:P({root:-.24,drop:.22,lean:-30,tw:-36,rl:22,hw:14,nod:-30,tl:26,hr:[-.16,1.12,.6],st:[-.5,-.1,.86],hl:[.46,1.66,-.36],fr:[.42,.2,.12],pr:-26,fl:[-.46,0,-.2],pl:-4}),
 h2:P({root:-.04,drop:.4,lean:34,tw:-14,rl:8,hw:6,nod:18,tl:10,hr:[.22,.74,.4],st:[.4,-.86,.3],hl:[.38,1.0,-.34],fr:[.42,0,.13],fl:[-.5,0,-.22],pl:30}),
 h3:P({root:-.04,drop:.28,lean:22,tw:16,rl:-5,hw:-4,nod:14,tl:-8,hr:[.3,.86,.2],st:[.62,-.7,.2],hl:[.24,1.6,-.14],fr:[.38,0,.1],fl:[-.46,0,-.18],pl:0}),
 // taken off their feet: hips driven back, everything else left behind
 z0:P({root:-.12,drop:.3,lean:-6,tw:12,rl:8,hw:6,nod:10,tl:14,hr:[.58,1.3,.3],st:[.84,.3,.44],hl:[.62,1.36,-.26],fr:[.6,.24,.12],pr:-30,fl:[.12,.16,-.14],pl:-14}),
 z1:P({root:-.14,drop:.42,lean:-28,tw:-8,rl:14,hw:6,nod:-10,tl:16,hr:[.36,1.6,.5],st:[.5,.7,.5],hl:[.5,1.66,-.44],fr:[.56,.3,.12],pr:-34,fl:[.0,.1,-.16],pl:-10}),
 // and caught: down on three points, sliding, eyes already up
 z2:P({root:.0,drop:.56,lean:54,tw:4,rl:-14,hw:10,nod:-34,tl:-6,hr:[-.32,1.12,.62],st:[-.72,.34,.6],hl:[.5,.62,-.26],fr:[.46,0,.14],fl:[-.52,0,-.24],pl:62}),
 // struck on the hand: the stick is knocked down and behind, the body folds after it, then they shake it out
 x0:P({root:-.1,drop:.27,lean:20,tw:2,rl:18,hw:16,nod:18,tl:10,hr:[-.06,.66,.5],st:[-.6,-.6,.52],hl:[.36,1.36,-.28],fr:[.38,0,.1],fl:[-.46,0,-.16],pl:20}),
 x1:P({root:-.14,drop:.24,lean:28,tw:8,rl:-6,hw:-4,nod:26,tl:-8,hr:[.3,1.12,.02],st:[.2,-.96,.2],hl:[.27,1.06,-.08],fr:[.3,0,.1],fl:[-.4,0,-.16],pl:12}),
 // struck on the foot: it's swept off the mat, and they hop on the other one
 y0:P({root:-.2,drop:.12,lean:30,tw:-4,rl:-16,hw:-14,nod:16,tl:-10,hr:[.1,1.56,.6],st:[-.2,.9,.4],hl:[.16,1.56,-.6],fr:[-.02,.38,.2],pr:54,fl:[-.14,0,-.1],pl:2}),
 y1:P({root:-.12,drop:.18,lean:24,tw:10,rl:-7,hw:-6,nod:20,tl:-4,hr:[.22,1.2,.44],st:[.2,.9,.38],hl:[.2,.92,-.24],fr:[.2,.16,.09],pr:26,fl:[-.18,0,-.12],pl:6}),
 // the last point: down on one knee, propped on the stick
 kd:P({root:-.02,drop:.5,lean:34,tw:14,rl:6,nod:22,tl:4,hr:[.44,.68,.2],st:[.12,-.98,.1],hl:[.3,.7,-.16],fr:[.4,0,.12],fl:[-.36,.02,-.14],pl:62}),
 w0:P({drop:.05,lean:-4,tw:22,nod:-6,hr:[.18,1.88,.2],st:[-.12,1,.05],hl:[.16,1.04,-.32],pl:6})};
// How each of them takes a point
const WN={khelsy:P({root:.02,drop:.07,lean:-7,tw:-30,rl:-7,hw:16,nod:-6,tl:8,hr:[.04,1.46,.34],st:[-.86,.5,.05],hl:[-.02,1.02,-.3],fr:[.26,0,.12],fl:[-.26,0,-.16],pl:0}),
 jell:P({drop:.16,lean:-10,tw:-32,rl:8,hw:14,nod:-10,tl:-6,hr:[.26,1.2,.24],st:[.3,.94,.1],hl:[.18,1.66,-.24],fr:[.32,0,.12],fl:[-.34,0,-.16],pl:6}),
 jasmin:P({root:.02,drop:.06,lean:-6,tw:-36,rl:-6,hw:16,nod:-4,tl:6,hr:[.06,1.92,.26],st:[-.3,.4,.86],hl:[-.04,1.04,-.32],fr:[.24,0,.12],fl:[-.2,0,-.14],pl:0}),
 cate:P({drop:.04,lean:-3,tw:-46,rl:6,hw:18,nod:4,tl:-7,hr:[-.04,.9,.36],st:[-.1,-.98,.14],hl:[-.06,.94,-.3],fr:[.16,0,.1],fl:[-.14,0,-.12],pl:0}),
 jello:P({drop:.1,lean:-16,tw:-26,rl:-8,hw:12,nod:-18,tl:6,hr:[.1,1.56,.6],st:[.1,.98,.2],hl:[.1,1.5,-.6],fr:[.3,0,.14],fl:[-.28,0,-.2],pl:0}),
 ceejay:P({drop:.08,lean:6,tw:-30,rl:7,hw:10,nod:10,tl:-9,hr:[.16,.98,.3],st:[.5,-.8,.2],hl:[-.02,1.74,-.18],fr:[.2,0,.1],fl:[-.18,0,-.13],pl:0}),
 carl:P({drop:.05,lean:0,tw:-34,rl:3,hw:12,nod:2,tl:-3,hr:[.22,1.02,.2],st:[.34,-.93,-.1],hl:[.02,.98,-.3],fr:[.22,0,.12],fl:[-.24,0,-.16],pl:0}),
 raf:P({drop:.13,lean:-14,tw:-28,rl:10,hw:14,nod:-16,tl:10,hr:[.12,1.86,.42],st:[.2,.9,.38],hl:[.1,1.84,-.44],fr:[.32,0,.15],fl:[-.3,0,-.2],pl:0}),
 thirdy:P({drop:.03,lean:-2,tw:-20,rl:0,hw:8,nod:-2,tl:0,hr:[.3,1.3,.1],st:[.05,.99,.05],hl:[.2,1.18,-.12],fr:[.1,0,.1],fl:[-.1,0,-.1],pl:0}),
 mj:P({drop:.03,lean:3,tw:-38,rl:-3,hw:14,nod:8,tl:3,hr:[.14,.86,.3],st:[-.5,-.84,.1],hl:[.02,1.0,-.28],fr:[.16,0,.1],fl:[-.16,0,-.13],pl:0}),
 vj:P({drop:.12,lean:-9,tw:-26,rl:-9,hw:16,nod:-8,tl:9,hr:[-.02,1.6,.38],st:[-.1,.05,-.99],hl:[.3,1.2,-.36],fr:[.34,0,.16],fl:[-.32,0,-.2],pl:0})};
// How they wait: speed, sway, bounce, and how much the stick circles. Carl barely moves; Khelsy can't stand still.
const ID0={rate:3.1,sway:1,hop:1,circ:1},WAY={khelsy:{rate:4.1,sway:1.25,hop:1.7,circ:1.2},jell:{rate:4.6,sway:.8,hop:1.5,circ:.8},jasmin:{rate:2.5,sway:1,hop:.7,circ:1.9},cate:{rate:2.6,sway:.7,hop:.6,circ:1.5},jello:{rate:3.3,sway:1.8,hop:1.1,circ:2.1},ceejay:{rate:2.2,sway:2,hop:.8,circ:.7},carl:{rate:1.6,sway:.5,hop:.35,circ:.45},raf:{rate:3.9,sway:1.7,hop:1.6,circ:1.4},thirdy:{rate:3.4,sway:.6,hop:1.1,circ:.5},mj:{rate:2,sway:.5,hop:.5,circ:.6},vj:{rate:2.3,sway:1.2,hop:.9,circ:1.5}};
const E={l:u=>u,s:u=>u*u*(3-2*u),o:u=>1-(1-u)**3,i:u=>u*u*u,x:u=>u<.5?8*u**4:1-(2-2*u)**4/2},C=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{v=C((v-a)/(b-a),0,1);return v*v*(3-2*v)};
// from one place to another round a centre, so a hand swings instead of sliding along a line
const arc=(a,b,t,p,q)=>{const u=[a[0]-p[0],a[1]-p[1],a[2]-p[2]],v=[b[0]-q[0],b[1]-q[1],b[2]-q[2]],m=Math.hypot(...u)||1e-6,n=Math.hypot(...v)||1e-6,d=C((u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/m/n,-1,1),w=Math.acos(d);let f=1-t,g=t;if(w>.02&&w<2.8){const s=Math.sin(w);f=Math.sin((1-t)*w)/s;g=Math.sin(t*w)/s}const r=m+(n-m)*t;let o=[0,1,2].map(i=>u[i]/m*f+v[i]/n*g);const l=Math.hypot(...o)||1;return o.map((x,i)=>x/l*(l<.2?l:1)*r+p[i]+(q[i]-p[i])*t)};
const OO=[0,0,0],piv=(p,z)=>{const l=p.lean*.01745;return[.48*Math.sin(l),.93+.45*Math.cos(l),z]};
const KEYS=Object.keys(ID),put=(o,a,b,t,K)=>{for(const k of K){const x=a[k],y=b[k];if(!Array.isArray(x))o[k]=x+(y-x)*t;else if(t===0)o[k]=[...x];else if(k==='hr')o[k]=arc(x,y,t,piv(a,.18),piv(b,.18));else if(k==='st')o[k]=arc(x,y,t,OO,OO);else if(k==='hl'&&a.cf<.5&&b.cf<.5)o[k]=arc(x,y,t,piv(a,-.18),piv(b,-.18));else o[k]=x.map((v,i)=>v+(y[i]-v)*t)}return o};
const mx=(a,b,t)=>put({},a,b,t,KEYS);
// keys: [frame, pose, how to get there]. The same pose twice in a row is a hold, and a hold keeps creeping a little further the way it came.
const eff=(L,j)=>{const p=L[j][1];if(!j||L[j-1][1]!==p)return p;let q=j-1;while(q&&L[q-1][1]===p)q--;return q?mx(L[q-1][1],p,1+Math.min(.1,.016*(L[j][0]-L[q][0]))):p};
const at=(L,t,K,o)=>{const n=L.length-1;if(t<=L[0][0])return put(o,L[0][1],L[0][1],0,K);for(let i=1;i<=n;i++)if(t<=L[i][0]){const u=(t-L[i-1][0])/(L[i][0]-L[i-1][0]||1);return put(o,eff(L,i-1),eff(L,i),E[L[i][2]||'s'](u),K)}const z=eff(L,n);return put(o,z,z,0,K)};
// The body as a whip. Each part reads the same keys a little early or late: [part, frames early before contact, frames early after it]. At contact, frame S, they all agree.
const CH=[[['root','drop','sway','fr','fl','pr','pl','hw'],2.4,.4],[['lean','tw','rl'],1,.6],[['hr'],0,-.8],[['st'],-1.1,-2.4],[['hl','cf','cg'],-1.5,-2.6],[['nod','tl'],1.4,1.6]];
const kf=(L,t,S)=>{if(S===undefined)return at(L,t,KEYS,{});const o={};for(const [K,a,b] of CH)at(L,Math.max(0,t+(t<S?a*ss(0,S*.4,t)*ss(0,4.5,S-t):b*ss(0,5,t-S))),K,o);return o};
// one strike: coil, creep, step, whip, contact; then fall through, loop round and back up. If nothing was there, it drags the body with it.
function swing(f,t,w,step,lead,hit,thru,loop,miss,fall){const S=f.S,m=Bout.MV[f.act],a=m.a,e=S+a+m.r+(f.slip||0)+(f.lag||0);
 const K=[[0,B],[S*.42,w,'o'],[S*.6,w],[S-4.3,step],[S-1.8,lead,'i'],[S,hit,'o']];
 // abot goes straight out of the guard
 if(f.act==='abot')K.splice(1,4,[S*.5,w],[S-2.2,lead]);const lp=Math.min(18,m.r-5);
 return f.hit&&!f.slip?kf([...K,[S+a,hit],[S+a+7,thru,'o'],[S+a+Math.min(10,lp-2),thru],[S+a+lp,loop],[e,B]],t,S):kf([...K,[S+1,hit],[S+a+2,miss,'o'],[S+a+9,miss],[S+a+16,fall],[e+2,B]],t,S)}
// Everyone's own ready stance, taken from their design sheet.
// Both feet flat and wide, the back one turned out, the hips low and between them: that is what every drawing shows, and what a person can stand in.
const RD={jell:P({drop:.29,lean:10,hw:8,hr:[.42,1.04,.1],st:[.52,.84,-.1],cg:[.2,.12,.0],fr:[.4,0,.1],fl:[-.46,0,-.17],pl:0}),
 khelsy:P({root:.04,drop:.28,lean:19,hw:8,nod:-6,hr:[.54,1.0,.1],st:[.84,.54,-.08],cg:[.21,.06,-.03],fr:[.47,0,.1],fl:[-.62,0,-.16],pl:0}),
 jasmin:P({drop:.28,lean:8,hw:8,hr:[.36,1.36,.2],st:[-.42,.88,.18],cg:[.21,.1,-.02],fr:[.46,0,.1],fl:[-.52,0,-.17],pl:0}),
 cate:P({drop:.28,lean:7,hw:10,hr:[.42,1.12,.1],st:[.24,.97,-.05],cg:[.19,.15,-.05],fr:[.43,0,.1],fl:[-.48,0,-.17],pl:0}),
 jello:P({root:.04,drop:.34,lean:27,hw:8,nod:-11,hr:[.6,1.08,.08],st:[.86,.5,-.06],cg:[.21,.0,-.07],fr:[.5,0,.1],fl:[-.56,0,-.2],pl:0}),
 ceejay:P({root:.03,drop:.32,lean:25,hw:8,nod:-11,hr:[.5,.94,.12],st:[.9,.42,-.06],cg:[.2,-.02,-.05],fr:[.42,0,.1],fl:[-.46,0,-.16],pl:0}),
 carl:P({drop:.3,lean:9,hw:10,hr:[.52,1.14,.1],st:[.7,.71,-.08],cg:[.2,.05,.0],fr:[.5,0,.1],fl:[-.6,0,-.18],pl:0}),
 raf:P({root:.02,drop:.26,lean:15,hw:6,nod:-6,rl:3,hr:[.46,.96,.2],st:[.8,.55,.12],cg:[.24,.02,-.08],fr:[.42,0,.12],fl:[-.44,0,-.2],pl:0}),
 thirdy:P({drop:.22,lean:4,hw:8,hr:[.42,1.16,.08],st:[.4,.91,-.03],cg:[.2,.14,.0],fr:[.4,0,.09],fl:[-.42,0,-.14],pl:0}),
 mj:P({drop:.26,lean:6,hw:10,nod:-2,hr:[.48,1.06,.1],st:[.86,.5,-.1],cg:[.19,.1,.0],fr:[.43,0,.1],fl:[-.49,0,-.16],pl:0}),
 vj:P({root:.02,drop:.2,lean:13,hw:8,nod:-5,hr:[.52,1.1,.12],st:[.86,.5,-.06],cg:[.21,.05,-.03],fr:[.42,0,.12],fl:[-.48,0,-.18],pl:0})};
// Weight forward or back, on top of that stance.
const LEAN={fwd:{root:.1,lean:9,drop:.05,hr:[.05,-.02,0],pl:14},back:{root:-.14,lean:-11,drop:.07,hr:[-.14,.1,0]}},shift=(p,w,k)=>{const q=LEAN[k];if(w<.01)return p;p=mx(p,p,0);for(const n of ['root','lean','drop','pr','pl'])p[n]+=(q[n]||0)*w;p.pl=Math.max(0,p.pl);p.hr=p.hr.map((v,i)=>v+q.hr[i]*w);return p};
// Fatigue: the tip sags first, then the shoulders, and at the end a hand goes to the knee and the stick hangs
const Z1=P({root:.02,drop:.22,lean:21,tw:30,rl:4,nod:8,hr:[.38,1.02,.14],st:[.86,.42,-.1],hl:[.24,1.0,-.2],pl:8}),Z2=P({root:-.02,drop:.3,lean:42,tw:22,rl:7,nod:-4,hr:[.36,.74,.24],st:[.52,-.8,.06],hl:[.32,.68,-.12],fr:[.32,0,.12],fl:[-.32,0,-.18],pl:4});
let B=ID;const tire=f=>Math.max(0,Math.min(1,(62-f.st)/50));
function base(f){const w=f.sw||{fwd:0,back:0};let p=shift(shift(RD[f.who]||ID,w.fwd,'fwd'),w.back,'back');if(f.cam>0){p=mx(p,p,0);p.tw=-14;p.hw=10}const u=tire(f);return u<=0?p:u<.62?mx(p,Z1,u/.62*.9):mx(mx(p,Z1,.9),Z2,(u-.62)/.38*.92)}
function pose(f,t,G,i,time){B=base(f);const u=tire(f),p=pick(f,t,G,i,time);if(u>.05&&f.act!=='idle'){const g=f.act==='block'?.25:1;p.drop+=.045*u*g;p.lean+=7*u*g;p.nod+=6*u*g;p.hr=[p.hr[0]-.03*u,p.hr[1]-.07*u*g,p.hr[2]];p.hl=[p.hl[0],p.hl[1]-.1*u,p.hl[2]];p.cg=[p.cg[0],p.cg[1]-.09*u,p.cg[2]]}return p}
// feint: load, throw the hand and the front foot exactly as a real longjump does, hold it out for a blink, snatch it back
const FT=[[3.4,T.j0],[8,T.jd,'o'],[11.5,T.jd]],FE=[[3.4,T.e0],[7.5,T.e1,'o'],[11.5,T.e1]],burst=f=>f.real?FT:FE; // f.real: a rival who already knows this dash is meant shows it from the first frame
// The point just scored: who took it, what hit them, how hard. A longjump, a counter and the last point throw a fighter back.
const blow=(G,i)=>{const l=G.log[G.log.length-1];if(G.phase!=='halt'||G.why!=='point'||!l||l.by===i)return null;const m=l.by===2?'abot':l.m,a=l.by===2?'head':Bout.MV[m].at;return{at:a,hard:a==='head'&&l.by!==2&&(l.m==='longjump'||l.m==='extended'||l.cnt||!!G.end)}};
// how far that carries them, in metres back and up. Only the picture moves: the rules have already stopped the clock.
function knock(G,i,n){const b=blow(G,i);if(!b)return null;return b.hard?{back:1.35*(1-(1-C(n/34,0,1))**2.4),up:.17*Math.sin(Math.PI*C((n-1)/13,0,1)),slide:n<34,air:n<14}:{back:(b.at==='head'?.56:b.at==='hand'?.24:.2)*(1-(1-C(n/24,0,1))**2),up:0,slide:false}}
function hurt(b,f,n){if(b.hard)return kf([[0,T.h0],[2.5,T.z0,'o'],[10,T.z1],[15,T.z2,'o'],[33,T.z2],[46,T.h3],[60,T.h3]],n);
 if(b.at==='hand'){const p=kf([[0,T.x0],[7,T.x0],[18,T.x1],[60,T.x1]],n);if(n>18){const k=Math.max(0,1-(n-18)/34);p.hr=[p.hr[0],p.hr[1]+.05*Math.sin(n*1.5)*k,p.hr[2]];p.rl+=5*Math.sin(n*.5)*k;p.tl+=5*Math.sin(n*.5+1)*k}return p}
 if(b.at==='foot'){const p=kf([[0,T.y0],[8,T.y0],[20,T.y1],[60,T.y1]],n),h=Math.abs(Math.sin(n*.2))*(n<47?1:0);p.fl[1]+=.09*h;p.drop-=.1*h;p.pl+=14*h;p.fl[0]-=.02*(n%16);return p}
 const p=kf([[0,T.h0],[7,T.h1,'o'],[11,T.h1],[23,T.h2],[27,T.h2],[41,T.h3],[60,T.h3]],n);if(n>34){const k=ss(34,40,n)*(1-ss(50,60,n));p.tl+=11*Math.sin(n*.75)*k;p.tw+=4*Math.sin(n*.75)*k}return p}
// taking the point: each of them moves in their own way, and nobody freezes in a pose
function cheer(f,n,time,k){const p=mx(WN[f.who]||T.w0,ID,0),q=Math.sin(time*2.1),a=time*5.2,h=Math.abs(Math.sin(a))*k;p.drop+=.01*q;p.lean-=2*q;p.rl+=2.5*Math.sin(time*1.4);p.tl+=3*Math.sin(time*1.4+.8);
 const up=(d,g)=>{p.drop+=.03-.075*h*d;p.pr+=16*h*d;p.pl+=16*h*d;p.hl=[p.hl[0],p.hl[1]+g*h,p.hl[2]]};
 switch(f.who){case'khelsy':up(1,.1);p.st=[p.st[0],p.st[1]+.3*Math.sin(a)*k,p.st[2]];break;case'jell':up(1,.14);p.hl=[p.hl[0]+.05*Math.sin(a*2)*k,p.hl[1],p.hl[2]];break;case'jello':p.rl+=7*Math.sin(a*.5)*k;p.sway+=.05*Math.sin(a*.5)*k;up(.4,.05);break;case'vj':up(.7,.05);p.hr=[p.hr[0]+.05*Math.sin(a)*k,p.hr[1],p.hr[2]];break;case'ceejay':p.nod+=6*Math.sin(a*.8)*k;p.hl=[p.hl[0],p.hl[1]+.05*Math.sin(a*.8)*k,p.hl[2]];break;case'jasmin':{const w=a*.9;p.st=[p.st[0]*(1-k)+Math.cos(w)*k,p.st[1]*(1-k)+.25*k,p.st[2]*(1-k)+Math.sin(w)*k];up(.3,.04);break}case'raf':p.rl+=9*Math.sin(a*.7)*k;p.hr=[p.hr[0],p.hr[1]+.06*Math.sin(a)*k,p.hr[2]];up(1.1,.12);break;case'thirdy':p.nod+=14*Math.max(0,Math.sin(a*.35))*k;p.lean+=16*Math.max(0,Math.sin(a*.35))*k;break;case'mj':p.nod+=2*q*k;break;case'cate':p.st=[p.st[0]+.35*Math.sin(a*.6)*k,p.st[1],p.st[2]+.2*Math.cos(a*.6)*k]}return p}
function pick(f,t,G,i,time){const S=f.S||1,m=Bout.MV[f.act];
 if(G.phase==='halt'){const b=blow(G,i),n=G.pt+(t-f.t);if(b)return hurt(b,f,n);
  // the clock has stopped but the body hasn't: whoever landed it finishes the swing, and only then enjoys it
  t+=G.pt;if(G.why==='point'&&n>27){const c=cheer(f,n,time,1-ss(50,60,n));return n>40?c:mx(move(f,t,G,i,time,S,m),c,E.s((n-27)/13))}if(f.act!=='idle'&&m&&t>(S+(m.a||0)+(m.r||0)+(f.slip||0))&&m.a)return ready(f,G,i,time)}
 if(G.phase==='round'){const n=G.pt;return G.res[G.res.length-1].w===i?cheer(f,n,time,1-ss(84,108,n)):kf([[0,T.h3],[34,T.h3],[78,B]],n)}
 if(G.phase==='over'&&G.over.w>=0){const n=G.pt,q=Math.sin(time*2.1);if(G.over.w===i)return cheer(f,n,time,Math.max(0,1-n/150));const p=kf([[0,T.h3],[22,T.kd,'x'],[26,T.kd]],n);p.lean-=4*q;p.nod+=4*q;p.drop-=.012*q;return p}
 return move(f,t,G,i,time,S,m)}
// a tired strike: rear back, hang there shaking, then the ordinary move comes out of it
function move(f,t,G,i,time,S,m){const w=f.wu;if(!w||!Bout.ATK.includes(f.act))return move0(f,t,G,i,time,S,m);
 // a counter out of a backstep block: the weight rolls off the back foot, then the ordinary counter
 if(f.shift){const g={...f,S:f.S-w,lt:0};return t<=w?kf([[0,T.rb],[w*.45,T.r0,'s'],[w+.01,T.l0,'i']],t):move0(g,t-w,G,i,time,S-w,m)}
 const H=f.act==='abot'||f.act==='kamay'?T.hv:f.act==='bagsak'?T.hb:T.hd,s0=f.lt?kf([[0,B],...burst(f)],f.lt):B;
 if(t<=w){const p=kf([[0,s0],[w*.62,H,'s'],[w+.01,H]],t),q=ss(w*.4,w,t);p.hr=[p.hr[0],p.hr[1]+.022*Math.sin(time*46)*q,p.hr[2]];p.rl+=2.2*Math.sin(time*39)*q;return p}
 const g={...f,S:f.S-w,S1:f.S1-w,lt:0,skip:f.skip&&f.act==='dukot'};if(f.hx!==undefined)g.hx=f.hx-w;const p=move0(g,t-w,G,i,time,S-w,m);if(g.hx!==undefined&&f.hx===undefined)f.hx=g.hx+w;return mx(H,p,ss(0,(S-w)*.55,t-w))}
function move0(f,t,G,i,time,S,m){switch(f.act){
 case'abot':return swing(f,t,T.a0,T.a0,T.aL,T.a2,T.a3,T.a5,T.am,T.an);
 case'kamay':return swing(f,t,T.k0,T.k0,T.kL,T.k1,T.k3,T.k5,T.km,T.kn);
 case'dukot':if(f.skip)return swing(f,t,T.u0,T.u1,T.dL,T.d1,T.d3,T.d5,T.dm,T.dn);return swing(f,t,T.d0,T.d0,T.dL,T.d1,T.d3,T.d5,T.dm,T.dn);
 case'skip':return kf([[0,B],[2.2,T.s0,'o'],[6,T.s1,'o'],[9.5,T.s2,'i'],[15,T.s2],[20,B]],t);
 case'lunge':return kf([[0,B],...burst(f),[17,T.l1,'o'],[28,B]],t);
 case'longjump':return kf([...(f.lt?[[0,kf([[0,B],...burst(f)],f.lt)],...(f.real?[[S*(f.lt<7?.22:.08),T.jd,'o']]:[[S*.2,T.j0,'o'],[S*.38,T.jd]])]:[[0,f.skip?T.s2:T.l0],[S*.18,T.j0,'o'],[S*.36,T.jd]]),[S*.54,T.jx],[S*.7,T.j2,'o'],[S*.8,T.j2],[S-2,T.jc],[S,T.j3,'o'],[S+3,T.j3],[S+9,T.j4,'o'],[S+m.a+12,T.j4],[S+m.a+m.r*.7+(f.lag||0),T.j5],[S+m.a+m.r+(f.lag||0),B]],t);
 case'extended':{const s1=f.palo===2?f.S1:S,gp=m.gap+(f.gp||0),s2=s1+gp,L=f.lag||0,K=[[0,B],[s1*.3,T.wa,'o'],[s1*.55,T.wa],[s1*.72,T.wb,'i'],[s1-4.6,T.wc],[s1-3.4,T.wc],[s1,T.w1,'o']];
  if(f.hit&&f.palo<2)return kf([...K,[s1+3,T.w1],[s1+11,T.j4,'o'],[s1+15,T.j4],[s1+28,T.j5],[s1+40,B]],t,s1);
  K.push([s1+1.6,T.w1],[s1+gp*.3,T.w2,'l'],[s1+gp*.47,T.w3,'l'],[s2-4.6,T.w4,'l'],[s2-3.4,T.w4],[s2,T.w5,'o'],[s2+4,T.w5]);
  return t<s1+1.5?kf(K,t,s1):kf([...K.slice(-7),[s2+11,T.j4,'o'],[s2+15,T.j4],[s2+m.a+m.r*.7+L,T.j5],[s2+m.a+m.r+L,B]],t,s2)}
 case'bagsak':{const e=S+m.a,d=f.hit?(f.hx??=t):e-2,K=d<5?[[0,B],[d-1,T.b0,'o']]:[[0,B],[4,T.b0,'o'],[d-1,T.b0]],p=kf([...K,[d+2,T.b1,'i'],...(f.hit?[[d+6,T.b1],[d+12,T.b2],[d+18,T.b2]]:[[d+4,T.b1],[d+11,T.b3,'o'],[d+28,T.b3],[d+36,T.b4]]),[d+46,B]],t);if(t>4&&t<d-1){const q=time*7;p.drop+=.012*Math.sin(q);p.hr[1]+=.012*Math.sin(q+1);p.st[0]+=.07*Math.sin(q*.7)}return p}
 case'block':{if(f.slow&&!f.back&&!(f.jolt>0)){const w=f.slow;return guardIdle(kf([[0,T.b3],[w*.75,T.b4,'s'],[w+1.5,T.gs,'l'],[w+4,T.g0,'o'],[w+7,T.g0]],t),time,i)}if(f.back&&!(f.jolt>0))return guardIdle(kf([[0,T.r0],[4,T.rb,'o'],[13,T.rb],[22,T.g0]],t),time,i);if(f.skip)return f.jolt>0?mx(T.g4,T.g5,ss(0,7,f.jolt)):guardIdle(kf([[0,T.s1],[3,T.g3,'o'],[8,T.g4,'o'],[18,T.g4],[26,T.g5]],t),time,i);
  if(f.jolt>0)return f.jolt>7?mx(T.g0,T.g1,ss(12.5,9.5,f.jolt)):mx(T.g2,T.g1,ss(0,7,f.jolt));return guardIdle(kf([[0,B],[2,T.gs,'l'],[4,T.g0,'o'],[7,T.g0]],t),time,i)}
 case'bounce':if(f.bm==='longjump'||f.bm==='extended')return kf([[0,f.bm==='extended'?T.w5:T.j3],[4,T.jb,'o'],[11,T.jb],[20,T.q1],[30,B]],t,.01);return kf([[0,f.bm==='kamay'?T.k1:T.a2],[3.5,T.q0,'o'],[9,T.q0],[18,T.q1],[30,B]],t,.01);
 case'stun':if(f.skip)return kf([[0,T.g4],[2.5,T.g6,'o'],[6,T.g6],[10,T.g7,'o'],[14,T.g7],[20,T.g0]],t);return kf([[0,T.g0],[2,T.g1,'o'],[9,T.g1]],t);
 case'backstep':if(f.tuck){const w=f.slow,e=Bout.MV.backstep;return kf([[0,w?T.b3:B],...(w?[[w*.8,T.b4]]:[]),[w+1.6,T.fa,'o'],[w+3.4,T.fb,'o'],[w+e.out-1,T.fb],[w+e.tlen,B]],t)}if(f.slow){const w=f.slow,e=f.dbl?f.d2:w;return kf([[0,T.b3],[w*.8,T.b4,'s'],[w+3,T.r0,'o'],...(f.dbl?[[w+8,T.r0],[Math.max(w+9,e),T.r1,'o'],[e+3,T.r0,'o']]:[]),[e+8,T.r0],[e+12,T.r1,'o'],[e+14,T.r1],[e+19,B]],t)}if(f.dbl){const d=f.d2;return kf([[0,B],[3,T.r0,'o'],[8,T.r0],[Math.min(11,d),T.r1,'o'],[d+3,T.r0,'o'],[d+8,T.r0],[d+12,T.r1,'o'],[d+14,T.r1],[d+19,B]],t)}return kf([[0,B],[3,T.r0,'o'],[8,T.r0],[12,T.r1,'o'],[14,T.r1],[19,B]],t);
 case'sidestep':{const s=f.side,p=kf([[0,B],[4,T.v0,'o'],[12,T.r1],[21,B]],t),k=ss(0,4,t)*(1-ss(6,13,t)),l=ss(8,13,t)*(1-ss(14,21,t));p.rl+=s*(16*k-9*l);p.sway+=0;p.tl-=s*6*k;p.hw+=s*8*k;return p}}
 return ready(f,G,i,time)}
// a raised guard breathes and hunts for the strike; it isn't a statue
function guardIdle(p,time,i){const a=time*6+i*2;p.drop+=.01*Math.sin(a);p.hr=[p.hr[0]+.012*Math.sin(a*.7),p.hr[1]+.012*Math.sin(a+1),p.hr[2]+.014*Math.cos(a*.6)];p.st=[p.st[0]+.05*Math.sin(a*.8),p.st[1],p.st[2]+.05*Math.cos(a*.7)];p.tw+=2*Math.sin(a*.5);return p}
// Ready. The weight comes first: it drifts slowly from one leg to the other, and hips, shoulders and hands follow it. f.wt tells the stage
// where between the feet it should rest, and the stage keeps it there. Only now and then do they re-set the stance or move the free hand.
const hash=(n,s)=>{const v=Math.sin(n*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
const CG=[[0,0,0,0],[.02,.13,.0,0],[.03,-.13,.02,0],[.12,.06,-.05,0],[.0,.05,.03,0],[0,0,0,1]]; // chest, chin, belly, out in front, collar, swung behind (last one: how much)
const beat=(n,s)=>{const r=k=>hash(n,s+k);return{w:(r(2)-.5)*.07,b:(r(3)-.5)*.07,drop:(r(4)-.5)*.03,tw:(r(5)-.5)*7,hx:(r(7)-.5)*.08,hy:(r(8)-.5)*.13,sx:(r(9)-.5)*.4,sz:(r(10)-.5)*.26,cg:CG[Math.floor(r(11)*5.6)]}};
const drift=a=>.55*Math.sin(a)+.3*Math.sin(a*1.73+1.3)+.15*Math.sin(a*2.9+4); // never repeats, never jerks
// what each rival gives away just before their favourite attack. Big enough to catch if you are looking, gone if you are not
function sign(f,p,k){const n=f.tell,add=(hr,st)=>{p.hr=p.hr.map((v,j)=>v+hr[j]*k);if(st)p.st=p.st.map((v,j)=>v+(st[j]-v)*k)};switch(f.who){
 case'ceejay':{const h=Math.abs(Math.sin(n*.42));p.drop+=(.07-.2*h)*k;p.pr+=20*h*k;p.pl+=20*h*k;break}
 case'raf':p.rl-=20*k;p.lean+=24*k;p.drop+=.13*k;p.tw+=14*k;p.nod-=14*k;add([-.05,-.1,.06]);break;
 case'thirdy':p.drop+=(.07-p.drop)*k;p.lean+=(-5-p.lean)*k;p.nod-=4*k;add([.02,.16,0],[.02,.99,.02]);break;
 case'cate':add([.06,-.42,.04],[.62,-.76,.1]);p.lean+=6*k;break;
 case'jasmin':{const a=n*.55;add([0,.12,.06],[Math.cos(a)*.8,.35,Math.sin(a)*.8]);break}
 case'jell':p.drop+=.14*k;p.lean-=13*k;p.root-=.13*k;p.rl+=6*k;add([-.1,-.1,.06]);break;
 case'jello':p.nod+=26*k;p.lean+=9*k;p.drop+=.03*k;break;
 case'mj':p.cf*=1-k;p.hl=[-.5*k+p.hl[0]*(1-k),1.72*k+p.hl[1]*(1-k),-.36*k+p.hl[2]*(1-k)];p.lean-=4*k;break;
 case'khelsy':p.drop-=.13*k;p.pr+=24*k;p.pl+=26*k;p.lean+=5*k;add([0,.08,0]);break;
 case'carl':p.nod-=27*k;p.lean-=7*k;p.drop-=.03*k;break;
 case'vj':p.tw-=26*k;p.rl+=9*k;p.hw+=8*k;add([-.24,.06,.16]);break}}
function ready(f,G,i,time){const br=tire(f),Y=WAY[f.who]||ID0,p=mx(B,B,0),calm=1-.7*(f.cm||0),o=G.f[1-i],D=Math.hypot(o.x-f.x,o.z-f.z),near=1-ss(2.7,4.1,D),wk=f.wk||0,k=(1-br*.75)*calm*(1-.8*wk),s0=(f.who||'').length*3+i*7;
 const a=time*Y.rate+i*2.2,per=9/(Y.rate+.8),ph=time/per+i*.37,n=Math.floor(ph),u=E.s(C((ph-n)/.4,0,1)),A=beat(n-1,s0),N=beat(n,s0),l=q=>(A[q]+(N[q]-A[q])*u)*k;
 // some moments they bounce, some moments they sit still and look
 const live=.45+.55*ss(-.35,.5,drift(time*.55+i*3)),hp=Y.hop**.6*(1-br*.85)*calm*live,cc=Y.circ**.5*(1-br*.6)*calm*(.6+.4*live),wt=drift(a*.36)*(.6+.4*Y.sway**.5)*k,b1=Math.sin(a*1.5);
 f.wt=.49+.03*wt+.03*near+(f.sw?.1*f.sw.fwd-.11*f.sw.back:0);
 // never narrower than the hips can stand on
 p.fr=[p.fr[0]+l('w'),p.fr[1],p.fr[2]];p.fl=[p.fl[0]-l('b'),p.fl[1],p.fl[2]];{const g=.7-(p.fr[0]-p.fl[0]);if(g>0){p.fr[0]+=g*.45;p.fl[0]-=g*.55}}
 p.drop+=l('drop')+.017*hp*b1-.004;p.tw+=l('tw')+4*wt;p.hw-=l('tw')*.4+3*wt;p.rl+=1.6*wt;p.tl-=1.2*wt;p.lean+=(2+2*wt)*near*calm+.7*b1*hp;p.nod-=.7*b1*hp+1.5*wt*near;
 // the stick hand circles, and the tip runs ahead of it
 const w=a*.62,cx=drift(w+1.6),cy=drift(w);p.hr=[p.hr[0]+(.03*cx*cc+l('hx'))*(1-.4*near)+.04*near*calm,p.hr[1]+(.042*cy*cc+l('hy'))*(1-.3*near)+.012*b1*hp,p.hr[2]+.025*drift(w*.6)*cc];p.st=[p.st[0]+.14*cc*drift(w+1.1)+l('sx')*(1-.5*near)+.2*near*calm,p.st[1]+.04*cc*cy,p.st[2]+.14*cc*drift(w+2.7)+l('sz')*(1-.6*near)];
 {const g=j=>A.cg[j]+(N.cg[j]-A.cg[j])*u,c=Y.sway**.5*(1-br*.7)*calm,z=g(3)*k;p.cg=[p.cg[0]+g(0)*k+.012*c*drift(a*.5),p.cg[1]+g(1)*k+.014*c*drift(a*.6+2),p.cg[2]+g(2)*k+.012*c*drift(a*.45+4)];if(f.shot)p.cg=[p.cg[0],Math.min(p.cg[1],-.07),p.cg[2]];if(z>.01&&p.cf>.5){p.hl=[-.24+.03*drift(a*.5),1.04+.03*drift(a*.7),-.44];p.cf*=1-z}else p.hl=[p.hl[0]-.01*drift(a*.5),p.hl[1]+.014*b1*hp,p.hl[2]]}
 // a stick chambered over the shoulder comes down for the portrait, or it hides the face
 if(f.shot&&f.who==='jasmin'){p.hr=[.3,.95,.3];p.st=[.62,.5,.4]}
 // they watch each other: when the other one moves, this one twitches back, sits down and gets the free hand up
 const th=(f.th||0)*(1-br*.6);if(th>.01){f.wt-=.06*th;p.lean-=4*th;p.drop+=.06*th;p.rl+=2*th;p.nod+=3*th;p.hr=[p.hr[0]-.1*th,p.hr[1]+.08*th,p.hr[2]+.03*th];p.cg=[p.cg[0]+.03*th,p.cg[1]+(.16-p.cg[1])*.7*th,p.cg[2]];}
 if(f.tell>0)sign(f,p,ss(0,7,f.tell));
 // heavy breathing lifts and drops the whole upper body
 if(br>0){const q=Math.sin(time*(4.6+br*2.4)+i);p.lean-=br*6*q;p.drop-=br*.026*q;p.hl[1]+=br*.02*q;p.hr[1]+=br*.035*q;p.nod+=br*5*q}
 // footwork: the foot on the mat stays where it was put while the hips travel over it, then it's picked up and placed again
 const v0=f.wk||0;if(v0>.02){const D=f.wd||1,q=f.step/.42,ft=o=>{const u=((q+o)%1+1)%1;if(u<.6)return[D*(.126-.252*u/.6),0,0];const v=(u-.6)/.4,e=v*v*(3-2*v);return[D*(-.126+.252*e),.075*Math.sin(Math.PI*v),Math.sin(Math.PI*v)*(D>0?1:-.6)]},a1=ft(0),b1=ft(.5),w=v0;p.fr=[p.fr[0]*(1-(D<0?.16:.04)*w)+a1[0]*w,p.fr[1]+a1[1]*w,p.fr[2]];p.pr+=(-18*a1[2])*w;p.fl=[p.fl[0]*(1-.2*w)+b1[0]*w,p.fl[1]+b1[1]*w,p.fl[2]];p.pl+=28*Math.max(0,b1[2])*w;const c=Math.cos(q*12.566),s=Math.sin(q*6.283);p.drop+=(.02+.02*c)*w;p.sway+=.014*s*w;p.rl+=4*s*w;p.hw+=7*s*w;p.tw-=5*s*w;p.lean+=5*D*w;p.nod-=2.4*c*w}
 // walking round them: the same steps, sideways. The outside foot goes first, the other closes up behind it, and they never cross
 const l0=f.wl||0;if(l0>.02){const D=f.ld||1,q=f.step/.42,ft=o=>{const u=((q+o)%1+1)%1;if(u<.6)return[D*(.126-.252*u/.6),0];const v=(u-.6)/.4;return[D*(-.126+.252*v*v*(3-2*v)),.07*Math.sin(Math.PI*v)]},a1=ft(0),b1=ft(.5),c=Math.cos(q*12.566);p.fr=[p.fr[0]*(1-.14*l0),p.fr[1]+a1[1]*l0,p.fr[2]+a1[0]*l0];p.fl=[p.fl[0]*(1-.28*l0),p.fl[1]+b1[1]*l0,p.fl[2]+b1[0]*l0];p.pr+=120*a1[1]*l0;p.pl+=200*b1[1]*l0;p.drop+=(.03+.018*c)*l0;p.rl+=D*4.5*l0;p.tl-=D*2.5*l0;p.hw+=D*7*l0;p.lean+=3*l0;p.nod-=2*c*l0}
 return p}
return{ID,T,RD,WN,pose,mx,tire,knock,P,KEYS}})();
