// Size keys at the limit take no undo step (QA batch 79). With a tattoo at its smallest size, pressing -
// again changed nothing but still took an undo step and wiped Redo; Reset turn and wrap did the same with
// nothing to reset. Now both leave Undo and Redo alone, and a real change is still one step.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.evaluate(() => document.querySelector('#ldList .ld-tat').click()); await wait(600);
  const id = await p.evaluate(() => window.__ink.selected());
  assert.ok(id, 'a tattoo is selected');
  const tat = () => p.evaluate((i) => window.__ink.state().tattoos.find((t) => t.id === i), id);
  const steps = () => p.evaluate(() => window.__ink.undoLen());
  const canRedo = () => p.evaluate(() => !document.querySelector('#redo').disabled);
  const key = (k, shift = false) => p.evaluate(([k, shift]) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey: shift, bubbles: true, cancelable: true })), [k, shift]);
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  // shrink to the smallest size with the keys
  for (let i = 0; i < 40; i++) await key('_', true);
  await wait(900);
  assert.ok(Math.abs((await tat()).width - 0.012) < 1e-9, 'the keys stop at the smallest size');
  // a turn, then undo it, so Redo is there
  await key(']'); await wait(900);
  await click('#undo'); await wait(500);
  assert.ok(await canRedo(), 'Redo is there');
  const s0 = await steps();
  await key('-'); await wait(300); await key('_', true); await wait(900);
  assert.equal(await steps(), s0, 'no undo step for - at the smallest size');
  assert.ok(await canRedo(), 'Redo is kept after - at the smallest size');
  assert.ok(Math.abs((await tat()).width - 0.012) < 1e-9, 'still the smallest size');
  // Reset turn and wrap with nothing to reset
  const t0 = await tat();
  if (t0.rot || t0.wrap || t0.bend || t0.taper) {
    await click('#resetTransform'); await wait(900);
    await key(']'); await wait(900); await click('#undo'); await wait(500);
  }
  const s1 = await steps();
  assert.ok(await canRedo(), 'Redo is there before Reset');
  await click('#resetTransform'); await wait(500);
  assert.equal(await steps(), s1, 'no undo step for Reset with nothing to reset');
  assert.ok(await canRedo(), 'Redo is kept after Reset with nothing to reset');
  // real changes are still one step each
  await click('#redo'); await wait(900);
  const turned = (await tat()).rot;
  assert.ok(Math.abs(turned) > 1e-6, 'Redo turned it');
  const s2 = await steps();
  await click('#resetTransform'); await wait(500);
  assert.equal(await steps(), s2 + 1, 'Reset with a turn is one step');
  assert.equal((await tat()).rot, 0, 'Reset puts the turn back to none');
  await wait(900); const s3 = await steps();
  await key('='); await wait(300);
  assert.equal(await steps(), s3 + 1, '= is one step');
  assert.ok((await tat()).width > 0.012 + 1e-6, '= makes it bigger');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('size key cap ok');
}
