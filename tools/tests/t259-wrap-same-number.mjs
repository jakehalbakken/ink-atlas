// QA batch 77: typing the same tape number again in Measured wrap (or tapping away from a box
// without changing it) takes no undo step and keeps Redo. Before, every box took an empty step
// that wiped Redo. A real change is still one step.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  await p.evaluate(() => window.__ink.wrap().open()); await wait(400);
  await p.evaluate(() => document.getElementById('wsStart').click()); await wait(500);
  const type = (id, v) => p.evaluate((id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('change')); }, id, v);
  const st = () => p.evaluate(() => ({ n: window.__ink.undoLen(), redo: !document.getElementById('redo').disabled, top: window.__ink.wrap().api.reg().levels[1].circ, shown: document.getElementById('wqTop')?.value }));
  await type('wqBottom', '9'); await wait(300); await type('wqTop', '12.5'); await wait(300); await type('wqTop', '13'); await wait(400);
  const a = await st();
  assert.ok(Math.abs(a.top - 330.2) < 1e-6, 'top 13 in: ' + a.top);
  await p.evaluate(() => window.__ink.undo()); await wait(500);
  const b = await st();
  assert.ok(Math.abs(b.top - 317.5) < 1e-6, 'undo puts 12.5 in back: ' + b.top);
  assert.ok(b.redo, 'redo is there after undo');
  // the same number typed again, and with a space: no step, redo kept
  await type('wqTop', '12.5'); await wait(400);
  await type('wqTop', ' 12.5 '); await wait(400);
  const c = await st();
  assert.equal(c.n, b.n, 'no undo step for the same number');
  assert.ok(c.redo, 'redo kept');
  assert.equal(c.shown, b.shown, 'the box shows the number as before');
  // a real change is still one step
  await p.evaluate(() => window.__ink.redo ? window.__ink.redo() : document.getElementById('redo').click()); await wait(500);
  const e = await st();
  assert.ok(Math.abs(e.top - 330.2) < 1e-6, 'redo still brings 13 in back: ' + e.top);
  assert.deepEqual(errs, [], 'no page errors');
  console.log('t259 ok', JSON.stringify({ a, b, c, e }));
}
