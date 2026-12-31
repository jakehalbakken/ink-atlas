// Paper patterns to a sewn mesh: cuts each panel into even triangles and joins the seams.
// A panel is a list of named edges (each a polyline, in metres) going round it counterclockwise.
export const bez = (a, b, c, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
export const line = (a, b) => [a, b];
export const lenOf = (p) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
const flipX = (p) => p.map(([x, y]) => [-x, y]).reverse();
export { flipX };
export function resample(p, n) {
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const out = []; for (let k = 0, i = 1; k <= n; k++) { const s = L.at(-1) * k / n; while (i < p.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]); }
  out[0] = p[0].slice(); out[n] = p.at(-1).slice(); return out;
}
function inside(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };
function delaunay(pts) {
  // Bowyer-Watson with a walk; points are a few thousand at most
  const M = 1e3, P = [...pts, [-M, -M], [M, -M], [0, M]], n = pts.length;
  let tris = [mk(n, n + 1, n + 2)];
  function mk(a, b, c) { const [ax, ay] = P[a], [bx, by] = P[b], [cx, cy] = P[c], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), a2 = ax * ax + ay * ay, b2 = bx * bx + by * by, c2 = cx * cx + cy * cy, x = (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d, y = (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d; return { v: [a, b, c], x, y, r: (ax - x) ** 2 + (ay - y) ** 2 }; }
  const order = [...pts.keys()].sort((a, b) => P[a][0] - P[b][0]); const done = [];
  for (const i of order) {
    const [x, y] = P[i], poly = new Map(), keep = [];
    for (const t of tris) {
      const dx = x - t.x; if (dx > 0 && dx * dx > t.r) { done.push(t); continue; }
      if (dx * dx + (y - t.y) ** 2 < t.r * (1 - 1e-12)) { for (let k = 0; k < 3; k++) { const a = t.v[k], b = t.v[(k + 1) % 3], r = b + ',' + a; if (poly.has(r)) poly.delete(r); else poly.set(a + ',' + b, [a, b]); } } else keep.push(t);
    }
    for (const [a, b] of poly.values()) keep.push(mk(a, b, i)); tris = keep;
  }
  return [...done, ...tris].map((t) => t.v).filter((v) => v.every((k) => k < n));
}
// h: the wished edge length. Returns { n, uv, panel, weld, tris (sewn), rtris (by panel vertex), ... }
export function sew({ panels, seams, h }) {
  const counts = new Map(), id = (p, e) => p + '.' + e, seg = {};
  for (const p of panels) for (const e of p.edges) seg[id(p.name, e.name)] = Math.max(1, Math.round(lenOf(e.pts) / (p.h || h)));
  // sewn edges share a count; follow chains
  let changed = true; while (changed) { changed = false; for (const [a, b] of seams) { const m = Math.max(seg[a], seg[b]); if (seg[a] !== m || seg[b] !== m) { seg[a] = seg[b] = m; changed = true; } } }
  const uv = [], pan = [], rt = [], edgeVerts = {};
  panels.forEach((p, pi) => {
    const base = uv.length, B = [], starts = [];
    for (const e of p.edges) { const q = resample(e.pts, seg[id(p.name, e.name)]); starts.push(B.length); for (let k = 0; k < q.length - 1; k++) B.push(q[k]); }
    p.edges.forEach((e, k) => { const c = seg[id(p.name, e.name)]; edgeVerts[id(p.name, e.name)] = Array.from({ length: c + 1 }, (_, j) => base + (starts[k] + j) % B.length); });
    const hh = p.h || h, xs = B.map((q) => q[0]), ys = B.map((q) => q[1]), pts = B.slice(), nb = B.length; let row = 0;
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2; // symmetric lattice, so both sides of a garment match
    for (let y = Math.min(...ys) + hh * 0.5; y < Math.max(...ys); y += hh * 0.866, row++) for (let k = -400; k <= 400; k++) {
      const x = cx + (k + (row % 2 ? 0.5 : 0)) * hh; if (x < Math.min(...xs) || x > Math.max(...xs) || !inside(B, x, y)) continue;
      let ok = true; for (let i = 0; i < nb && ok; i++) if (segDist([x, y], B[i], B[(i + 1) % nb]) < hh * 0.62) ok = false;
      if (ok) pts.push([x + Math.sin(k * 12.9898 + row * 78.233) * hh * 1e-4, y + Math.cos(k * 39.42 + row * 11.1) * hh * 1e-4]);
    }
    let T; for (let pass = 0; pass < 6; pass++) {
      T = delaunay(pts).filter(([a, b, c]) => { const m = [(pts[a][0] + pts[b][0] + pts[c][0]) / 3, (pts[a][1] + pts[b][1] + pts[c][1]) / 3]; const ar = (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[c][0] - pts[a][0]) * (pts[b][1] - pts[a][1]); return Math.abs(ar) > hh * hh * 1e-3 && inside(B, m[0], m[1]); });
      if (pass === 5) break; const s = pts.map(() => [0, 0, 0]); for (const t of T) for (let k = 0; k < 3; k++) { const a = t[k]; for (const b of [t[(k + 1) % 3], t[(k + 2) % 3]]) { s[a][0] += pts[b][0]; s[a][1] += pts[b][1]; s[a][2]++; } }
      for (let i = nb; i < pts.length; i++) if (s[i][2]) { pts[i][0] += (s[i][0] / s[i][2] - pts[i][0]) * 0.6; pts[i][1] += (s[i][1] / s[i][2] - pts[i][1]) * 0.6; }
    }
    for (const q of pts) { uv.push(q); pan.push(pi); }
    for (let [a, b, c] of T) { const ar = (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[c][0] - pts[a][0]) * (pts[b][1] - pts[a][1]); if (ar < 0) [b, c] = [c, b]; if (p.flip) [b, c] = [c, b]; rt.push(base + a, base + b, base + c); }
  });
  // weld
  const up = uv.map((_, i) => i), find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  const seamVerts = [];
  for (const [a, b, dir] of seams) { const A = edgeVerts[a], Q = dir === 'same' ? edgeVerts[b] : [...edgeVerts[b]].reverse(); A.forEach((v, k) => { up[find(v)] = find(Q[k]); }); seamVerts.push(A.slice()); }
  const slot = new Map(), weld = uv.map((_, i) => { const r = find(i); if (!slot.has(r)) slot.set(r, slot.size); return slot.get(r); });
  const n = slot.size, tris = rt.map((v) => weld[v]);
  // flat length of an edge: from the panels its triangles were cut from
  const owner = new Map(); for (let t = 0; t < rt.length; t += 3) owner.set(t, [rt[t], rt[t + 1], rt[t + 2]]);
  const lengthOf = (a, b, ts) => { let s = 0; for (const t of ts) { const o = owner.get(t), i = o.find((v) => weld[v] === a), j = o.find((v) => weld[v] === b); s += Math.hypot(uv[i][0] - uv[j][0], uv[i][1] - uv[j][1]); } return s / ts.length; };
  const seamOf = {}; for (const [a] of seams) seamOf[a] = edgeVerts[a];
  return { n, uv, pan, weld, tris, rtris: rt, edgeVerts, seg, lengthOf, seamVerts };
}
