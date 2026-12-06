// The sleeve canvas reads its pictures back off the GPU (QA batch 61). Every layer of the Procreate file
// is read back in strips of 256 rows; the ruler layer was drawn on a canvas made without the
// willReadFrequently flag, so on an iPad each strip waited on the GPU. Now no canvas the app reads back
// more than once is made without it, for an arm and a leg, and the file still holds its ruler layer.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false });
    window.saved = {}; const old = URL.createObjectURL;
    URL.createObjectURL = function (blob) { if (blob.name) window.saved[blob.askedAs || blob.name] = blob.arrayBuffer(); return old.call(this, blob); };
    const seen = new WeakMap(); window.slowReads = [];
    const orig = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (...a) {
      const n = (seen.get(this) || 0) + 1; seen.set(this, n);
      if (n === 2 && !this.getContextAttributes().willReadFrequently) window.slowReads.push(this.canvas.width + 'x' + this.canvas.height);
      return orig.apply(this, a);
    };
  });
  for (const want of [/arm/i, /leg/i]) {
    const n0 = await p.evaluate(() => Object.keys(window.saved).length);
    await p.click('#drawNew'); await wait(300);
    if (await p.$eval('#pmLimbs', (b) => b.hidden)) await p.click('#pmSleeveSend');
    await wait(300);
    const key = await p.evaluate((src) => { const re = new RegExp(src, 'i'); const b = [...document.querySelectorAll('#pmLimbs .btn')].find((x) => re.test(x.textContent)); return b && b.dataset.limb; }, want.source);
    assert.ok(key, 'a limb button for ' + want);
    const t0 = Date.now();
    await p.click(`#pmLimbs [data-limb=${key}]`);
    await p.waitForFunction((n0) => Object.keys(window.saved).length > n0, { timeout: 120000 }, n0);
    const ms = Date.now() - t0;
    const info = await p.evaluate(async () => {
      const name = Object.keys(window.saved).filter((k) => /sleeve.*\.psd$/.test(k)).pop(), P = await window.__ink.psd();
      const r = P.readPsd(new Uint8Array(await window.saved[name]), { merged: false });
      return { name, layers: (r.layers || r.children || []).map((l) => l.name), slow: window.slowReads.slice() };
    });
    console.log(key, ms + ' ms', info.layers.length, 'layers');
    assert.deepEqual(info.slow, [], `${key}: no canvas read back twice off the GPU ${JSON.stringify(info.slow)}`);
    assert.ok(info.layers.length >= 3, `${key}: the file has its layers ${JSON.stringify(info.layers)}`);
    assert.ok(info.layers.some((n) => /ruler|grid|guide/i.test(n || '')), `${key}: the ruler layer is in the file ${JSON.stringify(info.layers)}`);
  }
  console.log('PASS t243 the sleeve canvas reads its layers back without waiting on the GPU, arm and leg, ruler layer kept');
}
