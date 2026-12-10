// Collarbones (Body > Fine-tune > Torso), 2026-12-10, Jake: "I have like very prominent collarbones,
// and I'm trying to like plan a collarbone tattoo. And the 3D model body right now is just like really
// not very good or accurate for planning these."
//
// Pure maths, no scene. The MakeHuman body has no target for the collarbones, so the slider shapes the
// skin itself, the way the forearm, wrist and ankle sizes do: the ridge of each collarbone from the top
// of the breastbone to the top of the shoulder, the hollow above it at the base of the neck, the small
// dip under its outer end, and the notch between the two inner ends. Each vertex moves along its own
// normal, so no vertex is added or renumbered and tattoos stay on their triangles. 0 is the plain body
// and changes nothing; 1 is a lean body with clearly showing collarbones; below 0 softens them.
//
// The line of the bone on the skin is found from the skeleton (clavicle joints and the top of the arm
// bone) by looking out from the bone, forwards at the inner end and upwards at the outer end, to the
// skin, so it follows every body shape.

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const g = (x, s) => Math.exp(-0.5 * (x / s) * (x / s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Sizes at the slider's full value, in body units (the body is 1.75 tall, so about metres).
export const COLLAR = Object.freeze({
  ridge: 0.010, ridgeW: 0.011, // the bone standing up under the skin, and its half width
  hollow: 0.022, hollowW: 0.013, hollowOff: 0.027, hollowAt: 0.45, hollowSpan: 0.2, // the hollow above it, over its middle
  dip: 0.005, dipAt: 0.78, // the small dip under its outer end
  notch: 0.008, // between the inner ends, at the top of the breastbone
  reach: 0.06, // nothing further than this from the bone moves
});
/** How far the shapes go for a slider value: as set up to about the middle, then faster, so the top
 * of the slider (1.6 times the base sizes) gives the very prominent bones of a lean body seen close up
 * (2026-12-10: at 1.0 it was about 1.5% of the chest in the full-body view). Below 0 only half as far. */
export const collarStrength = (v) => { v = clamp(+v || 0, -1, 1); return v > 0 ? v * (1 + 0.6 * v * v) : 0.5 * v; };
// The bones whose skin may move: chest, neck and shoulder, never the head, jaw or arm below the shoulder.
export const COLLAR_BONES = Object.freeze(['spine01', 'spine02', 'spine03', 'neck01', 'neck02', 'clavicle.L', 'clavicle.R', 'shoulder01.L', 'shoulder01.R', 'breast.L', 'breast.R', 'upperarm01.L', 'upperarm01.R', 'pectoral.L', 'pectoral.R']);

// The skin round the collarbones: a loose box from the base of the neck to the top of the chest.
function region(P, nv, joints) {
  const out = [];
  const { ch, ua } = joints('L'), top = ch[1] + 0.12, bot = ch[1] - 0.09, back = ch[2] - 0.07, wide = Math.abs(ua[0]) + 0.05;
  for (let v = 0; v < nv; v++) { const y = P[v * 3 + 1]; if (y > bot && y < top && P[v * 3 + 2] > back && Math.abs(P[v * 3]) < wide) out.push(v); }
  return out;
}
const adjCache = new WeakMap();
function neighbours(index, nv) {
  let c = adjCache.get(index); if (c && c.nv === nv) return c.nb;
  const nb = Array.from({ length: nv }, () => new Set());
  for (let q = 0; q < index.length; q += 3) {
    const a = index[q], b = index[q + 1], d = index[q + 2]; if (a >= nv || b >= nv || d >= nv) continue;
    nb[a].add(b).add(d); nb[b].add(a).add(d); nb[d].add(a).add(b);
  }
  c = { nv, nb: nb.map((s) => Int32Array.from(s)) }; adjCache.set(index, c); return c.nb;
}
// Vertex normals of the body, pointing out.
export function bodyNormals(P, index, nv) {
  const N = new Float32Array(nv * 3);
  for (let q = 0; q < index.length; q += 3) {
    const a = index[q], b = index[q + 1], c = index[q + 2]; if (a >= nv || b >= nv || c >= nv) continue;
    const pa = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], n = cross(sub([P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], pa), sub([P[c * 3], P[c * 3 + 1], P[c * 3 + 2]], pa));
    for (const v of [a, b, c]) { N[v * 3] += n[0]; N[v * 3 + 1] += n[1]; N[v * 3 + 2] += n[2]; }
  }
  // which way the triangles wind: normals point away from the body's middle
  let cx = 0, cy = 0, cz = 0; for (let v = 0; v < nv; v++) { cx += P[v * 3]; cy += P[v * 3 + 1]; cz += P[v * 3 + 2]; } cx /= nv; cy /= nv; cz /= nv;
  let out = 0; for (let v = 0; v < nv; v += 7) out += N[v * 3] * (P[v * 3] - cx) + N[v * 3 + 1] * (P[v * 3 + 1] - cy) + N[v * 3 + 2] * (P[v * 3 + 2] - cz);
  const sgn = out < 0 ? -1 : 1;
  for (let v = 0; v < nv; v++) { const o = v * 3, l = (Math.hypot(N[o], N[o + 1], N[o + 2]) || 1) * sgn; N[o] /= l; N[o + 1] /= l; N[o + 2] /= l; }
  return N;
}

/** The line of one collarbone on the skin, inner end first, as [x, y, z] points about 6 mm apart.
 * side: 1 = the body's left (+x), -1 = its right. jointsOf(sideLetter) gives { ch, ct, ua }: the
 * clavicle's head and tail and the head of the upper arm bone. */
export function collarboneLine(P, N, verts, jointsOf, side) {
  const { ch, ct, ua } = jointsOf(side > 0 ? 'L' : 'R');
  const acr = [ua[0] - side * 0.012, ua[1] + 0.035, ua[2]]; // inside the top of the shoulder
  const bone = (t) => (t < 0.5 ? add(ch, sub(ct, ch), t * 2) : add(ct, sub(acr, ct), (t - 0.5) * 2));
  const raw = [], n = 28;
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = bone(t), d = unit([side * 0.08 * t, 0.25 + 0.85 * t * t, 1 - 0.55 * t * t]);
    let bp = -1;
    for (const v of verts) {
      const r = [P[v * 3] - q[0], P[v * 3 + 1] - q[1], P[v * 3 + 2] - q[2]], a = dot(r, d); if (a <= 0 || a > 0.12) continue;
      if (len(sub(r, [d[0] * a, d[1] * a, d[2] * a])) > 0.007) continue;
      if (N[v * 3] * d[0] + N[v * 3 + 1] * d[1] + N[v * 3 + 2] * d[2] < 0.2) continue;
      if (a > bp) bp = a;
    }
    if (bp > 0) raw.push(add(q, d, bp));
  }
  return raw.map((p, i) => { let s = [0, 0, 0], w = 0; for (let j = -2; j <= 2; j++) { const k = i + j; if (k < 0 || k >= raw.length) continue; const ww = 3 - Math.abs(j); s = add(s, raw[k], ww); w += ww; } return s.map((x) => x / w); });
}

/** Shape the collarbones in place. positions: the body (at least nv vertices); joints: the rest
 * skeleton's joints for the same shape; value -1..1; ctx: { index, nv, mask (0..1 per vertex: skin
 * the chest, neck and shoulder bones move), jointsOf }. Returns positions. */
export function applyCollarbones(positions, value, ctx) {
  const v = clamp(+value || 0, -1, 1); if (!v) return positions;
  const { index, nv, mask, jointsOf } = ctx, P = positions, A = COLLAR;
  const verts = region(P, nv, jointsOf), N = bodyNormals(P, index, nv);
  const disp = new Float32Array(nv), lines = [];
  for (const side of [1, -1]) {
    const C = collarboneLine(P, N, verts, jointsOf, side); if (C.length < 6) continue; lines.push(C);
    const L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + len(sub(C[i], C[i - 1])));
    const tot = L[L.length - 1] || 1;
    for (const vi of verts) {
      const m = mask[vi]; if (m < 0.02) continue;
      const p = [P[vi * 3], P[vi * 3 + 1], P[vi * 3 + 2]]; if (side * p[0] < -0.01) continue;
      let bd = Infinity, bs = 0, bc = null, bt = null;
      for (let i = 1; i < C.length; i++) {
        const a = C[i - 1], ab = sub(C[i], a), t = clamp(dot(sub(p, a), ab) / dot(ab, ab), 0, 1), q = add(a, ab, t), d = len(sub(p, q));
        if (d < bd) { bd = d; bs = (L[i - 1] + t * (L[i] - L[i - 1])) / tot; bc = q; bt = unit(ab); }
      }
      if (bd > A.reach) continue;
      const nrm = [N[vi * 3], N[vi * 3 + 1], N[vi * 3 + 2]];
      let B = unit(cross(nrm, bt)); if (dot(B, [0, 1, -0.4]) < 0) B = [-B[0], -B[1], -B[2]]; // across the bone, towards the neck
      const r = sub(p, bc), u = dot(r, B), along = dot(r, bt);
      const past = bs <= 0 ? Math.max(0, -along) : bs >= 1 ? Math.max(0, along) : 0;
      const env = 0.55 + 0.45 * Math.sin(Math.PI * bs); // the inner and outer ends stand up a little less
      let h = A.ridge * g(u, A.ridgeW) * env;
      h -= A.hollow * g(u - A.hollowOff, A.hollowW) * g(bs - A.hollowAt, A.hollowSpan);
      h -= A.dip * g(u + 0.022, 0.012) * g(bs - A.dipAt, 0.12);
      disp[vi] += h * g(past, 0.012) * m;
    }
  }
  // the notch at the top of the breastbone, between the inner ends
  if (lines.length === 2) {
    const c = [(lines[0][0][0] + lines[1][0][0]) / 2, (lines[0][0][1] + lines[1][0][1]) / 2 + 0.012];
    for (const vi of verts) { if (N[vi * 3 + 2] < 0.2) continue; const d = Math.hypot((P[vi * 3] - c[0]) / 1.4, P[vi * 3 + 1] - c[1]); disp[vi] -= A.notch * g(d, 0.011) * mask[vi]; }
  }
  // even the field out over the mesh, so its coarse vertices make a smooth surface
  const nb = neighbours(index, nv); let cur = disp;
  for (let it = 0; it < 3; it++) {
    const nx = new Float32Array(nv);
    for (const vi of verts) { const ns = nb[vi]; let s = 0; for (let k = 0; k < ns.length; k++) s += cur[ns[k]]; nx[vi] = ns.length ? 0.5 * cur[vi] + 0.5 * s / ns.length : cur[vi]; }
    cur = nx;
  }
  const k = collarStrength(v);
  for (const vi of verts) { const d = cur[vi] * k * mask[vi]; if (!d) continue; for (let a = 0; a < 3; a++) P[vi * 3 + a] += N[vi * 3 + a] * d; }
  return P;
}

/** The left collarbone's line on the skin as `count` evenly spaced points, inner end first, for the
 * skin shader's crisp bone edge (the mesh is too coarse to carry it). positions: the shaped body. */
export function collarboneSkin(positions, index, nv, jointsOf, count = 7) {
  const C = collarboneLine(positions, bodyNormals(positions, index, nv), region(positions, nv, jointsOf), jointsOf, 1);
  if (C.length < 6) return null;
  const L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + len(sub(C[i], C[i - 1])));
  const out = [];
  for (let k = 0; k < count; k++) {
    const s = (k / (count - 1)) * L[L.length - 1]; let i = 1; while (i < C.length - 1 && L[i] < s) i++;
    const t = clamp((s - L[i - 1]) / ((L[i] - L[i - 1]) || 1), 0, 1); out.push(add(C[i - 1], sub(C[i], C[i - 1]), t));
  }
  return out;
}
