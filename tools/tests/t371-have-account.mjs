// "I already have an account" on the first screen opens sign in, not the form for a new account
// (found on inkitthrough.com, 2026-12-24), and signing in from there works. The account button still
// starts on New here for someone new. iPad both ways and a phone.
// Run like t81: npm run build:accounts-test, INK_DIST=dist-accounts, PGHOST and PGUSER set.
import assert from 'node:assert/strict';
import { startFakeSupabase } from '../fake-supabase.mjs';
export default async function (p) {
  const fake = await startFakeSupabase({ port: 54329 }), U = p.url().split('?')[0];
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const form = (q) => q.evaluate(() => ({ title: document.querySelector('#acctTitle').textContent, on: document.querySelector('#account .acct-seg [aria-pressed=true]').textContent, name: !!document.querySelector('#account input[autocomplete=name]'), pass: document.querySelector('#account input[type=password]').autocomplete, go: document.querySelector('#account button[type=submit]').textContent }));
  const press = async (q, s) => { const r = await q.$eval(s, (n) => { const b = n.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; return { x, y, h: b.height, top: n.contains(document.elementFromPoint(x, y)) }; }); assert.ok(r.top && r.h >= 43.5, s + ' can be pressed ' + JSON.stringify(r)); await q.mouse.click(r.x, r.y); };
  const newcomer = async (w, h) => {
    const ctx = await p.browser().createBrowserContext(), q = await ctx.newPage();
    q.on('pageerror', (e) => console.log('PAGEERROR(new)', e.message));
    await q.evaluateOnNewDocument(() => { try { localStorage.setItem('ia-real', '1'); } catch { /* about:blank */ } });
    await q.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await q.goto(U, { waitUntil: 'load' });
    await q.waitForFunction(() => window.__ink && window.__ink.ready() && document.querySelector('#gSignIn'), { timeout: 40000 }); await wait(500);
    return { q, ctx };
  };
  try {
    // someone who made an account elsewhere
    const made = await p.evaluate(async () => { const r = await fetch('http://127.0.0.1:54329/auth/v1/signup', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: 'test-anon-key-for-the-fake-supabase' }, body: JSON.stringify({ email: 'sam@example.com', password: 'tattoos1', data: { name: 'Sam' } }) }); return r.status; });
    assert.equal(made, 200, 'the account is made');
    for (const [w, h] of [[1180, 820], [820, 1180], [390, 844]]) {
      const { q, ctx } = await newcomer(w, h);
      await press(q, '#gSignIn'); await q.waitForFunction(() => document.querySelector('#account .acct-seg'), { timeout: 20000 }); await wait(300);
      assert.deepEqual(await form(q), { title: 'Sign in', on: 'I have an account', name: false, pass: 'current-password', go: 'Sign in' }, `${w}x${h}: it opens on sign in`);
      assert.equal(await q.$eval('#guide', (e) => e.getClientRects().length), 0, 'the guide steps aside');
      if (w === 820) {
        await q.type('#account input[type=email]', 'sam@example.com'); await q.type('#account input[type=password]', 'tattoos1'); await q.click('#account button[type=submit]');
        await q.waitForFunction(() => window.__ink.account().signedIn, { timeout: 20000 });
      }
      await ctx.close();
    }
    // someone new who taps the account button still gets New here first
    const { q, ctx } = await newcomer(1180, 820);
    await press(q, '#gSkip'); await wait(400); await q.evaluate(() => document.querySelector('#accountBtn').click());
    await q.waitForFunction(() => document.querySelector('#account .acct-seg'), { timeout: 20000 });
    assert.equal((await form(q)).title, 'Make your account'); assert.match(await q.$eval('#acctAge', (e) => e.textContent), /18 or older/); await ctx.close();
    console.log('PASS t371 I already have an account opens sign in');
  } finally { await fake.stop(); }
}
