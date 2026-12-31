// Where a design starts in the marked space (Try designs, idea-studio.js): as big as it goes without
// losing ink past the edge or under a tattoo that is already there, and as close to the middle as that
// allows. Pure maths on small grids, no DOM (tools/tests/idea-fit-unit.mjs).

// A coarse copy of an alpha channel: cells across and down, each the share (0..1) of ink in it.
export function coarse(alpha, w, h, cols, rows, stride = 1, offset = 0) {
  const out = new Float32Array(cols * rows), seen = new Uint32Array(cols * rows);
  for (let y = 0; y < h; y++) {
    const r = Math.min(rows - 1, Math.floor(y * rows / h));
    for (let x = 0; x < w; x++) { const c = r * cols + Math.min(cols - 1, Math.floor(x * cols / w)); out[c] += alpha[(y * w + x) * stride + offset] / 255; seen[c]++; }
  }
  for (let i = 0; i < out.length; i++) if (seen[i]) out[i] /= seen[i];
  return out;
}

// The open cells with room left round the ink already there: a fine line tattoo is a whole shape and not a
// sieve, so gaps in it up to twice reach cells are closed, and margin cells are kept free round that shape.
// Where that would leave hardly anything open, the plain open cells come back.
export function keepClear(open, ink, n, reach, margin) {
  const near = (src, r) => { const out = new Uint8Array(n * n), R = r * r + 0.5; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (src[y * n + x]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = x + i, b = y + j; if (i * i + j * j <= R && a >= 0 && b >= 0 && a < n && b < n) out[b * n + a] = 1; } return out; };
  const has = ink.map((v) => (v > 0.02 ? 1 : 0)), wide = near(has, reach), off = near(wide.map((v) => 1 - v), Math.max(0, reach - 1)), shape = near(wide.map((v, i) => (v && !off[i] ? 1 : 0)).map((v, i) => v || has[i]), Math.max(0, margin - 1));
  const out = open.map((v, i) => (shape[i] ? 0 : v)), sum = (a) => a.reduce((s, v) => s + v, 0);
  return sum(out) >= 0.12 * sum(open) ? out : open;
}

// art: { cols, rows, ink } (coarse), aspect its width over height. room: { n, open } a square grid of how
// open each cell is, box: where it is open (shares of the square). Returns { x, y, width, lost }: the middle
// and width as shares of the square, and the share of ink that would still be cut.
export function bestFit({ art, aspect, room, box, start = 0.92, least = 0.35, allow = 0.005 }) {
  const pts = []; let total = 0;
  for (let r = 0; r < art.rows; r++) for (let c = 0; c < art.cols; c++) { const v = art.ink[r * art.cols + c]; if (v > 0.02) { pts.push([(c + 0.5) / art.cols - 0.5, (r + 0.5) / art.rows - 0.5, v]); total += v; } }
  const mid = { x: box.x + box.w / 2, y: box.y + box.h / 2 }, most = Math.min(box.w, box.h * aspect) * start;
  if (!pts.length || !(total > 0)) return { ...mid, width: most, lost: 0 };
  const n = room.n, step = 1 / n, lostAt = (x, y, w, h, stop) => {
    let lost = 0; const cap = stop * total;
    for (const [px, py, v] of pts) {
      const gx = Math.floor((x + px * w) * n), gy = Math.floor((y + py * h) * n);
      if (gx < 0 || gy < 0 || gx >= n || gy >= n) lost += v; else lost += v * (1 - room.open[gy * n + gx]);
      if (lost > cap) return Infinity;
    }
    return lost / total;
  };
  let fallback = null;
  for (let k = 1; k >= least; k *= 0.93) {
    const w = most * k, h = w / aspect, rx = Math.max(0, (box.w - w) / 2 + step), ry = Math.max(0, (box.h - h) / 2 + step), nx = Math.floor(rx / step), ny = Math.floor(ry / step);
    let best = null;
    for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
      const x = mid.x + i * step, y = mid.y + j * step, d = i * i + j * j;
      if (best && best.lost <= allow && d >= best.d) continue;
      const lost = lostAt(x, y, w, h, best ? Math.max(allow, best.lost) : 1);
      if (lost === Infinity) continue;
      if (!best || (lost <= allow ? best.lost > allow || d < best.d : lost < best.lost)) best = { x, y, width: w, lost, d };
    }
    if (best && best.lost <= allow) return { x: best.x, y: best.y, width: best.width, lost: best.lost };
    if (best && (!fallback || best.lost < fallback.lost)) fallback = best;
  }
  return fallback ? { x: fallback.x, y: fallback.y, width: fallback.width, lost: fallback.lost } : { ...mid, width: most * least, lost: 1 };
}
