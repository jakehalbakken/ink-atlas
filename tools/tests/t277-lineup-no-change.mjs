import assert from 'node:assert/strict';
// Line up tattoos: a line-up that leaves the tattoo where it already is takes no undo step and keeps Redo (QA batch 93)
export default async function(p){
 const wait=(n=400)=>new Promise(r=>setTimeout(r,n));
 const open=async()=>{await p.click('#projectsBtn');await p.click('#openPlacement');await wait();};
 const S=()=>p.evaluate(()=>JSON.stringify(window.__ink.state()));const U=()=>p.evaluate(()=>window.__ink.undoLen());
 const redoOn=()=>p.$eval('#redo',e=>!e.disabled);
 await p.evaluate(()=>{const s=window.__ink.state();s.tattoos=s.tattoos.filter(t=>t.name.includes('Sunburst'));s.tattoos[0].locked=false;s.tattoos[0].status='planned';window.__ink.commitTest();});
 await p.click('#ldList .ld-tat');if(!await p.$eval('#editorAdvanced',e=>e.open))await p.click('#editorAdvanced > summary');await p.click('#bDup');await p.click('#full');await wait();
 const preview=async(mode)=>{await open();await p.select('#ink-placement-tools [data-operation]','align');await p.select('#ink-placement-tools [data-mode]',mode);await p.click('#ink-placement-tools [data-preview]');await wait();assert(!(await p.$eval('#ink-placement-tools [data-apply]',e=>e.disabled)),await p.$eval('#ink-placement-tools [data-status]',e=>e.textContent));return p.$eval('#ink-placement-tools [data-status]',e=>e.textContent);};
 // first line-up really moves it: one step
 let u0=await U();await preview('centerY');await p.click('#ink-placement-tools [data-apply]');await wait();assert.equal(await U(),u0+1,'a real line-up is one undo step');
 // a rename taken back, so Redo is on
 await p.click('#ldList .ld-tat');await wait(300);const ur=await U();await p.evaluate(()=>{const n=document.querySelector('#name');n.value='Lined up';n.dispatchEvent(new Event('change'));});await wait(200);assert.equal(await U(),ur+1,'the rename took a step');await p.click('#undo');await wait(200);assert(await redoOn(),'Redo is on');
 const before=await S(),u1=await U();
 const st=await preview('centerY');console.log('second preview:',st);assert.match(st,/Already lined up/,'Preview says it is already lined up');
 await p.click('#ink-placement-tools [data-apply]');await wait();
 assert.equal(await U(),u1,'lining it up where it already is takes no undo step');assert.equal(await S(),before,'nothing changed');assert(await redoOn(),'Redo kept');
 assert(!(await p.$('#ink-placement-tools')),'the tools close');
 // a real move after it still takes its step and undoes cleanly
 const st2=await preview('bottom');assert.doesNotMatch(st2,/Already/);await p.click('#ink-placement-tools [data-apply]');await wait();assert.equal(await U(),u1+1,'a real move is one step');assert.notEqual(await S(),before);
 await p.click('#undo');await wait();assert.equal(await S(),before,'undo puts it back');
 console.log('PASS line-up where it already is takes no step; a real one still does');
}
