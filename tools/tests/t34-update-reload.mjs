// A new service-worker version must never reload the app under Jake's hands or before
// the save has been written. Before any touch it reloads at once; after a touch it
// offers Reload and otherwise waits until the app leaves the screen.
import assert from 'node:assert/strict';
export default async function(p){
 const wait=(n=400)=>new Promise(r=>setTimeout(r,n));
 // 1. Untouched fresh launch: reloads straight away.
 await p.reload({waitUntil:'load'});await p.waitForFunction(()=>window.__ink?.ready(),{timeout:15000});
 await p.evaluate(()=>{window.__marker=1;});
 await Promise.all([p.waitForNavigation({waitUntil:'load',timeout:15000}),p.evaluate(()=>window.__ink.updateReady())]);
 await p.waitForFunction(()=>window.__ink?.ready(),{timeout:15000});assert.equal(await p.evaluate(()=>window.__marker),undefined,'untouched app reloads for the update');
 // 2. After a touch and a fresh edit: no reload, a Reload offer instead.
 await p.evaluate(()=>{window.__marker=2;window.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch'}));const s=window.__ink.state();s.tattoos[0].name='Edited just before the update';window.__ink.commitTest();window.__ink.updateReady();});
 await wait(1200);
 assert.equal(await p.evaluate(()=>window.__marker),2,'touched app is not reloaded under the user');
 assert.ok(await p.$eval('#toast',t=>!t.hidden&&/new version/i.test(t.textContent)&&!!t.querySelector('button')),'Reload offer shown');
 // 3. A short trip off the screen (the Dock, Control Centre, a notification) never reloads it.
 const hide=(on)=>p.evaluate((on)=>{if(on)Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});else delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));},on);
 await hide(true);await wait(600);await hide(false);await wait(1200);
 assert.equal(await p.evaluate(()=>window.__marker),2,'a moment off the screen does not reload the page');
 // 4. Back after a long time away, it is put in place, after the save is on disk.
 await p.evaluate(()=>{const s=window.__ink.state();s.tattoos[0].name='Edited a moment before leaving';window.__ink.commitTest();window.__ink.awayForUpdate(300);});
 await hide(true);await wait(700);
 assert.equal(await p.evaluate(()=>window.__marker),2,'it does not reload while it is away');
 await Promise.all([p.waitForNavigation({waitUntil:'load',timeout:15000}),hide(false)]);
 await p.waitForFunction(()=>window.__ink?.ready(),{timeout:15000});
 assert.equal(await p.evaluate(()=>window.__marker),undefined,'back after a long time away, the update is put in place');
 assert.equal(await p.evaluate(()=>window.__ink.state().tattoos[0].name),'Edited a moment before leaving','pending edit was saved before the reload');
 console.log('PASS t34 update reload: immediate when untouched, offered after touch, never on a moment off the screen, applied on coming back after a long time away with the save flushed first');
}
