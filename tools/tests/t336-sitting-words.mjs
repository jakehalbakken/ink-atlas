// Time to tattoo counts sittings, the same word as the Sittings planner under it, never sessions.
// With exactly two planned pieces the plan line reads "Both planned tattoos" and the stencil button
// "Both planned pieces"; with three it keeps "All 3".
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  // the sample has two tattoos: a copy of the first makes a third
  await p.evaluate(() => { const s = window.__ink.state(), c = JSON.parse(JSON.stringify(s.tattoos[0])); c.id = 't336copy'; c.name = 'Copy'; c.pos = c.pos.map((v, i) => v + (i === 1 ? -0.12 : 0)); s.tattoos.push(c); window.__ink.commitTest(); }); await wait(800);
  const all = await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state().tattoos)));
  assert.ok(all.length >= 3, 'three tattoos: ' + all.length);
  // three planned pieces on show
  const ids = all.slice(0, 3).map((t) => t.id);
  const plan = (n) => p.evaluate(([ids, n]) => { const s = window.__ink.state(); for (const t of s.tattoos) { const i = ids.indexOf(t.id); if (i < 0) t.hidden = true; else { t.status = 'planned'; t.locked = false; t.hidden = i >= n; } } window.__ink.commitTest(); }, [ids, n]);
  await plan(3); await wait(600);
  await (await p.$$('#ldList .ld-tat'))[0].click(); await wait(500);
  await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(600);
  const read = () => p.evaluate(() => ({ est: document.querySelector('#estLine').textContent.trim(), plan: document.querySelector('#planLine').hidden ? '' : document.querySelector('#planLine').textContent.trim() }));
  let r = await read();
  assert.match(r.est, /^About (an hour or less|[\d.]+ to [\d.]+ hours), (one sitting|two sittings|about \d+ sittings)\./, 'Time to tattoo counts sittings: ' + r.est);
  assert.doesNotMatch(r.est + r.plan, /session/i, 'no sessions: ' + r.est + ' | ' + r.plan);
  assert.match(r.plan, /^All 3 planned tattoos: about /, 'three keep All 3: ' + r.plan);
  await p.$eval('#bStencil', (e) => e.click()); await wait(800);
  assert.equal(await p.$eval('#stAll', (e) => e.textContent.trim()), 'All 3 planned pieces', 'stencil button with three');
  await p.evaluate(() => window.__ink.closeStencil ? window.__ink.closeStencil() : document.querySelector('#stDone, #stClose')?.click()); await wait(500);
  // two planned pieces
  await plan(2); await wait(600);
  await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(400);
  r = await read();
  assert.match(r.plan, /^Both planned tattoos: about [\d.]+ to [\d.]+ hours, (two sittings|about \d+ sittings)\./, 'two read Both: ' + r.plan);
  await p.$eval('#bStencil', (e) => e.click()); await wait(800);
  assert.equal(await p.$eval('#stAll', (e) => e.textContent.trim()), 'Both planned pieces', 'stencil button with two');
  console.log('PASS t336 Time to tattoo counts sittings, and two planned pieces read Both | ' + r.plan);
}
