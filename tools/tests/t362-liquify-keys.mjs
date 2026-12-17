// [ and ] size the Liquify brush on the skin (QA batch 190). Before, with Bend and warp's Liquify up,
// [ and ] turned the tattoo under the brush, while in Clean up and drawing on the skin they size the
// brush. Now, in Liquify, ] makes the brush bigger and [ smaller, the Size slider follows and the tattoo
// does not turn; with Warp picked again, [ and ] turn the tattoo as before.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const tat = (id) => p.evaluate((id) => JSON.parse(JSON.stringify(window.__ink.state().tattoos.find((x) => x.id === id))), id);
  const pick = async (s) => { if (!(await p.$(s + '[aria-current]'))) await p.click(s); };
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true }); await wait(900);
  if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }
  await pick('#ldList .ld-tat'); await wait(900);
  const id = await p.evaluate(() => window.__ink.selected()); assert.ok(id, 'a tattoo is selected');
  if ((await tat(id)).status === 'existing') { await p.click('#bPlanned'); await wait(400); }
  await p.evaluate(() => document.querySelector('#bWarp').click()); await wait(500);
  await p.click('[data-wmode=liquify]'); await wait(400);
  assert.equal(await p.$eval('#warpLiqRow', (e) => e.hidden), false, 'Liquify is up');
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  const size = () => p.$eval('#warpLiqSize', (e) => +e.value);
  const rot0 = (await tat(id)).rot || 0, s0 = await size();
  await p.keyboard.press(']'); await wait(200);
  const s1 = await size();
  assert.ok(s1 > s0, `] makes the brush bigger (${s0} to ${s1})`);
  assert.ok(Math.abs(((await tat(id)).rot || 0) - rot0) < 1e-9, '] leaves the tattoo unturned in Liquify');
  await p.keyboard.press('['); await p.keyboard.press('['); await wait(200);
  const s2 = await size();
  assert.ok(s2 < s1 && s2 < s0, `[ makes it smaller (${s1} to ${s2})`);
  for (let i = 0; i < 20; i++) await p.keyboard.press('[');
  assert.equal(await size(), 20, 'it stops at the smallest brush');
  for (let i = 0; i < 20; i++) await p.keyboard.press(']');
  assert.equal(await size(), 240, 'and at the biggest');
  assert.ok(Math.abs(((await tat(id)).rot || 0) - rot0) < 1e-9, 'still unturned');
  // with Warp picked again, the keys turn the tattoo as before
  await p.click('[data-wmode=warp]'); await wait(300);
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  await p.keyboard.press(']'); await wait(300);
  assert.ok(Math.abs(((await tat(id)).rot || 0) - rot0) > 0.01, '] turns the tattoo outside Liquify');
  console.log('PASS liquify keys: ] and [ size the brush in Liquify, the slider follows, limits hold, the tattoo stays put, Warp turns it again');
}
