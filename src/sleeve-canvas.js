// Sleeve canvas (2026-11-29, Jake: building a sleeve from several pieces, "hard to keep it all
// connected and like really see it all"). One arm or leg goes to Procreate as one flat canvas at
// real size, laid out like the Sleeve map (limb-map.js: the skin cut along the inside and
// unrolled, seen from the outside), with each tattoo on that limb its own layer in place. What
// comes back is read layer by layer: a tattoo's own layer gives it new artwork on the same skin,
// and ink on any other layer becomes new planned tattoos where it was drawn.
// Pure maths and bookkeeping here; the drawing and the body are in app.js.
import { cutText } from './text-fit.js';

export const MARGIN_IN = 1;             // paper round the skin, in inches: room for the rulers and labels
export const MAX_PIXELS = 8e6;          // a canvas Procreate opens with plenty of layers to spare
export const MAX_PPI = 300;
export const TRIPS_KEY = 'ia-sleeve-trips';

// The canvas for a limb map that is 2 * half across and `length` down (body units), on a body
// whose height is heightCm: pixels per inch (a round number, as high as the pixel cap allows),
// pixels per body unit, the clear margin in pixels and the canvas size.
// y0: where on the limb map the canvas's skin starts (the map's top rows may be cut off, see
// silhouette); margin: the paper round it, in inches.
export function sleeveLayout({ half, length, heightCm = 175, maxPixels = MAX_PIXELS, maxPpi = MAX_PPI, y0 = 0, margin = MARGIN_IN }) {
  const cmPerUnit = heightCm / 1.75; // the body is 1.75 units tall, whatever its real height
  const wIn = 2 * half * cmPerUnit / 2.54, hIn = length * cmPerUnit / 2.54;
  const room = (ppi) => (Math.ceil(wIn * ppi) + 2 * Math.round(margin * ppi)) * (Math.ceil(hIn * ppi) + 2 * Math.round(margin * ppi));
  let ppi = Math.min(maxPpi, Math.floor(Math.sqrt(maxPixels / Math.max(1e-6, (wIn + 2 * margin) * (hIn + 2 * margin))) / 10) * 10);
  while (ppi > 30 && room(ppi) > maxPixels) ppi -= 10;
  ppi = Math.max(30, ppi);
  const ppu = ppi / 2.54 * cmPerUnit, pad = Math.round(margin * ppi);
  const W = Math.ceil(2 * half * ppu) + 2 * pad, H = Math.ceil(length * ppu) + 2 * pad;
  return { ppi, ppu, pad, W, H, cmPerUnit, widthIn: wIn, heightIn: hIn, y0 };
}

// A point on the limb map (x across, y down, body units; limb-map.js mapTriangle) to a canvas
// pixel and back. Across is mirrored so the canvas reads as seen from the outside of the limb,
// the same as the Sleeve map picture.
export const toPixel = (lay, x, y) => [lay.W / 2 - x * lay.ppu, lay.pad + (y - (lay.y0 || 0)) * lay.ppu];
export const fromPixel = (lay, px, py) => [(lay.W / 2 - px) / lay.ppu, (py - lay.pad) / lay.ppu + (lay.y0 || 0)];

// Layer names. The skin layer carries the trip's code, which is how a file coming back is
// matched to what was sent.
export const SKIN_PREFIX = 'Skin, Ink Atlas sleeve ';
export const GUIDES_NAME = 'Guides';           // files sent before 2026-12-04: 'Guides, 5 cm grid'
export const GRID_NAME = 'Grid, 1 cm';
export const RULER_NAME = 'Ruler and labels';
export const NEW_NAME = 'Draw new pieces here';
const REFERENCE = /^(guides|grid|ruler)\b/i;
export const skinName = (code) => SKIN_PREFIX + code;
export function codeIn(name) { const m = /Ink Atlas sleeve ([A-Z0-9]{4})\b/.exec(String(name || '')); return m ? m[1] : null; }
export function newCode(rand = Math.random) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += A[Math.floor(rand() * A.length) % A.length]; return s; }

// Each tattoo's layer name, unique within the file ("Rose", "Rose 2"), and never one of the
// file's own layer names.
export function layerNames(names) {
  const used = new Set([GUIDES_NAME, GRID_NAME, RULER_NAME, NEW_NAME].map((n) => n.toLowerCase())), out = [];
  for (const n0 of names) {
    const base = cutText(String(n0 || 'Tattoo').replace(/Ink Atlas sleeve/gi, 'sleeve').trim(), 60) || 'Tattoo';
    let n = base, k = 2; while (used.has(n.toLowerCase()) || codeIn(n)) n = `${base} ${k++}`;
    used.add(n.toLowerCase()); out.push(n);
  }
  return out;
}

// What a tattoo's placement and picture were when it was sent: if any of it has changed since,
// its layer no longer lines up with it and is left alone.
export function tattooSig(t) {
  const r = (v) => Math.round(v * 1e5) / 1e5;
  return JSON.stringify([t.img, (t.pos || []).map(r), (t.normal || []).map(r), r(t.rot || 0), r(t.width || 0), r(t.aspect || 1), !!t.flip, t.imageTopDown !== false, t.warp ? JSON.stringify(t.warp) : '', t.bend || 0, t.taper || 0]);
}

// The trips this device sent, newest first, at most `max`.
export function keepTrip(list, trip, max = 10) { return [trip, ...(list || []).filter((x) => x && x.code !== trip.code)].slice(0, max); }
export function findTrip(list, code) { return (list || []).find((x) => x && x.code === code) || null; }

// What a layer that came back is: the skin or one of the file's own guides, grid or ruler (left
// alone), a tattoo's own layer, or new paint. trip.layers: [{ name, id }]. A tattoo's own name wins
// over the guide names, so a piece called "Grid flower" still comes back.
export function layerKind(name, trip) {
  const n = String(name || '').trim();
  if (codeIn(n)) return { kind: 'skin' };
  const L = (trip && trip.layers || []).find((x) => x.name.toLowerCase() === n.toLowerCase());
  if (L) return { kind: 'tattoo', id: L.id, ref: !!L.ref };
  if (/^skin\b/i.test(n)) return { kind: 'skin' };
  if (REFERENCE.test(n)) return { kind: 'guides' };
  return { kind: 'new' };
}

// How a canvas that came back fits the one sent: the same size, or scaled evenly (Procreate's
// canvas resize) by s. null when it was cropped or stretched, which would put ink on the wrong skin.
export function canvasFit(trip, w, h) {
  if (w === trip.W && h === trip.H) return { s: 1 };
  const sx = w / trip.W, sy = h / trip.H;
  return Math.abs(sx - sy) <= 0.005 * Math.max(sx, sy) + 1 / Math.min(trip.W, trip.H) ? { s: (sx + sy) / 2 } : null;
}

// A grid over the map's triangles (canvas pixels), to find which body triangle a point is on.
// tris: [{ tri, p: [[x, y] x 3] }].
export function mapIndex(tris, W, H, cell = 64) {
  const gw = Math.max(1, Math.ceil(W / cell)), gh = Math.max(1, Math.ceil(H / cell)), cells = Array.from({ length: gw * gh }, () => []);
  tris.forEach((e, i) => {
    const xs = e.p.map((q) => q[0]), ys = e.p.map((q) => q[1]);
    const x0 = Math.max(0, Math.floor(Math.min(...xs) / cell)), x1 = Math.min(gw - 1, Math.floor(Math.max(...xs) / cell));
    const y0 = Math.max(0, Math.floor(Math.min(...ys) / cell)), y1 = Math.min(gh - 1, Math.floor(Math.max(...ys) / cell));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) cells[y * gw + x].push(i);
  });
  return { tris, cells, gw, gh, cell };
}
// The body triangle under canvas point (x, y) and its barycentric weights, or the nearest one
// within `reach` pixels; null off the skin.
export function locate(ix, x, y, reach = 6) {
  const bary = (p) => {
    const [[x0, y0], [x1, y1], [x2, y2]] = p, d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (Math.abs(d) < 1e-12) return null;
    const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d, b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d; return [a, b, 1 - a - b];
  };
  let best = null, bd = Infinity;
  const r = Math.ceil(reach / ix.cell), cx = Math.floor(x / ix.cell), cy = Math.floor(y / ix.cell);
  for (let gy = cy - r; gy <= cy + r; gy++) for (let gx = cx - r; gx <= cx + r; gx++) {
    if (gx < 0 || gy < 0 || gx >= ix.gw || gy >= ix.gh) continue;
    for (const i of ix.cells[gy * ix.gw + gx]) {
      const w = bary(ix.tris[i].p); if (!w) continue;
      const out = Math.max(0, -Math.min(...w)); // how far outside, in weight
      if (out === 0) return { i, tri: ix.tris[i].tri, w };
      if (out < bd) { bd = out; best = { i, tri: ix.tris[i].tri, w: w.map((v) => Math.max(0, v)) }; }
    }
  }
  if (!best) return null;
  const s = best.w[0] + best.w[1] + best.w[2]; best.w = best.w.map((v) => v / s);
  // near enough: the corners' spread times the overshoot, in pixels
  const p = ix.tris[best.i].p, size = Math.max(Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), Math.hypot(p[1][0] - p[2][0], p[1][1] - p[2][1]));
  return bd * size <= reach ? best : null;
}

// How a canvas triangle (pixels) sits on the body triangle (3D): the 3D step for one pixel right
// and one pixel up on the canvas. p: [[x, y] x 3], q: [[x, y, z] x 3].
export function pixelSteps(p, q) {
  const [[x0, y0], [x1, y1], [x2, y2]] = p, det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(det) < 1e-12) return null;
  const e1 = [0, 1, 2].map((k) => q[1][k] - q[0][k]), e2 = [0, 1, 2].map((k) => q[2][k] - q[0][k]);
  // d3/dx and d3/dy from the two edges
  const dx = [0, 1, 2].map((k) => (e1[k] * (y2 - y0) - e2[k] * (y1 - y0)) / det), dy = [0, 1, 2].map((k) => (e2[k] * (x1 - x0) - e1[k] * (x2 - x0)) / det);
  return { right: dx, up: dy.map((v) => -v) };
}

// Placement for a new piece from its box on the canvas: the body point under the box's middle,
// the skin's outward normal there, the turn that puts the picture's top towards the top of the
// canvas, and its width with the picture's clear margin (UV margin) added.
// steps: pixelSteps at that point; frame(n): { right, up } of a tattoo with no turn there.
export function placeFromBox({ pos, steps, boxW, frame, margin = 0.04 }) {
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]) || 1, unit = (a) => a.map((v) => v / len(a));
  const R = steps.right, U = steps.up, n = unit(crs(R, U)), up = unit(U);
  const f = frame(n), rot = Math.atan2(-dot(up, f.right), dot(up, f.up));
  const px = (len(R) + len(U)) / 2; // body units a pixel
  return { pos, normal: n, rot, width: boxW * px / (1 - 2 * margin) };
}
