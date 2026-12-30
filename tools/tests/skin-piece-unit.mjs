// Select a piece on the skin: the loop in the warp frame picks the right pixels, plain, flipped rows,
// bent by a warp grid and pushed by Liquify; the split keeps every pixel once; names count up.
import assert from 'node:assert/strict';
import { loopArea, rasterLoop, pieceMask, splitPixels, pieceName } from '../../src/skin-piece.js';
import { identityWarp, movePoint } from '../../src/ink-warp.js';

const sq = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
assert.ok(Math.abs(loopArea(sq(0, 0, 0.5, 0.5)) - 0.25) < 1e-9, 'area of a square');
assert.ok(Math.abs(loopArea(sq(0, 0, 0.5, 0.5).reverse()) - 0.25) < 1e-9, 'area either way around');
const R = rasterLoop(sq(0.2, 0.2, 0.6, 0.6), 200);
assert.equal(R.at(0.4, 0.4), 1); assert.equal(R.at(0.1, 0.4), 0); assert.equal(R.at(0.7, 0.7), 0);

// plain: the left half of a 100 by 50 picture
const W = 100, H = 50;
let m = pieceMask(sq(-0.1, -0.1, 0.5, 1.1), { W, H });
let n = 0; for (const v of m) if (v) n++;
assert.ok(Math.abs(n - W * H / 2) <= H, `left half picked (${n})`);
assert.equal(m[10 * W + 10], 255); assert.equal(m[10 * W + 90], 0);

// the top quarter, with rows stored bottom first: the picked rows are the last ones
m = pieceMask(sq(-0.1, -0.1, 1.1, 0.25), { W, H, flipY: true });
assert.equal(m[(H - 2) * W + 50], 255, 'top as drawn is the last row stored'); assert.equal(m[1 * W + 50], 0);

// a warp that moves the whole picture right by 0.3: the loop over the left half of the frame now
// catches only the left fifth of the picture
let w = identityWarp(3);
for (let k = 0; k < 9; k++) w = movePoint(w, k, w.p[k * 2] + 0.3, w.p[k * 2 + 1]);
m = pieceMask(sq(-0.1, -0.1, 0.5, 1.1), { W, H, warp: w });
assert.equal(m[25 * W + 10], 255, 'moved left part inside'); assert.equal(m[25 * W + 40], 0, 'moved middle outside');
n = 0; for (const v of m) if (v) n++;
assert.ok(Math.abs(n - W * H * 0.2) <= H * 3, `a fifth picked after the warp (${n})`);

// Liquify pushes alone: offsets on its own grid move pixels the same way
const l = { m: 33, d: new Array(33 * 33 * 2).fill(0) };
for (let i = 0; i < 33 * 33; i++) l.d[i * 2] = 0.3;
m = pieceMask(sq(-0.1, -0.1, 0.5, 1.1), { W, H, warp: { n: 3, p: identityWarp(3).p, l } });
assert.equal(m[25 * W + 10], 255, 'liquified left part inside'); assert.equal(m[25 * W + 40], 0, 'liquified middle outside');

// the split: every inked pixel goes to exactly one side when cut, the rest is whole when copied
const px = new Uint8ClampedArray(W * H * 4); for (let p = 0; p < W * H; p++) { px[p * 4] = 20; px[p * 4 + 3] = p % 3 ? 255 : 0; }
m = pieceMask(sq(-0.1, -0.1, 0.5, 1.1), { W, H });
let s = splitPixels(px, m, false);
for (let p = 0; p < W * H; p++) assert.equal((s.piece[p * 4 + 3] ? 1 : 0) + (s.rest[p * 4 + 3] ? 1 : 0), px[p * 4 + 3] ? 1 : 0);
assert.ok(s.inkIn > 0 && s.inkOut > 0 && s.inkIn + s.inkOut === [...Array(W * H).keys()].filter((p) => p % 3).length);
s = splitPixels(px, m, true);
assert.deepEqual([...s.rest], [...px], 'copy leaves the rest whole');

// empty and broken loops pick nothing
assert.equal(pieceMask([[0, 0], [1, 1]], { W, H }).some((v) => v), false);

assert.equal(pieceName([], 'Rose'), 'Rose piece');
assert.equal(pieceName(['Rose piece'], 'Rose'), 'Rose piece 2');
assert.equal(pieceName(['Rose piece', 'Rose piece 2'], 'Rose piece'), 'Rose piece 3');
assert.equal(pieceName([], 'x'.repeat(70)).length, 60);
console.log('skin-piece-unit: PASS');
