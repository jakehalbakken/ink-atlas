import assert from 'node:assert/strict';
// QA batch 101: opening a copy from Find my saves says how many tattoos it holds the way Find my saves
// lists it: the samples left out and art waiting to be placed counted, not every tattoo with the samples
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  const install = () => p.evaluate(() => {
    const open = () => new Promise((res, rej) => { const r = indexedDB.open('ink-atlas-proto', 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const run = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction('kv', mode); let out; t.oncomplete = () => { db.close(); res(out); }; t.onerror = () => rej(t.error); const r = fn(t.objectStore('kv')); if (r) r.onsuccess = () => { out = r.result; }; }); };
    window.__idb = { get: (k) => run('readonly', (s) => s.get(k)), put: (k, v) => run('readwrite', (s) => { s.put(v, k); }) };
  });
  const ready = () => p.waitForFunction(() => window.__ink && window.__ink.ready && window.__ink.ready(), { timeout: 60000 });
  await ready(); await wait(800); await install();
  await p.evaluate(() => window.__ink.flush());

  // an earlier save holding two tattoos of mine, the rest samples, and one piece waiting to be placed
  const made = await p.evaluate(async () => {
    const r = await window.__idb.get('project');
    const st = JSON.parse(JSON.stringify(r.state));
    if (st.tattoos.length < 3) st.tattoos.push(...JSON.parse(JSON.stringify(st.tattoos)).map((t, i) => ({ ...t, id: 'extra-' + i })));
    st.tattoos = st.tattoos.map((t, i) => ({ ...t, name: i < 2 ? 'Mine ' + (i + 1) : String(t.name || 'Tattoo').replace(/ \(sample\)$/, '') + ' (sample)' }));
    st.unplacedTattoos = [{ ...JSON.parse(JSON.stringify(st.tattoos[0])), id: 'waiting-1', name: 'Waiting rose' }];
    const keys = r.imageKeys || r.keys || [];
    await window.__idb.put('rec:counted-copy', { state: st, imageKeys: keys });
    const idx = (await window.__idb.get('recovery')) || [];
    await window.__idb.put('recovery', [{ id: 'counted-copy', at: Date.now() - 60000, reason: 'A counted copy', tattoos: st.tattoos.length, real: 2, waiting: 1, sig: 'counted-copy', imageKeys: keys }, ...idx]);
    return st.tattoos.length;
  });
  assert.ok(made >= 3, 'the copy holds samples as well as my own tattoos');
  await p.reload({ waitUntil: 'load' }); await ready(); await wait(2200);

  await p.evaluate(() => document.querySelector('#cRecover').click()); await wait(700);
  const clicked = await p.evaluate(() => { const b = [...document.querySelectorAll('#rcList button, #rcList .card')].find((e) => /A counted copy/.test(e.textContent)); if (!b) return ''; const t = b.textContent.replace(/\s+/g, ' ').trim(); b.click(); return t; });
  assert.match(clicked, /2 tattoos, 1 waiting to be placed/, 'Find my saves lists it with my two tattoos and the waiting piece: ' + clicked);
  let said = '';
  for (let i = 0; i < 40 && !/Opened/.test(said); i++) { await wait(250); said = await p.evaluate(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent : ''; }); }
  assert.match(said, /Opened the earlier save: 2 tattoos, 1 waiting to be placed\./, 'the toast counts it the same way: ' + said);
  assert.ok(!new RegExp(`Opened the earlier save: ${made} tattoos`).test(said), 'the samples are not counted as tattoos: ' + said);
  const now = await p.evaluate(() => ({ n: window.__ink.state().tattoos.length, w: (window.__ink.state().unplacedTattoos || []).length }));
  assert.deepEqual(now, { n: made, w: 1 }, 'the copy opened whole');
  assert.deepEqual(errs, []);
  console.log('PASS t285 opening a copy from Find my saves counts its tattoos the way Find my saves lists them');
}
