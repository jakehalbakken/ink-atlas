// QA batch 119: typing a long search in Find a comment never leaves half an emoji in the box
// or in the line that says nothing matched.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.evaluate(() => { const c = document.querySelector('#coachOk'); c && c.click(); });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  await p.evaluate(() => {
    const s = structuredClone(window.__ink.state()), at = new Date().toISOString(), pin = { tri: 1200, w: [1 / 3, 1 / 3, 1 / 3] };
    s.notes = [1, 2, 3, 4].map((i) => ({ id: 'n' + i, text: 'Comment ' + i, by: 'Liv', at, pin }));
    window.__ink.loadState(s);
  });
  await wait(300);
  await p.evaluate(() => window.__ink.pinsOn()); await wait(200);
  await p.click('#pinListBtn'); await wait(150);
  await p.$eval('#pinListFind', (e) => { e.value = 'a'.repeat(79) + '🌵 ankle'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await wait(200);
  const lone = (s) => /[\ud800-\udbff](?![\udc00-\udfff])|(?:^|[^\ud800-\udbff])[\udc00-\udfff]/.test(s);
  const box = await p.$eval('#pinListFind', (e) => e.value);
  const empty = await p.$eval('#pinListEmpty', (e) => e.textContent);
  assert.ok(!lone(box), 'the find box has no half emoji: ' + JSON.stringify(box.slice(-4)));
  assert.ok(!lone(empty), 'the nothing-matched line has no half emoji');
  assert.ok(/^a{79}$/.test(box), 'the rest of the search stays: ' + box.length);
  assert.equal(await p.evaluate(() => window.__ink.pins().listItems.length), 0, 'nothing matches');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t301 emoji in comment search');
}
