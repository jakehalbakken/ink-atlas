// Curved triangles for the posed arms (pn-refine.js): corners kept, shared edges shared, flat where faded,
// and a coarse sphere comes out much rounder.
import assert from 'assert';
import { refine, fadeFor } from '../../src/pn-refine.js';

// an octahedron's top half refined twice over as a coarse sphere: 4 triangles round the pole, unit normals
function sphere() {
  const P = [0, 1, 0, 1, 0, 0, 0, 0, 1, -1, 0, 0, 0, 0, -1];
  const I = [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 1, 4];
  return { P: new Float32Array(P), N: new Float32Array(P), I: new Uint32Array(I) };
}
const { P, N, I } = sphere(), T = I.length / 3, all = new Uint8Array(T).fill(1), one = new Float32Array(P.length / 3).fill(1);
for (const n of [2, 3, 4]) {
  const r = refine(P, N, I, all, one, n, { tag: [Float32Array.from({ length: 5 }, (_, i) => i), 1] });
  // the body's own vertices come first and stay where they were
  for (let i = 0; i < P.length; i++) assert.strictEqual(r.position[i], P[i]);
  assert.strictEqual(r.index.length / 3, T * n * n, 'n*n triangles each');
  // every new point is rounder: much closer to the unit sphere than the flat point it replaces
  // (90 degree patches are the hardest case; the body's are about 15)
  const flat = refine(P, N, I, all, new Float32Array(5), n);
  for (let v = P.length / 3; v < r.count; v++) {
    const l = Math.hypot(r.position[v * 3], r.position[v * 3 + 1], r.position[v * 3 + 2]), lf = Math.hypot(flat.position[v * 3], flat.position[v * 3 + 1], flat.position[v * 3 + 2]);
    assert.ok(Math.abs(1 - l) < 0.6 * (1 - lf), `n ${n}: point ${v} off the sphere by ${(1 - l).toFixed(3)} (flat ${(1 - lf).toFixed(3)})`);
  }
  // shared edges are shared: each edge point used by both triangles on that edge (no cracks)
  const uses = new Map(); for (const v of r.index) uses.set(v, (uses.get(v) || 0) + 1);
  const edgePts = (n - 1) * 8, inner = 4 * ((n - 1) * (n - 2)) / 2;
  assert.strictEqual(r.count, 5 + edgePts + inner, 'points counted once');
  // turning order kept: every small triangle faces out like its parent
  for (let t = 0; t < r.index.length; t += 3) {
    const [a, b, c] = [r.index[t], r.index[t + 1], r.index[t + 2]].map((v) => [r.position[v * 3], r.position[v * 3 + 1], r.position[v * 3 + 2]]);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
    assert.ok(nn[0] * m[0] + nn[1] * m[1] + nn[2] * m[2] > 0, "faces out");
  }
  // other attributes carried along linearly
  assert.ok(r.extra.tag.length === r.count);
}
// faded to nothing: the new points lie on the flat triangles
{
  const zero = new Float32Array(5), r = refine(P, N, I, all, zero, 3);
  for (let v = 5; v < r.count; v++) {
    const x = r.position[v * 3], y = r.position[v * 3 + 1], z = r.position[v * 3 + 2];
    assert.ok(Math.abs(Math.abs(x) + Math.abs(z) + y - 1) < 1e-6, 'flat when faded');
  }
}
// a triangle left flat keeps its neighbours' shared edge straight: its corners get no lift
{
  const some = Uint8Array.from([1, 1, 1, 0]), f = fadeFor(I, some, one);
  assert.deepStrictEqual(Array.from(f), [0, 0, 1, 1, 0], 'only vertices with no flat triangle round them keep their lift');
  const r = refine(P, N, I, some, f, 3);
  assert.strictEqual(r.index.length / 3, 3 * 9 + 1, 'the flat triangle copied as it is');
}
console.log('PASS pn-refine-unit: corners kept, edges shared, a coarse sphere much rounder, flat where faded and next to flat triangles');
