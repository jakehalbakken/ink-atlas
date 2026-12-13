import assert from 'node:assert/strict';
// A 3D file that can't be opened says why in everyday words, never in file-format jargon,
// and the Share button that opens one is named in plain words.
export default async function(p){
  const wait=(n=500)=>new Promise(r=>setTimeout(r,n));
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.waitForFunction(()=>window.__ink&&window.__ink.ready(),{timeout:30000});await wait(1200);
  const label=await p.$eval('#cModelOpen b',e=>e.textContent);
  assert.equal(label,'Look at a 3D file','the Share button is named in plain words');
  const jargon=/GLB 2|truncated|chunk|JSON|non-finite|vertices|mesh geometry|embedded|MiB|preview model/i;
  const tryFile=async kind=>{
    await p.evaluate(()=>{const t=document.querySelector('#toast');t.textContent='';t.hidden=true;});
    await p.evaluate(kind=>{
      const pos=new Float32Array([0,0,0, 1,0,0, 0,1.8,0]),bin=new Uint8Array(pos.buffer);
      const obj={asset:{version:kind==='old'?'1.0':'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:kind==='empty'?[]:[{primitives:[{attributes:{POSITION:0}}]}],
        buffers:[{byteLength:bin.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:bin.length}],
        accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1.8,0]}]};
      if(kind==='linked')obj.buffers[0].uri='other.bin';
      if(kind==='squashed')obj.extensionsRequired=['KHR_draco_mesh_compression'];
      let txt=JSON.stringify(obj);while(txt.length%4)txt+=' ';
      const raw=new TextEncoder().encode(txt),total=12+8+raw.length+8+bin.length,b=new ArrayBuffer(total),v=new DataView(b);
      v.setUint32(0,kind==='notglb'?0x12345678:0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,total,true);
      v.setUint32(12,raw.length,true);v.setUint32(16,0x4e4f534a,true);new Uint8Array(b,20).set(raw);
      const o=20+raw.length;v.setUint32(o,bin.length,true);v.setUint32(o+4,0x004e4942,true);new Uint8Array(b,o+8).set(bin);
      const cut=kind==='cut'?b.slice(0,total-6):b;
      if(kind==='cut')new DataView(cut).setUint32(8,cut.byteLength,true);
      const dt=new DataTransfer();dt.items.add(new File([cut],'x.glb',{type:'model/gltf-binary'}));
      const i=document.querySelector('#modelFile');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));
    },kind);
    await p.waitForFunction(()=>{const t=document.querySelector('#toast');return !t.hidden&&/3D file/.test(t.textContent);},{timeout:15000});
    const msg=await p.$eval('#toast',e=>e.textContent);
    assert.match(msg,/^Could not open that 3D file\. /,kind+': opens with what happened: '+msg);
    assert(!jargon.test(msg),kind+': says it without file-format words: '+msg);
    assert.equal(await p.$('.model-preview'),null,kind+': nothing opens');
    return msg;
  };
  const want={notglb:/not a \.glb/,cut:/cut short/,old:/older kind/,empty:/no shape/,linked:/points to other files/,squashed:/compressed/};
  for(const [kind,re] of Object.entries(want)){const m=await tryFile(kind);assert.match(m,re,kind+': says what is wrong: '+m);}
  assert.deepEqual(errors,[],'no page errors');
  console.log('PASS a 3D file that cannot open says why in everyday words');
}
