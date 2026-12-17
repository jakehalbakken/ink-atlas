// Select a piece on the skin (Bend and warp > Select): a loop drawn round part of a tattoo on the body
// lifts that part of its artwork onto its own layer, in the same place, so it can be moved, bent or
// liquified on its own. Pure maths: the loop arrives in the tattoo's warp frame (x 0..1 from the left
// of the artwork as drawn, y 0..1 from the top, before any mirror), so a bent or liquified tattoo is
// cut where its lines are now on the skin, not where they were in the flat drawing.
import { warpFn } from './ink-warp.js';

// The loop's area in the units it is given in (shoelace), always positive.
export function loopArea(poly) {
  let a = 0;
  for (let i = 0, n = poly.length; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }
  return Math.abs(a) / 2;
}

// The loop filled (even-odd) on a raster over its own box in frame units, R cells on the long side.
export function rasterLoop(poly, R = 1024) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of poly) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const span = Math.max(x1 - x0, y1 - y0, 1e-6), W = Math.max(1, Math.ceil(R * (x1 - x0) / span)), H = Math.max(1, Math.ceil(R * (y1 - y0) / span));
  const sx = W / Math.max(x1 - x0, 1e-9), sy = H / Math.max(y1 - y0, 1e-9), m = new Uint8Array(W * H), n = poly.length, xs = [];
  for (let r = 0; r < H; r++) {
    const y = y0 + (r + 0.5) / sy; xs.length = 0;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % n];
      if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const c0 = Math.max(0, Math.ceil((xs[k] - x0) * sx - 0.5)), c1 = Math.min(W - 1, Math.floor((xs[k + 1] - x0) * sx - 0.5));
      for (let c = c0; c <= c1; c++) m[r * W + c] = 1;
    }
  }
  return { m, W, H, x0, y0, sx, sy, at: (x, y) => { const c = Math.floor((x - x0) * sx), r = Math.floor((y - y0) * sy); return c >= 0 && r >= 0 && c < W && r < H ? m[r * W + c] : 0; } };
}

// Which pixels of a W by H picture lie inside the loop once the tattoo's warp (grid and Liquify) has
// moved them: 255 inside, 0 outside. flipY: the picture is stored bottom row first (imageTopDown false).
// The warp is worked out on a coarse grid and filled in between, which is far closer than a pixel.
export function pieceMask(poly, { W, H, warp = null, flipY = false, R = 1024 } = {}) {
  const out = new Uint8Array(W * H); if (!poly || poly.length < 3 || !(W > 0 && H > 0)) return out;
  const L = rasterLoop(poly, R), f = warp ? warpFn(warp) : null;
  const step = f ? Math.max(1, Math.round(Math.max(W, H) / 192)) : 0;
  let gx = null, gy = null, gw = 0;
  if (f) {
    gw = Math.ceil(W / step) + 1; const gh = Math.ceil(H / step) + 1; gx = new Float32Array(gw * gh); gy = new Float32Array(gw * gh);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const s = Math.min(1, (i * step + 0.5) / W), t0 = Math.min(1, (j * step + 0.5) / H), [x, y] = f(s, flipY ? 1 - t0 : t0);
      gx[j * gw + i] = x; gy[j * gw + i] = y;
    }
  }
  for (let y = 0; y < H; y++) {
    const tj = f ? y / step : 0, j = Math.floor(tj), fj = tj - j;
    for (let x = 0; x < W; x++) {
      let X, Y;
      if (f) {
        const ti = x / step, i = Math.floor(ti), fi = ti - i, a = j * gw + i, b = a + 1, c = a + gw, d = c + 1;
        X = (gx[a] * (1 - fi) + gx[b] * fi) * (1 - fj) + (gx[c] * (1 - fi) + gx[d] * fi) * fj;
        Y = (gy[a] * (1 - fi) + gy[b] * fi) * (1 - fj) + (gy[c] * (1 - fi) + gy[d] * fi) * fj;
      } else { X = (x + 0.5) / W; const t0 = (y + 0.5) / H; Y = flipY ? 1 - t0 : t0; }
      if (L.at(X, Y)) out[y * W + x] = 255;
    }
  }
  return out;
}

// The picture split by the mask: the piece keeps only what is inside, the rest only what is outside
// (copy leaves the rest whole). inkIn and inkOut count the inked pixels (alpha 8 and up) each side.
export function splitPixels(rgba, mask, copy = false) {
  const n = mask.length, piece = new Uint8ClampedArray(rgba.length), rest = new Uint8ClampedArray(rgba);
  let inkIn = 0, inkOut = 0;
  for (let p = 0; p < n; p++) {
    const o = p * 4, ink = rgba[o + 3] >= 8;
    if (mask[p]) {
      piece[o] = rgba[o]; piece[o + 1] = rgba[o + 1]; piece[o + 2] = rgba[o + 2]; piece[o + 3] = rgba[o + 3];
      if (ink) inkIn++;
      if (!copy) rest[o + 3] = 0;
    } else if (ink) inkOut++;
  }
  return { piece, rest, inkIn, inkOut };
}

// The name for the lifted layer: "Rose piece", "Rose piece 2", kept to 60 letters like every name.
export function pieceName(names, name) {
  const base = String(name || 'Tattoo').replace(/ piece( \d+)?$/, ''), used = new Set(names);
  const fit = (end) => base.slice(0, 60 - end.length).trimEnd() + end;
  if (!used.has(fit(' piece'))) return fit(' piece');
  for (let n = 2; n < 999; n++) if (!used.has(fit(` piece ${n}`))) return fit(` piece ${n}`);
  return fit(' piece');
}
