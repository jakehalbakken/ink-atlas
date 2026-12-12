// On a photo of me keeps the end of a long tattoo name (QA batch 123). The list of tattoos beside the
// photo and the name over the picked tattoo cut a long name at its end, so "Sunflower stem with leaves
// and a little bee (left)" and its "(right)" copy read the same. Now they keep the ending and shorten
// the middle, at every iPad size, after the iPad turns and after the list is folded and opened again.
import assert from 'node:assert/strict';
import fs from 'node:fs';

export default async function (p) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(800);
  await p.evaluate(() => { const I = window.__ink, s = I.state(); s.tattoos = []; I.setShape({ figure: 'male', muscle: 0.5, weight: 0.5, fit: {} }); I.commitTest();
    Object.assign(I.goal, { theta: 0, phi: 1.52, roll: 0, tx: 0, ty: 0.9, tz: 0, r: 4.6 }); Object.assign(I.cur, I.goal); I.redraw(); });
  const st = await p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important} #onPhoto canvas{visibility:hidden!important}' });
  await p.waitForFunction(() => window.__ink.settled(), { timeout: 10000 }); await p.evaluate(() => window.__ink.redraw()); await wait(600);
  fs.writeFileSync('shots/t305-front.jpg', Buffer.from(await p.screenshot({ type: 'jpeg', quality: 92 })));
  await st.evaluate((s) => s.remove());
  const long = 'Sunflower stem with leaves and a little bee';
  await p.evaluate(async (long) => {
    const I = window.__ink, c = document.createElement('canvas'); c.width = 240; c.height = 240; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 240, 240); g.fillStyle = '#000'; g.fillRect(20, 20, 200, 200);
    for (const [o, n] of [[[0.1, 1.3, 2], long + ' (left)'], [[-0.1, 1.3, 2], long + ' (right)']]) { const h = I.surfaceAt(o, [0, 0, -1]); if (h) await I.addArt(c.toDataURL(), n, { pos: h.pos, normal: h.normal, width: 0.09 }); }
    I.commitTest();
  }, long);
  await wait(400);
  await p.click('#lookBtn'); await wait(250);
  const [chooser] = await Promise.all([p.waitForFileChooser({ timeout: 5000 }).catch(() => null), p.click('#onPhotoBtn')]);
  if (chooser) await chooser.cancel();
  await (await p.$('#opFile')).uploadFile('shots/t305-front.jpg');
  await p.waitForFunction(() => { const s = window.__ink.onPhoto(); return s.photos.length === 1 && (s.photos[0].fit || s.photos[0].error) && document.querySelector('#opBusy').hidden && s.photos[0].layers; }, { timeout: 120000 });
  assert.ok(await p.evaluate(() => !!window.__ink.onPhoto().photos[0].fit), 'the photo is read');

  const names = () => p.evaluate(() => [...document.querySelectorAll('#opLayersList .op-row:not(.op-all) .op-name')].map((e) => ({ t: e.textContent, fits: e.scrollWidth <= e.clientWidth + 1, w: e.clientWidth, label: e.closest('.op-row').getAttribute('aria-label') || '' })));
  const check = async (at) => {
    const ns = await names();
    assert.equal(ns.length, 2, `${at}: two tattoos in the list`);
    for (const n of ns) {
      assert.ok(n.w > 0, `${at}: the name has room`);
      assert.ok(n.fits, `${at}: "${n.t}" fits its line`);
      assert.ok(n.t.startsWith('Sunfl'), `${at}: "${n.t}" keeps its start`);
      assert.ok(n.label.startsWith(long), `${at}: the line is read out with the whole name`);
    }
    const ends = ns.map((n) => n.t.match(/\((left|right)\)$/)?.[1]).sort();
    assert.deepEqual(ends, ['left', 'right'], `${at}: each name keeps its ending (${ns.map((n) => n.t).join(' | ')})`);
  };
  for (const [w, h] of [[1180, 820], [820, 1180], [744, 1133], [1366, 1024]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 }); await wait(700);
    await check(`${w}x${h}`);
  }
  // folded and opened again, the names are fitted to the open list
  await p.click('#opLayersFold'); await wait(300);
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 }); await wait(600);
  await p.click('#opLayersFold'); await wait(300);
  await check('opened again');
  // the picked tattoo's name over its controls keeps the ending too
  await p.evaluate(() => { const b = [...document.querySelectorAll('#opLayersList .op-row:not(.op-all)')].find((e) => /\(left\)/.test(e.getAttribute('aria-label'))); b.click(); });
  await wait(400);
  const pk = await p.evaluate(() => { const e = document.querySelector('#opPickedName'); return { t: e.textContent, fits: e.scrollWidth <= e.clientWidth + 1, w: e.clientWidth }; });
  assert.ok(pk.w > 0 && pk.fits, `the picked name fits (${pk.t})`);
  assert.ok(/\(left\)$/.test(pk.t) && pk.t.startsWith('Sunfl'), `the picked name keeps its start and ending (${pk.t})`);
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS t305 On a photo of me keeps the end of long names');
}
