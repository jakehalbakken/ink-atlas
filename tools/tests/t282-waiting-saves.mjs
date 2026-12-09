import assert from 'node:assert/strict';
// QA batch 98: an earlier save whose only work is artwork waiting to be placed counts as work in Find my saves:
// it says how many are waiting, and a blank start still says the tattoos are saved on this device
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  const install = () => p.evaluate(() => {
    const open = () => new Promise((res, rej) => { const r = indexedDB.open('ink-atlas-proto', 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const run = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction('kv', mode); let out; t.oncomplete = () => { db.close(); res(out); }; t.onerror = () => rej(t.error); const r = fn(t.objectStore('kv')); if (r) r.onsuccess = () => { out = r.result; }; }); };
    window.__idb = { get: (k) => run('readonly', (s) => s.get(k)), put: (k, v) => run('readwrite', (s) => { s.put(v, k); }), del: (k) => run('readwrite', (s) => { s.delete(k); }) };
  });
  const ready = () => p.waitForFunction(() => window.__ink && window.__ink.ready && window.__ink.ready(), { timeout: 60000 });
  const reload = async () => { await p.reload({ waitUntil: 'load' }); await ready(); await wait(2200); await install(); };
  const toastText = () => p.evaluate(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent : ''; });
  await ready(); await wait(800); await install();
  await p.evaluate(() => window.__ink.flush());

  // a project whose placed tattoos are all samples and whose own work is one piece waiting to be placed
  await p.evaluate(async () => {
    const r = await window.__idb.get('project');
    const t0 = JSON.parse(JSON.stringify(r.state.tattoos[0]));
    r.state.tattoos = r.state.tattoos.map((t) => ({ ...t, name: String(t.name || 'Tattoo').replace(/ \(sample\)$/, '') + ' (sample)' }));
    r.state.unplacedTattoos = [{ ...t0, id: 'waiting-1', name: 'Waiting rose' }];
    await window.__idb.put('project', r);
  });
  await reload();
  const opened = await p.evaluate(() => (window.__ink.state().unplacedTattoos || []).map((t) => t.name).join(','));
  assert.equal(opened, 'Waiting rose', 'the waiting piece opens');
  const idx = await p.evaluate(() => window.__idb.get('recovery'));
  const kept = (idx || []).find((r) => r.reason === 'When you opened the app');
  assert.ok(kept, 'opening it keeps an earlier save: ' + JSON.stringify((idx || []).map((r) => [r.reason, r.real, r.waiting])));
  assert.equal(kept.waiting, 1, 'the earlier save counts the piece waiting to be placed');

  // the save on this device is gone: the samples come up and it still says the work is saved
  // and an older copy that held only the samples, as saves from before the blank guard can
  await p.evaluate(async () => {
    await window.__idb.del('project');
    const idx = await window.__idb.get('recovery'), k = idx[0], rec = await window.__idb.get('rec:' + k.id);
    await window.__idb.put('rec:old-samples', rec);
    await window.__idb.put('recovery', [...idx, { ...k, id: 'old-samples', at: k.at - 86400000, reason: 'An old samples copy', real: 0, waiting: 0, sig: 'old-samples' }]);
  });
  await reload();
  assert.ok(await p.evaluate(() => window.__ink.looksBlank()), 'the fresh start is blank');
  const said = await toastText();
  assert.match(said, /still saved on this device/, 'a blank start says the work is still saved: ' + said);

  // Find my saves lists it with the piece waiting to be placed, not as no tattoos
  await p.evaluate(() => document.querySelector('#cRecover').click()); await wait(600);
  const rows = await p.evaluate(() => [...document.querySelectorAll('#rcList .card, #rcList button')].map((b) => b.textContent.replace(/\s+/g, ' ').trim()));
  assert.ok(rows.some((t) => /1 waiting to be placed/.test(t)), 'the earlier save says 1 waiting to be placed: ' + JSON.stringify(rows));
  assert.ok(!rows.some((t) => /When you opened the app/.test(t) && /No tattoos|Only the samples/.test(t)), 'it is not listed as having nothing: ' + JSON.stringify(rows));
  assert.ok(rows.some((t) => /Only the samples · An old samples copy/.test(t)), 'a copy of only the samples says so, not 2 tattoos: ' + JSON.stringify(rows));
  assert.deepEqual(errs, []);
  console.log('PASS t282 a save holding only art waiting to be placed is counted, offered and listed in Find my saves');
}
