// A double tap on Paste at the top of Layers brings the picture in once (QA batch 71): it used to paste it twice,
// one copy exactly under the other. The iPad's clipboard read waits for its own Paste bubble, so the stub waits too.
// A later tap still pastes again, and one Undo takes a paste off.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const n = () => p.evaluate(() => window.__ink.state().tattoos.length);
  const u = () => p.evaluate(() => window.__ink.undoLen());
  await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#111'; g.beginPath(); g.arc(200, 150, 100, 0, 7); g.fill();
    const blob = new Promise((r) => c.toBlob(r, 'image/png'));
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => { await new Promise((r) => setTimeout(r, 400)); return [{ types: ['image/png'], getType: async () => blob }]; } } }); });
  const until = async (want, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if ((await n()) >= want) return; await wait(200); } };
  const n0 = await n(), u0 = await u();
  // a double tap
  await p.evaluate(() => { const b = document.querySelector('#pasteArt'); b.click(); setTimeout(() => b.click(), 80); });
  await until(n0 + 1); await wait(2500);
  assert.equal(await n(), n0 + 1, 'a double tap pastes once');
  assert.equal(await u(), u0 + 1, 'one undo step');
  // a later tap pastes again
  await p.evaluate(() => document.querySelector('#pasteArt').click());
  await until(n0 + 2); await wait(800);
  assert.equal(await n(), n0 + 2, 'a later tap still pastes');
  await p.click('#undo'); await wait(800);
  assert.equal(await n(), n0 + 1, 'one Undo takes the last paste off');
  await p.click('#undo'); await wait(800);
  assert.equal(await n(), n0, 'and the first');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('paste once ok');
}
