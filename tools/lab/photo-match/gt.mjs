import fs from 'node:fs';import * as L from './lib.mjs';process.env.LIB='1';
const G=await import('./gen.mjs');export const TATS=G.TATS,TRUE=G.TRUE,owner=G.owner;const {W,H}=L;
export function load(d,id){const r=(e,T)=>{const b=fs.readFileSync(`${d}/${id}.${e}`);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
  const det=JSON.parse(fs.readFileSync(`${d}/${id}.json`));return {id:r('id',Int32Array),b1:r('b1',Float32Array),b2:r('b2',Float32Array),own:r('own',Int8Array),px:r('jpg.rgba',Uint8Array),mask:det?r('mask',Float32Array):null,det};}
export const flipX=(a,k=1)=>{const o=new a.constructor(a.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let c=0;c<k;c++)o[(y*W+x)*k+c]=a[(y*W+W-1-x)*k+c];return o;};
export const TREF=(()=>{const rig=L.createRestRig(TRUE);return rig;})();
