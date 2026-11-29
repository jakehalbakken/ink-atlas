// Editing a big project lets go of pictures it no longer needs (QA batch 41, 2026-11-29, Jake: "The webpage
// is still crashing a ton ... when I'm trying to make an edit"). The iPad counts every picture a page has
// drawn until it next tidies up, and closes the page past its limit. Each Clean up left its four working
// pictures for the iPad to tidy later (three full size, about 7 MB each for a 1600 px picture) and the last
// one's stayed held after it closed; and every layer kept its own dashed selection outline, about 25 MB in
// a 60-layer project, for a box that shows on one. Now Clean up empties its pictures as it closes and only
// the selected tattoo has an outline picture.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(800);
  // every canvas made from here on is noted, with how big it was when it was drawn on
  await p.evaluate(() => {
    const all = window.__cv = [], make = Document.prototype.createElement, gc = HTMLCanvasElement.prototype.getContext;
    Document.prototype.createElement = function (n, o) { const e = make.call(this, n, o); if (String(n).toLowerCase() === 'canvas') all.push(new WeakRef(e)); return e; };
    window.__cvHeld = () => { let mb = 0, n = 0; for (const r of all) { const c = r.deref(); if (c && c.width * c.height > 4096) { mb += c.width * c.height * 4 / 1048576; n++; } } return { n, mb: Math.round(mb * 10) / 10 }; };
    void gc;
  });
  await p.evaluate(async () => {
    const s = JSON.parse(JSON.stringify(window.__ink.state())), base = s.tattoos[0];
    const art = (i) => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1600, 1200); g.strokeStyle = `hsl(${i * 37 % 360} 60% 25%)`; g.lineWidth = 40; g.beginPath(); g.arc(800, 600, 200 + (i % 7) * 50, 0, 6.28); g.stroke(); const u = c.toDataURL('image/png'); c.width = c.height = 0; return u; };
    s.tattoos = Array.from({ length: 30 }, (_, i) => ({ ...JSON.parse(JSON.stringify(base)), id: 'm' + i, name: 'Piece ' + i, img: window.__ink.putImage(art(i)), aspect: 4 / 3, status: 'planned', hidden: false, width: 0.05, pos: base.pos }));
    for (const t of s.tattoos) await window.__ink.loadImage(t.img);
    window.__ink.loadState(s);
  });
  await wait(2500);
  const outlines = () => p.evaluate(() => window.__ink.outlines());
  let o = await outlines();
  assert.equal(o.held.length, 0, 'nothing selected, no outline picture: ' + JSON.stringify(o));
  await p.evaluate(() => window.__ink.select('m3')); await wait(400);
  o = await outlines(); assert.deepEqual(o.held, ['m3'], 'the selected tattoo has its outline picture');
  assert.ok(o.shows.includes('m3'), 'and its outline shows');
  await p.evaluate(() => window.__ink.select('m9')); await wait(400);
  o = await outlines(); assert.deepEqual(o.held, ['m9'], 'picking another lets the first one go');
  await p.screenshot({ path: 'shots/t220-outline.png' });
  // Clean up opened and closed again and again keeps nothing of its own
  const cv = await p.createCDPSession(); await cv.send('HeapProfiler.enable');
  const held = async () => { await cv.send('HeapProfiler.collectGarbage'); await wait(300); return p.evaluate(() => window.__cvHeld()); };
  const before = await held();
  for (let i = 0; i < 4; i++) {
    await p.evaluate((id) => window.__ink.select(id), 'm' + i); await wait(300);
    await p.evaluate(() => document.querySelector('#bCleanup').click());
    await p.waitForFunction(() => { const h = document.querySelector('#ink-cleanup'); return h && h.getClientRects().length; }, { timeout: 20000 }); await wait(700);
    if (i === 0) { const open = await p.evaluate(() => window.__cvHeld()); console.log('while Clean up is open', open); assert.ok(open.mb > before.mb + 10, 'its pictures are counted while it is open'); }
    await p.evaluate(() => document.querySelector('#ink-cleanup [data-action=cancel], #ink-cleanup button[aria-label=Cancel]').click());
    await p.waitForFunction(() => !document.querySelector('#ink-cleanup'), { timeout: 10000 }); await wait(300);
    // nothing is held between one Clean up and the next, even before the browser tidies up
    const now = await p.evaluate(() => window.__cvHeld());
    assert.ok(now.mb <= before.mb + 2, `after Clean up ${i + 1} closes its pictures are empty (${before.mb} MB before, ${now.mb} MB now)`);
  }
  const after = await held();
  console.log('canvases held', before, 'after four Clean ups', after);
  // Done in Clean up still works and changes the artwork
  await p.evaluate(() => window.__ink.select('m5')); await wait(300);
  const imgBefore = await p.evaluate(() => window.__ink.state().tattoos.find((t) => t.id === 'm5').img);
  await p.evaluate(() => document.querySelector('#bCleanup').click());
  await p.waitForFunction(() => { const h = document.querySelector('#ink-cleanup'); return h && h.getClientRects().length; }, { timeout: 20000 }); await wait(700);
  await p.evaluate(() => { const b = [...document.querySelectorAll('#ink-cleanup button')].find((x) => /^(Remove white paper|Remove background)$/.test(x.textContent.trim()) && x.getClientRects().length); b && b.click(); }); await wait(800);
  await p.evaluate(() => [...document.querySelectorAll('#ink-cleanup button')].find((b) => b.textContent.trim() === 'Done' && b.getClientRects().length).click());
  await p.waitForFunction(() => !document.querySelector('#ink-cleanup'), { timeout: 15000 }); await wait(1500);
  const t5 = await p.evaluate(() => { const t = window.__ink.state().tattoos.find((q) => q.id === 'm5'); return { img: t.img, shown: window.__ink.shownIds().includes('m5') }; });
  assert.notEqual(t5.img, imgBefore, 'Done gave the tattoo its cleaned picture');
  assert.ok(t5.shown, 'and it still shows on the body');
  console.log('PASS t220 Clean up lets go of its pictures as it closes, and only the selected tattoo has an outline picture');
}
