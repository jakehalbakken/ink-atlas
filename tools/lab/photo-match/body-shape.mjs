import fs from 'node:fs';import * as L from './lib.mjs';import * as V from './solve.mjs';
const {W,H,PP,BP,BM,createRestRig,INDEX,COUNTS}=L;const {measureBody,unitsToInches,MEASURES}=await import(L.S+'body-measure.js');
const d=process.env.OUT,TRUE=JSON.parse(process.env.PERSON),KEY=['shoulders','chest','waist','hips','upperArmSize','foreArmSize','thighSize','calfSize','thighLen','foreArmLen'];
const cms=st=>{const r=createRestRig(st),m=measureBody(r.positions,r.joints,INDEX,COUNTS.body,KEY);return KEY.map(k=>unitsToInches(m[k],175)*2.54);};
const T=cms(TRUE),show=(n,st)=>{const e=cms(st).map((v,i)=>v-T[i]);console.log(d.padEnd(16),n.padEnd(9),'mean',(e.reduce((s,x)=>s+Math.abs(x),0)/e.length).toFixed(1),'cm |',KEY.map((k,i)=>`${k} ${e[i].toFixed(1)}`).join(', '));};
const st0={figure:TRUE.figure,muscle:.5,weight:.5,fit:{}};show('standard',st0);
const rd=(id,e,T)=>{const b=fs.readFileSync(`${d}/${id}.${e}`);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const ids=['front','sideL','back'];const P=ids.map(id=>({id,det:JSON.parse(fs.readFileSync(`${d}/${id}.json`)),mask:rd(id,'mask',Float32Array),skin:rd(id,'skin',Float32Array)}));
let st=st0,fs0=null;const why=[];for(const p of P){const m=BP.measurePhoto(p.det.lm,p.mask,W,H,{frontShape:fs0??undefined});if(m.view!=='side'&&fs0==null)fs0=m.shape;why.push(`${p.id}:${m.problems.length?'REFUSED '+m.problems[0]:m.view+'/'+m.ref+'/'+m.parts.length+' parts'+(m.notes[0]?' ('+m.notes[0]+')':'')}`);if(!m.problems.length)st=BM.fitToPhoto(m,st).params;}
show('today',st);console.log('   ',why.join(' ; '));
const near=(m,X,Y)=>{let s=0;for(let a=-10;a<=10;a+=5)for(let b=-10;b<=10;b+=5){const x=X+b,y=Y+a;if(x>=0&&y>=0&&x<W&&y<H)s=Math.max(s,m[y*W+x]);}return s;};
const run=(skinOnly)=>{let s=st0,rig=createRestRig(s);const ph=P.map(p=>({id:p.id,lm2:p.det.lm,lmW:p.det.lmW,mask:p.mask,ok:skinOnly?(x,y)=>near(p.skin,x,y)>.5:null}));for(const p of ph)V.startPhoto(p,rig);for(const p of ph)V.posePhoto(p,rig,{rounds:6});for(let r=0;r<4;r++){s=V.shapeStep(ph,s);rig=createRestRig(s);for(const p of ph)V.posePhoto(p,rig,{rounds:2,reach:14});}return s;};
show('rebuilt',run(false));if(/clothes/.test(d))show('reb.skin',run(true));
