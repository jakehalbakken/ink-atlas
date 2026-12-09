import assert from 'node:assert/strict';
// QA batch 99: the Projects shelf counts tattoos the way Find my saves does: samples are left out,
// art waiting to be placed is counted, and a copy of only the samples says so
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready && window.__ink.ready(), { timeout: 60000 });
  await wait(1200);
  await p.evaluate(async () => {
    const st = JSON.parse(JSON.stringify(window.__ink.state()));
    const samples = JSON.parse(JSON.stringify(st)); samples.tattoos = samples.tattoos.map((t) => ({ ...t, name: String(t.name || 'Tattoo').replace(/ \(sample\)$/, '') + ' (sample)' }));
    const waiting = JSON.parse(JSON.stringify(samples)); waiting.unplacedTattoos = [{ ...st.tattoos[0], id: 'w1', name: 'Waiting rose' }];
    const mine = JSON.parse(JSON.stringify(st)); mine.tattoos = mine.tattoos.map((t, i) => ({ ...t, name: 'Mine ' + i }));
    const db = await new Promise((res, rej) => { const o = indexedDB.open('ink-atlas-project-shelf', 1); o.onupgradeneeded = () => o.result.createObjectStore('projects', { keyPath: 'id' }); o.onsuccess = () => res(o.result); o.onerror = () => rej(o.error); });
    const now = Date.now();
    await new Promise((res) => { const t = db.transaction('projects', 'readwrite'); const s = t.objectStore('projects');
      s.put({ id: 'sh-s', name: 'Just samples', createdAt: now, updatedAt: now - 1000, archived: false, state: samples, images: {} });
      s.put({ id: 'sh-w', name: 'Waiting work', createdAt: now, updatedAt: now - 2000, archived: false, state: waiting, images: {} });
      s.put({ id: 'sh-m', name: 'My own', createdAt: now, updatedAt: now - 3000, archived: false, state: mine, images: {} });
      t.oncomplete = res; }); db.close();
  });
  await p.evaluate(() => document.getElementById('projectsBtn').click()); await wait(400);
  await p.evaluate(() => document.getElementById('openProjects').click()); await wait(1200);
  const rows = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.is-text')].map((x) => [x.querySelector('strong').textContent, x.querySelector('small').textContent])));
  const n = await p.evaluate(() => window.__ink.state().tattoos.length);
  assert.match(rows['Just samples'] || '', /^Only the samples · /, 'a copy of only the samples says so: ' + JSON.stringify(rows));
  assert.match(rows['Waiting work'] || '', /^1 waiting to be placed · /, 'art waiting to be placed is counted: ' + JSON.stringify(rows));
  assert.match(rows['My own'] || '', new RegExp(`^${n} tattoos? · `), 'real tattoos are counted as before: ' + JSON.stringify(rows));
  assert.deepEqual(errs, [], 'no page errors');
  console.log('t283 shelf counts ok', JSON.stringify(rows));
}
