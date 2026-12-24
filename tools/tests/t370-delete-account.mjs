// Trust (2026-12-24): Links I sent and Delete my account, against a real PostgreSQL running
// supabase/setup.sql. Deleting takes the projects, pictures, backups, links, memberships and sign-in
// of that one person and nothing of anyone else's, leaves the device's copy, and can be finished after
// a dropped line. A server that has not been set up for it says plainly what is left.
// Run like t81: npm run build:accounts-test, INK_DIST=dist-accounts, PGHOST and PGUSER set.
import assert from 'node:assert/strict';
import { startFakeSupabase } from '../fake-supabase.mjs';

export default async function (p) {
  const fake = await startFakeSupabase({ port: 54329 });
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const until = async (pg, fn, arg, what, ms = 20000) => { try { await pg.waitForFunction(fn, { timeout: ms, polling: 100 }, arg); } catch (e) { const st = await pg.evaluate(() => JSON.stringify({ a: window.__ink && window.__ink.account(), panel: (document.querySelector('#account') || {}).textContent, toast: document.querySelector('#toast').textContent })).catch(() => ''); throw new Error('timed out: ' + what + '\n' + st + '\n' + fake.log.slice(-12).join('\n')); } };
  const db = async (sql, args) => (await fake.pool.query(sql, args)).rows;
  const clickText = async (pg, text) => { const ok = await pg.evaluate((t) => { const b = [...document.querySelectorAll('#account button')].find((x) => x.textContent.trim() === t && !x.disabled && x.offsetParent); if (b) b.click(); return !!b; }, text); assert.ok(ok, 'button ' + text); };
  const hasText = (pg, text) => pg.evaluate((t) => [...document.querySelectorAll('#account button')].some((x) => x.textContent.trim() === t && x.offsetParent), text);
  const shown = (pg, sel) => pg.$eval(sel, (e) => !!(e.getClientRects().length && getComputedStyle(e).display !== 'none' && !e.hidden)).catch(() => false);
  const type = async (pg, sel, text) => { await wait(150); await pg.$eval(sel, (e) => { e.value = ''; }); await pg.type(sel, text); assert.equal(await pg.$eval(sel, (e) => e.value), text, 'typed into ' + sel); };
  const toastText = (pg) => pg.$eval('#toast', (e) => (e.hidden ? '' : e.textContent));
  const openPage = async () => {
    const ctx = await p.browser().createBrowserContext(); const q = await ctx.newPage();
    await q.evaluateOnNewDocument(() => { try { localStorage.setItem('ia-coach', '1'); } catch { /* fine */ } }); // a second person who signs in from a link sees no welcome card over the body
    await q.setViewport({ width: 820, height: 1180, deviceScaleFactor: 1 });
    q.on('pageerror', (e) => console.log('PAGEERROR(2)', e.message));
    q.on('console', (m) => { const t = m.text(); if (/error/i.test(m.type()) && !/GPU stall|fonts\.g|ERR_|Failed to load resource/.test(t)) console.log('console(2):', t); });
    return q;
  };
  const ready = async (pg, url) => { if (url) await pg.goto(url, { waitUntil: 'load' }); await until(pg, () => window.__ink && window.__ink.ready() && window.__ink.account(), null, 'app ready'); await pg.evaluate(() => { const c = document.querySelector('#coachOk'); if (c && c.offsetParent) c.click(); try { localStorage.setItem('ia-coach', '1'); } catch { /* fine */ } const w = document.querySelector('#coach'); if (w) w.hidden = true; }); };
  const makeAccount = async (pg, name, email, pass) => {
    await until(pg, () => document.querySelector('#account input[type=email]'), null, 'sign in form');
    await type(pg, '#account input[autocomplete=name]', name);
    await type(pg, '#account input[type=email]', email);
    await type(pg, '#account input[type=password]', pass);
    await clickText(pg, 'Create account');
  };
  const count = async (sql, a) => (await db('select count(*)::int n from ' + sql, a))[0].n;
  const filesOf = (...bits) => [...fake.files.keys()].filter((k) => bits.some((b) => k.includes(b)));
  const start = async (pg, name, email) => {
    await pg.click('#accountBtn'); await makeAccount(pg, name, email, 'tattoos1');
    await until(pg, () => window.__ink.account().view === 'move', null, name + ' asked to add their work');
    await clickText(pg, 'Add to my account');
    await until(pg, () => !!window.__ink.account().bind && window.__ink.account().view === 'home' && document.querySelector('#acctInvite'), null, name + ' home');
    return (await db('select id from auth.users where email = $1', [email]))[0].id;
  };
  const invite = async (pg) => { await pg.click('#acctInvite'); await until(pg, () => window.__ink.account().view === 'inviteRole', null, 'role'); await pg.click('#acctInviteEdit'); await until(pg, () => window.__ink.account().view === 'invite', null, 'invite'); return pg.$eval('#account .acct-link', (e) => e.value); };
  const openDelete = async (pg) => { await pg.evaluate(() => document.querySelector('#openData').click()); await until(pg, () => document.querySelector('#dataDelete'), null, 'your data'); await pg.evaluate(() => document.querySelector('#dataDelete').click()); await until(pg, () => window.__ink.account().view === 'delete', null, 'delete view'); };
  try {
    const url = p.url().split('?')[0]; await ready(p); await wait(500);
    const jake = await start(p, 'Jake', 'jake@example.com');
    // samples alone are not backed up, so a day's backup is put there by hand
    await db(`insert into storage.objects (bucket_id, name) values ('artwork', $1)`, [jake + '/backups/x_2026-12-01.json']); fake.files.set('artwork/' + jake + '/backups/x_2026-12-01.json', { body: Buffer.from('{}'), type: 'application/json' });
    // two links; one turned off stops working and its pictures go, the other still opens
    const links = [];
    for (let i = 0; i < 2; i++) { await p.evaluate(() => document.querySelector('#account .acct-close').click()); await p.evaluate(() => document.querySelector('#cLink').click()); await until(p, () => window.__ink.account().view === 'link', null, 'link made'); links.push((await p.$eval('#account .acct-link', (e) => e.value)).split('share=')[1]); }
    await p.evaluate(() => window.__ink.accountApi().showLinks());
    await until(p, () => document.querySelectorAll('#account .acct-list .acct-item').length === 2, null, 'both links listed');
    await clickText(p, 'Turn off'); await wait(100); await clickText(p, 'Turn it off');
    await until(p, () => document.querySelectorAll('#account .acct-list .acct-item').length === 1, null, 'one left');
    const left = (await db('select id from public.shares'))[0].id, off = links.find((l) => l !== left);
    assert.equal(filesOf(off).length, 0, 'the pictures of the link turned off are gone'); assert.ok(filesOf(left).length > 0);
    const s = await openPage(); await s.goto(url + '?share=' + off, { waitUntil: 'load' }); await until(s, () => /no longer|not there|does not/i.test((document.querySelector('#account .acct-msg') || {}).textContent || ''), null, 'the link that is off says so'); await s.close();
    // Liv joins Jake's project and has one of her own; Jake joins hers
    await p.evaluate(() => document.querySelector('#account .acct-close').click()); await p.click('#accountBtn'); await until(p, () => document.querySelector('#acctInvite'), null, 'home');
    const jl = await invite(p); await p.click('#account .acct-close');
    const q = await openPage(); await ready(q, url); await wait(300); const liv = await start(q, 'Liv', 'liv@example.com'); const ll = await invite(q);
    await q.goto(jl, { waitUntil: 'load' }); await until(q, () => { const b = window.__ink && window.__ink.ready() && window.__ink.account() && window.__ink.account().bind; return b && b.mine === false; }, null, 'Liv in Jake\'s project');
    const lp = (await db('select id from public.projects where owner = $1', [liv]))[0].id, jp = (await db('select id from public.projects where owner = $1', [jake]))[0].id;
    await db(`insert into public.project_members (project_id, user_id, name) values ($1, $2, 'Jake')`, [lp, jake]);
    // an old project taken off the list goes too
    await db(`insert into public.projects (owner, name, state, archived) values ($1, 'Old', '{"tattoos":[]}', true)`, [jake]);
    const jakeFiles = () => filesOf(jake, 'p/' + jp); assert.ok(jakeFiles().some((k) => k.includes('/backups/')) && jakeFiles().some((k) => k.includes('p/' + jp)), 'there is something of every kind to delete: ' + jakeFiles());
    const livFiles = filesOf(liv, 'p/' + lp).length, here = await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos.map((t) => [t.id, t.pos])));
    // the button waits for the word, and a line that drops half way leaves an account that can be finished off
    await openDelete(p); await p.screenshot({ path: 'shots/t370-delete.png' });
    assert.equal(await p.$eval('#acctDeleteGo', (e) => e.disabled), true); assert.ok(await p.$eval('#acctDeleteGo', (e) => e.getBoundingClientRect().height >= 44));
    await p.type('#acctDeleteWord', 'delet'); assert.equal(await p.$eval('#acctDeleteGo', (e) => e.disabled), true); await p.type('#acctDeleteWord', 'e'); assert.equal(await p.$eval('#acctDeleteGo', (e) => e.disabled), false, 'delete in small letters will do');
    await p.evaluate(() => { const f = window.fetch; window.__f = f; window.fetch = (u, o) => (/rest\/v1\/shares/.test(String(u && u.url || u)) && o && o.method === 'DELETE' ? Promise.reject(new TypeError('Failed to fetch')) : f(u, o)); });
    await p.click('#acctDeleteGo'); await until(p, () => /try again/.test((document.querySelector('#account .acct-msg') || {}).textContent || ''), null, 'a dropped line says so');
    assert.equal(await count('auth.users where id = $1', [jake]), 1); await p.evaluate(() => { window.fetch = window.__f; });
    await until(p, () => !document.querySelector('#acctDeleteGo').disabled, null, 'can go again'); await p.click('#acctDeleteGo');
    await until(p, () => /account is deleted/.test(document.querySelector('#toast').textContent), null, 'says it is deleted');
    await wait(1500);
    for (const [sql, a] of [['auth.users where id = $1', [jake]], ['public.projects where owner = $1', [jake]], ['public.shares where owner = $1', [jake]], ['public.project_members where user_id = $1', [jake]], ['public.project_members where project_id = $1', [jp]], ['public.invites where project_id = $1', [jp]]]) assert.equal(await count(sql, a), 0, 'gone: ' + sql);
    assert.deepEqual(jakeFiles(), [], 'not one picture or backup left'); assert.equal(await count('storage.objects where name like $1 or name like $2', ['%' + jake + '%', '%' + jp + '%']), 0);
    // nothing of Liv's went
    assert.equal(await count('auth.users where id = $1', [liv]), 1); assert.equal(await count('public.projects where owner = $1', [liv]), 1); assert.equal(filesOf(liv, 'p/' + lp).length, livFiles);
    // this device keeps its copy, signed out, and nothing is sent back up; a reload is calm
    assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos.map((t) => [t.id, t.pos]))), here); assert.equal((await p.evaluate(() => window.__ink.account())).signedIn, false);
    assert.deepEqual(await p.evaluate(() => Object.keys(localStorage).filter((k) => /^ia-(auth|cloud-bind|cloud-base)/.test(k))), []);
    await p.reload({ waitUntil: 'load' }); await ready(p); await wait(1200); assert.equal(await count('public.projects'), 1, 'no project came back'); assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos.map((t) => [t.id, t.pos]))), here);
    await p.evaluate(() => document.querySelector('#accountBtn').click()); await until(p, () => document.querySelector('#account input[type=email]'), null, 'form'); await clickText(p, 'I have an account'); await type(p, '#account input[type=email]', 'jake@example.com'); await type(p, '#account input[type=password]', 'tattoos1'); await p.evaluate(() => document.querySelector('#account form').requestSubmit());
    await until(p, () => /do not match an account/.test(document.querySelector('#account .acct-msg').textContent), null, 'the sign-in is gone');
    // a server that has not had the new part of setup.sql: everything goes but the bare sign-in, and it says so
    await fake.pool.query('drop function public.delete_my_account(); drop policy "artwork: project owner deletes" on storage.objects');
    assert.ok(await q.evaluate(() => window.__ink.state().tattoos.length) > 0, 'what Liv had open stays on her screen');
    await openDelete(q); await q.type('#acctDeleteWord', 'DELETE'); await q.click('#acctDeleteGo');
    await until(q, () => /Your projects, links and backups are deleted/.test(document.querySelector('#toast').textContent), null, 'says what went');
    const said = await toastText(q); assert.match(said, /email address is still on the list/); assert.match(said, /could not be removed, and nobody can open/);
    assert.equal(await count('public.projects'), 0); assert.equal(filesOf(liv).length, 0); assert.equal(await count('auth.users where id = $1', [liv]), 1);
    assert.ok(!(await db('select meta from auth.users where id = $1', [liv]))[0].meta.name, 'her name is gone');
    console.log('t370 delete account: ok');
  } finally { await fake.stop(); }
}
