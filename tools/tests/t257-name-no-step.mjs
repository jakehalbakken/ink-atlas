// Renaming a tattoo to the same name takes no undo step (QA batch 75). A space typed at the end of the name,
// or the name cleared by mistake, used to add an undo step that changed nothing and wiped Redo; a cleared
// name also became "Tattoo". Now the name stays as it was, like a Layers line does, and Redo is kept.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.evaluate(() => document.querySelector('#ldList .ld-tat').click()); await wait(600);
  const name = () => p.evaluate(() => window.__ink.state().tattoos.find((t) => t.id === document.querySelector('#ldList .ld-tat.sel, #ldList .ld-tat[aria-selected="true"]')?.dataset.id)?.name ?? document.querySelector('#name').value);
  const setName = (v) => p.evaluate((v) => { const n = document.querySelector('#name'); n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const steps = () => p.evaluate(() => window.__ink.undoLen());
  const was = await p.$eval('#name', (e) => e.value);
  assert.ok(was.length > 0, 'a named tattoo is picked');
  // a real rename takes one step, and Undo then leaves something to Redo
  await setName(was + ' two'); await wait(300);
  const s1 = await steps();
  assert.equal(await p.$eval('#name', (e) => e.value), was + ' two', 'renamed');
  await p.evaluate(() => document.querySelector('#undo').click()); await wait(500);
  assert.equal(await p.$eval('#name', (e) => e.value), was, 'Undo puts the name back');
  const canRedo = () => p.evaluate(() => !document.querySelector('#redo').disabled);
  assert.ok(await canRedo(), 'Redo is there');
  const s0 = await steps();
  // a space at the end changes nothing: no step, Redo kept
  await setName(was + '  '); await wait(300);
  assert.equal(await steps(), s0, 'no undo step for the same name');
  assert.ok(await canRedo(), 'Redo is kept');
  assert.equal(await p.$eval('#name', (e) => e.value), was, 'the box shows the name as it is');
  // a cleared name keeps the name it had
  await setName('   '); await wait(300);
  assert.equal(await steps(), s0, 'no undo step for a cleared name');
  assert.equal(await p.$eval('#name', (e) => e.value), was, 'a cleared name stays as it was');
  assert.ok(await canRedo(), 'Redo still kept');
  await p.evaluate(() => document.querySelector('#redo').click()); await wait(500);
  assert.equal(await p.$eval('#name', (e) => e.value), was + ' two', 'Redo brings the rename back');
  assert.ok(s1 >= 1);
  assert.deepEqual(errors, [], 'no page errors');
  console.log('name no step ok');
}
