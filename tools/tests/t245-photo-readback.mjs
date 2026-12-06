// Match photos of me reads each photo without waiting on the GPU (QA batch 63). A photo is read back
// several times once the person in it is found: for tattoos already on the skin, for the picture shown
// in the panel, and for the skin tone on a photo of the back. Those canvases were made without the
// willReadFrequently flag, so on an iPad each read after the first waited on the graphics chip. This
// runs the whole front-then-back match (t65) and checks that no canvas the app itself reads is read
// back twice that way, and t65's own checks all still pass.
import assert from 'node:assert/strict';
import t65 from './t65-body-photo-part.mjs';
export default async function (p) {
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 });
  await p.evaluate(() => {
    const seen = new WeakMap(); window.slowReads = [];
    const orig = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (...a) {
      const n = (seen.get(this) || 0) + 1; seen.set(this, n);
      if (n >= 2 && !this.getContextAttributes().willReadFrequently) {
        const caller = (new Error().stack || '').split('\n')[2] || '';
        if (!/pptr:/.test(caller)) window.slowReads.push(this.canvas.width + 'x' + this.canvas.height + ' ' + (this.canvas.id || ''));
      }
      return orig.apply(this, a);
    };
  });
  await t65(p);
  const slow = await p.evaluate(() => window.slowReads.slice());
  console.log('slow reads by the app', JSON.stringify(slow));
  assert.deepEqual(slow, [], 'no photo the app reads is read back off the GPU');
  console.log('PASS t245 Match photos of me reads each photo without waiting on the GPU, front and back');
}
