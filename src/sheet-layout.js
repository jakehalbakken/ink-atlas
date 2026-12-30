// The stencil sheet's maths: real paper in millimetres, where each stencil sits on it, what the
// printer can't reach, how a piece too big for one sheet is split, and the correction for a printer
// that prints a little off size. Pure, so it can be tested without a browser. A stencil is never
// scaled to fit: the size on paper is the size on the body, and what doesn't fit is said instead.
//
// A piece on the sheet: { w, h } its picture in mm, ink: [x0, y0, x1, y1] the part of that picture
// with lines in it (0..1), x, y its middle on the paper in mm from the top left, deg how far it is
// turned as you look at the paper. mirror flips each picture left to right about its own middle.
import { PAPERS, OVERLAP_MM, tileCount, defaultCuts, spans } from './print-profiles.js';

// Letter and A4 are the sheets of Phomemo's M08F and TP81 (203 dots per inch, its own product
// pages), and 80 mm is the paper of its small TP31, sold as 3.15 x 5.24 in sheets.
export const SHEETS = Object.freeze({
  letter: { name: 'Letter', w: PAPERS.letter.w, h: PAPERS.letter.h },
  a4: { name: 'A4', w: PAPERS.a4.w, h: PAPERS.a4.h },
  small: { name: 'Small', w: 80, h: 133 },
  custom: { name: 'Custom' },
});
export const SHEET_ORDER = ['letter', 'a4', 'small', 'custom'];
export const PRINTER_DPI = 203; // the dots Phomemo's stencil printers print with
export const EDGE_MM = 5;       // Phomemo's own guide says to leave 3 to 5 mm clear round the design
export const GAP_MM = 4;        // room kept between two stencils set side by side
const JOIN_MM = 6;              // room for the crosses at a join, either side of the art
const MAX_OFF = 0.12;           // more than this off size is a setting, not a printer's drift

// want / got at the furthest off a correction may be, either way
const okScale = (k) => +k >= 1 / (1 + MAX_OFF) - 1e-3 && +k <= 1 / (1 - MAX_OFF) + 1e-3;
const num = (v, lo, hi, d) => (Number.isFinite(+v) && +v >= lo && +v <= hi ? +v : d);
// What is kept on the device, made safe: an unknown or damaged choice falls back to the usual one.
export function cleanSetup(s) {
  const o = s && typeof s === 'object' ? s : {}, c = o.custom && typeof o.custom === 'object' ? o.custom : {}, cal = {};
  for (const [k, v] of Object.entries(o.cal && typeof o.cal === 'object' ? o.cal : {})) if (SHEETS[k] && v && okScale(v.kx) && okScale(v.ky)) cal[k] = { kx: +v.kx, ky: +v.ky };
  return { paper: SHEETS[o.paper] ? o.paper : 'letter', custom: { w: num(c.w, 40, 450, 215.9), h: num(c.h, 40, 600, 279.4) }, edge: num(o.edge, 0, 25, EDGE_MM), mirror: o.mirror !== false, ruler: o.ruler !== false, detail: num(o.detail, 0, 1, 0.5), weight: num(o.weight, 0, 1, 0), cal };
}
export function sheetOf(setup) { const s = SHEETS[setup.paper] || SHEETS.letter; return setup.paper === 'custom' ? { ...setup.custom } : { w: s.w, h: s.h }; }
export const correctionOf = (setup) => (setup.cal && setup.cal[setup.paper]) || { kx: 1, ky: 1 };

// The part of the sheet that can be printed on, in real millimetres. A printer that comes out small
// is sent a bigger picture (k over 1), so less of the sheet is left to use; one that comes out big
// still can't print past the paper.
export function usable(setup) {
  const p = sheetOf(setup), { kx, ky } = correctionOf(setup), e = setup.edge;
  const w = Math.max(10, (p.w - 2 * e) / Math.max(1, kx)), h = Math.max(10, (p.h - 2 * e) / Math.max(1, ky));
  return { x: (p.w - w) / 2, y: (p.h - h) / 2, w, h };
}

// The box round a piece's lines on the paper, once mirrored and turned.
export function boxOf(it, mirror = false, deg = it.deg || 0) {
  const [a0, b0, a1, b1] = it.ink || [0, 0, 1, 1], xs = mirror ? [1 - a1, 1 - a0] : [a0, a1];
  const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const u of xs) for (const v of [b0, b1]) { const x = (u - 0.5) * it.w, y = (v - 0.5) * it.h, X = x * c - y * s, Y = x * s + y * c; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  return { x: (it.x || 0) + x0, y: (it.y || 0) + y0, w: x1 - x0, h: y1 - y0 };
}
// How far a box runs past the area on each side, in mm; ok when it is all inside.
export function past(box, area) {
  const o = { left: area.x - box.x, top: area.y - box.y, right: box.x + box.w - area.x - area.w, bottom: box.y + box.h - area.y - area.h };
  for (const k of Object.keys(o)) o[k] = o[k] > 0.05 ? o[k] : 0;
  return { ...o, ok: !(o.left || o.top || o.right || o.bottom), most: Math.max(o.left, o.top, o.right, o.bottom) };
}
export const fitsAt = (it, area, mirror, deg) => { const b = boxOf(it, mirror, deg); return b.w <= area.w + 0.05 && b.h <= area.h + 0.05; };
// Can it go on this sheet at its real size? 'here' as it is turned now, 'turned' a quarter turn on, or null.
export function canFit(it, area, mirror) { return fitsAt(it, area, mirror, it.deg || 0) ? 'here' : fitsAt(it, area, mirror, (it.deg || 0) + 90) ? 'turned' : null; }

// The middle that keeps a piece's lines inside the area, moved as little as possible (or centred
// along a side it is too long for).
export function moveIn(it, area, mirror) {
  const b = boxOf(it, mirror), put = (at, len, a, size) => (len > size ? a + (size - len) / 2 : Math.min(Math.max(at, a), a + size - len));
  return { x: it.x + put(b.x, b.w, area.x, area.w) - b.x, y: it.y + put(b.y, b.h, area.y, area.h) - b.y };
}
export function centred(it, area, mirror) { const b = boxOf(it, mirror); return { x: it.x + area.x + area.w / 2 - b.x - b.w / 2, y: it.y + area.y + area.h / 2 - b.y - b.h / 2 }; }
export const overlaps = (a, b, gap = 0) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

// A free place for a new piece beside what is already there: as it is turned, then a quarter turn on.
// Tried from the top left in rows, touching the edges of what is there. null when there is no room.
export function findRoom(it, others, area, mirror, gap = GAP_MM) {
  const taken = others.map((o) => boxOf(o, mirror));
  for (const deg of [it.deg || 0, (it.deg || 0) + 90]) {
    const b = boxOf({ ...it, x: 0, y: 0 }, mirror, deg); if (b.w > area.w + 0.05 || b.h > area.h + 0.05) continue;
    const xs = [area.x, ...taken.map((t) => t.x + t.w + gap + 0.01)], ys = [area.y, ...taken.map((t) => t.y + t.h + gap + 0.01)];
    for (const y of ys.sort((p, q) => p - q)) for (const x of xs.sort((p, q) => p - q)) {
      const at = { x, y, w: b.w, h: b.h }; if (!past(at, area).ok || taken.some((t) => overlaps(at, t, gap))) continue;
      return { x: x - b.x, y: y - b.y, deg: ((deg % 360) + 360) % 360 };
    }
  }
  return null;
}
// Everything set out again: the biggest first, each in the first free place. Returns the places in the
// order given, or null when they don't all fit.
export function arrange(items, area, mirror, gap = GAP_MM) {
  const order = items.map((it, i) => ({ it, i, a: boxOf(it, mirror).w * boxOf(it, mirror).h })).sort((p, q) => q.a - p.a), done = [], out = [];
  for (const { it, i } of order) { const r = findRoom(it, done, area, mirror, gap); if (!r) return null; done.push({ ...it, ...r }); out[i] = r; }
  // the block as a whole goes in the middle of the sheet
  const bs = done.map((d) => boxOf(d, mirror)), x0 = Math.min(...bs.map((b) => b.x)), x1 = Math.max(...bs.map((b) => b.x + b.w)), y0 = Math.min(...bs.map((b) => b.y)), y1 = Math.max(...bs.map((b) => b.y + b.h));
  const dx = area.x + area.w / 2 - (x0 + x1) / 2, dy = area.y + area.h / 2 - (y0 + y1) / 2;
  return out.map((r) => ({ ...r, x: r.x + dx, y: r.y + dy }));
}

// Dragging: the middle of the lines catches on the middle of the sheet, within `near` mm.
export function catchMiddle(it, area, mirror, near) {
  const b = boxOf(it, mirror), dx = area.x + area.w / 2 - b.x - b.w / 2, dy = area.y + area.h / 2 - b.y - b.h / 2, h = Math.abs(dx) <= near, v = Math.abs(dy) <= near;
  return { x: it.x + (h ? dx : 0), y: it.y + (v ? dy : 0), h, v };
}
// Turning by hand catches on every eighth of a turn.
export function catchTurn(deg, near = 4) { const d = ((deg % 360) + 360) % 360, s = Math.round(d / 45) * 45; return Math.abs(d - s) <= near ? s % 360 : d; }

// A piece too big for one sheet, over as many as it takes at real size: upright or a quarter turn on,
// whichever needs fewer, 10 mm of overlap at each join. Each page says where the piece's middle goes
// (off the paper is fine), what part of the page it may draw in, and where the joins are.
export function splitOver(it, area, mirror, o = OVERLAP_MM) {
  let best = null;
  for (const deg of [0, 90]) {
    const b = boxOf({ ...it, x: 0, y: 0 }, mirror, deg);
    const plan = (jx, jy) => { const w = area.w - (jy ? 2 * JOIN_MM : 0), h = area.h - (jx ? 2 * JOIN_MM : 0); return { w, h, nx: tileCount(b.w, w, o), ny: tileCount(b.h, h, o) }; };
    let p = plan(false, false); p = plan(p.nx > 1, p.ny > 1); p = plan(p.nx > 1, p.ny > 1);
    if (!isFinite(p.nx * p.ny)) continue;
    if (!best || p.nx * p.ny < best.p.nx * best.p.ny) best = { deg, b, p };
  }
  if (!best) return null;
  const { deg, b, p } = best, cx = defaultCuts(b.w, p.nx, o), cy = defaultCuts(b.h, p.ny, o), pages = [];
  spans(cy, b.h, o).forEach(([y0, y1], row) => spans(cx, b.w, o).forEach(([x0, x1], col) => {
    const w = x1 - x0, h = y1 - y0, px = area.x + (area.w - w) / 2, py = area.y + (area.h - h) / 2;
    pages.push({ row, col, deg, x: px - x0 - b.x, y: py - y0 - b.y, clip: { x: px, y: py, w, h },
      joins: [...cx.filter((c) => c > x0 && c < x1).map((c) => ({ axis: 'x', at: px + c - x0 })), ...cy.filter((c) => c > y0 && c < y1).map((c) => ({ axis: 'y', at: py + c - y0 }))] });
  }));
  return { deg, cols: p.nx, rows: p.ny, overlap: o, pages };
}

// Where the 2 in ruler goes: an L in a corner of the printable area that no stencil covers, or only
// its bottom bar along an edge, or nowhere. Boxes are the stencils on this page.
export function rulerSpot(boxes, area, len = 50.8, deep = 8) {
  const free = (r) => !boxes.some((b) => overlaps(r, b, 1.5));
  if (area.w < len + 2 || area.h < deep + 2) return null;
  const R = area.x + area.w, B = area.y + area.h, spots = [];
  if (area.h >= len + 2) for (const [right, bottom] of [[false, true], [true, true], [false, false], [true, false]]) {
    const flat = { x: right ? R - len : area.x, y: bottom ? B - deep : area.y, w: len, h: deep }, up = { x: right ? R - deep : area.x, y: bottom ? B - len : area.y, w: deep, h: len };
    spots.push({ right, bottom, flat, up });
  }
  const both = spots.find((s) => free(s.flat) && free(s.up)); if (both) return both;
  for (const bottom of [true, false]) for (const right of [false, true]) { const flat = { x: right ? R - len : area.x, y: bottom ? B - deep : area.y, w: len, h: deep }; if (free(flat)) return { right, bottom, flat, up: null }; }
  return null;
}

// The size check: how long its two lines are on this sheet, in inches, whole and as long as fits.
export function checkLines(setup) {
  const p = sheetOf(setup), e = Math.max(setup.edge, 3), most = (mm) => Math.max(1, Math.min(8, Math.floor((mm - 2 * e - 6) / 25.4)));
  return { across: most(p.w), down: most(p.h) };
}
// From what the ruler says to the correction. A line that should be `want` and measures `got` makes
// everything be sent want / got as big. Further off than a printer drifts means a setting is on.
export function correctionFrom(want, got) {
  if (!(want > 0) || !(got > 0)) return { ok: false, why: 'none' };
  const k = want / got; if (Math.abs(got / want - 1) > MAX_OFF) return { ok: false, why: got < want ? 'small' : 'big', k };
  return { ok: true, k: Math.abs(k - 1) < 0.0015 ? 1 : Math.round(k * 10000) / 10000 };
}
