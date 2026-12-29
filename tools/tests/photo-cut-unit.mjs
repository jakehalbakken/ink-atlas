// The maths of lifting a tattoo off a photo (src/photo-cut.js) and fitting the body to photos
// (src/photo-solve.js), on made-up pictures: skin with uneven light keeps only the ink, an arm in front of
// the body keeps the loop to the arm, a piece moved and turned is found again and a different one is not,
// specks go and dots stay, and a photo of a differently built body is fitted from its joints and outline.
import assert from 'node:assert/strict';
import { loopMask, onePart, inkInLoop, shifted, lineUp, blend, despeckle, inkBox } from '../../src/photo-cut.js';
import { fitPhotos, drawIds, jointAt, project, wholeLimb } from '../../src/photo-solve.js';
import { createRestRig, skinPose } from '../../src/pose.js';
{ // the loop
  const m = loopMask([[2, 2], [8, 2], [8, 8], [2, 8]], { x: 0, y: 0, w: 10, h: 10 }); assert.equal(m.reduce((a, b) => a + b, 0), 36, 'a square loop holds its own pixels');
}
{ // ink from uneven skin
  const w = 120, h = 90, px = new Uint8ClampedArray(w * h * 4), inside = new Uint8Array(w * h).fill(1), ink = (x, y) => (x > 40 && x < 48 && y > 20 && y < 70) || (x > 40 && x < 80 && y > 20 && y < 28);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = 0.55 + 0.45 * x / w, k = ink(x, y) ? 0.3 : 1, i = (y * w + x) * 4; px[i] = 215 * l * k; px[i + 1] = 165 * l * k; px[i + 2] = 135 * l * k; px[i + 3] = 255; }
  const r = inkInLoop(px, inside, w, h); let miss = 0, extra = 0, n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = r.dark[(y * w + x) * 3] < 128; if (ink(x, y)) { n++; if (!d) miss++; } else if (r.dark[(y * w + x) * 3] < 240) extra++; }
  assert.ok(miss < n * 0.03 && extra < w * h * 0.01, `ink found (${miss} of ${n} missed, ${extra} extra)`);
  const bare = inkInLoop(px.map((v, i) => { const q = i >> 2, x = q % w, l = 0.55 + 0.45 * x / w; return [215 * l, 165 * l, 135 * l, 255][i & 3]; }), inside, w, h); assert.ok(bare.share < 0.006, 'bare skin has no ink');
}
{ // only the part the loop is on
  const w = 40, h = 20, ids = { w, h, id: new Int32Array(w * h).fill(1), z: new Float32Array(w * h) }, mask = new Float32Array(w * h).fill(1), set = new Set(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { ids.z[y * w + x] = x < 26 ? 2 : 2.3; set.add(y * w + x); }
  const p = onePart(ids, mask, set); assert.equal(p.size, 26 * h, 'the arm, not the hip behind it');
}
const piece = (draw, W = 160, H = 160) => { const f = { dark: new Uint8ClampedArray(W * H * 3).fill(255), seen: new Float32Array(W * H).fill(0.9), W, H }; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (draw(x, y)) f.dark.fill(30, (y * W + x) * 3, (y * W + x) * 3 + 3); return f; };
const F = (x, y) => (x > 50 && x < 60 && y > 40 && y < 120) || (x > 50 && x < 100 && y > 40 && y < 50) || (x > 50 && x < 85 && y > 75 && y < 83) || (x - 105) ** 2 + (y - 105) ** 2 < 100;
{ // joining
  const a = piece(F), b = shifted(a, { dx: -11, dy: 7, ang: -0.12 }), r = lineUp(a, b, 24), back = shifted(b, r); assert.ok(r.score > 0.8, `the same piece again is known (${r.score.toFixed(2)})`);
  let off = 0, n = 0; for (let i = 0; i < 160 * 160; i++) if (a.dark[i * 3] < 128) { n++; if (back.dark[i * 3] > 160) off++; } assert.ok(off < n * 0.15, `and put back on it (${off} of ${n})`);
  const other = lineUp(a, piece((x, y) => Math.abs(Math.hypot(x - 80, y - 80) - 38) < 5), 24); assert.ok(!other || other.score < 0.55, `another piece is not (${other && other.score.toFixed(2)})`);
  const one = piece((x, y) => F(x, y) && x < 80), two = piece((x, y) => F(x, y) && x >= 70); for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) { if (x >= 80) one.seen[y * 160 + x] = 0; if (x < 70) two.seen[y * 160 + x] = 0; }
  const all = blend([one, two]), box = inkBox(all); assert.ok(box.x <= 52 && box.x + box.w >= 113, 'two halves make the whole');
}
{ // specks
  const f = piece((x, y) => F(x, y) || (x === 140 && y === 20)); for (let k = 0; k < 3; k++) f.dark[(12 * 160 + 12) * 3 + k] = 215; despeckle(f); assert.equal(f.dark[(12 * 160 + 12) * 3], 255, 'a faint speck goes'); assert.equal(f.dark[(20 * 160 + 140) * 3], 30, 'a dark dot stays');
}
{ // an arm on its own, seen from the front by a phone
  const person = createRestRig({ figure: 'male', muscle: 0.6, weight: 0.45, fit: { foreArmSize: 0.4 } }), A = jointAt(person, 'lowerarm01.L'), B = jointAt(person, 'wrist.L'), mid = A.map((v, i) => (v + B[i]) / 2), w = 480, h = 640, cam = { eye: [mid[0], mid[1], mid[2] + 0.8], R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], f: 640 * 26 / 36, w, h }, ids = drawIds(person.positions, cam), mask = Float32Array.from(ids.id, (x) => (x >= 0 ? 1 : 0)), std = { figure: 'male', muscle: 0.5, weight: 0.5, fit: {} };
  const r = fitPhotos({ photos: [{ w, h, mask, focal35: 26, part: { limb: 'forearm', side: 'L', facing: 'front' }, ends: [A, B].map((q) => { const s = project(cam, q); return [s[0] / w, s[1] / h]; }) }], state: std, shape: false });
  assert.deepEqual(r.state, std, 'the shape is left alone'); const f = r.photos[0], rig = createRestRig(std), mine = drawIds(skinPose(rig, f.rot, { muscle: 0.5 }).positions, f.cam, null, wholeLimb({ limb: 'forearm', side: 'L' })), c = project(cam, mid), i = Math.round(c[1]) * w + Math.round(c[0]); assert.ok(mine.id[i] >= 0 && ids.id[i] >= 0, 'the arm is where the photo has it');
  const { INDEX } = await import('../../src/mesh.js'), at = (I) => { const t = I.id[i], g = [0, 1, 2].map((k) => [0, 1, 2].map((e) => rig.positions[INDEX[t * 3 + k] * 3 + e])); return [0, 1, 2].map((e) => g[0][e] * (1 - I.b1[i] - I.b2[i]) + g[1][e] * I.b1[i] + g[2][e] * I.b2[i]); }, p = at(ids), q = at(mine), d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); assert.ok(d < 0.04, `the skin in the middle is the same skin (${(d * 100).toFixed(1)} cm)`);
}
console.log('PASS photo-cut-unit');
