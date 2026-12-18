// The Liquify brush says its width on the skin (QA batch 193). Before, Size was a slider with no
// number and Strength had none either, so there was no telling how big a brush would be on the body.
// Now Size says the brush's width at real size in inches, measured where the tattoo is, growing with
// the slider and shrinking as the view zooms in, and Strength says its percent.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const pick = async (s) => { if (!(await p.$(s + '[aria-current]'))) await p.click(s); };
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true }); await wait(900);
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }
  await pick('#ldList .ld-tat'); await wait(900);
  const id = await p.evaluate(() => window.__ink.selected()); assert.ok(id, 'a tattoo is selected');
  if (await p.evaluate((id) => window.__ink.state().tattoos.find((x) => x.id === id).status === 'existing', id)) { await p.click('#bPlanned'); await wait(400); }
  await p.evaluate(() => document.querySelector('#bWarp').click()); await wait(500);
  await p.click('[data-wmode=liquify]'); await wait(600);
  const read = () => p.evaluate(() => ({ size: document.querySelector('#warpLiqIn')?.textContent || '', str: document.querySelector('#warpLiqStr').closest('.lbl')?.querySelector('.val')?.textContent || '' }));
  const inches = (s) => { const m = /^([\d.]+) in$/.exec(s); return m ? +m[1] : NaN; };
  const r0 = await read();
  assert.equal(r0.str, '50%', `Strength says its percent (${JSON.stringify(r0.str)})`);
  const d0 = inches(r0.size); assert.ok(d0 > 0, `Size says the brush width in inches (${JSON.stringify(r0.size)})`);
  // measured on its own: the tattoo's height on screen against the brush's 90 points
  const exp = await p.evaluate((id) => {
    const t = window.__ink.state().tattoos.find((q) => q.id === id), a = window.__ink.warpSpot(id, 0.5, 0.45), b = window.__ink.warpSpot(id, 0.5, 0.55);
    const hIn = t.width * window.__ink.state().heightCm / 175 * 100 / 2.54 / t.aspect, perH = Math.hypot(a.x - b.x, a.y - b.y) * 10;
    return 90 / perH * hIn;
  }, id);
  assert.ok(Math.abs(d0 - exp) / exp < 0.3, `the width matches the tattoo's real size on screen (${d0} in, measured ${exp.toFixed(2)} in)`);
  await p.evaluate(() => { const e = document.querySelector('#warpLiqSize'); e.value = 180; e.dispatchEvent(new Event('input', { bubbles: true })); }); await wait(300);
  const d1 = inches((await read()).size); assert.ok(d1 > d0 * 1.6 && d1 < d0 * 2.4, `twice the size is about twice as wide (${d0} to ${d1})`);
  // zoom in: the same brush covers less skin
  const box = await p.evaluate(() => { const c = document.querySelector('#stage canvas').getBoundingClientRect(); return { x: c.left + c.width * 0.3, y: c.top + c.height * 0.5 }; });
  await p.mouse.move(box.x, box.y); for (let i = 0; i < 6; i++) { await p.mouse.wheel({ deltaY: -240 }); await wait(120); } await wait(900);
  const d2 = inches((await read()).size); assert.ok(d2 < d1 * 0.85, `zooming in makes the same brush narrower on the skin (${d1} to ${d2})`);
  await p.click('#warpDone'); await wait(300);
  assert.ok(!(await p.evaluate(() => JSON.stringify(window.__ink.state()).includes('warpLiqIn'))), 'nothing goes in the project');
  console.log(`PASS liquify inches: Size reads ${d0} in, then ${d1} in at twice the size, ${d2} in zoomed in; Strength reads 50%`);
}
