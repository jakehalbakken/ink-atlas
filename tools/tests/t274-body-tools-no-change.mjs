// Pins and drawing on the body (Plan): Save with nothing changed takes no undo step and leaves
// the project as it was (QA batch 90).
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 500) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const u = () => p.evaluate(() => window.__ink.undoLen());
  const st = () => p.evaluate(() => JSON.stringify(window.__ink.state()));
  const open = async () => {
    await p.click('#projectsBtn'); await wait(300);
    await p.evaluate(() => document.querySelector('#openBodyTools').click());
    await p.waitForSelector('#ink-body-tools [data-save]', { timeout: 20000 }); await wait(800);
  };
  const save = async () => { await p.evaluate(() => document.querySelector('#ink-body-tools [data-save]').click()); await wait(800); };
  for (let k = 0; k < 2; k++) {
    const u0 = await u(), s0 = await st();
    await open(); await save();
    assert.equal(await p.$('#ink-body-tools'), null, 'Save closes the window');
    assert.equal(await u(), u0, 'Save with nothing changed takes no undo step, time ' + (k + 1));
    assert.equal(await st(), s0, 'Save with nothing changed leaves the project as it was');
  }
  console.log('PASS t274 Pins and drawing on the body: Save with nothing changed takes no undo step');
}
