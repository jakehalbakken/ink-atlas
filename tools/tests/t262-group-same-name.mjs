// Renaming a group to the name it already has takes no undo step (QA batch 80). In Layers and groups the
// rename box starts filled with the group's name, so tapping Rename straight away took an empty undo step
// and wiped Redo. Now it says the group is already called that; a real rename is still one step.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1500);
  const S = () => p.evaluate(() => window.__ink.state());
  const steps = () => p.evaluate(() => window.__ink.undoLen());
  const canRedo = () => p.evaluate(() => !document.querySelector('#redo').disabled);
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await click('#ldToggle'); await wait(400); }
  assert.ok((await S()).tattoos.length >= 2, 'two tattoos to group');
  await click('#ldSelect'); await wait(300);
  await p.evaluate(() => [...document.querySelectorAll('#ldPickBar button')].find((b) => b.textContent === 'Pick all').click()); await wait(300);
  await p.evaluate(() => document.querySelector('#ldPickBar .ld-tiles button[aria-label^="Group the"]').click()); await wait(400);
  const g = (await S()).groups[0]; assert.ok(g, 'a group');
  // Hide them, then undo it, so Redo is there
  await p.evaluate(() => document.querySelector('#ldPickBar .ld-tiles button[aria-label^="Hide the"]').click()); await wait(400);
  await click('#undo'); await wait(500);
  assert.ok(await canRedo(), 'Redo is there');
  await p.evaluate(() => document.querySelector('#ldPickBar .ld-tiles button[aria-label^="More for the"]').click()); await wait(500);
  await p.evaluate((n) => document.querySelector(`#ink-layers .il-glist button[aria-label="More for ${n}"]`).click(), g.name); await wait(300);
  const box = '#ink-layers .il-gacts input';
  assert.equal(await p.$eval(box, (e) => e.value), g.name, 'the box starts with the group name');
  const rename = () => p.evaluate(() => [...document.querySelectorAll('#ink-layers .il-gacts button')].find((b) => b.textContent === 'Rename').click());
  const s0 = await steps();
  await rename(); await wait(400);
  assert.equal(await steps(), s0, 'no undo step for the same name');
  assert.ok(await canRedo(), 'Redo is kept');
  assert.match(await p.$eval('#il-status', (e) => e.textContent), /already called/, 'it says so');
  assert.equal((await S()).groups[0].name, g.name, 'name unchanged');
  // a real rename is one step
  await p.evaluate((b) => { const i = document.querySelector(b); i.value = 'Left arm'; }, box);
  await rename(); await wait(400);
  assert.equal(await steps(), s0 + 1, 'a real rename is one step');
  assert.equal((await S()).groups[0].name, 'Left arm', 'renamed');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('group same name ok');
}
