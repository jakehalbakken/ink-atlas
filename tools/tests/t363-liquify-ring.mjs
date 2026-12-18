// The Liquify brush size shows on the tattoo while it changes (QA batch 191). Before, the ring showed
// only under a finger mid-stroke, so a new size from the Size slider or [ and ] was unseen until the
// next stroke. Now a ring the brush's size shows on the middle of the tattoo for a moment, follows each
// change, fades on its own, and goes with Done.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const pick = async (s) => { if (!(await p.$(s + '[aria-current]'))) await p.click(s); };
  const ringNow = () => p.$eval('#warpRing', (e) => { const r = e.getBoundingClientRect(); return { shown: !e.hidden && r.width > 4, w: r.width, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true }); await wait(900);
  if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }
  await pick('#ldList .ld-tat'); await wait(900);
  const id = await p.evaluate(() => window.__ink.selected()); assert.ok(id, 'a tattoo is selected');
  if (await p.evaluate((id) => window.__ink.state().tattoos.find((x) => x.id === id).status === 'existing', id)) { await p.click('#bPlanned'); await wait(400); }
  await p.evaluate(() => document.querySelector('#bWarp').click()); await wait(500);
  await p.click('[data-wmode=liquify]'); await wait(400);
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  assert.equal((await ringNow()).shown, false, 'no ring before a change');
  await p.keyboard.press(']'); await wait(150);
  const r1 = await ringNow(), s1 = await p.$eval('#warpLiqSize', (e) => +e.value);
  assert.ok(r1.shown, '] shows the brush ring');
  assert.ok(Math.abs(r1.w - s1) < 3, `the ring is the brush size (${r1.w.toFixed(0)} for ${s1})`);
  const box = await p.evaluate((id) => window.__ink.inkOnSkin(id), id);
  assert.ok(r1.x > 0 && r1.x < 1180 && r1.y > 0 && r1.y < 820, 'the ring is on screen');
  await p.keyboard.press('['); await p.keyboard.press('['); await wait(150);
  const r2 = await ringNow(); assert.ok(r2.shown && r2.w < r1.w - 4, `[ shrinks the ring (${r1.w.toFixed(0)} to ${r2.w.toFixed(0)})`);
  await wait(1300); assert.equal((await ringNow()).shown, false, 'it fades on its own');
  // the Size slider shows it too
  await p.evaluate(() => { const s = document.querySelector('#warpLiqSize'); s.value = 150; s.dispatchEvent(new Event('input', { bubbles: true })); }); await wait(150);
  const r3 = await ringNow(); assert.ok(r3.shown && Math.abs(r3.w - 150) < 3, `the slider shows it at its size (${r3.w.toFixed(0)})`);
  await p.click('#warpDone'); await wait(200);
  assert.equal((await ringNow()).shown, false, 'Done takes the ring away');
  void box;
  console.log('PASS liquify ring: [ ], ] and the Size slider show the brush ring at its size on the tattoo, it fades, Done clears it');
}
