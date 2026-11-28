// Text that reads (QA batch 39). In the dark look, white words on the purple of a picked button
// (Share, Done, a picked Light or Pose, On my skin or Planned) came out at 3.55 to 1 against it; the skin
// tone + was dark on a wheel that is half dark brown; the picked Layers view's count was grey on grey;
// and in the light look the red Remove was 4 to 1. Each now reads at 4.5 to 1 or better, in both looks.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const click = (s) => p.evaluate((s) => document.querySelector(s)?.click(), s);
  const esc = async () => { for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await wait(200); } };
  // contrast of an element's words against what is behind them, through every see-through layer above the page
  const ratio = (sel, overBg) => p.evaluate((sel, overBg) => {
    const e = document.querySelector(sel); if (!e || !e.getClientRects().length) return null;
    const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
    let bg = parse(getComputedStyle(document.body).backgroundColor) || { r: 18, g: 19, b: 24, a: 1 }; bg.a = 1;
    if (overBg) bg = over(parse(overBg), bg); else {
      const layers = []; for (let q = e; q; q = q.parentElement) { const c = parse(getComputedStyle(q).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 0.999) break; } }
      for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    }
    const fg = over(parse(getComputedStyle(e).color), bg), a = lum(fg), b = lum(bg);
    return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100;
  }, sel, overBg || null);
  const need = async (theme, name, sel, overBg) => { const r = await ratio(sel, overBg); assert.ok(r !== null, `${theme} ${name}: on screen`); assert.ok(r >= 4.5, `${theme} ${name}: ${r} to 1, wants 4.5`); return r; };
  for (const theme of ['dark', 'light']) {
    await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]); await wait(600); await esc();
    const out = [];
    out.push(await need(theme, 'Share', '#shareBtn'));
    await click('#lookBtn'); await wait(300); await click('#lightBtn'); await wait(900);
    out.push(await need(theme, 'the picked Light', '#lightPop .posegrid .btn[aria-pressed=true]'));
    await esc(); await click('#lookBtn'); await wait(300); await click('#poseBtn'); await wait(900);
    out.push(await need(theme, 'the picked Pose', '#posePop .btn[aria-pressed=true]'));
    await esc();
    // the skin tone + sits on a light disc in the middle of the colour wheel, whatever the wheel's colours
    await click('#bodyBtn'); await wait(900);
    const disc = await p.$eval('#skinOwnBtn', (e) => getComputedStyle(e).backgroundImage);
    assert.match(disc, /^radial-gradient\(.*rgba\(255, 255, 255, 0\.94\)/, `${theme} the + has its disc: ${disc.slice(0, 80)}`);
    out.push(await need(theme, 'the skin tone +', '#skinOwnBtn', 'rgba(255,255,255,0.94)'));
    await esc();
    // a picked tattoo: Done, the filled side of On my skin or Planned, and Remove
    await p.evaluate(() => document.querySelector('#ldList .ld-tat')?.click()); await wait(700);
    out.push(await need(theme, 'Done', '#bDone'));
    out.push(await need(theme, 'the filled side of On my skin or Planned', '#statusSeg .btn[aria-pressed=true]'));
    await p.evaluate(() => { const d = document.querySelector('#editorAdvanced'); if (d && d.tagName === 'DETAILS') d.open = true; document.querySelectorAll('#editorAdvanced details.fold').forEach((f) => (f.open = true)); }); await wait(500);
    out.push(await need(theme, 'Remove', '#bDel'));
    // the picked Layers view and its count
    await click('#bDone'); await wait(500);
    out.push(await need(theme, 'the picked view count in Layers', '#ldView button[aria-pressed=true] .ld-n'));
    console.log(theme, out.join(' '));
  }
  console.log('PASS t216 picked buttons, the skin tone +, Remove and the Layers count read at 4.5 to 1 in both looks');
}
