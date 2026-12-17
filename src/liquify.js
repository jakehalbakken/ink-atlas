// Liquify: push, twirl, pinch, expand and put back parts of a design with the Pencil or a finger, the
// way Procreate's and Photoshop's Liquify work. Pure maths, no DOM. Two forms share the same brushes:
//
// On the skin (Bend and warp > Liquify) a design is never changed. Its shape is kept as a field of
// small moves on an m x m grid over the artwork's own frame (x 0..1 from its left edge, y 0..1 from its
// top, before any mirroring): each grid point of the drawing is moved by its offset after the warp
// grid has put it in place, and the picture between the points follows a smooth surface through them.
// It is kept inside the warp as optional t.warp.l = { m, d: [dx, dy, dx, dy, ...] }, so every export,
// bake and pick that already follows a warp follows it too, and no save needs a migration.
//
// In Clean up the picture itself changes: each stroke moves pixels through a field of offsets that
// says, for every point of the result, where in the picture before the stroke to read it from.

export const LIQ_M = 33;
export const LIQ_TOOLS = ['push', 'twirlR', 'twirlL', 'pinch', 'expand', 'restore'];
export const LIQ_WORDS = { push: 'Push', twirlR: 'Twirl right', twirlL: 'Twirl left', pinch: 'Pinch', expand: 'Expand', restore: 'Put back' };
const LIM = 1.5; // how far one point of the drawing may be moved, in frames
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const finite = (x) => typeof x === 'number' && Number.isFinite(x);
// how much a brush acts at a squared share q of its reach: full in the middle, nothing at the edge
const fall = (q) => (q >= 1 ? 0 : (1 - q) * (1 - q));
// how much one step of each brush does at full strength
export const RATE = { twirl: 0.09, pinch: 0.05, restore: 0.12 };

// ---------- on the skin ----------
export function zeroLiquify(m = LIQ_M) { return { m, d: new Array(m * m * 2).fill(0) }; }
export function isFlatLiquify(l, eps = 1e-4) { return !l || !l.d || l.d.every((v) => Math.abs(v) <= eps); }
// A saved field made safe, or null when there is none worth keeping (absent, broken or flat).
export function cleanLiquify(l) {
  if (!l || typeof l !== 'object' || Array.isArray(l) || !Number.isInteger(l.m) || l.m < 5 || l.m > 65) return null;
  if (!Array.isArray(l.d) || l.d.length !== l.m * l.m * 2 || !l.d.every(finite)) return null;
  const out = { m: l.m, d: l.d.map((x) => { const v = Math.round(clamp(x, -LIM, LIM) * 1e4) / 1e4; return v === 0 ? 0 : v; }) };
  return isFlatLiquify(out) ? null : out;
}
export const liquifyKey = (l) => (l ? 'L' + l.m + ':' + l.d.map((x) => x.toFixed(4)).join(',') : '');

function crw(f, out) {
  const f2 = f * f, f3 = f2 * f;
  out[0] = -0.5 * f3 + f2 - 0.5 * f; out[1] = 1.5 * f3 - 2.5 * f2 + 1; out[2] = -1.5 * f3 + 2 * f2 + 0.5 * f; out[3] = 0.5 * f3 - 0.5 * f2;
  return out;
}
// The offset at the drawing's point (s, t), each 0..1: a smooth surface through the grid's offsets.
export function liquifyFn(l) {
  if (!l) return () => [0, 0];
  const m = l.m, d = l.d, ws = [0, 0, 0, 0], wt = [0, 0, 0, 0];
  return (s, t) => {
    const fs = clamp(s, 0, 1) * (m - 1), ft = clamp(t, 0, 1) * (m - 1);
    const j = Math.min(m - 2, Math.floor(fs)), i = Math.min(m - 2, Math.floor(ft));
    crw(fs - j, ws); crw(ft - i, wt);
    let x = 0, y = 0;
    for (let a = 0; a < 4; a++) {
      const ii = clamp(i - 1 + a, 0, m - 1);
      for (let b = 0; b < 4; b++) {
        const k = (ii * m + clamp(j - 1 + b, 0, m - 1)) * 2, q = wt[a] * ws[b];
        x += d[k] * q; y += d[k + 1] * q;
      }
    }
    return [x, y];
  };
}

// Where each grid point of the drawing sits before its offset: base(s, t) is the warp without the
// liquify. Worked out once a stroke, since the warp stays still while a brush moves.
export function gridBase(base, m = LIQ_M) {
  const P = new Float64Array(m * m * 2);
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const [x, y] = base(j / (m - 1), i / (m - 1)), k = (i * m + j) * 2; P[k] = x; P[k + 1] = y; }
  return P;
}

// One dab of a brush on the skin's field. l is the field (or null), P its grid's places from gridBase,
// kind one of LIQ_TOOLS, c = [x, y] the brush's middle in the frame, r its reach in heights of the
// frame (so it is round on the skin), k its strength 0..1, aspect the frame's width over its height,
// move = [dx, dy] how far the brush moved since the last dab (Push), sign 1 or -1 so Twirl right turns
// clockwise as you look at it. Returns the new field, or the same one when nothing moved.
export function skinDab(l, P, kind, c, r, k, { aspect = 1, move = [0, 0], sign = 1 } = {}) {
  const m = l ? l.m : LIQ_M, d = l ? l.d.slice() : new Array(m * m * 2).fill(0), asp = Math.max(0.05, aspect), r2 = r * r;
  if (!(r > 0) || !(k > 0)) return l;
  let changed = false;
  for (let n = 0; n < m * m; n++) {
    const px = P[n * 2] + d[n * 2], py = P[n * 2 + 1] + d[n * 2 + 1];
    const vx = (px - c[0]) * asp, vy = py - c[1], q = (vx * vx + vy * vy) / r2;
    if (q >= 1) continue;
    const w = Math.min(1, fall(q) * k);
    let ox = 0, oy = 0;
    if (kind === 'push') { ox = move[0] * w; oy = move[1] * w; }
    else if (kind === 'twirlR' || kind === 'twirlL') {
      const a = (kind === 'twirlR' ? 1 : -1) * sign * RATE.twirl * w * Math.PI, cs = Math.cos(a), sn = Math.sin(a);
      ox = (vx * cs - vy * sn - vx) / asp; oy = vx * sn + vy * cs - vy;
    } else if (kind === 'pinch' || kind === 'expand') {
      const g = (kind === 'pinch' ? -1 : 1) * RATE.pinch * w;
      ox = (vx / asp) * g; oy = vy * g;
    } else if (kind === 'restore') { const g = Math.min(1, RATE.restore * w * 2); ox = -d[n * 2] * g; oy = -d[n * 2 + 1] * g; }
    if (!ox && !oy) continue;
    d[n * 2] = clamp(d[n * 2] + ox, -LIM, LIM); d[n * 2 + 1] = clamp(d[n * 2 + 1] + oy, -LIM, LIM); changed = true;
  }
  return changed ? { m, d } : l;
}
// The field carried to a new picture frame: box = [x, y, w, h] is where the new picture sits in the old
// one's frame. full(s, t) is the old warp and field together, base2(s, t) the new warp alone; each new
// grid point takes the offset that puts it where the old shape had that point of the drawing.
export function reframeLiquify(l, box, full, base2) {
  if (!l || !box) return l;
  const [bx, by, bw, bh] = box; if (!(bw > 1e-6 && bh > 1e-6)) return l;
  const m = l.m, d = new Array(m * m * 2);
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
    const s = j / (m - 1), t = i / (m - 1), [ox, oy] = full(clamp(bx + bw * s, 0, 1), clamp(by + bh * t, 0, 1)), [nx, ny] = base2(s, t), k = (i * m + j) * 2;
    // past the old frame's edge the drawing had nothing, so the old offset at the edge carries on
    const ex = bx + bw * s - clamp(bx + bw * s, 0, 1), ey = by + bh * t - clamp(by + bh * t, 0, 1);
    d[k] = clamp((ox + ex - bx) / bw - nx, -LIM, LIM); d[k + 1] = clamp((oy + ey - by) / bh - ny, -LIM, LIM);
  }
  return cleanLiquify({ m, d });
}
// How far the most moved point of the drawing went, as a share of the frame.
export function liquifyAmount(l) {
  if (!l) return 0;
  let worst = 0;
  for (let n = 0; n < l.d.length; n += 2) worst = Math.max(worst, Math.hypot(l.d[n], l.d[n + 1]));
  return worst;
}

// ---------- in Clean up ----------
// A field of offsets over a w x h picture, one point every `cell` pixels (at most about 400 a side).
// Each point holds where to read the picture from, as an offset in pixels from itself.
export function pixelField(w, h, most = 400) {
  const cell = Math.max(1, Math.ceil(Math.max(w, h) / most)), gw = Math.floor((w - 1) / cell) + 2, gh = Math.floor((h - 1) / cell) + 2;
  return { w, h, cell, gw, gh, x: new Float32Array(gw * gh), y: new Float32Array(gw * gh) };
}
export const fieldFlat = (F) => !F || (F.x.every((v) => !v) && F.y.every((v) => !v));
function look(F, X, Y, fx, fy) {
  const gx = clamp(X / F.cell, 0, F.gw - 1), gy = clamp(Y / F.cell, 0, F.gh - 1);
  const j = Math.min(F.gw - 2, Math.floor(gx)), i = Math.min(F.gh - 2, Math.floor(gy)), rx = gx - j, ry = gy - i;
  const a = i * F.gw + j, b = a + 1, c = a + F.gw, e = c + 1;
  return [(fx[a] * (1 - rx) + fx[b] * rx) * (1 - ry) + (fx[c] * (1 - rx) + fx[e] * rx) * ry, (fy[a] * (1 - rx) + fy[b] * rx) * (1 - ry) + (fy[c] * (1 - rx) + fy[e] * rx) * ry];
}
// Where the result's point (x, y) reads the picture from, as an offset in pixels.
export const fieldAt = (F, x, y) => look(F, x, y, F.x, F.y);

// One dab on a picture's field: kind one of LIQ_TOOLS, (cx, cy) the brush's middle and r its reach in
// pixels, k its strength 0..1, move = [dx, dy] how far it moved since the last dab (Push), sign as on
// the skin, mask an optional selection (one byte a pixel) that holds the rest still. Each dab is
// added on top of the strokes before it, so the picture follows the brush and never tears. Returns the
// box of the result that changed, [x0, y0, x1, y1] in pixels, or null.
export function pixelDab(F, kind, cx, cy, r, k, { move = [0, 0], sign = 1, mask = null } = {}) {
  if (!(r > 0) || !(k > 0)) return null;
  const { cell, gw, gh } = F, r2 = r * r;
  const j0 = Math.max(0, Math.floor((cx - r) / cell)), j1 = Math.min(gw - 1, Math.ceil((cx + r) / cell));
  const i0 = Math.max(0, Math.floor((cy - r) / cell)), i1 = Math.min(gh - 1, Math.ceil((cy + r) / cell));
  if (j0 > j1 || i0 > i1) return null;
  const ox = F.x.slice(), oy = F.y.slice(); // the field before this dab, read where the new offsets point
  let changed = false;
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const X = j * cell, Y = i * cell, vx = X - cx, vy = Y - cy, q = (vx * vx + vy * vy) / r2;
    if (q >= 1) continue;
    let w = Math.min(1, fall(q) * k);
    if (mask) { const px = clamp(Math.round(X), 0, F.w - 1), py = clamp(Math.round(Y), 0, F.h - 1); w *= mask[py * F.w + px] / 255; }
    if (w <= 0) continue;
    const n = i * gw + j;
    if (kind === 'restore') { const g = Math.min(1, RATE.restore * w * 2); F.x[n] = ox[n] * (1 - g); F.y[n] = oy[n] * (1 - g); changed = true; continue; }
    let dx = 0, dy = 0; // where this dab alone reads from, as an offset from the point
    if (kind === 'push') { dx = -move[0] * w; dy = -move[1] * w; }
    else if (kind === 'twirlR' || kind === 'twirlL') {
      const a = -(kind === 'twirlR' ? 1 : -1) * sign * RATE.twirl * w * Math.PI, cs = Math.cos(a), sn = Math.sin(a);
      dx = vx * cs - vy * sn - vx; dy = vx * sn + vy * cs - vy;
    } else if (kind === 'pinch') { const g = RATE.pinch * w; dx = vx * g; dy = vy * g; }
    else if (kind === 'expand') { const g = RATE.pinch * w; dx = -vx * g / (1 + g); dy = -vy * g / (1 + g); }
    if (!dx && !dy) continue;
    const [bx, by] = look(F, X + dx, Y + dy, ox, oy);
    F.x[n] = dx + bx; F.y[n] = dy + by; changed = true;
  }
  if (!changed) return null;
  return [Math.max(0, (j0 - 1) * cell), Math.max(0, (i0 - 1) * cell), Math.min(F.w, (j1 + 1) * cell + 1), Math.min(F.h, (i1 + 1) * cell + 1)];
}
// The picture through the field: src and out are RGBA (not premultiplied) w x h, only the box
// [x0, y0, x1, y1] is worked out. Colours are weighted by how solid each pixel is, so see-through edges
// do not darken, and reading past the picture's edge gives nothing.
export function renderField(src, F, out, box) {
  const W = F.w, H = F.h, [x0, y0, x1, y1] = box;
  for (let y = Math.max(0, y0 | 0); y < Math.min(H, Math.ceil(y1)); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(W, Math.ceil(x1)); x++) {
    const [ox, oy] = look(F, x, y, F.x, F.y), o = (y * W + x) * 4;
    if (!ox && !oy) { out[o] = src[o]; out[o + 1] = src[o + 1]; out[o + 2] = src[o + 2]; out[o + 3] = src[o + 3]; continue; }
    const fx = x + ox, fy = y + oy;
    if (fx < -0.5 || fy < -0.5 || fx > W - 0.5 || fy > H - 0.5) { out[o] = out[o + 1] = out[o + 2] = out[o + 3] = 0; continue; }
    const sx = clamp(fx, 0, W - 1), sy = clamp(fy, 0, H - 1), ix = Math.min(W - 2, Math.floor(sx)), iy = Math.min(H - 2, Math.floor(sy));
    const jx = Math.max(0, ix), jy = Math.max(0, iy), rx = W > 1 ? sx - jx : 0, ry = H > 1 ? sy - jy : 0;
    const a = (jy * W + jx) * 4, b = a + (W > 1 ? 4 : 0), c = a + (H > 1 ? W * 4 : 0), d = c + (W > 1 ? 4 : 0);
    const wa = (1 - rx) * (1 - ry) * src[a + 3], wb = rx * (1 - ry) * src[b + 3], wc = (1 - rx) * ry * src[c + 3], wd = rx * ry * src[d + 3], al = wa + wb + wc + wd;
    if (al <= 0) { out[o] = out[o + 1] = out[o + 2] = out[o + 3] = 0; continue; }
    out[o] = (src[a] * wa + src[b] * wb + src[c] * wc + src[d] * wd) / al; out[o + 1] = (src[a + 1] * wa + src[b + 1] * wb + src[c + 1] * wc + src[d + 1] * wd) / al;
    out[o + 2] = (src[a + 2] * wa + src[b + 2] * wb + src[c + 2] * wc + src[d + 2] * wd) / al; out[o + 3] = al;
  }
}
// The dabs along a brush's path from a to b, about a quarter of its reach apart, so a fast stroke acts
// as evenly as a slow one. Returns the points after a (b last).
export function dabsAlong(a, b, r) {
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(dist / Math.max(1e-6, r * 0.25)));
  const out = [];
  for (let s = 1; s <= n; s++) out.push([a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n]);
  return out;
}
