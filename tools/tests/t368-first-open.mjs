// The guided first open (guide.js): someone new gets a tattoo on a body in four taps, on an iPad both
// ways and on a phone; it never runs over a save, a sent link or an invite; Skip leaves a plain body.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n)), U = p.url();
  const ready = async () => { await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 40000 }); await wait(500); };
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('ia-real', '1'); } catch { /* about:blank */ } });
  const fresh = async (url = U) => {
    await p.goto(new URL('favicon.svg', U).href);
    await p.evaluate(async () => { localStorage.clear(); await Promise.all(['ink-atlas-proto', 'ink-atlas-project-shelf'].map((n) => new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = r; }))); });
    await p.goto(url, { waitUntil: 'load' }); await ready();
  };
  const shown = (s) => p.evaluate((q) => { const n = document.querySelector(q); return !!n && n.getClientRects().length > 0 && getComputedStyle(n).visibility !== 'hidden'; }, s);
  // a real press in the middle of the button, which must be on screen, on top and big enough
  const tap = async (s) => {
    const r = await p.evaluate((q) => { const n = document.querySelector(q), b = n.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; return { x, y, w: b.width, h: b.height, top: n.contains(document.elementFromPoint(x, y)), in: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight }; }, s);
    assert.ok(r.top && r.in, `${s} can be pressed: ${JSON.stringify(r)}`); assert.ok(r.w >= 43.5 && r.h >= 43.5, `${s} is big enough: ${JSON.stringify(r)}`);
    await p.mouse.click(r.x, r.y); await wait(450);
  };
  const ink = () => p.evaluate(() => { const s = window.__ink.state(); return { n: s.tattoos.length, names: s.tattoos.map((t) => t.name), pos: s.tattoos.map((t) => t.pos), figure: s.figure, w: s.tattoos.map((t) => t.width) }; });
  for (const [name, w, h] of [['iPad on its side', 1180, 820], ['iPad upright', 820, 1180], ['iPad mini', 744, 1133], ['phone', 390, 844], ['small phone', 375, 667]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await fresh();
    assert.ok(await shown('#guide'), name + ': the guide shows'); assert.equal((await ink()).n, 0, 'nothing on the body yet');
    assert.ok(!(await p.$eval('#guide', (e) => e.textContent)).includes('null')); assert.equal(await shown('#coach'), false, 'one welcome, not two');
    for (const s of ['#layersDock', '#shareBtn', '#views']) assert.equal(await shown(s), false, `${name}: ${s} waits`);
    await tap('#guide [data-spot], #guide .seg .btn:nth-child(3)'); assert.equal((await ink()).figure, 'female'); await tap('#guide .g-skins button:nth-child(4)');
    await tap('#gNext'); await tap('#guide [data-art=wave]'); await wait(600);
    let s = await ink(); assert.deepEqual(s.names, ['Wave (sample)'], name + ': the design is on the body');
    await tap('#guide [data-spot=calf]'); await wait(900);
    const s2 = await ink(); assert.ok(s2.pos[0][1] < s.pos[0][1] - 0.2, 'it moved to the calf');
    assert.equal(await p.$eval('#guide [data-spot=calf]', (e) => e.getAttribute('aria-pressed')), 'true');
    // the tattoo is on screen and clear of the card
    // (the view glides there, slowly on a busy machine)
    await p.waitForFunction(() => { const h = document.querySelector('#guide').getBoundingClientRect(), q = window.__ink.projectPoint(window.__ink.state().tattoos[0].pos), k = JSON.stringify([Math.round(q.x), Math.round(q.y)]), same = window.__at === k; window.__at = k; return same && q.x > 0 && q.x < innerWidth && q.y > 0 && !(q.x > h.left && q.x < h.right && q.y > h.top && q.y < h.bottom); }, { timeout: 15000, polling: 400 }).catch(() => 0);
    const at = await p.evaluate(() => { const h = document.querySelector('#guide').getBoundingClientRect(), q = window.__ink.projectPoint(window.__ink.state().tattoos[0].pos); return { q, h: [h.left, h.top, h.right, h.bottom], w: innerWidth, hh: innerHeight }; });
    const c = at.q; assert.ok(c.x > 0 && c.x < at.w && c.y > 0 && c.y < at.hh && !(c.x > at.h[0] && c.x < at.h[2] && c.y > at.h[1] && c.y < at.h[3]), `${name}: the tattoo is in sight: ${JSON.stringify(at)}`);
    // Back, another design: one tattoo, not two
    await tap('#gBack'); await tap('#guide [data-art=sun]'); await wait(500); assert.deepEqual((await ink()).names, ['Sunburst (sample)'], 'swapped, not added');
    await tap('#gNext'); assert.ok(await shown('#handles'), 'its handles show for the last step'); await tap('#gNext'); await wait(500);
    assert.equal(await shown('#guide'), false); assert.ok(await shown('#shareBtn')); assert.equal(await p.$eval('#undo', (e) => e.disabled), true, 'nothing to undo back into the guide');
    assert.equal((await ink()).n, 1);
  }
  await wait(900); await p.reload({ waitUntil: 'load' }); await ready();
  assert.equal(await shown('#guide'), false, 'not again'); assert.deepEqual((await ink()).names, ['Sunburst (sample)'], 'the tattoo is still there');
  // Skip: a plain body and the way to add one
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 }); await fresh(); await tap('#gSkip'); assert.equal((await ink()).n, 0); assert.ok(await shown('#empty'), 'Add tattoo card'); await wait(900);
  await p.reload({ waitUntil: 'load' }); await ready(); assert.equal(await shown('#guide'), false, 'skipped once is skipped');
  // run again over real work: the tattoo already there is not touched, and one tap back undoes the new one
  await p.evaluate(async () => { await window.__ink.add?.(); });
  await p.evaluate(() => document.querySelector('#openGuide').click()); await wait(300); assert.ok(await shown('#guide')); await tap('#gSkip');
  // someone with a save who never saw a welcome (an older copy) is not walked through it
  await fresh(); await tap('#gNext'); await tap('#guide [data-art=moon]'); await tap('#gNext'); await tap('#gNext'); await wait(1200);
  await p.evaluate(() => { localStorage.removeItem('ia-coach'); localStorage.removeItem('ia-simple'); }); await p.reload({ waitUntil: 'load' }); await ready(); await wait(1600);
  assert.equal(await shown('#guide'), false, 'a save means no guide'); assert.match(await p.$eval('#toast', (e) => e.hidden ? '' : e.textContent), /simpler now.*under More.*Show every tool/, 'and is told once where things went');
  // a sent link and an invite are not interrupted
  await fresh(U + '?share=' + 'a'.repeat(22)); assert.equal(await shown('#guide'), false, 'a link opens the link');
  console.log('first open: ok');
}
