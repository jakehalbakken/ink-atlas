// Words that read in the deeper tools (QA batch 40). Batch 39 put a deeper purple behind white words on the main
// panels' buttons; the tools that keep their own styles still used the lighter one. Blend and colour's Done took the
// ordinary text colour on purple (4.1 to 1 in dark, 3.5 in light), its picked mode letter was 3.55 and the other
// letters 4.0; Clean up's Done was 3.55; Layers' swipe Duplicate was white on the lighter purple; and in the light
// look a Layers view count read 4.49 and a line's Planned 4.21. Each now reads at 4.5 to 1 or better, in both looks.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const esc = async () => { for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await wait(200); } };
  // contrast of an element's words against what is behind them; with own=true only its own (opaque) fill counts,
  // for a button that shows only while a line is swiped
  const ratio = (sel, own) => p.evaluate((sel, own) => {
    const e = document.querySelector(sel); if (!e) return null; if (!own && !e.getClientRects().length) return null;
    const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
    let bg = parse(getComputedStyle(document.body).backgroundColor) || { r: 18, g: 19, b: 24, a: 1 }; bg.a = 1;
    if (own) { const c = parse(getComputedStyle(e).backgroundColor); if (!c || c.a < 0.999) return -1; bg = c; } else {
      const layers = []; for (let q = e; q; q = q.parentElement) { const c = parse(getComputedStyle(q).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 0.999) break; } }
      for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    }
    const fg = over(parse(getComputedStyle(e).color), bg), a = lum(fg), b = lum(bg);
    return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100;
  }, sel, !!own);
  const need = async (theme, name, sel, own) => { const r = await ratio(sel, own); assert.ok(r !== null, `${theme} ${name}: on screen`); assert.ok(r >= 4.5, `${theme} ${name}: ${r} to 1, wants 4.5`); return `${name} ${r}`; };
  for (const theme of ['dark', 'light']) {
    await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]); await wait(600); await esc();
    const out = [];
    // Layers: the view counts and a line's On my skin or Planned, and the swipe Duplicate
    for (const s of ['#ldView button[aria-pressed=false] .ld-n', '#ldView button[aria-pressed=true] .ld-n']) out.push(await need(theme, 'Layers count', s));
    out.push(await need(theme, "a line's Planned or On my skin", '#ldList .ld-st'));
    // the swipe buttons are made only while a line is swiped, so read the styles on a stand-in made the same way
    await p.evaluate(() => { if (document.querySelector('#t218swipe')) return; const w = document.createElement('div'); w.className = 'ld-swipe'; w.id = 't218swipe'; w.style.cssText = 'position:fixed;left:-500px;top:0'; w.innerHTML = '<button class="sw-dup" type="button">Duplicate</button><button class="sw-del" type="button">Delete</button>'; document.querySelector('#layersDock').append(w); });
    out.push(await need(theme, 'swipe Duplicate', '#t218swipe .sw-dup', true));
    out.push(await need(theme, 'swipe Delete', '#t218swipe .sw-del', true));
    // Blend and colour: Done, a picked mode letter and the others
    const id = await p.evaluate(() => window.__ink.state().tattoos[0].id);
    await p.evaluate((id) => window.__ink.select(id), id); await wait(600);
    await p.evaluate(() => document.querySelector('#bLook').click()); await wait(1200);
    out.push(await need(theme, 'Blend and colour Done', '#lkDone'));
    out.push(await need(theme, 'the picked mode letter', '#inkLook .lk-mode[aria-pressed=true] i'));
    out.push(await need(theme, 'a mode letter', '#inkLook .lk-mode[aria-pressed=false] i'));
    await esc();
    // Clean up: Done and the other filled buttons
    await p.evaluate((id) => window.__ink.select(id), id); await wait(600);
    await p.evaluate(() => document.querySelector('#bCleanup').click());
    await p.waitForFunction(() => { const h = document.querySelector('#ink-cleanup'); return h && h.getClientRects().length && [...h.querySelectorAll('button.ic-primary')].some((b) => b.getClientRects().length); }, { timeout: 20000 }); await wait(800);
    const prim = await p.evaluate(() => [...document.querySelectorAll('#ink-cleanup button.ic-primary')].filter((b) => b.getClientRects().length).map((b, i) => { b.dataset.t218 = i; return b.textContent.trim(); }));
    for (let i = 0; i < prim.length; i++) out.push(await need(theme, `Clean up ${prim[i]}`, `#ink-cleanup button.ic-primary[data-t218="${i}"]`));
    await p.evaluate(() => document.querySelector('#ink-cleanup [data-action=cancel], #ink-cleanup button[aria-label=Cancel]')?.click()); await wait(800); await esc();
    console.log(theme, out.join(', '));
  }
  console.log('PASS t218 Blend and colour, Clean up and Layers words read at 4.5 to 1 in both looks');
}
