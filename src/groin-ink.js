// The male genitals came off the body on 2026-12-24 (fit.js). A project from before then, saved with them
// shown, may hold ink, a pinned comment or a suggested spot placed on them. That goes to the nearest skin of
// the body when the project opens, so it never floats in front of it: size, turn, artwork and words stay as
// they were. Everything on the body's own skin, the groin included, is left exactly where it is.
// Pure maths: P and N are the body's positions and normals, I its triangles, counts the vertex counts.

const NEAR = 0.02; // near the genital surface: its triangles are up to about 3 cm across (body units, about metres)
const OFF_SKIN = 0.003; // and at least this far off the body's own skin

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const at = (A, v) => [A[v * 3], A[v * 3 + 1], A[v * 3 + 2]];
const vec = (v) => Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === 'number' && Number.isFinite(x));

// The nearest point of a triangle to p, as weights of its corners (Ericson, Real-Time Collision Detection).
function closest(p, a, b, c) {
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap);
  if (d1 <= 0 && d2 <= 0) return [1, 0, 0];
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return [0, 1, 0];
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [1 - v, v, 0]; }
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return [0, 0, 1];
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [1 - w, 0, w]; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); return [0, 1 - w, w]; }
  const k = 1 / (va + vb + vc); return [1 - vb * k - vc * k, vb * k, vc * k];
}
// The nearest spot on the body's own skin: { tri, w, pos, normal, dist }.
export function nearestSkin(p, P, N, I, bodyCount) {
  let best = null, bd = Infinity;
  for (let t = 0; t * 3 < I.length; t++) {
    const v = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]]; if (v[0] >= bodyCount || v[1] >= bodyCount || v[2] >= bodyCount) continue;
    const c = v.map((x) => at(P, x)), w = closest(p, c[0], c[1], c[2]), q = [0, 1, 2].map((k) => w[0] * c[0][k] + w[1] * c[1][k] + w[2] * c[2][k]);
    const d = sub(p, q), dd = dot(d, d); if (dd < bd) { bd = dd; best = { tri: t, w, pos: q, v }; }
  }
  if (!best) return null;
  const n = [0, 1, 2].map((k) => best.v.reduce((s, x, j) => s + N[x * 3 + k] * best.w[j], 0)), l = Math.hypot(...n) || 1;
  return { tri: best.tri, w: best.w, pos: best.pos, normal: n.map((x) => x / l), dist: Math.sqrt(bd) };
}

// Changes the state it is given; returns how many tattoos and comments were brought back onto the skin.
export function rehomeGroinInk(state, P, N, I, counts) {
  const out = { tattoos: 0, pins: 0 };
  const from = counts.body + counts.eyes, to = from + counts.genital, tris = I.length / 3;
  const near = (p) => { for (let v = from; v < to; v++) { const d = sub(p, at(P, v)); if (dot(d, d) < NEAR * NEAR) return true; } return false; };
  const move = (o) => {
    if (!o || !vec(o.pos) || !vec(o.normal) || !near(o.pos)) return false;
    const h = nearestSkin(o.pos, P, N, I, counts.body); if (!h || h.dist <= OFF_SKIN) return false;
    o.pos = h.pos; o.normal = h.normal; return true;
  };
  // a pin is a triangle number: the genital triangles were numbered after all the others, whatever the figure is now
  let root = null;
  const notes = Array.isArray(state.notes) ? state.notes : [];
  for (const n of notes) {
    if (!n || typeof n !== 'object' || !n.pin || !(n.pin.tri >= tris)) continue;
    if (!root) { let top = from; for (let v = from; v < to; v++) if (P[v * 3 + 1] > P[top * 3 + 1]) top = v; root = nearestSkin(at(P, top), P, N, I, counts.body); }
    if (root) { n.pin = { tri: root.tri, w: root.w.slice() }; out.pins++; }
  }
  if (state.figure !== 'male' || state.genitals === false) return out;
  for (const t of Array.isArray(state.tattoos) ? state.tattoos : []) if (move(t)) out.tattoos++;
  for (const n of notes) if (n && typeof n === 'object') move(n.suggest);
  return out;
}
