// Add to calendar for a planned piece done in one sitting names it a tattoo sitting, never
// "sitting 1 of 1"; a piece of two or more sittings keeps "sitting 1 of N (Outline)".
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false }); window.saved = {}; const old = URL.createObjectURL; URL.createObjectURL = function (b) { if (b.name) window.saved[b.askedAs || b.name] = b; return old.call(this, b); }; });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const t = (await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state().tattoos))))[0];
  await (await p.$$('#ldList .ld-tat'))[0].click(); await wait(500);
  if (await p.evaluate((id) => window.__ink.state().tattoos.find((q) => q.id === id).status === 'existing', t.id)) { await p.click('#statusSeg .btn[aria-pressed=false]'); await wait(300); }
  const setW = async (w) => { await p.evaluate(([id, w]) => { const q = window.__ink.state().tattoos.find((x) => x.id === id); q.width = w; window.__ink.commitTest(); }, [t.id, w]); await wait(600); };
  const set = (s, v) => p.$eval(s, (e, v) => { e.value = v; e.dispatchEvent(new Event('change')); }, v);
  const ics = async () => {
    await p.evaluate(() => { window.saved = {}; }); await p.click('#sitCal');
    await p.waitForFunction(() => Object.keys(window.saved).some((k) => k.endsWith('-sittings.ics')), { timeout: 8000 });
    return p.evaluate(async () => { const k = Object.keys(window.saved).find((x) => x.endsWith('-sittings.ics')); return (await window.saved[k].text()).replace(/\r\n[ \t]/g, ''); });
  };
  await setW(0.02);
  await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(600);
  assert.equal((await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions, 1, 'small piece is one sitting');
  await set('#sitStart', '2027-03-01'); await wait(500);
  let text = await ics();
  assert.equal((text.match(/BEGIN:VEVENT/g) || []).length, 1, 'one event');
  assert.match(text, /\nSUMMARY:.+: tattoo sitting \(the whole piece\)\r?\n/, 'one sitting: ' + text.match(/SUMMARY:.*/)?.[0]);
  assert.doesNotMatch(text, /1 of 1/, 'no sitting 1 of 1');
  await setW(0.3);
  const n = (await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions;
  assert.ok(n >= 2, 'big piece needs two or more');
  text = await ics();
  assert.match(text, new RegExp(`SUMMARY:.+: sitting 1 of ${n} \\(Outline\\)`), 'several keep their numbers');
  console.log('calendar for one sitting and several: ok');
}
