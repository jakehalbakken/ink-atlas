// t331 Steps that need the standing body (Try other spots, paint an area, line it up, if your body changes)
// only said "Turn off the pose first", and the way back to Standing is deep in Preview > Pose. Now the
// note has a Stand up button: it stands the body up, and the step then works. The project is unchanged.
import assert from 'node:assert/strict';
export default async function(p){
 const wait=(n=300)=>new Promise(r=>setTimeout(r,n));
 await p.waitForFunction(()=>window.__ink&&window.__ink.ready());await wait(1200);
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await (await p.$$('#ldList .ld-tat'))[0].click();await wait(400);
 const id=await p.evaluate(()=>window.__ink.state().tattoos[0].id);
 await p.evaluate(()=>window.__ink.setPose('armsLifted'));
 await p.waitForFunction(()=>{const s=window.__ink.pose();return s.active&&s.settled;},{timeout:20000});
 const before=await p.evaluate(()=>JSON.stringify(window.__ink.state()));
 await p.evaluate(()=>{document.querySelector('#editorAdvanced').open=true;});
 await p.$eval('#bSpots',e=>e.click());await wait(300);
 await p.$eval('#spotChoices [data-spot="calf"]',e=>e.click());await wait(200);
 const msg=await p.$eval('#toast',e=>e.textContent);
 assert.match(msg,/Turn off the pose first, then try spots\./,'says why: '+msg);
 const btn=await p.$('#toast button');assert.ok(btn,'the note has a button: '+msg);
 assert.equal(await p.$eval('#toast button',e=>e.textContent),'Stand up');
 assert.ok(await p.$eval('#toast button',e=>e.getBoundingClientRect().height>=44),'Stand up big enough');
 assert.equal(await p.evaluate(()=>JSON.stringify(window.__ink.state())),before,'the refused step changed nothing');
 await p.$eval('#toast button',e=>e.click());
 await p.waitForFunction(()=>{const s=window.__ink.pose();return !s.active&&s.settled;},{timeout:20000});
 assert.equal(await p.evaluate(()=>JSON.stringify(window.__ink.state())),before,'standing up changes nothing saved');
 await p.$eval('#spotChoices [data-spot="calf"]',e=>e.click());await wait(300);
 const moved=await p.evaluate(i=>JSON.stringify(window.__ink.state().tattoos.find(t=>t.id===i)),id);
 assert.notEqual(moved,JSON.stringify(JSON.parse(before).tattoos.find(t=>t.id===id)),'the spot works once standing');
 assert.deepEqual(errs,[],'no page errors');
 console.log('PASS t331 stand up: the pose note offers Stand up, it stands the body, the step then works, nothing saved changed');
}
