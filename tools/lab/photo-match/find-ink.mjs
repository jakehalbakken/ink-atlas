import fs from 'node:fs';import * as L from './lib.mjs';import {load,flipX,TATS} from './gt.mjs';const {W,H,PI_}=L;const d=process.env.OUT;
const shots=JSON.parse(fs.readFileSync(d+'/shots.json')),want=JSON.parse(process.env.TAPS||'[]');const taps={};
for(const s of shots){const g=load(d,s.id),own=s.flip?flipX(g.own):g.own;taps[s.id]=[];TATS.forEach((t,k)=>{let x=0,y=0,n=0;for(let i=0;i<W*H;i++)if(own[i]===k){x+=i%W;y+=(i/W)|0;n++;}if(n>150)taps[s.id].push({k,id:t.id,x:x/n/W,y:y/n/H,n});});
 fs.writeFileSync(`${d}/${s.id}.ownf`,Buffer.from(own.buffer));
 const f=PI_.findInk(g.px,g.mask,W,H,g.det.lm);let junk=0;const got={};for(const p of f.pieces){const c={};for(const i of p.ids)c[own[i]]=(c[own[i]]||0)+1;const [o,n]=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(+o<0)junk++;else got[TATS[o].id]=1;}
 console.log(d.padEnd(8),s.id.padEnd(10),`today's finder: ${Object.keys(got).length} of ${taps[s.id].length} tattoos, ${junk} false`,f.small?`(too small, ${f.sw|0}px)`:'');}
fs.writeFileSync(d+'/taps.json',JSON.stringify(taps));
