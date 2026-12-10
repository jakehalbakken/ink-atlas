// Collarbones you can shape (2026-12-10, Jake: "I have like very prominent collarbones, and I'm
// trying to like plan a collarbone tattoo. And the 3D model body right now is just like really not
// very good or accurate for planning these."). Body > Fine-tune > Torso > Collarbones moves the skin
// itself: the ridge of each bone, the hollow above it at the base of the neck, the dip under its
// outer end and the notch between the inner ends. This checks that 0 (and every save without the
// key) changes nothing, that the rest rig and the shape agree, that only the skin round the
// collarbones moves and evenly on both sides, how deep and high it goes, that ink across the bone is
// laid whole and true to size, that the measurements barely move, and the line the skin shader
// draws the crisp edge of the bone along.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createRestRig, vertexBones, collarboneLineFor } from '../../src/pose.js';
import { shapePositions, shapeWithJoints, INDEX, COUNTS } from '../../src/mesh.js';
import { COLLAR_BONES, bodyNormals } from '../../src/collarbone.js';
import { buildAdjacency, buildDecal } from '../../src/decal.js';
import { definition } from '../../src/skin.js';
import { measureBody } from '../../src/body-measure.js';
import { FIT_GROUPS } from '../../src/fit.js';
import { cleanState } from '../../src/project.js';

const nv = COUNTS.body, report = [];
const lean = { figure: 'male', muscle: 0.7, weight: 0.3 };
const at = (s, c) => ({ ...s, fit: { ...(s.fit || {}), collarbones: c } });

// 1. 0, and a save without the key, change nothing at all
assert.ok(FIT_GROUPS.find((g) => g.title === 'Torso').items.some((i) => i.key === 'collarbones'), 'Collarbones is a Torso fine-tune slider');
{ const c = cleanState({ v: 2, tattoos: [], fit: { collarbones: 0.6 } }).state; assert.equal(c.fit.collarbones, 0.6, 'a save keeps it'); }
for (const s of [lean, { figure: 'female' }, { figure: 'neutral', weight: 0.8 }]) {
  const a = shapePositions({ ...s, fit: {} }), b = shapePositions(at(s, 0));
  for (let i = 0; i < a.length; i++) assert.equal(a[i], b[i], 'slider at 0 moves nothing');
  const r = createRestRig({ ...s, fit: {} }).positions, r0 = createRestRig(at(s, 0)).positions;
  for (let i = 0; i < r.length; i++) assert.equal(r[i], r0[i], 'rest rig at 0 moves nothing');
  assert.equal(definition({ ...s, fit: {} }).clav, 0, 'no bone edge in the shading without the slider');
  assert.equal(definition(at(s, -0.5)).clav, 0, 'no bone edge in the shading with the slider down');
}

// 2. the rest rig (posing, decals) and the shape on screen are the same body
const tops = (() => { const out = []; for (let v = 0; v < nv; v++) { let b = '', w = -1; for (const [n, x] of vertexBones(v)) if (x > w) { w = x; b = n; } out.push(b); } return out; })();
const allowed = new Set(COLLAR_BONES);
for (const s of [lean, { figure: 'female', muscle: 0.5, weight: 0.5 }, { figure: 'male', muscle: 0.3, weight: 0.9 }]) {
  for (const c of [1, 0.5, -1]) {
    const S = at(s, c), a = shapePositions(S), r = createRestRig(S).positions, b = shapePositions({ ...s, fit: {} });
    let md = 0; for (let i = 0; i < nv * 3; i++) md = Math.max(md, Math.abs(a[i] - r[i]));
    assert.ok(md < 1e-6, `rest rig and shape agree (${md})`);
    // 3. only the skin round the collarbones moves, never the head, the jaw or the arm below the shoulder
    const { joints } = shapeWithJoints(S); let moved = 0, max = 0, lo = Infinity, hi = -Infinity;
    for (let v = 0; v < nv; v++) {
      const d = Math.hypot(a[v * 3] - b[v * 3], a[v * 3 + 1] - b[v * 3 + 1], a[v * 3 + 2] - b[v * 3 + 2]); if (!Number.isFinite(d)) assert.fail('finite');
      if (d < 1e-5) continue; moved++; max = Math.max(max, d); lo = Math.min(lo, b[v * 3 + 1]); hi = Math.max(hi, b[v * 3 + 1]);
      assert.ok(allowed.has(tops[v]) || d < 0.001, `vertex ${v} on ${tops[v]} moved ${d.toFixed(4)}`);
    }
    assert.ok(moved > 80 && moved < 600, `a small patch of skin moves (${moved})`);
    assert.ok(max < (c > 0 ? 0.025 : 0.012), `nothing moves more than 2.5 cm (${max.toFixed(4)})`);
    assert.ok(hi - lo < 0.25, `from the base of the neck to the top of the chest (${(hi - lo).toFixed(3)})`);
    // 4. the same on both sides
    const key = new Map(); for (let v = 0; v < nv; v++) key.set(`${Math.round(b[v * 3] * 2000)},${Math.round(b[v * 3 + 1] * 2000)},${Math.round(b[v * 3 + 2] * 2000)}`, v);
    let asym = 0, pairs = 0;
    for (let v = 0; v < nv; v++) {
      const m = key.get(`${Math.round(-b[v * 3] * 2000)},${Math.round(b[v * 3 + 1] * 2000)},${Math.round(b[v * 3 + 2] * 2000)}`); if (m == null) continue; pairs++;
      const dv = [a[v * 3] - b[v * 3], a[v * 3 + 1] - b[v * 3 + 1], a[v * 3 + 2] - b[v * 3 + 2]], dm = [a[m * 3] - b[m * 3], a[m * 3 + 1] - b[m * 3 + 1], a[m * 3 + 2] - b[m * 3 + 2]];
      asym = Math.max(asym, Math.abs(dv[0] + dm[0]), Math.abs(dv[1] - dm[1]), Math.abs(dv[2] - dm[2]));
    }
    assert.ok(pairs > 10000 && asym < 1e-4, `left and right match (${asym})`);
    if (c === 1) report.push(`${s.figure} ${s.weight}: ${moved} vertices, up to ${(max * 1000).toFixed(1)} mm`);
    void joints;
  }
}

// 5. how it moves the lean body at full: the hollow above the bone sinks, the bone stands up
{
  const b = shapePositions({ ...lean, fit: {} }), a = shapePositions(at(lean, 1)), N = bodyNormals(b, INDEX, nv);
  let out = 0, inn = 0;
  for (let v = 0; v < nv; v++) { const d = (a[v * 3] - b[v * 3]) * N[v * 3] + (a[v * 3 + 1] - b[v * 3 + 1]) * N[v * 3 + 1] + (a[v * 3 + 2] - b[v * 3 + 2]) * N[v * 3 + 2]; out = Math.max(out, d); inn = Math.min(inn, d); }
  assert.ok(inn < -0.008 && inn > -0.026, `the hollow above the bone sinks 8 to 26 mm (${(inn * 1000).toFixed(1)})`);
  assert.ok(out > 0.004 && out < 0.01, `the bone stands up 4 to 10 mm (${(out * 1000).toFixed(1)})`);
  const soft = shapePositions(at(lean, -1)); let sIn = 0;
  for (let v = 0; v < nv; v++) { const d = (soft[v * 3] - b[v * 3]) * N[v * 3] + (soft[v * 3 + 1] - b[v * 3 + 1]) * N[v * 3 + 1] + (soft[v * 3 + 2] - b[v * 3 + 2]) * N[v * 3 + 2]; sIn = Math.max(sIn, d); }
  assert.ok(sIn > 0.003, `below 0 the hollow fills in (${(sIn * 1000).toFixed(1)} mm)`);
  report.push(`lean body: hollow ${(inn * 1000).toFixed(1)} mm, bone +${(out * 1000).toFixed(1)} mm, softened fills ${(sIn * 1000).toFixed(1)} mm`);
}

// 6. the line the shading draws the bone's edge along: inner end by the notch, out to the shoulder
{
  const C = collarboneLineFor(at(lean, 1));
  assert.ok(C && C.length === 12 && C.every((p) => p.every(Number.isFinite)), 'twelve points on the bone');
  assert.ok(C[0][0] > 0.01 && C[0][0] < 0.05, `inner end beside the notch (${C[0][0].toFixed(3)})`);
  assert.ok(C[11][0] > 0.13 && C[11][0] < 0.22, `outer end at the top of the shoulder (${C[11][0].toFixed(3)})`);
  for (let i = 1; i < 12; i++) assert.ok(C[i][0] > C[i - 1][0], 'runs outwards');
  const len = C.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - C[i][0], p[1] - C[i][1], p[2] - C[i][2]), 0);
  assert.ok(len > 0.12 && len < 0.2, `about the length of a collarbone (${(len * 100).toFixed(1)} cm)`);
  assert.ok(Math.abs(C[0][1] - C[11][1]) < 0.04, 'roughly level');
  assert.equal(collarboneLineFor(at(lean, 1)), C, 'kept for the same shape');
  assert.equal(collarboneLineFor(at(lean, 0.3)), C, 'the slider itself reuses it, so a drag stays quick');
  report.push(`bone line ${(len * 100).toFixed(1)} cm`);
}

// 7. ink across the collarbone is laid whole and true to size, with the slider at full
const M = 0.04, SP = 0.92;
function frameOf(n, rot) {
  n = new THREE.Vector3(...n).normalize(); const ref = Math.abs(n.y) > 0.93 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
  const x = new THREE.Vector3().crossVectors(ref, n).normalize(), y = new THREE.Vector3().crossVectors(n, x).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n)); q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rot));
  return { right: new THREE.Vector3(1, 0, 0).applyQuaternion(q), up: new THREE.Vector3(0, 1, 0).applyQuaternion(q) };
}
function coverage(d, n = 40) {
  const hit = new Uint8Array(n * n), U = d.uvs;
  for (let k = 0; k < d.tris.length; k++) {
    const ax = (U[k * 6] - M) / SP, ay = (U[k * 6 + 1] - M) / SP, bx = (U[k * 6 + 2] - M) / SP, by = (U[k * 6 + 3] - M) / SP, cx = (U[k * 6 + 4] - M) / SP, cy = (U[k * 6 + 5] - M) / SP;
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (!den) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) * n)), x1 = Math.min(n - 1, Math.ceil(Math.max(ax, bx, cx) * n)), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) * n)), y1 = Math.min(n - 1, Math.ceil(Math.max(ay, by, cy) * n));
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) {
      const px = (i + 0.5) / n, py = (j + 0.5) / n, l1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den;
      if (l1 >= -1e-6 && l2 >= -1e-6 && l1 + l2 <= 1 + 1e-6) hit[j * n + i] = 1;
    }
  }
  let c = 0; for (const x of hit) c += x; return c / (n * n);
}
function stretch(P, d, w, h) {
  const rs = [], W = w / SP, H = h / SP;
  for (let k = 0; k < d.tris.length * 3; k += 3) for (let e = 0; e < 3; e++) {
    const i = k + e, j = k + (e + 1) % 3, a = d.supports[i], b = d.supports[j];
    const l3 = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
    rs.push(Math.hypot((d.uvs[i * 2] - d.uvs[j * 2]) * W, (d.uvs[i * 2 + 1] - d.uvs[j * 2 + 1]) * H) / l3);
  }
  rs.sort((a, b) => a - b); return [rs[Math.floor(rs.length * 0.1)], rs[Math.floor(rs.length * 0.9)]];
}
function inkRun(c) {
  const S = at(lean, c), P = createRestRig(S).positions, C = collarboneLineFor(at(lean, 1));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); geo.setIndex(new THREE.BufferAttribute(INDEX.slice(), 1)); geo.computeVertexNormals();
  const N = geo.attributes.normal.array, I = geo.index.array, adj = buildAdjacency(I), firstTri = new Int32Array(nv).fill(-1);
  for (let t = I.length / 3 - 1; t >= 0; t--) if (I[t * 3] < nv) firstTri[I[t * 3]] = t;
  const near = (v) => { let m = Infinity; for (const p of C) for (const sx of [1, -1]) m = Math.min(m, Math.hypot(P[v * 3] - sx * p[0], P[v * 3 + 1] - p[1], P[v * 3 + 2] - p[2])); return m; };
  let n = 0, whole = 0, sum = 0, worst = 1, lo = Infinity, hi = 0;
  for (let v = 0; v < nv; v += 2) {
    if (firstTri[v] < 0 || N[v * 3 + 2] < 0.1 || near(v) > 0.025) continue;
    for (const width of [0.04, 0.07, 0.1]) for (const rot of [0, 0.8, 1.6]) {
      const nn = [N[v * 3], N[v * 3 + 1], N[v * 3 + 2]], t = { pos: [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], normal: nn, width, aspect: 0.75, rot };
      const d = buildDecal(geo, adj, t, frameOf(nn, rot), firstTri[v], null, null);
      const cv = coverage(d), [p10, p90] = stretch(P, d, width, width * 0.75);
      n++; sum += cv; if (cv > 0.995) whole++; worst = Math.min(worst, cv); lo = Math.min(lo, p10); hi = Math.max(hi, p90);
    }
  }
  return { n, whole, avg: sum / n, worst, lo, hi };
}
{
  const off = inkRun(0), on = inkRun(1);
  assert.ok(on.n > 100, `pieces across the collarbones (${on.n})`);
  assert.ok(on.avg > 0.995, `on average all of the picture is drawn (${on.avg.toFixed(4)})`);
  assert.ok(on.whole >= 0.9 * on.n, `nearly every piece is drawn whole (${on.whole} of ${on.n})`);
  assert.ok(on.whole / on.n >= off.whole / off.n - 0.03, `as many whole as on the plain body (${on.whole} of ${on.n} against ${off.whole} of ${off.n})`);
  // the worst piece's tenth and ninetieth of its edges: no worse than on the plain body, where pieces
  // folded up the side of the neck already squeeze
  assert.ok(on.lo > off.lo - 0.05 && on.hi < off.hi + 0.08 && on.hi < 1.2, `as true to size as on the plain body (${on.lo.toFixed(2)} to ${on.hi.toFixed(2)}, plain ${off.lo.toFixed(2)} to ${off.hi.toFixed(2)})`);
  report.push(`ink: ${on.whole} of ${on.n} whole (plain body ${off.whole} of ${off.n}), worst ${on.worst.toFixed(3)}, stretch ${on.lo.toFixed(2)} to ${on.hi.toFixed(2)}`);
}

// 8. the tape measurements barely move: the slider shapes the bone, not the build
{
  const m0 = (() => { const { positions, joints } = shapeWithJoints({ ...lean, fit: {} }); return measureBody(positions, joints, INDEX, nv); })();
  const m1 = (() => { const { positions, joints } = shapeWithJoints(at(lean, 1)); return measureBody(positions, joints, INDEX, nv); })();
  for (const k of Object.keys(m0)) {
    const r = Math.abs(m1[k] - m0[k]) / m0[k];
    assert.ok(r < (k === 'neckSize' || k === 'shoulders' ? 0.04 : 0.005), `${k} changes ${(r * 100).toFixed(2)}%`);
  }
}

console.log('collarbone-unit ok\n  ' + report.join('\n  '));
