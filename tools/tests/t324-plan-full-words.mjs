// Layouts and views says what is wrong in plain words (QA batch 142). A full list used to say 'This project can
// keep 24 views, including archived items. There is not room for another saved item. No items were changed.',
// and the wipe between two layouts on different bodies said 'Live comparison currently needs both saved plans
// and the open project to use the same body, fit and skin. Saved-picture comparison remains available.'
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 500) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const status = () => p.evaluate(() => document.querySelector('.ink-planning .ip-status').textContent.trim());
  const save = async () => { await p.click('.ink-planning [data-save]'); await wait(700); };
  const open = async () => { await p.click('#projectsBtn'); await p.click('#openPlanning'); await wait(); };
  const close = async () => { await p.click('.ink-planning [data-close]'); await wait(); };

  // 24 saved views fill the list; one more says so plainly and saves nothing
  await p.evaluate(() => {
    const s = JSON.parse(JSON.stringify(window.__ink.state()));
    s.views = Array.from({ length: 24 }, (_, i) => ({ id: 'v' + i, name: 'View ' + (i + 1), at: Date.now(), archived: i > 20, view: { pos: [0, 1, 3], target: [0, 1, 0] } }));
    window.__ink.loadState(s);
  });
  await wait(600); await open();
  await p.click('[data-tab="views"]'); await wait(300);
  await save();
  const full = await status();
  assert.match(full, /already has 24 saved views/, 'a full list of views says how many it keeps: ' + full);
  assert.match(full, /Archived ones count/, 'and that archived ones count: ' + full);
  assert.doesNotMatch(full, /items|There is not room|No items/, 'no stiff words: ' + full);
  assert.equal((await p.evaluate(() => window.__ink.state().views.length)), 24, 'nothing was saved');

  // three size studies with room for only two
  await p.click('[data-tab="layouts"]'); await wait(300);
  await p.evaluate(() => {
    const s = JSON.parse(JSON.stringify(window.__ink.state()));
    const base = JSON.parse(JSON.stringify(s)); delete base.layouts; delete base.checkpoints; delete base.views;
    s.layouts = Array.from({ length: 18 }, (_, i) => ({ id: 'l' + i, name: 'Layout ' + (i + 1), at: Date.now(), archived: false, state: base }));
    window.__ink.loadState(s);
  });
  await wait(600);
  await p.click('.ink-planning [data-size-study]'); await wait(900);
  const study = await status();
  assert.match(study, /room for 3 more layouts/, 'a size study without room says how many it needs: ' + study);
  assert.doesNotMatch(study, /items|size studies\. No/, 'no stiff words: ' + study);
  assert.equal((await p.evaluate(() => window.__ink.state().layouts.length)), 18, 'no layouts were added');
  await close();

  // the wipe between two layouts made on different bodies
  await p.evaluate(() => {
    const s = JSON.parse(JSON.stringify(window.__ink.state()));
    const base = JSON.parse(JSON.stringify(s)); delete base.layouts; delete base.checkpoints; delete base.views;
    const other = JSON.parse(JSON.stringify(base)); other.weight = Math.min(1, (other.weight ?? 0.5) + 0.3);
    s.layouts = [{ id: 'la', name: 'This body', at: Date.now(), archived: false, state: base }, { id: 'lb', name: 'Heavier', at: Date.now(), archived: false, state: other }];
    window.__ink.loadState(s);
  });
  await wait(600); await open();
  await p.evaluate(() => { const r = document.querySelector('.ink-planning'); r.querySelector('[data-compare-a]').value = 'la'; r.querySelector('[data-compare-b]').value = 'lb'; });
  await p.click('.ink-planning [data-compare-3d]'); await wait(1500);
  const wipe = await status();
  assert.match(wipe, /^The wipe works only when/, 'the wipe says what it needs: ' + wipe);
  assert.match(wipe, /Pictures side by side/, 'and names the button that does work: ' + wipe);
  assert.doesNotMatch(wipe, /Live comparison|Saved-picture|Compare pictures/, 'no old words: ' + wipe);
  await close();
  assert.deepEqual(errors, []);
  console.log('PASS t324 Layouts and views says a full list and a wipe on different bodies in plain words', JSON.stringify([full, study, wipe]));
}
