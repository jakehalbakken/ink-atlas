// Crop in Clean up by touch and Pencil (QA batch 187, Jake: "a huge glitch on trying to drag the crop in
// the editor ... it's hard to get a crop started"). Real touches and a real pen (CDP), at iPad portrait and
// landscape inside a #viewport the iPad has moved and scaled: a box starts from just outside the picture,
// a drag inside the box moves it at its size and stops at the picture's edge, a corner and an edge resize it,
// a finger still crops after the Pencil was used, and Crop keeps exactly what the box shows.
// Run: node tools/tests/cleanup-crop.test.mjs (set CHROME to a Chrome or headless shell)
import assert from 'node:assert/strict'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import puppeteer from 'puppeteer-core';
const server = createServer(async (q, r) => { try { r.setHeader('Content-Type', q.url === '/' ? 'text/html' : 'text/javascript'); r.end(q.url === '/' ? '<style>html,body{margin:0}</style><div id="viewport" style="position:fixed;inset:0;transform-origin:0 0"></div>' : await readFile(new URL('../../src' + q.url, import.meta.url))); } catch { r.statusCode = 404; r.end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); let b;
const wait = (n = 80) => new Promise((r) => setTimeout(r, n));
try {
  b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const cdp = await p.createCDPSession();
  for (const [name, W, H] of [['portrait', 820, 1180], ['landscape', 1180, 820]]) {
    await p.setViewport({ width: W, height: H, hasTouch: true, isMobile: false });
    await p.goto(`http://127.0.0.1:${server.address().port}`);
    await p.evaluate(async () => {
      document.querySelector('#viewport').style.transform = 'translate(20px, 14px) scale(0.9)';
      window.m = await import('/cleanup.js');
      // 400 x 300: four colours in quarters, so a crop's corner reads back its colour
      const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d');
      g.fillStyle = 'rgb(220,20,20)'; g.fillRect(0, 0, 200, 150); g.fillStyle = 'rgb(20,40,220)'; g.fillRect(200, 0, 200, 150);
      g.fillStyle = 'rgb(20,160,20)'; g.fillRect(0, 150, 200, 150); g.fillStyle = 'rgb(240,200,20)'; g.fillRect(200, 150, 200, 150);
      window.edit = m.editArtwork(c.toDataURL(), undefined, undefined, { tool: 'crop' });
    });
    await p.waitForSelector('#ink-cleanup .ic-work canvas'); await wait(300);
    const view = '#ink-cleanup .ic-work canvas';
    const at = (x, y) => p.$eval(view, (c, x, y) => { const r = c.getBoundingClientRect(); return { x: r.left + x * r.width / c.width, y: r.top + y * r.height / c.height }; }, x, y);
    const k = await p.$eval(view, (c) => c.getBoundingClientRect().width / c.width);
    // the box in picture pixels, read from the Exact size fields the box fills in
    const box = () => p.evaluate(() => ['x', 'y', 'w', 'h'].map((a) => +document.querySelector('#ic-' + a).value));
    const shown = () => p.$eval('.ic-cropbox', (n) => n.style.display !== 'none');
    const drag = async (a, z, steps = 10) => { await p.touchscreen.touchStart(a.x, a.y); for (let i = 1; i <= steps; i++) await p.touchscreen.touchMove(a.x + (z.x - a.x) * i / steps, a.y + (z.y - a.y) * i / steps); await p.touchscreen.touchEnd(); await wait(); };
    const pen = async (a, z, steps = 10) => {
      const ev = (type, q, buttons) => cdp.send('Input.dispatchMouseEvent', { type, x: q.x, y: q.y, button: 'left', buttons, clickCount: 1, pointerType: 'pen', force: 0.5 });
      await ev('mousePressed', a, 1); for (let i = 1; i <= steps; i++) await ev('mouseMoved', { x: a.x + (z.x - a.x) * i / steps, y: a.y + (z.y - a.y) * i / steps }, 1); await ev('mouseReleased', z, 0); await wait();
    };
    const near = (got, want, tol, what) => got.forEach((v, i) => assert(Math.abs(v - want[i]) <= tol, `${name}: ${what}: ${JSON.stringify(got)} vs ${JSON.stringify(want)}`));

    // 1. a finger from just outside the top left corner starts a box at the corner
    const o = await at(0, 0); await drag({ x: o.x - 14, y: o.y - 14 }, await at(150, 120));
    assert.ok(await shown(), name + ': a box starts from just outside the picture'); near(await box(), [0, 0, 150, 120], 2, 'the box starts at the corner');
    // 2. a drag inside the box moves it, the same size
    await drag(await at(75, 60), await at(125, 90)); near(await box(), [50, 30, 150, 120], 2, 'a drag inside moves the box');
    // 3. and it stops at the picture's edge
    await drag(await at(125, 90), await at(500, 400)); near(await box(), [250, 180, 150, 120], 2, 'the box stops at the edge, still its size');
    // 4. the top left corner resizes it, the bottom right stays
    await drag(await at(250, 180), await at(200, 100)); near(await box(), [200, 100, 200, 200], 2, 'a corner resizes the box');
    // 5. the left edge moves only the left side
    await drag(await at(200, 200), await at(120, 200)); near(await box(), [120, 100, 280, 200], 2, 'an edge moves one side');
    // 6. a tap outside the box and a drag there make a new box
    await drag(await at(20, 20), await at(90, 70)); near(await box(), [20, 20, 70, 50], 2, 'outside the box a new one starts');
    // 7. the Pencil draws a box, then fingers still crop (only the Pencil draws is about painting)
    await pen(await at(210, 160), await at(380, 280)); near(await box(), [210, 160, 170, 120], 2, 'the Pencil draws a box');
    assert.equal(await p.$eval('#ic-stylus-only', (n) => n.checked), true, name + ': using the Pencil turns on Only the Pencil draws');
    await drag(await at(300, 220), await at(270, 200)); near(await box(), [180, 140, 170, 120], 2, 'a finger still moves the box after the Pencil');
    // 8. Crop keeps what the box shows
    await p.click('[data-action=crop]'); await wait(150);
    assert.deepEqual(await p.$eval(view, (c) => [c.width, c.height]), [170, 120], name + ': Crop keeps the box');
    assert.deepEqual(await p.$eval(view, (c) => [...c.getContext('2d').getImageData(1, 1, 1, 1).data].slice(0, 3)), [220, 20, 20], name + ': its top left is red');
    assert.deepEqual(await p.$eval(view, (c) => [...c.getContext('2d').getImageData(168, 118, 1, 1).data].slice(0, 3)), [240, 200, 20], name + ': its bottom right is yellow');
    assert.ok(k > 0);
    await p.click('[data-action=cancel]').catch(() => {}); await wait(100);
  }
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS crop in Clean up: starts from outside the picture, moves inside its box and stops at the edge, corners and edges resize it, Pencil and finger, Crop keeps the box, portrait and landscape');
} finally { if (b) await b.close(); server.close(); }
