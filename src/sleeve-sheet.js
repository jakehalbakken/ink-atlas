// How the sleeve canvas looks (2026-12-04, Jake: "I want something I can easily sketch on in
// procreate. This looks like shit."). The limb's skin as one clean shape, rulers in cm and inches
// in the margin, and light guides (the outline, the outside line, front and back, the elbow or
// knee) in a pale blue that reads as a guide, never as ink. Pure maths: the shape from the limb
// map's triangles, the pixel rows of each reference layer, and a list of ruler lines and words
// that app.js draws with a canvas (it has the fonts). Nothing here changes where anything lands:
// the trip back still goes through the body's own triangles (sleeve-canvas.js).

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const GUIDE_RGB = [52, 122, 204];   // a pale pencil blue: guides, outline and grid
export const MARK_RGB = [72, 76, 92];      // rulers and words

// The limb's outline, cleaned. tris: the limb map's triangles, [[x, y] x 3] in body units (x across,
// 0 the outside; y down the limb, 0 to length). The mesh's ends are ragged and a few thin triangles
// stick out of the sides, so: rows `cell` apart, each with how far the skin reaches either side of
// the outside line (both edges are the inside of the limb), the top and bottom cut straight where
// the rows are whole, each side smoothed over a few centimetres. cm: body units a centimetre.
export function silhouette(tris, { length, cell, cm }) {
  let X = 0; for (const t of tris) for (const p of t) X = Math.max(X, Math.abs(p[0]));
  const nx = Math.ceil(2 * X / cell) + 2, ny = Math.max(1, Math.ceil(length / cell) + 1), grid = new Uint8Array(nx * ny);
  for (const t of tris) {
    const ys = t.map((p) => p[1]), r0 = Math.max(0, Math.ceil(Math.min(...ys) / cell - 0.5)), r1 = Math.min(ny - 1, Math.floor(Math.max(...ys) / cell - 0.5));
    for (let r = r0; r <= r1; r++) {
      const yc = (r + 0.5) * cell; let a = Infinity, b = -Infinity;
      for (let i = 0; i < 3; i++) {
        const [x0, y0] = t[i], [x1, y1] = t[(i + 1) % 3];
        if ((y0 <= yc && y1 >= yc) || (y1 <= yc && y0 >= yc)) { const x = y1 === y0 ? x0 : x0 + (x1 - x0) * (yc - y0) / (y1 - y0); if (x < a) a = x; if (x > b) b = x; if (y1 === y0) { a = Math.min(a, x1); b = Math.max(b, x1); } }
      }
      if (!(b >= a)) continue;
      const c0 = Math.max(0, Math.ceil((a + X) / cell - 0.5)), c1 = Math.min(nx - 1, Math.floor((b + X) / cell - 0.5));
      for (let c = c0; c <= c1; c++) grid[r * nx + c] = 1;
      if (c1 < c0) { const c = Math.min(nx - 1, Math.max(0, Math.round((a + b) / 2 / cell + X / cell - 0.5))); grid[r * nx + c] = 1; }
    }
  }
  // each row's reach either side of the outside line (+x and -x on the map), and how whole it is
  const pos = new Float64Array(ny).fill(NaN), neg = new Float64Array(ny).fill(NaN), cov = new Float64Array(ny);
  for (let r = 0; r < ny; r++) {
    let l = -1, h = -1, n = 0;
    for (let c = 0; c < nx; c++) if (grid[r * nx + c]) { if (l < 0) l = c; h = c; n++; }
    if (l < 0) continue;
    neg[r] = Math.max(cell, X - l * cell); pos[r] = Math.max(cell, (h + 1) * cell - X); cov[r] = n / (h - l + 1);
  }
  // the ends: the first and last rows from which a centimetre of rows are all nearly whole
  const run = Math.max(1, Math.round(cm / cell)), whole = (r) => Number.isFinite(pos[r]) && cov[r] >= 0.9;
  let top = 0, bot = ny - 1;
  while (top < ny - run && !Array.from({ length: run }, (_, k) => whole(top + k)).every(Boolean)) top++;
  while (bot > top + run && !Array.from({ length: run }, (_, k) => whole(bot - k)).every(Boolean)) bot--;
  if (bot - top < run) { top = 0; bot = ny - 1; }
  // each side: a median over 4 cm takes out what sticks out or in, then three averages over 5 cm
  // (about a 2.5 cm bell) leave a calm line to draw against. The edge comes from which bone owns each
  // vertex and from unrolling the bent elbow or knee, so its short wobbles are not the arm's shape.
  // Only the look: the trip back goes through the triangles, wherever this line is drawn.
  const n = bot - top + 1, wM = Math.max(1, Math.round(2 * cm / cell)), wB = Math.max(1, Math.round(2.5 * cm / cell));
  const smooth = (raw) => {
    const med = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const v = []; for (let k = -wM; k <= wM; k++) { const r = top + i + k; if (r >= top && r <= bot && Number.isFinite(raw[r])) v.push(raw[r]); }
      v.sort((p, q) => p - q); med[i] = v.length ? v[v.length >> 1] : NaN;
    }
    let last = NaN; for (let i = 0; i < n; i++) if (Number.isFinite(med[i])) last = med[i]; else med[i] = last;
    last = NaN; for (let i = n - 1; i >= 0; i--) if (Number.isFinite(med[i])) last = med[i]; else med[i] = last;
    let h = med;
    for (let pass = 0; pass < 3; pass++) {
      const o = new Float64Array(n);
      for (let i = 0; i < n; i++) { let s = 0, k0 = 0; for (let k = -wB; k <= wB; k++) { s += h[Math.min(n - 1, Math.max(0, i + k))]; k0++; } o[i] = s / k0; }
      h = o;
    }
    return h;
  };
  const P = smooth(pos), N = smooth(neg);
  let max = 0; for (let i = 0; i < n; i++) max = Math.max(max, P[i], N[i]);
  return { y0: top * cell, y1: (bot + 1) * cell, cell, pos: P, neg: N, max };
}
// The reach towards +x (side 1) or -x (side -1) at y (body units down the limb map).
export function halfAt(sil, y, side = 1) {
  const a = side > 0 ? sil.pos : sil.neg, f = (y - sil.y0) / sil.cell - 0.5, n = a.length;
  if (f <= 0) return a[0]; if (f >= n - 1) return a[n - 1];
  const i = Math.floor(f), t = f - i; return a[i] * (1 - t) + a[i + 1] * t;
}

// The canvas rows: for each pixel row, how far the skin reaches left and right of the outside line
// and how fast that changes, plus the straight top and bottom. lay from sleeveLayout (with y0 =
// sil.y0). The canvas is mirrored (seen from the outside), so +x on the map is to the left.
export function sheetGeom(lay, sil) {
  const { W, H, pad, ppu } = lay, hl = new Float32Array(H), hr = new Float32Array(H), sl = new Float32Array(H), sr = new Float32Array(H);
  for (let py = 0; py < H; py++) { const y = sil.y0 + (py + 0.5 - pad) / ppu; hl[py] = halfAt(sil, y, 1) * ppu; hr[py] = halfAt(sil, y, -1) * ppu; }
  for (let py = 0; py < H; py++) { const a = Math.min(H - 1, py + 1), b = Math.max(0, py - 1); sl[py] = (hl[a] - hl[b]) / 2; sr[py] = (hr[a] - hr[b]) / 2; }
  return { W, H, cx: W / 2, top: pad, bot: pad + (sil.y1 - sil.y0) * ppu, hl, hr, sl, sr, mm: lay.ppi / 25.4, cmPx: lay.ppi / 2.54 };
}
const rowOf = (g, py) => Math.min(g.H - 1, Math.max(0, py));
// the skin's reach and slope on the side of x (pixels from the outside line) in row py
const side = (g, py, x) => { const r = rowOf(g, py); return x < 0 ? [g.hl[r], g.sl[r]] : [g.hr[r], g.sr[r]]; };
// How much of pixel (px, py) is skin, 0 to 1, with a soft one-pixel edge.
function skinCover(g, px, py) {
  const x = px + 0.5 - g.cx, yc = py + 0.5, [h] = side(g, py, x);
  return clamp01(h - Math.abs(x) + 0.5) * clamp01(yc - g.top + 0.5) * clamp01(g.bot - yc + 0.5);
}
// Signed distance from the outline in pixels, positive on the skin.
function edgeDist(g, px, py) {
  const x = px + 0.5 - g.cx, yc = py + 0.5, [h, s] = side(g, py, x);
  return Math.min((h - Math.abs(x)) / Math.sqrt(1 + s * s), yc - g.top, g.bot - yc);
}
// a line of width w (pixels) at distance d, anti-aliased; lines thinner than a pixel fade instead
const lineA = (d, w) => (w >= 1 ? clamp01(w / 2 + 0.5 - Math.abs(d)) : w * clamp01(1 - Math.abs(d)));
const rows = (g, y0, h) => new Uint8ClampedArray(g.W * h * 4);
const span = (g, py, extra) => { const r = rowOf(g, py); return [Math.max(0, Math.floor(g.cx - g.hl[r] - extra)), Math.min(g.W, Math.ceil(g.cx + g.hr[r] + extra))]; };

// The skin layer's rows y0 to y0 + h: the skin colour, a little darker towards the inside edges so
// the flat shape still reads as a limb.
export function skinRows(g, y0, h, rgb, shade = 0.1) {
  const out = rows(g, y0, h);
  for (let r = 0; r < h; r++) {
    const py = y0 + r; if (py + 1 < g.top - 1 || py > g.bot + 1) continue;
    const [a, b] = span(g, py, 2);
    for (let px = a; px < b; px++) {
      const c = skinCover(g, px, py); if (c <= 0) continue;
      const x = px + 0.5 - g.cx, u = Math.min(1, Math.abs(x) / Math.max(1, side(g, py, x)[0])), f = 1 - shade * u * u, o = (r * g.W + px) * 4;
      out[o] = rgb[0] * f; out[o + 1] = rgb[1] * f; out[o + 2] = rgb[2] * f; out[o + 3] = c * 255;
    }
  }
  return out;
}

// The guides layer's rows: the outline, the outside of the limb (a long dash down the middle), the
// front and the back (short dashes half way to each edge) and the elbow or knee (a dashed line
// across, jointY in pixels). All in one pale blue, the inner ones only on the skin.
export function guideRows(g, y0, h, jointY) {
  const out = rows(g, y0, h), mm = g.mm, wO = Math.max(1.2, 0.45 * mm), wC = Math.max(1, 0.35 * mm), wF = Math.max(1, 0.3 * mm), wJ = Math.max(1, 0.35 * mm);
  const dash = (v, period, on) => { const m = ((v % period) + period) % period; return m < on ? 1 : 0; };
  for (let r = 0; r < h; r++) {
    const py = y0 + r; if (py < g.top - wO - 2 || py > g.bot + wO + 2) continue;
    const [a, b] = span(g, py, wO + 3);
    for (let px = a; px < b; px++) {
      const d = edgeDist(g, px, py), on = clamp01(d + 0.5);
      let al = 0.85 * lineA(d, wO);
      if (on > 0) {
        const x = px + 0.5 - g.cx, yy = py + 0.5 - g.top, [hw, s] = side(g, py, x);
        al = Math.max(al, on * 0.6 * lineA(x, wC) * dash(yy, 5 * mm, 3 * mm));
        al = Math.max(al, on * 0.5 * lineA((Math.abs(x) - hw / 2) / Math.sqrt(1 + s * s / 4), wF) * dash(yy, 2.5 * mm, 1.2 * mm));
        if (jointY != null) al = Math.max(al, on * 0.6 * lineA(py + 0.5 - jointY, wJ) * dash(Math.abs(x), 5 * mm, 3 * mm));
      }
      if (al <= 0.004) continue;
      const o = (r * g.W + px) * 4; out[o] = GUIDE_RGB[0]; out[o + 1] = GUIDE_RGB[1]; out[o + 2] = GUIDE_RGB[2]; out[o + 3] = al * 255;
    }
  }
  return out;
}

// The grid layer's rows (sent hidden): a faint line every centimetre and a firmer one every five,
// squared to the outside line and the top, on the skin only.
export function gridRows(g, y0, h) {
  const out = rows(g, y0, h), cm = g.cmPx, w1 = Math.max(0.6, 0.2 * g.mm), w5 = Math.max(1, 0.3 * g.mm);
  const near = (v, step) => { const m = ((v % step) + step) % step; return Math.min(m, step - m); };
  for (let r = 0; r < h; r++) {
    const py = y0 + r; if (py + 1 < g.top || py > g.bot) continue;
    const [a, b] = span(g, py, 2), yy = py + 0.5 - g.top;
    for (let px = a; px < b; px++) {
      const c = skinCover(g, px, py); if (c <= 0) continue;
      const x = px + 0.5 - g.cx, al = c * Math.max(0.2 * lineA(Math.min(near(x, cm), near(yy, cm)), w1), 0.38 * lineA(Math.min(near(x, 5 * cm), near(yy, 5 * cm)), w5));
      if (al <= 0.004) continue;
      const o = (r * g.W + px) * 4; out[o] = GUIDE_RGB[0]; out[o + 1] = GUIDE_RGB[1]; out[o + 2] = GUIDE_RGB[2]; out[o + 3] = al * 255;
    }
  }
  return out;
}

// The rulers and words, in the margin: a centimetre ruler down the left, an inch ruler down the
// right, centimetres across under the limb counted from the outside line, the limb's name, which
// side each part of the canvas is, and the elbow or knee. Sizes are real millimetres, so the file
// prints and reads the same at any resolution. Returns { lines: [{ x0, y0, x1, y1, w }], texts:
// [{ t, x, y, size, align, base, bold }] } in pixels; app.js draws them in MARK_RGB.
export function sheetMarks(g, { title, sides, joint, jointY, note }) {
  const mm = g.mm, cm = g.cmPx, inch = 25.4 * mm, lines = [], texts = [];
  const L = (x0, y0, x1, y1, w = Math.max(1, 0.25 * mm)) => lines.push({ x0, y0, x1, y1, w });
  const T = (t, x, y, size, align, base, bold = false) => texts.push({ t, x, y, size, align, base, bold });
  const top = g.top, bot = g.bot, len = bot - top, num = 3 * mm;
  // centimetres down the left
  const xl = g.top - 3 * mm; // the margin is the same all round, so the left ruler sits as far in as the top
  L(xl, top, xl, bot);
  for (let k = 0; k * mm <= len + 0.01; k++) {
    const y = top + k * mm, big = k % 10 === 0, mid = k % 5 === 0;
    if (!big && !mid && mm < 3) continue;
    L(xl, y, xl - (big ? 6 : mid ? 4 : 2) * mm, y);
    if (big) T(k === 0 ? '0 cm' : String(k / 10), xl - 7.5 * mm, y, num, 'right', 'middle');
  }
  // inches down the right, to an eighth where an eighth is at least 4 pixels
  const xr = g.W - g.top + 3 * mm; L(xr, top, xr, bot);
  for (let k = 0; k * inch / 8 <= len + 0.01; k++) {
    const y = top + k * inch / 8, n = k % 8 === 0 ? 6 : k % 4 === 0 ? 4.5 : k % 2 === 0 ? 3 : 2;
    if (n === 2 && inch / 8 < 4) continue;
    L(xr, y, xr + n * mm, y);
    if (k % 8 === 0) T(k === 0 ? '0 in' : String(k / 8), xr + 7.5 * mm, y, num, 'left', 'middle');
  }
  // centimetres across under the limb, from the outside line
  const yb = bot + 3 * mm, K = Math.floor((g.W / 2 - g.top + 2 * mm) / cm);
  L(g.cx - K * cm, yb, g.cx + K * cm, yb);
  for (let k = -K * 10; k <= K * 10; k++) {
    const x = g.cx + k * mm, big = k % 10 === 0, mid = k % 5 === 0;
    if (!big && !mid && mm < 3) continue;
    L(x, yb, x, yb + (big ? 6 : mid ? 4 : 2) * mm);
    if (big) T(String(Math.abs(k / 10)), x, yb + 7.2 * mm, num, 'center', 'top');
  }
  // what the canvas is, and which side is which along the top
  T(title, g.top - 3 * mm, 5 * mm, 5.5 * mm, 'left', 'top', true);
  const r0 = rowOf(g, Math.ceil(top) + 1), yl = top - 3 * mm, lab = 4.2 * mm;
  const at = [[-g.hl[r0], 'Inside'], [-g.hl[r0] / 2, sides[0]], [0, 'Outside'], [g.hr[r0] / 2, sides[1]], [g.hr[r0], 'Inside']];
  for (const [x, t] of at) T(t, g.cx + x, yl, lab, 'center', 'bottom', x === 0);
  if (note) T(note, g.cx, Math.min(g.H - 2 * mm, yb + 14 * mm), 3.2 * mm, 'center', 'top');
  // the elbow or knee, beside the skin where it is
  if (jointY != null && joint) {
    const hj = g.hl[rowOf(g, Math.round(jointY))], word = 3.6 * mm, x = g.cx - hj - 2 * mm, room = x - (xl + 2 * mm);
    if (room > word * 0.62 * joint.length) T(joint, x, jointY, word, 'right', 'middle');
    else T(joint, g.cx - hj + 2 * mm, jointY - 1.2 * mm, word, 'left', 'bottom');
  }
  return { lines, texts };
}
