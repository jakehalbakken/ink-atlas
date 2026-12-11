// Copy to other side keeps a long name whole (it used to cut both names to 40 letters, side and
// all), keeps the side on the end, and a second copy on the same side gets its own name
// (QA batch 110). node tools/shot.mjs shots/t294.png tools/tests/t294-side-names.mjs
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1000);
  const long = 'Peonies and a swallow across the left collarbone';
  const all = await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state().tattoos)));
  const i = all.findIndex((t) => /Sprig/.test(t.name)), id = all[i].id;
  await p.evaluate((id, long) => { const t = window.__ink.state().tattoos.find((t) => t.id === id); t.name = long; const h = window.__ink.surfaceHit([0.09, 1.3, 0.5], [0, 0, -1]); t.pos = h.pos; t.normal = h.normal; window.__ink.commitTest(); }, id, long);
  await wait(300);
  const pick = async (tid) => { await p.evaluate((tid) => window.__ink.select(tid), tid); await wait(250); await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); };
  await pick(id); await p.$eval('#bOtherSide', (e) => e.click()); await wait(400);
  let st = await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state())));
  const sel = () => p.evaluate(() => window.__ink.selected());
  const a = st.tattoos.find((t) => t.id === id), cid = await sel(), c = st.tattoos.find((t) => t.id === cid);
  assert.notEqual(c.id, id, 'a copy was made');
  assert.match(a.name, /^Peonies and a swallow across the left collarbone \((left|right)\)$/, 'the original keeps its whole name: ' + a.name);
  assert.match(c.name, /^Peonies and a swallow across the left collarbone \((left|right)\)$/, 'the copy keeps the whole name: ' + c.name);
  assert.notEqual(a.name, c.name, 'one left, one right');
  // copy the original again: a second twin on that side gets a name of its own
  await pick(id); await p.$eval('#bOtherSide', (e) => e.click()); await wait(400);
  st = await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state())));
  const did = await sel(), d = st.tattoos.find((t) => t.id === did);
  assert.ok(d && d.id !== c.id && d.id !== id, 'a second copy was made');
  assert.ok(d.name.endsWith(c.name.slice(-7)) || d.name.endsWith(c.name.slice(-8)), 'same side as the first copy: ' + d.name);
  assert.match(d.name, / 2 \((left|right)\)$/, 'numbered: ' + d.name);
  const names = st.tattoos.map((t) => t.name);
  assert.equal(new Set(names).size, names.length, 'no two names alike: ' + JSON.stringify(names));
  assert.ok(names.every((n) => n.length <= 60), 'every name fits what a save keeps');
  // the names survive a reload unchanged
  await p.reload(); await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  const after = await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
  assert.deepEqual(after, names, 'kept the same after reopening');
  assert.deepEqual(errors, []);
  console.log('PASS t294 side names: ' + JSON.stringify(names));
}
