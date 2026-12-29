// C: seven close photos round a forearm. Unroll each through the fitted body, for stitching.
import fs from 'node:fs';import * as L from './lib.mjs';import {load,TRUE} from './gt.mjs';import * as V from './solve.mjs';
const {W,H,createRestRig,skinPose,raster,catalogRotations,POSE_BONES,sub,add,mul,dot,unit,J,INDEX,normals}=L;const {poseTransforms,axisAngle}=await import(L.S+'pose.js');const {qrot}=L.PP;
const RD=process.env.RD||'ring';const F=JSON.parse(fs.readFileSync('out/fit-joint.json')),IX=Object.fromEntries(POSE_BONES.map((b,i)=>[b.name,i]));const st=F.st,rig=createRestRig(st),tr=createRestRig(TRUE);const U=L.unrolls(rig).armR;
const rot0=catalogRotations('straightOut',rig),rotT=catalogRotations('straightOut',tr);let seed=11;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647-.5)*2;
const R0=.045,PX=1000,GW=Math.round(2*Math.PI*R0*PX),S0=.26,GH=230; // 1 mm per pixel; whole turn wide
const uv=(t,b1,b2)=>{const vs=[0,1,2].map(k=>INDEX[t*3+k]),A=vs.map(v=>U.ang[v]);if(A.some(a=>a!==a))return null;for(let k=1;k<3;k++){if(A[k]-A[0]>Math.PI)A[k]-=2*Math.PI;if(A[k]-A[0]<-Math.PI)A[k]+=2*Math.PI;}const w=[1-b1-b2,b1,b2];let a=0,s=0;for(let k=0;k<3;k++){a+=A[k]*w[k];s+=U.s[vs[k]]*w[k];}a=((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);return [a/(2*Math.PI)*GW,(s-S0)*PX];};
const shots=JSON.parse(fs.readFileSync(RD+'/shots.json')),meta=[];const only=L.wt(/^lowerarm.*\.R$/);
for(const s of shots){const rd=(e,T)=>{const b=fs.readFileSync(`${RD}/${s.id}.${e}`);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};const g={id:rd('id',Int32Array),b1:rd('b1',Float32Array),b2:rd('b2',Float32Array),own:rd('own',Int8Array),px:rd('jpg.rgba',Uint8Array)};
  const mask=new Float32Array(W*H);if(process.env.REAL)mask.set(rd('person',Float32Array));else for(let i=0;i<W*H;i++)mask[i]=g.id[i]>=0?1:0;
  const Tt=poseTransforms(tr,rotT),prj=(c,p)=>{const d=sub(p,c.eye),z=-dot(c.R[2],d);return [W/2+c.f*dot(c.R[0],d)/z,H/2-c.f*dot(c.R[1],d)/z];};const at3=(T,r,n)=>add(qrot(T[IX[n]].q,J(r,n)),T[IX[n]].t);
  const lm2=[];for(const [i,n] of [[14,'lowerarm01.R'],[16,'wrist.R']]){const q=prj(s.cam,at3(Tt,tr,n));lm2[i]={x:(q[0]+rnd()*14)/W,y:(q[1]+rnd()*14)/H};}
  // the person's rough setting: turned about the arm up to 20 degrees wrong, a little off in place
  const E=at3(poseTransforms(rig,rot0),rig,'lowerarm01.R'),Wr=at3(poseTransforms(rig,rot0),rig,'wrist.R'),ax=unit(sub(Wr,E)),m=mul(add(E,Wr),.5),q=axisAngle(ax,rnd()*20*Math.PI/180);
  const p={lm2,mask,rot:{...rot0},cam:{...s.cam,R:s.cam.R.map(r=>qrot(q,r)),eye:add(m,qrot(q,sub(s.cam.eye,m)))}};V.posePhoto(p,rig,{rounds:8,reach:30,only,lmSigma:10});
  const P=skinPose(rig,p.rot,{muscle:.5}).positions,N=normals(P),R=raster(P,p.cam);
  // for every map pixel: draw model triangles into the map, look up the photo
  const img=new Uint8Array(GW*GH*3),wt=new Float32Array(GW*GH),tu=new Float32Array(GW*GH*2).fill(-1);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(R.id[i]<0||!mask[i])continue;const c=uv(R.id[i],R.b1[i],R.b2[i]);if(!c)continue;const X=Math.round(c[0])%GW,Y=Math.round(c[1]);if(Y<0||Y>=GH)continue;const v=INDEX[R.id[i]*3]*3,pt=[P[v],P[v+1],P[v+2]],f=dot([N[v],N[v+1],N[v+2]],unit(sub(p.cam.eye,pt)));if(f<.25)continue;
    const j=Y*GW+X;if(f>wt[j]){wt[j]=f;for(let k=0;k<3;k++)img[j*3+k]=g.px[i*4+k];const tt=g.id[i]>=0?uv(g.id[i],g.b1[i],g.b2[i]):null;if(tt){tu[j*2]=tt[0];tu[j*2+1]=tt[1];}}}
  L.dump(`${RD}/${s.id}.map`,img);L.dump(`${RD}/${s.id}.w`,wt);L.dump(`${RD}/${s.id}.tu`,tu);meta.push(s.id);console.log(s.id,'edge',p.rms.toFixed(1),'px');}
// the truth, on the same map
const O=(await import('./gt.mjs')).owner,TM=new Uint8Array(GW*GH);const sm=60;for(let t=0;t<INDEX.length/3;t++){for(let a=0;a<=sm;a++)for(let b=0;b<=sm-a;b++){const c=uv(t,a/sm,b/sm);if(!c)break;const Y=Math.round(c[1]);if(Y<0||Y>=GH)continue;const o=O(t,a/sm,b/sm);TM[Y*GW+Math.round(c[0])%GW]=o&&o[1]?1:2;}}
L.dump(RD+'/truth.map',TM);fs.writeFileSync(RD+'/meta.json',JSON.stringify({GW,GH,ids:meta}));
