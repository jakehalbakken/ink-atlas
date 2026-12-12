import assert from 'node:assert/strict';
// Line up tattoos speaks plainly: no bitmap, reference, centerline or projection words on the screen (QA batch 127)
export default async function(p){
 const wait=(n=400)=>new Promise(r=>setTimeout(r,n));
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.evaluate(()=>{const s=window.__ink.state();const t=s.tattoos.find(t=>t.name.includes('Sunburst'))||s.tattoos[0];t.locked=false;t.status='planned';window.__ink.commitTest();});
 await p.click('#ldList .ld-tat');await wait();
 await p.click('#projectsBtn');await p.click('#openPlacement');await wait(600);
 const H='#ink-placement-tools';
 const words=()=>p.$eval(H,e=>e.innerText);
 assert.equal(await p.$eval(H,e=>e.getAttribute('aria-label')),'Line up tattoos','the screen is named as its title');
 const t=await words();
 for(const w of ['Tattoo to move','What to do','Line it up with','Line up by'])assert.ok(t.includes(w),'shows '+w);
 const bad=/bitmap|reference|centerline|projection|curvature|Operation|retained|opposite-body/i;
 assert.ok(!bad.test(t),'no jargon: '+(t.match(bad)||[])[0]);
 await p.select(H+' [data-operation]','imageMirror');await wait();
 const m=await p.$eval(H+' [data-explain]',e=>e.textContent);
 assert.match(m,/Flips the picture where it is/,'mirror explained plainly: '+m);assert.ok(!bad.test(m),m);
 await p.select(H+' [data-operation]','bodySymmetry');await wait();
 const c=await p.$eval(H+' [data-explain]',e=>e.textContent);
 assert.match(c,/other side of the body/,'copy explained plainly: '+c);assert.ok(!bad.test(c),c);
 await p.click(H+' [data-preview]');await wait(800);
 const st=await p.$eval(H+' [data-status]',e=>e.textContent);
 assert.ok(!bad.test(st),'preview status plain: '+st);
 await p.click(H+' [data-close]');await wait();
 assert.equal(await p.$(H),null,'Cancel closes it');
 assert.deepEqual(errs,[],'no page errors');
 console.log('PASS Line up tattoos in plain words');
}
