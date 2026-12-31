import fs from 'node:fs';import * as L from './lib.mjs';import {load,flipX,TRUE,TATS} from './gt.mjs';import {score,med} from './eval.mjs';import * as V from './solve.mjs';
const {PP,createRestRig,skinPose,raster,INDEX,COUNTS}=L;const {measureBody,unitsToInches,MEASURES}=await import(L.S+'body-measure.js');
const d='out',shots=JSON.parse(fs.readFileSync(d+'/shots.json'));const set=(process.argv[2]||'front,q45L,sideL,back,mirror').split(','),mode=process.argv[3]||'joint';
const phs=set.map(id=>{const s=shots.find(x=>x.id===id),g=load(d,id);let lm2=g.det.lm,lmW=g.det.lmW;if(s.flip)({lm2,lmW}=PP.mirrorPoints(lm2,lmW));return {id,g,lm2,lmW,mask:s.flip?flipX(g.mask):g.mask};});
let st={figure:'male',muscle:.5,weight:.5,fit:{}};if(mode==='exact')st=TRUE;let rig=createRestRig(st);
const cms=r=>{const m=measureBody(r.positions,r.joints,INDEX,COUNTS.body,MEASURES.map(x=>x.key));return Object.fromEntries(Object.entries(m).map(([k,v])=>[k,unitsToInches(v,175)*2.54]));};
const say=(tag)=>{const a=cms(rig),b=cms(createRestRig(TRUE));console.log(tag,Object.keys(b).map(k=>`${k} ${(a[k]-b[k]).toFixed(1)}`).join(', '),' | mean |err|',(Object.keys(b).reduce((s,k)=>s+Math.abs(a[k]-b[k]),0)/Object.keys(b).length).toFixed(2),'cm');};
say('body error before (cm):');const t0=Date.now();
for(const p of phs)V.startPhoto(p,rig);
for(const p of phs)V.posePhoto(p,rig,{rounds:8});
if(mode==='joint')for(let r=0;r<4;r++){st=V.shapeStep(phs,st);rig=createRestRig(st);for(const p of phs)V.posePhoto(p,rig,{rounds:3,reach:14});}
say('body error after  (cm):');
for(const p of phs){const R=raster(skinPose(rig,p.rot,{muscle:.5}).positions,p.cam);const r=score(p.g,i=>R.id[i]<0?null:[R.id[i],R.b1[i],R.b2[i]],rig);console.log(' ',p.id.padEnd(10),`edge ${p.rms.toFixed(1)}px`,Object.entries(r).map(([k,v])=>`${k} ${v.err?.toFixed(1)}cm ${(v.hit*100)|0}% (nudged ${v.after?.toFixed(1)})`).join(' | '));}
console.log('seconds',(Date.now()-t0)/1000);fs.writeFileSync(`out/fit-${mode}.json`,JSON.stringify({st,photos:phs.map(p=>({id:p.id,rot:p.rot,cam:p.cam}))}));
