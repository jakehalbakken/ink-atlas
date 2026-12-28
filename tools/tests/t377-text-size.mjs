// Text that follows the device's text size (2026-12-28, for people who set it bigger): the browser's own size
// is turned up here, the panels' text grows with it, the bars over the body keep theirs, and nothing that
// fitted before is cut off or runs off its panel. At the usual size nothing changes. The policy takes a pinch.
import assert from 'node:assert/strict';
export default async function (p) {
  const U = p.url().split('?')[0], wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const SIZES = (process.env.SIZE || '1180x820,820x1180,390x844').split(',').map((s) => s.split('x').map(Number));
  // words cut off inside their own box, or a control past the side of its panel
  const cut = (q, where) => q.evaluate((where) => {
    const out = []; const seen = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]');
    const panel = [...document.querySelectorAll('.pop,.modal,#sheet,#layersDock,#guide')].filter(seen);
    for (const box of panel) { const b = box.getBoundingClientRect(); if (b.right > innerWidth + 1 || b.left < -1) out.push('off screen ' + (box.id || box.className)); for (const e of box.querySelectorAll('button,label,summary,p,h2,h3,b,span,input')) {
      if (!seen(e) || e.closest('svg')) continue; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (!r.width || e.closest('.ld-scroll-x,[data-x]')) continue;
      if (e.matches('button,summary') && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3) && s.textOverflow !== 'ellipsis' && s.display !== 'inline') out.push(`words out of ${e.id || e.className || e.tagName}: ${e.textContent.trim().slice(0, 30)}`);
      if (e.matches('button,input') && (r.right > b.right + 1 || r.left < b.left - 1)) out.push(`past the side ${e.id || e.className}: ${(e.textContent || '').trim().slice(0, 30)}`); } }
    return [...new Set(out)].map((x) => where + ' | ' + x);
  }, where);
  const tour = async (q) => {
    const bad = []; const open = async (name, fn) => { await q.evaluate(fn); await wait(350); bad.push(...await cut(q, name)); };
    await open('start', () => {});
    for (const id of ['bodyBtn', 'planBtn', 'shareBtn', 'moreBtn']) { const there = await q.evaluate((id) => { const b = document.getElementById(id) || [...document.querySelectorAll('#top button')].find((x) => (x.getAttribute('aria-label') || x.textContent).trim().toLowerCase() === id.replace('Btn', '')); if (!b) return false; b.click(); return true; }, id); if (!there) continue; await wait(350); bad.push(...await cut(q, id)); await q.keyboard.press('Escape'); await wait(250); }
    await open('a tattoo picked', () => { const t = document.querySelector('#ldList .ld-tat') ; if (t) t.click(); else window.__ink.select && window.__ink.select(window.__ink.state().tattoos[0].id); });
    await open('every fold', () => { document.querySelectorAll('#sheet details').forEach((d) => { d.open = true; }); });
    return bad;
  };
  for (const [w, h] of SIZES) {
    const res = {};
    await Promise.all([16, 21].map(async (size) => {
      const ctx = await p.browser().createBrowserContext(), q = await ctx.newPage(); await q.setViewport({ width: w, height: h });
      const cdp = await q.createCDPSession(); await cdp.send('Page.setFontSizes', { fontSizes: { standard: size, fixed: 13 } });
      await q.goto(U, { waitUntil: 'load' }); await q.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 60000 }); await wait(600);
      const m = await q.evaluate(() => { const f = (s) => { const e = document.querySelector(s); return e ? parseFloat(getComputedStyle(e).fontSize) : 0; }; return { ts: getComputedStyle(document.documentElement).getPropertyValue('--ts').trim(), body: parseFloat(getComputedStyle(document.body).fontSize), top: f('#top .toolbar .btn'), views: f('#views button:nth-of-type(3)'), dock: f('#layersDock h2') }; });
      res[size] = { m, bad: await tour(q) }; if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/text-${w}-${size}.png` });
      if (w === 1180 && size === 16) {
        await q.keyboard.press('Escape'); await q.evaluate(() => { document.querySelector('#openData').click(); }); await wait(300);
        await q.evaluate(() => document.querySelector('#dataPolicy').click()); await q.waitForSelector('#dataSheet .d-doc.page h2'); const fs = () => q.$eval('#dataSheet .d-doc.page', (e) => parseFloat(getComputedStyle(e).fontSize)); const f0 = await fs(), b = await (await q.$('#dataSheet .modal')).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
        const pts = (d) => [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }]; await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(60) }); for (const d of [70, 90, 120]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(d) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(100);
        const f1 = await fs(); assert.ok(f1 > f0 * 1.7, `two fingers make the policy's text bigger: ${f0} to ${f1}`);
        const wide = await q.$eval('#dataSheet .modal', (m) => { const b = m.getBoundingClientRect(); return [...m.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > b.right + 1).map((e) => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right - b.right) + ' ' + e.textContent.slice(0, 40)); }); assert.deepEqual(wide, [], 'and it still wraps inside its panel');
      }
      await ctx.close();
    }));
    const a = res[16], b = res[21]; console.log(`${w}x${h}`, JSON.stringify(a.m), JSON.stringify(b.m));
    assert.ok(a.m.ts === '' || a.m.ts === '1', 'the usual size changes nothing'); assert.equal(a.m.body, 15); assert.ok(b.m.body > 19 && b.m.body < 20.5, 'text grows with the device: ' + b.m.body); assert.equal(a.m.top, b.m.top, 'the top bar keeps its size'); assert.equal(a.m.views, b.m.views);
    const fresh = b.bad.filter((x) => !a.bad.includes(x)); console.log(' cut at the usual size', a.bad.length, 'new with big text', fresh.length, '\n  ' + fresh.join('\n  ')); assert.equal(fresh.length, 0, 'nothing new is cut off with big text');
  }
  console.log('PASS t377 text follows the device\'s text size');
}
