// QA batch 174: a saved Measured wrap design with one plant says "1 plant", not "1 plants".
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  await p.evaluate(() => document.getElementById('planBtn')?.click()); await wait(300);
  await p.evaluate(() => document.getElementById('openWrap').click()); await wait(500);
  await p.evaluate(() => document.getElementById('wsStart').click()); await wait(700);
  const url = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 200; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#225522'; g.fillRect(40, 40, 120, 220); return c.toDataURL('image/png'); });
  await p.evaluate(async (url) => { const W = window.__ink.wrap().api; W.ui.step = 'design'; window.__ink.wrap().refresh(); await W.addPieceData(url, 'Agave', [0, 60], 40); window.__ink.wrap().refresh(); }, url);
  await wait(500);
  await p.evaluate(() => document.getElementById('wsSaveVer').click()); await wait(600);
  const rows = await p.evaluate(() => [...document.querySelectorAll('#wrapStudio .row span')].map((s) => s.textContent).filter((t) => / · \d+ plant/.test(t)));
  assert.equal(rows.length, 1, 'one saved design listed: ' + JSON.stringify(rows));
  assert.ok(/ · 1 plant$/.test(rows[0]), 'one plant reads "1 plant": ' + rows[0]);
  // two plants still read plural
  await p.evaluate(async (url) => { const W = window.__ink.wrap().api; await W.addPieceData(url, 'Yucca', [40, 60], 40); window.__ink.wrap().refresh(); }, url);
  await wait(500);
  await p.evaluate(() => document.getElementById('wsSaveVer').click()); await wait(600);
  const rows2 = await p.evaluate(() => [...document.querySelectorAll('#wrapStudio .row span')].map((s) => s.textContent).filter((t) => / · \d+ plant/.test(t)));
  assert.ok(rows2.some((t) => / · 2 plants$/.test(t)), 'two plants read "2 plants": ' + JSON.stringify(rows2));
  assert.deepEqual(errs, [], 'no page errors');
  console.log('t344 ok', JSON.stringify(rows2));
}
