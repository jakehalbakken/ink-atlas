// QA batch 88: on the Measured wrap Quick screen, with the tattoo already there placed, a tap on the way it was
// already measured or the side it already sits on takes no undo step and keeps Redo. A real change is still one step.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  await p.evaluate(() => window.__ink.wrap().open()); await wait(400);
  await p.evaluate(() => document.getElementById('wsStart').click()); await wait(500);
  const type = (id, v) => p.evaluate((id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('change')); }, id, v);
  await type('wqBottom', '9'); await wait(200); await type('wqTop', '12.5'); await wait(200); await type('wqLen', '4'); await wait(200);
  const tapIn = (v) => p.evaluate((v) => { const b = [...document.querySelectorAll('#wsSide .seg .btn')].find((b) => b.dataset.v === v && b.offsetParent); if (!b) return null; const was = b.getAttribute('aria-pressed'); b.click(); return was; }, v);
  await tapIn('skin'); await wait(300);
  await p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 600; c.height = 900; const g = c.getContext('2d'); g.fillStyle = '#1b1b1b';
    g.fillRect(260, 150, 80, 570); g.beginPath(); g.arc(300, 115, 30, 0, Math.PI * 2); g.fill();
    await window.__ink.wrap().api.quickPictureData(c.toDataURL('image/png'), 'Cactus.png');
  });
  await wait(900);
  const st = () => p.evaluate(() => ({ s: JSON.stringify(window.__ink.state()), u: window.__ink.undoLen(), redo: !document.querySelector('#redo').disabled }));
  const undo = async () => { await p.evaluate(() => document.querySelector('#undo').click()); await wait(800); };
  const side = await p.evaluate(() => window.__ink.wrap().api.reg().existing.side);
  assert.equal(side, 270, 'on the back');
  // a real change of side, undone, so Redo is there
  const a = await st();
  assert.equal(await tapIn('0'), 'false', 'Front is not picked'); await wait(900);
  const b = await st(); assert.equal(b.u, a.u + 1, 'a new side is one step');
  await undo(); const c = await st(); assert.ok(c.redo, 'Redo after undoing the side'); assert.equal(c.s, a.s, 'undo puts the side back');
  // the side it already sits on, tapped again
  assert.equal(await tapIn('270'), 'true', 'Back is picked'); await wait(900);
  let d = await st();
  assert.equal(d.u, c.u, 'the side already picked, tapped again, takes no undo step');
  assert.ok(d.redo, 'the side already picked, tapped again, keeps Redo');
  // the way it was already measured, tapped again
  assert.equal(await tapIn('skin'), 'true', 'Along the skin is picked'); await wait(900);
  d = await st();
  assert.equal(d.u, c.u, 'Along the skin tapped again takes no undo step');
  assert.ok(d.redo, 'Along the skin tapped again keeps Redo');
  // Redo still brings the new side back
  await p.evaluate(() => document.querySelector('#redo').click()); await wait(900);
  assert.equal(await p.evaluate(() => window.__ink.wrap().api.reg().existing.side), 0, 'Redo brings Front back');
  // a real tape change is still one step
  const e0 = await st(); await type('wqLen', '4.5'); await wait(1200);
  assert.equal((await st()).u, e0.u + 1, 'a new length is one step');
  // Design: a plant dragged out and back to where it was takes no undo step and keeps Redo
  const dot = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 200; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#1a6b3a'; g.beginPath(); g.arc(100, 100, 90, 0, 7); g.fill(); return c.toDataURL('image/png'); });
  await p.evaluate(() => document.querySelector('#wsTabs [data-step=design]').click()); await wait(600);
  const id = await p.evaluate(async (d) => { const W = window.__ink.wrap().api, b = W.tpl().bounds; return W.addPieceData(d, 'Round cactus', [b.minX + (b.maxX - b.minX) * 0.2, (b.minY + b.maxY) / 2], 30); }, dot);
  await wait(600);
  const at = () => p.evaluate((id) => { const W = window.__ink.wrap().api, pc = W.reg().art.pieces.find((q) => q.id === id), s = W.toScreen(pc.x, pc.y), r = document.getElementById('wsCanvas').getBoundingClientRect(); return { x: pc.x, y: pc.y, sx: r.left + s[0], sy: r.top + s[1] }; }, id);
  const drag = async (pts) => { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (const q of pts.slice(1)) { await p.mouse.move(q[0], q[1], { steps: 4 }); await wait(30); } await p.mouse.up(); await wait(600); };
  const q0 = await at();
  const f0 = await st();
  await drag([[q0.sx, q0.sy], [q0.sx + 60, q0.sy]]);
  const f1 = await st(); const q1 = await at();
  assert.ok(q1.x > q0.x, 'the drag moves the plant'); assert.equal(f1.u, f0.u + 1, 'a real drag is one step');
  await undo(); const f2 = await st(); assert.ok(f2.redo, 'Redo after undoing the drag'); assert.equal(f2.s, f0.s, 'undo puts the plant back');
  await drag([[q0.sx, q0.sy], [q0.sx + 60, q0.sy], [q0.sx, q0.sy]]);
  const f3 = await st(); const q3 = await at();
  assert.equal(q3.x, q0.x, 'dragged back to where it was'); assert.equal(q3.y, q0.y, 'and the same height');
  assert.equal(f3.u, f2.u, 'a plant dragged out and back takes no undo step');
  assert.ok(f3.redo, 'a plant dragged out and back keeps Redo');
  assert.deepEqual(errs, [], 'no page errors');
  console.log('Quick screen no-change taps: no step, Redo kept');
}
