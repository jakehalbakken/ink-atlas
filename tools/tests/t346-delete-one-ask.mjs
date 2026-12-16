// Deleting one picked tattoo that is on my skin: Layers asks first, and the question reads
// "Undo brings it back", not "them", because there is only one (2026-12-16 QA).
// Run: node tools/shot.mjs shots/t346.png tools/tests/t346-delete-one-ask.mjs
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const S = () => p.evaluate(() => window.__ink.state());
  if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }
  const st0 = await S(), sun = st0.tattoos.find((t) => /Sunburst/.test(t.name)).id, n0 = st0.tattoos.length;
  await p.evaluate((id) => window.__ink.select(id), sun); await wait(500);
  await p.click('#bOnSkin'); await wait(400);
  assert.equal((await S()).tattoos.find((t) => t.id === sun).status, 'existing');
  await p.evaluate(() => window.__ink.select(null)); await wait(400);
  await p.click('#ldSelect'); await wait(300);
  await p.click(`#ldList .ld-tat[data-id="${sun}"]`); await wait(300);
  await p.click('#ldPickBar .ld-tiles button[aria-label="Delete it"]'); await wait(300);
  assert.equal((await S()).tattoos.length, n0, 'nothing deleted yet');
  const ask = await p.$eval('#ldPickBar .ld-ask', (e) => e.textContent);
  assert.match(ask, /^Delete this tattoo\? It is on your skin\. Undo brings it back\.$/, ask);
  await p.screenshot({ path: 'shots/t346_ask.png' });
  await p.evaluate(() => [...document.querySelectorAll('#ldPickBar button')].find((b) => b.textContent === 'Delete 1').click()); await wait(500);
  assert.equal((await S()).tattoos.length, n0 - 1, 'deleted after the yes');
  await p.click('#undo'); await wait(500);
  assert.equal((await S()).tattoos.length, n0, 'undo brings it back');
}
