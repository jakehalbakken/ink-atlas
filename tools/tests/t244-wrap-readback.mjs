// The measured wrap's Procreate file builds without waiting on the GPU (QA batch 62). The layered PSD is
// built in strips: each strip's layers are drawn on one canvas and read back, and the picture of them all
// together on a second canvas, read back for the file's merged view. That second canvas was made without
// the willReadFrequently flag, so on an iPad each strip waited on the graphics chip. Now no canvas the
// width of the file is read back that way, the file still has its layers and merged view, and the
// tattoos are untouched.
import assert from 'node:assert/strict';
import { readPsd } from '../../src/psd.js';
export default async function (p) {
  const wait = (n) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1000);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos));
  await p.evaluate(() => {
    const seen = new WeakMap(); window.slowReads = [];
    const orig = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (...a) {
      const n = (seen.get(this) || 0) + 1; seen.set(this, n);
      if (n === 2 && !this.getContextAttributes().willReadFrequently) window.slowReads.push([this.canvas.width, this.canvas.height]);
      return orig.apply(this, a);
    };
  });
  await p.evaluate(() => window.__ink.wrap().open()); await wait(400);
  await p.evaluate(() => document.getElementById('wsStart').click()); await wait(500);
  const type = (id, v) => p.evaluate((id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('change')); }, id, v);
  await type('wqBottom', '9'); await wait(200); await type('wqTop', '12.5'); await wait(200); await type('wqLen', '4'); await wait(200);
  await p.evaluate(() => [...document.querySelectorAll('#wsSide .seg .btn')].find((b) => b.dataset.v === 'skin').click()); await wait(200);
  const t0 = Date.now();
  await p.evaluate(() => document.getElementById('wqMake').click());
  await p.waitForFunction(() => !!document.getElementById('wqSend'), { timeout: 120000 });
  const ms = Date.now() - t0;
  const s = await p.evaluate(() => window.__ink.wrap().api.reg().sessions.slice(-1)[0]);
  const slow = await p.evaluate(() => window.slowReads.slice());
  console.log('file', s.w, 'x', s.h, 'px in', ms, 'ms; slow reads', JSON.stringify(slow));
  assert.deepEqual(slow.filter(([w]) => w === s.w), [], 'no strip of the file is read back off the GPU');
  const psd = readPsd(Buffer.from(await p.evaluate(() => window.__ink.wrap().api.packageBase64()), 'base64'));
  assert.equal(psd.width, s.w); assert.equal(psd.height, s.h);
  const names = psd.layers.map((L) => L.name);
  assert.ok(names.includes('Proposed garden') && names.some((n) => /grid/i.test(n)) && names.length >= 6, 'the file has its layers ' + JSON.stringify(names));
  // the merged view is the white page with the marks on it, not blank
  let dark = 0; const m = psd.merged[0]; for (let i = 0; i < m.length; i += 97) if (m[i] < 200) dark++;
  assert.ok(dark > 0 && dark < m.length / 97, 'the merged view has the marks on a white page (' + dark + ')');
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos)), before, 'the tattoos are untouched');
  console.log('PASS t244 the measured wrap Procreate file builds without waiting on the GPU, its layers and merged view kept');
}
