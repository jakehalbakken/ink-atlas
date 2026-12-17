// Typing a crop size in Clean up (QA batch 189): the Exact size in pixels boxes show that box on the picture as
// the numbers are typed, so you can see what Crop to these keeps; numbers that run past the picture hide it.
// Run: node tools/tests/cleanup-crop-typed.test.mjs (set CHROME to a Chrome or headless shell)
import assert from 'node:assert/strict'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import puppeteer from 'puppeteer-core';
const server = createServer(async (q, r) => { try { r.setHeader('Content-Type', q.url === '/' ? 'text/html' : 'text/javascript'); r.end(q.url === '/' ? '<style>html,body{margin:0}</style><div id="viewport" style="position:fixed;inset:0"></div>' : await readFile(new URL('../../src' + q.url, import.meta.url))); } catch { r.statusCode = 404; r.end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); let b;
const wait = (n = 100) => new Promise((r) => setTimeout(r, n));
try {
  b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true });
  await p.goto(`http://127.0.0.1:${server.address().port}`);
  await p.evaluate(async () => {
    window.m = await import('/cleanup.js');
    const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d');
    g.fillStyle = 'rgb(220,20,20)'; g.fillRect(0, 0, 400, 300); g.fillStyle = 'rgb(20,40,220)'; g.fillRect(200, 150, 200, 150);
    window.edit = m.editArtwork(c.toDataURL(), undefined, undefined, { tool: 'crop' });
  });
  await p.waitForSelector('#ink-cleanup .ic-work canvas'); await wait(300);
  const view = '#ink-cleanup .ic-work canvas';
  const at = (x, y) => p.$eval(view, (c, x, y) => { const r = c.getBoundingClientRect(); return { x: r.left + x * r.width / c.width, y: r.top + y * r.height / c.height }; }, x, y);
  const drag = async (a, z) => { await p.touchscreen.touchStart(a.x, a.y); for (let i = 1; i <= 8; i++) await p.touchscreen.touchMove(a.x + (z.x - a.x) * i / 8, a.y + (z.y - a.y) * i / 8); await p.touchscreen.touchEnd(); await wait(); };
  const shown = () => p.$eval('.ic-cropbox', (n) => n.style.display !== 'none');
  const asking = () => p.$eval('.ic-confirm', (n) => !n.hidden);
  const size = () => p.$eval(view, (c) => [c.width, c.height]);
  const box = () => p.$eval('.ic-cropbox', (n) => { const r = n.getBoundingClientRect(); return n.style.display === 'none' ? null : [r.left, r.top, r.right, r.bottom]; });
  const typeIn = async (id, v) => { await p.$eval(id, (n) => { n.value = ''; n.focus(); }); await p.keyboard.type(String(v)); await wait(60); };
  await p.$eval('[data-for=crop] details', (d) => { d.open = true; }); await wait();
  assert.equal(await box(), null, 'no box before anything is typed');
  await typeIn('#ic-x', 50); await typeIn('#ic-y', 40); await typeIn('#ic-w', 100); await typeIn('#ic-h', 80);
  const got = await box(), a = await at(50, 40), z = await at(150, 120);
  assert.ok(got, 'typing a size shows the box on the picture');
  [a.x, a.y, z.x, z.y].forEach((v, i) => assert.ok(Math.abs(v - got[i]) <= 2, `box edge ${i} sits where the numbers say (${got[i]} vs ${v})`));
  assert.equal(await p.$eval('[data-action=crop]', (n) => n.disabled), false, 'Crop is ready for the typed box');
  await typeIn('#ic-w', 500); assert.equal(await box(), null, 'numbers past the picture hide the box');
  assert.equal(await p.$eval('[data-action=crop]', (n) => n.disabled), true, 'Crop waits while the numbers do not fit');
  await typeIn('#ic-w', 100); assert.ok(await box(), 'the box comes back once they fit');
  await p.keyboard.press('Enter'); await wait(150);
  assert.deepEqual(await size(), [100, 80], 'Return crops to the typed box');
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS typed crop sizes in Clean up show their box on the picture as they are typed, hide it when they run past the picture, and Return crops to it');
} finally { if (b) await b.close(); server.close(); }
