// Where a design starts in the spot you painted (src/idea-fit.js): as big as goes without cutting ink,
// as near the middle as that allows, and never on a tattoo that is already there.
import assert from 'node:assert/strict';
import { coarse, bestFit, keepClear } from '../../src/idea-fit.js';

// coarse: shares of ink per cell, any stride
{
  const a = new Uint8Array(4 * 8 * 4); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) a[(y * 8 + x) * 4 + 3] = 255; // left half inked
  assert.deepEqual([...coarse(a, 8, 4, 4, 2, 4, 3)], [1, 1, 0, 0, 1, 1, 0, 0]);
}
const N = 64, full = { cols: 26, rows: 26, ink: new Float32Array(26 * 26).fill(1) };
const roomOf = (open) => { const o = new Float32Array(N * N); let x0 = N, y0 = N, x1 = -1, y1 = -1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (open((x + 0.5) / N, (y + 0.5) / N)) { o[y * N + x] = 1; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { room: { n: N, open: o }, box: { x: x0 / N, y: y0 / N, w: (x1 + 1 - x0) / N, h: (y1 + 1 - y0) / N } }; };
// an open square: in the middle, nearly all of it
{ const r = roomOf((x, y) => x > 0.2 && x < 0.8 && y > 0.2 && y < 0.8), f = bestFit({ art: full, aspect: 1, ...r }); assert.ok(Math.abs(f.x - 0.5) < 0.03 && Math.abs(f.y - 0.5) < 0.03); assert.ok(f.width > 0.5 && f.width <= 0.6, 'fills it: ' + f.width); assert.ok(f.lost <= 0.005); }
// a wide design in a tall spot is held by the width, a tall one in a wide spot by the height
{ const r = roomOf((x, y) => x > 0.35 && x < 0.65 && y > 0.05 && y < 0.95), f = bestFit({ art: { ...full, rows: 13, ink: full.ink.slice(0, 26 * 13) }, aspect: 2, ...r }); assert.ok(f.width <= 0.3 && f.lost <= 0.005); }
{ const r = roomOf((x, y) => y > 0.4 && y < 0.6), f = bestFit({ art: full, aspect: 0.5, ...r }); assert.ok(f.width <= 0.1 + 1e-6 && f.lost <= 0.005); }
// a tattoo across the middle: it goes to one side, clear of it
{ const r = roomOf((x, y) => y > 0.3 && y < 0.7 && !(x > 0.42 && x < 0.58)), f = bestFit({ art: full, aspect: 1, ...r }); assert.ok(f.lost <= 0.005, 'nothing under the tattoo'); assert.ok(f.x + f.width / 2 <= 0.44 || f.x - f.width / 2 >= 0.56, 'beside it ' + JSON.stringify(f)); }
// only the ink counts: a ring goes round a small tattoo and stays in the middle
{ const ink = new Float32Array(26 * 26); for (let r = 0; r < 26; r++) for (let c = 0; c < 26; c++) { const d = Math.hypot(c - 12.5, r - 12.5); if (d > 9 && d < 12.5) ink[r * 26 + c] = 1; } const r = roomOf((x, y) => Math.hypot(x - 0.5, y - 0.5) < 0.4 && Math.hypot(x - 0.5, y - 0.5) > 0.08), f = bestFit({ art: { cols: 26, rows: 26, ink }, aspect: 1, ...r }); assert.ok(Math.abs(f.x - 0.5) < 0.03 && f.width > 0.55, JSON.stringify(f)); }
// a sun drawn in thin rays is a whole shape: nothing goes between its rays, and a little room is left round it
{
  const r = roomOf((x, y) => x > 0.1 && x < 0.9 && y > 0.05 && y < 0.95), ink = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x - 32, y - 18), a = Math.atan2(y - 18, x - 32); if (d < 3 || (d < 11 && Math.abs(Math.sin(a * 4)) < 0.25)) ink[y * N + x] = 0.5; }
  const open = keepClear(r.room.open, ink, N, 4, 2); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - 32, y - 18) < 9) assert.equal(open[y * N + x], 0, `inside the sun ${x},${y}`);
  assert.equal(open[45 * N + 32], 1); assert.equal(open[18 * N + 50], 1, 'open skin past it stays open'); const f = bestFit({ art: full, aspect: 1, room: { n: N, open }, box: r.box }); assert.ok(f.lost <= 0.005 && f.y - f.width / 2 > 28 / N, 'the design sits below the sun ' + JSON.stringify(f));
  assert.equal(keepClear(r.room.open, new Float32Array(N * N).fill(1), N, 4, 2), r.room.open, 'ink nearly everywhere: the spot as it is');
  assert.deepEqual([...keepClear(r.room.open, new Float32Array(N * N), N, 4, 2)], [...r.room.open], 'no ink, no change');
}
// nowhere fits: the best there is, said honestly; no ink at all never breaks
{ const r = roomOf((x, y) => Math.abs(x - y) < 0.03), f = bestFit({ art: full, aspect: 1, ...r }); assert.ok(f.lost > 0.005 && f.lost <= 1 && f.width > 0); }
{ const r = roomOf(() => true), f = bestFit({ art: { ...full, ink: new Float32Array(26 * 26) }, aspect: 1, ...r }); assert.equal(f.lost, 0); }
// quick enough to do as each design opens
{ const r = roomOf((x, y) => Math.hypot(x - 0.5, y - 0.5) < 0.45 && Math.sin(x * 40) * Math.sin(y * 40) < 0.9), t = performance.now(); bestFit({ art: full, aspect: 1, ...r }); const ms = performance.now() - t; assert.ok(ms < 600, ms + ' ms'); }
console.log('PASS idea-fit-unit');
