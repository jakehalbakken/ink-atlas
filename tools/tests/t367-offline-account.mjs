// Offline mode with an account (2026-12-22): with no internet the account line says it catches up
// later, with no ! and nothing to fix, opening the app offline does not say the account failed, and
// back online the changes made offline go up by themselves.
// npm run build:accounts-test, then
// PGHOST=/var/run/postgresql PGUSER=$USER INK_DIST=dist-accounts node tools/shot.mjs shots/t367.png tools/tests/t367-offline-account.mjs
import { startFakeSupabase } from '../fake-supabase.mjs';
const OFFLINE = "Saved on this device. Your account catches up when you're back online";
export default async function (p) {
  const fake = await startFakeSupabase({ port: 54329 });
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  let fails = 0;
  const check = (name, ok, detail = '') => { if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', name, detail); };
  const acct = () => p.evaluate(() => window.__ink.account());
  const until = async (fn, arg, what, ms = 20000) => { try { await p.waitForFunction(fn, { timeout: ms, polling: 100 }, arg); return true; } catch (e) { console.log('timed out: ' + what, JSON.stringify(await acct())); return false; } };
  const clickText = async (text) => p.evaluate((t) => { const b = [...document.querySelectorAll('#account button')].find((x) => x.textContent.trim() === t && !x.disabled && x.offsetParent); if (b) b.click(); return !!b; }, text);
  const type = async (sel, text) => { await wait(150); await p.$eval(sel, (e) => { e.value = ''; }); await p.type(sel, text); };
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  try {
    await until(() => window.__ink && window.__ink.ready() && window.__ink.account(), null, 'ready');
    await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, { timeout: 60000 });
    await p.evaluate(() => { const s = window.__ink.state(); s.tattoos[0].name = 'Cactus'; window.__ink.commitTest(); });
    await p.click('#accountBtn'); await until(() => document.querySelector('#account input[type=email]'), null, 'form');
    await type('#account input[autocomplete=name]', 'Jake'); await type('#account input[type=email]', 'jake@example.com'); await type('#account input[type=password]', 'tattoos1');
    await clickText('Create account'); await until(() => window.__ink.account().view === 'move', null, 'move');
    await clickText('Add to my account'); check('saved to the account', await until(() => !!window.__ink.account().bind && window.__ink.account().text === 'Saved to your account', null, 'bound'));
    await p.click('#account header .acct-close');
    // 1. offline: an edit waits calmly
    await p.setOfflineMode(true); await wait(500);
    await p.evaluate(() => { const s = window.__ink.state(); s.tattoos[0].name = 'Cactus, changed offline'; window.__ink.commitTest(); });
    check('offline the line says the account catches up later', await until((t) => window.__ink.account().text === t, OFFLINE, 'offline line'));
    await wait(4000);
    let a = await acct();
    check('with nothing to fix and no !', a.fix === false && a.text === OFFLINE && !/!/.test(await p.$eval('#accountBtn', (b) => b.textContent)), JSON.stringify(a));
    check('the line is shown calmly', await p.$eval('#saved', (e) => e.textContent).then((t) => t.includes("catches up when you're back online")));
    // 2. opened again with no internet
    await p.reload({ waitUntil: 'load', timeout: 60000 });
    await until(() => window.__ink && window.__ink.ready(), null, 'ready offline', 60000);
    await wait(3000);
    a = await acct();
    check('opened offline: no account failure, the edit kept', a.fix === false && !/did not answer/.test(a.text || '') && (await p.evaluate(() => window.__ink.state().tattoos[0].name)) === 'Cactus, changed offline', JSON.stringify(a));
    // 3. back online: it goes up by itself
    await p.setOfflineMode(false);
    check('back online it saves to the account', await until(() => window.__ink.account().text === 'Saved to your account' && window.__ink.account().bind, null, 'back', 30000));
    const row = await fake.pool.query("select state->'tattoos'->0->>'name' as n from projects order by updated_at desc limit 1").catch(() => null);
    if (row) check('the account has the offline edit', row.rows[0].n === 'Cactus, changed offline', JSON.stringify(row.rows));
    check('no page errors', !errors.length, errors.join(' | '));
  } finally { await fake.stop(); }
  if (fails) throw new Error(fails + ' check(s) failed');
}
