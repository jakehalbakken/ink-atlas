// A sewn garment on the body: reads what tools/clothes/bake.mjs sewed (a mesh of cloth points, the
// flat pattern it was cut from and how it hangs on the standard male or female body), grades it to
// any body shape, carries it through a pose with the skeleton, and lets the cloth solver settle it
// into real folds. Pure maths here; clothes.js owns the three.js meshes and the materials.
import { createCloth, clothLinks, normals } from './cloth-sim.js';
import { vertexBones, POSE_BONES } from './pose.js';

/* ---------- the file ---------- */
// "INKG", header length, header (JSON, padded to 4), then the arrays the header lists.
export function packGarment(head, arrays) {
  const list = [], parts = []; let at = 0;
  for (const [name, a] of Object.entries(arrays)) { list.push([name, a.constructor.name, at, a.length]); parts.push([at, a]); at += Math.ceil(a.byteLength / 4) * 4; }
  let h = new TextEncoder().encode(JSON.stringify({ ...head, arrays: list })); const pad = (4 - h.length % 4) % 4;
  if (pad) { const q = new Uint8Array(h.length + pad).fill(32); q.set(h); h = q; }
  const out = new Uint8Array(8 + h.length + at), dv = new DataView(out.buffer); out.set([73, 78, 75, 71]); dv.setUint32(4, h.length, true); out.set(h, 8);
  for (const [o, a] of parts) out.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), 8 + h.length + o);
  return out;
}
const TYPES = { Int16Array, Uint16Array, Uint8Array, Int32Array, Float32Array };
export function readGarment(buffer) {
  const u = new Uint8Array(buffer), dv = new DataView(u.buffer, u.byteOffset);
  if (u[0] !== 73 || u[1] !== 78 || u[2] !== 75 || u[3] !== 71) throw new Error('Not a garment file');
  const hl = dv.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(u.subarray(8, 8 + hl))), base = 8 + hl, A = {};
  for (const [name, type, at, len] of head.arrays) { const T = TYPES[type]; A[name] = new T(u.slice(base + at, base + at + len * T.BYTES_PER_ELEMENT).buffer); }
  const n = head.n, X = Float32Array.from(A.x, (v) => v * head.scale), uv = Float32Array.from(A.uv, (v) => v * head.scale), weld = A.weld, rt = A.tris, tris = Int32Array.from(rt, (v) => weld[v]);
  const g = { ...head, n, X, uv, weld, rt, tris, near: Int32Array.from(A.near), pan: A.pan, edgeVerts: {} };
  let k = 0; for (const [name, len] of head.edges) { g.edgeVerts[name] = A.edge.subarray(k, k + len); k += len; }
  // flat lengths, straight from the pattern
  const at = (t, s) => (weld[rt[t]] === s ? rt[t] : weld[rt[t + 1]] === s ? rt[t + 1] : rt[t + 2]);
  const flat = (a, b, ts) => { let s = 0; for (const t of ts) { const i = at(t, a) * 2, j = at(t, b) * 2; s += Math.hypot(uv[i] - uv[j], uv[i + 1] - uv[j + 1]); } return s / ts.length; };
  Object.assign(g, clothLinks(tris, flat));
  const uvOf = new Int32Array(n).fill(-1); weld.forEach((w, i) => { if (uvOf[w] < 0) uvOf[w] = i; }); g.uvOf = uvOf;
  g.panelOf = Array.from(uvOf, (i) => head.panels[g.pan[i]]);
  const hold = new Float32Array(n); weld.forEach((w, i) => { if (head.panels[g.pan[i]].hold) hold[w] = 1; }); g.hold = hold;
  g.links = pointLinks(tris, n);
  return g;
}
function pointLinks(tris, n) {
  const s = Array.from({ length: n }, () => new Set()); for (let t = 0; t < tris.length; t += 3) for (let k = 0; k < 3; k++) { s[tris[t + k]].add(tris[t + (k + 1) % 3]); s[tris[t + (k + 1) % 3]].add(tris[t + k]); }
  const off = new Int32Array(n + 1); s.forEach((x, i) => { off[i + 1] = off[i] + x.size; }); const list = new Int32Array(off[n]); let k = 0; for (const x of s) for (const u of x) list[k++] = u; return { off, list };
}
// Average a per point field (dim numbers each) with its neighbours, a few times.
export function smoothField(F, dim, { off, list }, passes, keep = 0.4) {
  const n = off.length - 1; let a = F, b = new F.constructor(F.length);
  for (let p = 0; p < passes; p++) {
    for (let i = 0; i < n; i++) { const c = off[i + 1] - off[i]; for (let d = 0; d < dim; d++) { let s = 0; for (let k = off[i]; k < off[i + 1]; k++) s += a[list[k] * dim + d]; b[i * dim + d] = c ? a[i * dim + d] * keep + (s / c) * (1 - keep) : a[i * dim + d]; } }
    [a, b] = [b, a];
  }
  if (a !== F) F.set(a); return F;
}

/* ---------- skeleton weights: the skin under each point, spread along the cloth ---------- */
const PER = 6;
// legs: how much of the thighs' own movement it takes on; the hips have the rest. A top hangs from the
// body, so when the legs come up to sit its hem stays by the hips instead of folding up with them.
export function garmentBones(g, legs = 1) {
  const n = g.n, nb = POSE_BONES.length, W = new Float32Array(n * nb), cache = new Map(), idx = Object.fromEntries(POSE_BONES.map((b, i) => [b.name, i]));
  const of = (v) => { let r = cache.get(v); if (!r) cache.set(v, (r = vertexBones(v).map(([b, w]) => [idx[b], w]))); return r; };
  for (let i = 0; i < n; i++) for (const [b, w] of of(g.near[i])) W[i * nb + b] += w;
  if (legs < 1) { const thigh = new Set([idx['upperleg01.L'], idx['upperleg01.R']]); POSE_BONES.forEach((b, i) => { if (thigh.has(b.parent)) thigh.add(i); }); for (let i = 0; i < n; i++) for (const b of thigh) { const w = W[i * nb + b]; if (w) { W[i * nb + b] = w * legs; W[i * nb + idx.root] += w * (1 - legs); } } }
  // only the bones this garment meets
  const used = []; for (let b = 0; b < nb; b++) { for (let i = 0; i < n; i++) if (W[i * nb + b] > 0) { used.push(b); break; } }
  const U = used.length, F = new Float32Array(n * U); for (let i = 0; i < n; i++) for (let k = 0; k < U; k++) F[i * U + k] = W[i * nb + used[k]];
  smoothField(F, U, g.links, 10, 0.3);
  const ids = new Uint16Array(n * PER), ws = new Float32Array(n * PER);
  for (let i = 0; i < n; i++) { const L = []; for (let k = 0; k < U; k++) if (F[i * U + k] > 1e-3) L.push([used[k], F[i * U + k]]); L.sort((a, b) => b[1] - a[1]); L.length = Math.min(PER, L.length); const s = L.reduce((a, x) => a + x[1], 0) || 1; L.forEach(([b, w], k) => { ids[i * PER + k] = b; ws[i * PER + k] = w / s; }); }
  return { ids, ws };
}
// Dual quaternion blend, as the body's own (pose.js). transforms: poseTransforms(); drop: how far
// the posed body was lifted to stand on the floor.
export function carry(X0, { ids, ws }, transforms, drop, out) {
  const D = new Float64Array(transforms.length * 8);
  transforms.forEach(({ q: [a, b, c, w], t: [x, y, z] }, i) => { const o = i * 8; D[o] = a; D[o + 1] = b; D[o + 2] = c; D[o + 3] = w; D[o + 4] = 0.5 * (x * w + y * c - z * b); D[o + 5] = 0.5 * (y * w + z * a - x * c); D[o + 6] = 0.5 * (z * w + x * b - y * a); D[o + 7] = -0.5 * (x * a + y * b + z * c); });
  for (let i = 0, n = X0.length / 3; i < n; i++) {
    const f = ids[i * PER] * 8; let r0 = 0, r1 = 0, r2 = 0, r3 = 0, d0 = 0, d1 = 0, d2 = 0, d3 = 0;
    for (let k = 0; k < PER; k++) { let w = ws[i * PER + k]; if (!w) break; const b = ids[i * PER + k] * 8; if (D[b] * D[f] + D[b + 1] * D[f + 1] + D[b + 2] * D[f + 2] + D[b + 3] * D[f + 3] < 0) w = -w; r0 += D[b] * w; r1 += D[b + 1] * w; r2 += D[b + 2] * w; r3 += D[b + 3] * w; d0 += D[b + 4] * w; d1 += D[b + 5] * w; d2 += D[b + 6] * w; d3 += D[b + 7] * w; }
    const l = 1 / (Math.hypot(r0, r1, r2, r3) || 1); r0 *= l; r1 *= l; r2 *= l; r3 *= l; d0 *= l; d1 *= l; d2 *= l; d3 *= l;
    const tx = 2 * (d0 * r3 - d3 * r0 - d1 * r2 + d2 * r1), ty = 2 * (d1 * r3 - d3 * r1 + d0 * r2 - d2 * r0), tz = 2 * (d2 * r3 - d3 * r2 - d0 * r1 + d1 * r0);
    const o = i * 3, x = X0[o], y = X0[o + 1], z = X0[o + 2], ux = 2 * (r1 * z - r2 * y), uy = 2 * (r2 * x - r0 * z), uz = 2 * (r0 * y - r1 * x);
    out[o] = x + r3 * ux + r1 * uz - r2 * uy + tx; out[o + 1] = y + r3 * uy + r2 * ux - r0 * uz + ty + drop; out[o + 2] = z + r3 * uz + r0 * uy - r1 * ux + tz;
  }
  return out;
}

/* ---------- grading: the same garment in the size this body wears ---------- */
// from, to: the standard body and this one (positions). Returns the cloth moved with the skin and
// how much longer or shorter each edge is cut.
export function grade(g, from, to, body) {
  const n = g.n, D = new Float32Array(n * 3), { off, list } = body.links; let moved = 0;
  for (let i = 0; i < n; i++) {
    const v = g.near[i]; let x = 0, y = 0, z = 0, c = 0;
    const add = (u, w) => { u *= 3; x += (to[u] - from[u]) * w; y += (to[u + 1] - from[u + 1]) * w; z += (to[u + 2] - from[u + 2]) * w; c += w; };
    add(v, 2); for (let k = off[v]; k < off[v + 1]; k++) { add(list[k], 1); }
    D[i * 3] = x / c; D[i * 3 + 1] = y / c; D[i * 3 + 2] = z / c; moved = Math.max(moved, Math.abs(D[i * 3]), Math.abs(D[i * 3 + 1]), Math.abs(D[i * 3 + 2]));
  }
  const X = g.X.slice(); if (moved < 2e-4) return { X, EL: g.EL, BL: g.BL, moved: 0 };
  smoothField(D, 3, g.links, 14, 0.35);
  for (let i = 0; i < n * 3; i++) X[i] += D[i];
  // growth along the pattern's two directions at each point, evened out along the cloth
  const S = new Float32Array(n * 2), Wt = new Float32Array(n * 2), uv = g.uv, U = g.uvOf;
  for (let e = 0; e < g.EL.length; e++) {
    const a = g.E[e * 2], b = g.E[e * 2 + 1], r = Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]) / (Math.hypot(g.X[a * 3] - g.X[b * 3], g.X[a * 3 + 1] - g.X[b * 3 + 1], g.X[a * 3 + 2] - g.X[b * 3 + 2]) || 1e-6);
    const i = U[a] * 2, j = U[b] * 2, dx = uv[i] - uv[j], dy = uv[i + 1] - uv[j + 1], l2 = dx * dx + dy * dy || 1, wx = (dx * dx / l2) ** 2, wy = (dy * dy / l2) ** 2, c = Math.min(1.6, Math.max(0.6, r));
    for (const p of [a, b]) { S[p * 2] += c * wx; Wt[p * 2] += wx; S[p * 2 + 1] += c * wy; Wt[p * 2 + 1] += wy; }
  }
  for (let i = 0; i < n * 2; i++) S[i] = Wt[i] > 1e-3 ? S[i] / Wt[i] : 1;
  smoothField(S, 2, g.links, 40, 0.3);
  const scale = (I, L) => Float32Array.from(L, (l, e) => { const a = I[e * 2], b = I[e * 2 + 1], i = U[a] * 2, j = U[b] * 2, dx = uv[i] - uv[j], dy = uv[i + 1] - uv[j + 1], l2 = dx * dx + dy * dy; if (l2 < 1e-9 || g.pan[U[a]] !== g.pan[U[b]]) return l * (S[a * 2] + S[a * 2 + 1] + S[b * 2] + S[b * 2 + 1]) / 4; const c = dx * dx / l2; return l * Math.sqrt(((S[a * 2] + S[b * 2]) / 2) ** 2 * c + ((S[a * 2 + 1] + S[b * 2 + 1]) / 2) ** 2 * (1 - c)); });
  return { X, EL: scale(g.E, g.EL), BL: scale(g.B, g.BL), moved };
}

/* ---------- what is drawn: the cloth points subdivided once, with turned edges ---------- */
// Loop's rule on the sewn mesh, so seams stay smooth, with the pattern's own coordinates kept per
// panel. Returns stencils (count, ids, weights) and the drawn mesh.
export function drawMesh(g) {
  const { n, tris, rt, weld, uv, pan } = g, eKey = (a, b) => (a < b ? a * 65536 + b : b * 65536 + a), edges = new Map();
  for (let t = 0; t < tris.length; t += 3) for (let k = 0; k < 3; k++) { const a = tris[t + k], b = tris[t + (k + 1) % 3], c = tris[t + (k + 2) % 3], q = eKey(a, b); let e = edges.get(q); if (!e) edges.set(q, (e = { a: Math.min(a, b), b: Math.max(a, b), op: [], id: 0 })); e.op.push(c); }
  let m = n; for (const e of edges.values()) e.id = m++;
  const sOff = new Int32Array(m + 1), sI = [], sW = [], rim = Array.from({ length: n }, () => null);
  for (const e of edges.values()) if (e.op.length === 1) { (rim[e.a] = rim[e.a] || []).push(e.b); (rim[e.b] = rim[e.b] || []).push(e.a); }
  // seams: one smooth line through the sewn edges, whatever the cloth beside them does
  const sewn = seamLinks(g), stitched = new Set(); for (let v = 0; v < n; v++) if (sewn[v]) for (const u of sewn[v]) stitched.add(eKey(v, u));
  for (let v = 0; v < n; v++) {
    if (rim[v]) { sI.push(v, ...rim[v]); sW.push(0.75, ...rim[v].map(() => 0.25 / rim[v].length)); } else if (sewn[v] && sewn[v].length === 2) { sI.push(v, ...sewn[v]); sW.push(0.5, 0.25, 0.25); } else {
      const k = g.links.off[v + 1] - g.links.off[v], b = (0.625 - (0.375 + 0.25 * Math.cos(2 * Math.PI / k)) ** 2) / k; sI.push(v); sW.push(1 - k * b); for (let q = g.links.off[v]; q < g.links.off[v + 1]; q++) { sI.push(g.links.list[q]); sW.push(b); }
    } sOff[v + 1] = sI.length;
  }
  for (const e of edges.values()) { if (e.op.length === 2 && !stitched.has(eKey(e.a, e.b))) { sI.push(e.a, e.b, ...e.op); sW.push(0.375, 0.375, 0.125, 0.125); } else { sI.push(e.a, e.b); sW.push(0.5, 0.5); } sOff[e.id + 1] = sI.length; }
  // panel vertices and their midpoints
  const P = Array.from(weld), uvs = Array.from(uv), pans = Array.from(pan), mids = new Map(), idx = [];
  const mid = (a, b) => { const q = a < b ? a + '_' + b : b + '_' + a; let i = mids.get(q); if (i === undefined) { i = P.length; mids.set(q, i); P.push(edges.get(eKey(weld[a], weld[b])).id); uvs.push((uv[a * 2] + uv[b * 2]) / 2, (uv[a * 2 + 1] + uv[b * 2 + 1]) / 2); pans.push(pan[a]); } return i; };
  for (let t = 0; t < rt.length; t += 3) { const [a, b, c] = [rt[t], rt[t + 1], rt[t + 2]], x = mid(a, b), y = mid(b, c), z = mid(c, a); idx.push(a, x, z, x, b, y, z, y, c, x, y, z); }
  // open edges, as pairs of drawn vertices with the inside on the left, for the turned hem
  const open = []; for (let t = 0; t < rt.length; t += 3) for (let k = 0; k < 3; k++) { const a = rt[t + k], b = rt[t + (k + 1) % 3]; if (edges.get(eKey(weld[a], weld[b])).op.length === 1) { const x = mid(a, b); open.push(a, x, x, b); } }
  const fine = Int32Array.from(idx, (i) => P[i]);
  return { m, sOff, sI: Int32Array.from(sI), sW: Float32Array.from(sW), of: Int32Array.from(P), uv: Float32Array.from(uvs), pan: Uint8Array.from(pans), index: Uint32Array.from(idx), fine, open: Int32Array.from(open), links: pointLinks(fine, m) };
}
// For each cloth point on a seam, the points next to it along that seam (null off the seams).
export function seamLinks(g) {
  const out = Array.from({ length: g.n }, () => null), count = new Map(), key = (a, b) => (a < b ? a * 65536 + b : b * 65536 + a);
  for (let t = 0; t < g.tris.length; t += 3) for (let k = 0; k < 3; k++) { const q = key(g.tris[t + k], g.tris[t + (k + 1) % 3]); count.set(q, (count.get(q) || 0) + 1); }
  for (const vs of Object.values(g.edgeVerts)) for (let k = 1; k < vs.length; k++) {
    const a = g.weld[vs[k - 1]], b = g.weld[vs[k]]; if (a === b || count.get(key(a, b)) !== 2) continue; // open edges are hems
    for (const [p, q] of [[a, b], [b, a]]) { if (!out[p]) out[p] = []; if (!out[p].includes(q)) out[p].push(q); }
  }
  return out;
}
// Even out the wobble of each seam along the cloth (never in or out of it), a few passes.
export function straightenSeams(seams, X, N, out, passes = 4) {
  out.set(X); const L = seams, step = new Float32Array(L.length * 3);
  for (let p = 0; p < passes; p++) {
    L.forEach(([v, a, b], k) => { const o = v * 3, i = a * 3, j = b * 3; let x = (out[i] + out[j]) / 2 - out[o], y = (out[i + 1] + out[j + 1]) / 2 - out[o + 1], z = (out[i + 2] + out[j + 2]) / 2 - out[o + 2]; const d = x * N[o] + y * N[o + 1] + z * N[o + 2]; step[k * 3] = x - d * N[o]; step[k * 3 + 1] = y - d * N[o + 1]; step[k * 3 + 2] = z - d * N[o + 2]; });
    L.forEach(([v], k) => { for (let d = 0; d < 3; d++) out[v * 3 + d] += step[k * 3 + d] * 0.6; });
  }
  return out;
}
export function refine(d, X, out) { const { sOff, sI, sW, m } = d; for (let v = 0; v < m; v++) { let x = 0, y = 0, z = 0; for (let k = sOff[v]; k < sOff[v + 1]; k++) { const i = sI[k] * 3, w = sW[k]; x += X[i] * w; y += X[i + 1] * w; z += X[i + 2] * w; } out[v * 3] = x; out[v * 3 + 1] = y; out[v * 3 + 2] = z; } return out; }

// How deep each point lies in a fold: 1 on a crest or flat cloth, less in a valley.
export function foldShade(g, X, N, out, { near = 3, far = 9 } = {}) {
  const n = g.n, A = X.slice(); out.fill(0);
  let done = 0; for (const [to, gain, w] of [[near, 260, 0.55], [far, 90, 0.45]]) { smoothField(A, 3, g.links, to - done, 0.2); done = to; for (let i = 0; i < n; i++) { const o = i * 3, h = (A[o] - X[o]) * N[o] + (A[o + 1] - X[o + 1]) * N[o + 1] + (A[o + 2] - X[o + 2]) * N[o + 2]; out[i] += w * Math.min(1, Math.max(-0.35, h * gain)); } }
  for (let i = 0; i < n; i++) out[i] = 1 - 0.55 * out[i];
  return out;
}
export { createCloth, normals };

/* ---------- tight clothes: they lie on the skin and stretch with it ---------- */
// Which spot of the skin each cloth point lies on, and how far off it (body: the standing collider).
export function cling(X, near, body) {
  const n = near.length, at = new Int32Array(n * 3), w = new Float32Array(n * 3), h = new Float32Array(n), { P, N, index, links: { off, list, tOff, tris } } = body;
  const dist = (v, x, y, z) => (P[v * 3] - x) ** 2 + (P[v * 3 + 1] - y) ** 2 + (P[v * 3 + 2] - z) ** 2;
  for (let i = 0; i < n; i++) {
    const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2]; let v = near[i], bd = dist(v, x, y, z);
    for (;;) { let u = v; for (let k = off[v]; k < off[v + 1]; k++) { const d = dist(list[k], x, y, z); if (d < bd) { bd = d; u = list[k]; } } if (u === v) break; v = u; }
    let best = Infinity;
    for (let k = tOff[v]; k < tOff[v + 1]; k++) {
      const a = index[tris[k]], b = index[tris[k] + 1], c = index[tris[k] + 2], A = a * 3, B = b * 3, C = c * 3, e = [0, 1, 2].map((j) => P[B + j] - P[A + j]), f = [0, 1, 2].map((j) => P[C + j] - P[A + j]), q = [x - P[A], y - P[A + 1], z - P[A + 2]], dot = (p, r) => p[0] * r[0] + p[1] * r[1] + p[2] * r[2];
      const d00 = dot(e, e), d01 = dot(e, f), d11 = dot(f, f), d20 = dot(q, e), d21 = dot(q, f), den = d00 * d11 - d01 * d01 || 1e-12; let s = Math.max(0, (d11 * d20 - d01 * d21) / den), r = Math.max(0, (d00 * d21 - d01 * d20) / den); const m = s + r; if (m > 1) { s /= m; r /= m; }
      const u = 1 - s - r, o = [0, 1, 2].map((j) => X[i * 3 + j] - (P[A + j] * u + P[B + j] * s + P[C + j] * r)), d = dot(o, o); if (d >= best) continue; best = d;
      at.set([a, b, c], i * 3); w.set([u, s, r], i * 3); const nn = [0, 1, 2].map((j) => N[A + j] * u + N[B + j] * s + N[C + j] * r); h[i] = dot(o, nn) / (Math.hypot(...nn) || 1);
    }
  }
  return { at, w, h };
}
// The same spots on the body as it is now.
export function clung({ at, w, h }, { P, N }, out) {
  for (let i = 0; i < h.length; i++) {
    const o = i * 3, a = at[o] * 3, b = at[o + 1] * 3, c = at[o + 2] * 3, u = w[o], s = w[o + 1], r = w[o + 2]; let x = N[a] * u + N[b] * s + N[c] * r, y = N[a + 1] * u + N[b + 1] * s + N[c + 1] * r, z = N[a + 2] * u + N[b + 2] * s + N[c + 2] * r; const l = h[i] / (Math.hypot(x, y, z) || 1);
    out[o] = P[a] * u + P[b] * s + P[c] * r + x * l; out[o + 1] = P[a + 1] * u + P[b + 1] * s + P[c + 1] * r + y * l; out[o + 2] = P[a + 2] * u + P[b + 2] * s + P[c + 2] * r + z * l;
  }
  return out;
}
