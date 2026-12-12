import assert from 'node:assert/strict';
// Share > Sketch on a body patch speaks in everyday words: no UV unwrap, local patch, validated PNG or pending patch.
const JARGON=/\bUV\b|unwrap|validat|handed off|calibrated|local patch|flat projection|pending patch|Apply tattoo PNG|transparent PNG|existing-ink reference|Confirm clear|temporary/i;
export default async function(p){
  const wait=(n=500)=>new Promise(r=>setTimeout(r,n));
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const seen=[];const grab=async sel=>{const t=await p.$eval(sel,e=>[e.innerText,...[...e.querySelectorAll('[aria-label],img[alt]')].map(x=>x.getAttribute('aria-label')||x.alt),e.getAttribute('aria-label')||''].join('\n'));seen.push(t);return t;};
  const before=await p.evaluate(()=>window.__ink.state().tattoos.length);
  await p.click('#shareBtn');await p.click('#cSketch');await p.waitForSelector('.patch-chooser');
  const chooser=await grab('.patch-chooser');
  assert.match(chooser,/Where do you want to draw\?/,'the chooser asks where to draw');
  assert.match(chooser,/Your tattoos stay as they are/,'the chooser says tattoos stay as they are');
  await p.click('[data-area=view]');await p.waitForSelector('.patch-exchange');await wait(300);
  const ex=await grab('.patch-exchange');
  for(const w of ['Save the guide','Bring in your drawing','Add to body','Throw away this guide','Draw here instead','A flat square of skin to draw on','Nothing on the body changes until you add your drawing','see-through PNG'])assert(ex.includes(w),'the exchange screen says: '+w);
  await p.click('[data-draw-here]');await p.waitForSelector('.flat-patch-draw canvas');
  const fl=await grab('.flat-patch-draw');
  assert.match(fl,/Draw on this square of skin/,'the drawing screen is named in plain words');
  assert.match(fl,/A flat square of skin, 768 × 768\. Press harder with the Pencil/,'the drawing tip is plain');
  assert.match(fl,/Nothing is kept until you tap Use drawing/,'the status says what keeps the drawing');
  const r=await p.$eval('.flat-patch-draw canvas',e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};});
  await p.mouse.move(r.x+r.w*.49,r.y+r.h*.5);await p.mouse.down();await p.mouse.move(r.x+r.w*.51,r.y+r.h*.5,{steps:5});await p.mouse.up();
  await p.click('[data-use]');await wait();
  const ready=await grab('.patch-exchange');
  assert.match(ready,/Your drawing is ready\. Check that it lines up, tick the box, then tap Add to body\./,'the ready line names the Add to body button');
  assert.match(ready,/I kept the whole square as it was/,'the tick box is in plain words');
  assert.equal(await p.evaluate(()=>window.__ink.state().tattoos.length),before,'nothing added before Add to body');
  await p.click('[data-confirm-alignment]');await p.click('.patch-exchange [data-apply]');await wait(900);
  assert.equal(await p.evaluate(()=>window.__ink.state().tattoos.length),before+1,'Add to body adds the drawing');
  for(const t of seen){const m=t.match(JARGON);assert(!m,'no jargon on the sketch screens: '+(m&&m[0]));}
  assert.deepEqual(errors,[],'no page errors');
  console.log('PASS sketch on a body patch in plain words: chooser, guide screen, drawing screen and the ready line');
}
