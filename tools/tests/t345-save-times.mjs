// QA batch 176: Find my saves gives each earlier save a time that reads right: "Yesterday" for
// yesterday, the year on a save from another year, and "Time not known" (never "Invalid Date" or a
// 1970 date) for a save that kept no time.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const idb = (fn, ...a) => p.evaluate(async (src, a) => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open('ink-atlas-proto', 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const run = (mode, f) => new Promise((res, rej) => { const t = db.transaction('kv', mode); let out; t.oncomplete = () => { db.close(); res(out); }; t.onerror = () => rej(t.error); const r = f(t.objectStore('kv')); if (r) r.onsuccess = () => { out = r.result; }; });
    return (new Function('run', 'a', 'return (' + src + ')(run, a)'))(run, a);
  }, fn.toString(), a);
  const project = await idb((run) => run('readonly', (s) => s.get('project')));
  const now = new Date(), yest = new Date(now); yest.setDate(now.getDate() - 1); yest.setHours(9, 5, 0, 0);
  const old = new Date(now.getFullYear() - 1, 2, 14, 16, 30);
  const entries = [['zzYest', yest.getTime(), 'test yesterday'], ['zzOld', old.getTime(), 'test last year'], ['zzNone', 0, 'test no time']]
    .map(([id, at, reason]) => ({ id, at, reason, tattoos: 2, real: 2, waiting: 0, sig: id, imageKeys: project.imageKeys || [] }));
  await idb((run, a) => run('readwrite', (s) => { const [list, st] = a; for (const e of list) s.put({ state: st, imageKeys: e.imageKeys }, 'rec:' + e.id); s.put(list, 'recovery'); }), entries, project.state);
  await p.reload({ waitUntil: 'load' });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(2000);
  await p.evaluate(() => { document.getElementById('shareBtn').click(); }); await wait(400);
  await p.evaluate(() => document.getElementById('cRecover').click()); await wait(1200);
  const rows = await p.evaluate(() => [...document.querySelectorAll('#recover button, #recover .card, #recover [role=button]')].map((b) => b.textContent.replace(/\s+/g, ' ').trim()).filter((t) => /test (yesterday|last year|no time)/.test(t)));
  const find = (k) => rows.find((t) => t.includes(k)) || '';
  const yr = String(now.getFullYear() - 1);
  assert.ok(/Yesterday, /.test(find('test yesterday')), 'yesterday reads Yesterday: ' + find('test yesterday'));
  assert.ok(find('test last year').includes(yr), 'last year shows the year ' + yr + ': ' + find('test last year'));
  assert.ok(/Time not known/.test(find('test no time')) && !/Invalid|1970|1969/.test(find('test no time')), 'no time reads Time not known: ' + find('test no time'));
  assert.deepEqual(errs, [], 'no page errors');
  console.log('t345 ok', JSON.stringify(rows));
}
