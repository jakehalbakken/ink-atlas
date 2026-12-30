// The stencil sheet's maths: paper, what fits, turning, room for more, splitting over sheets at real
// size, the ruler's corner, and the correction for a printer that prints off size.
import assert from 'node:assert/strict';
import * as S from '../../src/sheet-layout.js';
const near = (a, b, e = 1e-6, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`);
const set = S.cleanSetup(null);
assert.deepEqual([set.paper, set.edge, set.mirror, set.ruler], ['letter', 5, true, true]);
{ // damaged settings never stick
  const c = S.cleanSetup({ paper: 'x', custom: { w: 'a', h: 9e9 }, edge: -3, mirror: false, cal: { letter: { kx: 3, ky: 1 }, a4: { kx: 1.02, ky: 0.99 }, zz: { kx: 1, ky: 1 } }, weight: 'b' });
  assert.equal(c.paper, 'letter'); assert.equal(c.edge, 5); assert.equal(c.mirror, false); near(c.custom.w, 215.9); near(c.custom.h, 279.4); assert.deepEqual(Object.keys(c.cal), ['a4']); assert.equal(c.weight, 0);
  assert.deepEqual(S.cleanSetup(JSON.parse(JSON.stringify(c))), c, 'cleaning twice changes nothing');
}
const A = S.usable(set); near(A.w, 205.9); near(A.h, 269.4); near(A.x, 5);
{ // a printer that comes out small leaves less to use; one that comes out big never prints past the paper
  const s = { ...set, cal: { letter: { kx: 1.05, ky: 0.95 } } }, u = S.usable(s); near(u.w, 205.9 / 1.05); near(u.h, 269.4); near(u.x + u.w / 2, 215.9 / 2);
}
const it = { w: 100, h: 60, ink: [0, 0, 1, 1], x: 50, y: 50, deg: 0 };
{ const b = S.boxOf(it); near(b.x, 0); near(b.y, 20); near(b.w, 100); const t = S.boxOf({ ...it, deg: 90 }); near(t.w, 60); near(t.h, 100); near(t.x, 20); near(t.y, 0); }
{ // empty space round the lines doesn't count, and mirroring moves the lines to the other side
  const p = { ...it, ink: [0.1, 0, 0.5, 1] }, b = S.boxOf(p), m = S.boxOf(p, true); near(b.x, 10); near(b.w, 40); near(m.x, 50); near(m.w, 40);
}
{ const o = S.past({ x: 0, y: 10, w: 100, h: 300 }, A); assert.equal(o.ok, false); near(o.left, 5); near(o.top, 0); near(o.bottom, 310 - 274.4); near(o.right, 0); assert.equal(S.past(A, A).ok, true); }
assert.equal(S.canFit(it, A), 'here'); assert.equal(S.canFit({ ...it, w: 250, h: 60 }, A), 'turned'); assert.equal(S.canFit({ ...it, w: 300, h: 60 }, A), null);
{ const m = S.moveIn({ ...it, x: 0, y: 0 }, A); const b = S.boxOf({ ...it, ...m }); near(b.x, 5); near(b.y, 5); const c = S.centred({ ...it, ink: [0, 0, 0.5, 1] }, A), d = S.boxOf({ ...it, ink: [0, 0, 0.5, 1], ...c }); near(d.x + d.w / 2, 215.9 / 2); near(d.y + d.h / 2, 279.4 / 2); }
{ // copies fill the sheet with none on top of another, then there is no room
  const on = []; for (;;) { const r = S.findRoom({ ...it, x: 0, y: 0 }, on, A, true); if (!r) break; on.push({ ...it, ...r }); assert.ok(on.length < 40); }
  assert.ok(on.length >= 8, 'eight or more 10 x 6 cm stencils on a Letter sheet: ' + on.length);
  const bs = on.map((o) => S.boxOf(o, true)); for (let i = 0; i < bs.length; i++) { assert.ok(S.past(bs[i], A).ok); for (let j = 0; j < i; j++) assert.ok(!S.overlaps(bs[i], bs[j], 3.9), i + ' on ' + j); }
  const r = S.arrange(on, A, true); assert.ok(r && r.length === on.length); const cs = r.map((p, i) => S.boxOf({ ...on[i], ...p }, true)); for (let i = 0; i < cs.length; i++) for (let j = 0; j < i; j++) assert.ok(!S.overlaps(cs[i], cs[j], 3.9));
  assert.equal(S.findRoom({ ...it, w: 400, h: 400 }, [], A), null);
}
{ const c = S.catchMiddle({ ...it, x: 109, y: 100 }, A, false, 2); near(c.x, 107.95); near(c.y, 100); assert.deepEqual([c.h, c.v], [true, false]); }
assert.equal(S.catchTurn(92), 90); assert.equal(S.catchTurn(357), 0); assert.equal(S.catchTurn(-44), 315); near(S.catchTurn(70), 70);
{ // split at real size: every part of the art is on a page, joins overlap by 10 mm, nothing past the area
  for (const big of [{ w: 420, h: 100 }, { w: 90, h: 600 }, { w: 380, h: 500 }, { w: 330, h: 320, ink: [0.1, 0.1, 0.9, 0.9] }]) for (const mirror of [false, true]) {
    const p = { ...it, ...big }, L = S.splitOver(p, A, mirror); assert.ok(L && L.pages.length === L.cols * L.rows && L.pages.length > 1, JSON.stringify(big));
    const seen = [];
    for (const pg of L.pages) { assert.ok(S.past(pg.clip, A).ok, 'inside'); const b = S.boxOf({ ...p, x: pg.x, y: pg.y }, mirror, L.deg); seen.push({ x: pg.clip.x - b.x, y: pg.clip.y - b.y, w: pg.clip.w, h: pg.clip.h, W: b.w, H: b.h }); }
    const { W, H } = seen[0]; near(Math.min(...seen.map((s) => s.x)), 0, 1e-6); near(Math.max(...seen.map((s) => s.x + s.w)), W, 1e-6); near(Math.max(...seen.map((s) => s.y + s.h)), H, 1e-6);
    if (L.cols > 1) near(seen[0].x + seen[0].w - seen[1].x, 10, 1e-6, 'overlap');
    // the same join sits at the same place in the art on both pages
    if (L.cols > 1) { const j = (i) => L.pages[i].joins.find((q) => q.axis === 'x').at - L.pages[i].clip.x + seen[i].x; near(j(0), j(1), 1e-6, 'join'); }
  }
  assert.equal(S.splitOver({ ...it, w: 420, h: 100 }, A, true).pages.length, 2, 'a 42 cm band takes two sheets');
}
{ const e = S.rulerSpot([], A); assert.ok(e.up && e.bottom && !e.right); const k = S.rulerSpot([{ x: 5, y: 200, w: 60, h: 74 }], A); assert.ok(k.up && k.right);
  assert.equal(S.rulerSpot([A], A), null); const bar = S.rulerSpot([{ x: 5, y: 20, w: 205, h: 240 }], A); assert.ok(bar && !bar.up); }
{ assert.deepEqual(S.checkLines(set), { across: 7, down: 8 }); const s = S.checkLines({ ...set, paper: 'small' }); assert.deepEqual(s, { across: 2, down: 4 }); }
{ const k = S.correctionFrom(6, 5.9); assert.ok(k.ok); near(k.k, 1.0169); assert.equal(S.correctionFrom(6, 6).k, 1); assert.equal(S.correctionFrom(6, 5).why, 'small'); assert.equal(S.correctionFrom(6, 7).why, 'big'); assert.equal(S.correctionFrom(6, 0).ok, false); }
console.log('PASS sheet layout: paper, fit, turn, room, split at real size, ruler, correction');
import { thickenLines, lineBounds, stencilInk } from '../../src/stencil.js';
{ const w = 40, h = 20, l = new Uint8Array(w * h); for (let y = 0; y < h; y++) l[y * w + 10] = 1;
  assert.equal(thickenLines(l, w, h, 0.2), l); const t = thickenLines(l, w, h, 2), row = [...t.subarray(5 * w, 6 * w)].map((v, x) => (v ? x : -1)).filter((x) => x >= 0); assert.deepEqual(row, [8, 9, 10, 11, 12]); assert.equal(t[0], 0, 'the edge of the picture is not a line'); assert.equal(t[w - 1], 0);
  assert.deepEqual(lineBounds(t, w, h), [8 / 40, 0, 13 / 40, 1]); assert.equal(lineBounds(new Uint8Array(9), 3, 3), null);
  const c = stencilInk(l, w, h, [9, 8, 7]); assert.deepEqual([...c.subarray(40, 44)], [9, 8, 7, 255]); assert.equal(c[3], 0); }
console.log('PASS heavier lines, bounds and ink');
