// Undo names saved layouts, checkpoints and views (QA batch 124). Saving a layout re-read every
// tattoo's place, which changed the last decimal of a sample tattoo's facing, so Undo said "Undid the
// change to Sprig (sample)", a tattoo nobody touched, and a checkpoint or a view said the same. A
// change to the measured wrap, layouts, checkpoints, views or artwork boards said "the last change".
// Now each says what it was, in the toast and in Go back to.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 500) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(800);
  const closePlanning = () => p.evaluate(() => { for (const b of document.querySelectorAll('.ink-planning button')) if (/^(Done|Close)$/.test(b.textContent.trim())) { b.click(); break; } });
  const toast = () => p.evaluate(() => document.querySelector('#toast').textContent.trim());
  const save = async (tab) => {
    await p.click('#projectsBtn'); await p.click('#openPlanning'); await wait();
    if (tab) await p.click(`[data-tab="${tab}"]`); else await p.type('.ink-planning [data-name]', 'First layout');
    await p.click('.ink-planning [data-save]'); await wait(); await closePlanning(); await wait(400);
  };
  for (const [tab, key, words] of [[null, 'layouts', 'Undid the saved layouts.'], ['checkpoints', 'checkpoints', 'Undid the checkpoints.'], ['views', 'views', 'Undid the saved views.']]) {
    await save(tab);
    assert.equal(await p.evaluate((k) => (window.__ink.state()[k] || []).length, key), 1, `${key}: one is saved`);
    // Go back to lists the step by name too
    const top = await p.evaluate(() => (window.__ink.history()[0] || {}).words);
    assert.equal(top, words.replace(/^Undid t/, 'T').replace(/\.$/, ''), `${key}: Go back to names it`);
    await wait(300);
    await p.evaluate(() => document.querySelector('#undo').click()); await wait(300);
    assert.equal(await toast(), words, `${key}: Undo says what it put back`);
    assert.equal(await p.evaluate((k) => (window.__ink.state()[k] || []).length, key), 0, `${key}: Undo takes it back`);
    await p.evaluate(() => document.querySelector('#redo').click()); await wait(300);
    assert.equal(await toast(), words.replace('Undid', 'Redid'), `${key}: Redo says it too`);
  }
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS t306 Undo names saved layouts, checkpoints and views');
}
