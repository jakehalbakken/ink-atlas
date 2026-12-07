// A double tap on the reference board's Paste adds the picture once, and a double tap on Paste in the
// Procreate bar puts the drawing back once (QA batch 72): both used to run twice, because the iPad's
// clipboard read waits for its own Paste bubble. The stub waits too.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const u = () => p.evaluate(() => window.__ink.undoLen());
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false });
    window.saved = {}; const old = URL.createObjectURL; URL.createObjectURL = function (b) { if (b.name) window.saved[b.askedAs || b.name] = b; return old.call(this, b); };
    const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.strokeStyle = '#c00'; g.lineWidth = 30; g.beginPath(); g.arc(200, 150, 100, 0, 7); g.stroke();
    const blob = new Promise((r) => c.toBlob(r, 'image/png'));
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => { await new Promise((r) => setTimeout(r, 400)); return [{ types: ['image/png'], getType: async () => blob }]; } } });
  });
  const tid = await p.evaluate(() => window.__ink.state().tattoos[0].id);
  // reference board
  await p.evaluate((id) => window.__ink.select(id), tid); await wait(400);
  await p.evaluate(() => document.querySelector('#bRefs').click()); await wait(600);
  assert.equal(await p.evaluate(() => !document.querySelector('#refs').hidden), true, 'the board is open');
  const r0 = await p.evaluate(() => (window.__ink.state().refs || []).length), u0 = await u();
  await p.evaluate(() => { const b = document.querySelector('#refsPaste'); b.click(); setTimeout(() => b.click(), 80); });
  for (let i = 0; i < 50 && (await p.evaluate(() => (window.__ink.state().refs || []).length)) === r0; i++) await wait(200);
  await wait(2000);
  assert.equal(await p.evaluate(() => (window.__ink.state().refs || []).length), r0 + 1, 'a double tap adds the picture once');
  assert.equal(await u(), u0 + 1, 'one undo step');
  await p.evaluate(() => document.querySelector('#refsPaste').click());
  for (let i = 0; i < 50 && (await p.evaluate(() => (window.__ink.state().refs || []).length)) === r0 + 1; i++) await wait(200);
  assert.equal(await p.evaluate(() => (window.__ink.state().refs || []).length), r0 + 2, 'a later tap adds it again');
  await p.keyboard.press('Escape'); await wait(400);
  await p.evaluate(() => { const r = document.querySelector('#refs'); if (!r.hidden) r.querySelector('[data-close],.close,#refsDone')?.click(); }); await wait(400);
  // Procreate: send the tattoo out, then a double tap on Paste brings it back once
  await p.evaluate((id) => window.__ink.select(id), tid); await wait(400);
  await p.evaluate(() => document.querySelector('#bProcreate').click());
  await p.waitForFunction(() => !document.querySelector('#procreateBar').hidden, { timeout: 10000 });
  const before = await p.evaluate((id) => { const t = window.__ink.state().tattoos.find((x) => x.id === id); return { img: t.img, v: (t.versions || []).length }; }, tid), u1 = await u();
  await p.evaluate(() => { const b = document.querySelector('#pcPaste'); b.click(); setTimeout(() => b.click(), 80); });
  await p.waitForFunction(() => document.querySelector('#procreateBar').hidden, { timeout: 10000 }); await wait(2500);
  const after = await p.evaluate((id) => { const t = window.__ink.state().tattoos.find((x) => x.id === id); return { img: t.img, v: (t.versions || []).length }; }, tid);
  assert.notEqual(after.img, before.img, 'the drawing came back');
  assert.equal(after.v, before.v + 1, 'one earlier version kept: ' + JSON.stringify([before, after]));
  assert.equal(await u(), u1 + 1, 'one undo step');
  assert.doesNotMatch(await p.$eval('#toast', (e) => e.textContent), /no longer in this project/, 'no confusing second message');
  await p.click('#undo'); await wait(600);
  assert.equal(await p.evaluate((id) => window.__ink.state().tattoos.find((x) => x.id === id).img, tid), before.img, 'one Undo puts the old artwork back');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('paste once more ok');
}
