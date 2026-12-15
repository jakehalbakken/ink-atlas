// A project with one comment heads it Comment, never "Comment 1 of 1"; with two it counts them.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.evaluate(() => { const c = document.querySelector('#coachOk'); c && c.click(); });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  const load = (n) => p.evaluate((n) => {
    const s = structuredClone(window.__ink.state()), at = new Date().toISOString(), pin = { tri: 1200, w: [1 / 3, 1 / 3, 1 / 3] };
    s.notes = Array.from({ length: n }, (_, i) => ({ id: 'n' + (i + 1), text: 'Note ' + (i + 1), by: 'Liv', at, pin }));
    window.__ink.loadState(s);
  }, n);
  const head = () => p.$eval('#pinText', (e) => e.textContent.trim());
  await load(1); await wait(300);
  await p.evaluate(() => { window.__ink.pinsOn(); window.__ink.openPin('n1'); }); await wait(250);
  assert.equal(await p.evaluate(() => window.__ink.pins().open), 'n1', 'the comment is open');
  let h = await head();
  assert.equal(h, 'Comment', 'one comment: ' + h);
  await load(2); await wait(300);
  await p.evaluate(() => { window.__ink.pinsOn(); if (window.__ink.pins().open !== 'n2') window.__ink.openPin('n2'); }); await wait(250);
  h = await head();
  assert.equal(h, 'Comment 2 of 2', 'two comments: ' + h);
  console.log('one comment heading and a count for two: ok');
}
