import assert from 'node:assert/strict';
// QA batch 108: Duplicate in Projects names each copy like a duplicated layer ("Name copy", "Name copy 2"),
// a copy of a copy counts on instead of piling up "copy copy", and a long name still ends in copy instead of
// being cut back to the very name it came from; the message says what the copy is called
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready && window.__ink.ready(), { timeout: 60000 });
  await wait(1200);
  const LONG = 'A very long name for the left arm sleeve with the roses and the swallows and t';
  assert.equal(LONG.length, 78);
  const now = Date.now();
  await p.evaluate(async ({ now, LONG }) => {
    const st = JSON.parse(JSON.stringify(window.__ink.state()));
    const db = await new Promise((res, rej) => { const o = indexedDB.open('ink-atlas-project-shelf', 1); o.onupgradeneeded = () => o.result.createObjectStore('projects', { keyPath: 'id' }); o.onsuccess = () => res(o.result); o.onerror = () => rej(o.error); });
    await new Promise((res) => { const t = db.transaction('projects', 'readwrite'); const s = t.objectStore('projects');
      s.put({ id: 'sh-a', name: 'Sleeve plan', createdAt: now - 3600e3, updatedAt: now - 3600e3, archived: false, state: st, images: {} });
      s.put({ id: 'sh-l', name: LONG, createdAt: now - 7200e3, updatedAt: now - 7200e3, archived: false, state: st, images: {} });
      t.oncomplete = res; }); db.close();
  }, { now, LONG });
  const names = () => p.evaluate(async () => { const db = await new Promise((res) => { const o = indexedDB.open('ink-atlas-project-shelf', 1); o.onsuccess = () => res(o.result); }); const rows = await new Promise((res) => { const r = db.transaction('projects').objectStore('projects').getAll(); r.onsuccess = () => res(r.result); }); db.close(); return rows.map((r) => r.name).sort(); });
  const msg = () => p.evaluate(() => document.querySelector('.is-message').textContent);
  const dup = async (name) => { await p.evaluate((name) => { const a = [...document.querySelectorAll('.is-list article')].find((x) => x.querySelector('.is-text strong').textContent === name); a.querySelector('.is-more').click(); [...a.querySelectorAll('.is-actions button')].find((x) => x.textContent === 'Duplicate').click(); }, name); await wait(900); };
  await p.evaluate(() => document.getElementById('projectsBtn').click()); await wait(400);
  await p.evaluate(() => document.getElementById('openProjects').click()); await wait(1200);
  await dup('Sleeve plan');
  assert.ok((await names()).includes('Sleeve plan copy'), 'first copy: ' + JSON.stringify(await names()));
  assert.match(await msg(), /called Sleeve plan copy\./, 'says what the copy is called');
  await dup('Sleeve plan');
  assert.ok((await names()).includes('Sleeve plan copy 2'), 'second copy counts on: ' + JSON.stringify(await names()));
  await dup('Sleeve plan copy');
  const n = await names();
  assert.ok(n.includes('Sleeve plan copy 3') && !n.some((x) => /copy copy/.test(x)), 'a copy of a copy counts on: ' + JSON.stringify(n));
  await dup(LONG);
  const longs = (await names()).filter((x) => x.startsWith('A very long name'));
  assert.equal(longs.length, 2, 'the long one has a copy');
  const c = longs.find((x) => x !== LONG);
  assert.ok(c && c.endsWith(' copy') && c.length <= 80, 'a long name still ends in copy: ' + JSON.stringify(c));
  assert.equal(new Set(await names()).size, (await names()).length, 'no two projects share a name');
  assert.deepEqual(errs, [], 'no page errors');
  console.log('t292 shelf copy names ok', JSON.stringify(await names()));
}
