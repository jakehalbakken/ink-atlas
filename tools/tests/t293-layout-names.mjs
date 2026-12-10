// Layouts and views: saving a layout, checkpoint or view under a name already in the list gives it
// the next free number, and Save at 2, 3 and 4 in twice gives the second set numbered names, so the
// list and Compare two can tell them apart; a name of only spaces saves with the date (QA batch 109).
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 500) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  await p.click('#projectsBtn'); await p.click('#openPlanning'); await wait();
  const names = (tab) => p.evaluate((tab) => (window.__ink.state()[tab] || []).map((x) => x.name), tab);
  const save = async (name) => {
    await p.evaluate((name) => { const i = document.querySelector('.ink-planning [data-name]'); i.value = name; }, name);
    await p.click('.ink-planning [data-save]'); await wait(700);
  };
  for (const tab of ['layouts', 'checkpoints', 'views']) {
    await p.click(`[data-tab="${tab}"]`); await wait(250);
    await save('Front'); await save('Front'); await save('Front');
    const got = (await names(tab)).filter((n) => n.startsWith('Front'));
    assert.deepEqual(got, ['Front', 'Front 2', 'Front 3'], tab + ': the same name gets the next number');
    const status = await p.evaluate(() => document.querySelector('.ink-planning .ip-status').textContent);
    assert.ok(status.includes('Front 3'), tab + ': the message says the name it got: ' + status);
    await save('   ');
    const last = (await names(tab)).at(-1);
    assert.ok(last && last !== 'Untitled' && /\d/.test(last), tab + ': only spaces saves with the date, not Untitled: ' + last);
  }
  await p.click('[data-tab="layouts"]'); await wait(250);
  const study = async () => { await p.click('.ink-planning [data-size-study]'); await wait(900); };
  const piece = await p.evaluate(() => document.querySelector('.ink-planning [data-piece] option')?.textContent);
  assert.ok(piece, 'a planned tattoo to try at other sizes');
  await study(); await study();
  const sizes = (await names('layouts')).filter((n) => n.startsWith(piece + ' at '));
  assert.deepEqual(sizes, [2, 3, 4].map((i) => `${piece} at ${i} in`).concat([2, 3, 4].map((i) => `${piece} at ${i} in 2`)), 'a second size study is numbered');
  const all = await names('layouts');
  assert.equal(new Set(all).size, all.length, 'no two layouts share a name');
  const pick = await p.evaluate(() => [...document.querySelectorAll('.ink-planning [data-compare-a] option')].map((o) => o.textContent));
  assert.equal(new Set(pick).size, pick.length, 'Compare two lists every layout once by name');
  await p.click('.ink-planning [data-close]'); await wait();
  assert.deepEqual(errors, []);
  console.log('PASS t293 saved layouts, checkpoints and views get names you can tell apart', JSON.stringify(sizes));
}
