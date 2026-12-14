// A planned piece done in one sitting shows no greyed Weeks between box; one that needs two or
// more sittings shows it, at least 44 pt, and it still works.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const t = (await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state().tattoos))))[0];
  await (await p.$$('#ldList .ld-tat'))[0].click(); await wait(500);
  if (await p.evaluate((id) => window.__ink.state().tattoos.find((q) => q.id === id).status === 'existing', t.id)) { await p.click('#statusSeg .btn[aria-pressed=false]'); await wait(300); }
  const shown = () => p.$eval('#sitGap', (e) => { const l = e.closest('label'); return !l.hidden && l.getBoundingClientRect().height > 0; });
  const setW = async (w) => { await p.evaluate(([id, w]) => { const q = window.__ink.state().tattoos.find((x) => x.id === id); q.width = w; window.__ink.commitTest(); }, [t.id, w]); await wait(600); };
  // small: one sitting
  await setW(0.02);
  await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(600);
  assert.equal(await p.$eval('#sitBox', (e) => e.hidden), false, 'planner shows');
  assert.equal((await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions, 1, 'small piece is one sitting');
  assert.equal(await shown(), false, 'one sitting: no Weeks between box');
  // big: two or more sittings
  await setW(0.3);
  assert.ok((await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions >= 2, 'big piece needs two or more');
  assert.equal(await shown(), true, 'two or more sittings: Weeks between shows');
  assert.ok(await p.$eval('#sitGap', (e) => e.getBoundingClientRect().height >= 44), 'big enough');
  await p.$eval('#sitStart', (e) => { e.value = '2026-12-05'; e.dispatchEvent(new Event('change')); }); await wait(400);
  await p.select('#sitGap', '6'); await wait(400);
  assert.equal(await p.evaluate((id) => window.__ink.state().tattoos.find((q) => q.id === id).sittings.gap, t.id), 6, 'Weeks between still works');
  console.log('PASS t334 one sitting has no Weeks between');
}
