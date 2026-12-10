// QA batch 106: the note and Who did it boxes show what is kept. Typing the same artist, studio or
// note again with spaces round it changes nothing, so no undo step is taken, and the box now reads
// back the kept value instead of keeping the stray spaces. A changed value still saves trimmed.
import assert from 'node:assert/strict';
export default async function (p) {
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1000);
  const all = await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state().tattoos)));
  const tA = all[0];
  await (await p.$$('#ldList .ld-tat'))[0].click(); await wait(600);
  const get = () => p.evaluate((id) => window.__ink.state().tattoos.find((q) => q.id === id), tA.id);
  if ((await get()).status !== 'existing') { await p.click('#statusSeg .btn[aria-pressed=false]'); await wait(300); }
  await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(400);
  const set = (id, v) => p.$eval(id, (e, v) => { e.value = v; e.dispatchEvent(new Event('change')); }, v);
  await set('#madeArtist', 'Mia Lopez'); await set('#madeStudio', 'Black Rose'); await set('#tNote', 'Fine lines'); await wait(300);
  assert.deepEqual({ ...(await get()).made }, { artist: 'Mia Lopez', studio: 'Black Rose' });
  const len = await p.evaluate(() => window.__ink.undoLen());
  // the same values with spaces round them: nothing changes, and the boxes read the kept values
  await set('#madeArtist', '  Mia Lopez  '); await set('#madeStudio', ' Black Rose '); await set('#tNote', 'Fine lines   '); await wait(300);
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), len, 'no undo step for the same values');
  const boxes = await p.evaluate(() => ['#madeArtist', '#madeStudio', '#tNote'].map((s) => document.querySelector(s).value));
  assert.deepEqual(boxes, ['Mia Lopez', 'Black Rose', 'Fine lines'], 'boxes show what is kept: ' + JSON.stringify(boxes));
  // a real change still saves, trimmed, as one step
  await set('#madeArtist', '  Sam Reed '); await wait(300);
  assert.equal((await get()).made.artist, 'Sam Reed');
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), len + 1, 'a change is one undo step');
  assert.equal(await p.$eval('#madeArtist', (e) => e.value), 'Sam Reed');
  assert.deepEqual(errors, []);
  await p.screenshot({ path: 'shots/t290-made-box.png' });
  console.log('PASS t290 note and who-did-it boxes show the kept value; no undo step for the same value');
}
