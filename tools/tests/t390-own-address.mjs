// The app at the root of its own address (inkitthrough.com), and how work gets there from the old one.
// A device keeps saves per web address, so the new address starts empty: work moves through the account
// (the project on screen and the Projects shelf) or a backup file, and the old address keeps its own copy.
// Needs both accounts builds and a local PostgreSQL:
//   npm run build:accounts-test                      (the old address, dist-accounts)
//   npm run build:domain-test                        (the new one, dist-domain-accounts/site)
//   PGHOST=/var/run/postgresql PGUSER=$USER INK_BASE=/ INK_DIST=dist-domain-accounts/site node tools/shot.mjs shots/t390.png tools/tests/t390-own-address.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { startFakeSupabase } from '../fake-supabase.mjs';

const OLD = resolve(import.meta.dirname, '..', '..', process.env.INK_OLD_DIST || 'dist-accounts');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };

export default async function (p) {
  const fake = await startFakeSupabase({ port: 54329 }), dir = await mkdtemp(join(tmpdir(), 'ink-move-'));
  const old = createServer(async (req, res) => {
    const u = req.url.split('?')[0]; if (!u.startsWith('/ink-atlas/')) { res.statusCode = 404; return res.end(); }
    const f = u.slice('/ink-atlas/'.length) || 'index.html';
    try { const b = await readFile(join(OLD, f)); res.setHeader('Content-Type', MIME[extname(f)] || 'application/octet-stream'); res.end(b); } catch { res.statusCode = 404; res.end(); }
  });
  await new Promise((r) => old.listen(0, '127.0.0.1', r));
  const oldUrl = `http://127.0.0.1:${old.address().port}/ink-atlas/`, newUrl = p.url().split('?')[0];
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const until = async (pg, fn, arg, what, ms = 30000) => { try { await pg.waitForFunction(fn, { timeout: ms, polling: 100 }, arg); } catch (e) { throw new Error('timed out: ' + what + ' ' + await pg.evaluate(() => JSON.stringify({ a: window.__ink && window.__ink.account(), panel: (document.querySelector('#account') || {}).textContent }))); } };
  const ready = async (pg, url) => { if (url) await pg.goto(url, { waitUntil: 'load' }); await until(pg, () => window.__ink && window.__ink.ready() && window.__ink.account(), null, 'app ready'); await pg.evaluate(() => { const c = document.querySelector('#coachOk'); c && c.click(); }); };
  const clickText = async (pg, t) => assert.ok(await pg.evaluate((t) => { const b = [...document.querySelectorAll('#account button')].find((x) => x.textContent.trim() === t && !x.disabled && x.offsetParent); if (b) b.click(); return !!b; }, t), 'button: ' + t);
  const type = async (pg, sel, text) => { await wait(150); await pg.$eval(sel, (e) => { e.value = ''; }); await pg.type(sel, text); };
  const names = (pg) => pg.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
  const add = (pg, name) => pg.evaluate(async (name) => {
    const ink = window.__ink, art = document.createElement('canvas'); art.width = art.height = 200;
    art.getContext('2d').fillRect(40, 40, 120, 120);
    await ink.addArt(art.toDataURL(), name, { ...ink.surfaceAt([0, 1.25, 2], [0, 0, -1]), width: 0.08 }); ink.commitTest();
  }, name);
  // every tattoo exactly: where it sits, how big, and its picture's own bytes (kept as a file or as text)
  const exact = (pg) => pg.evaluate(async () => {
    const hex = async (src) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await (await fetch(src)).arrayBuffer()))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const r = (v) => (Array.isArray(v) ? v.map(r) : typeof v === 'number' ? Math.round(v * 1e9) / 1e9 || 0 : v);
    return Promise.all(window.__ink.state().tattoos.map(async (t) => JSON.stringify([t.name, r(t.pos), r(t.normal), r(t.width), await hex(window.__ink.imageOf(t.img))])));
  });
  try {
    assert.equal(new URL(newUrl).pathname, '/', 'the new address is served from its root');
    // 1. the old address, with a tattoo on screen and another project on the shelf, signs in and adds both
    const q = await (await p.browser().createBrowserContext()).newPage(); await q.setViewport({ width: 1180, height: 820 });
    q.on('pageerror', (e) => console.log('PAGEERROR(old)', e.message));
    await ready(q, oldUrl); await add(q, 'Collarbone fern');
    await until(q, () => /^Saved on this device/.test(document.querySelector('#saved')?.textContent || ''), null, 'saved on the old address');
    await q.evaluate(async () => { // a project kept on the shelf, the way the shelf keeps it
      const pic = await new Promise(async (ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(await (await fetch(window.__ink.imageOf(window.__ink.state().tattoos.at(-1).img))).blob()); });
      return new Promise((ok, no) => { const st = JSON.parse(JSON.stringify(window.__ink.state())); st.tattoos = st.tattoos.slice(-1); st.tattoos[0].name = 'Shelf moth'; st.projectName = 'Liv sleeve';
        const r = indexedDB.open('ink-atlas-project-shelf', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('projects', { keyPath: 'id' }); r.onerror = () => no(r.error);
        r.onsuccess = () => { const tx = r.result.transaction('projects', 'readwrite'); tx.objectStore('projects').add({ id: 'shelf-1', name: 'Liv sleeve', createdAt: 1, updatedAt: 1, archived: false, state: st, images: { [st.tattoos[0].img]: pic } }); tx.oncomplete = () => { r.result.close(); ok(); }; tx.onerror = () => no(tx.error); };
      });
    });
    const was = await exact(q);
    await q.click('#accountBtn'); await until(q, () => document.querySelector('#account input[type=email]'), null, 'sign in form');
    await type(q, '#account input[autocomplete=name]', 'Jake'); await type(q, '#account input[type=email]', 'jake@example.com'); await type(q, '#account input[type=password]', 'tattoos1');
    await clickText(q, 'Create account'); await until(q, () => window.__ink.account().view === 'move', null, 'asked to add this device\'s work');
    await until(q, () => { const b = document.querySelector('#acctShelf'); return b && b.offsetParent; }, null, 'offers the shelf too');
    await q.click('#acctShelf'); await clickText(q, 'Add to my account');
    await until(q, () => !!window.__ink.account().bind && window.__ink.account().view === 'home', null, 'in the account');
    assert.equal((await fake.pool.query('select 1 from public.projects')).rowCount, 2, 'the project on screen and the shelf one are both in the account');
    // and a backup file, the way that needs no account
    await q.evaluate(() => { window.__file = null; const mk = URL.createObjectURL; URL.createObjectURL = (b) => { if (b && /json/.test(b.type)) window.__file = b; return mk.call(URL, b); }; navigator.canShare = () => false; });
    await q.evaluate(() => document.querySelector('#cBackup').click()); await until(q, () => !!window.__file, null, 'a backup file');
    const file = join(dir, 'backup.json'); await writeFile(file, await q.evaluate(() => window.__file.text()));

    // 2. the new address starts with none of it: saves belong to an address
    await ready(p); assert.ok(!(await names(p)).includes('Collarbone fern'), 'the new address starts without the old saves');
    assert.equal(await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return new URL(r.scope).pathname; }), '/', 'the service worker covers the whole address');
    const man = await p.evaluate(async () => { const u = document.querySelector('link[rel=manifest]').href, m = await (await fetch(u)).json(); return { start: new URL(m.start_url, u).pathname, scope: new URL(m.scope, u).pathname, icons: await Promise.all(m.icons.map(async (i) => (await fetch(new URL(i.src, u))).status)) }; });
    assert.deepEqual(man, { start: '/', scope: '/', icons: [200, 200, 200] }, 'the home screen app opens the new address');
    // the backup file opens there with every tattoo exactly where it was
    const pick = await p.$('#file'); await pick.uploadFile(file);
    await until(p, () => window.__ink.state().tattoos.some((t) => t.name === 'Collarbone fern'), null, 'the backup opens');
    assert.deepEqual(await exact(p), was, 'the backup carries every tattoo exactly');

    // 3. on another device at the new address: sign in, and both projects are there
    const n = await (await p.browser().createBrowserContext()).newPage(); await n.setViewport({ width: 820, height: 1180 });
    n.on('pageerror', (e) => console.log('PAGEERROR(new)', e.message));
    await ready(n, newUrl); await n.click('#accountBtn'); await until(n, () => document.querySelector('#account input[type=email]'), null, 'sign in form');
    await clickText(n, 'I have an account'); await wait(200);
    await type(n, '#account input[type=email]', 'jake@example.com'); await type(n, '#account input[type=password]', 'tattoos1');
    await n.evaluate(() => document.querySelector('#account form button[type=submit]').click());
    await until(n, () => /^(move|home)$/.test(window.__ink.account().view), null, 'signed in at the new address');
    if (await n.evaluate(() => window.__ink.account().view === 'move')) await clickText(n, 'Not now');
    await until(n, () => document.querySelectorAll('#account .acct-item').length === 2, null, 'both projects listed');
    await n.screenshot({ path: 'shots/t390-new-address.png' });
    const open = (re) => n.evaluate((re) => { const it = [...document.querySelectorAll('#account .acct-item')].find((x) => !new RegExp('Liv sleeve').test(x.textContent) === (re === 'main')); const b = [...it.querySelectorAll('button')].find((x) => /open/i.test(x.textContent)) || it.querySelector('button') || it; b.click(); }, re);
    await open('main'); await until(n, () => window.__ink.state().tattoos.some((t) => t.name === 'Collarbone fern'), null, 'the project opens at the new address');
    assert.deepEqual(await exact(n), was, 'the account carries every tattoo exactly');

    // 4. links made here point here, and open here
    await n.evaluate(() => { const x = document.querySelector('#account header .acct-close'); x && x.offsetParent && x.click(); }); await wait(300);
    await n.evaluate(() => document.querySelector('#cLink').click()); await until(n, () => window.__ink.account().view === 'link', null, 'a link');
    const link = await n.$eval('#account .acct-link', (e) => e.value);
    assert.ok(link.startsWith(newUrl + '?share='), 'a sent link is at this address: ' + link.replace(/=.*/, '=...'));
    const f = await (await p.browser().createBrowserContext()).newPage(); await f.setViewport({ width: 390, height: 844 });
    await ready(f, link); await until(f, () => window.__ink.account().view === 'shared', null, 'the link opens for someone else');
    // a link sent from the old address before the move still opens there
    await ready(f, oldUrl + link.slice(link.indexOf('?'))); await until(f, () => window.__ink.account().view === 'shared', null, 'the old address opens links too');

    // 5. the old address still has its own copy, untouched
    await q.reload({ waitUntil: 'load' }); await ready(q); assert.deepEqual(await exact(q), was, 'the old address still has everything');
    console.log('PASS t390 the app at its own address: root scope, manifest, links, sign in, account and backup bring work over exactly, and the old address keeps its copy');
  } finally { await fake.stop(); old.close(); await rm(dir, { recursive: true, force: true }); }
}
