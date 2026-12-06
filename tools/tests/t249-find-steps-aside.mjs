// Find steps aside while you paint or draw on the skin (QA batch 67). Before, the magnifier stayed in
// the top bar and / still opened Find while drawing on a layer or painting the area to draw on, so a
// pick from Find opened Body or the edit panel on top of the drawing bar, or picked a tattoo while the
// edit panel was stepped aside and rang an empty spot. Now Find hides with the rest of the toolbar,
// / and Cmd+K do nothing until Done or Cancel, and starting either one closes an open Find.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  p.on('dialog', (d) => d.accept().catch(() => {}));
  const findOn = () => p.evaluate(() => { const b = document.querySelector('#findBtn'); const r = b.getBoundingClientRect(); const cs = getComputedStyle(b); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0; });
  const popOn = () => p.evaluate(() => !document.querySelector('#findPop').hidden);
  for (const [w, h] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 });
    if (w === 1180) { await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500); } else await wait(800);
    const tid = await p.evaluate(() => window.__ink.state().tattoos[0].id);
    const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));
    assert.ok(await findOn(), `${w}x${h}: the magnifier shows normally`);
    // painting the area to draw on, with Find open when it starts
    await p.keyboard.press('/'); await wait(300);
    assert.ok(await popOn(), `${w}x${h}: / opens Find normally`);
    await p.evaluate(() => document.querySelector('#drawSkin').click()); await wait(800);
    assert.ok(await p.evaluate(() => document.body.classList.contains('painting')), `${w}x${h}: painting the area`);
    assert.ok(!(await popOn()), `${w}x${h}: starting to paint closes Find`);
    assert.ok(!(await findOn()), `${w}x${h}: the magnifier steps aside while painting`);
    await p.keyboard.press('/'); await wait(300);
    await p.keyboard.down('Meta'); await p.keyboard.press('k'); await p.keyboard.up('Meta'); await wait(300);
    assert.ok(!(await popOn()), `${w}x${h}: / and Cmd+K leave Find shut while painting`);
    assert.equal(await p.evaluate(() => window.__ink.selected ? window.__ink.selected() : null) || null, null, `${w}x${h}: no tattoo picked`);
    await p.evaluate(() => { const b = [...document.querySelectorAll('#paintBar button')].find((x) => /^cancel$/i.test(x.textContent.trim())); b.click(); }); await wait(500);
    assert.ok(!(await p.evaluate(() => document.body.classList.contains('painting'))), `${w}x${h}: painting cancelled`);
    assert.ok(await findOn(), `${w}x${h}: the magnifier is back after Cancel`);
    // drawing on a tattoo
    await p.evaluate((id) => window.__ink.select(id), tid); await wait(400);
    await p.keyboard.press('/'); await wait(300);
    assert.ok(await popOn(), `${w}x${h}: Find open over the edit sheet`);
    await p.evaluate(() => document.querySelector('#bDrawOn').click()); await wait(1500);
    assert.ok(await p.evaluate(() => document.body.classList.contains('drawing')), `${w}x${h}: drawing`);
    assert.ok(!(await popOn()), `${w}x${h}: starting to draw closes Find`);
    assert.ok(!(await findOn()), `${w}x${h}: the magnifier steps aside while drawing`);
    await p.keyboard.press('/'); await wait(300);
    await p.keyboard.down('Meta'); await p.keyboard.press('k'); await p.keyboard.up('Meta'); await wait(300);
    assert.ok(!(await popOn()), `${w}x${h}: / and Cmd+K leave Find shut while drawing`);
    assert.ok(!(await p.evaluate(() => !document.querySelector('#bodyPop').hidden)), `${w}x${h}: nothing opened over the drawing bar`);
    await p.evaluate(() => { const b = [...document.querySelectorAll('#drawBar button')].find((x) => /^cancel$/i.test(x.textContent.trim())); b.click(); }); await wait(800);
    assert.ok(!(await p.evaluate(() => document.body.classList.contains('drawing'))), `${w}x${h}: drawing cancelled`);
    await p.evaluate(() => window.__ink.select(null)); await wait(300);
    assert.ok(await findOn(), `${w}x${h}: the magnifier is back after drawing`);
    await p.keyboard.press('/'); await wait(300);
    assert.ok(await popOn(), `${w}x${h}: / opens Find again`);
    await p.keyboard.press('Escape'); await wait(300);
    assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, `${w}x${h}: the project is untouched`);
  }
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS t249 Find steps aside while painting or drawing on the skin');
}
