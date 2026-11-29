// Words inside their buttons (QA batch 40). In the edit sheet, Blend and colour and References shared their
// row evenly, so "Blend and colour" ran 19 px past its share and touched the button's edge, and a long mode line
// under it ("Colour burn, hue +120°, inverted") would have widened it further. Now each button is sized by its
// own words, and the mode line is cut with … inside the button instead.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const fits = () => p.evaluate(() => {
    const out = [];
    for (const id of ['bLook', 'bRefs', 'bPinsFor']) {
      const b = document.getElementById(id); if (!b || b.hidden || !b.getClientRects().length) continue;
      const bb = b.getBoundingClientRect(), pr = parseFloat(getComputedStyle(b).paddingRight);
      for (const e of [b, ...b.querySelectorAll('span, small')]) {
        if (!e.getClientRects().length) continue;
        const s = getComputedStyle(e);
        if (e.tagName !== 'SMALL' && e.scrollWidth > e.clientWidth + 1 && e !== b) out.push(`${id} ${e.tagName} words ${e.scrollWidth} in ${e.clientWidth}`);
        // the words themselves: a range round the text nodes, not the box
        for (const n of e.childNodes) {
          if (n.nodeType !== 3 || !n.textContent.trim()) continue;
          const r = document.createRange(); r.selectNodeContents(n); const rb = r.getBoundingClientRect();
          if (s.textOverflow === 'ellipsis') continue;
          if (rb.right > bb.right - pr + 1) out.push(`${id} "${n.textContent.trim()}" ends ${Math.round(rb.right - (bb.right - pr))} px into the padding`);
        }
      }
      if (bb.height < 44) out.push(`${id} is ${bb.height} high`);
      if (bb.width < 44) out.push(`${id} is ${bb.width} wide`);
    }
    const row = document.getElementById('refRow').getBoundingClientRect();
    for (const id of ['bLook', 'bRefs']) { const b = document.getElementById(id).getBoundingClientRect(); if (b.right > row.right + 1 || b.left < row.left - 1) out.push(`${id} leaves its row`); }
    return out;
  });
  const sizes = [[1180, 820], [744, 1133], [1366, 1024], [390, 844]];
  let first = true;
  for (const [w, h] of sizes) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    if (!first) await p.reload(); first = false;
    await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
    await p.evaluate(() => window.__ink.select(window.__ink.state().tattoos[0].id)); await wait(700);
    await p.evaluate(() => { document.querySelectorAll('#editorAdvanced details.fold').forEach((f) => (f.open = true)); document.querySelector('#refRow').scrollIntoView({ block: 'center' }); }); await wait(500);
    assert.ok(await p.evaluate(() => !!document.querySelector('#bLook')?.getClientRects().length), `${w}x${h} the edit sheet shows Blend and colour`);
    const plain = await fits();
    assert.deepEqual(plain, [], `${w}x${h} plain: ${plain.join('; ')}`);
    // a long mode line under the label
    await p.evaluate(() => document.querySelector('#bLook').click()); await wait(700);
    await p.evaluate(() => { document.querySelector('#lkModes [data-blend=colorBurn]')?.click(); const s = document.querySelector('#lk-hue'); s.value = 120; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); }); await wait(400);
    const inv = await p.evaluate(() => { const c = document.querySelector('#lkInvert'); if (!c) return false; if (!c.checked) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); } for (const [id, v] of [['#lk-sat', -40], ['#lk-light', 25]]) { const x = document.querySelector(id); if (x) { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } } return c.checked; }); await wait(400);
    for (let i = 0; i < 2; i++) { await p.keyboard.press('Escape'); await wait(200); }
    await p.evaluate(() => { if (!document.querySelector('#bLook')?.getClientRects().length) window.__ink.select(window.__ink.state().tattoos[0].id); }); await wait(600);
    await p.evaluate(() => { document.querySelectorAll('#editorAdvanced details.fold').forEach((f) => (f.open = true)); document.querySelector('#refRow').scrollIntoView({ block: 'center' }); }); await wait(500);
    const mode = await p.$eval('#bLookMode', (n) => n.textContent);
    assert.match(mode, /^Colour burn, hue \+120°.*inverted$/, `${w}x${h} the mode line shows: ${mode}`);
    const withMode = await fits();
    assert.deepEqual(withMode, [], `${w}x${h} with "${mode}": ${withMode.join('; ')}`);
    // the mode line is cut inside the button, never past it
    const cut = await p.evaluate(() => { const s = document.querySelector('#bLookMode').getBoundingClientRect(), b = document.querySelector('#bLook'), bb = b.getBoundingClientRect(); return s.right <= bb.right - parseFloat(getComputedStyle(b).paddingRight) + 1; });
    assert.ok(cut, `${w}x${h} the mode line stays inside the button`);
    const widths = await p.evaluate(() => ['bLook', 'bRefs'].map((id) => Math.round(document.getElementById(id).getBoundingClientRect().width)));
    console.log(`${w}x${h} ok, widths ${widths.join(' and ')}, invert ${inv}, mode "${mode}"`);
  }
  console.log('PASS t219 Blend and colour and References keep their words inside their buttons, with and without a mode line, at four sizes');
}
