// Liquify a tattoo right on the skin (2026-12-17, Jake: "I need way more tools to edit and manipulate
// a design on the skin and also in clean up. Like full on photoshop and procreate tools. Transform and
// select a piece to warp with pen to move around etc"). Checked by touch at both iPad orientations:
//  1. Bend and warp has Liquify beside Warp, Distort and Arc, with six brushes, Brush size and Brush
//     strength, every button 44 pt, and no dots on the skin
//  2. a Push stroke over the ink moves it on the skin, the ring shows under the finger, the size,
//     place and artwork stay the same, and the stroke is one undo step
//  3. Twirl right held still keeps working; Put back paints the push home again
//  4. a second finger takes a young stroke back and moves the view; a finger off the tattoo turns it
//  5. the finer grids (6 x 6 and 8 x 8) keep the liquify, and it is kept through a reload
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const c = await p.target().createCDPSession();
  const touch = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) });
  const stroke = async (x, y, dx, dy, steps = 14, ring = false) => {
    await touch('touchStart', [[x, y]]); let ringSeen = false;
    for (let i = 1; i <= steps; i++) { await touch('touchMove', [[x + dx * i / steps, y + dy * i / steps]]); await wait(40); if (ring && i === steps >> 1) ringSeen = await p.$eval('#warpRing', (e) => !e.hidden && e.getBoundingClientRect().width > 4); }
    await touch('touchEnd', []); await wait(700); return ringSeen;
  };
  const rect = (s) => p.$eval(s, (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height, vis: cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 0 }; });
  const dotsNow = () => p.$$eval('#warpPts .wpt', (bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { k: +b.dataset.k, x: r.left + r.width / 2, y: r.top + r.height / 2, shown: !b.hidden }; }));
  const tat = (id) => p.evaluate((id) => JSON.parse(JSON.stringify(window.__ink.state().tattoos.find((x) => x.id === id))), id);
  const ink = (id) => p.evaluate((id) => window.__ink.inkOnSkin(id), id);
  const most = (w) => { let m = 0; const d = w && w.l ? w.l.d : []; for (let i = 0; i < d.length; i += 2) m = Math.max(m, Math.hypot(d[i], d[i + 1])); return m; };
  const still = async () => { await p.waitForFunction(() => window.__ink.settled(), { timeout: 10000 }).catch(() => {}); let prev = ''; for (let i = 0; i < 40; i++) { const now = JSON.stringify(await p.evaluate(() => window.__ink.cam())); if (now === prev) return; prev = now; await wait(250); } };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const pick = async (s) => { if (!(await p.$(s + '[aria-current]'))) await p.click(s); };
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);

  let id = null;
  for (const [W, H] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: W, height: H, deviceScaleFactor: 1, hasTouch: true }); await wait(900);
    if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }
    if (!id) { await pick('#ldList .ld-tat'); await wait(700); id = await p.evaluate(() => window.__ink.selected()); }
    else if ((await p.evaluate(() => window.__ink.selected())) !== id) { await pick(`#ldList .ld-tat[data-id="${id}"]`); await wait(700); }
    assert.ok(id, 'a tattoo is selected');
    if ((await tat(id)).status === 'existing') { await p.click('#bPlanned'); await wait(400); }
    if ((await tat(id)).warp) { await p.evaluate(() => { document.querySelector('#bWarp').click(); }); await wait(300); await p.click('#warpReset'); await wait(400); await p.click('#warpDone'); await wait(300); }
    await pick(`#ldList .ld-tat[data-id="${id}"]`); await wait(1400);
    const t0 = await tat(id), ink0 = await ink(id);
    assert.ok(ink0 && ink0.area > 0, 'the ink is on the skin');

    // 1. Liquify in the bar
    await p.click('#bWarp'); await wait(600); await still();
    const shown = (await dotsNow()).filter((d) => d.shown); assert.ok(shown.length >= 4, 'the grid shows first');
    const cx = shown.reduce((s, d) => s + d.x, 0) / shown.length, cy = shown.reduce((s, d) => s + d.y, 0) / shown.length;
    await p.click('#warpBar [data-wmode=liquify]'); await wait(500); await still();
    assert.ok((await rect('#warpLiqRow')).vis, 'the Liquify brushes show');
    assert.equal((await dotsNow()).length, 0, 'no dots in Liquify');
    const names = await p.$$eval('#warpLiqTools [data-liq]', (bs) => bs.map((b) => b.textContent.trim()));
    assert.deepEqual(names, ['Push', 'Twirl right', 'Twirl left', 'Pinch', 'Expand', 'Put back']);
    assert.equal(await p.$eval('#warpLiqTools [data-liq=push]', (b) => b.getAttribute('aria-pressed')), 'true', 'Push is picked first');
    for (const b of await p.$$('#warpBar .btn')) { const r = await b.boundingBox(); if (r && r.width) assert.ok(r.width >= 44 && r.height >= 44, 'bar button 44pt at ' + W + ': ' + r.width + 'x' + r.height); }
    for (const s of ['#warpLiqSize', '#warpLiqStr']) assert.ok((await rect(s)).vis, s + ' shows');
    const bar = await rect('#warpBar'); assert.ok(bar.l >= 0 && bar.r <= W && bar.t >= 0 && bar.b <= H, 'the bar is on screen');
    // the middle of the ink must not sit under the bar
    assert.ok(!(cx > bar.l && cx < bar.r && cy > bar.t && cy < bar.b), 'the tattoo is not under the bar');

    // 2. a push
    const cam0 = await p.evaluate(() => window.__ink.cam());
    const ringSeen = await stroke(cx - 20, cy, 50, 0, 14, true);
    assert.ok(ringSeen, 'the brush ring shows under the finger');
    const t1 = await tat(id);
    assert.ok(t1.warp && t1.warp.l && most(t1.warp) > 0.01, 'the push is kept as a liquify: ' + most(t1.warp).toFixed(4));
    assert.equal(t1.width, t0.width, 'the size is the same'); assert.deepEqual(t1.pos, t0.pos, 'the place is the same'); assert.equal(t1.img, t0.img, 'the artwork never changes');
    assert.deepEqual(await p.evaluate(() => window.__ink.cam()), cam0, 'the view stays still while painting');
    const ink1 = await ink(id);
    assert.ok(Math.abs(ink1.area - ink0.area) > ink0.area * 0.003 || dist(ink1.c, ink0.c) > 0.0005, `the ink on the skin moves (area ${ink0.area.toFixed(5)} to ${ink1.area.toFixed(5)}, moved ${(dist(ink1.c, ink0.c) * 1000).toFixed(2)} mm)`);
    await p.click('#undo'); await wait(800);
    assert.equal((await tat(id)).warp, undefined, 'one undo takes the whole stroke back');
    await p.click('#redo'); await wait(800);
    assert.deepEqual((await tat(id)).warp, t1.warp, 'redo puts it back');
    assert.ok((await rect('#warpLiqRow')).vis, 'still in Liquify after undo and redo');

    // 3. twirl held still, then Put back
    await p.click('#warpLiqTools [data-liq=twirlR]'); await wait(200);
    await touch('touchStart', [[cx, cy]]); await wait(700); await touch('touchEnd', []); await wait(700);
    const t2 = await tat(id); assert.ok(JSON.stringify(t2.warp.l) !== JSON.stringify(t1.warp.l), 'Twirl right held still keeps working');
    await p.click('#undo'); await wait(800);
    await p.click('#warpLiqTools [data-liq=restore]'); await wait(200);
    for (let k = 0; k < 4; k++) await stroke(cx - 40, cy + (k - 1.5) * 8, 100, 0, 16);
    const t3 = await tat(id);
    assert.ok(!t3.warp || most(t3.warp) < most(t1.warp) * 0.6, `Put back paints it home (${most(t1.warp).toFixed(4)} to ${most(t3.warp).toFixed(4)})`);
    let back = 0; while (back < 4 && JSON.stringify((await tat(id)).warp) !== JSON.stringify(t1.warp)) { await p.click('#undo'); await wait(500); back++; }
    assert.deepEqual((await tat(id)).warp, t1.warp, 'undo steps back through the Put back strokes to the push');

    // 4. a second finger takes a young stroke back; a finger off the tattoo turns the view
    await p.click('#warpLiqTools [data-liq=push]'); await wait(200);
    await touch('touchStart', [[cx, cy]]); await touch('touchMove', [[cx + 10, cy]]); await wait(60);
    await touch('touchStart', [[cx + 10, cy], [cx + 120, cy + 60]]);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[cx + 10 + i * 6, cy], [cx + 120 + i * 6, cy + 60]]); await wait(40); }
    await touch('touchEnd', []); await wait(700);
    assert.deepEqual((await tat(id)).warp, t1.warp, 'a second finger takes the young stroke back');
    const camA = await p.evaluate(() => window.__ink.cam());
    const off = [Math.min(W - 40, bar.l > W / 2 ? 60 : W - 60), 120];
    await stroke(off[0], off[1], 40, 0, 8);
    assert.notDeepEqual(await p.evaluate(() => window.__ink.cam()), camA, 'a finger off the tattoo turns the view');
    assert.deepEqual((await tat(id)).warp, t1.warp, 'and leaves the shape alone');
    await pick(`#ldList .ld-tat[data-id="${id}"]`).catch(() => {}); await wait(900);

    // 5. finer grids keep the liquify
    await p.click('#warpBar [data-wmode=warp]'); await wait(400);
    for (const n of [6, 8]) {
      await p.click(`#warpBar [data-wn="${n}"]`); await wait(600);
      assert.equal((await dotsNow()).length, n * n, `a ${n} by ${n} grid`);
      const w = (await tat(id)).warp; assert.ok(w && w.l && most(w) > 0.01, `the liquify is kept on the ${n} by ${n} grid`);
    }
    await p.click('#warpDone'); await wait(600);
    assert.equal((await rect('#warpBar')).vis, false, 'Done closes the bar');
  }

  const kept = (await tat(id)).warp;
  await wait(1500); await p.reload({ waitUntil: 'load' });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(2000);
  assert.deepEqual((await tat(id)).warp, kept, 'the liquify is kept after a reload');
  const shown2 = await p.evaluate((id) => window.__ink.inkOnSkin(id), id); assert.ok(shown2 && shown2.area > 0, 'drawn liquified after a reload');
  console.log('t360 liquify on the skin ok');
}
