import assert from 'node:assert/strict';
// Line up with your photos speaks plainly: no reference, locally, separate-copy, MiB or megapixel words (QA batch 131)
export default async function(p){
 const wait=(n=500)=>new Promise(r=>setTimeout(r,n));
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const bad=/reference|locally|separate-copy|separate fitted|megapixel|MiB|unavailable|in this preview|uploaded|shown photo/i;
 await p.click('#projectsBtn');await wait(300);await p.click('#openPhotoFit');await wait(900);
 const H='#ink-photo-fit';
 const words=()=>p.$eval(H,e=>e.innerText+' '+[...e.querySelectorAll('[alt]')].map(x=>x.alt).join(' '));
 let t=await words();
 assert.ok(t.includes('Your photos'),'photos are headed Your photos');
 assert.ok(t.includes('Photo to show'),'the picker reads Photo to show');
 assert.ok(t.includes('Remove this photo'),'Remove this photo');
 assert.ok(!bad.test(t),'no jargon before a photo: '+(t.match(bad)||[])[0]);
 await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').fillRect(10,10,20,40);const blob=await new Promise(r=>c.toBlob(r));const dt=new DataTransfer();dt.items.add(new File([blob],'me.png',{type:'image/png'}));const input=document.querySelector('[data-file=front]');input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));});await wait(900);
 t=await words();
 assert.ok(t.includes('Photo added. It stays on this screen and is not saved with the project.'),'photo added says where it stays');
 assert.ok(!bad.test(t),'no jargon with a photo: '+(t.match(bad)||[])[0]);
 await p.click(H+' [data-reset]');await wait();
 t=await words();
 assert.ok(t.includes('Sliders set back'),'reset says the sliders are back');
 assert.ok(!bad.test(t),'no jargon after reset: '+(t.match(bad)||[])[0]);
 // the back view's empty note
 await p.select(H+' [data-reference]','back');await wait();
 t=await words();
 assert.ok(!bad.test(t),'no jargon on the back view: '+(t.match(bad)||[])[0]);
 await p.click(H+' [data-close]');await wait();
 assert.equal(await p.$(H),null,'Cancel closes it');
 assert.deepEqual(errs,[],'no page errors');
 console.log('PASS Line up with your photos in plain words');
}
