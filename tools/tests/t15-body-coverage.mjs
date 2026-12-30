import assert from 'node:assert/strict';
export default async function(p){
 const wait=(n=500)=>new Promise(r=>setTimeout(r,n));const open=async id=>{await p.click('#projectsBtn');await p.click(id);await wait(900);};
 await open('#openBodyTools');await p.click('[data-mode=pin]');
 const r=await p.$eval('.bt-stage',e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};});
 await p.mouse.click(r.x+r.w*.5,r.y+r.h*.38);await wait();
 assert(!(await p.$eval('#bt-text',x=>x.disabled)),'body pin picked');await p.type('#bt-text','Leave breathing room here.');await p.click('[data-save]');await wait();
 assert.equal(await p.evaluate(()=>window.__ink.state().notes.filter(n=>n.anchor).length),1);
 await p.reload({waitUntil:'load'});await wait(1500);await open('#openBodyTools');
 assert.equal(await p.evaluate(()=>document.querySelector('#ink-body-tools').__bodyToolsTest().notes.filter(n=>n.anchor).length),1,'pin persists');
 await p.click('[data-mode=measure]');await p.mouse.click(r.x+r.w*.5,r.y+r.h*.38);await p.mouse.click(r.x+r.w*.5,r.y+r.h*.46);await wait();
 assert((await p.$eval('.bt-measure',e=>e.textContent)).includes('cm'),'ruler reports cm');
 await p.screenshot({path:'shots/body-ruler.png'});await p.click('#ink-body-tools [data-close]');
 const before=await p.evaluate(()=>JSON.stringify(window.__ink.state()));await p.click('#lookBtn');await p.click('#clothesBtn');await wait(900);
 assert(await p.$eval('#clothesPop',e=>!e.hidden),'Plan > Clothes opens the clothes panel');
 await p.click('#clothesTop [data-top=long]');await p.click('#clothesBottom [data-bottom=shorts]');await p.waitForFunction(()=>!window.__ink.clothesFetching(),{timeout:20000});await p.evaluate(()=>window.__ink.clothesBounds());
 const c=await p.evaluate(()=>window.__ink.clothes());assert.deepEqual([c.top,c.bottom],['long','shorts']);assert(c.meshes.every(m=>m.visible&&m.tris>0));
 await p.screenshot({path:'shots/coverage-all.png'});await p.click('#clothesPop [data-close]');await p.evaluate(()=>window.__ink.setClothes({top:'none',bottom:'none'}));assert.equal(await p.evaluate(()=>JSON.stringify(window.__ink.state())),before);
 console.log('PASS t15 body pin save/reload, approximate ruler, clothes panel from Plan');
}
