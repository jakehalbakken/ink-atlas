// Find any tool finds the tick boxes, Always show my ink healed, Snap to guides and Show drag alignment
// guides, and rings them where they are (QA batch 86). Before, Find skipped every tick box and never
// looked in the Aging panel, so "healed" and "snap" found nothing to tap.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  // the panel may still be opening and scrolling on a slow machine: read the ring once it has stopped moving
  const ringStill = async () => { let was = '', same = 0; for (let i = 0; i < 50 && same < 4; i++) { const now = await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => { const e = document.querySelector('#pointRing'), b = e.getBoundingClientRect(); r(e.hidden ? 'none' + Math.random() : [b.left, b.top, b.width, b.height].map(Math.round).join()); }))); same = now === was ? same + 1 : 0; was = now; await wait(150); } };
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const results = (q) => p.evaluate((q) => { const i = document.querySelector('#findQ'); i.value = q; i.dispatchEvent(new Event('input')); return [...document.querySelectorAll('#findList .find-row')].map((e) => [e.querySelector('b').textContent, e.querySelector('small').textContent]); }, q);
  const reset = async () => { await p.keyboard.press('Escape'); await wait(200); await p.keyboard.press('Escape'); await wait(200); await p.evaluate(() => document.querySelector('#findBtn').click()); await wait(300); };
  const cases = [['healed', 'Always show my ink healed', '#healedRow', /Aging/], ['snap', 'Snap to guides', '#snapLabel', /More controls/], ['alignment guides', 'Show drag alignment guides', '#liveGuides', /More controls/]];
  for (const [w, h] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await wait(700);
    for (const [q, label, sel, where] of cases) {
      await reset();
      const rows = await results(q);
      const k = rows.findIndex((r) => r[0] === label);
      assert.ok(k >= 0 && k < 2, `${w}x${h} ${q}: ${label} in the first two (${rows.slice(0, 3).map((r) => r[0]).join(' / ')})`);
      assert.match(rows[k][1], where, `${q}: where it lives`);
      await p.evaluate((k) => document.querySelectorAll('#findList .find-row')[k].click(), k); await wait(1100); await ringStill();
      const res = await p.evaluate((sel) => {
        const ring = document.querySelector('#pointRing'), want = document.querySelector(sel); const box = want.closest('label') || want;
        if (!ring || ring.hidden) return { err: 'no ring' };
        const r = ring.getBoundingClientRect(), b = box.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        return { inside: x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 2 && y <= b.bottom + 2, shown: b.height > 0 && b.bottom > 0 && b.top < innerHeight };
      }, sel);
      assert.ok(!res.err, `${w}x${h} ${q}: ${res.err}`);
      assert.ok(res.shown, `${w}x${h} ${q}: the tick box is on screen`);
      assert.ok(res.inside, `${w}x${h} ${q}: the ring is on the tick box`);
    }
  }
  // the tick box still works the usual way after Find took you there
  const before = await p.evaluate(() => document.querySelector('#healedLook').checked);
  await reset(); await results('healed'); await p.evaluate(() => document.querySelector('#findList .find-row').click()); await wait(1000);
  await p.evaluate(() => document.querySelector('#healedLook').click()); await wait(300);
  assert.equal(await p.evaluate(() => document.querySelector('#healedLook').checked), !before, 'ticked');
  await p.evaluate(() => document.querySelector('#healedLook').click()); await wait(300);
  assert.deepEqual(errors, [], 'no page errors');
  console.log('find tick boxes ok');
}
