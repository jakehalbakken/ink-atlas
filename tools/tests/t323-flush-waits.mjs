// QA batch 140: a save asked for while another is being written is not over until the newest change is
// on the device. flushSave used to return at once when a save was already running (it only noted that
// another was needed), so the app leaving the screen or a reload right then could lose the last change.
// t21 showed it: an old Ink Atlas backup opened just after another save was sometimes gone after a
// reload. A flush while the only change is still being written waits for it too. Here the first write is held open on purpose, a second change is made and flushed, and the
// flush must not finish before that second change has been written.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  await p.evaluate(() => window.__ink.flush()); await wait(500);

  const r = await p.evaluate(async () => {
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    window.__puts = []; window.__hold = true;
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (key === 'project' && value && value.state) {
        window.__puts.push(value.state.weight);
        // keep this write's transaction open while __hold is set, as a slow device would
        if (window.__hold) { const st = this; const spin = () => { if (!window.__hold) return; const g = st.get('__keep-open'); g.onsuccess = spin; }; spin(); }
      }
      return put.call(this, value, key);
    };
    window.__ink.setShape({ weight: 0.62 });
    window.__ink.flush();
    for (let i = 0; i < 200 && !window.__puts.length; i++) await sleep(10);
    const first = window.__puts.slice();
    window.__ink.setShape({ weight: 0.31 });
    let atDone = null;
    const second = window.__ink.flush().then(() => { atDone = window.__puts.slice(); });
    await sleep(400);
    const beforeRelease = atDone;
    window.__hold = false;
    await second;
    IDBObjectStore.prototype.put = put;
    return { first, beforeRelease, atDone };
  });
  console.log('writes:', JSON.stringify(r));
  assert.deepEqual(r.first, [0.62], 'the first write is held open');
  assert.equal(r.beforeRelease, null, 'the second flush waits while the first write is still going');
  assert.equal(r.atDone.at(-1), 0.31, 'when the second flush is over, the newest change has been written');

  // the same with nothing newer: a flush while the only change is still being written waits for that write
  const r2 = await p.evaluate(async () => {
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    window.__puts = []; window.__hold = true;
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (key === 'project' && value && value.state) {
        window.__puts.push(value.state.weight);
        if (window.__hold) { const st = this; const spin = () => { if (!window.__hold) return; const g = st.get('__keep-open'); g.onsuccess = spin; }; spin(); }
      }
      return put.call(this, value, key);
    };
    window.__ink.setShape({ weight: 0.47 });
    window.__ink.flush();
    for (let i = 0; i < 200 && !window.__puts.length; i++) await sleep(10);
    let done = false;
    const again = window.__ink.flush().then(() => { done = true; });
    await sleep(400);
    const beforeRelease = done;
    window.__hold = false;
    await again;
    IDBObjectStore.prototype.put = put;
    return { puts: window.__puts.slice(), beforeRelease, savingAfter: window.__ink.saved().saving };
  });
  console.log('nothing newer:', JSON.stringify(r2));
  assert.equal(r2.beforeRelease, false, 'a flush with nothing newer still waits for the write in progress');
  assert.equal(r2.savingAfter, false, 'when it is over, the write is done');

  await p.reload({ waitUntil: 'load' });
  await p.waitForFunction(() => window.__ink && window.__ink.ready && window.__ink.ready(), { timeout: 60000 }); await wait(300);
  const weight = await p.evaluate(() => window.__ink.state().weight);
  assert.equal(weight, 0.47, 'the newest change is there after a reload');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t323 a save asked for during another waits until the newest change is on the device');
}
