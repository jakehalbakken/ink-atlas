// Find over Measure me keeps its own keys (QA batch 66). Measure me's number pad listened to the
// whole keyboard, so with Find opened over it (the / key), typing "2 inches cm" lost the 2, the c and
// the i to the measurement, and Escape closed Measure me as well as Find. Now a pad leaves keys to any
// other text box that has them, Escape closes only Find, and a box left focused when a pad opens gives
// its keys up to the pad.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const snap = () => p.evaluate(() => JSON.stringify(window.__ink.state(), (k, v) => typeof v === 'number' ? Math.round(v * 1e9) / 1e9 : v)); // a normal worked out again may differ in the 16th digit
  const before = await snap();
  const padNum = () => p.evaluate(() => document.querySelector('#measureMe .np-num')?.textContent || '');
  for (const [w, h] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 }); await wait(700);
    await p.evaluate(() => document.querySelector('#measureMeBtn').click()); await wait(900);
    assert.ok(await p.evaluate(() => !document.querySelector('#measureMe').hidden), `${w}x${h}: Measure me opens`);
    const start = await padNum();
    await p.keyboard.press('/'); await wait(500);
    assert.ok(await p.evaluate(() => !document.querySelector('#findPop').hidden && document.activeElement === document.querySelector('#findQ')), `${w}x${h}: / opens Find over Measure me with the box ready`);
    await p.keyboard.type('2 inches cm'); await wait(300);
    assert.equal(await p.evaluate(() => document.querySelector('#findQ').value), '2 inches cm', `${w}x${h}: every key goes into Find`);
    assert.equal(await padNum(), start, `${w}x${h}: the measurement is untouched`);
    await p.keyboard.press('Escape'); await wait(400);
    assert.ok(await p.evaluate(() => document.querySelector('#findPop').hidden), `${w}x${h}: Escape closes Find`);
    assert.ok(await p.evaluate(() => !document.querySelector('#measureMe').hidden), `${w}x${h}: and leaves Measure me open`);
    await p.keyboard.press('7'); await wait(200);
    assert.ok((await padNum()).includes('7'), `${w}x${h}: the next number goes to the measurement (${await padNum()})`);
    // Find open with the focus off its box: Escape still closes only Find
    await p.keyboard.press('/'); await wait(400); await p.evaluate(() => document.activeElement.blur()); await wait(100);
    await p.keyboard.press('Escape'); await wait(400);
    assert.ok(await p.evaluate(() => document.querySelector('#findPop').hidden && !document.querySelector('#measureMe').hidden), `${w}x${h}: Escape with Find open closes only Find`);
    await p.keyboard.press('Escape'); await wait(500);
    assert.ok(await p.evaluate(() => document.querySelector('#measureMe').hidden), `${w}x${h}: a second Escape closes Measure me`);
  }
  // a box left focused before a pad opens gives its keys up to the pad
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 }); await wait(600);
  await p.evaluate(() => document.querySelector('#bodyBtn').click()); await wait(1200);
  await p.evaluate(() => { const i = document.createElement('input'); i.id = 'zzStale'; document.body.append(i); i.focus(); });
  await p.evaluate(() => [...document.querySelectorAll('#bodyPop .mval')].find((b) => b.getClientRects().length).click()); await wait(500);
  assert.ok(await p.evaluate(() => !!document.querySelector('#measurePad, .np-keys')), 'the measurement pad opens');
  assert.notEqual(await p.evaluate(() => document.activeElement && document.activeElement.id), 'zzStale', 'the stale box lets go');
  await p.keyboard.press('Escape'); await wait(400);
  await p.evaluate(() => document.querySelector('#zzStale').remove());
  await p.evaluate(() => document.querySelector('#bodyBtn').click()); await wait(400);
  const after = await snap();
  assert.equal(after, before, 'the project is untouched');
  console.log('PASS t248 Find over Measure me keeps its own keys, and Escape closes only Find');
}
