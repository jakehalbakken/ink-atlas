import assert from 'node:assert/strict';
// The artwork library speaks plainly: no source, metadata, identity or unavailable words (QA batch 132)
export default async function(p){
 const wait=(n=500)=>new Promise(r=>setTimeout(r,n));
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const bad=/original source|metadata|identity|unavailable|retained|committed|invalid|MiB|preview/i;
 await p.click('#projectsBtn');await wait(300);await p.click('#openArtworkLibrary');await wait(900);
 const H='.al-card';await p.waitForSelector(H);
 const root=await p.evaluateHandle(()=>document.querySelector('.al-card').closest('[role=dialog],dialog,section,.modal,div[id]'));
 const words=()=>root.evaluate(e=>e.innerText+' '+[...e.querySelectorAll('[alt],[aria-label]')].map(x=>(x.alt||'')+' '+(x.getAttribute('aria-label')||'')).join(' '));
 let t=await words();
 assert.ok(t.includes('Show first pictures'),'the toggle reads Show first pictures');
 assert.ok(!bad.test(t),'no jargon: '+(t.match(bad)||[])[0]);
 await p.click(H);await wait();await p.click('[data-preview-toggle]');await wait();
 t=await words();
 assert.ok(t.includes('Show cleaned-up pictures'),'the toggle flips to Show cleaned-up pictures');
 assert.equal(await p.$eval('.al-card img',e=>e.alt),'The picture as first added');
 assert.ok(!bad.test(t),'no jargon with first pictures shown: '+(t.match(bad)||[])[0]);
 assert.deepEqual(errs,[],'no page errors');
 // the messages it can show, read from the built code
 const src=await p.evaluate(async()=>{const urls=[...document.scripts].map(s=>s.src).concat(performance.getEntriesByType('resource').map(r=>r.name)).filter(u=>/\.js(\?|$)/.test(u));let all='';for(const u of new Set(urls)){try{all+=await (await fetch(u)).text();}catch{}}return all;});
 for(const old of ['Project storage is unavailable. Draft retained','Artwork image unavailable','Board metadata exceeds','Placement is unavailable','Board saving is unavailable','no complete linked identity','Original source or current artwork image is missing'])assert.ok(!src.includes(old),'old message gone: '+old);
 for(const now of ['The picture could not be found. Nothing was placed.','Board saved. Your artwork and tattoos are unchanged.','This picture cannot be linked. Place an independent copy instead.'])assert.ok(src.includes(now),'new message there: '+now);
 console.log('PASS the artwork library in plain words');
}
