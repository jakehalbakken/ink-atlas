// A width that changes nothing takes no undo step (QA batch 78). Tapping 2 in a second time in More
// controls, or typing the width a tattoo already has, used to add an undo step that changed nothing and
// wiped Redo. Now it leaves Undo and Redo alone; a real change is still one step.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.evaluate(() => document.querySelector('#ldList .ld-tat').click()); await wait(600);
  const id = await p.evaluate(() => window.__ink.selected());
  assert.ok(id, 'a tattoo is selected');
  const width = () => p.evaluate((i) => window.__ink.state().tattoos.find((t) => t.id === i).width, id);
  const steps = () => p.evaluate(() => window.__ink.undoLen());
  const canRedo = () => p.evaluate(() => !document.querySelector('#redo').disabled);
  const inch = (n) => p.$eval(`[data-inch="${n}"]`, (e) => e.click());
  const typeW = (v) => p.evaluate((v) => { const n = document.querySelector('#exactWidth'); n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  // 2 in then 3 in: two real steps
  await inch(2); await wait(400); const w2 = await width();
  await inch(3); await wait(400); const w3 = await width();
  assert.ok(Math.abs(w3 / w2 - 1.5) < 1e-6, '3 in is half again as wide as 2 in');
  await p.evaluate(() => document.querySelector('#undo').click()); await wait(500);
  assert.ok(Math.abs((await width()) - w2) < 1e-12, 'Undo puts 2 in back');
  assert.ok(await canRedo(), 'Redo is there');
  const s0 = await steps();
  // 2 in again: nothing changes, no step, Redo kept
  await inch(2); await wait(400);
  assert.equal(await steps(), s0, 'no undo step for a second tap on 2 in');
  assert.ok(await canRedo(), 'Redo is kept after 2 in again');
  // the same width typed: no step, Redo kept, the box shows the width
  await typeW('2'); await wait(400);
  assert.equal(await steps(), s0, 'no undo step for the same width typed');
  assert.ok(await canRedo(), 'Redo is kept after typing the same width');
  assert.equal(await p.$eval('#exactWidth', (e) => e.value), '2.00', 'the box shows the width');
  await p.evaluate(() => document.querySelector('#redo').click()); await wait(500);
  assert.ok(Math.abs((await width()) - w3) < 1e-12, 'Redo brings 3 in back');
  // a typed real change is still one step
  const s1 = await steps();
  await typeW('2.5'); await wait(400);
  assert.equal(await steps(), s1 + 1, 'a typed width is one step');
  assert.ok(Math.abs((await width()) / w2 - 1.25) < 1e-6, '2.5 in');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('width same size ok');
}
