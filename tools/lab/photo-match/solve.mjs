// One solver: shared body shape, and for each photo its own pose and camera, against joints + the person's outline.
import * as L from './lib.mjs';
const {W,H,PP,createRestRig,skinPose,raster,camFromFit,at,INDEX,COUNTS,POSE_BONES,sub,add,mul,dot,unit}=L;
const {poseTransforms,vertexBones,axisAngle}=await import(L.S+'pose.js');const {qmul,qrot}=PP;
const IX=Object.fromEntries(POSE_BONES.map((b,i)=>[b.name,i]));
const DOM=Array.from({length:COUNTS.body},(_,v)=>vertexBones(v).map(([n,w])=>[IX[n],w]).sort((a,b)=>b[1]-a[1]).slice(0,4));
export const BONES=['spine03','spine01','clavicle.L','clavicle.R','upperarm01.L','upperarm01.R','lowerarm01.L','lowerarm01.R','upperleg01.L','upperleg01.R','lowerleg01.L','lowerleg01.R'];
const LMK={11:'upperarm01.L',12:'upperarm01.R',13:'lowerarm01.L',14:'lowerarm01.R',15:'wrist.L',16:'wrist.R',23:'upperleg01.L',24:'upperleg01.R',25:'lowerleg01.L',26:'lowerleg01.R',27:'foot.L',28:'foot.R'};
const rotM=(R,w)=>{const a=Math.hypot(...w);if(a<1e-12)return R;const q=axisAngle(mul(w,1/a),a);return R.map(r=>qrot(q,r));};
const proj=(c,p)=>{const d=sub(p,c.eye),z=-dot(c.R[2],d);return [c.w/2+c.f*dot(c.R[0],d)/z,c.h/2-c.f*dot(c.R[1],d)/z,z];};
export function chol(A,b){const n=b.length,M=A.map((r,i)=>Float64Array.from([...r,b[i]]));for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(M[k][i])>Math.abs(M[p][i]))p=k;[M[i],M[p]]=[M[p],M[i]];if(Math.abs(M[i][i])<1e-14)continue;for(let k=0;k<n;k++)if(k!==i){const f=M[k][i]/M[i][i];if(f)for(let j=i;j<=n;j++)M[k][j]-=f*M[i][j];}}return M.map((r,i)=>r[n]/(r[i]||1));}
const blend=(T,v,p)=>{const D=DOM[v];let o=[0,0,0],s=0;for(const [b,w] of D){const t=T[b],r=qrot(t.q,p);for(let k=0;k<3;k++)o[k]+=w*(r[k]+t.t[k]);s+=w;}return mul(o,1/s);};
// silhouette pixels of the model with where the photo's outline is along the normal
export function contour(R,mask,ok,reach,step=5){const {w,h,id}=R,out=[];const fg=i=>id[i]>=0;
  for(let y=6;y<h-6;y++)for(let x=6;x<w-6;x++){const i=y*w+x;if((x+y*3)%step||!fg(i))continue;if(fg(i-1)&&fg(i+1)&&fg(i-w)&&fg(i+w))continue;
    let nx=0,ny=0;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(!fg(i+a*w+b)){nx+=b;ny+=a;}const l=Math.hypot(nx,ny);if(l<1)continue;nx/=l;ny/=l;
    const m=(t)=>{const X=x+nx*t,Y=y+ny*t,x0=Math.floor(X),y0=Math.floor(Y);if(x0<1||y0<1||x0>=w-2||y0>=h-2)return -1;const u=X-x0,v=Y-y0,j=y0*w+x0;return (mask[j]*(1-u)+mask[j+1]*u)*(1-v)+(mask[j+w]*(1-u)+mask[j+w+1]*u)*v;};
    const m0=m(0);if(m0<0)continue;let hit=null;const dir=m0>.5?1:-1;for(let t=1;t<=reach;t++){const a=m(dir*(t-1)),b=m(dir*t);if(b<0)break;if((a>.5)!==(b>.5)){hit=dir*(t-1+(a-.5)/(a-b||1));break;}}
    if(hit==null)continue; // too far: no match
    // the photo's edge must face the same way
    const X=Math.round(x+nx*hit),Y=Math.round(y+ny*hit);if(X<5||Y<5||X>=w-5||Y>=h-5)continue;let gx=0,gy=0;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const k=1-mask[(Y+a)*w+X+b];gx+=b*k;gy+=a*k;}const g=Math.hypot(gx,gy)||1;if((gx*nx+gy*ny)/g<.7)continue;
    if(ok&&!ok(X,Y))continue;
    const t=id[i];if(INDEX[t*3]>=COUNTS.body)continue;out.push({t,b1:R.b1[i],b2:R.b2[i],n:[nx,ny],d:hit-0.5});}
  return out;}
export function startPhoto(ph,rig){const f=PP.fitPhoto({lm2:ph.lm2,lmW:ph.lmW,w:W,h:H,rest:rig,head:L.headPts(rig),focal35:26});ph.rot={...f.rotations};ph.cam=camFromFit(f.camera);ph.rot0={...f.rotations};ph.init=f;}
const huber=(r,k)=>Math.abs(r)<=k?1:k/Math.abs(r);
export function posePhoto(ph,rig,{rounds=8,reach=30,lmSigma=14,outline=true,taps=[],only=null}={}){
  const J0=n=>L.J(rig,n);
  for(let it=0;it<rounds;it++){const T=poseTransforms(rig,ph.rot),P=skinPose(rig,ph.rot,{muscle:.5}).positions,R=raster(P,ph.cam);
    const C=outline?contour(R,ph.mask,ph.ok,Math.max(10,reach*(1-it/rounds)+6)).filter(c=>!only||only[INDEX[c.t*3]]>.6):[];
    const cs=Math.sqrt(Math.min(1,350/Math.max(1,C.length)))/2.5;
    const rows=(rot,cam)=>{const TT=poseTransforms(rig,rot),r=[];
      for(const c of C){const v=[0,1,2].map(k=>INDEX[c.t*3+k]),w=[1-c.b1-c.b2,c.b1,c.b2];let p=[0,0,0];for(let k=0;k<3;k++){if(w[k]<=0)continue;const o=v[k]*3;p=add(p,mul(blend(TT,v[k],[rig.positions[o],rig.positions[o+1],rig.positions[o+2]]),w[k]));}const q=proj(cam,p);r.push(q[0]*c.n[0]+q[1]*c.n[1]);}
      for(const [i,n] of Object.entries(LMK)){const l=ph.lm2[i];if(!l||(l.visibility??1)<.5||l.x<0||l.x>1||l.y<0||l.y>1)continue;const p=J0(n),t=TT[IX[n]],q=proj(cam,add(qrot(t.q,p),t.t));r.push(q[0],q[1]);}
      for(const tp of taps){const v=[0,1,2].map(k=>INDEX[tp.t*3+k]),w=[1-tp.b1-tp.b2,tp.b1,tp.b2];let p=[0,0,0];for(let k=0;k<3;k++){const o=v[k]*3;p=add(p,mul(blend(TT,v[k],[rig.positions[o],rig.positions[o+1],rig.positions[o+2]]),w[k]));}const q=proj(cam,p);r.push(q[0],q[1]);}
      return r;};
    const base=rows(ph.rot,ph.cam),res=[],w=[];let k=0;
    for(const c of C){res.push(-c.d);w.push(cs*cs*huber(c.d,8));k++;}
    for(const [i] of Object.entries(LMK)){const l=ph.lm2[i];if(!l||(l.visibility??1)<.5||l.x<0||l.x>1||l.y<0||l.y>1)continue;for(const t of [l.x*W,l.y*H]){const e=base[k]-t;res.push(e);w.push(huber(e,lmSigma)/(lmSigma*lmSigma));k++;}}
    for(const tp of taps)for(const t of tp.at){res.push(base[k]-t);w.push(1/9);k++;}
    const np=6+BONES.length*3,Jm=[],e=1e-3,dst=Math.hypot(...sub(ph.cam.eye,[0,1.1,0]));
    for(let j=0;j<np;j++){let rot=ph.rot,cam=ph.cam;if(j<3){const d=[0,0,0];d[j]=e;cam={...cam,R:rotM(cam.R,d),eye:add([0,1.1,0],qrot(axisAngle(mul(d,1/e),e),sub(cam.eye,[0,1.1,0])))};}else if(j<6){cam={...cam,eye:add(cam.eye,mul(cam.R[j-3],e))};}else{const b=BONES[(j-6)/3|0],a=[0,0,0];a[(j-6)%3]=1;rot={...rot,[b]:qmul(rot[b]||[0,0,0,1],axisAngle(a,e))};}
      const r=rows(rot,cam);Jm.push(r.map((v,i)=>(v-base[i])/e));}
    const A=Jm.map((a,i)=>Jm.map((b,j)=>{let s=0;for(let q=0;q<a.length;q++)s+=a[q]*b[q]*w[q];return s;})),g=Jm.map(a=>{let s=0;for(let q=0;q<a.length;q++)s-=a[q]*res[q]*w[q];return s;});
    for(let j=0;j<np;j++)A[j][j]+=j<3?20:j<6?20/(dst*dst):160; // stay near where the joints put it
    const x=chol(A,g).map(v=>Math.max(-.12,Math.min(.12,v)));
    const d=x.slice(0,3),a=Math.hypot(...d);if(a>1e-9){const q=axisAngle(mul(d,1/a),a);ph.cam={...ph.cam,R:ph.cam.R.map(r=>qrot(q,r)),eye:add([0,1.1,0],qrot(q,sub(ph.cam.eye,[0,1.1,0])))};}
    for(let j=3;j<6;j++)ph.cam={...ph.cam,eye:add(ph.cam.eye,mul(ph.cam.R[j-3],x[j]))};
    BONES.forEach((b,i)=>{const d=x.slice(6+i*3,9+i*3),a=Math.hypot(...d);if(a>1e-9)ph.rot={...ph.rot,[b]:qmul(ph.rot[b]||[0,0,0,1],axisAngle(mul(d,1/a),a))};});
    ph.nC=C.length;ph.rms=Math.sqrt(C.reduce((s,c)=>s+Math.min(64,c.d*c.d),0)/Math.max(1,C.length));
  }}
export const SHAPE=['weight','muscle','fit.shoulders','fit.chest','fit.waist','fit.hips','fit.depth','fit.belly','fit.butt','fit.torsoLen','fit.thighLen','fit.shinLen','fit.upperArmLen','fit.foreArmLen','fit.upperArmSize','fit.foreArmSize','fit.thighSize','fit.calfSize'];
const get=(s,k)=>k.startsWith('fit.')?s.fit[k.slice(4)]||0:(s[k]-.5)*2,set=(s,k,v)=>{v=Math.max(-1,Math.min(1,v));return k.startsWith('fit.')?{...s,fit:{...s.fit,[k.slice(4)]:v}}:{...s,[k]:v/2+.5};};
export function shapeStep(photos,state,{prior=6}={}){const rig=createRestRig(state);const Cs=photos.map(ph=>contour(raster(skinPose(rig,ph.rot,{muscle:.5}).positions,ph.cam),ph.mask,ph.ok,24,7));
  const ev=(st)=>{const rg=createRestRig(st);return photos.map((ph,pi)=>{const P=skinPose(rg,ph.rot,{muscle:.5}).positions;return Cs[pi].map(c=>{const q=proj(ph.cam,at(P,c.t,c.b1,c.b2));return q[0]*c.n[0]+q[1]*c.n[1];});}).flat();};
  const base=ev(state),res=Cs.flat().map(c=>-c.d),w=Cs.flatMap(C=>C.map(c=>huber(c.d,8)*Math.min(1,250/C.length)/6.25)),h=.15;
  const Jm=SHAPE.map(k=>{const v=get(state,k),s=v+h>1?-h:h;return ev(set(state,k,v+s)).map((x,i)=>(x-base[i])/s);});
  const A=Jm.map(a=>Jm.map(b=>{let s=0;for(let q=0;q<a.length;q++)s+=a[q]*b[q]*w[q];return s;})),g=Jm.map((a,i)=>{let s=-prior*get(state,SHAPE[i]);for(let q=0;q<a.length;q++)s-=a[q]*res[q]*w[q];return s;});
  for(let i=0;i<SHAPE.length;i++)A[i][i]+=prior+6;const x=chol(A,g);let st=state;SHAPE.forEach((k,i)=>{st=set(st,k,get(state,k)+Math.max(-.35,Math.min(.35,x[i])));});return st;}
