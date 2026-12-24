// The free limit never costs anyone work, switched on with the real server rules (needs dist-paywall
// and PostgreSQL, like t380). On the free plan: a second device adding its own project is told it
// stays on that device, and it does, through a reload; the project in the account is untouched. The
// same project changed on two devices is still kept twice. A link someone sent still opens.
import { startFakePlan } from '../fake-plan.mjs';
export default async function (p) {
  const url = p.url().split('?')[0], S = await startFakePlan({ port: 54329, app: url }); let fails = 0;
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n)), db = (q, a) => S.sql(q, a);
  const check = (n, ok, d = '') => { if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', n, ok ? '' : d); };
  const until = async (pg, fn, what, arg = null, ms = 20000) => { try { await pg.waitForFunction(fn, { timeout: ms, polling: 80 }, arg); return true; } catch (e) { console.log('timed out:', what, JSON.stringify(await pg.evaluate(() => [window.__ink.account(), window.__ink.paywall().state, document.querySelector('#toast').textContent, document.querySelector('#account').textContent.slice(0, 300)]).catch(() => ''))); return false; } };
  const ready = (pg) => until(pg, () => window.__ink && window.__ink.ready() && window.__ink.paywall && window.__ink.account(), 'ready', null, 40000);
  const btn = (pg, t) => pg.evaluate((x) => { const b = [...document.querySelectorAll('#account button')].find((q) => q.textContent.trim() === x && !q.disabled && q.offsetParent); if (b) b.click(); return !!b; }, t);
  const name = (pg, n) => pg.evaluate((x) => { window.__ink.state().tattoos[0].name = x; window.__ink.commitTest(); }, n);
  const sign = async (pg, fresh) => {
    await pg.evaluate(() => document.getElementById('accountBtn').click()); await until(pg, () => document.querySelector('#account input[type=email]'), 'form'); await wait(200);
    if (!fresh) { await btn(pg, 'I have an account'); await wait(200); }
    await pg.type('#account input[type=email]', 'pat@example.com'); await pg.type('#account input[type=password]', 'tattoos1'); await btn(pg, fresh ? 'Create account' : 'Sign in');
    await until(pg, () => window.__ink.account().view === 'move', 'asked what to add');
  };
  try {
    await ready(p); await name(p, 'On A'); await sign(p, true); await btn(p, 'Add to my account'); check('the first project is in the account', await until(p, () => window.__ink.account().text === 'Saved to your account' && window.__ink.account().bind, 'saved')); await p.evaluate(() => document.querySelector('#account .acct-close').click());
    const ctx = await p.browser().createBrowserContext(), q = await ctx.newPage(); await q.setViewport({ width: 820, height: 1180 }); q.on('pageerror', (e) => check('no page error', false, String(e)));
    await q.goto(url, { waitUntil: 'load' }); await ready(q); await name(q, 'Only on B'); await sign(q, false); await btn(q, 'Add to my account');
    check('a second one is told it stays on this device', await until(q, () => /free plan keeps one project in your account\. This one is saved on this device/.test(document.querySelector('#account').textContent), 'told'));
    check('nothing was added or changed in the account', (await db(`select state->'tattoos'->0->>'name' as n from public.projects`)).map((r) => r.n).join() === 'On A');
    check('and it is not shown as a problem to fix', await q.evaluate(() => window.__ink.account().fix === false && window.__ink.account().text === 'Saved on this device only'));
    await q.reload({ waitUntil: 'load' }); await ready(q); check('it is still here after a reload', await q.evaluate(() => window.__ink.state().tattoos[0].name) === 'Only on B');
    // open the account's one here, then change it on both devices at once
    await until(q, () => window.__ink.account().signedIn, 'signed in'); await q.evaluate(() => document.getElementById('accountBtn').click()); await until(q, () => document.querySelector('#account .acct-item button.primary'), 'listed'); await q.evaluate(() => document.querySelector('#account .acct-item button.primary').click());
    check('the one in the account opens', await until(q, () => window.__ink.state().tattoos[0].name === 'On A' && window.__ink.account().bind, 'opened'));
    const shelf = await q.evaluate(() => new Promise((res) => { const r = indexedDB.open('ink-atlas-project-shelf'); r.onsuccess = () => { const g = r.result.transaction('projects').objectStore('projects').getAll(); g.onsuccess = () => { r.result.close(); res(g.result.map((x) => x.state.tattoos[0] && x.state.tattoos[0].name)); }; }; })); check('and what was on screen is kept', shelf.includes('Only on B'), JSON.stringify(shelf));
    await name(q, 'Changed on B'); await until(q, () => window.__ink.account().bind.rev === 2, 'B saved'); await name(p, 'Changed on A');
    let rows = []; for (let i = 0; i < 60 && rows.length < 2; i++) { await wait(250); rows = await db(`select state->'tattoos'->0->>'name' as n, safety_of from public.projects order by created_at`); }
    check('changed on two devices, both are kept in the account', rows.map((r) => r.n).sort().join() === 'Changed on A,Changed on B' && rows.some((r) => r.safety_of), JSON.stringify(rows));
    // a link from someone else
    await db(`insert into auth.users (id, email) values ('00000000-0000-4000-8000-000000000001', 'artist@example.com')`); const st = await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state()))); st.tattoos[0].name = 'From a friend'; const keys = [...new Set(st.tattoos.map((t) => t.img))];
    for (const k of keys) S.files.set('shared-artwork/00000000-0000-4000-8000-000000000001/linklinklinklinklinklink/' + encodeURIComponent(k), { body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'), type: 'image/png' });
    await db(`insert into public.shares (id, owner, name, from_name, state, image_keys) values ('linklinklinklinklinklink', '00000000-0000-4000-8000-000000000001', 'Sent plan', 'Friend', $1, $2)`, [JSON.stringify(st), keys]);
    await q.goto(url + '?share=linklinklinklinklinklink', { waitUntil: 'load' }); await ready(q); await until(q, () => [...document.querySelectorAll('#account button')].some((b) => b.textContent === 'Open it'), 'link'); await btn(q, 'Open it');
    check('a link someone sent opens on the free plan', await until(q, () => window.__ink.state().tattoos[0].name === 'From a friend', 'opened')); check('and is said to be on this device', await until(q, () => /It is saved on this device|free plan keeps one project/.test(document.querySelector('#toast').textContent), 'said')); check('with the account as it was', (await db('select count(*)::int as n from public.projects'))[0].n === 2);
    await ctx.close();
  } finally { await S.stop(); }
  if (fails) throw new Error(fails + ' check(s) failed');
}
