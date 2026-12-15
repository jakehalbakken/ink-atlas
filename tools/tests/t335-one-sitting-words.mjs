// A planned piece done in one sitting reads as one sitting: Sitting, Date, the sitting and when it is
// healed, never each sitting or the first. One that needs two or more keeps the words for several,
// and the calendar file says the same.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false }); window.saved = {}; const old = URL.createObjectURL; URL.createObjectURL = function (b) { if (b.name) window.saved[b.askedAs || b.name] = b; return old.call(this, b); }; });
  const t = (await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state().tattoos))))[0];
  await (await p.$$('#ldList .ld-tat'))[0].click(); await wait(500);
  if (await p.evaluate((id) => window.__ink.state().tattoos.find((q) => q.id === id).status === 'existing', t.id)) { await p.click('#statusSeg .btn[aria-pressed=false]'); await wait(300); }
  const setW = async (w) => { await p.evaluate(([id, w]) => { const q = window.__ink.state().tattoos.find((x) => x.id === id); q.width = w; window.__ink.commitTest(); }, [t.id, w]); await wait(600); };
  const words = () => p.evaluate(() => {
    const v = (s) => { const e = document.querySelector(s); return e && !e.hidden ? e.textContent.trim() : ''; };
    return { head: v('#sitHead'), date: document.querySelector('#sitStart').closest('label').firstChild.nodeValue.trim(), healed: v('#sitHealed'), dry: v('#sitDry'), sleep: v('#sitSleep'), all: document.querySelector('#sitBox').innerText };
  });
  const ics = async () => { await p.evaluate(() => { for (const k of Object.keys(window.saved || {})) delete window.saved[k]; }); await p.click('#sitCal'); await wait(600); return p.evaluate(async () => { const k = Object.keys(window.saved).find((n) => /\.ics$/.test(n)); return k ? (await window.saved[k].text()).replace(/\r\n /g, '') : ''; }); };
  // one sitting
  await setW(0.02);
  await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(600);
  assert.equal((await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions, 1, 'small piece is one sitting');
  let w = await words();
  assert.match(w.head, /^Sitting and when it is healed$/, 'one: heading ' + w.head);
  assert.equal(w.date, 'Date', 'one: the date box');
  assert.equal(w.healed, 'Pick the date to see when it is healed.', 'one: the tip');
  assert.ok(!/each sitting|first sitting|first date|between them/i.test(w.all), 'one: no words for several sittings: ' + w.all);
  if (w.sleep) assert.match(w.sleep, /after the sitting,/, 'one: sleep line');
  await p.$eval('#sitStart', (e) => { e.value = '2026-12-05'; e.dispatchEvent(new Event('change')); }); await wait(400);
  w = await words();
  assert.match(w.dry, /two weeks after the sitting, until /, 'one: out of the water ' + w.dry);
  assert.ok(!/each sitting|first sitting|first date|between them/i.test(w.all), 'one, dated: no words for several sittings: ' + w.all);
  const one = await ics();
  assert.ok(one && !/after each sitting/.test(one), 'one: calendar says the sitting: ' + one.slice(0, 1200));
  // two or more
  await setW(0.3);
  assert.ok((await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions >= 2, 'big piece needs two or more');
  w = await words();
  assert.match(w.head, /^Sittings with time to heal between them$/, 'several: heading ' + w.head);
  assert.equal(w.date, 'First sitting', 'several: the date box');
  assert.match(w.dry, /two weeks after each sitting: after the last one, until /, 'several: out of the water');
  if (w.sleep) assert.match(w.sleep, /after each sitting,/, 'several: sleep line');
  await p.$eval('#sitStart', (e) => { e.value = ''; e.dispatchEvent(new Event('change')); }); await wait(400);
  assert.equal((await words()).healed, 'Pick the first date to see when each sitting falls and when it is healed.', 'several: the tip');
  console.log('PASS t335 one sitting reads as one sitting');
}
