// One big file at a time (QA batch 54): the 3D body and the sleeve canvas take several seconds, and the
// Procreate menu can be opened again meanwhile. A second ask while one is being made says it is still
// making it and makes no second file; once it is saved, the next ask makes its own file as before.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false });
    window.saved = []; const old = URL.createObjectURL;
    URL.createObjectURL = function (b) { if (b && b.name) window.saved.push(b.askedAs || b.name); return old.call(this, b); };
    window.toasts = []; new MutationObserver(() => { const t = document.querySelector('#toast').textContent; if (t) window.toasts.push(t); }).observe(document.querySelector('#toast'), { childList: true, subtree: true, characterData: true });
  });
  const menu = async () => { if (await p.$eval('#pcMenu', (e) => e.hidden)) { await p.click('#drawNew'); await wait(300); } };
  const files = (re) => p.evaluate((s) => window.saved.filter((n) => new RegExp(s).test(n)).length, re);

  // find a limb button first, then close the menu again
  await menu(); await p.click('#pmSleeveSend'); await wait(100);
  const limb = await p.$eval('#pmLimbs .btn', (b) => b.dataset.limb);
  await p.click('#pcMenu [data-close]'); await wait(300);
  // taps made while the file is being made: Chrome hands them in while the pictures are encoded, so
  // they are made here in the same moment as the first one
  const taps = (first) => p.evaluate(async (first, limb) => {
    const $ = (s) => document.querySelector(s), open = () => { if ($('#pcMenu').hidden) $('#drawNew').click(); };
    open(); $(first).click(); await new Promise((r) => setTimeout(r, 20));
    open(); $('#pm3dLayers').click();
    open(); $('#pm3dSend').click();
    open(); if ($('#pmLimbs').hidden) $('#pmSleeveSend').click(); const b = $(`#pmLimbs [data-limb=${limb}]`); if (b) b.click();
  }, first, limb);
  await taps('#pm3dSend'); await wait(100);
  const said = await p.evaluate(() => window.toasts.filter((t) => /Still making the 3D body/.test(t)).length);
  assert.ok(said >= 1, 'a second ask says it is still being made: ' + JSON.stringify(await p.evaluate(() => window.toasts)));
  await p.waitForFunction(() => window.saved.some((n) => /\.usdz$/.test(n)), { timeout: 180000 });
  await wait(1500);
  assert.equal(await files('\\.usdz$'), 1, 'one 3D body file, not one for every tap');
  assert.equal(await files('\\.psd$'), 0, 'no sleeve made while the body was being made');
  const busyAfter = await p.evaluate(() => !document.querySelector('#toast').hidden && /Still making/.test(document.querySelector('#toast').textContent));
  assert.ok(!busyAfter, 'the still-making message is gone once it is saved');

  // the sleeve canvas: while it is being made the 3D body waits too
  await p.evaluate(() => { window.toasts = []; });
  await p.evaluate(async (limb) => { const $ = (s) => document.querySelector(s); if ($('#pcMenu').hidden) $('#drawNew').click(); if ($('#pmLimbs').hidden) $('#pmSleeveSend').click(); $(`#pmLimbs [data-limb=${limb}]`).click(); await new Promise((r) => setTimeout(r, 5)); if ($('#pcMenu').hidden) $('#drawNew').click(); $('#pm3dSend').click(); }, limb);
  await wait(100);
  assert.ok(await p.evaluate(() => window.toasts.some((t) => /Still making the sleeve canvas/.test(t))), 'the body waits while the sleeve is made: ' + JSON.stringify(await p.evaluate(() => [window.toasts, window.saved])));
  await p.waitForFunction(() => window.saved.some((n) => /\.psd$/.test(n)), { timeout: 180000 }); await wait(1500);
  assert.equal(await files('\\.psd$'), 1, 'one sleeve file'); assert.equal(await files('\\.usdz$'), 1, 'and no second body file');

  // once nothing is being made, the next ask makes its own file as before
  await menu(); await p.click('#pm3dLayers');
  await p.waitForFunction(() => window.saved.filter((n) => /\.usdz$/.test(n)).length >= 2, { timeout: 180000 });
  if (!(await p.$eval('#pcMenu', (e) => e.hidden))) await p.click('#pcMenu [data-close]');
  console.log('PASS t235 one big file at a time: a second tap while the 3D body or sleeve is made says so and makes nothing; the next ask works');
}
