// t347 Ink check on very fine ink already on the skin said "pick an artist who does fine line", which
// only makes sense for a piece still to be done. A planned piece keeps that advice; ink on your skin
// now just says it is fine line work and will soften with time (QA batch 183).
import assert from 'node:assert/strict';
export default async function(p){
 const wait=(n=300)=>new Promise(r=>setTimeout(r,n));
 await p.waitForFunction(()=>window.__ink&&window.__ink.ready());await wait(1200);
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const all=await p.evaluate(()=>JSON.parse(JSON.stringify(window.__ink.state().tattoos)));
 const sun=all.find(t=>/Sunburst/.test(t.name))||all[0];
 const check=async()=>{
  await p.$eval('#bInkCheck',e=>e.click());
  await p.waitForFunction(id=>{const r=window.__ink.inkCheck();return r&&r.id===id&&r.items.length&&!document.querySelector('#icText').textContent.includes('Checking');},{timeout:60000},sun.id);
  const r=await p.evaluate(()=>window.__ink.inkCheck());await p.click('#icClose');await wait(200);return r;
 };
 const set=(status)=>p.evaluate((id,status)=>{const s=window.__ink.state(),t=s.tattoos.find(t=>t.id===id);t.status=status;t.locked=false;t.width=0.3*2.54/100*175/s.heightCm;window.__ink.commitTest();},sun.id,status);
 await set('planned');await wait(300);
 await (await p.$$('#ldList .ld-tat'))[all.indexOf(sun)].click();await wait(400);
 await p.evaluate(()=>{document.querySelector('#editorAdvanced').open=true;});
 let r=await check();
 assert.ok(r.items.some(t=>/pick an artist who does fine line/.test(t)),'planned: artist advice '+JSON.stringify(r.items));
 await set('existing');await wait(300);
 const before=await p.evaluate(()=>JSON.stringify(window.__ink.state()));
 r=await check();
 assert.ok(!r.items.some(t=>/pick an artist/.test(t)),'on my skin: no artist advice '+JSON.stringify(r.items));
 assert.ok(r.items.includes('This is fine line work, so expect it to soften with time.'),'on my skin: says it softens '+JSON.stringify(r.items));
 assert.equal(await p.evaluate(()=>JSON.stringify(window.__ink.state())),before,'looking changes nothing');
 assert.deepEqual(errs,[],'no page errors');
 console.log('PASS t347 fine line on my skin: planned keeps the artist advice, ink on the skin only says it softens');
}
