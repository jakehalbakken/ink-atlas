// The design pass before testers (2026-12-29). A link opened on a new device lands on the body with the
// tattoo in view and no sign up form over it; over real work it still asks first; a dead link says so and
// nothing else. The before and after line starts on the tattoo, and the short panel has Size and Turn.
// Run like t81: npm run build:accounts-test, INK_DIST=dist-accounts, PGHOST and PGUSER set.
import assert from 'node:assert/strict';
import { startFakeSupabase } from '../fake-supabase.mjs';
export default async function (p) {
  const fake = await startFakeSupabase({ port: 54329 }), U = p.url().split('?')[0];
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const vis = (q, s) => q.evaluate((x) => { const n = document.querySelector(x); return !!n && n.getClientRects().length > 0 && getComputedStyle(n).visibility !== 'hidden'; }, s);
  const click = async (q, s) => { await q.evaluate((x) => { const n = document.querySelector(x); if (!n) throw new Error('no ' + x); n.click(); }, s); await wait(350); };
  const names = (q) => q.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
  const newcomer = async (w, h, url = U) => {
    const ctx = await p.browser().createBrowserContext(), q = await ctx.newPage(); q.on('pageerror', (e) => console.log('PAGEERROR(new)', e.message));
    await q.evaluateOnNewDocument(() => { try { localStorage.setItem('ia-real', '1'); } catch { /* about:blank */ } });
    await q.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await q.goto(url, { waitUntil: 'load' });
    await q.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 60000 }); await wait(600);
    return { q, ctx };
  };
  const guide = async (q, art) => { await click(q, '#gNext'); await click(q, `#guide [data-art=${art}]`); await wait(500); await click(q, '#gNext'); await click(q, '#gNext'); await wait(500); };
  try {
    // someone signed in sends a link
    const { q: a, ctx: ac } = await newcomer(1180, 820); await guide(a, 'sun');
    // the short panel: Size and Turn are up front, and the drag changes the tattoo
    await a.waitForFunction(() => document.querySelector('#quickSize #rSize')?.getClientRects().length, { timeout: 8000 }); assert.ok(await vis(a, '#quickSize #rTurn, #quickSize #rRot'), 'Turn too');
    // before and after: the line stands on the tattoo, says how to put it away, and Done does
    await click(a, '#baBtn'); await wait(500);
    const ba = await a.evaluate(() => { const t = window.__ink.state().tattoos[0], s = window.__ink.projectPoint(t.pos), l = document.querySelector('#baLine, #baHandle, #baSlider, .ba-line'), b = l && l.getBoundingClientRect(); return { x: s.x, l: b && b.left + b.width / 2 }; });
    assert.ok(ba.l != null && Math.abs(ba.x - ba.l) < 40, 'the line is on the tattoo: ' + JSON.stringify(ba));
    assert.ok(await vis(a, '#baDone')); await click(a, '#baDone'); assert.equal(await a.$eval('#baBtn', (e) => e.getAttribute('aria-pressed')), 'false');
    // Send to someone while signed out: a new account first, then the link by itself
    await click(a, '#cLink'); await a.waitForFunction(() => document.querySelector('#account .acct-seg'), { timeout: 20000 });
    assert.equal(await a.$eval('#account .acct-seg [aria-pressed=true]', (e) => e.textContent), 'New here', 'someone new is not asked for a password they do not have');
    await a.type('#account input[autocomplete=name]', 'Sam'); await a.type('#account input[type=email]', 'sam@example.com'); await a.type('#account input[type=password]', 'tattoos1'); await a.click('#account button[type=submit]');
    await a.waitForFunction(() => document.querySelector('#account .acct-link') || [...document.querySelectorAll('#account button')].some((b) => b.textContent === 'Add to my account'), { timeout: 20000 });
    if (!(await vis(a, '#account .acct-link'))) { await a.evaluate(() => [...document.querySelectorAll('#account button')].find((b) => b.textContent === 'Add to my account').click()); await wait(1200); if (!(await vis(a, '#account .acct-link'))) await click(a, '#cLink'); await a.waitForSelector('#account .acct-link', { timeout: 20000 }); }
    const id = (await a.$eval('#account .acct-link', (e) => e.value)).split('share=')[1]; await ac.close();
    // the artist opens it: iPad both ways and a phone
    for (const [w, h] of [[1180, 820], [820, 1180], [390, 844]]) {
      const { q, ctx } = await newcomer(w, h, U + '?share=' + id); await q.waitForSelector('#sentBar', { timeout: 20000 }); await wait(1800); const at = `${w}x${h}: `;
      assert.equal(await vis(q, '#account'), false, at + 'no form over the tattoo'); assert.equal(await vis(q, '#coach'), false, at + 'no tips card'); assert.equal(await vis(q, '#guide'), false);
      assert.deepEqual(await names(q), ['Sunburst (sample)'], at + 'the tattoo they were sent, and no samples');
      const s = await q.evaluate(() => { const t = window.__ink.projectPoint(window.__ink.state().tattoos[0].pos), b = document.querySelector('#sentBar').getBoundingClientRect(); return { x: t.x, y: t.y, w: innerWidth, h: innerHeight, bar: [b.left, b.top, b.right, b.bottom], small: [...document.querySelectorAll('#sentBar .btn')].filter((n) => n.getBoundingClientRect().height < 43.5).length, text: document.querySelector('#sentBar').textContent }; });
      assert.ok(s.x > 0 && s.x < s.w && s.y > 60 && s.y < s.bar[1], at + 'in view above the bar ' + JSON.stringify(s)); assert.ok(s.bar[0] >= 0 && s.bar[2] <= s.w && s.bar[3] <= s.h, at + 'the bar fits'); assert.equal(s.small, 0); assert.match(s.text, /From Sam/);
      if (w === 820) { await click(q, '#sentKeep'); await q.waitForFunction(() => document.querySelector('#account .acct-seg'), { timeout: 20000 }); assert.match(await q.$eval('#account', (e) => e.textContent), /keeps "My tattoos"/); await click(q, '#account .acct-close'); }
      if (w === 390) { await click(q, '#sentClose'); assert.equal(await vis(q, '#sentBar'), false); }
      await ctx.close();
    }
    // someone with work of their own on the device is asked, and Not now leaves it alone
    const { q: own, ctx: oc } = await newcomer(1180, 820); await guide(own, 'wave'); await own.evaluate(() => { window.__ink.state().tattoos[0].name = 'My wave'; window.__ink.select(null); }); await click(own, '#bodyBtn'); await own.evaluate(() => document.querySelector('[data-skin], #skins button')?.click()); await wait(1200);
    await own.goto(U + '?share=' + id, { waitUntil: 'load' }); await own.waitForFunction(() => window.__ink && window.__ink.ready() && /Open it/.test(document.querySelector('#account')?.textContent || ''), { timeout: 40000 });
    assert.deepEqual(await names(own), ['My wave'], 'their own work is still on the body'); await own.evaluate(() => [...document.querySelectorAll('#account button')].find((b) => b.textContent === 'Not now').click()); await wait(300); assert.deepEqual(await names(own), ['My wave']); await oc.close();
    // a link that is gone says that, with no form, and leads on to the usual start
    const { q: d, ctx: dc } = await newcomer(390, 844, U + '?share=' + 'a'.repeat(22)); await d.waitForSelector('#acctDeadGo', { timeout: 20000 });
    assert.equal(await d.$('#account input'), null, 'no form'); await click(d, '#acctDeadGo'); await wait(500); assert.ok(await vis(d, '#guide'), 'someone new starts at the start'); assert.deepEqual(await names(d), [], 'on a plain body'); await dc.close();
    console.log('PASS t391 a sent link opens on the tattoo');
  } finally { await fake.stop(); }
}
