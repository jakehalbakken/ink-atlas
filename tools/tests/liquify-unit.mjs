// Liquify maths (src/liquify.js, and its place inside the warp in src/ink-warp.js): a flat field is not
// kept, a saved one is cleaned, Push moves the drawing with the brush, Twirl turns the way it says on
// the skin and in a picture, Pinch and Expand go in and out, Put back takes it home, the warp carries
// the field (key, bounds, regrid and the grid tools keep it), and a picture follows the brush in Clean
// up with no tears, holds still outside a selection and comes back with Put back.
import assert from 'node:assert/strict';
import { LIQ_M, zeroLiquify, cleanLiquify, isFlatLiquify, liquifyFn, gridBase, skinDab, liquifyAmount, liquifyKey, reframeLiquify, pixelField, fieldFlat, fieldAt, pixelDab, renderField, dabsAlong } from '../../src/liquify.js';
import { identityWarp, cleanWarp, warpFn, gridFn, warpKey, hasWarp, warpBounds, regrid, movePoint, describeWarp, isIdentity, reframeWarp, renderWarp } from '../../src/ink-warp.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) < e, `${m} ${a} vs ${b}`);
const idBase = (s, t) => [s, t];
const P = gridBase(idBase);

// flat and cleaning
assert.ok(isFlatLiquify(zeroLiquify())); assert.equal(cleanLiquify(zeroLiquify()), null);
assert.equal(cleanLiquify({ m: 33, d: [1] }), null); assert.equal(cleanLiquify({ m: 3, d: new Array(18).fill(0.1) }), null);
assert.equal(cleanLiquify({ m: LIQ_M, d: new Array(LIQ_M * LIQ_M * 2).fill(NaN) }), null);
{ const d = new Array(LIQ_M * LIQ_M * 2).fill(0); d[10] = 9; d[11] = 0.123456; const c = cleanLiquify({ m: LIQ_M, d }); assert.equal(c.d[10], 1.5); assert.equal(c.d[11], 0.1235); }
// a zero field moves nothing anywhere
{ const f = liquifyFn(zeroLiquify()); for (const [s, t] of [[0, 0], [0.3, 0.7], [1, 1]]) { const [x, y] = f(s, t); assert.equal(x, 0); assert.equal(y, 0); } }

// Push: the drawing under the brush goes with it, the far side stays put
let l = null;
{ let c = [0.5, 0.5]; for (let i = 0; i < 10; i++) { const n = [c[0] + 0.01, c[1]]; l = skinDab(l, P, 'push', n, 0.2, 1, { move: [0.01, 0] }); c = n; } }
{ const f = liquifyFn(l); assert.ok(f(0.5, 0.5)[0] > 0.05, 'middle pushed right'); near(f(0.5, 0.5)[1], 0, 1e-3, 'not up or down'); near(f(0.05, 0.05)[0], 0, 1e-9, 'corner still'); }
assert.ok(liquifyAmount(l) > 0.05 && liquifyKey(l).startsWith('L33:'));
// Put back takes it home
{ let r = l; for (let i = 0; i < 80; i++) r = skinDab(r, P, 'restore', [0.55, 0.5], 0.3, 1); assert.ok(liquifyAmount(r) < 0.002, 'put back ' + liquifyAmount(r)); }
// Pinch pulls in, Expand pushes out
{ const p = skinDab(null, P, 'pinch', [0.5, 0.5], 0.3, 1), e = skinDab(null, P, 'expand', [0.5, 0.5], 0.3, 1);
  assert.ok(liquifyFn(p)(0.6, 0.5)[0] < 0 && liquifyFn(e)(0.6, 0.5)[0] > 0); }
// Twirl right turns clockwise on screen (y down): a point right of the middle goes down
{ const tw = skinDab(null, P, 'twirlR', [0.5, 0.5], 0.3, 1), [, dy] = liquifyFn(tw)(0.6, 0.5); assert.ok(dy > 0, 'right twirl clockwise');
  const tl = skinDab(null, P, 'twirlL', [0.5, 0.5], 0.3, 1); assert.ok(liquifyFn(tl)(0.6, 0.5)[1] < 0);
  const ts = skinDab(null, P, 'twirlR', [0.5, 0.5], 0.3, 1, { sign: -1 }); assert.ok(liquifyFn(ts)(0.6, 0.5)[1] < 0, 'mirrored view turns back'); }
// round on the skin: a wide frame's brush reaches less far across (in frame units)
{ const wide = skinDab(null, P, 'pinch', [0.5, 0.5], 0.2, 1, { aspect: 2 }), f = liquifyFn(wide);
  assert.ok(Math.abs(f(0.5, 0.65)[1]) > 1e-4 && Math.abs(f(0.8, 0.5)[0]) < 1e-9, 'brush round in real size'); }
// nothing to do changes nothing
assert.equal(skinDab(null, P, 'push', [5, 5], 0.2, 1, { move: [0.1, 0] }), null);

// inside the warp
{ const w = { ...identityWarp(3), l: cleanLiquify(l) };
  assert.ok(hasWarp({ warp: w }) && !isIdentity(w)); const c = cleanWarp(w); assert.ok(c && c.l && c.l.m === LIQ_M, 'kept through cleaning');
  assert.equal(cleanWarp({ ...identityWarp(3), l: zeroLiquify() }), null, 'flat liquify on a flat grid is no warp');
  assert.ok(warpKey(c).includes('L33:'), 'key changes'); assert.notEqual(warpKey(c), warpKey({ ...c, l: null }));
  const [x, y] = warpFn(c)(0.5, 0.5), [gx, gy] = gridFn(c)(0.5, 0.5), [lx, ly] = liquifyFn(c.l)(0.5, 0.5); near(x, gx + lx, 1e-12); near(y, gy + ly, 1e-12);
  const b = warpBounds(c); assert.ok(b[2] >= 1 && b[0] <= 0.001, 'box covers it');
  assert.ok(regrid(c, 5).l && movePoint(c, 4, 0.5, 0.4).l, 'grid tools keep it');
  assert.ok(/./.test(describeWarp(c)));
  const r = reframeWarp(c, [0, 0, 1, 1]); if (r) { const [a1, b1] = warpFn(r)(0.5, 0.5); near(a1, x, 2e-3, 'reframe same'); near(b1, y, 2e-3); } }
// reframing to a padded picture keeps the drawing where it was
{ const w = { ...identityWarp(3), l: cleanLiquify(l) }, box = [-0.25, 0, 1.5, 1], full = warpFn(w);
  const l2 = reframeLiquify(w.l, box, full, idBase), f2 = liquifyFn(l2);
  for (const s of [0.2, 0.5, 0.8]) { const ns = (s - box[0]) / box[2], [ox] = full(s, 0.5), [dx] = f2(ns, 0.5); near(ns + dx, (ox - box[0]) / box[2], 0.01, 'padded ' + s); } }

// ---------- Clean up ----------
const W = 120, H = 80, src = new Uint8ClampedArray(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; const ink = x >= 40 && x < 50; src[o] = src[o + 1] = src[o + 2] = ink ? 0 : 255; src[o + 3] = ink ? 255 : 0; }
const inkAt = (img, x, y) => img[(y * W + x) * 4 + 3] > 128;
assert.ok(fieldFlat(pixelField(W, H)) && pixelField(W, H).cell === 1);
{ const F = pixelField(W, H), r = 20; let a = [45, 40];
  for (let i = 0; i < 20; i++) { const b = [a[0] + 1, 40]; pixelDab(F, 'push', b[0], b[1], r, 1, { move: [1, 0] }); a = b; }
  assert.ok(!fieldFlat(F)); const out = new Uint8ClampedArray(src.length); renderField(src, F, out, [0, 0, W, H]);
  assert.ok(inkAt(out, 54, 40), 'bar pushed right in the middle'); assert.ok(inkAt(out, 45, 2) && !inkAt(out, 54, 2), 'top of the bar stays');
  // no tears: every row through the middle still has ink in one run
  for (let y = 25; y <= 55; y++) { let runs = 0, prev = false; for (let x = 0; x < W; x++) { const v = inkAt(out, x, y); if (v && !prev) runs++; prev = v; } assert.equal(runs, 1, 'row ' + y); }
  // put back brings the picture home
  for (let i = 0; i < 120; i++) pixelDab(F, 'restore', 50, 40, 30, 1);
  const back = new Uint8ClampedArray(src.length); renderField(src, F, back, [0, 0, W, H]);
  let diff = 0; for (let n = 3; n < src.length; n += 4) diff += Math.abs(back[n] - src[n]) > 128; assert.ok(diff < 20, 'put back ' + diff); }
// a selection holds the rest still
{ const F = pixelField(W, H), mask = new Uint8Array(W * H); for (let y = 0; y < 40; y++) for (let x = 0; x < W; x++) mask[y * W + x] = 255;
  for (let i = 0; i < 20; i++) pixelDab(F, 'push', 46 + i, 40, 20, 1, { move: [1, 0], mask });
  const [bx] = fieldAt(F, 45, 50); assert.equal(bx, 0, 'below the selection still'); assert.ok(fieldAt(F, 50, 35)[0] < 0, 'inside moves'); }
// twirl and pinch read from the right places; a big picture uses a coarser field
{ const F = pixelField(W, H); pixelDab(F, 'pinch', 60, 40, 20, 1); assert.ok(fieldAt(F, 70, 40)[0] > 0, 'pinch reads from further out');
  const E = pixelField(W, H); pixelDab(E, 'expand', 60, 40, 20, 1); assert.ok(fieldAt(E, 70, 40)[0] < 0, 'expand reads from nearer');
  const T = pixelField(W, H); pixelDab(T, 'twirlR', 60, 40, 20, 1); assert.ok(fieldAt(T, 70, 40)[1] < 0, 'right twirl reads from above, so it turns clockwise');
  const big = pixelField(1600, 1200); assert.ok(big.cell === 4 && big.gw <= 402);
  assert.equal(pixelDab(pixelField(W, H), 'push', 500, 500, 10, 1, { move: [1, 0] }), null, 'off the picture does nothing'); }
assert.equal(dabsAlong([0, 0], [10, 0], 8).length, 5);
console.log('liquify-unit ok');
