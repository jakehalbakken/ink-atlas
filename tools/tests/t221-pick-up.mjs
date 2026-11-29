// A page the iPad closes for memory opens again where he was (2026-11-29, Jake: "randomly refreshing while
// I'm trying to place a tattoo and make edits"): the same tattoo picked, the same view, the move he was in
// the middle of saved, and a line that says what happened. A reload for a new version does the same with
// its own line. A reload he makes himself opens as it always has.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  const ready = () => p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 });
  await ready(); await wait(1000);
  const id = await p.evaluate(() => { const s = window.__ink.state(), t = s.tattoos[s.tattoos.length - 1]; window.__ink.select(t.id); return t.id; });
  await p.evaluate(() => window.__ink.aim([0.05, 1.2, 0.1], 0.9, 0.7, 1.3)); await wait(600);
  // a move part way through, saved as it goes
  await p.evaluate((id) => { const t = window.__ink.state().tattoos.find((q) => q.id === id); t.name = 'Moved just before'; window.__ink.commitTest(); }, id);
  await p.evaluate(() => window.__ink.flush()); await wait(2600); // the place is noted every 2 seconds
  const cam = await p.evaluate(() => window.__ink.cam());
  // the page dies without saying goodbye: what it last noted is all that is left
  await p.evaluate(() => { const last = sessionStorage.getItem('ia-here'); addEventListener('pagehide', () => sessionStorage.setItem('ia-here', last)); });
  await p.reload({ waitUntil: 'load' }); await ready(); await wait(1200);
  const after = await p.evaluate(() => ({ sel: window.__ink.selected(), cam: window.__ink.cam(), toast: document.querySelector('#toast') && !document.querySelector('#toast').hidden ? document.querySelector('#toast').textContent : '', crashes: JSON.parse(localStorage.getItem('ia-crashes') || '[]').length }));
  console.log('after the page was closed', after, 'view before', cam);
  assert.equal(after.sel, id, 'the same tattoo is picked');
  assert.ok(after.cam.every((v, i) => Math.abs(v - cam[i]) < 0.02), 'the same view: ' + JSON.stringify([cam, after.cam]));
  assert.match(after.toast, /closed the page/i, 'it says what happened');
  assert.equal(after.crashes, 1, 'noted once on this device');
  assert.equal(await p.evaluate((id) => window.__ink.state().tattoos.find((q) => q.id === id).name, id), 'Moved just before', 'the work is there');
  // a reload he makes himself: nothing picked up, nothing said
  await p.evaluate(() => window.__ink.select(null)); await wait(300);
  await p.reload({ waitUntil: 'load' }); await ready(); await wait(1200);
  const own = await p.evaluate(() => ({ sel: window.__ink.selected(), crashes: JSON.parse(localStorage.getItem('ia-crashes') || '[]').length, toast: document.querySelector('#toast') && !document.querySelector('#toast').hidden ? document.querySelector('#toast').textContent : '' }));
  assert.equal(own.sel, null, 'a reload of his own opens as always');
  assert.equal(own.crashes, 1, 'and is not taken for the iPad closing it');
  assert.doesNotMatch(own.toast, /closed the page/i);
  console.log('PASS t221 a page the iPad closed opens where he was');
}
