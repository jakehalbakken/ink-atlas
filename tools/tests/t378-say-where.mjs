// Placing a tattoo without seeing the body (2026-12-28): the 3D view says what is on it, every control has a
// name, and a tattoo moved by buttons alone (Nudge, Try other spots, the size slider's keys) says where it is.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n)); await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 60000 }); await wait(1500);
  const stage = () => p.$eval('#stage', (e) => e.getAttribute('role') + '|' + e.getAttribute('aria-label')), said = () => p.$eval('#say', (e) => e.textContent);
  const start = await stage(), n = await p.evaluate(() => window.__ink.state().tattoos.length); assert.match(start, new RegExp(`^img\\|3D body with ${n} tattoos?: `), start);
  const seen = await p.evaluate(() => { const b = document.querySelector('#say').getBoundingClientRect(); return { w: b.width, h: b.height, live: document.querySelector('#say').getAttribute('role') }; }); assert.ok(seen.w <= 1 && seen.h <= 1 && seen.live === 'status', 'heard, not seen');
  await p.evaluate(() => { document.querySelector('#ldList .ld-tat').click(); }); await wait(1200);
  const first = await said(); assert.match(first, / picked\. .+ by [\d.]+ inches\./, first);
  const placeOf = () => p.evaluate(() => { const s = window.__ink.state(), t = s.tattoos.find((x) => x.id === window.__ink.selected()); return { pos: t.pos, w: t.width }; }), undo = () => p.evaluate(() => window.__ink.history().length);
  const u0 = await undo(), a = await placeOf(); await p.evaluate(() => { document.querySelectorAll('#sheet details').forEach((d) => { d.open = true; }); document.querySelector('[data-nudge="-1,0"]').click(); }); await wait(1000); const b = await placeOf();
  const d = (x, y) => Math.hypot(...x.pos.map((v, i) => v - y.pos[i])) * 1000; assert.ok(d(a, b) > 1 && d(a, b) < 3, 'a nudge is 2 mm: ' + d(a, b)); assert.ok(await said(), 'and says where');
  await p.click('#nudgeStep').catch(() => p.evaluate(() => document.querySelector('#nudgeStep').click())); assert.equal(await p.$eval('[data-nudge="1,0"]', (e) => e.getAttribute('aria-label')), 'Nudge right 1 cm');
  await p.evaluate(() => document.querySelector('[data-nudge="0,1"]').click()); await wait(1000); const c = await placeOf(); assert.ok(d(b, c) > 7 && d(b, c) < 13, 'a step can be 1 cm: ' + d(b, c)); assert.equal(await undo(), u0 + 2, 'each nudge is one undo step');
  await p.evaluate(() => document.querySelector('#bSpots').click()); await p.waitForSelector('#spotPop:not([hidden]) button', { timeout: 8000 }); await wait(500);
  const went = await p.evaluate(() => { const b = [...document.querySelectorAll('#spotPop button')].find((x) => /calf/i.test(x.textContent)); b.click(); return b.textContent; }); await wait(1300); const spot = await said(); assert.match(spot, /calf|knee|ankle/i, went + ' > ' + spot); assert.match(await stage(), /calf|lower leg/i, 'the 3D view says it too');
  const bad = await p.evaluate(() => { const name = (e) => (e.getAttribute('aria-label') || (e.labels && [...e.labels].map((l) => l.textContent).join(' ')) || (e.matches('input,textarea,select') ? e.placeholder : e.textContent) || e.title || '').trim(); return [...document.querySelectorAll('button,input:not([type=hidden]),textarea,select,ink-slider')].filter((e) => e.getClientRects().length && !e.closest('[aria-hidden=true]') && !e.getAttribute('aria-labelledby') && !/[\p{L}\p{N}]/u.test(name(e))).map((e) => e.id || e.className); }); assert.deepEqual(bad, [], 'every control on screen has a name');
  assert.equal(await p.$eval('#hSize', (e) => e.tabIndex), -1, 'the drag dots, useless without a finger on the body, are not a stop');
  console.log(start.slice(0, 160)); console.log(first, '|', spot); console.log('PASS t378 placing a tattoo by buttons says where it is');
}
