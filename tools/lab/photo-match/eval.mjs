import fs from 'node:fs';import * as L from './lib.mjs';import {load,flipX,TATS,TRUE} from './gt.mjs';
const {W,H,PP,PI_,BP,BM,createRestRig,skinPose,raster,camFromFit,at,J,INDEX,NT,POSE_BONES}=L;
const d=process.env.DIR||'out',shots=JSON.parse(fs.readFileSync(d+'/shots.json'));
const start={figure:'male',muscle:.5,weight:.5,fit:{}};
export const med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[s.length>>1]:NaN};const f1=x=>Number.isFinite(x)?x.toFixed(1):'-';
function rayZ(P,x,y,back){let best=null,bz=back?Infinity:-Infinity;for(let t=0;t<NT;t++){const a=INDEX[t*3]*3,b=INDEX[t*3+1]*3,c=INDEX[t*3+2]*3;const A=(P[b]-P[a])*(P[c+1]-P[a+1])-(P[c]-P[a])*(P[b+1]-P[a+1]);if(Math.abs(A)<1e-12)continue;const v=((x-P[a])*(P[c+1]-P[a+1])-(P[c]-P[a])*(y-P[a+1]))/A,q=((P[b]-P[a])*(y-P[a+1])-(x-P[a])*(P[b+1]-P[a+1]))/A;if(v<0||q<0||v+q>1)continue;const z=P[a+2]*(1-v-q)+P[b+2]*v+P[c+2]*q;if(back?z<bz:z>bz){bz=z;best=[x,y,z];}}return best;}
const jointsOf=rig=>{const a=(n,e='head')=>J(rig,n,e).slice(0,2);return {11:a('upperarm01.L'),12:a('upperarm01.R'),13:a('lowerarm01.L'),14:a('lowerarm01.R'),15:a('wrist.L'),16:a('wrist.R'),23:a('upperleg01.L'),24:a('upperleg01.R'),25:a('lowerleg01.L'),26:a('lowerleg01.R'),27:a('lowerleg02.L','tail'),28:a('lowerleg02.R','tail')}};
export function existing(g,flip,rig){
  const m=BP.measurePhoto(g.det.lm,g.mask,W,H);if(m.view==='side')return {why:'read as side on, tattoos not looked for'};
  const f=PI_.findInk(g.px,g.mask,W,H,g.det.lm);if(!f.pieces.length)return {why:f.small?`person too small (shoulders ${f.sw|0} px), not looked for`:'none found'};
  const back=m.view==='back',lm=flip?PI_.mirrorLandmarks(g.det.lm):g.det.lm.slice();if((lm[11].x<lm[12].x)!==back)for(const [a,b] of PI_.MIRROR_PAIRS)[lm[a],lm[b]]=[lm[b],lm[a]];
  const map=PI_.inkMapper(lm,W,H,jointsOf(rig),m.view),out=[];
  for(const p of f.pieces){const c=PI_.cutPiece(g.px,W,H,p,f.ref,f.sw);let cx=c.x0+c.w/2;const cy=c.y0+c.h/2;
    const cnt={};for(const i0 of p.ids){const x=i0%W,y=(i0-x)/W,i=y*W+(flip?W-1-x:x),o=g.own[i];cnt[o]=(cnt[o]||0)+1;}const who=+Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
    if(flip)cx=W-cx;const q=map&&map(cx,cy);if(!q){out.push([who,'no map']);continue;}const h=rayZ(rig.positions,q.x,q.y,back);if(!h){out.push([who,'off the body']);continue;}
    const i=Math.min(H-1,Math.round(cy))*W+Math.min(W-1,Math.round(cx));if(who<0){out.push([-1,'not a tattoo']);continue;}
    const T=at(rig.positions,g.id[i],g.b1[i],g.b2[i]);const t=TATS[who],real=t.r?t.r*2*100:NaN;out.push([who,L.len(L.sub(h,T))*100,c.w*q.k*100/real]);}
  return {view:m.view,out};}
export function posed(g,flip,rig,opt={}){let {lm:lm2,lmW}=g.det;if(flip)({lm2,lmW}=PP.mirrorPoints(lm2,lmW));const fit=PP.fitPhoto({lm2,lmW,w:W,h:H,rest:rig,head:L.headPts(rig),focal35:26});const P=skinPose(rig,fit.rotations,{muscle:.5}).positions,cam=camFromFit(fit.camera);return {fit,P,cam,R:raster(P,cam),lm2};}
// errors of a pixel map (R: id,b1,b2 on the app body) against the truth, on the app body's rest skin
export function score(g,look,rig){const res={};TATS.forEach((t,k)=>{const E=[],A=[],B=[];let n=0;for(let i=0;i<W*H;i++)if(g.own[i]===k){n++;const e=look(i);if(!e)continue;const p=at(rig.positions,e[0],e[1],e[2]),q=at(rig.positions,g.id[i],g.b1[i],g.b2[i]);E.push(L.len(L.sub(p,q))*100);A.push(p);B.push(q);}
  if(n<150)return;const m=(X)=>[0,1,2].map(c=>X.reduce((s,p)=>s+p[c],0)/X.length);if(!E.length){res[t.id]={n,hit:0};return;}const ma=m(A),mb=m(B);const T=A.map((p,i)=>L.len(L.sub(L.sub(p,ma),L.sub(B[i],mb)))*100);
  res[t.id]={n,hit:E.length/n,err:med(E),after:med(T)};});return res;}
export const avgBody=()=>createRestRig(start);
export function matched(){const g=load(d,'front');const m={...g.det,...BP.measurePhoto(g.det.lm,g.mask,W,H)};return BM.fitToPhoto(m,start).params;}
if(process.argv[1].endsWith('eval.mjs')){
  const mp=matched();console.log('matched body',JSON.stringify(mp));
  const bodies={average:avgBody(),matched:createRestRig(mp),exact:createRestRig(TRUE)};
  for(const s of shots){const g=load(d,s.id);if(!g.det){console.log(s.id,'no person');continue;}
    const e=existing(g,s.flip,bodies.matched);console.log(`\n${s.id}  TODAY:`,e.why||(e.view+' '+e.out.map(o=>`${o[0]<0?'junk':TATS[o[0]].id} ${typeof o[1]==='number'?f1(o[1])+'cm size x'+(o[2]||0).toFixed(2):o[1]}`).join(', ')));
    for(const [n,rig] of Object.entries(bodies)){try{const q=posed(g,s.flip,rig),r=score(g,i=>q.R.id[i]<0?null:[q.R.id[i],q.R.b1[i],q.R.b2[i]],rig);console.log(`  posed ${n.padEnd(8)} joints ${f1(q.fit.error)}px `,Object.entries(r).map(([k,v])=>`${k} ${f1(v.err)}cm hit${(v.hit*100)|0}% (nudged ${f1(v.after)})`).join(' | '));}catch(x){console.log('  posed',n,x.message);}}
  }}
