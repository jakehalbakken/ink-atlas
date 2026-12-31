// B: a photo of only an arm. The person says which arm and marks the elbow and wrist; the outline does the rest.
import fs from 'node:fs';import * as L from './lib.mjs';import {load,TATS,TRUE} from './gt.mjs';import {score} from './eval.mjs';import * as V from './solve.mjs';
const {W,H,PP,createRestRig,skinPose,raster,catalogRotations,POSE_BONES,sub,add,mul,dot,cross,unit,len,J}=L;const {poseTransforms,axisAngle}=await import(L.S+'pose.js');const {qrot,qinv}=PP;
const shots=JSON.parse(fs.readFileSync('out/shots.json')),IX=Object.fromEntries(POSE_BONES.map((b,i)=>[b.name,i]));const F=JSON.parse(fs.readFileSync('out/fit-joint.json'));
const tr=createRestRig(TRUE),proj=(c,p)=>{const d=sub(p,c.eye),z=-dot(c.R[2],d);return [c.w/2+c.f*dot(c.R[0],d)/z,c.h/2-c.f*dot(c.R[1],d)/z];};
for(const [id,s,pose,myPose] of [['friendArm','L','raised','raised'],['armOnlyR','R','rightForward','rightForward']])for(const [bn,st] of [['average body',{figure:'male',muscle:.5,weight:.5,fit:{}}],['matched body',F.st]])for(const off of [0,25,-25]){
  const g=load('out',id),cam=shots.find(x=>x.id===id).cam,rig=createRestRig(st),low='lowerarm01.'+s,wr='wrist.'+s;
  const Tt=poseTransforms(tr,catalogRotations(pose,tr))[IX[low]],pt=(n)=>add(qrot(Tt.q,J(tr,n)),Tt.t);const e=proj(cam,pt(low)),w=proj(cam,pt(wr));
  const mk=(p,a,b)=>[p[0]+a,p[1]+b],em=mk(e,14,-9),wm=mk(w,-10,12); // marks about 1 cm off
  const rot=catalogRotations(myPose,rig),T=poseTransforms(rig,rot)[IX[low]],E=add(qrot(T.q,J(rig,low)),T.t),Wr=add(qrot(T.q,J(rig,wr)),T.t);
  // which side faces the camera, from the person's pick, off by `off` degrees
  const viewLocal=qrot(qinv(Tt.q),unit(sub(cam.eye,mul(add(pt(low),pt(wr)),.5))));let v=qrot(T.q,viewLocal);const a=unit(sub(Wr,E));v=unit(sub(v,mul(a,dot(v,a))));v=qrot(axisAngle(a,off*Math.PI/180),v);
  const d2=sub([wm[0],-wm[1]],[em[0],-em[1]]),ang=Math.atan2(d2[1],d2[0]),dist=cam.f*len(sub(Wr,E))/Math.hypot(...d2);const side=cross(v,a);const right=add(mul(a,Math.cos(ang)),mul(side,-Math.sin(ang))),up=cross(v,right);
  const c={eye:[0,0,0],R:[right,up,v],f:cam.f,w:W,h:H},mid=mul(add(E,Wr),.5),mp=[(em[0]+wm[0])/2,(em[1]+wm[1])/2];c.eye=sub(add(mid,mul(v,dist)),add(mul(right,(mp[0]-W/2)/cam.f*dist),mul(up,-(mp[1]-H/2)/cam.f*dist)));
  const lm2=[];lm2[s==='L'?13:14]={x:em[0]/W,y:em[1]/H};lm2[s==='L'?15:16]={x:wm[0]/W,y:wm[1]/H};const only=L.wt(new RegExp('^(upperarm02|lowerarm).*\\.'+s+'$'));
  const p={lm2,mask:g.mask,rot:{...rot},cam:c};const sc=()=>{const R=raster(skinPose(rig,p.rot,{muscle:.5}).positions,p.cam);const r=score(g,i=>R.id[i]<0?null:[R.id[i],R.b1[i],R.b2[i]],rig);return Object.entries(r).filter(([k])=>k!=='chest').map(([k,v])=>`${k} ${v.err?.toFixed(1)}cm ${(v.hit*100)|0}% (nudged ${v.after?.toFixed(1)})`).join(' | ');};
  const b=sc();V.posePhoto(p,rig,{rounds:10,reach:35,only,lmSigma:14});console.log(id,bn,'side pick off by',off,'\n   marks only:',b,'\n   + outline :',sc());}
