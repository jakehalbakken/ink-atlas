// Select a piece of a tattoo on the skin onto its own layer (2026-12-17, Jake: "Transform and select a
// piece to warp with pen to move around etc"). Checked by touch at both iPad orientations:
//  1. Bend and warp has Select, with Cut it out and Copy it, every button 44 pt, no dots on the skin
//  2. a loop drawn round the left half of the tattoo cuts it onto its own layer named "<name> piece",
//     listed in Layers, selected, in Warp mode, the original keeps a version and the earlier artwork
//  3. the whole lift is one undo step: the new layer goes and the original's artwork comes back
//  4. Copy it leaves the tattoo whole and adds the piece
//  5. a loop round nothing, and ink already on the skin, change nothing
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const c = await p.target().createCDPSession();
  const touch = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) });
  const loop = async (pts) => { await touch('touchStart', [pts[0]]); for (const q of pts.slice(1)) { await touch('touchMove', [q]); await wait(16); } await touch('touchEnd', []); await wait(1800); };
  const box = (x0, y0, x1, y1, n = 10) => {
    const out = [], side = (a, b) => { for (let i = 0; i < n; i++) out.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
    side([x0, y0], [x1, y0]); side([x1, y0], [x1, y1]); side([x1, y1], [x0, y1]); side([x0, y1], [x0, y0]); out.push([x0, y0]); return out;
  };
  const tats = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state().tattoos)));
  const tat = (id) => tats().then((a) => a.find((x) => x.id === id));
  const dotsNow = () => p.$$eval('#warpPts .wpt', (bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, shown: !b.hidden }; }));
  const still = async () => { let prev = ''; for (let i = 0; i < 40; i++) { const now = JSON.stringify(await p.evaluate(() => window.__ink.cam())); if (now === prev) return; prev = now; await wait(250); } };
  const pick = async (s) => { if (!(await p.$(s + '[aria-current]'))) await p.click(s); };
  const barOpen = () => p.evaluate(() => { const b = document.querySelector('#warpBar'); return !!b && !b.hidden && getComputedStyle(b).display !== 'none'; });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);

  let id = null;
  for (const [W, H] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: W, height: H, deviceScaleFactor: 1, hasTouch: true }); await wait(900);
    if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }
    if (!id) { await pick('#ldList .ld-tat'); await wait(700); id = await p.evaluate(() => window.__ink.selected()); }
    else await pick(`#ldList .ld-tat[data-id="${id}"]`);
    await wait(700); assert.ok(id, 'a tattoo is selected');
    if ((await tat(id)).status === 'existing') { await p.click('#bPlanned'); await wait(400); }
    await pick(`#ldList .ld-tat[data-id="${id}"]`); await wait(1400);
    const before = await tats(), t0 = before.find((x) => x.id === id);

    // 1. Select in the bar
    await p.click('#bWarp'); await wait(600); await still();
    const shown = (await dotsNow()).filter((d) => d.shown); assert.ok(shown.length >= 4, 'the grid shows first');
    const xs = shown.map((d) => d.x), ys = shown.map((d) => d.y);
    const L = Math.min(...xs), R = Math.max(...xs), T = Math.min(...ys), B = Math.max(...ys), mx = (L + R) / 2;
    await p.click('#warpBar [data-wmode=select]'); await wait(500);
    assert.equal((await dotsNow()).length, 0, 'no dots in Select');
    assert.deepEqual(await p.$$eval('#warpPickHow [data-pick]', (bs) => bs.map((b) => b.textContent.trim())), ['Cut it out', 'Copy it']);
    for (const b of await p.$$('#warpBar .btn')) { const r = await b.boundingBox(); if (r && r.width) assert.ok(r.width >= 44 && r.height >= 44, 'bar button 44pt at ' + W + ': ' + r.width + 'x' + r.height); }

    await p.click('#warpPickHow [data-pick=cut]'); await wait(200); // Copy it may still be picked from the other orientation
    // 5a. a loop round nothing
    await loop(box(Math.max(8, L - 120), Math.max(8, T - 120), Math.max(30, L - 60), Math.max(30, T - 60)));
    assert.equal((await tats()).length, before.length, 'a loop off the ink adds nothing');

    // 2. cut the left half
    const cam0 = await p.evaluate(() => window.__ink.cam());
    await loop(box(L - 25, T - 25, mx, B + 25));
    const after = await tats();
    assert.equal(after.length, before.length + 1, 'one new layer');
    const piece = after.find((x) => !before.some((b) => b.id === x.id));
    assert.ok(/ piece( \d+)?$/.test(piece.name), 'named as a piece: ' + piece.name);
    assert.equal(await p.evaluate(() => window.__ink.selected()), piece.id, 'the piece is selected');
    assert.ok(await p.$(`#ldList .ld-tat[data-id="${piece.id}"]`), 'the piece has its own Layers line');
    assert.equal(after.findIndex((x) => x.id === piece.id), after.findIndex((x) => x.id === id) + 1, 'listed right after the tattoo');
    const t1 = after.find((x) => x.id === id);
    assert.notEqual(t1.img, t0.img, 'the tattoo has new artwork without the piece');
    assert.ok((t1.versions || []).some((v) => v.img === t0.img), 'the earlier artwork is kept as a version');
    assert.ok(piece.width < t0.width, 'the piece is cut to its own ink');
    assert.equal(await p.$eval('#warpBar [data-wmode=warp]', (b) => b.getAttribute('aria-pressed')), 'true', 'ready to bend the piece');
    assert.deepEqual(await p.evaluate(() => window.__ink.cam()), cam0, 'the view stays still while drawing the loop');

    // 3. one undo
    await p.click('#undo'); await wait(1000);
    const undone = await tats();
    assert.equal(undone.length, before.length, 'undo takes the piece away');
    assert.equal(undone.find((x) => x.id === id).img, t0.img, 'and puts the artwork back in one step');

    // 4. Copy it
    await pick(`#ldList .ld-tat[data-id="${id}"]`); await wait(900);
    if (!(await barOpen())) { await p.click('#bWarp'); await wait(600); await still(); }
    await p.click('#warpBar [data-wmode=select]'); await wait(300);
    await p.click('#warpPickHow [data-pick=copy]'); await wait(200);
    await loop(box(L - 25, T - 25, mx, B + 25));
    const copied = await tats();
    assert.equal(copied.length, before.length + 1, 'Copy it adds a piece');
    assert.equal(copied.find((x) => x.id === id).img, t0.img, 'Copy it leaves the tattoo whole');
    await p.click('#undo'); await wait(900);
    assert.equal((await tats()).length, before.length, 'undo takes the copy away');
    if (await barOpen()) { await p.click('#warpBar [data-wmode=select]').catch(() => {}); await p.click('#warpPickHow [data-pick=cut]').catch(() => {}); await p.click('#warpDone').catch(() => {}); await wait(400); }
  }

  // 5b. ink already on the skin stays whole
  await pick(`#ldList .ld-tat[data-id="${id}"]`); await wait(700);
  await p.click('#bOnSkin'); await wait(500);
  const n0 = (await tats()).length;
  await p.click('#bWarp'); await wait(600); await still();
  const shown = (await dotsNow()).filter((d) => d.shown);
  if (shown.length) {
    const xs = shown.map((d) => d.x), ys = shown.map((d) => d.y);
    await p.click('#warpBar [data-wmode=select]'); await wait(300);
    await loop(box(Math.min(...xs) - 20, Math.min(...ys) - 20, (Math.min(...xs) + Math.max(...xs)) / 2, Math.max(...ys) + 20));
    assert.equal((await tats()).length, n0, 'ink on my skin stays whole');
  }
  if (await barOpen()) { await p.click('#warpDone').catch(() => {}); await wait(300); }
}
