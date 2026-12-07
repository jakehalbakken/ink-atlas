// A held Cmd+D or Cmd+V counts once (QA batch 74): the key's repeats used to duplicate or paste again,
// two or three copies stacked on one spot. The first press still works, and a held Cmd+Z still undoes.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const n = () => p.evaluate(() => window.__ink.state().tattoos.length);
  const key = (k, repeat) => p.evaluate((k, repeat) => { const ev = new KeyboardEvent('keydown', { key: k, metaKey: true, repeat, bubbles: true, cancelable: true }); document.body.dispatchEvent(ev); return ev.defaultPrevented; }, k, repeat);
  const tid = await p.evaluate(() => window.__ink.state().tattoos[0].id);
  await p.evaluate((id) => window.__ink.select(id), tid); await wait(400);
  const n0 = await n(), u0 = await p.evaluate(() => window.__ink.undoLen());
  await key('d', false); for (let i = 0; i < 6; i++) await key('d', true);
  await wait(600);
  assert.equal(await n(), n0 + 1, 'a held Cmd+D makes one copy');
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), u0 + 1, 'one undo step');
  await key('d', false); await wait(400);
  assert.equal(await n(), n0 + 2, 'a new press duplicates again');
  assert.equal(await key('v', true), true, 'a repeated Cmd+V is held back, so no second paste');
  // Cmd+Z repeats still undo, one step each
  await p.evaluate(() => { const ev = new KeyboardEvent('keydown', { key: 'z', metaKey: true, repeat: true, bubbles: true, cancelable: true }); document.body.dispatchEvent(ev); }); await wait(500);
  assert.equal(await n(), n0 + 1, 'a held Cmd+Z still undoes');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('held keys ok');
}
