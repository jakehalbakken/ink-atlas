import assert from 'node:assert/strict';
// Try exact numbers and the 3D file look use the app's own colours (dark or light),
// and Try exact numbers no longer offers Wrap, which changes nothing.
export default async function(p){
  const wait=(n=500)=>new Promise(r=>setTimeout(r,n));
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.waitForFunction(()=>window.__ink&&window.__ink.ready(),{timeout:30000});await wait(1200);
  const look=sel=>p.evaluate(sel=>{
    const probe=document.createElement('div');document.body.appendChild(probe);
    const tok=v=>{probe.style.background='';probe.style.background=`var(${v})`;return getComputedStyle(probe).backgroundColor;};
    const want={bg:tok('--surface-solid'),btn:tok('--fill-strong'),save:tok('--accent-fill')};
    probe.style.background='';probe.style.color='var(--text)';want.text=getComputedStyle(probe).color;probe.remove();
    const root=document.querySelector(sel),cs=getComputedStyle(root);
    const btn=[...root.querySelectorAll('button')].find(b=>!b.disabled&&!b.hasAttribute('data-save'));
    const save=root.querySelector('[data-save]');
    return {want,bg:cs.backgroundColor,text:cs.color,btn:getComputedStyle(btn).backgroundColor,save:save&&getComputedStyle(save).backgroundColor};
  },sel);
  const check=(name,l)=>{
    assert.equal(l.bg,l.want.bg,name+' uses the app background');
    assert.equal(l.text,l.want.text,name+' uses the app text colour');
    assert.equal(l.btn,l.want.btn,name+' buttons use the app button fill');
  };
  const light=await p.evaluate(()=>matchMedia('(prefers-color-scheme: light)').matches);
  const lum=c=>{const m=c.match(/\d+/g).map(Number);return (m[0]+m[1]+m[2])/3;};
  // Try exact numbers
  await p.click('#ldList .ld-tat');await wait();
  await p.evaluate(()=>{document.querySelector('#editorAdvanced').open=true;document.querySelector('#preciseBox').open=true;});
  await p.click('#bDraft');await p.waitForSelector('.placement-draft');await wait();
  const d=await look('.placement-draft');check('Try exact numbers',d);
  assert.equal(d.save,d.want.save,'Save uses the app accent');
  if(light)assert(lum(d.bg)>180,'light theme gives a light screen');else assert(lum(d.bg)<80,'dark theme gives a dark screen');
  const fields=await p.$$eval('.placement-draft [data-field]',a=>a.map(e=>e.dataset.field));
  assert.deepEqual(fields,['width','rot','opacity','bend','taper'],'Wrap, which changes nothing, is not offered');
  const fs=await p.$eval('.placement-draft [data-field=width]',e=>parseFloat(getComputedStyle(e).fontSize));
  assert(fs>=16,'number boxes are 16 px so the iPad does not zoom in');
  await p.click('.placement-draft [data-keep]');await wait();
  assert.equal(await p.$('.placement-draft'),null,'Close and keep for later closes it');
  // the 3D file look, from a tiny one-triangle GLB
  await p.evaluate(()=>{
    const pos=new Float32Array([0,0,0, 1,0,0, 0,1.8,0]),bin=new Uint8Array(pos.buffer);
    const obj={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],
      buffers:[{byteLength:bin.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:bin.length}],
      accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1.8,0]}]};
    let txt=JSON.stringify(obj);while(txt.length%4)txt+=' ';
    const raw=new TextEncoder().encode(txt),total=12+8+raw.length+8+bin.length,b=new ArrayBuffer(total),v=new DataView(b);
    v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,total,true);
    v.setUint32(12,raw.length,true);v.setUint32(16,0x4e4f534a,true);new Uint8Array(b,20).set(raw);
    const o=20+raw.length;v.setUint32(o,bin.length,true);v.setUint32(o+4,0x004e4942,true);new Uint8Array(b,o+8).set(bin);
    const dt=new DataTransfer();dt.items.add(new File([b],'tri.glb',{type:'model/gltf-binary'}));
    const i=document.querySelector('#modelFile');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await p.waitForSelector('.model-preview',{timeout:15000});await wait();
  check('the 3D file look',await look('.model-preview'));
  const text=await p.$eval('.model-preview p',e=>e.textContent);
  assert(!/orbit|read-only/i.test(text),'the 3D file look says it in everyday words: '+text);
  await p.click('.model-preview [data-close]');await wait();
  assert.deepEqual(errors,[],'no page errors');
  console.log('PASS Try exact numbers and the 3D file look use the app colours ('+(light?'light':'dark')+')');
}
