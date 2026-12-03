// The baked UVs line up with the body's triangles: each triangle's shape on the
// texture matches its shape on the body (MakeHuman's UVs are close to angle
// preserving), which a wrong corner order or face order would destroy.
import assert from 'node:assert/strict';
import { BASE, INDEX } from '../../src/mesh.js';
import { UV_TRIS, UV_BODY_TRIS } from '../../src/body-uv.js';
import { bodyCornerUVs, dilate, flipRowsInPlace, swapUsdzTextures, usdzTextureName } from '../../src/uv-bake.js';

const uv = bodyCornerUVs();
assert.equal(UV_TRIS, INDEX.length / 3, 'one UV triangle per body and eye triangle');
assert.equal(uv.length, UV_TRIS * 6);
assert.ok(uv.every((v) => v >= 0 && v <= 1));

const shape = (map) => {
  const errs = [];
  for (let t = 0; t < UV_BODY_TRIS; t++) {
    const p = [0, 1, 2].map((j) => { const v = INDEX[t * 3 + j]; return [BASE[v * 3], BASE[v * 3 + 1], BASE[v * 3 + 2]]; });
    const q = [0, 1, 2].map((j) => { const c = map(t, j); return [uv[c * 2], uv[c * 2 + 1]]; });
    const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const r3 = d3(p[0], p[1]) / d3(p[1], p[2]), r2 = d2(q[0], q[1]) / d2(q[1], q[2]);
    if (Number.isFinite(r3) && Number.isFinite(r2) && r3 > 0 && r2 > 0) errs.push(Math.abs(Math.log(r3 / r2)));
  }
  errs.sort((a, b) => a - b); return errs[errs.length >> 1];
};
const right = shape((t, j) => t * 3 + j);
const shifted = shape((t, j) => ((t + 1) % UV_BODY_TRIS) * 3 + j);
const rotated = shape((t, j) => t * 3 + (j + 1) % 3);
assert.ok(right < 0.08, `triangle shapes match on body and texture (median log error ${right.toFixed(3)})`);
assert.ok(shifted > right * 3 && rotated > right * 3, `a misaligned order would show (${shifted.toFixed(3)}, ${rotated.toFixed(3)})`);

// dilate grows colour outward and leaves covered pixels alone
{
  const w = 8, h = 8, px = new Uint8ClampedArray(w * h * 4);
  px.set([200, 10, 10, 255], (3 * w + 3) * 4);
  dilate(px, w, h, 2);
  assert.deepEqual([...px.slice((3 * w + 3) * 4, (3 * w + 3) * 4 + 4)], [200, 10, 10, 255]);
  assert.equal(px[(3 * w + 5) * 4 + 3], 255, 'two steps out filled');
  assert.equal(px[(3 * w + 6) * 4 + 3], 0, 'three steps out still empty');
  assert.equal(px[(3 * w + 5) * 4], 200);
}
// rows turned over in place give exactly what a copy turned over did, odd and even heights
{
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) >>> 24;
  for (const [w, h] of [[1, 1], [3, 1], [5, 2], [4, 7], [33, 16], [17, 33]]) {
    const src = Uint8Array.from({ length: w * h * 4 }, rnd), want = new Uint8Array(src.length), row = w * 4;
    for (let y = 0; y < h; y++) want.set(src.subarray((h - 1 - y) * row, (h - y) * row), y * row);
    const got = flipRowsInPlace(src.slice(), w, h);
    assert.deepEqual(got, want, `flipRowsInPlace ${w}x${h}`);
  }
}
// a stand-in's picture swapped for the real one, and a missing name refused
{
  const files = { 'model.usda': new Uint8Array([1]), 'textures/Texture_5_true.png': new Uint8Array([0]) };
  swapUsdzTextures(files, [['textures/Texture_5_true.png', new Uint8Array([9, 9])]]);
  assert.deepEqual([...files['textures/Texture_5_true.png']], [9, 9]);
  assert.deepEqual(Object.keys(files), ['model.usda', 'textures/Texture_5_true.png'], 'order kept');
  assert.throws(() => swapUsdzTextures(files, [['textures/Texture_6_true.png', new Uint8Array(1)]]));
  assert.equal(usdzTextureName({ source: { id: 12 }, flipY: true }), 'textures/Texture_12_true.png');
}
console.log(`PASS uv bake: ${UV_TRIS} triangles aligned (median shape error ${right.toFixed(3)} vs ${shifted.toFixed(3)} misaligned), dilation, rows turned in place, pictures swapped in`);
