// PackBits into a typed array (src/psd.js) gives exactly the bytes the earlier version that
// grew a plain array did, for random rows, runs, short rows and long rows, and never needs
// more room than packBitsMax.
import assert from 'node:assert/strict';
import { packBits, packBitsMax, writePsd, readPsd, StripPacker } from '../../src/psd.js';

// the earlier version, kept here as the reference
function packBitsArray(src, out) {
  const n = src.length, start = out.length;
  let i = 0;
  while (i < n) {
    let run = 1;
    while (i + run < n && run < 128 && src[i + run] === src[i]) run++;
    if (run >= 3 || (run === 2 && i + 2 >= n)) { out.push(257 - run, src[i]); i += run; continue; }
    let lit = 1;
    while (i + lit < n && lit < 128) {
      if (i + lit + 2 < n && src[i + lit] === src[i + lit + 1] && src[i + lit] === src[i + lit + 2]) break;
      lit++;
    }
    out.push(lit - 1); for (let k = 0; k < lit; k++) out.push(src[i + k]);
    i += lit;
  }
  return out.length - start;
}

let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
const rows = [];
for (const n of [0, 1, 2, 3, 4, 5, 127, 128, 129, 130, 255, 256, 257, 383, 384, 385, 1000, 4096, 9001]) {
  rows.push(Uint8Array.from({ length: n }, () => (rnd() * 256) | 0)); // noise: all literals
  rows.push(new Uint8Array(n).fill(7)); // one long run
  rows.push(Uint8Array.from({ length: n }, (_, i) => (i >> 1) & 1)); // pairs: runs of 2
  rows.push(Uint8Array.from({ length: n }, (_, i) => (i % 4 === 3 ? 9 : 1))); // runs of 3 and singles
  rows.push(Uint8Array.from({ length: n }, (_, i) => (i % 4 === 0 ? (rnd() * 256) | 0 : 5))); // a literal then a run of 3, over and over
  // runs of random length, some short, some past 128
  const r = new Uint8Array(n); for (let i = 0; i < n;) { const len = 1 + ((rnd() < 0.3 ? rnd() * 300 : rnd() * 4) | 0), v = (rnd() * 4) | 0; r.fill(v, i, i + len); i += len; } rows.push(r);
  // few values, so runs of 2 and 3 come and go
  rows.push(Uint8Array.from({ length: n }, () => (rnd() * 2) | 0));
}
for (let t = 0; t < 2000; t++) { const n = 1 + ((rnd() * 700) | 0), k = 1 + ((rnd() * 4) | 0); rows.push(Uint8Array.from({ length: n }, () => (rnd() * k) | 0)); }
let worst = 0;
for (const row of rows) {
  const want = []; const nWant = packBitsArray(row, want);
  const out = new Uint8Array(packBitsMax(row.length) + 8).fill(0xee), nGot = packBits(row, out, 3);
  assert.equal(nGot, nWant, `length for a row of ${row.length}`);
  assert.deepEqual([...out.subarray(3, 3 + nGot)], want, `bytes for a row of ${row.length}`);
  assert.ok(out.subarray(0, 3).every((b) => b === 0xee) && out.subarray(3 + nGot).every((b) => b === 0xee), 'nothing written outside its room');
  assert.ok(nGot <= packBitsMax(row.length), `fits its room (${nGot} of ${packBitsMax(row.length)})`);
  worst = Math.max(worst, nGot - row.length);
}

// a whole file through the strip packer and the plain path reads back the same
{
  const w = 300, h = 70, rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < rgba.length; i++) rgba[i] = i % 4 === 3 ? (((i >> 9) & 3) ? 255 : 0) : (rnd() < 0.5 ? 40 : (rnd() * 256) | 0);
  const strip = new StripPacker(4); for (let y = 0; y < h; y += 32) { const n = Math.min(32, h - y); strip.add(rgba.subarray(y * w * 4, (y + n) * w * 4), w, n); }
  const a = new Uint8Array(await writePsd({ width: w, height: h, merged: rgba, layers: [{ name: 'A', rgba }] }).arrayBuffer());
  const b = new Uint8Array(await writePsd({ width: w, height: h, merged: rgba, layers: [{ name: 'A', packed: strip.packed }] }).arrayBuffer());
  const ra = readPsd(a), rb = readPsd(b);
  assert.equal(ra.layers.length, 1); assert.equal(rb.layers.length, 1);
  for (const ch of [-1, 0, 1, 2]) assert.deepEqual(rb.layers[0].pixels[ch], ra.layers[0].pixels[ch], `channel ${ch} the same both ways`);
}
console.log(`PASS psd packBits: ${rows.length} rows identical to the array version, never past packBitsMax (worst ${worst} bytes over the row), strips read back the same`);
