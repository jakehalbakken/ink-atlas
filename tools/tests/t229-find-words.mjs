// Find any tool knows the everyday words (QA batch 48). The audit typed 100 words people use and
// found 40 with nothing at all: calendar, cost, eye colour, my eyes, new tattoo, folder, gender,
// whats new and more, though each has a control. A fold of More controls was searched only by its
// name, not by the summary under it ("time, cost, sittings, versions, note"). Checks each word's
// first lines, that the More controls fold is named on its own, and that two of them still land.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  // the panel may still be opening and scrolling on a slow machine: read the ring once it has stopped moving
  const ringStill = async () => { let was = '', same = 0; for (let i = 0; i < 50 && same < 4; i++) { const now = await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => { const e = document.querySelector('#pointRing'), b = e.getBoundingClientRect(); r(e.hidden ? 'none' + Math.random() : [b.left, b.top, b.width, b.height].map(Math.round).join()); }))); same = now === was ? same + 1 : 0; was = now; await wait(150); } };
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  await p.evaluate(() => document.querySelector('#ldList .ld-tat')?.click()); await wait(800);
  const results = (q) => p.evaluate((q) => { const i = document.querySelector('#findQ'); i.value = q; i.dispatchEvent(new Event('input')); return [...document.querySelectorAll('#findList .find-row')].map((e) => e.querySelector('b').textContent); }, q);
  const reset = async () => { await p.keyboard.press('Escape'); await wait(200); await p.evaluate(() => { if (document.querySelector('#findPop').hidden) document.querySelector('#findBtn').click(); }); await wait(250); };
  const top = [
    ['calendar', /^Plan it$/], ['session', /^Plan it$/], ['cost', /^Plan it$/], ['time', /^Plan it$/],
    ['eye colour', /^Eyes: /], ['my eyes', /^How I see it$/], ['mirror selfie', /^How I see it$/],
    ['new tattoo', /^Add tattoo$/], ['upload', /^Add tattoo$/], ['gender', /^Body type: /], ['tall', /^Height$/],
    ['whats new', /^New to try$/], ['help', /^New to try$/], ['alternatives', /^Layouts/], ['covered', /^Open skin$/],
    ['more controls', /^More controls$/], ['stencil', /stencil/i], ['erase', /clean/i],
  ];
  await reset();
  for (const [q, want] of top) {
    const l = await results(q);
    assert.ok(l.length && want.test(l[0]), `${q}: first line ${want} (${l.slice(0, 3).join(' / ') || 'nothing'})`);
  }
  for (const [q, want] of [['folder', /^Sort by area$/], ['multi', /^Select$/], ['save picture', /^Picture of this view$/]]) {
    const l = await results(q);
    assert.ok(l.slice(0, 3).some((x) => want.test(x)), `${q}: ${want} in the first three (${l.slice(0, 3).join(' / ') || 'nothing'})`);
  }
  // a fold's summary is not run into its name anywhere
  const all = await results('controls'); assert.ok(!all.some((x) => /More controls\s*size/i.test(x)), `fold named on its own (${all.join(' / ')})`);
  // two of them still open their panel and ring the control
  for (const [w, h] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await wait(800);
    for (const [q, want] of [['calendar', /plan it/i], ['eye colour', /eyes/i]]) {
      await p.evaluate(() => document.querySelector('#doneBtn')?.click()); await reset();
      if (q === 'calendar') { await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelector('#ldList .ld-tat')?.click()); await wait(700); await reset(); }
      await results(q);
      await p.evaluate(() => document.querySelector('#findList .find-row').click()); await wait(1000); await ringStill();
      const res = await p.evaluate((src) => {
        const want = new RegExp(src, 'i'), ring = document.querySelector('#pointRing'), tip = document.querySelector('#pointTip');
        if (!ring || ring.hidden) return { err: 'no ring' };
        const r = ring.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        const hit = document.elementsFromPoint(x, y).find((e) => e !== ring && e !== tip && !tip.contains(e));
        let named = false;
        for (let e = hit; e && e !== document.body; e = e.parentElement) { const t = (e.getAttribute('aria-label') || '') + ' ' + (e.matches('summary, button, [role=group]') ? e.textContent : ''); if (want.test(t)) { named = true; break; } }
        return { named, at: hit && (hit.id || hit.className || hit.tagName), tip: tip.textContent };
      }, want.source);
      assert.ok(!res.err, `${w}x${h} ${q}: ${res.err}`);
      assert.ok(res.named, `${w}x${h} ${q}: ring on the control (${res.at}, ${res.tip})`);
      await p.keyboard.press('Escape'); await wait(200);
    }
  }
  console.log('ok');
}
