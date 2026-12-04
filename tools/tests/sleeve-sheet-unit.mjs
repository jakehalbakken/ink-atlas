// How the sleeve canvas looks (src/sleeve-sheet.js): a clean outline from a ragged limb map, the
// skin, guides and grid rows, and the rulers and words kept in the margin at real size.
import assert from 'node:assert/strict';
import * as SC from '../../src/sleeve-canvas.js';
import * as SS from '../../src/sleeve-sheet.js';

// A made-up limb map on a 175 cm body (1 unit = 100 cm): 50 cm long, reaching 12 cm to +x and 10 cm
// to -x, as a strip of triangles 1 cm tall; a ragged first 2 cm, and one thin spike out of the side.
const cm = 0.01, tris = [];
const strip = (a, b, l, r) => tris.push([[r, a], [l, a], [l, b]], [[r, a], [l, b], [r, b]]);
for (let y = 0; y < 50; y++) {
  const a = y * cm, b = (y + 1) * cm;
  if (y < 2) { strip(a, b, -3 * cm, -1 * cm); strip(a, b, 3 * cm, (y % 2 ? 6 : 9) * cm); } // torn skin at the shoulder
  else strip(a, b, -10 * cm, 12 * cm);
}
tris.push([[12 * cm, 0.3], [20 * cm, 0.302], [12 * cm, 0.304]]); // a stray triangle sticking out 8 cm
const sil = SS.silhouette(tris, { length: 0.5, cell: 0.2 * cm, cm });
assert.ok(sil.y0 >= 1.9 * cm && sil.y0 <= 2.3 * cm, `the ragged top is cut off: ${sil.y0 / cm} cm`);
assert.ok(sil.y1 >= 49.5 * cm && sil.y1 <= 50.2 * cm, `the bottom stays: ${sil.y1 / cm} cm`);
for (const y of [5, 20, 30, 45]) {
  assert.ok(Math.abs(SS.halfAt(sil, y * cm, 1) - 12 * cm) < 0.3 * cm, `+x reach at ${y} cm: ${SS.halfAt(sil, y * cm, 1) / cm}`);
  assert.ok(Math.abs(SS.halfAt(sil, y * cm, -1) - 10 * cm) < 0.3 * cm, `-x reach at ${y} cm`);
}
assert.ok(sil.max < 12.5 * cm, 'the spike does not widen the canvas');
// the edge of a real map wobbles where the bones hand over and round the bent elbow: a notch 3 cm
// deep over 5 cm (the armpit) and a 2.5 cm bulge over 4 cm (the elbow) come out as calm curves
const wob = [];
for (let y = 0; y < 50; y++) {
  const a = y * cm, b = (y + 1) * cm, l = y >= 6 && y < 11 ? -7 * cm : -10 * cm, r = y >= 21 && y < 25 ? 14.5 * cm : 12 * cm;
  wob.push([[r, a], [l, a], [l, b]], [[r, a], [l, b], [r, b]]);
}
const ws = SS.silhouette(wob, { length: 0.5, cell: 0.2 * cm, cm });
let notch = Infinity, bulge = 0, steep = 0;
for (let y = 1; y < 49; y += 0.2) {
  notch = Math.min(notch, SS.halfAt(ws, y * cm, -1)); bulge = Math.max(bulge, SS.halfAt(ws, y * cm, 1));
  for (const sd of [1, -1]) steep = Math.max(steep, Math.abs(SS.halfAt(ws, (y + 1) * cm, sd) - SS.halfAt(ws, y * cm, sd)));
}
assert.ok(notch > 8 * cm, 'the notch is softened: ' + notch / cm);
assert.ok(bulge < 13.6 * cm, 'the bulge is softened: ' + bulge / cm);
assert.ok(steep < 0.8 * cm, 'no edge turns faster than 8 mm a cm: ' + steep / cm);
assert.ok(Math.abs(SS.halfAt(ws, 40 * cm, 1) - 12 * cm) < 0.2 * cm && Math.abs(SS.halfAt(ws, 40 * cm, -1) - 10 * cm) < 0.2 * cm, 'away from them the reach is true');

// the canvas: 140 pixels an inch keeps it small for the test
const lay = SC.sleeveLayout({ half: sil.max, length: sil.y1 - sil.y0, heightCm: 175, y0: sil.y0, maxPpi: 60 });
const g = SS.sheetGeom(lay, sil), { W, H } = g;
assert.equal(g.top, lay.pad); assert.ok(Math.abs(g.bot - (lay.pad + (sil.y1 - sil.y0) * lay.ppu)) < 1e-6);
assert.ok(Math.abs(g.hl[Math.round(H / 2)] - 12 * cm * lay.ppu) < 0.5 * cm * lay.ppu, '+x on the map is to the left, seen from the outside');
const all = (fn) => { const out = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y += 64) { const h = Math.min(64, H - y); out.set(fn(y, h), y * W * 4); } return out; };
const at = (px, x, y) => px.subarray((y * W + x) * 4, (y * W + x) * 4 + 4);
const midY = Math.round((g.top + g.bot) / 2);

// skin: full in the middle, nothing in the margin, a soft edge, darker towards the inside edges
const skin = all((y, h) => SS.skinRows(g, y, h, [200, 160, 130]));
assert.deepEqual(Array.from(at(skin, Math.round(g.cx), midY)), [200, 160, 130, 255]);
assert.equal(at(skin, 2, midY)[3], 0, 'margin clear'); assert.equal(at(skin, Math.round(g.cx), Math.round(g.top) - 3)[3], 0, 'nothing above the cut');
const edgeX = Math.floor(g.cx - g.hl[midY]); assert.ok(at(skin, edgeX, midY)[3] > 0 && at(skin, edgeX, midY)[3] < 255 || at(skin, edgeX + 1, midY)[3] === 255, 'soft edge');
assert.ok(at(skin, edgeX + 2, midY)[0] < 200 * 0.93, 'a little darker at the inside edge');
// guides: the outline on the edge, the dashed outside line in the middle, nothing deep in the margin
const guides = all((y, h) => SS.guideRows(g, y, h, midY));
let edgeA = 0; for (let x = edgeX - 2; x <= edgeX + 2; x++) edgeA = Math.max(edgeA, at(guides, x, midY - 7)[3]);
assert.ok(edgeA > 100, 'outline ' + edgeA);
let mid = 0, midAt = 0; for (let y = Math.round(g.top); y < g.bot; y++) if (at(guides, Math.floor(g.cx), y)[3] > mid) { mid = at(guides, Math.floor(g.cx), y)[3]; midAt = y; }
assert.ok(mid > 100, 'the outside line');
let joint = 0; for (let x = Math.round(g.cx - 40); x < g.cx + 40; x++) joint = Math.max(joint, at(guides, x, midY)[3]);
assert.ok(joint > 100, 'the joint line');
assert.equal(at(guides, 2, midY)[3], 0); assert.deepEqual(Array.from(at(guides, Math.floor(g.cx), midAt)).slice(0, 3), SS.GUIDE_RGB, 'guides in their blue');
// grid: faint lines on the skin only, firmer every 5 cm
const grid = all((y, h) => SS.gridRows(g, y, h));
assert.equal(at(grid, 2, midY)[3], 0, 'grid only on the skin');
const gy = Math.round(g.top + 5 * g.cmPx), g1 = Math.round(g.top + 1 * g.cmPx), gx = Math.round(g.cx + 2.5 * g.mm);
assert.ok(at(grid, gx, gy)[3] > at(grid, gx, g1)[3] && at(grid, gx, g1)[3] > 0, 'every 5 cm firmer than every 1 cm');
assert.equal(at(grid, gx, Math.round(g.top + 0.5 * g.cmPx))[3], 0, 'clear between lines');

// rulers and words: inside the canvas and off the skin, at real size
const marks = SS.sheetMarks(g, { title: 'Left arm, shoulder to wrist, at real size', sides: ['Front', 'Back'], joint: 'Elbow', jointY: midY, note: 'Seen from the outside.' });
for (const l of marks.lines) for (const [x, y] of [[l.x0, l.y0], [l.x1, l.y1]]) assert.ok(x >= 0 && x <= W && y >= 0 && y <= H, 'ruler line on the canvas');
const onSkin = (x, y) => y > g.top + 1 && y < g.bot - 1 && x > g.cx - g.hl[Math.round(y)] + 1 && x < g.cx + g.hr[Math.round(y)] - 1;
assert.ok(marks.lines.every((l) => !onSkin(l.x0, l.y0) && !onSkin(l.x1, l.y1)), 'rulers stay off the skin');
const words = marks.texts.map((t) => t.t);
for (const w of ['Left arm, shoulder to wrist, at real size', 'Outside', 'Front', 'Back', 'Inside', 'Elbow', '0 cm', '0 in', '1', 'Seen from the outside.']) assert.ok(words.includes(w), w);
assert.ok(marks.texts.every((t) => t.x >= 0 && t.x <= W && t.y >= 0 && t.y <= H), 'words on the canvas');
// a centimetre on the left ruler is a centimetre at the file's resolution
const cmTicks = marks.lines.filter((l) => l.y0 === l.y1 && l.x0 < g.cx && Math.abs(l.x0 - l.x1 - 6 * g.mm) < 1e-6).map((l) => l.y0);
assert.ok(cmTicks.length >= 45, 'a long tick every cm down the left: ' + cmTicks.length);
assert.ok(Math.abs(cmTicks[1] - cmTicks[0] - lay.ppi / 2.54) < 1e-6, 'a cm apart');
const inTicks = marks.lines.filter((l) => l.y0 === l.y1 && l.x0 > g.cx && Math.abs(l.x1 - l.x0 - 6 * g.mm) < 1e-6).map((l) => l.y0);
assert.ok(Math.abs(inTicks[1] - inTicks[0] - lay.ppi) < 1e-6, 'an inch apart on the right');
console.log('sleeve-sheet-unit ok');
