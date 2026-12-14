// t332 Find room for it on a locked tattoo only said "Unlock this tattoo first", and Lock is back up
// in the sheet. Now the note has an Unlock button: it unlocks the tattoo as one undo step and opens
// the room view for it. Undo locks it again. A tattoo on your skin still stays put.
import assert from 'node:assert/strict';
export default async function(p){
 const wait=(n=300)=>new Promise(r=>setTimeout(r,n));
 await p.waitForFunction(()=>window.__ink&&window.__ink.ready());await wait(1200);
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const id=await p.evaluate(()=>{const t=window.__ink.state().tattoos.find(q=>q.status!=='existing');return t&&t.id;});
 assert.ok(id,'a planned tattoo to try');
 await p.evaluate(i=>window.__ink.select(i),id);await wait(400);
 assert.equal(await p.evaluate(()=>window.__ink.selected()),id,'picked the planned tattoo');
 await p.$eval('#bLock',e=>e.click());await wait(300);
 assert.equal(await p.evaluate(i=>window.__ink.state().tattoos.find(t=>t.id===i).locked,id),true,'locked');
 const before=await p.evaluate(()=>JSON.stringify(window.__ink.state()));
 await p.evaluate(()=>{document.querySelector('#editorAdvanced').open=true;});
 await p.$eval('#bRoom',e=>e.click());await wait(300);
 const msg=await p.$eval('#toast',e=>e.textContent);
 assert.match(msg,/locked in place/,'says why: '+msg);
 assert.doesNotMatch(msg,/Unlock this tattoo first/);
 const btn=await p.$('#toast button');assert.ok(btn,'the note has a button: '+msg);
 assert.equal(await p.$eval('#toast button',e=>e.textContent),'Unlock');
 assert.ok(await p.$eval('#toast button',e=>e.getBoundingClientRect().height>=44),'Unlock big enough');
 assert.equal(await p.evaluate(()=>JSON.stringify(window.__ink.state())),before,'the refused step changed nothing');
 assert.equal(await p.evaluate(()=>!document.querySelector('#roomBar')||document.querySelector('#roomBar').hidden),true,'room not open yet');
 await p.$eval('#toast button',e=>e.click());await wait(600);
 assert.equal(await p.evaluate(i=>window.__ink.state().tattoos.find(t=>t.id===i).locked,id),false,'unlocked');
 assert.equal(await p.evaluate(()=>!document.querySelector('#roomBar').hidden),true,'room view open for it');
 await p.$eval('#roomDone',e=>e.click());await wait(300);
 await p.$eval('#undo',e=>e.click());await wait(400);
 assert.equal(await p.evaluate(()=>JSON.stringify(window.__ink.state())),before,'one undo locks it again, nothing else changed');
 assert.deepEqual(errs,[],'no page errors');
 console.log('PASS t332 unlock from the note: Find room on a locked tattoo offers Unlock, it unlocks as one undo step and opens the room view');
}
