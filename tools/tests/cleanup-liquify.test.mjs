// Liquify in Clean up (2026-12-17, Jake: "full on photoshop and procreate tools ... with pen to move
// around"): the tool is in the rail and on Q, a Pencil push moves the lines, one undo step a stroke,
// Put back paints them home, a selection holds the rest still, a finger with Only the Pencil draws pans,
// and Done reports it used. Runs on its own: node tools/tests/cleanup-liquify.test.mjs
import assert from 'node:assert/strict'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import puppeteer from 'puppeteer-core';
const server = createServer(async (q, r) => { try { r.setHeader('Content-Type', q.url === '/' ? 'text/html' : 'text/javascript'); r.end(q.url === '/' ? '<div id="viewport" style="position:fixed;inset:0"></div>' : await readFile(new URL('../../src' + q.url, import.meta.url))); } catch { r.statusCode = 404; r.end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); let b;
const wait = (n = 120) => new Promise((r) => setTimeout(r, n));
try {
  b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage(); await p.setViewport({ width: 1180, height: 820 }); await p.goto(`http://127.0.0.1:${server.address().port}`);
  // a black upright bar on a see-through picture
  await p.evaluate(async () => { window.m = await import('/cleanup.js'); const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(90, 20, 20, 160); window.edit = m.editArtwork(c.toDataURL()); });
  await p.waitForSelector('#ink-cleanup canvas');
  await p.evaluate(() => {
    const stage = document.querySelector('.ic-work'); stage.setPointerCapture = () => {}; stage.hasPointerCapture = () => false;
    window.fire = (type, pointerType, id = 1, x = 0.5, y = 0.5, extra = {}) => { const r = document.querySelector('#ink-cleanup canvas').getBoundingClientRect(); stage.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType, pointerId: id, clientX: r.x + r.width * x, clientY: r.y + r.height * y, pressure: 0.5, ...extra })); };
    window.drag = (pointerType, x0, x1, y = 0.5, id = 1, steps = 12) => { fire('pointerdown', pointerType, id, x0, y); for (let i = 1; i <= steps; i++) fire('pointermove', pointerType, id, x0 + (x1 - x0) * i / steps, y); fire('pointerup', pointerType, id, x1, y); };
    window.alpha = (x, y) => document.querySelector('#ink-cleanup canvas').getContext('2d').getImageData(x, y, 1, 1).data[3];
    window.row = (y = 100) => { const d = document.querySelector('#ink-cleanup canvas').getContext('2d').getImageData(0, y, 200, 1).data; let s = 0, n = 0; for (let x = 0; x < 200; x++) if (d[x * 4 + 3] > 128) { s += x; n++; } return n ? s / n : -1; };
  });

  // in the rail, on Q, with its brushes
  const rail = await p.$$eval('.ic-tools [data-mode]', (bs) => bs.map((x) => x.dataset.mode)); assert.ok(rail.includes('liquify'), 'Liquify is in the rail');
  await p.keyboard.press('q'); await wait();
  assert.equal(await p.$eval('[data-mode=liquify]', (x) => x.getAttribute('aria-pressed')), 'true', 'Q picks Liquify');
  assert.equal(await p.$eval('.ic-liq-only', (x) => x.hidden), false, 'its brushes show');
  assert.equal(await p.$eval('.ic-not-liq', (x) => x.hidden), true, 'Edge and Soft edge step aside');
  const kinds = await p.$$eval('[data-select=ic-liq-kind] button', (bs) => bs.map((x) => { const r = x.getBoundingClientRect(); return [x.textContent, r.width >= 44 && r.height >= 44]; }));
  assert.deepEqual(kinds.map((k) => k[0]), ['Push', 'Twirl right', 'Twirl left', 'Pinch', 'Expand', 'Put back']);
  assert.ok(kinds.every((k) => k[1]), 'every brush button is 44 pt: ' + JSON.stringify(kinds));
  await p.evaluate(() => { const s = document.querySelector('#ic-brush'); s.value = 40; s.dispatchEvent(new Event('input', { bubbles: true })); });

  // a Pencil push moves the bar to the right; one undo step
  const mid0 = await p.evaluate(() => row());
  await p.evaluate(() => drag('pen', 0.5, 0.65)); await wait();
  const mid1 = await p.evaluate(() => row());
  assert.ok(mid1 > mid0 + 4, `the push moves the lines (${mid0.toFixed(1)} to ${mid1.toFixed(1)})`);
  assert.ok(Math.abs((await p.evaluate(() => row(25))) - mid0) < 1, 'far from the brush the bar stays put');
  await p.click('[data-action=undo]'); await wait();
  assert.ok(Math.abs((await p.evaluate(() => row())) - mid0) < 0.5, 'one undo takes the stroke back');
  await p.click('[data-action=redo]'); await wait();
  assert.ok(Math.abs((await p.evaluate(() => row())) - mid1) < 0.5, 'redo puts it back');

  // Put back paints it home
  await p.click('[data-select=ic-liq-kind] [data-value=restore]'); await wait();
  for (let k = 0; k < 6; k++) { await p.evaluate(() => { drag('pen', 0.35, 0.8, 0.45); drag('pen', 0.35, 0.8, 0.55); }); await wait(60); }
  const mid2 = await p.evaluate(() => row());
  assert.ok(Math.abs(mid2 - mid0) < Math.abs(mid1 - mid0) * 0.4, `Put back brings the lines home (${mid1.toFixed(1)} to ${mid2.toFixed(1)}, home ${mid0.toFixed(1)})`);

  // twirl held still keeps working
  await p.click('[data-select=ic-liq-kind] [data-value=twirlR]'); await wait();
  const before = await p.$eval('#ink-cleanup canvas', (c) => c.toDataURL());
  await p.evaluate(() => fire('pointerdown', 'pen', 1, 0.5, 0.5)); await wait(400); await p.evaluate(() => fire('pointerup', 'pen', 1, 0.5, 0.5)); await wait();
  assert.notEqual(await p.$eval('#ink-cleanup canvas', (c) => c.toDataURL()), before, 'Twirl right held still keeps working');
  await p.click('[data-action=undo]'); await wait();
  assert.equal(await p.$eval('#ink-cleanup canvas', (c) => c.toDataURL()), before, 'the twirl is one undo step');

  // a finger with Only the Pencil draws pans and changes nothing
  const onlyPen = await p.$eval('#ic-stylus-only', (x) => x.checked); assert.ok(onlyPen, 'the Pencil turned Only the Pencil draws on');
  const still = await p.$eval('#ink-cleanup canvas', (c) => c.toDataURL());
  await p.click('[data-select=ic-liq-kind] [data-value=push]');
  await p.evaluate(() => drag('touch', 0.5, 0.65)); await wait();
  assert.equal(await p.$eval('#ink-cleanup canvas', (c) => c.toDataURL()), still, 'a finger leaves the picture alone');
  await p.click('#ic-stylus-only');

  // a selection holds the rest still: select the top half, push across the middle of both halves
  await p.click('[data-mode=select]'); await p.select('#ic-sel-shape', 'box');
  await p.evaluate(() => { fire('pointerdown', 'pen', 1, 0.02, 0.02); fire('pointermove', 'pen', 1, 0.6, 0.3); fire('pointermove', 'pen', 1, 0.98, 0.45); fire('pointerup', 'pen', 1, 0.98, 0.45); }); await wait();
  await p.click('[data-mode=liquify]');
  const top0 = await p.evaluate(() => row(70)), low0 = await p.evaluate(() => row(140));
  await p.evaluate(() => { drag('pen', 0.5, 0.7, 0.35); drag('pen', 0.5, 0.7, 0.7); }); await wait();
  assert.ok((await p.evaluate(() => row(70))) > top0 + 3, 'the selected part moves');
  assert.ok(Math.abs((await p.evaluate(() => row(140))) - low0) < 0.5, 'the part outside the selection stays still');

  // Done says Liquify was used
  await p.click('[data-action=apply]'); const res = await p.evaluate(() => edit);
  assert.ok(res && res.used.includes('liquify'), 'Done reports Liquify used');
  console.log('PASS cleanup liquify: rail and Q, brushes 44 pt, Pencil push moves lines, one undo step, Put back, twirl held, Pencil-only, selection holds the rest, Done reports it');
} finally { await b?.close(); server.close(); }
