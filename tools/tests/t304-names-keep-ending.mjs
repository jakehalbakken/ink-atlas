// A long tattoo name in Blend and colour and in References keeps its ending, like (left),
// and the References button keeps its count, at iPad sizes.
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  const fail = (m) => { throw new Error('t304 ' + m); };
  await p.evaluate(() => { const c = document.querySelector('#coachOk'); c && c.click(); });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  const LONG = 'Sunflower stem with leaves and a little bee (left)';
  const sizes = [[1180, 820], [820, 1180], [744, 1133], [1133, 744], [1366, 1024], [1024, 1366]];
  for (const [w, h] of sizes) {
    await p.setViewport({ width: w, height: h }); await wait(500);
    for (let i = 0; i < 3; i++) { await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))); await wait(120); }
    await p.evaluate(() => { const d = document.querySelector('#bDone'); d && d.offsetParent && d.click(); }); await wait(300);
    await p.evaluate(() => { const l = document.querySelector('#ldList .ld-tat'); l && l.click(); }); await wait(500);
    await p.evaluate((LONG) => { const n = document.querySelector('#name'); n.value = LONG; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); n.blur(); }, LONG);
    await wait(300);
    await p.evaluate(() => document.querySelector('#bLook').click()); await wait(700);
    const lk = await p.evaluate(() => { const e = document.querySelector('#lkName'); return { t: e.textContent, fits: e.scrollWidth <= e.clientWidth + 1, w: e.clientWidth }; });
    if (!lk.fits) fail(`Blend name cut off at ${w}x${h}: "${lk.t}"`);
    if (!/\(left\)$/.test(lk.t) || !/^Sunflower/.test(lk.t)) fail(`Blend name lost its ends at ${w}x${h}: "${lk.t}"`);
    await p.evaluate(() => document.querySelector('#lkDone').click()); await wait(400);
    await p.evaluate(() => document.querySelector('#bRefs').click()); await wait(700);
    const rf = await p.evaluate(() => [...document.querySelectorAll('#refsFor button')].map((b) => ({ t: b.textContent, a: b.getAttribute('aria-label') || '', fits: b.scrollWidth <= b.clientWidth + 1 })));
    const mine = rf.find((b) => /Sunflower/.test(b.t));
    if (!mine) fail(`no References button for the tattoo at ${w}x${h}: ${JSON.stringify(rf)}`);
    if (!mine.fits) fail(`References button cut off at ${w}x${h}: "${mine.t}"`);
    if (!/\(left\) \(\d+\)$/.test(mine.t)) fail(`References button lost its ending or count at ${w}x${h}: "${mine.t}"`);
    if (!mine.a.startsWith(LONG)) fail(`References button label not the full name: "${mine.a}"`);
  }
  // turning the iPad refits the open Blend and colour name
  await p.setViewport({ width: 1180, height: 820 }); await wait(400);
  for (let i = 0; i < 3; i++) { await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))); await wait(120); }
  await p.evaluate(() => { const d = document.querySelector('#bDone'); d && d.offsetParent && d.click(); }); await wait(300);
  await p.evaluate(() => { const l = document.querySelector('#ldList .ld-tat'); l && l.click(); }); await wait(500);
  await p.evaluate(() => document.querySelector('#bLook').click()); await wait(700);
  await p.setViewport({ width: 744, height: 1133 }); await wait(800);
  const after = await p.evaluate(() => { const e = document.querySelector('#lkName'); return { t: e.textContent, fits: e.scrollWidth <= e.clientWidth + 1 }; });
  if (!after.fits || !/\(left\)$/.test(after.t)) fail(`Blend name not refit after turning: "${after.t}"`);
  if (errors.length) fail('page errors ' + errors.join(' | '));
  console.log('t304 names keep ending ok');
}
