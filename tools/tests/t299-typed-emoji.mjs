// t299 (QA batch 117) a note for your artist or who did it, typed past its limit with an emoji right at
// the cut, keeps whole letters: the box and the saved tattoo never end in half an emoji.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const lone = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
  const id = await p.evaluate(() => window.__ink.state().tattoos[0].id);
  await (await p.$$('#ldList .ld-tat'))[0].click(); await wait(600);
  if (await p.evaluate((id) => window.__ink.state().tattoos.find((t) => t.id === id).status === 'existing', id)) { await p.click('#statusSeg .btn[aria-pressed=false]'); await wait(300); }
  await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(400);
  const set = (sel, v) => p.evaluate((sel, v) => { const e = document.querySelector(sel); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, sel, v);
  await set('#tNote', 'n'.repeat(499) + '🌿 more'); await wait(300);
  const note = await p.evaluate((id) => window.__ink.state().tattoos.find((t) => t.id === id).note || '', id);
  console.log('note ends', JSON.stringify(note.slice(-2)), note.length);
  assert.ok(note.length >= 490, 'the note is kept');
  assert.ok(!lone.test(note), 'the note has no half emoji: ' + JSON.stringify(note.slice(-2)));
  // ink already on: who did it
  await p.click('#statusSeg .btn[aria-pressed=false]'); await wait(400);
  assert.equal(await p.$eval('#madeBox', (e) => e.hidden), false, 'who-did-it fields show');
  await set('#madeArtist', 'a'.repeat(59) + '🖤 Marisol'); await wait(300);
  await set('#madeStudio', 'Ébène ' + 's'.repeat(53) + '🌵'); await wait(300);
  const made = await p.evaluate((id) => window.__ink.state().tattoos.find((t) => t.id === id).made || {}, id);
  console.log('made', JSON.stringify((made.artist || '').slice(-2)), JSON.stringify((made.studio || '').slice(-2)));
  assert.ok(made.artist && !lone.test(made.artist), 'the artist has no half emoji');
  assert.ok(made.studio && !lone.test(made.studio), 'the studio has no half emoji');
  assert.ok(!lone.test(await p.$eval('#madeArtist', (e) => e.value)), 'the box shows whole letters');
  assert.deepEqual(errors, []);
  console.log('PASS t299');
}
