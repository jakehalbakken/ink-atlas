// The Liquify brush is kept on this device (QA batch 192). Before, a reload put the brush back to
// Push at size 90 and strength 50 every time, so a brush set up for fine work had to be set up again.
// Now the brush, its size and strength come back after a reload, kept in localStorage ia-liq, never
// in the project, and a damaged value falls back to the defaults.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const pick = async (s) => { if (!(await p.$(s + '[aria-current]'))) await p.click(s); };
  const open = async () => {
    await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
    if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }
    await pick('#ldList .ld-tat'); await wait(900);
    const id = await p.evaluate(() => window.__ink.selected()); assert.ok(id, 'a tattoo is selected');
    if (await p.evaluate((id) => window.__ink.state().tattoos.find((x) => x.id === id).status === 'existing', id)) { await p.click('#bPlanned'); await wait(400); }
    await p.evaluate(() => document.querySelector('#bWarp').click()); await wait(500);
    await p.click('[data-wmode=liquify]'); await wait(400);
  };
  const brush = () => p.evaluate(() => ({ tool: document.querySelector('#warpLiqTools [aria-pressed=true]')?.dataset.liq, size: +document.querySelector('#warpLiqSize').value, str: +document.querySelector('#warpLiqStr').value }));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true }); await wait(900);
  await open();
  assert.deepEqual(await brush(), { tool: 'push', size: 90, str: 50 }, 'it starts as Push, 90 and 50');
  await p.click('[data-liq=pinch]'); await wait(150);
  await p.evaluate(() => { for (const [s, v] of [['#warpLiqSize', 150], ['#warpLiqStr', 80]]) { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } }); await wait(150);
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  await p.keyboard.press(']'); await wait(150);
  const set = await brush(); assert.equal(set.tool, 'pinch'); assert.ok(set.size > 150, `] made it bigger (${set.size})`); assert.equal(set.str, 80);
  assert.ok(!(await p.evaluate(() => JSON.stringify(window.__ink.state()).includes('ia-liq'))), 'nothing about the brush goes in the project');
  await p.click('#warpDone'); await wait(300);
  await p.reload({ waitUntil: 'load' }); await wait(2500);
  await open();
  const back = await brush();
  assert.deepEqual(back, set, `the brush comes back after a reload (${JSON.stringify(back)})`);
  const lq = await p.evaluate(() => window.__ink && window.__ink.warpLiquify ? window.__ink.warpLiquify() : null);
  if (lq) { assert.equal(lq.tool, 'pinch', 'the panel uses the kept brush'); assert.equal(lq.size, set.size); }
  await p.click('#warpDone'); await wait(300);
  // a damaged value falls back to the defaults
  await p.evaluate(() => localStorage.setItem('ia-liq', '{"tool":"bogus","size":"x","str":null'));
  await p.reload({ waitUntil: 'load' }); await wait(2500);
  await open();
  assert.deepEqual(await brush(), { tool: 'push', size: 90, str: 50 }, 'a damaged value gives the defaults');
  await p.click('#warpDone'); await wait(200);
  console.log('PASS liquify kept: the brush, size and strength come back after a reload, nothing in the project, damaged values give the defaults');
}
