// Line up with your photos names its copies once (QA batch 125). Saving a fitted copy added
// " · fitted copy" to the project's name, and the earlier copy kept in Projects got " · before fitting",
// every time: fitting twice read "My tattoos · fitted copy · fitted copy", and opening the kept copy and
// fitting it read "· before fitting · fitted copy". A long name was not kept within 80 letters either.
// Now an earlier ending comes off first and the name stays within 80.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 600) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  const name = () => p.evaluate(() => window.__ink.state().projectName);
  const shelfNames = () => p.evaluate(() => new Promise((res) => { const o = indexedDB.open('ink-atlas-project-shelf'); o.onsuccess = () => { const db = o.result; const r = db.transaction('projects', 'readonly').objectStore('projects').getAll(); r.onsuccess = () => { res(r.result.map((x) => x.name).sort()); db.close(); }; }; }));
  const fit = async (h) => {
    await p.click('#projectsBtn'); await wait(300); await p.click('#openPhotoFit'); await wait(900);
    await p.$eval('[data-param=heightCm]', (e, h) => { e.value = String(h); e.dispatchEvent(new Event('input', { bubbles: true })); }, h);
    await p.click('#ink-photo-fit [data-apply]'); await wait(1500);
    assert.equal(await p.evaluate(() => !!document.querySelector('#ink-photo-fit')), false, 'the fitting screen closes');
  };
  await p.evaluate(() => window.__ink.renameProject ? window.__ink.renameProject('Sleeve plan') : null);
  const start = await name();
  const base = start || 'My tattoos';
  await fit(185);
  assert.equal(await name(), base + ' · fitted copy', 'the first fit names the copy once');
  await fit(190);
  assert.equal(await name(), base + ' · fitted copy', 'fitting the fitted copy again does not add a second ending');
  assert.equal(await p.evaluate(() => window.__ink.state().heightCm), 190, 'the second fit took');
  const kept = await shelfNames();
  assert.ok(kept.every((n) => !/fitted copy · |before fitting · | · before fitting · before fitting/.test(n)), 'no kept copy stacks endings: ' + kept.join(' | '));
  assert.ok(kept.every((n) => n.length <= 80), 'every kept name fits in 80');
  assert.ok(kept.includes(base + ' · before fitting'), 'the earlier copy is kept as "' + base + ' · before fitting": ' + kept.join(' | '));
  // a long name stays within 80 and keeps its ending
  const long = 'A very long name for a whole arm sleeve plan with flowers and a cactus at the ankle';
  await p.evaluate((n) => { const s = window.__ink.state(); s.projectName = n; }, long);
  await fit(180);
  const now = await name();
  assert.ok(now.length <= 80 && now.endsWith(' · fitted copy'), 'a long name is cut to fit and keeps its ending: ' + now);
  const kept2 = await shelfNames();
  assert.ok(kept2.some((n) => n.length <= 80 && n.endsWith(' · before fitting') && n.startsWith('A very long name')), 'the long earlier copy keeps its ending: ' + kept2.join(' | '));
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t307 fitted copies are named once and within 80 letters');
}
