// Distort and Warp on a piece in Clean up, and the Oval selection (2026-12-17, Jake: "Transform and select a
// piece to warp with pen to move around"): Move's switch (Move and size, Distort, Warp) shows four corner points for Distort and a
// 4 by 4 grid for Warp, every point 44 pt; a drag of a point reshapes the piece as one undo step, the readout
// says it is reshaped, Reset shape puts it back, Place it draws the reshaped ink into the picture, and Oval
// draws a round selection. Runs on its own: node tools/tests/cleanup-reshape.test.mjs
import assert from 'node:assert/strict'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import puppeteer from 'puppeteer-core';
const server = createServer(async (q, r) => { try { r.setHeader('Content-Type', q.url === '/' ? 'text/html' : 'text/javascript'); r.end(q.url === '/' ? '<div id="viewport" style="position:fixed;inset:0"></div>' : await readFile(new URL('../../src' + q.url, import.meta.url))); } catch { r.statusCode = 404; r.end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); let b;
const wait = (n = 120) => new Promise((r) => setTimeout(r, n));
try {
  b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
  for (const [vw, vh] of [[1180, 820], [820, 1180]]) {
    const p = await b.newPage(); await p.setViewport({ width: vw, height: vh }); await p.goto(`http://127.0.0.1:${server.address().port}`);
    // a black square on a see-through picture
    await p.evaluate(async () => { window.m = await import('/cleanup.js'); const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(60, 60, 80, 80); window.edit = m.editArtwork(c.toDataURL()); });
    await p.waitForSelector('#ink-cleanup canvas');
    await p.evaluate(() => {
      const stage = document.querySelector('.ic-work'); stage.setPointerCapture = () => {}; stage.hasPointerCapture = () => false;
      const pic = () => document.querySelector('#ink-cleanup canvas');
      // work pixels to the screen, and a pointer event fired on whatever is under that point
      window.scr = (x, y) => { const r = pic().getBoundingClientRect(); return { x: r.x + x * r.width / pic().width, y: r.y + y * r.height / pic().height }; };
      window.fireOn = (el, type, pointerType, id, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType, pointerId: id, clientX: x, clientY: y, pressure: 0.5 }));
      window.dragFrom = (el, x0, y0, x1, y1, pointerType = 'pen', steps = 10) => { fireOn(el, 'pointerdown', pointerType, 1, x0, y0); for (let i = 1; i <= steps; i++) fireOn(stage, 'pointermove', pointerType, 1, x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps); fireOn(stage, 'pointerup', pointerType, 1, x1, y1); };
      window.dragDot = (i, dx, dy) => { const d = document.querySelectorAll('.ic-wdots [data-wdot]')[i], r = d.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; dragFrom(d, x, y, x + dx, y + dy); };
      window.alpha = (x, y) => pic().getContext('2d').getImageData(x, y, 1, 1).data[3];
      window.inkCount = () => { const d = pic().getContext('2d').getImageData(0, 0, pic().width, pic().height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return n; };
      window.shot = () => pic().toDataURL();
    });
    const dots = () => p.$$eval('.ic-wdots [data-wdot]', (ds) => ds.map((d) => { const r = d.getBoundingClientRect(); return { w: r.width, h: r.height, x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
    const readout = () => p.$eval('[data-readout]', (x) => x.textContent);
    const before = await p.evaluate(() => shot()), ink0 = await p.evaluate(() => inkCount());

    // Move with its Move and size, Distort and Warp switch
    await p.keyboard.press('v'); await wait();
    const seg = await p.$$eval('[data-select=ic-move-shape] button', (bs) => bs.map((x) => { const r = x.getBoundingClientRect(); return [x.textContent, r.width >= 44 && r.height >= 44]; }));
    assert.deepEqual(seg.map((s) => s[0]), ['Move and size', 'Distort', 'Warp']); assert.ok(seg.every((s) => s[1]), 'the switch is 44 pt: ' + JSON.stringify(seg));
    assert.equal((await dots()).length, 0, 'no shape points while moving and sizing');

    // Distort: four corners on the ink's corners, 44 pt, the box steps aside
    await p.click('[data-select=ic-move-shape] [data-value=distort]'); await wait();
    let ds = await dots(); assert.equal(ds.length, 4, 'four corners');
    assert.ok(ds.every((d) => d.w >= 44 && d.h >= 44), 'every corner is 44 pt');
    const tr = await p.evaluate(() => scr(140, 60)); assert.ok(Math.hypot(ds[1].x - tr.x, ds[1].y - tr.y) < 3, 'the top right point sits on the ink corner');
    assert.equal(await p.$eval('.ic-xbox', (x) => getComputedStyle(x).display), 'none', 'the size box steps aside');
    // pull the top right corner up and out
    const k = await p.evaluate(() => { const r = document.querySelector('#ink-cleanup canvas').getBoundingClientRect(); return r.width / 200; });
    await p.evaluate((kk) => dragDot(1, 30 * kk, -30 * kk), k); await wait();
    ds = await dots(); const tr2 = await p.evaluate(() => scr(170, 30)); assert.ok(Math.hypot(ds[1].x - tr2.x, ds[1].y - tr2.y) < 4, 'the corner follows the Pencil');
    assert.match(await readout(), /Reshaped/, 'the readout says it is reshaped');
    assert.equal(await p.$eval('[data-shape-only]', (x) => x.hidden), false, 'Reset shape shows');
    await p.click('[data-action=place]'); await wait();
    assert.ok(await p.evaluate(() => alpha(162, 42)) > 128, 'the pulled corner is drawn in');
    assert.ok(await p.evaluate(() => alpha(62, 62)) > 128 && await p.evaluate(() => alpha(62, 138)) > 128, 'the other corners stay');
    assert.ok(await p.evaluate(() => inkCount()) > ink0 * 1.1, 'the piece grew where it was pulled');
    await p.click('[data-action=undo]'); await wait();
    assert.equal(await p.evaluate(() => shot()), before, 'one undo takes the distort back');

    // Warp: the 4 by 4 grid, a middle point pulled bends the inside
    await p.click('[data-select=ic-move-shape] [data-value=warp]'); await wait();
    ds = await dots(); assert.equal(ds.length, 16, 'sixteen warp points'); assert.ok(ds.every((d) => d.w >= 44), 'every warp point is 44 pt');
    // the left edge's upper middle point pulled to the left
    await p.evaluate((kk) => dragDot(4, -30 * kk, 0), k); await wait();
    assert.match(await readout(), /Reshaped/);
    await p.click('[data-action=place]'); await wait();
    assert.ok(await p.evaluate(() => alpha(40, 87)) > 128, 'the bent edge is drawn out to the left');
    assert.ok(await p.evaluate(() => alpha(40, 138)) < 30, 'the bottom of the edge stays');
    await p.click('[data-action=undo]'); await wait();
    assert.equal(await p.evaluate(() => shot()), before, 'one undo takes the warp back');

    // Reset shape puts it back before it is placed
    await p.evaluate((kk) => dragDot(5, 20 * kk, 20 * kk), k); await wait();
    await p.click('[data-action=unwarp]'); await wait();
    assert.doesNotMatch(await readout(), /Reshaped/, 'Reset shape takes the bend off');
    await p.click('[data-action=undo]'); await wait();
    assert.match(await readout(), /Reshaped/, 'Reset shape is its own undo step');
    await p.click('[data-action=undo]'); await wait();
    await p.click('[data-select=ic-move-shape] [data-value=free]'); await wait();
    assert.equal((await dots()).length, 0, 'Move and size hides the points');

    // Oval: a round selection, so its box corners are left out
    await p.keyboard.press('m'); await wait();
    const ov = await p.$$eval('[data-select=ic-sel-shape] button', (bs) => bs.map((x) => x.textContent)); assert.deepEqual(ov, ['Box', 'Oval', 'Freehand loop']);
    await p.click('[data-select=ic-sel-shape] [data-value=oval]'); await wait();
    const a = await p.evaluate(() => scr(60, 60)), z = await p.evaluate(() => scr(140, 140));
    await p.evaluate((a, z) => dragFrom(document.querySelector('.ic-work'), a.x, a.y, z.x, z.y), a, z); await wait();
    await p.click('[data-for~=select] [data-action=seldelete]'); await wait();
    assert.ok(await p.evaluate(() => alpha(100, 100)) < 30, 'the middle of the oval is deleted');
    assert.ok(await p.evaluate(() => alpha(63, 63)) > 128, 'the corner outside the oval stays');

    await p.click('[data-action=apply]'); const res = await p.evaluate(() => edit);
    assert.ok(res && res.used.includes('reshape') && res.used.includes('oval'), 'Done reports reshape and oval used: ' + JSON.stringify(res?.used));
    await p.close();
  }
  console.log('PASS cleanup reshape: Distort corners and Warp grid at 44 pt in both orientations, the Pencil reshapes, one undo step each, Reset shape, Place it draws it, Oval selection');
} finally { await b?.close(); server.close(); }
