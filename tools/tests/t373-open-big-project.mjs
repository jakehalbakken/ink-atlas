// Opening a project from the account (2026-12-24, Jake on inkitthrough.com: a project with 103 tattoos,
// "it just reads out like this", every button in the panel grey and Done too). A picture that hung on the
// way down held the whole panel for ever, with nothing saying what it was doing. Now it says how many
// pictures have come, Cancel and Done always work and change nothing, a picture that stops is given up on
// and asked for again, and Try again carries on from what has already come.
// Run like t81: npm run build:accounts-test, INK_DIST=dist-accounts, PGHOST and PGUSER set.
import assert from 'node:assert/strict';
import { startFakeSupabase } from '../fake-supabase.mjs';
const N = 103;
export default async function (p) {
  const fake = await startFakeSupabase({ port: 54329 });
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const db = async (sql, args) => (await fake.pool.query(sql, args)).rows;
  const until = (fn, arg, ms = 30000) => p.waitForFunction(fn, { timeout: ms, polling: 100 }, arg);
  const tap = (t) => p.evaluate((t) => { const b = [...document.querySelectorAll('#account button')].find((x) => x.textContent.trim() === t && !x.disabled && x.offsetParent); if (b) b.click(); return !!b; }, t);
  const panel = () => p.evaluate(() => ({ open: !document.querySelector('#account').hidden, title: document.querySelector('#acctTitle')?.textContent || '', text: document.querySelector('#account').innerText, live: [...document.querySelectorAll('#account button')].filter((b) => !b.disabled && b.offsetParent).map((b) => b.textContent.trim()) }));
  const openIt = (name) => p.evaluate((name) => { const i = [...document.querySelectorAll('#account .acct-item')].find((x) => x.querySelector('b').textContent === name); const b = [...i.querySelectorAll('button')].find((x) => x.textContent === 'Open'); b.click(); }, name);
  const screen = () => p.evaluate(() => { const s = window.__ink.state(); return { n: s.tattoos.length, name: s.projectName || '', sig: JSON.stringify(s.tattoos.map((t) => [t.id, t.img])) }; });
  const account = async () => JSON.stringify(await db('select id, name, rev, state, image_keys, tattoos from public.projects order by id'));
  const home = async () => { await p.evaluate(() => document.querySelector('#accountBtn').click()); await until(() => document.querySelectorAll('#account .acct-item').length > 1); };
  try {
    await until(() => window.__ink && window.__ink.ready() && window.__ink.account());
    await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 }); await wait(500);
    // an account with a big project in it and a small one, made elsewhere
    const u = await p.evaluate(async () => (await (await fetch('http://127.0.0.1:54329/auth/v1/signup', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: 'x' }, body: JSON.stringify({ email: 'jake@example.com', password: 'tattoos1', data: { name: 'Jake' } }) })).json()).user.id);
    const made = await p.evaluate((N) => {
      const s = structuredClone(window.__ink.state()), a = s.tattoos[0], pics = [];
      s.tattoos = []; s.projectName = 'Everything';
      for (let i = 0; i < N; i++) {
        const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); g.lineWidth = 6; g.strokeStyle = '#111';
        for (let k = 0; k < 24; k++) { g.beginPath(); g.moveTo((i * 37 + k * 53) % 160, (k * 29) % 160); g.lineTo((k * 71) % 160, (i * 13 + k * 17) % 160); g.stroke(); }
        const img = 'big_' + i; pics.push([img, c.toDataURL('image/png').split(',')[1]]);
        s.tattoos.push({ ...structuredClone(a), id: 'b' + i, name: 'Piece ' + i, img, aspect: 1, hidden: i > 12 });
      }
      return { s, pics };
    }, N);
    const put = async (id, name, state, pics) => {
      for (const [k, b64] of pics) { await fake.as(u, (c) => c.query('insert into storage.objects (bucket_id, name) values ($1, $2) on conflict do nothing', ['artwork', `${u}/${k}`])); fake.files.set(`artwork/${u}/${k}`, { body: Buffer.from(b64, 'base64'), type: 'image/png' }); }
      await fake.as(u, (c) => c.query('insert into public.projects (id, owner, name, state, image_keys, tattoos, rev) values ($1, $2, $3, $4, $5, $6, 3)', [id, u, name, JSON.stringify(state), pics.map((x) => x[0]), state.tattoos.length]));
    };
    await put('11111111-1111-4111-8111-111111111111', 'Everything', made.s, made.pics);
    await put('22222222-2222-4222-8222-222222222222', 'Two', { ...made.s, projectName: 'Two', tattoos: made.s.tattoos.slice(0, 2) }, made.pics.slice(0, 2));
    await p.evaluate(() => document.querySelector('#accountBtn').click()); await until(() => document.querySelector('#account .acct-seg')); await tap('I have an account'); await wait(200);
    await p.type('#account input[type=email]', 'jake@example.com'); await p.type('#account input[type=password]', 'tattoos1'); await p.click('#account button[type=submit]');
    await until(() => window.__ink.account().view === 'move'); await tap('Not now'); await until(() => document.querySelectorAll('#account .acct-item').length > 1);
    const before = await screen(), kept = await account();

    // one picture hangs: this is what he saw
    fake.line = (b, name) => (/big_40$/.test(name) ? { hang: true } : { ms: 60 });
    await openIt('Everything'); await wait(4000);
    const stuck = await panel(); console.log('one picture hanging, after 4 s:', JSON.stringify({ title: stuck.title, live: stuck.live, said: /\d+ of \d+/.exec(stuck.text) }));
    assert.ok(stuck.live.includes('Done') && stuck.live.includes('Cancel'), 'there is a way out while it opens');
    assert.match(stuck.text, /\d+ of 103 pictures/, 'it says how many have come');
    await until(() => /102 of 103/.test(document.querySelector('#acctOpening')?.textContent || ''), null, 60000);
    const cancel = await p.$eval('#acctOpenCancel', (e) => e.getBoundingClientRect().height); assert.ok(cancel >= 43.5, 'Cancel is 44 pt');
    // Cancel: back to the list, nothing touched here or there
    await tap('Cancel'); await until(() => document.querySelectorAll('#account .acct-item').length > 1);
    assert.deepEqual(await screen(), before, 'Cancel leaves the screen alone'); assert.equal(await account(), kept, 'and the account');
    // Done stops it as well, and the late pictures change nothing
    fake.line = () => ({ ms: 400 }); await openIt('Everything'); await wait(600); await tap('Done'); await wait(3000);
    assert.equal((await panel()).open, false); assert.deepEqual(await screen(), before, 'Done leaves the screen alone');

    // the server refuses one picture every time: it says so, and Try again carries on with what has come
    await home(); let bad = true; fake.line = (b, name) => (bad && /big_7$/.test(name) ? { status: 500 } : { ms: 20 });
    await openIt('Everything'); await until(() => document.querySelector('#acctOpenAgain'), null, 60000); await wait(600);
    const failed = await panel(); console.log('refused:', failed.text.replace(/\s+/g, ' ').slice(0, 400));
    assert.ok(['Done', 'Try again', 'Open a copy without the rest', 'Cancel'].every((x) => failed.live.includes(x)), JSON.stringify(failed.live));
    assert.match(failed.text, /would not hand over some of the pictures/); assert.deepEqual(await screen(), before); assert.equal(await account(), kept);
    // without the rest: a copy here only, and the account keeps every picture and tattoo
    await tap('Open a copy without the rest'); await until(() => document.querySelector('#account').hidden, null, 60000); await wait(2500);
    let now = await screen(); assert.equal(now.name, 'Everything'); assert.equal(await p.evaluate(() => window.__ink.account().bind), null, 'the copy is not tied to the account');
    assert.equal(await account(), kept, 'the account copy is untouched');
    // open the small one, then the big one again: a stopped picture is asked for again, and only what is missing
    await home(); fake.line = null; await openIt('Two'); await until(() => document.querySelector('#account').hidden); await wait(500); assert.equal((await screen()).n, 2);
    await home(); bad = true; fake.line = (b, name) => (bad && /big_7$/.test(name) ? { status: 500 } : null);
    await openIt('Everything'); await until(() => document.querySelector('#acctOpenAgain'), null, 60000); await wait(500);
    const come = +/(\d+) pictures have come/.exec((await panel()).text)[1]; fake.asked.length = 0; let stalls = 1; fake.line = (b, name) => (/big_7$/.test(name) && stalls-- > 0 ? { stall: true } : null);
    await tap('Try again'); await until(() => document.querySelector('#account').hidden, null, 90000); await wait(800);
    console.log('asked for on Try again:', fake.asked.length);
    assert.ok(fake.asked.length <= N - come + 2, `Try again does not start over: ${fake.asked.length} asked for, ${come} had come`); assert.ok(stalls < 0, 'a picture that stopped half way was asked for again');
    now = await screen(); assert.equal(now.n, N, 'every tattoo is there'); assert.equal(now.name, 'Everything');
    const st = await p.evaluate(() => ({ b: window.__ink.account().bind, lost: window.__ink.lostCount() })); assert.equal(st.b.id, '11111111-1111-4111-8111-111111111111'); assert.equal(st.lost, 0, 'no picture missing');
    const row = (await db("select rev, tattoos, cardinality(image_keys) as k from public.projects where name = 'Everything'"))[0]; assert.deepEqual([row.tattoos, row.k], [N, N], 'the account still has all of it');
    console.log('PASS t373 a big project opens, says how far it is, and can always be stopped or tried again');
  } finally { await fake.stop(); }
}
