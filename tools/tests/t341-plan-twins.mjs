// Two planned pieces with the same name (two Pasted pictures) are still two pieces in the plan's
// sittings: the second, a week after the first, is flagged as landing while the other is fresh.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const ids = await p.evaluate(() => {
    const s = window.__ink.state(), ts = s.tattoos.slice(0, 2);
    ts.forEach((t, i) => { t.status = 'planned'; t.hidden = false; t.locked = false; t.name = 'Pasted picture'; t.width = 0.03; t.sittings = { start: i ? '2027-03-08' : '2027-03-01', gap: 4 }; });
    window.__ink.commitTest(); return ts.map((t) => t.id);
  });
  assert.equal(ids.length, 2, 'two tattoos to work with');
  await (await p.$$('#ldList .ld-tat'))[0].click(); await wait(600);
  await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(800);
  const r = await p.evaluate(() => ({ next: document.querySelector('#planNext').textContent, clash: document.querySelector('#planClash').textContent, hidden: document.querySelector('#planClash').hidden, sits: document.querySelector('#planSits').hidden }));
  assert.equal(r.sits, false, 'the plan list shows');
  assert.match(r.next, /Pasted picture.*Pasted picture/, 'both pieces listed: ' + r.next);
  assert.equal(r.hidden, false, 'a clash is shown: ' + JSON.stringify(r));
  assert.match(r.clash, /^Pasted picture on .+ is while the other Pasted picture is still fresh from /, r.clash);
  console.log('PASS t341 plan twins');
}
