// The ? key's list (2026-12-01 QA): it names / and Cmd+K for Find any tool and Shift for turning and
// sizing, works with nothing selected, fits on screen at both iPad orientations, and is still up
// after 8 seconds; / still opens Find any tool.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  for (const [w, h] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: w, height: h }); await wait(700);
    await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.mouse.move(5, 5);
    await p.keyboard.press('?'); await wait(400);
    const r = await p.evaluate(() => { const t = document.querySelector('#toast'); const b = t.getBoundingClientRect(); return { hidden: t.hidden, text: t.textContent, l: b.left, r: b.right, t: b.top, b: b.bottom, vw: innerWidth, vh: innerHeight }; });
    assert.ok(!r.hidden, 'the list shows with nothing selected');
    for (const want of ['/ or Cmd+K finds any tool', 'Cmd+Z undoes', 'Escape', 'hold Shift for bigger steps', '[ and ] turn it', 'Cmd+D duplicates']) assert.ok(r.text.includes(want), `names ${want}: ${r.text}`);
    assert.ok(r.l >= 0 && r.r <= r.vw && r.t >= 0 && r.b <= r.vh, `fits on screen at ${w}x${h}: ${JSON.stringify(r)}`);
    await wait(8000);
    assert.ok(!(await p.$eval('#toast', (t) => t.hidden)), 'still up after 8 seconds');
  }
  await p.keyboard.press('/'); await wait(400);
  assert.ok(!(await p.$eval('#findPop', (e) => e.hidden)), '/ still opens Find any tool');
  console.log('ok');
}
