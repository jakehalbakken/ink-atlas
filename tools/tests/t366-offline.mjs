// Offline mode (2026-12-22, Jake: "I need an offline mode"). After one visit online the app opens and
// works with no internet: the body, the fonts (from this site, never Google Fonts), the scan reader,
// the photo tools (fetched in the background into their own cache), and saves. Going offline says so
// once; Plan > On this device > Use with no internet says it is ready.
import assert from 'node:assert/strict';
export default async function(p){
 const wait=(n=400)=>new Promise(r=>setTimeout(r,n));
 const offsite=[];p.on('request',(r)=>{const u=r.url();if(!/^http:\/\/127\.0\.0\.1/.test(u)&&!/^(data|blob):/.test(u))offsite.push(u);});
 // 1. the service worker takes the page and the photo tools are fetched in the background
 await p.evaluate(()=>localStorage.setItem('ia-offline-fetch','1'));await p.reload({waitUntil:'load'});
 await p.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller,{timeout:60000}).catch(async()=>{await p.reload({waitUntil:'load'});await p.waitForFunction(()=>navigator.serviceWorker.controller,{timeout:60000});});
 await p.waitForFunction(()=>/^Ready\./.test(document.querySelector('#offlineWord')?.textContent||''),{timeout:180000});
 const caches=await p.evaluate(async()=>{const out={};for(const k of await caches.keys()){const c=await caches.open(k);out[k]=(await c.keys()).map(r=>new URL(r.url).pathname);}return out;});
 const pre=Object.entries(caches).find(([k])=>/precache/.test(k))[1].join('\n');
 for(const re of [/index-[^/]+\.js/,/three-[^/]+\.js/,/body-[^/]+\.js/,/scan-worker-[^/]+\.js/,/draco_decoder-[^/]+\.wasm/,/figtree-latin-wght-normal[^/]*\.woff2/,/bricolage-grotesque-latin-opsz-normal[^/]*\.woff2/,/index\.html/,/tee-male-[^/]+\.bin/,/joggers-female-[^/]+\.bin/,/tee-white-[^/]+\.webp/])assert.match(pre,re,'kept for offline: '+re);
 const vis=Object.entries(caches).find(([k])=>/^ink-atlas-vision-[0-9a-f]{10}$/.test(k));
 assert.ok(vis,'photo tools cache named after its contents: '+Object.keys(caches).join(', '));
 for(const f of ['magic_touch.tflite','pose_landmarker_full.task','face_landmarker.task','hair_segmenter.tflite','selfie_multiclass_256x256.tflite'])assert.ok(vis[1].some(u=>u.endsWith('/vision/'+f)),'model kept: '+f);
 assert.ok(vis[1].some(u=>/vision_wasm(_nosimd)?_internal\.wasm$/.test(u)),'runtime kept');
 assert.deepEqual(offsite,[],'nothing is fetched from another site (fonts are served from here)');
 // 2. a change online, saved
 await p.evaluate(()=>{const s=window.__ink.state();s.tattoos[0].name='Named before going offline';window.__ink.commitTest();});
 await wait(1500);
 // 3. offline: says so once, keeps working and saving
 await p.setOfflineMode(true);
 await p.waitForFunction(()=>{const t=document.querySelector('#toast');return t&&!t.hidden&&/offline/i.test(t.textContent);},{timeout:8000});
 assert.match(await p.$eval('#toast',t=>t.textContent),/keeps working and saving on this device/);
 await p.evaluate(()=>{const s=window.__ink.state();s.tattoos[0].name='Named while offline';window.__ink.commitTest();});
 await wait(1500);
 // clothes go on with no internet too
 await p.evaluate(()=>window.__ink.setClothes({top:'crew'}));assert.equal(await p.evaluate(()=>{const c=window.__ink.clothes();return c.top+' '+(c.meshes[0].tris>1000);}),'crew true','a garment never worn before opens offline');await p.evaluate(()=>window.__ink.setClothes({top:'none'}));
 // 4. opened again with no internet
 await p.reload({waitUntil:'load',timeout:60000});
 await p.waitForFunction(()=>window.__ink&&window.__ink.ready(),{timeout:60000});
 assert.equal(await p.evaluate(()=>navigator.onLine),false,'really offline');
 assert.equal(await p.evaluate(()=>window.__ink.state().tattoos[0].name),'Named while offline','the edit made offline is kept');
 const fonts=await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([document.fonts.load('16px Figtree'),document.fonts.load('600 22px "Bricolage Grotesque"')]);return[document.fonts.check('16px Figtree'),document.fonts.check('600 22px "Bricolage Grotesque"'),[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)];});
 assert.ok(fonts[0]&&fonts[1]&&fonts[2].includes('Figtree')&&fonts[2].includes('Bricolage Grotesque'),'both fonts load with no internet: '+JSON.stringify(fonts));
 // the body is drawn and the photo tools' files and the scan reader answer from the device
 const got=await p.evaluate(async()=>{const r={};for(const f of ['vision/magic_touch.tflite','vision/selfie_multiclass_256x256.tflite','sw.js']){try{r[f]=(await fetch(f)).status;}catch(e){r[f]='failed';}}
   const pre=(await caches.keys()).find(k=>/precache/.test(k));const keys=(await (await caches.open(pre)).keys()).map(q=>q.url);const sw=keys.find(u=>/scan-worker-/.test(u));r.scan=(await fetch(sw.replace(/\?.*$/,''))).status;return r;});
 assert.equal(got['vision/magic_touch.tflite'],200,'cutout model offline');assert.equal(got['vision/selfie_multiclass_256x256.tflite'],200,'skin model offline');assert.equal(got.scan,200,'scan reader offline');
 // a photo tool really runs with no internet: the cutout model loads from the device
 const cut=await p.evaluate(async()=>{try{return await window.__ink.cutoutReady();}catch(e){return 'failed: '+e.message;}});
 assert.equal(cut,true,'automatic cutout loads offline: '+cut);
 // 5. the line in Plan > On this device
 await p.click('#projectsBtn');await wait(500);
 const card=await p.$eval('#offlineCard',b=>{const r=b.getBoundingClientRect();return{w:r.width,h:r.height,text:b.textContent};});
 assert.ok(card.h>=44,'card is 44 pt');assert.match(card.text,/Use with no internet.*Ready\./);
 await p.click('#offlineCard');await wait(300);
 assert.match(await p.$eval('#toast',t=>t.textContent),/You're offline now\. Everything you do keeps saving on this device/);
 // 6. back online
 await p.setOfflineMode(false);
 await p.waitForFunction(()=>/back online/i.test(document.querySelector('#toast')?.textContent||''),{timeout:8000});
 console.log('PASS t366 offline mode: app, fonts, scan reader and photo tools kept; opens, edits and saves with no internet; says offline once and back online; 44 pt line in Plan');
}
