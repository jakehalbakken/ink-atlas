// Try other spots: tapping the spot the tattoo is already on, or the side it is already on,
// moves nothing, so it adds no Undo step and keeps Redo (QA batch 95). A new spot is still one step.
import assert from 'node:assert/strict';
export default async function(p){
 const wait=(n=300)=>new Promise(r=>setTimeout(r,n));
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.waitForFunction(()=>window.__ink&&window.__ink.ready());await wait(1200);
 await (await p.$$('#ldList .ld-tat'))[1].click();await wait(300);
 const id=await p.evaluate(()=>window.__ink.selected());
 await p.evaluate(()=>{document.querySelector('#editorAdvanced').open=true;});
 await p.$eval('#bSpots',e=>e.click());await wait(300);
 assert.equal(await p.$eval('#spotPop',e=>e.hidden),false,'panel opens');
 const u=()=>p.evaluate(()=>window.__ink.undoLen());
 const st=()=>p.evaluate(()=>JSON.stringify(window.__ink.state()));
 await p.$eval('#spotSide [data-side="L"]',e=>e.click());await wait(100);
 const u0=await u();
 await p.$eval('#spotChoices [data-spot="wrist"]',e=>e.click());await wait(200);
 assert.equal(await u(),u0+1,'a new spot is one step');
 const s1=await st();
 // make a Redo to keep: a small turn, then undo it
 await p.evaluate(()=>{document.querySelector('#spotPop').hidden=true;});
 await p.keyboard.press(']');await wait(100);
 await p.evaluate(()=>window.__ink.undo());await wait(200);
 assert.equal(await st(),s1,'undo of the turn puts it back');
 const redoOn=()=>p.$eval('#redo',e=>!e.disabled);
 assert.equal(await redoOn(),true,'Redo is there');
 await p.$eval('#bSpots',e=>e.click());await wait(300);
 const u1=await u();
 await p.$eval('#spotChoices [data-spot="wrist"]',e=>e.click());await wait(200);
 assert.equal(await u(),u1,'the same spot again adds no Undo step');
 assert.equal(await st(),s1,'nothing moved');
 await p.$eval('#spotSide [data-side="L"]',e=>e.click());await wait(200);
 assert.equal(await u(),u1,'the same side again adds no Undo step');
 assert.equal(await redoOn(),true,'Redo kept');
 await p.$eval('#spotSide [data-side="R"]',e=>e.click());await wait(200);
 assert.equal(await u(),u1+1,'the other side is one step');
 assert.notEqual(await st(),s1,'and it moved');
 assert.deepEqual(errs,[]);
 console.log('PASS t279 a spot tapped again takes no Undo step, Redo kept, a new spot or side still one step',id);
}
