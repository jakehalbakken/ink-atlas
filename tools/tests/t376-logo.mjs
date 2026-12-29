// Logo 53 (2026-12-27, Jake: "53 is the one") wherever people see the app: the top bar, while it opens, the first
// open, sign in, the privacy and terms pages, the tab and home screen icons and the picture a chat shows for
// the address. With the name at 170 px wide or more, the symbol alone under that. The old target is gone, and what a link shows says nothing about whose it is.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
export default async function (p) {
  const U = p.url().split('?')[0], wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const ready = async (q) => { await q.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 40000 }); await wait(900); };
  const html = await (await fetch(U)).text(), meta = (k) => (new RegExp(`<meta (?:property|name)="${k}" content="([^"]*)"`).exec(html) || [])[1];
  assert.equal(meta('og:title'), 'Ink It Through'); assert.ok(meta('og:description').length > 10); assert.match(meta('og:image'), /^https:\/\/inkitthrough\.com\/link-preview-blot-1200x630\.png$/); assert.equal(meta('og:url'), undefined);
  assert.equal(await (await fetch(U + '?share=abcdefghijklmnopqrstuv')).text(), html, 'a sent link shows the same words and picture as the plain address');
  const size = async (f) => { const b = Buffer.from(await (await fetch(new URL(f, U))).arrayBuffer()); assert.equal(b.toString('latin1', 1, 4), 'PNG', f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
  assert.deepEqual(await size('link-preview-blot-1200x630.png'), [1200, 630]);
  const mf = await (await fetch(new URL('manifest.webmanifest', U))).json(); assert.equal(mf.icons.length, 3);
  for (const i of mf.icons) { assert.match(i.src, /^icon-blot-/, 'a new name, so a kept old icon is replaced'); assert.equal((await size(i.src)).join('x'), i.sizes); }
  assert.deepEqual(await size(/apple-touch-icon" href="([^"]+)"/.exec(html)[1]), [180, 180]); assert.deepEqual(await size(/sizes="32x32" href="([^"]+)"/.exec(html)[1]), [32, 32]);
  for (const f of ['favicon.svg', 'icon-blot.svg', 'logo-on-dark.svg', 'logo-on-light.svg']) { const s = await (await fetch(new URL(f, U))).text(); assert.ok(s.includes('#ff3b30') && !s.includes('#8474ff'), f + ' is the new logo'); }
  const shows = (q, sel) => q.evaluate((sel) => [...document.querySelectorAll(sel)].map((s) => { const b = s.getBoundingClientRect(), g = s.querySelector('use').getBBox(); return b.width > 0 ? { w: b.width, h: b.height, in: b.left >= 0 && b.right <= innerWidth && b.top >= 0, drawn: g.width > b.width * 0.8 && g.width / g.height > 1 && Math.abs(b.width / b.height - s.querySelector('use').getBBox().width / g.height) < 0.2, name: s.querySelector('use').getAttribute('href') === '#inkLogo', ink: getComputedStyle(s).color } : null; }).filter(Boolean), sel);
  await ready(p); assert.equal(await p.$('#bootLogo'), null, 'the opening logo goes once the body shows');
  for (const [name, w, h] of [['on its side', 1180, 820], ['upright', 820, 1180], ['iPad mini', 744, 1133], ['big iPad', 1366, 1024], ['phone', 390, 844]]) {
    for (const look of ['dark', 'light']) {
      const ctx = await p.browser().createBrowserContext(), q = await ctx.newPage();
      await q.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: look }]); await q.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
      await q.evaluateOnNewDocument(() => { try { localStorage.setItem('ia-real', '1'); } catch { /* about:blank */ } });
      await q.goto(U, { waitUntil: 'load' }); await q.waitForSelector('#guide:not([hidden]) .ink-logo', { timeout: 40000 }); await wait(500);
      const at = `${name} ${look}`, g = await shows(q, '#guide .ink-logo'); assert.ok(g.length === 1 && g[0].in && g[0].drawn && g[0].name && g[0].w >= 170, at + ': on the first open ' + JSON.stringify(g));
      const fit = await q.$eval('#guide', (e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight && e.scrollHeight <= e.clientHeight + 1; }); assert.ok(fit, at + ': the first card fits');
      if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/first-${w}-${look}.png` });
      await q.click('#gSkip'); await wait(400);
      const top = await shows(q, '#top .ink-logo'), rgb = (top[0] || g[0]).ink.match(/\d+/g).map(Number); assert.ok(look === 'dark' ? rgb[0] > 200 : rgb[0] < 70, at + ': ink reads on the ground ' + rgb);
      if (w > 620) { assert.ok(top.length === 1 && top[0].in && top[0].drawn && !top[0].name, at + ': in the top bar'); const over = await q.evaluate(() => { const a = document.querySelector('#top .brand').getBoundingClientRect(); return ['#views', '#top .toolbar'].some((s) => { const b = document.querySelector(s).getBoundingClientRect(); return b.width && a.right > b.left && b.right > a.left && a.bottom > b.top && b.bottom > a.top; }); }); assert.equal(over, false, at + ': nothing over it'); }
      if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/app-${w}-${look}.png` });
      const btn = await q.$('#accountBtn'); if (btn && await btn.isVisible()) { await btn.click(); await q.waitForSelector('#account .acct-seg'); await wait(300); const a = await shows(q, '#account .ink-logo'); assert.ok(a.length === 1 && a[0].in && a[0].name && a[0].w >= 170, at + ': on sign in'); if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/signin-${w}-${look}.png` }); }
      if (w === 820 || w === 390) for (const f of ['privacy.html', 'terms.html', 'licences.html']) { await q.goto(new URL(f, U).href, { waitUntil: 'load' }); const i = await q.$eval('picture img', (n) => ({ on: n.complete && n.naturalWidth > 0, src: n.currentSrc, w: n.getBoundingClientRect().width })); assert.ok(i.on && i.w >= 170 && i.src.endsWith(`logo-on-${look}.svg`), at + ' ' + f + JSON.stringify(i)); if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/${f}-${w}-${look}.png` }); }
      await ctx.close();
    }
  }
  assert.ok(!readFileSync('src/index.html', 'utf8').includes('dasharray="40 26"'));
  console.log('PASS t376 the new logo everywhere, dark and light');
}
