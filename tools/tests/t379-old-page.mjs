// An update can leave an old page behind (2026-12-29, Jake: "the site is down rn", minutes after one): the
// browser, the offline copy or the server hands over the page from before, whose files are gone. It sat on
// the logo for good. Now the guard in index.html gets the page as it is and opens again, or says so. Runs
// on its own (node), with its own server, on the build in INK_DIST (default dist): the old version is the same
// build with its main file under another name. What was saved on the device must still be there.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { readFile, cp, rename, rm, mkdtemp, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
const NEW = resolve(process.env.INK_DIST || 'dist'), OLD = await mkdtemp(join(tmpdir(), 'ink-old-')), wait = (n) => new Promise((r) => setTimeout(r, n));
const html = await readFile(join(NEW, 'index.html'), 'utf8'), src = /type="module"[^>]+src="([^"]+)"/.exec(html)[1], BASE = src.replace(/assets\/.*/, ''), main = src.split('/').pop(), was = 'index-BEFORE00.js';
await cp(NEW, OLD, { recursive: true, filter: (f) => !/\/vision/.test(f) }); await rename(join(OLD, 'assets', main), join(OLD, 'assets', was));
for (const f of ['index.html', 'sw.js']) await writeFile(join(OLD, f), (await readFile(join(OLD, f), 'utf8')).replaceAll(main, was));
const M = { '.html': 'text/html', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };
let dir = NEW, stale = () => false, gone = () => false;
const s = createServer(async (q, r) => {
  const [path, query] = q.url.split('?'); let p = decodeURIComponent(path).slice(BASE.length - 1); if (p === '/' || p === '') p = '/index.html';
  try { if (gone(p)) throw 0; const b = await readFile(join(p === '/index.html' && stale() && !/fresh=/.test(query || '') ? OLD : dir, p)); r.setHeader('Content-Type', M[extname(p)] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end('404'); }
});
await new Promise((r) => s.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${s.address().port}${BASE}`;
const opens = (p, ms = 40000) => p.waitForFunction((m) => window.__ink && window.__ink.ready() && document.querySelector('script[type=module]').src.includes(m), { timeout: ms }, main).then(() => true, () => false);
const kept = (p) => p.evaluate(() => localStorage.getItem('t379'));
const run = async (what, fn) => { dir = NEW; stale = () => false; gone = () => false; const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); try { const p = await b.newPage(); await p.setViewport({ width: 820, height: 1180 }); await fn(p); console.log('ok', what); } finally { await b.close(); } };
const parts = {
  'an ordinary update': async (p) => { dir = OLD; await p.goto(U); await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 40000 }); await p.evaluate(() => localStorage.setItem('t379', 'mine')); await wait(3000); dir = NEW; await p.reload(); assert.ok(await opens(p, 60000), 'the new version comes by itself'); assert.equal(await kept(p), 'mine'); assert.ok(!(await p.$('#openFail'))); },
  'the server gives the old page a little longer': async (p) => { const end = Date.now() + 5000; stale = () => Date.now() < end; await p.goto(U); assert.ok(await opens(p), 'opens by itself'); assert.ok(!(await p.$('#openFail'))); },
  'an offline copy that holds the old page': async (p) => {
    stale = () => true; await p.goto(U); await p.waitForSelector('#openFail', { timeout: 40000 }); await wait(4000); assert.equal(await p.evaluate(() => location.search), '');
    assert.equal(await p.$eval('#openFailTitle', (e) => e.textContent), "Ink It Through didn't open"); await p.evaluate(() => { localStorage.setItem('t379', 'mine'); caches.open('ink-atlas-vision-test'); });
    stale = () => false; const b = await p.$eval('#openAgain', (e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height }; }); assert.ok(b.w >= 44 && b.h >= 44); await p.click('#openAgain');
    assert.ok(await opens(p), 'Try again opens it'); assert.equal(await kept(p), 'mine', 'nothing saved is touched'); assert.ok(await p.evaluate(() => caches.has('ink-atlas-vision-test')), 'the photo tools stay'); },
  'its file never comes': async (p) => { gone = (f) => f.includes(main); let n = 0; p.on('request', (r) => { if (r.isNavigationRequest()) n++; }); await p.goto(U + '?share=abc'); await p.waitForSelector('#openFail', { timeout: 40000 }); await wait(9000); assert.ok(n <= 4, 'never loops: ' + n); assert.equal(await p.evaluate(() => location.search), '?share=abc', 'a link keeps its address'); },
};
try { for (const [k, f] of Object.entries(parts)) if (!process.env.PART || k.includes(process.env.PART)) await run(k, f); console.log('PASS t379 an old page after an update'); } finally { s.closeAllConnections(); s.close(); await rm(OLD, { recursive: true, force: true }); }
