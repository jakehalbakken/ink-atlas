import fs from 'node:fs';import * as L from './lib.mjs';
const OUT=process.env.OUT||'out';
fs.mkdirSync(OUT,{recursive:true});const {W,H,createRestRig,skinPose,raster,look,at,normals,unrolls,catalogRotations,selfieRotations,J,INDEX,dump,dot,unit,sub,add,mul,CM,COUNTS}=L;
export const TRUE=process.env.PERSON?JSON.parse(process.env.PERSON):{figure:'male',muscle:.62,weight:.42,fit:{shoulders:.4,upperArmSize:.35,foreArmSize:.3,waist:-.3,legLen:0,thighLen:.25,calfSize:-.3,chest:.3,foreArmLen:.3}};
const rig=createRestRig(TRUE),U=unrolls(rig),RP=rig.positions,RN=normals(RP);
// tattoos, in the real person's own skin coordinates (metres)
const circ=(x,y,r)=>{const d=Math.hypot(x,y)/r,a=Math.atan2(y,x);if(d>1)return 0;return d>.86||(d>.35&&d<.45)||(Math.sin(a*8+d*6)>.35&&d>.45&&d<.86)||(d<.18)||(a>0&&a<.5&&d<.86)?1:0;};
const band=(u,s,half)=>{ // u angle -pi..pi, s metres from the band's middle; different motif at each angle
  if(Math.abs(s)>half)return 0;if(Math.abs(s)>half*.88)return 1;const k=Math.floor((u+Math.PI)/(Math.PI/5)),f=((u+Math.PI)/(Math.PI/5))%1-.5,y=s/half;
  switch(((k%10)+10)%10){case 0:return Math.hypot(f*1.4,y)<.5?1:0;case 1:return Math.abs(f)<.12?1:0;case 2:return Math.abs(f-y*.5)<.13?1:0;case 3:return Math.abs(f)+Math.abs(y)<.5&&Math.abs(f)+Math.abs(y)>.3?1:0;case 4:return Math.abs(y)<.15||Math.abs(f)<.08?1:0;case 5:return Math.hypot(f,y*.8)<.45&&Math.hypot(f,y*.8)>.28?1:0;case 6:return Math.abs(f+y*.5)<.13?1:0;case 7:return Math.hypot(f-.15,y-.3)<.25||Math.hypot(f+.15,y+.3)<.25?1:0;case 8:return Math.sin(y*9)>.3&&Math.abs(f)<.35?1:0;default:return Math.abs(Math.abs(f)-.25)<.07?1:0;}};
export const TATS=[
 {id:'chest',place:'chest',c:[.085,1.27],r:.045,torso:1},{id:'back',place:'upper back',c:[-.02,1.28],r:.07,torso:-1},
 {id:'bicep',place:'outer upper arm L',limb:'armL',ang:.25,s:.14,r:.045},{id:'innerfore',place:'inner forearm L',limb:'armL',ang:2.6,s:.40,r:.035},
 {id:'band',place:'band round forearm R',limb:'armR',s:.41,half:.03},{id:'calf',place:'outer calf R',limb:'legR',ang:.2,s:.55,r:.05}];
export function owner(t,b1,b2){ // which tattoo and ink 0/1 at a skin point
  const p=at(RP,t,b1,b2),vs=[INDEX[t*3],INDEX[t*3+1],INDEX[t*3+2]];
  for(let i=0;i<TATS.length;i++){const T=TATS[i];
    if(T.torso){if(U.armL.ang[vs[0]]===U.armL.ang[vs[0]]||U.armR.ang[vs[0]]===U.armR.ang[vs[0]])continue;if(RN[vs[0]*3+2]*T.torso<.15)continue;const x=p[0]-T.c[0],y=p[1]-T.c[1];if(Math.hypot(x,y)<=T.r)return [i,circ(x,y,T.r)];continue;}
    const m=U[T.limb],A=vs.map(v=>m.ang[v]);if(A.some(a=>a!==a))continue;for(let k=1;k<3;k++){if(A[k]-A[0]>Math.PI)A[k]-=2*Math.PI;if(A[k]-A[0]<-Math.PI)A[k]+=2*Math.PI;}
    const u=1-b1-b2,w=[u,b1,b2];let a=0,s=0,r=0;for(let k=0;k<3;k++){a+=A[k]*w[k];s+=m.s[vs[k]]*w[k];r+=m.r[vs[k]]*w[k];}a=Math.atan2(Math.sin(a),Math.cos(a));
    if(T.half){if(Math.abs(s-T.s)<=T.half)return [i,band(a,s-T.s,T.half)];continue;}
    let da=a-T.ang;da=Math.atan2(Math.sin(da),Math.cos(da));const x=da*r,y=T.s-s;if(Math.hypot(x,y)<=T.r)return [i,circ(x,y,T.r)];
  }return null;}
const f26=26/43.27*Math.hypot(W,H),rx=(k)=>catalogRotations(k,rig);
const orb=(deg,d,y=1.05,ay=y)=>{const a=deg*Math.PI/180;return look([d*Math.sin(a),y,d*Math.cos(a)],[0,ay,0],f26)};
const armAt=(rot,name)=>{const Q=skinPose(rig,rot,{muscle:TRUE.muscle}).positions;return Q;};
const merge=(...r)=>Object.assign({},...r);
const D0=process.env.COND||'';
const orbT=(deg,d,y,ay)=>orb(deg,d,y,ay);
const RV=process.env.RING;const ring=()=>{const pose=rx('straightOut'),P=skinPose(rig,pose,{muscle:TRUE.muscle}).positions,w=L.wt(/^lowerarm.*\.R$/);let c=[0,0,0],n=0;for(let v=0;v<COUNTS.body;v++)if(w[v]>.8){for(let k=0;k<3;k++)c[k]+=P[v*3+k];n++;}c=c.map(x=>x/n);return [0,55,110,165,220,275,330].map(a=>{const r=a*Math.PI/180,e=[c[0]+.05,c[1]+.6*Math.sin(r),c[2]+.6*Math.cos(r)];const cam=look(e,c,f26);const cs=Math.cos(r);return {id:'ring'+a,pose,cam:{...cam}};});};
export const SHOTS=RV?ring():D0?[['front',0],['sideL',90],['back',180]].map(([id,a])=>({id,pose:rx('relaxedSides'),cam:D0==='close'?orb(a+(a?0:0),1.65,1.45,.88):D0==='turned'?orb(a+17,2.4,1.2,.95):orb(a,2.6)})):[
 {id:'front',pose:rx('straightDown'),cam:orb(0,2.6)},
 {id:'q45L',pose:rx('straightDown'),cam:orb(45,2.6)},{id:'q45R',pose:rx('straightDown'),cam:orb(-45,2.6)},
 {id:'sideL',pose:rx('straightDown'),cam:orb(90,2.6)},{id:'sideR',pose:rx('straightDown'),cam:orb(-90,2.6)},
 {id:'back',pose:rx('straightDown'),cam:orb(180,2.6)},{id:'q135R',pose:rx('straightDown'),cam:orb(-135,2.6)},
 {id:'mirror',pose:selfieRotations('R',false,rig),cam:orb(12,1.5,1.25,1.2),flip:true},
 {id:'mirrorTurn',pose:selfieRotations('R',false,rig),cam:orb(38,1.5,1.3,1.18),flip:true},
 {id:'flexL',pose:rx('leftBiceps'),cam:orb(15,1.7,1.35,1.25)},
 {id:'friendArm',pose:rx('raised'),cam:null,close:'L'},{id:'armOnlyR',pose:rx('rightForward'),cam:null,close:'R'},
];
const ARMW=L.wt(/^(upperarm|lowerarm|wrist|finger|metacarpal)/);
const ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
if(!process.env.LIB)for(const s of SHOTS){
  let P=skinPose(rig,s.pose,{muscle:TRUE.muscle}).positions;
  if(D0==='clothes'){const N=normals(P);P=Float32Array.from(P);for(let v=0;v<COUNTS.body;v++){const y=RP[v*3+1],a=ARMW[v]>.3;const k=a?(y>1.18?.022:0):(y<1.42&&y>.95?.025:y<=.95&&y>.55?.03:0);for(let q=0;q<3;q++)P[v*3+q]+=N[v*3+q]*k;}}
  if(s.close){ // forearm and elbow fill the frame, 55 cm away
    const w=L.wt(new RegExp('^lowerarm.*\\.'+s.close+'$'));let c=[0,0,0],n=0;for(let v=0;v<COUNTS.body;v++)if(w[v]>.8){for(let k=0;k<3;k++)c[k]+=P[v*3+k];n++;}c=c.map(x=>x/n);
    const from=s.close==='L'?unit([.25,.25,1]):unit([-1,.35,.5]);s.cam=look(add(c,mul(from,.6)),c,f26,s.close==='L'?.4:-.3);}
  if(ONLY&&!ONLY.includes(s.id))continue;
  const R=raster(P,s.cam),N=normals(P),px=new Uint8Array(W*H*4),own=new Int8Array(W*H).fill(-1);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const key=unit([.7,.8,.75]),skin=[214,164,132];
  const lx=add(mul(s.cam.R[2],.8),add(mul(s.cam.R[0],.55),mul(s.cam.R[1],.6)));const Lk=unit(lx);
  for(let i=0;i<W*H;i++){const t=R.id[i];let c;if(t<0){const y=i/W|0;c=[176-y*.03,180-y*.03,186-y*.02];}
    else{const v=INDEX[t*3]*3,vb=INDEX[t*3+1]*3,vc=INDEX[t*3+2]*3,u=1-R.b1[i]-R.b2[i],n=unit([0,1,2].map(k=>N[v+k]*u+N[vb+k]*R.b1[i]+N[vc+k]*R.b2[i]));
      const sh=.38+.72*Math.max(0,dot(n,Lk)),eye=INDEX[t*3]>=COUNTS.body;let a=eye?[90,80,75]:skin;const p=at(RP,t,R.b1[i],R.b2[i]);
      const mott=1+.035*Math.sin(p[0]*61+p[1]*47)*Math.sin(p[1]*83+p[2]*57);a=a.map(x=>x*mott);
      if(!eye&&p[1]>1.68)a=[60,45,35]; // hair
      if(!eye&&p[1]>.72&&p[1]<.98&&!(ARMW[INDEX[t*3]]>.3))a=[45,50,70]; // shorts
      else if(D0==='clothes'&&!eye&&(ARMW[INDEX[t*3]]>.3?p[1]>1.18&&p[1]<1.5:p[1]>.55&&p[1]<1.46))a=p[1]>.95?[150,60,60]:[45,50,70];
      else{const o=owner(t,R.b1[i],R.b2[i]);if(o){own[i]=o[0];if(o[1]){const F=process.env.FADE?1.0:0;a=F?[a[0]*.60,a[1]*.66,a[2]*.68]:[a[0]*.27,a[1]*.32,a[2]*.36];}}}
      let q=1;if(process.env.HAIR){const h=Math.sin(p[0]*900+Math.sin(p[1]*140)*3)*Math.sin(p[1]*170+p[0]*60);if(h>.72)q=.62;}if(process.env.SHADOW&&p[1]>1.0&&p[1]<1.6&&(p[0]*1.1+p[1]-1.33)>0)q*=.5;
      c=a.map(x=>x*sh*q);}
    for(let k=0;k<3;k++)px[i*4+k]=Math.max(0,Math.min(255,c[k]+(rnd()+rnd()-1)*7));px[i*4+3]=255;}
  if(s.flip)for(let y=0;y<H;y++)for(let x=0;x<W/2;x++){const a=(y*W+x)*4,b=(y*W+W-1-x)*4;for(let k=0;k<4;k++){const t=px[a+k];px[a+k]=px[b+k];px[b+k]=t;}}
  dump(`${OUT}/${s.id}.rgba`,px);dump(`${OUT}/${s.id}.id`,R.id);dump(`${OUT}/${s.id}.b1`,R.b1);dump(`${OUT}/${s.id}.b2`,R.b2);dump(`${OUT}/${s.id}.own`,own);
  const cnt={};for(const o of own)if(o>=0)cnt[TATS[o].id]=(cnt[TATS[o].id]||0)+1;console.log(s.id,JSON.stringify(cnt));
}
if(!process.env.LIB&&!ONLY)fs.writeFileSync(OUT+'/shots.json',JSON.stringify(SHOTS.map(({id,flip,cam})=>({id,flip:!!flip,cam}))));
