// Blend and colour keeps its place (QA batch 69, Jake on his iPad: "any time I make an edit it takes me back
// to the top of that panel"). Before, every slider pull, swatch, switch or blend mode tap redrew the panel and
// cleared its bottom edge for a moment, so it grew to its full height and the browser dropped its scroll to the
// top. Now the panel stays where it was through each change, at both iPad orientations and on a phone, and
// every change still lands on the tattoo as one undo step.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let first = true;
  for (const [w, h] of [[1180, 820], [820, 1180], [1024, 600], [390, 844]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 });
    if (first) { await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500); first = false; } else await wait(800);
    const tid = await p.evaluate(() => window.__ink.state().tattoos[0].id);
    await p.evaluate((id) => window.__ink.select(id), tid); await wait(600);
    await p.evaluate(() => { if (document.querySelector('#inkLook') && !document.querySelector('#inkLook').hidden) return; document.querySelector('#bLook').click(); });
    await p.waitForSelector('#inkLook:not([hidden])'); await wait(500);
    const room = await p.evaluate(() => { const h = document.querySelector('#inkLook'); return h.scrollHeight - h.clientHeight; });
    assert.ok(room > 100, `${w}x${h}: the panel scrolls (${room}px to scroll)`);
    // scroll so a control sits in the panel's middle, then use it and check the panel did not move
    const scrollTo = (sel) => p.evaluate((s) => { const h = document.querySelector('#inkLook'), e = document.querySelector(s); const hr = h.getBoundingClientRect(), er = e.getBoundingClientRect(); h.scrollTop += er.top - hr.top - hr.height / 2 + er.height / 2; return h.scrollTop; }, sel);
    const top = () => p.evaluate(() => document.querySelector('#inkLook').scrollTop);
    const dragSlider = async (sel) => {
      const r = await p.evaluate((s) => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.left, y: b.top + b.height / 2, w: b.width }; }, sel);
      const sx = r.x + r.w * 0.5, ex = r.x + r.w * 0.8;
      await p.mouse.move(sx, r.y); await p.mouse.down();
      for (let i = 1; i <= 6; i++) { await p.mouse.move(sx + (ex - sx) * i / 6, r.y); await wait(40); }
      await p.mouse.up(); await wait(400);
    };
    const len0 = await p.evaluate(() => window.__ink.undoLen());
    const steps = [
      ['Saturation slider', '#lk-sat', () => dragSlider('#lk-sat')],
      ['Hue slider', '#lk-hue', () => dragSlider('#lk-hue')],
      ['Recolour slider', '#lkTintAmt', () => dragSlider('#lkTintAmt')],
      ['a recolour swatch', '#lkSwatches .lk-sw:nth-child(3)', () => p.click('#lkSwatches .lk-sw:nth-child(3)')],
      ['Invert colours', '#lkInvert', () => p.evaluate(() => document.querySelector('#lkInvert').click())],
      ['a blend mode', '#lkModes [data-blend=screen]', () => p.click('#lkModes [data-blend=screen]')],
      ['Ink strength', '#lkStrength', () => dragSlider('#lkStrength')],
    ];
    let changes = 0;
    for (const [name, sel, act] of steps) {
      const at = await scrollTo(sel); await wait(250);
      const was = await top();
      if (was < 20) continue; // already at the top: nothing to lose here
      const look0 = await p.evaluate((id) => JSON.stringify(window.__ink.state().tattoos.find((t) => t.id === id)), tid);
      await act(); await wait(400);
      const now = await top();
      assert.ok(Math.abs(now - was) <= 2, `${w}x${h}: ${name} keeps the panel's place (scroll ${was} became ${now})`);
      const look1 = await p.evaluate((id) => JSON.stringify(window.__ink.state().tattoos.find((t) => t.id === id)), tid);
      assert.notEqual(look1, look0, `${w}x${h}: ${name} changed the tattoo`);
      changes++;
    }
    assert.ok(changes >= 5, `${w}x${h}: most controls were checked part way down (${changes})`);
    assert.equal(await p.evaluate(() => window.__ink.undoLen()), len0 + changes, `${w}x${h}: one undo step a change`);
    await p.screenshot({ path: `shots/t251-${w}x${h}.png` });
    // put it all back for the next size
    for (let i = 0; i < changes; i++) { await p.evaluate(() => document.querySelector('#undo').click()); await wait(200); }
    await p.evaluate(() => document.querySelector('#lkDone').click()); await wait(400);
  }
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS t251 Blend and colour keeps its place through every change, iPad both ways, short screen and phone');
}
