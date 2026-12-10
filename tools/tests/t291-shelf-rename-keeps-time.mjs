import assert from 'node:assert/strict';
// QA batch 107: renaming a project in Projects (to a new name or the same one), archiving it or putting it back
// keeps when it was last saved, so it keeps its time and its place in the list; only a save moves it up
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready && window.__ink.ready(), { timeout: 60000 });
  await wait(1200);
  const now = Date.now(), T = { a: now - 3600e3, b: now - 2 * 3600e3, c: now - 3 * 3600e3 };
  await p.evaluate(async (T) => {
    const st = JSON.parse(JSON.stringify(window.__ink.state()));
    const db = await new Promise((res, rej) => { const o = indexedDB.open('ink-atlas-project-shelf', 1); o.onupgradeneeded = () => o.result.createObjectStore('projects', { keyPath: 'id' }); o.onsuccess = () => res(o.result); o.onerror = () => rej(o.error); });
    await new Promise((res) => { const t = db.transaction('projects', 'readwrite'); const s = t.objectStore('projects');
      s.put({ id: 'sh-a', name: 'Sleeve plan', createdAt: T.a, updatedAt: T.a, archived: false, state: st, images: {} });
      s.put({ id: 'sh-b', name: 'Back piece', createdAt: T.b, updatedAt: T.b, archived: false, state: st, images: {} });
      s.put({ id: 'sh-c', name: 'Old ideas', createdAt: T.c, updatedAt: T.c, archived: false, state: st, images: {} });
      t.oncomplete = res; }); db.close();
  }, T);
  const stored = () => p.evaluate(async () => { const db = await new Promise((res) => { const o = indexedDB.open('ink-atlas-project-shelf', 1); o.onsuccess = () => res(o.result); }); const rows = await new Promise((res) => { const r = db.transaction('projects').objectStore('projects').getAll(); r.onsuccess = () => res(r.result); }); db.close(); return Object.fromEntries(rows.map((r) => [r.id, { name: r.name, at: r.updatedAt, archived: !!r.archived }])); });
  const order = () => p.evaluate(() => [...document.querySelectorAll('.is-text strong')].map((x) => x.textContent));
  const msg = () => p.evaluate(() => document.querySelector('.is-message').textContent);
  const article = (name) => `[...document.querySelectorAll('.is-list article')].find((a) => a.querySelector('.is-text strong').textContent === ${JSON.stringify(name)})`;
  const tap = (name, label) => p.evaluate((sel, label) => { const a = eval(sel); a.querySelector('.is-more').click(); const b = [...a.querySelectorAll('.is-actions button')].find((x) => x.textContent === label); b.click(); }, article(name), label);
  const rename = async (name, to) => { await tap(name, 'Rename'); await wait(200); await p.evaluate((sel, to) => { const a = eval(sel); a.querySelector('.is-actions input').value = to; [...a.querySelectorAll('.is-actions button')].find((x) => x.textContent === 'Save name').click(); }, article(name), to); await wait(700); };
  await p.evaluate(() => document.getElementById('projectsBtn').click()); await wait(400);
  await p.evaluate(() => document.getElementById('openProjects').click()); await wait(1200);
  assert.deepEqual(await order(), ['Sleeve plan', 'Back piece', 'Old ideas'], 'newest save first');
  // the same name, with spaces round it
  await rename('Old ideas', '  Old ideas ');
  let s = await stored();
  assert.equal(s['sh-c'].at, T.c, 'the same name keeps when it was saved: ' + JSON.stringify(s));
  assert.deepEqual(await order(), ['Sleeve plan', 'Back piece', 'Old ideas'], 'the same name keeps its place');
  assert.match(await msg(), /already called Old ideas/, 'says it already has that name');
  // a new name
  await rename('Old ideas', 'Forearm ideas');
  s = await stored();
  assert.equal(s['sh-c'].name, 'Forearm ideas', 'renamed');
  assert.equal(s['sh-c'].at, T.c, 'a rename keeps when it was saved: ' + JSON.stringify(s));
  assert.deepEqual(await order(), ['Sleeve plan', 'Back piece', 'Forearm ideas'], 'a rename keeps its place');
  assert.match(await msg(), /Renamed to Forearm ideas/, 'says what it is called now');
  // archive and put back
  await tap('Back piece', 'Archive'); await wait(700);
  s = await stored(); assert.ok(s['sh-b'].archived, 'archived'); assert.equal(s['sh-b'].at, T.b, 'archiving keeps when it was saved');
  await p.evaluate(() => document.querySelector('[data-archive]').click()); await wait(700);
  await p.evaluate((sel) => [...eval(sel).querySelectorAll('.is-line button')].find((x) => x.textContent === 'Put back').click(), article('Back piece')); await wait(700);
  s = await stored(); assert.ok(!s['sh-b'].archived, 'put back'); assert.equal(s['sh-b'].at, T.b, 'putting back keeps when it was saved');
  await p.evaluate(() => document.querySelector('[data-archive]').click()); await wait(700);
  assert.deepEqual(await order(), ['Sleeve plan', 'Back piece', 'Forearm ideas'], 'archive and put back keep its place');
  // a new copy still goes to the top
  await p.evaluate(() => { document.querySelector('[data-name]').value = 'Fresh copy'; document.querySelector('[data-save]').click(); }); await wait(900);
  assert.equal((await order())[0], 'Fresh copy', 'a new save goes first');
  assert.deepEqual(errs, [], 'no page errors');
  console.log('t291 shelf rename keeps time ok', JSON.stringify(await order()));
}
