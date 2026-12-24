// The paid plan's sheet at every screen size (needs dist-paywall, INK_THEME=light for the light look):
// nothing cut off or running out of the sheet, every button 44 pt, Close and the price button in
// reach, words at 4.5 to 1 or better. No account and no payment is used.
// INK_DIST=dist-paywall node tools/shot.mjs shots/t381.png tools/tests/t381-paywall-look.mjs
export default async function (p) {
  let fails = 0; const look = process.env.INK_THEME === 'light' ? 'light' : 'dark', wait = (n) => new Promise((r) => setTimeout(r, n));
  const check = (n, ok, d = '') => { if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', n, ok ? '' : d); };
  await p.waitForFunction(() => window.__ink && window.__ink.paywall);
  for (const [w, h] of [[1180, 820], [820, 1180], [1366, 1024], [744, 1133], [1133, 744], [390, 844], [375, 667]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await wait(250);
    await p.evaluate(() => document.getElementById('cUsdz').click()); await p.waitForFunction(() => window.__ink.paywall().open); await wait(450);
    const r = await p.evaluate(() => {
      const m = document.querySelector('#plan .modal'), box = m.getBoundingClientRect(), bad = [];
      for (const b of m.querySelectorAll('button')) { const q = b.getBoundingClientRect(); if (q.height < 43.9 || q.width < 43.9) bad.push(`${b.id} ${q.width.toFixed()}x${q.height.toFixed()}`); if (b.scrollWidth > b.clientWidth + 1) bad.push(b.id + ' cut off'); }
      for (const e of m.querySelectorAll('p,b,span,strong,small,h2')) { if (!e.textContent || !e.offsetParent) continue; const q = e.getBoundingClientRect(); if (q.left < box.left - 0.5 || q.right > box.right + 0.5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') bad.push('runs out: ' + e.textContent.slice(0, 30)); }
      const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const rgba = (s) => { const n = (s.match(/[\d.]+/g) || []).map(Number); return n.length === 3 ? [...n, 1] : n; };
      const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3]));
      for (const e of m.querySelectorAll('h2,p,b,span,strong,small,#planBuy')) { if (!e.textContent || !e.offsetParent) continue; const st = []; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 0) { st.push(c); if (c[3] === 1) break; } } let bg = [0, 0, 0]; for (const c of st.reverse()) bg = over(c, bg); const fg = over(rgba(getComputedStyle(e).color), bg), a = lum(fg), b = lum(bg), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (k < 4.5) bad.push(`faint ${k.toFixed(2)}: ${e.textContent.slice(0, 24)}`); }
      const seen = (id) => { const q = document.getElementById(id).getBoundingClientRect(); return q.top >= -0.5 && q.bottom <= innerHeight + 0.5; };
      return { bad, close: seen('planClose'), buy: seen('planBuy'), scroll: m.scrollHeight - m.clientHeight };
    });
    check(`${w}x${h} ${look}`, !r.bad.length && r.close && r.buy && r.scroll < 2, JSON.stringify(r)); console.log('  price button in view without scrolling:', r.buy, 'scrolls', r.scroll);
    await p.screenshot({ path: `shots/t381-${look}-${w}x${h}.png` });
    await p.keyboard.press('Escape'); await p.waitForFunction(() => !window.__ink.paywall().open);
  }
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 }); await p.evaluate(() => document.getElementById('shareBtn').click()); await wait(400); await p.screenshot({ path: `shots/t381-${look}-share.png` });
  if (fails) throw new Error(fails + ' check(s) failed');
}
