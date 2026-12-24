// Find any tool rings the control itself (QA batch 36). The audit found three faults at iPad sizes:
// the ring landed on Body's or Share's sticky heading instead of Skin tone, Height or At the shop,
// because the panel scrolled the control only just into view, under the heading; a fold of More
// controls was named by its heading and its summary run together ("Copy and arrangeother side...");
// and backup offered the Back view and Back muscle. Checks at five iPad sizes: the ring's middle is
// on the control asked for, clear of any sticky heading or foot, and the labels read right.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  // the panel may still be opening and scrolling on a slow machine: read the ring once it has stopped moving
  const ringStill = async () => { let was = '', same = 0; for (let i = 0; i < 50 && same < 4; i++) { const now = await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => { const e = document.querySelector('#pointRing'), b = e.getBoundingClientRect(); r(e.hidden ? 'none' + Math.random() : [b.left, b.top, b.width, b.height].map(Math.round).join()); }))); same = now === was ? same + 1 : 0; was = now; await wait(150); } };
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const cases = [
    ['skin tone', /skin tone/i], ['height', /height/i], ['measure me', /measure me/i],
    ['at the shop', /at the shop/i], ['on a photo of you', /on a photo of you/i], ['find my saves', /find my saves/i],
  ];
  const results = (q) => p.evaluate((q) => { const i = document.querySelector('#findQ'); i.value = q; i.dispatchEvent(new Event('input')); return [...document.querySelectorAll('#findList .find-row')].map((e) => e.querySelector('b').textContent); }, q);
  const reset = async () => { await p.evaluate(() => document.querySelector('#doneBtn')?.click()); await p.keyboard.press('Escape'); await wait(200); await p.evaluate(() => document.querySelector('#findBtn').click()); await wait(250); };
  for (const [w, h] of [[1180, 820], [820, 1180], [1366, 1024], [1133, 744], [744, 1133]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await wait(800);
    for (const [q, want] of cases) {
      await reset();
      const labels = await results(q); const k = labels.findIndex((l) => want.test(l));
      assert.ok(k >= 0, `${w}x${h} ${q}: a line for it (${labels.slice(0, 4).join(' / ')})`);
      await p.evaluate((k) => document.querySelectorAll('#findList .find-row')[k].click(), k); await wait(1000); await ringStill();
      const res = await p.evaluate((src) => {
        const want = new RegExp(src, 'i'), ring = document.querySelector('#pointRing'), tip = document.querySelector('#pointTip');
        if (!ring || ring.hidden) return { err: 'no ring' };
        const r = ring.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        const hit = document.elementsFromPoint(x, y).find((e) => e !== ring && e !== tip && !tip.contains(e));
        if (!hit) return { err: 'nothing under the ring' };
        let sticky = null, named = false;
        for (let e = hit; e && e !== document.body; e = e.parentElement) {
          if (getComputedStyle(e).position === 'sticky') sticky = e.className || e.tagName;
          const t = ((e.getAttribute('aria-label') || '') + ' ' + (e.matches('button, ink-slider, .card, summary, label, .row, .sec') ? e.textContent : '')).replace(/\s+/g, ' ');
          if (want.test(t) && !e.matches('#bodyPop, #share, #lookMenu, #planMenu, .modal, .pop')) named = true;
        }
        return { sticky, named, at: hit.id || hit.className || hit.tagName, y: Math.round(y) };
      }, want.source);
      assert.ok(!res.err, `${w}x${h} ${q}: ${res.err}`);
      assert.equal(res.sticky, null, `${w}x${h} ${q}: the ring is not on a sticky heading (${res.sticky})`);
      assert.ok(res.named, `${w}x${h} ${q}: the ring is on the control asked for (on ${res.at} at y ${res.y})`);
    }
    // a fold of More controls is found by its own name, never run into its summary
    await reset();
    const fl = await results('copy and arrange');
    assert.ok(fl.includes('Copy and arrange'), `${w}x${h}: the fold is called Copy and arrange (${fl.slice(0, 3).join(' / ')})`);
    assert.ok(!fl.some((l) => /arrange\S/.test(l) || /other side, stencil/.test(l)), `${w}x${h}: no label runs a heading into its summary`);
    const all = await results('a');
    assert.ok(!all.some((l) => /[a-z][A-Z][a-z]/.test(l) && !/iPad|PDFs?|PSD/.test(l)), `${w}x${h}: no label runs two pieces of text together (${all.filter((l) => /[a-z][A-Z][a-z]/.test(l)).join(' / ')})`);
    const bk = await results('backup');
    assert.ok(bk.slice(0, 3).some((l) => /back ?up/i.test(l)), `${w}x${h}: backup finds Back up near the top (${bk.slice(0, 3).join(' / ')})`);
    assert.ok(!bk.includes('Back') && !bk.includes('Back muscle'), `${w}x${h}: backup does not offer the Back view or Back muscle`);
    console.log(`${w}x${h} ok`);
  }
  console.log('PASS t213 Find any tool rings the control itself');
}
