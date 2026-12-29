// A: one drag per tattoo in its clearest photo, then used to pin the other photos
import fs from 'node:fs';import * as L from './lib.mjs';import {load,flipX,TATS} from './gt.mjs';import {score,med} from './eval.mjs';import * as V from './solve.mjs';
const {W,H,PP,createRestRig,skinPose,raster,at}=L;const shots=JSON.parse(fs.readFileSync('out/shots.json'));const F=JSON.parse(fs.readFileSync('out/fit-joint.json'));const rig=createRestRig(F.st);
const phs=F.photos.map(f=>{const s=shots.find(x=>x.id===f.id),g=load('out',f.id);let lm2=g.det.lm,lmW=g.det.lmW;if(s.flip)({lm2,lmW}=PP.mirrorPoints(lm2,lmW));return {id:f.id,g,lm2,lmW,mask:s.flip?flipX(g.mask):g.mask,rot:f.rot,cam:f.cam};});
const pix=(g,k)=>{const a=[];for(let i=0;i<W*H;i++)if(g.own[i]===k)a.push(i);return a;};const P=(g,i)=>at(rig.positions,g.id[i],g.b1[i],g.b2[i]);
const area=TATS.map((_,k)=>phs.map(p=>pix(p.g,k).length));const anchor=TATS.map((t,k)=>{const b=area[k].indexOf(Math.max(...area[k])),g=phs[b].g,px=pix(g,k);const c=[0,1,2].map(q=>px.reduce((s,i)=>s+P(g,i)[q],0)/px.length);const by=(d)=>px.reduce((m,i)=>{const e=Math.abs(L.len(L.sub(P(g,i),c))-d);return e<m[0]?[e,i]:m;},[1e9,0])[1];const i0=by(0),i5=px.reduce((m,i)=>{const e=Math.abs(L.len(L.sub(P(g,i),P(g,i0)))-.005);return e<m[0]?[e,i]:m;},[1e9,0])[1];return {base:b,c:P(g,i0),t:g.id[i5],b1:g.b1[i5],b2:g.b2[i5]};});
const all=[],alln=[];
for(const p of phs){const taps=[];TATS.forEach((t,k)=>{const px=pix(p.g,k);if(px.length<150)return;const i=px.reduce((m,i)=>{const e=L.len(L.sub(P(p.g,i),anchor[k].c));return e<m[0]?[e,i]:m;},[1e9,0]);if(i[0]>.004)return;taps.push({...anchor[k],at:[i[1]%W,(i[1]/W)|0]});});
  V.posePhoto(p,rig,{rounds:5,reach:12,taps});const R=raster(skinPose(rig,p.rot,{muscle:.5}).positions,p.cam);const r=score(p.g,i=>R.id[i]<0?null:[R.id[i],R.b1[i],R.b2[i]],rig);
  for(const v of Object.values(r)){all.push(v.err);}console.log(p.id.padEnd(10),taps.length+' marks',Object.entries(r).map(([k,v])=>`${k} ${v.err?.toFixed(1)}cm ${(v.hit*100)|0}%`).join(' | '));}
all.sort((a,b)=>a-b);console.log('middle',med(all).toFixed(2),'cm, 90% within',all[Math.floor(all.length*.9)].toFixed(2),'cm, worst',all.at(-1).toFixed(2));
