// Hair that takes a moment to grow (2026-12-02 QA): tapping Long or Medium hair, or a Full beard, draws
// the pressed button as working before the strands are grown, so the screen never looks stuck; going
// back and forth between Medium and Long is instant after the first time; a tap made while it grows
// waits its turn and the last one counts; the project never changes.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  await p.evaluate(() => document.querySelector('#bodyBtn').click()); await wait(600);
  // tap with the screen's own clock: what the next frame shows, and how long the tap itself held the page
  const tap = (sel) => p.evaluate((sel) => new Promise((res) => {
    const b = document.querySelector(sel), t0 = performance.now(); b.click(); const held = performance.now() - t0;
    requestAnimationFrame(() => res({ held, working: b.classList.contains('working'), busy: b.getAttribute('aria-busy') }));
  }), sel);
  const strands = () => p.evaluate(() => window.__ink.hairStrands());
  const r1 = await tap('#hairRow [data-hair="long"]');
  console.log('first Long', JSON.stringify(r1));
  assert.ok(r1.working && r1.busy === 'true', 'the Long button shows it is working in the next frame');
  assert.ok(r1.held < 60, 'the tap itself returns at once, so the press can be drawn (' + Math.round(r1.held) + ' ms)');
  await p.waitForFunction(() => !document.querySelector('#hairRow .working'), { timeout: 20000 });
  let s = await strands();
  assert.ok(s.visible && s.strands > 14000, 'long hair grew ' + JSON.stringify(s));
  assert.equal(await p.$eval('#hairRow [data-hair="long"]', (b) => b.getAttribute('aria-pressed')), 'true', 'Long is pressed');
  const r2 = await tap('#hairRow [data-hair="medium"]');
  assert.ok(r2.working, 'Medium shows it is working the first time');
  await p.waitForFunction(() => !document.querySelector('#hairRow .working'), { timeout: 20000 });
  assert.equal((await strands()).strands, 14000, 'Medium grew');
  // both are kept now: switching is instant and needs no working state
  for (const st of ['long', 'medium', 'long']) {
    const r = await tap(`#hairRow [data-hair="${st}"]`);
    assert.ok(!r.working, st + ' again shows no working state');
    assert.ok(r.held < 120, st + ' again is instant (' + Math.round(r.held) + ' ms)');
    s = await strands(); assert.ok(s.visible && (st === 'long' ? s.strands > 14000 : s.strands === 14000), st + ' again shows its own hair');
  }
  console.log('switching back held', Math.round((await tap('#hairRow [data-hair="medium"]')).held), 'ms');
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, 'choosing hair never changes the project');
  // a new shape: Long has to grow again; a tap on Bald while it grows waits, and the last tap counts
  await p.evaluate(() => { const s = structuredClone(window.__ink.state()); s.weight = 0.8; window.__ink.loadState(s); }); await wait(1500);
  const r3 = await tap('#hairRow [data-hair="long"]');
  assert.ok(r3.working, 'Long grows again on the new shape');
  await p.evaluate(() => document.querySelector('#hairRow [data-hair="none"]').click());
  await p.waitForFunction(() => !document.querySelector('#hairRow .working'), { timeout: 20000 }); await wait(300);
  assert.equal((await p.evaluate(() => window.__ink.hair())).style, 'none', 'the last tap counts');
  assert.ok(!(await strands()).visible, 'no strands once bald');
  // a full beard says so too
  const r4 = await tap('#beardRow [data-beard="full"]');
  assert.ok(r4.working, 'Full beard shows it is working');
  await p.waitForFunction(() => !document.querySelector('#beardRow .working'), { timeout: 20000 });
  assert.ok((await p.evaluate(() => window.__ink.beardStrands())).visible, 'the beard grew');
  await p.evaluate(() => document.querySelector('#beardRow [data-beard="none"]').click()); await wait(300);
  await p.keyboard.press('Escape'); await wait(300);
  console.log('PASS hair says when it is growing');
}
