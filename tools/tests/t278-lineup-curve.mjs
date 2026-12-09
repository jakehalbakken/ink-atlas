import assert from 'node:assert/strict';
// Line up tattoos across a curve: a chest piece lined up with one by the shoulder walks there along the skin,
// so no way of lining up is refused for leaving the surface (QA batch 94)
export default async function(p){
 const wait=(n=400)=>new Promise(r=>setTimeout(r,n));
 const S=()=>p.evaluate(()=>JSON.stringify(window.__ink.state()));const U=()=>p.evaluate(()=>window.__ink.undoLen());
 await p.evaluate(()=>{const s=window.__ink.state();s.tattoos=s.tattoos.filter(t=>t.name.includes('Sunburst'));s.tattoos[0].locked=false;s.tattoos[0].status='planned';window.__ink.commitTest();});
 await p.click('#ldList .ld-tat');if(!await p.$eval('#editorAdvanced',e=>e.open))await p.click('#editorAdvanced > summary');await p.click('#bDup');await p.click('#full');await wait();
 const pair=await p.evaluate(()=>window.__ink.state().tattoos.map(t=>t.normal));const bend=Math.acos(pair[0].reduce((s,x,i)=>s+x*pair[1][i],0))*180/Math.PI;assert(bend>25,'the two sit on a curve: '+bend.toFixed(0)+' degrees apart');
 const preview=async(mode)=>{await p.click('#projectsBtn');await p.click('#openPlacement');await wait();await p.select('#ink-placement-tools [data-operation]','align');await p.select('#ink-placement-tools [data-mode]',mode);await p.click('#ink-placement-tools [data-preview]');await wait();return {st:await p.$eval('#ink-placement-tools [data-status]',e=>e.textContent),off:await p.$eval('#ink-placement-tools [data-apply]',e=>e.disabled)};};
 for(const mode of ['centerX','centerY','centerBoth','left','right','top','bottom','spaceRight','spaceLeft','spaceAbove','spaceBelow']){
  const before=await S(),u0=await U();const {st,off}=await preview(mode);
  assert.doesNotMatch(st,/left the expected surface|Could not/,mode+' is not refused: '+st);assert(!off,mode+' can be applied');
  await p.click('#ink-placement-tools [data-apply]');await wait(500);assert.equal(await U(),u0+1,mode+' is one undo step');
  const onSkin=await p.evaluate(()=>window.__ink.state().tattoos.every(t=>t.pos.every(Number.isFinite)));assert(onSkin,mode+' lands somewhere real');
  // a second line-up the same way finds nothing to do
  const again=await preview(mode);assert.match(again.st,/Already lined up/,mode+' again: '+again.st);await p.keyboard.press('Escape');await wait(200);if(await p.$('#ink-placement-tools [data-cancel]'))await p.click('#ink-placement-tools [data-cancel]');await wait(200);
  await p.click('#undo');await wait(400);assert.equal(await S(),before,mode+': undo puts it back');
  console.log('ok',mode,st);
 }
 console.log('PASS every way of lining up works across the curve of the chest and shoulder, one undo step each, and a second go finds nothing to do');
}
