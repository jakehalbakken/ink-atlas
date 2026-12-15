// The trip warning on a planned piece done in one sitting says to move the sitting, never the first
// sitting; a piece of two or more sittings keeps "Move the first sitting".
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const t = (await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state().tattoos))))[0];
  await (await p.$$('#ldList .ld-tat'))[0].click(); await wait(500);
  if (await p.evaluate((id) => window.__ink.state().tattoos.find((q) => q.id === id).status === 'existing', t.id)) { await p.click('#statusSeg .btn[aria-pressed=false]'); await wait(300); }
  const setW = async (w) => { await p.evaluate(([id, w]) => { const q = window.__ink.state().tattoos.find((x) => x.id === id); q.width = w; window.__ink.commitTest(); }, [t.id, w]); await wait(600); };
  const set = (s, v) => p.$eval(s, (e, v) => { e.value = v; e.dispatchEvent(new Event('change')); }, v);
  const clash = () => p.evaluate(() => document.querySelector('#sitClash').hidden ? '' : document.querySelector('#sitClashText').textContent.trim());
  // one sitting, a trip three days after it
  await setW(0.02);
  await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(600);
  assert.equal((await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions, 1, 'small piece is one sitting');
  await set('#sitStart', '2027-03-01'); await wait(400);
  await set('#sitAway', '2027-03-04'); await wait(500);
  let c = await clash();
  assert.match(c, /^Your trip on .+ is 3 days after the sitting, while the ink is still fresh\. Move the sitting so it heals first\.$/, 'one sitting: ' + c);
  assert.doesNotMatch(c, /first sitting/, 'one sitting has no first sitting: ' + c);
  // two or more sittings: the trip a few days after the first
  await setW(0.3);
  assert.ok((await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions >= 2, 'big piece needs two or more');
  await set('#sitAway', '2027-03-04'); await wait(500);
  c = await clash();
  assert.match(c, /^Your trip on .+ is 3 days after sitting 1, while the ink is still fresh\. Move the first sitting so it heals first\.$/, 'several: ' + c);
  console.log('trip warning, one sitting and several: ok');
}
