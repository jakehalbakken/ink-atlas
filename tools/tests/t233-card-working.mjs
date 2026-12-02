// A Share picture says it is being made (QA batch 52). The pictures take a second or more to draw and
// the work holds the screen still, so a tap used to show nothing until the picture appeared, and a
// second tap made a second picture. Now the tapped card reads Making the picture in a frame the iPad
// draws before the work starts, a second tap is ignored (the picture may be set twice in one go, so
// changes within a tenth of a second count as one picture), and the card reads as before afterwards.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  await p.evaluate(() => document.querySelector('#ldList .ld-tat')?.click()); await wait(700);
  for (const id of ['#cAging', '#cPoses', '#cSizes']) {
    await p.evaluate(() => document.querySelector('#doneBtn')?.click()); for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await wait(120); }
    await p.evaluate(() => document.querySelector('#shareBtn').click()); await wait(700);
    const before = await p.evaluate((id) => document.querySelector(id + ' span').textContent, id);
    await p.evaluate(() => { window.__frames = []; window.__pics = 0; const im = document.querySelector('#pvImg'); window.__last = -1e9; window.__mo = new MutationObserver(() => { const t = performance.now(); if (t - window.__last > 100) window.__pics++; window.__last = t; }); window.__mo.observe(im, { attributes: true, attributeFilter: ['src'] });
      const tick = () => { const c = document.querySelector('.card.working'); window.__frames.push(c ? c.querySelector('span').textContent : ''); if (window.__frames.length < 400) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    const box = await p.evaluate((id) => { const r = document.querySelector(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
    await p.touchscreen.tap(box.x, box.y);
    await p.evaluate((id) => setTimeout(() => document.querySelector(id).click(), 40), id); // a second tap, close behind
    await p.waitForFunction(() => !document.querySelector('#preview').hidden, { timeout: 20000 }); await wait(1500);
    const r = await p.evaluate((id) => { const c = document.querySelector(id); return { frames: window.__frames, pics: window.__pics, span: c.querySelector('span').textContent, busy: c.getAttribute('aria-busy'), working: c.classList.contains('working'), share: !document.querySelector('#share').hidden }; }, id);
    assert.ok(r.frames.some((f) => /Making the picture/.test(f)), `${id}: the card read Making the picture in a drawn frame before the picture (${[...new Set(r.frames)].join(' / ')})`);
    assert.equal(r.pics, 1, `${id}: one picture for two taps (${r.pics})`);
    assert.equal(r.span, before, `${id}: the card reads as before afterwards`);
    assert.ok(!r.busy && !r.working, `${id}: the card is no longer busy`);
    assert.equal(r.share, false, `${id}: Share closed for the picture`);
    console.log(`${id} ok: frames with the note ${r.frames.filter((f) => f).length}`);
  }
  // an empty project still says what to do, and the card is not left busy
  await p.evaluate(() => document.querySelector('#doneBtn')?.click()); for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await wait(120); }
  await p.evaluate(() => { const s = JSON.parse(JSON.stringify(window.__ink.state())); s.tattoos = []; window.__ink.loadState(s); }); await wait(1200);
  await p.evaluate(() => document.querySelector('#shareBtn').click()); await wait(700);
  await p.evaluate(() => document.querySelector('#cAging').click()); await wait(900);
  const e = await p.evaluate(() => ({ toast: document.querySelector('#toast').innerText, busy: document.querySelector('#cAging').getAttribute('aria-busy'), span: document.querySelector('#cAging span').textContent }));
  assert.match(e.toast, /add a tattoo/i, 'empty project: says to add a tattoo');
  assert.ok(!e.busy && !/Making/.test(e.span), 'empty project: the card is not left busy');
  console.log('PASS t233 Share pictures say they are being made');
}
