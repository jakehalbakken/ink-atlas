// Crop in Clean up with a keyboard (QA batch 188, after the crop fix in 187): with a box drawn, Escape clears
// the box and leaves the workspace open (it used to ask to throw away every change), Return crops to the box,
// and Return in the Exact size boxes crops to the numbers typed. Escape with no box still asks as before.
// Run: node tools/tests/cleanup-crop-keys.test.mjs (set CHROME to a Chrome or headless shell)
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
  // a box, then Escape: the box goes, nothing is asked, the workspace stays
  await drag(await at(20, 20), await at(220, 170)); assert.ok(await shown(), 'a box is drawn');
  await p.keyboard.press('Escape'); await wait();
  assert.equal(await shown(), false, 'Escape clears the crop box'); assert.equal(await asking(), false, 'Escape with a box asks nothing');
  assert.ok(await p.$('#ink-cleanup'), 'the workspace stays open'); assert.equal(await p.$eval('[data-action=crop]', (n) => n.disabled), true, 'Crop waits for a new box');
  // a box, then Return crops to it
  await drag(await at(200, 150), await at(400, 300)); await p.keyboard.press('Enter'); await wait(150);
  assert.deepEqual(await size(), [200, 150], 'Return crops to the box');
  assert.deepEqual(await p.$eval(view, (c) => [...c.getContext('2d').getImageData(5, 5, 1, 1).data].slice(0, 3)), [20, 40, 220], 'what the box held is kept');
  await p.keyboard.down('Control'); await p.keyboard.press('z'); await p.keyboard.up('Control'); await wait(150);
  assert.deepEqual(await size(), [400, 300], 'undo puts it back');
  // Return in the Exact size boxes crops to them
  await p.$eval('[data-for=crop] details', (d) => { d.open = true; }); await wait();
  await p.$eval('#ic-w', (n) => { n.value = '120'; }); await p.$eval('#ic-h', (n) => { n.value = ''; n.focus(); }); await p.keyboard.type('90'); await p.keyboard.press('Enter'); await wait(150);
  assert.deepEqual(await size(), [120, 90], 'Return in the size boxes crops to them');
  // with no box, Escape still asks before throwing changes away
  await p.keyboard.press('Escape'); await wait(); assert.equal(await asking(), true, 'Escape with no box still asks');
  await p.click('[data-action=discard]'); await wait(200);
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS crop keys in Clean up: Escape clears a crop box without asking, Return crops to the box, Return in the size boxes crops to them, Escape with no box still asks');
} finally { if (b) await b.close(); server.close(); }
