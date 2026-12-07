// Tapping the skin tone already picked, or Reset body shape on a standard body, takes no undo step
// (QA batch 81). Both changed nothing but still took an undo step and wiped Redo. Now both leave Undo
// and Redo alone, and a real change is still one step.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const steps = () => p.evaluate(() => window.__ink.undoLen());
  const canRedo = () => p.evaluate(() => !document.querySelector('#redo').disabled);
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  const st = () => p.evaluate(() => { const s = window.__ink.state(); return { skin: s.skin, hex: s.skinHex || null, fit: s.fit || {}, muscle: s.muscle, weight: s.weight }; });
  await click('#bodyBtn'); await wait(800);
  // pick tone 3, undo, so Redo is there
  const s0 = await steps();
  await p.evaluate(() => document.querySelectorAll('#skins .sw')[2].click()); await wait(500);
  assert.equal(await steps(), s0 + 1, 'a new tone is one step');
  assert.equal((await st()).skin, 2, 'tone 3 picked');
  await click('#undo'); await wait(500);
  assert.ok(await canRedo(), 'Redo is there');
  const on = await p.evaluate(() => [...document.querySelectorAll('#skins .sw')].findIndex((b) => b.classList.contains('on')));
  assert.ok(on >= 0, 'a tone is shown as picked');
  const s1 = await steps(), before = await st();
  await p.evaluate((i) => document.querySelectorAll('#skins .sw')[i].click(), on); await wait(500);
  assert.equal(await steps(), s1, 'no undo step for the tone already picked');
  assert.ok(await canRedo(), 'Redo is kept after tapping the tone already picked');
  assert.deepEqual(await st(), before, 'nothing changed');
  // Reset body shape on a standard body
  await click('#fitReset'); await wait(600);
  const std = await st();
  assert.ok(!Object.values(std.fit).some((v) => v) && std.muscle === 0.5 && std.weight === 0.5, 'the body is standard');
  await p.evaluate(() => document.querySelectorAll('#skins .sw')[2].click()); await wait(500);
  await click('#undo'); await wait(500);
  assert.ok(await canRedo(), 'Redo is there before Reset');
  const s2 = await steps();
  await click('#fitReset'); await wait(600);
  assert.equal(await steps(), s2, 'no undo step for Reset on a standard body');
  assert.ok(await canRedo(), 'Redo is kept after Reset on a standard body');
  const msg = await p.evaluate(() => document.body.innerText);
  assert.match(msg, /already standard/, 'it says the shape is already standard');
  // a real reset is still one step
  await p.evaluate(() => { window.__ink.state().weight = 0.8; });
  const s3 = await steps();
  await click('#fitReset'); await wait(600);
  assert.equal(await steps(), s3 + 1, 'Reset with a change is one step');
  assert.equal((await st()).weight, 0.5, 'Reset puts the weight back');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('same skin and reset ok');
}
