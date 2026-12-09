// Try exact numbers: Save with nothing changed, or with a change taken back inside the draft,
// takes no undo step, leaves the project as it was and keeps Redo (QA batch 92).
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 600) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const u = () => p.evaluate(() => window.__ink.undoLen());
  const st = () => p.evaluate(() => JSON.stringify(window.__ink.state()));
  const redoOn = () => p.$eval('#redo', (e) => !e.disabled);
  const open = async () => {
    await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; document.querySelector('#preciseBox').open = true; });
    await p.click('#bDraft'); await p.waitForSelector('.placement-draft'); await wait();
  };
  await p.click('#ldList .ld-tat'); await wait();
  // something to redo: a rename taken back
  await p.evaluate(() => { const n = document.querySelector('#name'); n.value = 'Draft check'; n.dispatchEvent(new Event('change', { bubbles: true })); });
  await wait(); await p.click('#undo'); await wait();
  assert.ok(await redoOn(), 'Redo is on before the draft');
  let u0 = await u(), s0 = await st();
  await open();
  await p.click('.placement-draft [data-save]'); await wait(900);
  assert.equal(await p.$('.placement-draft'), null, 'Save closes the draft');
  assert.equal(await u(), u0, 'Save with nothing changed takes no undo step');
  assert.equal(await st(), s0, 'Save with nothing changed leaves the project as it was');
  assert.ok(await redoOn(), 'Save with nothing changed keeps Redo');
  // a change taken back inside the draft
  await open();
  await p.$eval('.placement-draft [data-field=width]', (e) => { e.value = '18'; e.dispatchEvent(new Event('change')); }); await wait();
  await p.click('.placement-draft [data-undo]'); await wait();
  await p.click('.placement-draft [data-save]'); await wait(900);
  assert.equal(await p.$('.placement-draft'), null);
  assert.equal(await u(), u0, 'a change taken back in the draft takes no undo step');
  assert.equal(await st(), s0);
  // a real change is still one step
  await open();
  await p.$eval('.placement-draft [data-field=width]', (e) => { e.value = '18'; e.dispatchEvent(new Event('change')); }); await wait();
  await p.click('.placement-draft [data-save]'); await wait(900);
  assert.equal(await u(), u0 + 1, 'a real change is one undo step');
  assert.ok(await p.evaluate(() => window.__ink.state().tattoos.some((t) => t.width === 0.18)), 'the width is saved');
  await p.click('#undo'); await wait();
  assert.equal(await st(), s0, 'Undo puts it back');
  console.log('PASS Try exact numbers: Save with nothing changed takes no undo step and keeps Redo');
}
