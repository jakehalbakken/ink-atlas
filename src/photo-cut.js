// A real tattoo lifted off a photo and laid flat (Match photos of me, 2026-12-29). Pure maths, no DOM.
//
// The person circles a tattoo on their photo. inkInLoop takes the skin away: the skin's own colour and
// light under the ink is filled in from the bare skin round it, and each pixel is divided by it, so what
// is left is how much the ink darkens the skin (white where there is none), the way the app draws ink.
// layFlat then reads that through the body: every spot of a decal's picture is a spot of skin, and the
// posed body and the camera (photo-solve.js) say where that spot is in the photo. So a piece on the side
// of an arm comes out at its true shape instead of squashed. lineUp finds how one photo's piece has to
// slide and turn to sit on another photo's, and blend joins them.
import { project } from './photo-solve.js';

const LUM = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

// 1 inside a closed loop of [x, y] points (pixels), 0 outside, over a box { x, y, w, h }.
export function loopMask(points, box) {
  const { x: bx, y: by, w, h } = box, out = new Uint8Array(w * h), n = points.length;
  for (let y = 0; y < h; y++) {
    const Y = by + y + 0.5, xs = [];
    for (let i = 0, j = n - 1; i < n; j = i++) { const [x1, y1] = points[i], [x2, y2] = points[j]; if ((y1 > Y) !== (y2 > Y)) xs.push(x1 + (Y - y1) / (y2 - y1) * (x2 - x1)); }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - bx - 0.5)), e = Math.min(w - 1, Math.floor(xs[k + 1] - bx - 0.5)); x <= e; x++) out[y * w + x] = 1;
  }
  return out;
}

// Of the pixels circled (a Set of places in the grid of ids), the ones on a single part of the body: where
// the skin behind another part shows through, its distance jumps, and the biggest unbroken stretch is
// meant. Pixels of the person the fitted body just misses go with the stretch they touch.
export function onePart(ids, mask, set, jump = 0.02) {
  const { w, id, z } = ids, seen = new Set(); let best = [];
  for (const s of set) {
    if (seen.has(s) || id[s] < 0) continue; const list = [s]; seen.add(s);
    for (let q = 0; q < list.length; q++) { const i = list[q], x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (set.has(j) && !seen.has(j) && id[j] >= 0 && Math.abs(z[j] - z[i]) < jump) { seen.add(j); list.push(j); } }
    if (list.length > best.length) best = list;
  }
  const out = new Set(best); let edge = best;
  for (let r = 0; r < 4; r++) { const next = []; for (const i of edge) { const x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (set.has(j) && !out.has(j) && id[j] < 0 && mask[j] >= 0.4) { out.add(j); next.push(j); } } edge = next; }
  for (const i of best) if (mask[i] < 0.4) out.delete(i);
  return out;
}

// Fill a picture (channels c, Float32) from the pixels where known is 1: averages up a pyramid, then
// smooth back down, so far from any known pixel the value drifts gently between them.
export function fillIn(v, known, w, h, c = 3) {
  if (w <= 2 && h <= 2) { const s = new Float32Array(c); let n = 0; for (let i = 0; i < w * h; i++) if (known[i] > 0) { n += known[i]; for (let k = 0; k < c; k++) s[k] += v[i * c + k] * known[i]; } const o = new Float32Array(w * h * c); for (let i = 0; i < w * h; i++) for (let k = 0; k < c; k++) o[i * c + k] = n ? s[k] / n : 0; return o; }
  const W = Math.max(1, w + 1 >> 1), H = Math.max(1, h + 1 >> 1), v2 = new Float32Array(W * H * c), k2 = new Float32Array(W * H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = known[i]; if (!(a > 0)) continue; const j = (y >> 1) * W + (x >> 1); k2[j] += a; for (let k = 0; k < c; k++) v2[j * c + k] += v[i * c + k] * a; }
  for (let j = 0; j < W * H; j++) if (k2[j] > 0) { for (let k = 0; k < c; k++) v2[j * c + k] /= k2[j]; k2[j] = Math.min(1, k2[j]); }
  const low = fillIn(v2, k2, W, H, c), out = new Float32Array(w * h * c);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, a = Math.min(1, known[i]), fx = Math.max(0, Math.min(W - 1, (x - 0.5) / 2)), fy = Math.max(0, Math.min(H - 1, (y - 0.5) / 2)), x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1), u = fx - x0, t = fy - y0;
    for (let k = 0; k < c; k++) { const l = (low[(y0 * W + x0) * c + k] * (1 - u) + low[(y0 * W + x1) * c + k] * u) * (1 - t) + (low[(y1 * W + x0) * c + k] * (1 - u) + low[(y1 * W + x1) * c + k] * u) * t; out[i * c + k] = a > 0 ? v[i * c + k] * a + l * (1 - a) : l; }
  }
  return out;
}

// px: RGBA of a box of the photo (w x h). inside: 1 where the loop is and the person's skin is.
// Returns { dark (RGB bytes, how much of the skin's light is left: 255 no ink), share (of the loop that is ink) }.
export function inkInLoop(px, inside, w, h) {
  const n = w * h, v = new Float32Array(n * 3), lum = new Float32Array(n); let area = 0;
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) v[i * 3 + k] = px[i * 4 + k]; lum[i] = LUM(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]); area += inside[i]; }
  // the band just inside the loop is skin the person drew round; start from its lighter part
  const rim = Math.max(2, Math.round(Math.sqrt(area) * 0.05)), near = new Uint8Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!inside[i]) continue; for (const [a, b] of [[rim, 0], [-rim, 0], [0, rim], [0, -rim]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h || !inside[Y * w + X]) { near[i] = 1; break; } } }
  const known = new Float32Array(n), rims = []; for (let i = 0; i < n; i++) if (near[i]) rims.push(lum[i]); rims.sort((a, b) => a - b);
  const typical = rims.length ? rims[Math.floor(rims.length * 0.6)] : 160;
  for (let i = 0; i < n; i++) known[i] = near[i] && lum[i] > typical * 0.62 ? 1 : 0;
  let skin = fillIn(v, known, w, h);
  for (let round = 0; round < 3; round++) {
    // any spot in the loop that looks like the skin guessed there is skin too, and its light counts
    for (let i = 0; i < n; i++) { if (!inside[i]) { known[i] = 0; continue; } const s = LUM(skin[i * 3], skin[i * 3 + 1], skin[i * 3 + 2]) || 1, r = lum[i] / s, dr = Math.abs(v[i * 3] / (skin[i * 3] || 1) - v[i * 3 + 2] / (skin[i * 3 + 2] || 1)); known[i] = r > 0.88 && r < 1.25 && dr < 0.16 ? 1 : 0; }
    skin = fillIn(v, known, w, h);
  }
  const dark = new Uint8ClampedArray(n * 3).fill(255); let ink = 0;
  for (let i = 0; i < n; i++) {
    if (!inside[i]) continue;
    const c = [0, 1, 2].map((k) => Math.min(1, v[i * 3 + k] / Math.max(1, skin[i * 3 + k]))), m = Math.min(c[0], c[1], c[2]);
    // nearly skin is skin: no grey haze, no stubble or pores
    const t = m > 0.9 ? 1 : m > 0.74 ? (m - 0.74) / 0.16 : 0; if (t < 1) ink++;
    for (let k = 0; k < 3; k++) dark[i * 3 + k] = Math.round(255 * (c[k] + (1 - c[k]) * t));
  }
  return { dark, share: area ? ink / area : 0 };
}

// The photo's ink read into a decal's picture. decal: { uv (6 a triangle), supports (3 body vertices a
// triangle) } laid on the standing body; posed: the body's points the way it stands in the photo; cam: the
// photo's camera at the size of ids; ids: what each pixel shows (drawIds), to leave out hidden skin; src:
// { dark, inside, box } from inkInLoop, in photo pixels, with k = photo pixels per pixel of cam.
// Returns { dark (RGB, W x H), seen (0..1, how squarely the camera saw it; 0 not seen or outside the loop) }.
export function layFlat({ uv, supports }, posed, cam, ids, src, k, W, H) {
  const dark = new Uint8ClampedArray(W * H * 3).fill(255), seen = new Float32Array(W * H), { box, inside } = src, D = src.dark;
  const T = supports.length / 3;
  for (let t = 0; t < T; t++) {
    const U = [0, 1, 2].map((i) => [uv[t * 6 + i * 2] * W - 0.5, uv[t * 6 + i * 2 + 1] * H - 0.5]);
    const x0 = Math.max(0, Math.ceil(Math.min(U[0][0], U[1][0], U[2][0]))), x1 = Math.min(W - 1, Math.floor(Math.max(U[0][0], U[1][0], U[2][0]))), y0 = Math.max(0, Math.ceil(Math.min(U[0][1], U[1][1], U[2][1]))), y1 = Math.min(H - 1, Math.floor(Math.max(U[0][1], U[1][1], U[2][1])));
    if (x1 < x0 || y1 < y0) continue;
    const P = [0, 1, 2].map((i) => { const o = supports[t * 3 + i] * 3; return [posed[o], posed[o + 1], posed[o + 2]]; });
    const e1 = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], e2 = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], to = [cam.eye[0] - P[0][0], cam.eye[1] - P[0][1], cam.eye[2] - P[0][2]];
    const face = (n[0] * to[0] + n[1] * to[1] + n[2] * to[2]) / ((Math.hypot(...n) * Math.hypot(...to)) || 1); if (face < 0.18) continue;
    const det = (U[1][0] - U[0][0]) * (U[2][1] - U[0][1]) - (U[2][0] - U[0][0]) * (U[1][1] - U[0][1]); if (Math.abs(det) < 1e-9) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const b = ((x - U[0][0]) * (U[2][1] - U[0][1]) - (U[2][0] - U[0][0]) * (y - U[0][1])) / det, c = ((U[1][0] - U[0][0]) * (y - U[0][1]) - (x - U[0][0]) * (U[1][1] - U[0][1])) / det;
      if (b < -1e-3 || c < -1e-3 || b + c > 1.001) continue;
      const i = y * W + x; if (seen[i] >= face) continue;
      const [qx, qy, qz] = project(cam, [P[0][0] + e1[0] * b + e2[0] * c, P[0][1] + e1[1] * b + e2[1] * c, P[0][2] + e1[2] * b + e2[2] * c]);
      const ix = Math.round(qx), iy = Math.round(qy); if (ix < 0 || iy < 0 || ix >= cam.w || iy >= cam.h) continue;
      if (qz > ids.z[iy * cam.w + ix] + 0.015 && ids.id[iy * cam.w + ix] >= 0) continue; // something is in front of it
      const fx = (qx + 0.5) * k - 0.5 - box.x, fy = (qy + 0.5) * k - 0.5 - box.y, X = Math.floor(fx), Y = Math.floor(fy); if (X < 0 || Y < 0 || X >= box.w - 1 || Y >= box.h - 1) continue;
      const j = Y * box.w + X; if (!inside[j]) continue;
      const u = fx - X, v = fy - Y; seen[i] = face;
      for (let q = 0; q < 3; q++) dark[i * 3 + q] = (D[j * 3 + q] * (1 - u) + D[(j + 1) * 3 + q] * u) * (1 - v) + (D[(j + box.w) * 3 + q] * (1 - u) + D[(j + box.w + 1) * 3 + q] * u) * v;
    }
  }
  return { dark, seen, W, H };
}

// ---- joining photos ----
const inkOf = (f) => { const o = new Float32Array(f.W * f.H); for (let i = 0; i < o.length; i++) o[i] = f.seen[i] > 0 ? 1 - LUM(f.dark[i * 3], f.dark[i * 3 + 1], f.dark[i * 3 + 2]) / 255 : 0; return o; };
function soften(a, W, H, r) {
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let d = -r; d <= r; d++) { const X = x + d; if (X >= 0 && X < W) { s += a[y * W + X]; n++; } } t[y * W + x] = s / n; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let d = -r; d <= r; d++) { const Y = y + d; if (Y >= 0 && Y < H) { s += t[Y * W + x]; n++; } } o[y * W + x] = s / n; }
  return o;
}
// A flat piece moved by dx, dy pixels and turned by ang (radians) about the picture's middle.
export function shifted(f, { dx = 0, dy = 0, ang = 0 }) {
  const { W, H } = f, out = { dark: new Uint8ClampedArray(W * H * 3).fill(255), seen: new Float32Array(W * H), W, H }, c = Math.cos(ang), s = Math.sin(ang), mx = (W - 1) / 2, my = (H - 1) / 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x - mx - dx, Y = y - my - dy, fx = X * c + Y * s + mx, fy = -X * s + Y * c + my, x0 = Math.floor(fx), y0 = Math.floor(fy); if (x0 < 0 || y0 < 0 || x0 >= W - 1 || y0 >= H - 1) continue;
    const j = y0 * W + x0, u = fx - x0, v = fy - y0, w = [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v], J = [j, j + 1, j + W, j + W + 1]; let near = 0, sum = 0; const col = [0, 0, 0];
    for (let q = 0; q < 4; q++) { const k = f.seen[J[q]]; if (!(k > 0)) continue; sum += w[q]; near += w[q] * k; for (let p = 0; p < 3; p++) col[p] += w[q] * f.dark[J[q] * 3 + p]; }
    if (sum < 0.5) continue; const i = y * W + x; out.seen[i] = near / sum; for (let p = 0; p < 3; p++) out.dark[i * 3 + p] = col[p] / sum;
  }
  return out;
}
// How to move piece b so its ink sits on piece a's: { dx, dy, ang, score (0 no likeness, 1 the same), overlap
// (share of b's ink that lands where a was seen) } or null when they never meet. range: how far, in pixels.
export function lineUp(a, b, range, turns = [0, -0.1, 0.1, -0.2, 0.2]) {
  const halve = (f) => { const W = f.W >> 1, H = f.H >> 1, o = { dark: new Uint8ClampedArray(W * H * 3).fill(255), seen: new Float32Array(W * H), W, H }; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let n = 0, s = 0; const c = [0, 0, 0]; for (const j of [(y * 2) * f.W + x * 2, (y * 2) * f.W + x * 2 + 1, (y * 2 + 1) * f.W + x * 2, (y * 2 + 1) * f.W + x * 2 + 1]) if (f.seen[j] > 0) { n++; s += f.seen[j]; for (let k = 0; k < 3; k++) c[k] += f.dark[j * 3 + k]; } if (n > 1) { const i = y * W + x; o.seen[i] = s / n; for (let k = 0; k < 3; k++) o.dark[i * 3 + k] = c[k] / n; } } return o; };
  const search = (A, B, ang, R, at, step) => {
    const T = ang ? shifted(B, { ang }) : B, ia = soften(inkOf(A), A.W, A.H, 1), ib = soften(inkOf(T), A.W, A.H, 1), { W, H } = A, pts = []; let inkB = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (T.seen[i] > 0) { pts.push(x, y); inkB += ib[i]; } }
    if (pts.length < 200 || !(inkB > 0)) return null;
    let best = null;
    for (let dy = at[1] - R; dy <= at[1] + R; dy += step) for (let dx = at[0] - R; dx <= at[0] + R; dx += step) {
      let n = 0, sa = 0, sb = 0, aa = 0, bb = 0, ab = 0;
      for (let q = 0; q < pts.length; q += 2) { const X = pts[q] + dx, Y = pts[q + 1] + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!(A.seen[j] > 0)) continue; const u = ia[j], v = ib[pts[q + 1] * W + pts[q]]; n++; sa += u; sb += v; aa += u * u; bb += v * v; ab += u * v; }
      if (sb < inkB * 0.12 || n < 60) continue;
      const va = aa - sa * sa / n, vb = bb - sb * sb / n; if (va <= 1e-6 || vb <= 1e-6) continue;
      const r = (ab - sa * sb / n) / Math.sqrt(va * vb), over = sb / inkB, val = r * (0.75 + 0.25 * Math.min(1, over * 2)); // a little for meeting over more of the ink
      if (!best || val > best.val) best = { val, score: r, overlap: over, dx, dy, ang };
    }
    return best;
  };
  const A = halve(a), B = halve(b); let best = null;
  for (const ang of turns) { const r = search(A, B, ang, Math.ceil(range / 2), [0, 0], 2); if (r && (!best || r.val > best.val)) best = r; }
  if (!best) return null;
  let fine = null;
  for (const da of [0, -0.05, 0.05]) { const r = search(A, B, best.ang + da, 2, [best.dx, best.dy], 1); if (r && (!fine || r.val > fine.val)) fine = r; }
  const last = search(a, b, fine.ang, 2, [fine.dx * 2, fine.dy * 2], 1) || { ...fine, dx: fine.dx * 2, dy: fine.dy * 2 };
  return { dx: last.dx, dy: last.dy, ang: last.ang, score: last.score, overlap: last.overlap };
}
// Several flat pieces in one frame made into one: the photo that saw a spot most squarely counts most.
export function blend(list) {
  const { W, H } = list[0], dark = new Uint8ClampedArray(W * H * 3).fill(255), seen = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) { let s = 0, m = 0; const c = [0, 0, 0]; for (const f of list) { const k = f.seen[i]; if (!(k > 0)) continue; const w = k ** 8; s += w; m = Math.max(m, k); for (let q = 0; q < 3; q++) c[q] += w * f.dark[i * 3 + q]; } if (!s) continue; seen[i] = m; for (let q = 0; q < 3; q++) dark[i * 3 + q] = c[q] / s; }
  return { dark, seen, W, H };
}
// Faint little marks away from the tattoo (a pore, a shadow at the loop's edge) taken out, so they do not
// stretch its box. Small dark dots are part of the drawing and stay.
export function despeckle(f, min = 26) {
  const { W, H, dark } = f, n = W * H, ink = new Uint8Array(n), label = new Int32Array(n).fill(-1), list = []; let total = 0;
  for (let i = 0; i < n; i++) { const v = 255 - Math.min(dark[i * 3], dark[i * 3 + 1], dark[i * 3 + 2]); if (v >= min) ink[i] = v; }
  const stack = new Int32Array(n);
  for (let s = 0; s < n; s++) {
    if (!ink[s] || label[s] >= 0) continue; const L = list.length; let top = 0, sum = 0, max = 0; stack[top++] = s; label[s] = L;
    while (top) { const i = stack[--top], x = i % W, y = (i / W) | 0; sum += ink[i]; if (ink[i] > max) max = ink[i]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (ink[j] && label[j] < 0) { label[j] = L; stack[top++] = j; } } }
    list.push({ sum, max }); total += sum;
  }
  const top = Math.max(0, ...list.map((c) => c.max));
  for (let i = 0; i < n; i++) { const c = label[i] >= 0 && list[label[i]]; if (c && c.sum < total * 0.01 && c.max < top * 0.6) dark[i * 3] = dark[i * 3 + 1] = dark[i * 3 + 2] = 255; }
  return f;
}
// The box of ink in a flat piece, or null: { x, y, w, h }.
export function inkBox(f, min = 26) {
  let x0 = f.W, y0 = f.H, x1 = -1, y1 = -1;
  for (let y = 0; y < f.H; y++) for (let x = 0; x < f.W; x++) { const o = (y * f.W + x) * 3; if (255 - Math.min(f.dark[o], f.dark[o + 1], f.dark[o + 2]) < min) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
