// Put it in your account counts art waiting to be placed (QA batch 100): a project whose
// pieces wait in the unplaced list used to read "with 1 tattoo" or "with 0 tattoos" on the
// fix screen, as if the waiting art were not there. It now says how many wait to be placed.
// npm run build:accounts-test, then
// PGHOST=/var/run/postgresql PGUSER=$USER INK_DIST=dist-accounts node tools/shot.mjs shots/t284.png tools/tests/t284-account-fix-waiting.mjs
import { startFakeSupabase } from '../fake-supabase.mjs';
export default async function (p) {
  const fake = await startFakeSupabase({ port: 54329 });
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  let fails = 0;
  const check = (name, ok, detail = '') => { if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', name, detail); };
  const acct = () => p.evaluate(() => window.__ink.account());
  const until = async (fn, arg, what, ms = 20000) => { try { await p.waitForFunction(fn, { timeout: ms, polling: 100 }, arg); return true; } catch (e) { console.log('timed out: ' + what, JSON.stringify(await acct())); return false; } };
  const clickText = async (text) => p.evaluate((t) => { const b = [...document.querySelectorAll('#account button')].find((x) => x.textContent.trim() === t && !x.disabled && x.offsetParent); if (b) b.click(); return !!b; }, text);
  const panelText = () => p.evaluate(() => document.querySelector('#account').textContent);
  const type = async (sel, text) => { await wait(150); await p.$eval(sel, (e) => { e.value = ''; }); await p.type(sel, text); };
  let block = false;
  await p.setRequestInterception(true);
  p.on('request', (r) => { if (r.isInterceptResolutionHandled()) return; if (block && /\/rest\/v1\/projects|\/storage\/v1\/object\/artwork/.test(r.url()) && !['GET', 'OPTIONS'].includes(r.method())) r.abort('connectionfailed'); else r.continue(); });
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  try {
    await until(() => window.__ink && window.__ink.ready() && window.__ink.account(), null, 'ready');
    await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 }); await wait(500);
    await p.evaluate(() => { const s = window.__ink.state(); s.tattoos[0].name = 'Cactus'; s.tattoos[1].name = 'Rose'; window.__ink.commitTest(); });
    await p.click('#accountBtn'); await until(() => document.querySelector('#account input[type=email]'), null, 'form');
    await type('#account input[autocomplete=name]', 'Jake'); await type('#account input[type=email]', 'jake@example.com'); await type('#account input[type=password]', 'tattoos1');
    await clickText('Create account'); await until(() => window.__ink.account().view === 'move', null, 'move');
    await clickText('Add to my account'); await until(() => !!window.__ink.account().bind && window.__ink.account().text === 'Saved to your account', null, 'bound');
    await p.click('#account header .acct-close');
    // the send fails while Rose is moved to the pieces waiting to be placed
    block = true;
    const n = await p.evaluate(() => { const s = window.__ink.state(); const r = s.tattoos.splice(1, 1)[0]; s.unplacedTattoos = [{ ...r, id: 'waiting-1', name: 'Waiting rose' }]; window.__ink.commitTest(); return s.tattoos.filter((t) => !/\(sample\)$/.test(t.name)).length; });
    check('a send that fails says so', await until(() => window.__ink.account().fix === true, null, 'stuck'));
    block = false;
    await p.evaluate(() => document.querySelector('#top .brand').click());
    await until(() => window.__ink.account().view === 'fix' && document.querySelector('#acctFix') && !/Looking at/.test(document.querySelector('#acctFix').textContent), null, 'fix view');
    const t = await panelText();
    const want = `with ${n} tattoo${n === 1 ? '' : 's'} and 1 waiting to be placed, now?`;
    check('the fix screen counts the piece waiting to be placed', t.includes(want), JSON.stringify({ want, t: t.slice(0, 240) }));
    await p.screenshot({ path: 'shots/t284-fix.png' });
    await clickText('Put it in my account');
    check('and it still sends', await until(() => /saved to your account/.test(document.querySelector('#acctFix').textContent), null, 'sent'));
    check('no page errors', !errors.length, errors.join(' | '));
  } finally { await fake.stop(); }
  if (fails) throw new Error(fails + ' check(s) failed');
}
