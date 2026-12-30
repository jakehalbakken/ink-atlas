// The garments themselves, with the app's own code: every piece on both bodies, then on other shapes
// and in poses. Cloth keeps its cut (no edge pulled far past its length), stays outside the skin,
// settles, throws its shadow only on skin round its edges, and the plain rule in coverage() agrees
// with what it hides.  node tools/tests/clothes-fit-unit.mjs [garment ...]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (k === 'getImageData' || k === 'createImageData' ? (a, b, w, h) => ({ data: new Uint8ClampedArray((w || a) * (h || b) * 4), width: w || a, height: h || b }) : k === 'measureText' ? () => ({ width: 1 }) : /^create.*Gradient$/.test(k) ? () => ({ addColorStop() {} }) : () => {})), set: (t, k, v) => { t[k] = v; return true; } });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx }) };
const { createClothes, coverage, TOPS, BOTTOMS } = await import('../../src/clothes.js');
const { skinVeil } = await import('../../src/skin.js');
const { createRestRig, skinPose } = await import('../../src/pose.js');
const { catalogRotations } = await import('../../src/pose-catalog.js');
const { normals } = await import('../../src/cloth-sim.js'); const { INDEX, COUNTS } = await import('../../src/mesh.js');
const BODY = []; for (let t = 0; t < INDEX.length; t += 3) if (Math.max(INDEX[t], INDEX[t + 1], INDEX[t + 2]) < COUNTS.body) BODY.push(INDEX[t], INDEX[t + 1], INDEX[t + 2]);
const report = [];
const only = process.argv.slice(2), names = [...Object.keys(TOPS).map((k) => ['top', k]), ...Object.keys(BOTTOMS).map((k) => ['bottom', k])].filter(([, k]) => k !== 'none' && (!only.length || only.includes(k)));
process.on('exit', () => { if (process.env.SAY) console.log(report.join('\n')); });
const load = async (n, f) => { const b = readFileSync(new URL(`../../src/garments/${n}-${f}.bin`, import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const SHAPES = [['male', {}], ['female', {}], ['male', { muscle: 1, weight: 0.8 }], ['female', { muscle: 0.4, weight: 1 }], ['male', { muscle: 0.2, weight: 0 }], ['neutral', {}]], POSES = ['seated', 'raisedBoth', 'squat'];
for (const [slot, name] of names) for (const [figure, s] of SHAPES) {
  const std = Object.keys(s).length === 0 && figure !== 'neutral', rig = createRestRig({ figure, ...s }), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(rig.positions, 3));
  let posed = null, tr = { list: null, drop: 0 };
  const C = createClothes({ THREE, bodyGeo: geo, scene: new THREE.Scene(), rig: () => rig, posed: () => posed, transforms: () => tr, figure: () => figure, load });
  await C.set({ [slot]: name }); assert.equal(C.failed, null);
  const check = (what, worst) => {
    const w = C.worn()[slot], X = w.S.X, E = w.g.E, L = w.S.EL; let far = 0; for (let e = 0; e < L.length; e++) { const a = E[e * 2] * 3, b = E[e * 2 + 1] * 3, r = Math.hypot(X[a] - X[b], X[a + 1] - X[b + 1], X[a + 2] - X[b + 2]) / L[e]; assert.ok(Number.isFinite(r), 'cloth is somewhere'); if (r > 1.5) far++; }
    const P = (posed || geo).attributes.position.array, near = w.S.near, N = normals(P.subarray(0, COUNTS.body * 3), BODY); let under = 0, deepest = 0; for (let i = 0; i < w.g.n; i++) { const v = near[i] * 3, d = (X[i * 3] - P[v]) * N[v] + (X[i * 3 + 1] - P[v + 1]) * N[v + 1] + (X[i * 3 + 2] - P[v + 2]) * N[v + 2]; if (d < -0.003) under++; if (d < deepest) deepest = d; }
    const line = `${name} ${figure} ${JSON.stringify(s)} ${what}: pulled ${(far / L.length * 100).toFixed(1)}% under skin ${(under / w.g.n * 100).toFixed(1)}% (${(deepest * 1000).toFixed(0)} mm)`; report.push(line);
    assert.ok(far / L.length < worst[0], line); assert.ok(under / w.g.n < worst[1], line);
  };
  assert.equal(C.sync('a', 0, Infinity), false, 'settles'); check('standing', [0.02, 0.02]);
  { // skin is set back only well inside the clothes, and only while the main scene is drawn
    const V = geo.attributes.veil.array; let full = 0; for (let v = 0; v < COUNTS.body; v++) { assert.ok(V[v] >= 0 && V[v] <= 1 && (!V[v] || C.covered(v)), `${name}: only covered skin is set back`); if (V[v] === 1) full++; } assert.ok(full > 100, `${name}: ${full} skin points well inside`);
    C.drawing(true); assert.ok(skinVeil.value > 0); C.drawing(false); assert.equal(skinVeil.value, 0); C.bare(() => { C.drawing(true); assert.equal(skinVeil.value, 0, 'bare skin is drawn as it is'); }); C.drawing(false);
  }
  if (std && ['tank', 'tee', 'long', 'shorts', 'pants'].includes(name)) {
    const c = coverage(rig.positions, rig.joints, slot === 'top' ? name : 'none', slot === 'bottom' ? name : 'none')[slot]; let both = 0, one = 0; for (let v = 0; v < COUNTS.body; v++) { const h = C.covered(v); if (h && c[v] > 0) both++; else if (h !== c[v] > 0) one++; }
    assert.ok(one / both < 0.18, `${name} ${figure}: the rule and the garment differ on ${one} of ${both}`);
  }
  if (std) for (const k of POSES) { const p = skinPose(rig, catalogRotations(k, rig)), low = (P) => { let y = 9; for (let i = 1; i < P.length; i += 3) y = Math.min(y, P[i]); return y; }, drop = low(rig.positions) - low(p.positions); for (let i = 1; i < p.positions.length; i += 3) p.positions[i] += drop; posed = new THREE.BufferGeometry(); posed.setAttribute('position', new THREE.BufferAttribute(p.positions, 3)); tr = { list: p.transforms, drop }; assert.equal(C.sync('a', 1 + POSES.indexOf(k), Infinity), false); check(k, ['bra', 'swim', 'leggings'].includes(name) ? [0.2, 0.05] : [0.08, 0.05]) /* tight cloth stretches with the skin */; }
}
console.log(`PASS clothes-fit-unit: ${names.length} garments on ${SHAPES.length} shapes, standing and in ${POSES.length} poses`);
