import fs from 'node:fs';
export const S=new URL('../../../src/',import.meta.url).href;
export const {createRestRig,POSE_BONES,skinPose,boneWeightSum}=await import(S+'pose.js');
export const {INDEX,COUNTS,shapePositions}=await import(S+'mesh.js');
export const {catalogRotations,selfieRotations}=await import(S+'pose-catalog.js');
export const {unrollLimb}=await import(S+'limb-map.js');
export const PP=await import(S+'photo-pose.js'), PI_=await import('./old-photo-ink.js'), BM=await import(S+'body-match.js'), BP=await import(S+'body-photo.js');
export const W=960,H=1280,NT=INDEX.length/3;
export const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1));
export const CM=100; // 1 unit of body = 1 m (175 cm tall)
const IX=Object.fromEntries(POSE_BONES.map((b,i)=>[b.name,i]));
export const J=(rig,n,e='head')=>{const k=POSE_BONES[IX[n]][e]*3;return [rig.joints[k],rig.joints[k+1],rig.joints[k+2]]};
export const wt=(re)=>boneWeightSum(POSE_BONES.map(b=>b.name).filter(n=>re.test(n)));
// camera: {eye, R (rows: right, up, back), f, w, h}
export function look(eye,at,f,roll=0,w=W,h=H){const b=unit(sub(eye,at));let r=unit(cross([0,1,0],b)),u=cross(b,r);if(roll){const c=Math.cos(roll),s=Math.sin(roll);[r,u]=[add(mul(r,c),mul(u,s)),add(mul(u,c),mul(r,-s))];}return {eye,R:[r,u,b],f,w,h};}
export function camFromFit(c,w=W,h=H){const [x,y,z,s]=c.quaternion;const R=[[1-2*(y*y+z*z),2*(x*y+s*z),2*(x*z-s*y)],[2*(x*y-s*z),1-2*(x*x+z*z),2*(y*z+s*x)],[2*(x*z+s*y),2*(y*z-s*x),1-2*(x*x+y*y)]];return {eye:c.position,R,f:c.f,w,h};}
// z-buffer raster: id buffer + barycentrics (perspective right)
export function raster(P,cam){
  const {w,h,f,R,eye}=cam,n=P.length/3,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n);
  for(let i=0;i<n;i++){const d=[P[i*3]-eye[0],P[i*3+1]-eye[1],P[i*3+2]-eye[2]],z=-dot(R[2],d);Z[i]=z;X[i]=w/2+f*dot(R[0],d)/z;Y[i]=h/2-f*dot(R[1],d)/z;}
  const id=new Int32Array(w*h).fill(-1),zb=new Float32Array(w*h).fill(Infinity),b1=new Float32Array(w*h),b2=new Float32Array(w*h);
  for(let t=0;t<NT;t++){const a=INDEX[t*3],b=INDEX[t*3+1],c=INDEX[t*3+2];if(Z[a]<.05||Z[b]<.05||Z[c]<.05)continue;
    const A=(X[b]-X[a])*(Y[c]-Y[a])-(X[c]-X[a])*(Y[b]-Y[a]);if(A>=0)continue; // back facing (y down)
    const x0=Math.max(0,Math.ceil(Math.min(X[a],X[b],X[c]))),x1=Math.min(w-1,Math.floor(Math.max(X[a],X[b],X[c]))),y0=Math.max(0,Math.ceil(Math.min(Y[a],Y[b],Y[c]))),y1=Math.min(h-1,Math.floor(Math.max(Y[a],Y[b],Y[c])));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const u=((X[c]-X[b])*(y-Y[b])-(x-X[b])*(Y[c]-Y[b]))/A,v=((X[a]-X[c])*(y-Y[c])-(x-X[c])*(Y[a]-Y[c]))/A,q=1-u-v;if(u<-1e-4||v<-1e-4||q<-1e-4)continue;
      const iz=u/Z[a]+v/Z[b]+q/Z[c],z=1/iz,i=y*w+x;if(z>=zb[i])continue;zb[i]=z;id[i]=t;b1[i]=v/Z[b]*z;b2[i]=q/Z[c]*z;}
  }
  return {id,b1,b2,zb,w,h};
}
export const at=(P,t,v,q)=>{const a=INDEX[t*3]*3,b=INDEX[t*3+1]*3,c=INDEX[t*3+2]*3,u=1-v-q;return [0,1,2].map(k=>P[a+k]*u+P[b+k]*v+P[c+k]*q)};
export function normals(P){const N=new Float32Array(P.length);for(let t=0;t<NT;t++){const [a,b,c]=[0,1,2].map(k=>INDEX[t*3+k]*3),A=[P[a],P[a+1],P[a+2]],n=cross(sub([P[b],P[b+1],P[b+2]],A),sub([P[c],P[c+1],P[c+2]],A));for(const o of [a,b,c])for(let k=0;k<3;k++)N[o+k]+=n[k];}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}return N;}
export const LIMB={
 armL:{j:['upperarm01.L','lowerarm01.L','wrist.L'],re:/^(shoulder01|upperarm|lowerarm|wrist).*\.L$/,o:[1,0,0]},armR:{j:['upperarm01.R','lowerarm01.R','wrist.R'],re:/^(shoulder01|upperarm|lowerarm|wrist).*\.R$/,o:[-1,0,0]},
 legL:{j:['upperleg01.L','lowerleg01.L','foot.L'],re:/^(upperleg|lowerleg|foot).*\.L$/,o:[1,0,0]},legR:{j:['upperleg01.R','lowerleg01.R','foot.R'],re:/^(upperleg|lowerleg|foot).*\.R$/,o:[-1,0,0]}};
export function unrolls(rig){const out={};for(const [k,L] of Object.entries(LIMB)){const w=wt(L.re);out[k]=unrollLimb({pos:rig.positions,count:COUNTS.body,joints:L.j.map(n=>J(rig,n)),keep:v=>w[v]>.5,outward:L.o,trim:true});}return out;}
export const dump=(f,a)=>fs.writeFileSync(f,Buffer.from(a.buffer,a.byteOffset,a.byteLength));
export function headPts(rig){const h=J(rig,'head');return {nose:add(h,[0,.07,.1]),earL:add(h,[.075,.06,0]),earR:add(h,[-.075,.06,0])};}
