// Which way up, turning rows over and the zone round ink already there (src/procreate-import.js)
// give exactly what the earlier versions did: upsideDown counts without copying the picture,
// flipRows turns the rows over in the same array, and inkZone grows in two buffers.
import assert from 'node:assert/strict';
import { upsideDown, uprightPixels, flipRows, inkZone } from '../../src/procreate-import.js';

const PAINT_MIN = 34;
const diff = (a, b, p) => Math.hypot(a[p] - b[p], a[p + 1] - b[p + 1], a[p + 2] - b[p + 2]);
// the earlier versions, kept here as the reference
function uprightOld(pixels, baseline, map, size) {
  let same = 0, flip = 0;
  for (let p = 0; p < map.length; p += 7) {
    if (map[p] < 0) continue;
    const x = p % size, y = (p / size) | 0, q = ((size - 1 - y) * size + x) * 4;
    if (diff(pixels, baseline, p * 4) > PAINT_MIN) same++;
    if (Math.hypot(pixels[q] - baseline[p * 4], pixels[q + 1] - baseline[p * 4 + 1], pixels[q + 2] - baseline[p * 4 + 2]) > PAINT_MIN) flip++;
  }
  if (!(flip < same * 0.8)) return pixels;
  const out = new Uint8ClampedArray(pixels.length), row = size * 4;
  for (let y = 0; y < size; y++) out.set(pixels.subarray((size - 1 - y) * row, (size - y) * row), y * row);
  return out;
}
function flipOld(pixels, size) {
  const out = new Uint8ClampedArray(pixels.length), row = size * 4;
  for (let y = 0; y < size; y++) out.set(pixels.subarray((size - 1 - y) * row, (size - y) * row), y * row);
  return out;
}
function zoneOld(baseline, map, size, skin, grow = 3) {
  let zone = new Uint8Array(size * size);
  for (let p = 0; p < map.length; p++) if (map[p] >= 0 && Math.hypot(baseline[p * 4] - skin[0], baseline[p * 4 + 1] - skin[1], baseline[p * 4 + 2] - skin[2]) > PAINT_MIN) zone[p] = 1;
  for (let g = 0; g < grow; g++) {
    const next = zone.slice();
    for (let p = 0; p < zone.length; p++) {
      if (zone[p]) continue; const x = p % size;
      if ((x > 0 && zone[p - 1]) || (x < size - 1 && zone[p + 1]) || (p >= size && zone[p - size]) || (p < zone.length - size && zone[p + size])) next[p] = 1;
    }
    zone = next;
  }
  return zone;
}

let seed = 4321; const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
const skin = [214, 170, 140];
// a skin picture with a few blobs of ink, a map with some pixels off the body
function scene(size) {
  const baseline = new Uint8ClampedArray(size * size * 4), map = new Int32Array(size * size);
  for (let p = 0; p < size * size; p++) {
    map[p] = rnd() < 0.15 ? -1 : p;
    baseline.set([skin[0] + ((rnd() * 6) | 0) - 3, skin[1], skin[2], 255], p * 4);
  }
  for (let b = 0; b < 4; b++) {
    const cx = (rnd() * size) | 0, cy = (rnd() * size) | 0, r = 1 + ((rnd() * size / 6) | 0);
    for (let y = Math.max(0, cy - r); y < Math.min(size, cy + r); y++) for (let x = Math.max(0, cx - r); x < Math.min(size, cx + r); x++) baseline.set([30, 30, 40, 255], (y * size + x) * 4);
  }
  return { baseline, map };
}
let ups = 0, rights = 0;
for (const size of [1, 2, 3, 8, 17, 64, 129]) {
  for (let t = 0; t < 6; t++) {
    const { baseline, map } = scene(size);
    // the picture: the skin itself, turned over, painted on, or noise
    const kind = t % 4;
    let pixels = baseline.slice();
    if (kind === 1) pixels = flipOld(baseline, size);
    if (kind === 2) { pixels = flipOld(baseline, size); for (let i = 0; i < pixels.length; i += 4) if (rnd() < 0.1) pixels.set([200, 20, 20], i); }
    if (kind === 3) for (let i = 0; i < pixels.length; i++) pixels[i] = (rnd() * 256) | 0;
    const before = pixels.slice();
    const want = uprightOld(pixels, baseline, map, size), isUp = want !== pixels;
    assert.equal(upsideDown(pixels, baseline, map, size), isUp, `upsideDown ${size} kind ${kind}`);
    assert.deepEqual(pixels, before, 'upsideDown leaves the picture alone');
    const got = uprightPixels(pixels, baseline, map, size);
    assert.equal(got === pixels, !isUp, 'uprightPixels gives the same array only when it was the right way up');
    assert.deepEqual(got, want, `uprightPixels ${size} kind ${kind}`);
    assert.ok(got instanceof Uint8ClampedArray);
    assert.deepEqual(pixels, before, 'uprightPixels leaves the picture alone');
    if (isUp) ups++; else rights++;
    // flipRows in place: the same array back, holding what the copy held
    const copy = pixels.slice(), turned = flipRows(copy, size);
    assert.equal(turned, copy, 'flipRows works in place');
    assert.deepEqual(turned, flipOld(pixels, size), `flipRows ${size}`);
    assert.deepEqual(flipRows(turned, size), pixels, 'turned twice is back where it was');
    for (const grow of [0, 1, 2, 3, 5]) assert.deepEqual(inkZone(baseline, map, size, skin, grow), zoneOld(baseline, map, size, skin, grow), `inkZone ${size} grow ${grow}`);
  }
}
assert.ok(ups > 0 && rights > 0, `both ways up were tried (${ups} upside down, ${rights} right way up)`);
console.log(`PASS procreate import: upsideDown, uprightPixels, flipRows and inkZone match the earlier versions (${ups} upside down, ${rights} right way up)`);
