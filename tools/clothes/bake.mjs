// Sews a garment's pattern and lets it settle on the standard body.
// node tools/clothes/bake.mjs <out dir> [garment ...]
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRestRig, POSE_BONES, boneWeightSum } from '../../src/pose.js';
import { INDEX, COUNTS } from '../../src/mesh.js';
import { createCollider, createCloth, clothLinks, seedNearest, normals } from '../../src/cloth-sim.js';
import { sew } from './sew.mjs'; import { MAKE, CUTS } from './patterns.mjs';
export const BODY_TRIS = Int32Array.from(INDEX.filter((_, i) => { const t = i - i % 3; return INDEX[t] < COUNTS.body && INDEX[t + 1] < COUNTS.body && INDEX[t + 2] < COUNTS.body; }));
const below = (roots) => { const out = [], keep = new Set(); POSE_BONES.forEach((b, i) => { if (roots.includes(b.name) || keep.has(b.parent)) { keep.add(i); out.push(b.name); } }); return boneWeightSum(out); };
export const armL = below(['upperarm01.L']), armR = below(['upperarm01.R']), legL = below(['upperleg01.L']), legR = below(['upperleg01.R']), head = below(['neck02']);
export function bodyOf(figure) { const r = createRestRig({ figure }), c = createCollider(BODY_TRIS, COUNTS.body); c.set(r.positions, 2); const J = (n, e = 'head') => { const b = POSE_BONES.find((x) => x.name === n), i = b[e] * 3; return [r.joints[i], r.joints[i + 1], r.joints[i + 2]]; }; return { rig: r, collider: c, J }; }
const PART = { legs: (v) => armL[v] < 0.1 && armR[v] < 0.1 && head[v] < 0.1, torso: (v) => armL[v] < 0.5 && armR[v] < 0.5 && head[v] < 0.6, armL: (v) => armL[v] > 0.35, armR: (v) => armR[v] > 0.35, legL: (v) => legL[v] > 0.4, legR: (v) => legR[v] > 0.4, hips: (v) => armL[v] < 0.1 && armR[v] < 0.1 };
export function bake(name, figure, h = 0.013, log = () => {}, watch = () => {}) {
  const { rig, collider, J } = bodyOf(figure), pat = MAKE[name](J, structuredClone(CUTS[name][figure])), G = sew({ ...pat, h });
  const n = G.n, X = new Float32Array(n * 3), cnt = new Float32Array(n), part = Array(n);
  G.uv.forEach(([x, y], i) => { const p = pat.panels[G.pan[i]], q = p.place(x, y), w = G.weld[i]; X[w * 3] += q[0]; X[w * 3 + 1] += q[1]; X[w * 3 + 2] += q[2]; cnt[w]++; if (!part[w] || p.part !== 'torso') part[w] = p.part; });
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) X[i * 3 + k] /= cnt[i];
  const { P } = collider, side = (i, v) => (P[v * 3 + 1] > 0.86 ? true : Math.sign(P[v * 3]) === Math.sign(X[i * 3]));
  const L = clothLinks(G.tris, G.lengthOf), gap = new Float32Array(n).fill(0.004);
  const S = createCloth({ n, ...L, gap }); S.start(X, seedNearest(X, n, collider, (i, v) => PART[part[i]](v) && (part[i] !== 'legs' || side(i, v))));
  const stretch = () => { let m = 0, mx = 0; for (let i = 0; i < L.EL.length; i++) { const a = L.E[i * 2] * 3, b = L.E[i * 2 + 1] * 3, d = Math.hypot(S.X[a] - S.X[b], S.X[a + 1] - S.X[b + 1], S.X[a + 2] - S.X[b + 2]) / L.EL[i]; m += d; mx = Math.max(mx, d); } return [m / L.EL.length, mx].map((x) => +x.toFixed(3)); };
  log(name, figure, 'points', n, 'tris', G.tris.length / 3, 'start', stretch());
  watch('start', S, G, rig); S.drag = 0.8; for (let i = 0; i < 400; i++) { S.step(collider, { grip: 0, gravity: pat.hold ? 0 : 1 }); if (i === 60) watch('60', S, G, rig); } watch('sewn', S, G, rig);
  if (pat.hold) { S.hold = new Float32Array(n); G.weld.forEach((w, i) => { if (pat.hold(pat.panels[G.pan[i]].name)) S.hold[w] = 1; }); } log('sewn', stretch());
  S.drag = 0.98; for (let i = 0; i < 1500; i++) S.step(collider, { grip: 0.08 }); S.drag = 0.93; const t = Date.now(); for (let i = 0; i < 300; i++) S.step(collider); log('settled', stretch(), 'ms per step', (Date.now() - t) / 300);
  return { G, S, L, collider, rig, pat, X: S.X };
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const out = process.argv[2]; mkdirSync(out, { recursive: true });
  for (const a of process.argv.slice(3)) { const [name, fig] = a.split(':'); const r = bake(name, fig || 'male', 0.013, console.log); writeFileSync(`${out}/${name}-${fig || 'male'}.json`, JSON.stringify({ X: Array.from(r.X, (x) => +x.toFixed(5)), T: r.G.tris, B: Array.from(r.rig.positions.slice(0, COUNTS.body * 3), (x) => +x.toFixed(5)), I: Array.from(BODY_TRIS) })); }
}
