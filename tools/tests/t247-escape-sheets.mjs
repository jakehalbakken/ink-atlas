// Escape closes the References board, Bring in answers, How to scan and Measure me (QA batch 65). An audit of every
// sheet with a keyboard found these three ignored Escape: the References board stayed up and, worse, the
// press let the selected tattoo go underneath it. Measure me took Escape as Skip and moved on to the next measurement. Now Escape closes each, the same as its Done or Close, the
// tattoo stays selected, a second press lets it go as before, and Escape while typing answers keeps them.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  const shown = (s) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.checkVisibility(); }, s);
  const sel = () => p.evaluate(() => window.__ink.selected());
  const tid = await p.evaluate(() => window.__ink.state().tattoos[0].id);
  for (const [w, h] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 }); await wait(600);
    await p.evaluate((tid) => window.__ink.select(tid), tid); await wait(500);
    await (await p.$('#bRefs')).tap(); await wait(700);
    assert.ok(await shown('#refs'), `${w}x${h}: References is open`);
    await p.keyboard.press('Escape'); await wait(400);
    assert.ok(!(await shown('#refs')), `${w}x${h}: Escape closes References`);
    assert.equal(await sel(), tid, `${w}x${h}: the tattoo stays selected`);
    await p.keyboard.press('Escape'); await wait(400);
    assert.equal(await sel(), null, `${w}x${h}: a second Escape lets the tattoo go, as before`);
    // How to scan
    await p.evaluate(() => document.querySelector('#scanHowBtn').click()); await wait(500);
    assert.ok(await shown('#scanHow'), `${w}x${h}: How to scan is open`);
    await p.keyboard.press('Escape'); await wait(400);
    assert.ok(!(await shown('#scanHow')), `${w}x${h}: Escape closes How to scan`);
    // Bring in answers: Escape closes it, but not while typing in its box
    await p.evaluate(() => document.querySelector('#cAnswers').click()); await wait(500);
    assert.ok(await shown('#answers'), `${w}x${h}: Bring in answers is open`);
    await p.$eval('#ansText', (e) => { e.value = ''; }); await p.focus('#ansText'); await p.keyboard.type('Rose: looks good'); await p.keyboard.press('Escape'); await wait(400);
    assert.ok(await shown('#answers'), `${w}x${h}: Escape while typing keeps Bring in answers open`);
    assert.equal(await p.$eval('#ansText', (e) => e.value), 'Rose: looks good', `${w}x${h}: and the typed answers`);
    await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Escape'); await wait(400);
    assert.ok(!(await shown('#answers')), `${w}x${h}: Escape closes Bring in answers once out of the box`);
    // Measure me: Escape closes it, where before it skipped to the next measurement
    await p.evaluate(() => document.querySelector('#measureMeBtn').click()); await wait(700);
    assert.ok(await shown('#measureMe'), `${w}x${h}: Measure me is open`);
    const step0 = await p.$eval('#mmHost', (e) => e.textContent.slice(0, 12));
    await p.keyboard.press('Escape'); await wait(400);
    assert.ok(!(await shown('#measureMe')), `${w}x${h}: Escape closes Measure me (was on "${step0}")`);
    // the pad in Body still takes Escape as cancel, as before
    await p.evaluate(() => document.querySelector('#bodyBtn').click()); await wait(600);
    await p.evaluate(() => document.querySelector('#bodyPop .mval').click()); await wait(400);
    const padUp = () => p.evaluate(() => !!document.querySelector('#measurePad'));
    assert.ok(await padUp(), `${w}x${h}: tapping a measurement box opens its pad`); { await p.keyboard.press('Escape'); await wait(300); assert.ok(!(await padUp()), `${w}x${h}: Escape still closes a measurement box's pad`); assert.ok(await shown('#bodyPop'), `${w}x${h}: and leaves Body open`); }
    await p.keyboard.press('Escape'); await wait(300);
  }
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, 'the project is untouched');
  console.log('PASS t247 Escape closes References, Bring in answers, How to scan and Measure me, and keeps the tattoo and typed answers');
}
