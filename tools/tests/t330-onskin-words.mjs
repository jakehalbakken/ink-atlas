// t330 Ink check on a tattoo already on the skin offered "Make it N in wide", and the tap only said
// "Ink already on you keeps its size". Now ink on your skin gets no resize button at all (a planned one
// still does), and the notes about ink on your skin say "on your skin" and "On my skin" like the switch.
import assert from 'node:assert/strict';
export default async function(p){
 const wait=(n=300)=>new Promise(r=>setTimeout(r,n));
 await p.waitForFunction(()=>window.__ink&&window.__ink.ready());await wait(1200);
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const all=await p.evaluate(()=>JSON.parse(JSON.stringify(window.__ink.state().tattoos)));
 const sun=all.find(t=>/Sunburst/.test(t.name))||all[0];
 const toasts=[];await p.exposeFunction('__t330toast',s=>toasts.push(s));
 await p.evaluate(()=>{const el=document.querySelector('#toast');new MutationObserver(()=>{const s=el.textContent.trim();if(s&&!el.hidden)window.__t330toast(s);}).observe(el,{childList:true,subtree:true,characterData:true,attributes:true});});
 const check=async()=>{
  await p.$eval('#bInkCheck',e=>e.click());
  await p.waitForFunction(id=>{const r=window.__ink.inkCheck();return r&&r.id===id&&r.items.length&&!document.querySelector('#icText').textContent.includes('Checking');},{timeout:60000},sun.id);
  const r=await p.evaluate(()=>window.__ink.inkCheck());const hidden=await p.$eval('#icResize',e=>e.hidden);
  await p.click('#icClose');await wait(200);return {r,hidden};
 };
 // a planned piece at an inch: lines too fine, the button is there
 await p.evaluate(id=>{const s=window.__ink.state(),t=s.tattoos.find(t=>t.id===id);t.status='planned';t.locked=false;t.width=1*2.54/100*175/s.heightCm;window.__ink.commitTest();},sun.id);await wait(300);
 await (await p.$$('#ldList .ld-tat'))[all.indexOf(sun)].click();await wait(400);
 await p.evaluate(()=>{document.querySelector('#editorAdvanced').open=true;});
 let c=await check();
 assert.ok(c.r.wantIn>1,'planned: a size that fixes it '+c.r.wantIn);
 assert.equal(c.hidden,false,'planned: Make it wider is offered');
 // the same piece on my skin: the check still says what it found, with no button that can only say no
 await p.evaluate(id=>{const s=window.__ink.state(),t=s.tattoos.find(t=>t.id===id);t.status='existing';window.__ink.commitTest();},sun.id);await wait(300);
 const before=await p.evaluate(()=>JSON.stringify(window.__ink.state()));
 c=await check();
 assert.ok(c.r.wantIn>1,'on my skin: still says the width '+c.r.wantIn);
 assert.equal(c.hidden,true,'on my skin: no Make it wider button');
 assert.equal(await p.evaluate(()=>JSON.stringify(window.__ink.state())),before,'looking changes nothing');
 // Find room for it on ink already on the skin says it in the switch's words
 await p.evaluate(()=>{document.querySelector('#editorAdvanced').open=true;});
 await p.$eval('#bRoom',e=>e.click());await wait(400);
 assert.ok(toasts.includes('This one is on your skin, so it stays where it is.'),'room note: '+JSON.stringify(toasts));
 assert.ok(!toasts.some(s=>/already on you/i.test(s)),'no old words: '+JSON.stringify(toasts));
 assert.deepEqual(errs,[],'no page errors');
 console.log('PASS t330 on my skin words: no resize button for ink on the skin, planned still has it, notes in the switch words');
}
