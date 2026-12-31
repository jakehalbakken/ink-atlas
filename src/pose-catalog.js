// Poses and motion loops for the MakeHuman rig (pose.js), after v47's catalog.
// Rotations are quaternions on world axes, applied in the parent's frame. Big arm
// movements are shared along clavicle, shoulder and upper arm so the shoulder keeps
// its volume. The lowest foot stays on the floor (pose-view.js); a seated pose has no chair.
import {axisAngle,boneWeightSum,createRestRig,POSE_BONES,poseTransforms,skinPose} from './pose.js';
const AX={x:[1,0,0],y:[0,1,0],z:[0,0,1]};
const axisOf=a=>typeof a==='string'?AX[a]:a;
const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
// angles: bone -> list of [axis, radians], applied left to right.
const pack=angles=>Object.fromEntries(Object.entries(angles).map(([bone,list])=>[bone,list.reduce((q,[axis,value])=>mul(axisAngle(axisOf(axis),value),q),[0,0,0,1])]));
const add=(out,bone,axis,value)=>{if(value)(out[bone]||(out[bone]=[])).push([axis,value]);return out;};
// The arm moves the way a real one can. The elbow only hinges, on its own axis, so the
// crease and the biceps stay on the inside of the bend. To bring a forearm up beside the
// head (curl) the upper arm turns outward first, as in a biceps flex, rather than the
// elbow bending sideways. The forearm can turn the palm up (palm) and the hand can close
// into a fist (fist, 0..1). Axes come from the rest skeleton, so they fit every body.
let REST=null;
const restRig=()=>REST||(REST=createRestRig({}));
const restJointOf=(name,end='head',rig=restRig())=>{const J=rig.joints,b=POSE_BONES.find(x=>x.name===name),k=b[end]*3;return [J[k],J[k+1],J[k+2]];};
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vunit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};
const AXES=new WeakMap();
function armAxes(side,rig=restRig()){
 const cache=AXES.get(rig)||(AXES.set(rig,{}),AXES.get(rig));if(cache[side])return cache[side];
 const restJoint=(name,end='head')=>restJointOf(name,end,rig);
 const sh=restJoint('upperarm01.'+side),el=restJoint('lowerarm01.'+side),wr=restJoint('wrist.'+side);
 const upper=vunit(vsub(el,sh)),fore=vunit(vsub(wr,el)),hinge=vunit(vcross(upper,fore));
 // the palm faces where the fingers curl to: across the knuckles, then square to the fingers
 const across=vunit(vsub(restJoint('finger2-1.'+side),restJoint('finger5-1.'+side))),fingers=vunit(vsub(restJoint('finger3-3.'+side,'tail'),restJoint('finger3-1.'+side)));
 let palmN=vunit(vcross(fingers,across));
 // the thumb sits on the palm side of the hand
 if(vdot(palmN,vsub(restJoint('finger1-3.'+side,'tail'),restJoint('finger3-1.'+side)))<0)palmN=palmN.map(x=>-x);
 const s=side==='L'?1:-1,thumbTip=restJoint('finger1-3.'+side,'tail');
 // supination turns the thumb outward when the arm hangs
 const turn=vcross(fore,vsub(thumbTip,el));const sup=Math.sign(turn[0]*s)||1;
 const finger=[];
 for(const f of [2,3,4,5])for(const k of [1,2,3]){const name=`finger${f}-${k}.${side}`,d=vunit(vsub(restJoint(name,'tail'),restJoint(name)));let ax=vunit(vcross(d,palmN));finger.push({name,axis:ax,k});}
 // the thumb closes over the middle of the index and middle fingers
 const fistRot={};for(const f of finger)fistRot[f.name]=axisAngle(f.axis,[0,1.45,1.6,1.05][f.k]);
 const T=poseTransforms(rig,fistRot),bi=Object.fromEntries(POSE_BONES.map((b,i)=>[b.name,i]));
 const posed=(name,end)=>{const t=T[bi[name]],p=restJoint(name,end),[x,y,z]=p,[a,b,c,w]=t.q,tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);return [x+w*tx+b*tz-c*ty+t.t[0],y+w*ty+c*tx-a*tz+t.t[1],z+w*tz+a*ty-b*tx+t.t[2]];};
 const mid=n=>{const a=posed(n,'head'),b=posed(n,'tail');return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];};
 const target=mid('finger2-2.'+side).map((x,i)=>(x+mid('finger3-2.'+side)[i])/2);
 const tb=restJoint('finger1-1.'+side),td=vunit(vsub(restJoint('finger1-3.'+side,'tail'),tb)),tt=vunit(vsub(target,tb));
 const d2=vunit(vsub(restJoint('finger1-2.'+side,'tail'),restJoint('finger1-2.'+side))),tp=vunit(vsub(tt,d2.map(x=>x*vdot(tt,d2))));
 const thumb={dir:td,swingAxis:vunit(vcross(td,tt)),swing:Math.acos(Math.min(1,vdot(td,tt))),bend:vunit(vcross(d2,tp))};
 // the rest skeleton holds the elbow bent forward (about 47 degrees); straight undoes it
 const bend=Math.acos(Math.min(1,Math.max(-1,vdot(upper,fore))));
 return cache[side]={upper,fore,hinge,palmN,sup,finger,thumb,bend};
}
const smooth01=x=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t);};
// lift: arm out to the side and up (0.75 is about level). reach: forward (+) or back (-).
// elbow: bend the forearm forward. curl: bend the forearm up, for a raised arm.
// hang: bring the arm in to the side first (1 = straight down), so a reach goes forward
// rather than forward and out. palm: turn the palm up/forward (radians). fist: 0..1.
// straight: 0..1 of the rest skeleton's own elbow bend taken out, so 1 is a fully straight arm.
const arm=(side,{lift=0,reach=0,elbow=0,curl=0,hang=0,palm=0,fist=0,inward=0,straight=0,smoothLift=false,rig}={},out={})=>{
 const s=side==='L'?1:-1,A=armAxes(side,rig);lift-=.75*hang;
 // outward turn of the upper arm first (rest frame), split over its two bones, most of it on the lower one so
 // the skin by the shoulder keeps still and a flexed biceps rounds out (2026-12-30: an even split left a dent there)
 const outward=s*(inward-(Math.PI/2)*smooth01(curl/.5));
 add(out,'upperarm01.'+side,A.upper,outward*.2);add(out,'upperarm02.'+side,A.upper,outward*.8);
 const share=(bone,f)=>{add(out,bone,'z',s*lift*f);add(out,bone,'x',-reach*f);};
 // Ease the shoulder into an overhead lift from the start of a press (0.82)
 // to 1.1 radians. Stills keep their original split. The shares add to one.
 const high=smoothLift?smooth01((lift-.82)/.28):lift>.9?1:0,low=1-high;
 share('clavicle.'+side,.12*high);share('shoulder01.'+side,.08*low+.16*high);share('upperarm01.'+side,.92*low+.72*high);
 add(out,'lowerarm01.'+side,A.hinge,elbow+curl-A.bend*straight);
 add(out,'lowerarm02.'+side,A.fore,A.sup*palm);
 if(fist){
  for(const f of A.finger)add(out,f.name,f.axis,fist*[0,1.45,1.6,1.05][f.k]);
  add(out,'finger1-1.'+side,A.thumb.dir,s*.35*fist);add(out,'finger1-1.'+side,A.thumb.swingAxis,.4*A.thumb.swing*fist);
  add(out,'finger1-2.'+side,A.thumb.bend,.3*fist);add(out,'finger1-3.'+side,A.thumb.bend,.9*fist);
 }
 return out;
};
const both=(o)=>arm('R',o,arm('L',o));
const spine=(out,{turn=0,bend=0,side=0}={})=>{for(const [b,f] of [['spine04',.2],['spine03',.4],['spine02',.4]]){add(out,b,'y',turn*f);add(out,b,'x',bend*f);add(out,b,'z',side*f);}return out;};
// The foot stays level with the floor unless told otherwise (ankle), so a squat stands
// on flat feet rather than on its toes.
const leg=(side,hip=0,knee=0,out={},ankle=hip-knee)=>{add(out,'upperleg01.'+side,'x',-hip);add(out,'lowerleg01.'+side,'x',knee);add(out,'foot.'+side,'x',ankle);return out;};
const merge=(...parts)=>{const out={};for(const p of parts)for(const [b,l] of Object.entries(p))(out[b]||(out[b]=[])).push(...l);return out;};

const still=(group,label,angles,fit)=>({group,label,angles,fit});
// a pose that fits the body it is shown on (fit(rig) -> angles), for the exact straight elbow
const fitted=(group,label,opts)=>still(group,label,both(opts),(rig)=>both({...opts,rig}));
export const STRAIGHT_DOWN=Object.freeze({lift:-.45,straight:1}),STRAIGHT_OUT=Object.freeze({lift:.85,straight:1}),PALMS_FORWARD=1.2;
// Arms relaxed at the sides: the upper arm hangs straight down, the elbow keeps a small natural
// bend so the forearm comes a little forward, palms to the thighs, fingers loosely curled. How far
// in the arm can hang depends on the body: it comes down as far as it can while the forearm and
// hand still clear the hip and thigh by a finger's width (RELAXED_GAP), as a real arm would.
export const RELAXED=Object.freeze({straight:1,elbow:.28,fist:.12}),RELAXED_GAP=.015,RELAXED_LIFT=Object.freeze([-.72,-.3]);
let FORE=null;
const foreSets=()=>FORE||(FORE=(()=>{const n=POSE_BONES.map(b=>b.name),w=re=>boneWeightSum(n.filter(x=>re.test(x)));return {fore:w(/^(lowerarm|wrist|finger|metacarpal).*\.L$/),arm:w(/^(upperarm|lowerarm|wrist|finger|metacarpal|shoulder|clavicle)/)};})());
// nearest the left forearm and hand come to the standing body (units), with the arms at this lift
export function relaxedGap(rig,lift){
 const {fore,arm:near}=foreSets(),R=rig.positions,n=Math.min(fore.length,R.length/3),el=restJointOf('lowerarm01.L','head',rig)[1];
 const body=[];for(let v=0;v<n;v++)if(near[v]<.05&&R[v*3]>.02&&R[v*3+1]<el+.02)body.push(v);
 const P=skinPose(rig,pack(arm('L',{...RELAXED,lift,rig}))).positions,fv=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let v=0;v<n;v++)if(fore[v]>.5){fv.push(v);for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[v*3+k]);hi[k]=Math.max(hi[k],P[v*3+k]);}}
 // only the skin within reach of the forearm and hand can be the nearest
 const m=.06,close=body.filter(b=>R[b*3]>lo[0]-m&&R[b*3]<hi[0]+m&&R[b*3+1]>lo[1]-m&&R[b*3+1]<hi[1]+m&&R[b*3+2]>lo[2]-m&&R[b*3+2]<hi[2]+m);
 let g=m*m;
 for(const v of fv){const x=P[v*3],y=P[v*3+1],z=P[v*3+2];for(const b of close){const dx=x-R[b*3],dy=y-R[b*3+1],dz=z-R[b*3+2],d=dx*dx+dy*dy+dz*dz;if(d<g)g=d;}}
 return Math.sqrt(g);
}
const LIFTS=new WeakMap();
export function relaxedLift(rig){
 if(!rig||!rig.positions)return -.6;
 const key=rig.joints||rig;if(LIFTS.has(key))return LIFTS.get(key);
 let [lo,hi]=RELAXED_LIFT,out=hi;
 if(relaxedGap(rig,lo)>=RELAXED_GAP)out=lo;
 else if(relaxedGap(rig,hi)<RELAXED_GAP)out=hi;
 else{for(let i=0;i<6;i++){const m=(lo+hi)/2;if(relaxedGap(rig,m)>=RELAXED_GAP)hi=m;else lo=m;}out=hi;}
 LIFTS.set(key,out);return out;
}
// Rest the hands over the thighs. The upper arms turn inward and the forearms
// turn the palms down. Adjust elbow flexion for this body's arm and leg sizes.
function seatedAngles(rig,elbow){
 const arms=both({hang:.48,reach:.17,elbow,inward:.48,palm:-1.3,fist:.06,rig});
 return merge(leg('L',1.5,1.5),leg('R',1.5,1.5),spine({},{bend:.16}),arms,{'wrist.L':[['x',-.22]],'wrist.R':[['x',-.22]]});
}
const SEATED=new WeakMap();
function fitSeated(rig){
 const key=rig.joints;if(SEATED.has(key))return SEATED.get(key);
 const {fore}=foreSets(),leg=boneWeightSum(['upperleg01.L','upperleg02.L']),armSkin=[],thigh=[];
 for(let v=0;v<fore.length;v++){if(fore[v]>.5)armSkin.push(3*v);if(leg[v]>.5)thigh.push(3*v);}
 // Both sides use the same bend. Check the height of the skin underneath
 // the hand and forearm within one mesh spacing, leaving 3 mm of clearance.
 // The thigh skin goes into 16 mm cells across the floor plan, so each arm vertex looks only at
 // its own and the eight next cells (the whole fit was up to a third of a second a shape, which
 // stalled the Weight slider while seated).
 const C=.016,clear=elbow=>{
  const P=skinPose(rig,pack(seatedAngles(rig,elbow))).positions,grid=new Map(),cell=(x,z)=>(Math.floor(x/C)+4096)*8192+Math.floor(z/C)+4096;
  for(const j of thigh){const k=cell(P[j],P[j+2]);let b=grid.get(k);if(!b)grid.set(k,b=[]);b.push(j);}
  for(const i of armSkin){
   const k=cell(P[i],P[i+2]);
   for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
    const b=grid.get(k+dx*8192+dz);if(!b)continue;
    for(const j of b){if(P[i+1]>=P[j+1]+.003)continue;const x=P[i]-P[j],z=P[i+2]-P[j+2];if(x*x+z*z<C*C)return false;}
   }
  }
  return true;
 };
 let lo=.25,hi=1.25;
 for(let i=0;i<7;i++){const mid=(lo+hi)/2;if(clear(mid))hi=mid;else lo=mid;}
 const angles=seatedAngles(rig,hi);SEATED.set(key,angles);return angles;
}
export const POSE_GROUPS=Object.freeze(['Standing','Straight arms','Arms','One arm','Torso','Legs']);
export const POSE_CATALOG=Object.freeze({
 neutral:still('Standing','Standing',{}),
 // Elbows fully straight, for laying out a whole arm piece. Down keeps a hand's width from
 // the hips; Out is level with the shoulders; Palms forward turns the inner arm to the camera.
 straightDown:fitted('Straight arms','Arms straight down',STRAIGHT_DOWN),
 straightOut:fitted('Straight arms','Arms straight out',STRAIGHT_OUT),
 straightPalms:fitted('Straight arms','Palms forward',{...STRAIGHT_DOWN,palm:PALMS_FORWARD}),
 relaxedSides:still('Straight arms','Arms relaxed at sides',both({...RELAXED,lift:-.6}),(rig)=>both({...RELAXED,lift:relaxedLift(rig),rig})),
 armsLifted:still('Arms','Arms out to the sides',both({lift:.78})),
 raisedBoth:still('Arms','Arms overhead',both({lift:2.15,elbow:.1})),
 doubleBiceps:still('Arms','Double biceps',both({lift:.9,curl:.95,palm:1.3,fist:1})),
 reachForward:still('Arms','Arms forward',both({hang:1,reach:1.05,elbow:.1})),
 openArms:still('Arms','Open arms',both({lift:.7,reach:-.35})),
 guard:still('Arms','Boxing guard',both({hang:.85,reach:.6,elbow:1.55,palm:1.1,fist:1})),
 chestOpener:still('Arms','Chest opener',both({lift:.35,reach:-.55})),
 elbow:still('One arm','Left elbow bent',arm('L',{hang:.7,elbow:1.2})),
 raised:still('One arm','Left arm to the side',arm('L',{lift:.78})),
 overheadLeft:still('One arm','Left arm overhead',arm('L',{lift:2.15,elbow:.1})),
 leftForward:still('One arm','Left arm forward',arm('L',{hang:1,reach:1.05,elbow:.1})),
 leftBehind:still('One arm','Left arm behind',arm('L',{hang:.8,reach:-.95})),
 leftBiceps:still('One arm','Left biceps flexed',arm('L',{lift:.9,curl:.95,palm:1.3,fist:1})),
 rightElbow:still('One arm','Right elbow bent',arm('R',{hang:.7,elbow:1.2})),
 rightLateral:still('One arm','Right arm to the side',arm('R',{lift:.78})),
 overheadRight:still('One arm','Right arm overhead',arm('R',{lift:2.15,elbow:.1})),
 rightForward:still('One arm','Right arm forward',arm('R',{hang:1,reach:1.05,elbow:.1})),
 rightBehind:still('One arm','Right arm behind',arm('R',{hang:.8,reach:-.95})),
 rightBiceps:still('One arm','Right biceps flexed',arm('R',{lift:.9,curl:.95,palm:1.3,fist:1})),
 twist:still('Torso','Turn left',spine({},{turn:.5})),
 turnRight:still('Torso','Turn right',spine({},{turn:-.5})),
 sideReach:still('Torso','Side reach',spine(arm('L',{lift:2.15}),{side:-.3})),
 hinge:still('Torso','Bend forward',spine({},{bend:.65})),
 kneeLeft:still('Legs','Left knee up',leg('L',1.2,1.4)),
 kneeRight:still('Legs','Right knee up',leg('R',1.2,1.4)),
 squat:still('Legs','Squat',merge(leg('L',1.45,1.8),leg('R',1.45,1.8),spine({},{bend:.62}),both({hang:1,reach:1.05,elbow:.15}))),
 seated:still('Legs','Seated',seatedAngles(restRig(),.62),fitSeated),
 stride:still('Legs','Stride',merge(leg('L',.42,.15),leg('R',-.3,.35))),
});
// rig: the rest rig of the body on screen, so a fitted pose (straight arms) is exact for that shape
export function catalogRotations(key,rig){const preset=POSE_CATALOG[key];if(!preset)throw new Error('Unknown pose study');return pack(rig&&preset.fit?preset.fit(rig):preset.angles);}
export const MOTION_CATALOG=Object.freeze({
 elbow:{label:'Biceps curl',duration:2.5},reach:{label:'Reach and return',duration:2.7},turn:{label:'Torso turns',duration:3.8},
 lateral:{label:'Lateral raise',duration:2.8},press:{label:'Overhead press',duration:3},wave:{label:'Wave',duration:2.5},
 warmup:{label:'Arm warm-up',duration:2.8},swing:{label:'Arm swing',duration:2.4},chest:{label:'Chest opening',duration:3.2},
 punches:{label:'Punches',duration:2.8},jacks:{label:'Jumping jack arms',duration:2.1},
 hinge:{label:'Bend and return',duration:3.3},squat:{label:'Squat and stand',duration:3.6},sitStand:{label:'Sit and stand',duration:4.8},
 march:{label:'March in place',duration:2.8},walk:{label:'Walk in place',duration:2.3},stretch:{label:'Slow stretch',duration:5.8}
});
export function catalogMotionRotations(kind,phase){
 if(!MOTION_CATALOG[kind]||!Number.isFinite(phase))throw new Error('Invalid motion study');
 const p=((phase%1)+1)%1,cycle=(1-Math.cos(p*Math.PI*2))/2,wave=Math.sin(p*Math.PI*2),pos=Math.max(0,wave),neg=Math.max(0,-wave);
 let a;
 switch(kind){
  case'elbow':a=both({hang:.7,elbow:1.6*cycle,palm:1.1,fist:.85});break;
  case'reach':a=both({hang:cycle,reach:1.05*cycle,elbow:.1*cycle});break;
  case'turn':a=spine({},{turn:.5*wave});break;
  case'lateral':a=both({lift:.78*cycle});break;
  case'press':a=both({lift:.82+1.3*cycle,curl:1.45*(1-cycle),smoothLift:true});break;
  case'wave':a=arm('L',{lift:.82,curl:1.2+.45*wave});break;
  case'warmup':a=both({lift:.78*cycle,curl:1.2*cycle});break;
  case'swing':a=merge(arm('L',{hang:.7,reach:.6*wave}),arm('R',{hang:.7,reach:-.6*wave}));break;
  case'chest':a=both({lift:.35*cycle,reach:-.55*cycle});break;
  case'punches':a=merge(arm('L',{hang:.85+.15*pos,reach:.5+.55*pos,elbow:1.55*(1-pos),palm:-.3-.9*pos,fist:1}),arm('R',{hang:.85+.15*neg,reach:.5+.55*neg,elbow:1.55*(1-neg),palm:-.3-.9*neg,fist:1}));break;
  case'jacks':a=both({lift:2.15*cycle,smoothLift:true});break;
  case'hinge':a=spine({},{bend:.65*cycle});break;
  case'squat':a=merge(leg('L',1.45*cycle,1.8*cycle),leg('R',1.45*cycle,1.8*cycle),spine({},{bend:.62*cycle}),both({hang:1,reach:1.05*cycle,elbow:.15*cycle}));break;
  case'sitStand':a=merge(leg('L',1.5*cycle,1.5*cycle),leg('R',1.5*cycle,1.5*cycle),spine({},{bend:.08*cycle}),both({hang:cycle,reach:.25*cycle,elbow:.9*cycle}));break;
  case'march':a=merge(leg('L',1.1*pos,1.3*pos),leg('R',1.1*neg,1.3*neg),arm('L',{hang:.7,reach:-.45*wave}),arm('R',{hang:.7,reach:.45*wave}));break;
  case'walk':a=merge(leg('L',.42*wave,.2+.35*neg),leg('R',-.42*wave,.2+.35*pos),arm('L',{hang:.7,reach:-.4*wave}),arm('R',{hang:.7,reach:.4*wave}));break;
  case'stretch':a=p<.5?both({lift:2.15*cycle,smoothLift:true}):merge(both({lift:2.15*cycle,smoothLift:true}),spine({},{side:.3*Math.sin((p-.5)*Math.PI*4)}));break;
 }
 return pack(a);
}
// Mirror selfie (How I see it): one hand holds a phone up in front of the chest or the face, the
// other arm hangs. Only for looking, like every pose; worked out on the body it is shown on.
export function selfieRotations(side='R',high=false,rig){
 const o=high?SELFIE_FACE:SELFIE_CHEST;
 const other=side==='R'?'L':'R';
 return pack({...(rig&&rig.joints?arm(other,{...STRAIGHT_DOWN,rig}):{}),...arm(side,{...o,rig})});
}
export const SELFIE_CHEST=Object.freeze({hang:1,reach:.2,elbow:1,palm:.6,fist:.45}),SELFIE_FACE=Object.freeze({hang:1,reach:.5,elbow:1.3,palm:.6,fist:.45});
// For fitting the body to a 3D scan (scan-fit.js): each arm out by lift (radians on the rest
// skeleton's own angle, as above) and straight 0..1, and each leg out to the side by spread
// (radians), so the body can stand the way the person stood for the scan.
export function stanceRotations({L={},R={},legL=0,legR=0}={},rig){
 const a=arm('R',{...R,rig},arm('L',{...L,rig}));
 add(a,'upperleg01.L','z',legL);add(a,'upperleg01.R','z',-legR);
 return pack(a);
}
