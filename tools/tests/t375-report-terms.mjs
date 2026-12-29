// Report a problem, and the draft terms beside the privacy policy (2026-12-24). The report opens a mail to
// hello@inkitthrough.com with the version and device; it holds no tattoo, note, name or picture. The terms
// open inside the app marked as a draft. From More on the simple screen and Plan with every tool, on an iPad
// both ways up and a phone.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const ready = async () => { await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 40000 }); await wait(800); };
  const press = async (s) => { const r = await p.$eval(s, (n) => { n.scrollIntoView({ block: 'nearest' }); const b = n.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { h: b.height, on: !!t && n.contains(t), in: b.left >= 0 && b.right <= innerWidth }; }); assert.ok(r.h >= 43.5 && r.on && r.in, s + ' can be pressed ' + JSON.stringify(r)); await p.click(s); await wait(350); };
  await ready();
  for (const [name, w, h, simple] of [['on its side', 1180, 820, '1'], ['upright', 820, 1180, '0'], ['phone', 390, 844, '1']]) {
    await p.evaluate((v) => localStorage.setItem('ia-simple', v), simple); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await p.reload({ waitUntil: 'load' }); await ready();
    await p.evaluate(() => { const s = window.__ink.state(); s.tattoos[0].name = 'Secret rose'; s.tattoos[0].note = 'for my mother'; s.projectName = 'Private plan'; window.__ink.commitTest(); });
    if (simple === '1') { await p.click('#moreBtn'); await wait(300); await p.evaluate(() => { [...document.querySelectorAll('#moreMenu .btn')].find((b) => /Report a problem/.test(b.textContent)).id = 'tReport'; }); await press('#tReport'); }
    else { await p.click('#projectsBtn'); await wait(300); await press('#openReport'); }
    assert.equal(await p.$eval('#reportSheet', (e) => e.hidden), false, name + ': the sheet opens');
    await p.type('#reportText', 'The + did nothing & I tapped twice?');
    // the mail itself, caught where the link would open
    const got = await p.evaluate(() => { const n = document.querySelector('#reportFacts'); return { facts: n.innerText, all: document.querySelector('#reportSheet').innerText }; });
    assert.match(got.facts, /Version[\s\S]*Device[\s\S]*Browser[\s\S]*Screen/); assert.match(got.all, /hello@inkitthrough\.com/);
    await p.evaluate(() => { window.__copied = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__copied = t; } } }); });
    await press('#reportCopy'); const text = await p.evaluate(() => window.__copied);
    assert.match(text, /^To: hello@inkitthrough\.com\nA problem in Ink It Through\n\nThe \+ did nothing & I tapped twice\?/);
    assert.ok(!/rose|mother|Private|data:|blob:|tattoos?:/i.test(text), 'nothing of the project goes in it: ' + text);
    const box = await p.$eval('#reportSheet .modal', (e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight && e.scrollWidth <= e.clientWidth + 2; }); assert.ok(box, name + ': fits');
    await press('#reportGo'); assert.equal(await p.evaluate(() => !!window.__ink && window.__ink.state().tattoos[0].name), 'Secret rose', 'the app stays open');
    await press('#reportDone'); assert.equal(await p.$eval('#reportSheet', (e) => e.hidden), true);
    // the terms, beside the policy, marked as a draft
    await p.evaluate(() => document.querySelector('#openData').click()); await wait(300); await press('#dataTerms'); await p.waitForFunction(() => /Draft, 28 December 2026/.test(document.querySelector('#dataSheet .draft')?.textContent || ''), { timeout: 8000 });
    const t = await p.$eval('#dataSheet .modal', (e) => ({ text: e.innerText, wide: e.scrollWidth <= e.clientWidth + 2 })); assert.ok(t.wide); assert.match(t.text, /Your pictures stay yours/); assert.match(t.text, /You need to be 18 or older/); assert.match(t.text, /run by Jacob Halbakken/); assert.ok(!/which business/.test(t.text)); assert.ok(!/minimum age/.test(t.text)); assert.ok(!/—|–/.test(t.text));
    await press('#dataDone');
  }
  console.log('PASS t375 report a problem and the draft terms');
}
