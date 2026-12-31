// The Clothes panel at iPad and phone sizes: a picture on every piece, 44 pt everywhere, the colors
// beside the heading, the body still in view, one tap puts a piece on, a file that does not come says
// so and puts back what was worn, pictures settle the cloth first, and the project never changes.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(600);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  const got = () => p.waitForFunction(() => !window.__ink.clothesFetching(), { timeout: 20000 });
  const seen = [];
  for (const [w, h] of [[1180, 820], [820, 1180], [744, 1133], [390, 844]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: true, isMobile: false }); await wait(500);
    await p.evaluate(() => { if (document.querySelector('#clothesPop').hidden) document.querySelector('#clothesBtn').click(); }); await wait(500);
    const r = await p.evaluate(() => {
      const e = document.querySelector('#clothesPop'), q = e.getBoundingClientRect(), top = document.querySelector('#views').getBoundingClientRect();
      return { box: [q.left, q.top, q.right, q.bottom], inside: q.left >= 0 && q.right <= innerWidth && q.bottom <= innerHeight, under: q.top >= top.bottom - 1,
        small: [...e.querySelectorAll('button')].map((b) => [b.textContent || b.getAttribute('aria-label'), b.getBoundingClientRect()]).filter(([, x]) => x.width < 43.5 || x.height < 43.5).map(([t]) => t),
        cut: [...e.querySelectorAll('.wear-name')].filter((n) => n.scrollWidth > n.parentElement.clientWidth + 1).map((n) => n.textContent), pictures: [...e.querySelectorAll('.wear img')].filter((i) => i.naturalWidth).length };
    });
    assert.ok(r.inside && r.under, `${w}x${h} on screen: ${r.box}`); assert.deepEqual(r.small, [], `${w}x${h} 44 pt`); assert.deepEqual(r.cut, [], `${w}x${h} names fit`); assert.equal(r.pictures, 10, 'pictures');
    // the body is in view beside or above it: its chest and its knees are clear of the panel
    const clear = await p.evaluate(([l, t, rr, b]) => [[0, 1.25, 0.1], [0.1, 0.5, 0.05]].every((q) => { const s = window.__ink.projectPoint(q); return s.x > 0 && s.y > 0 && s.y < innerHeight && !(s.x > l && s.x < rr && s.y > t && s.y < b); }), r.box);
    assert.ok(clear, `${w}x${h} the body shows`); seen.push(`${w}x${h}`);
  }
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true }); await wait(400);
  await p.click('#clothesTop [data-top=crew]'); await got(); await p.click('#clothesBottom [data-bottom=joggers]'); await got();
  assert.deepEqual(await p.evaluate(() => [window.__ink.clothes().top, window.__ink.clothes().bottom]), ['crew', 'joggers']);
  for (const [box, n] of [['#clothesTopColors', 6], ['#clothesBottomColors', 5]]) { const d = await p.$$eval(box + ' button', (a) => a.map((b) => [b.getAttribute('aria-label'), b.getAttribute('aria-pressed')])); assert.equal(d.length, n); assert.equal(d.filter(([l, on]) => l && on === 'true').length, 1, 'one color is on, each has a name'); }
  // a picture taken in a pose has the clothes settled in that pose
  await p.evaluate(() => { window.__ink.setPose('seated'); }); await p.waitForFunction(() => window.__ink.pose().settled, { timeout: 20000 });
  await p.evaluate(() => window.__ink.clothesBounds()); assert.equal(await p.evaluate(() => window.__ink.clothes().busy), false, 'settled');
  await p.evaluate(() => window.__ink.setPose('neutral')); await p.waitForFunction(() => window.__ink.pose().settled, { timeout: 20000 });
  // a file that does not come
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true); const stop = (q) => { if (/tank-male.*\.bin/.test(q.url())) q.abort(); else q.continue(); }; p.on('request', stop);
  await p.click('#clothesTop [data-top=tank]'); await got(); await wait(200);
  assert.equal(await p.evaluate(() => window.__ink.clothes().top), 'crew', 'still wearing the last one'); assert.match(await p.$eval('#clothesShow', (e) => e.textContent), /could not be loaded/);
  p.off('request', stop); await p.setRequestInterception(false);
  await p.click('#clothesTop [data-top=tank]'); await got(); assert.equal(await p.evaluate(() => window.__ink.clothes().top), 'tank', 'and works on the next tap');
  // the other body wears its own cut
  await p.click('#clothesTop [data-top=none]'); await p.click('#clothesBottom [data-bottom=none]'); await got();
  assert.equal(await p.$$eval('.dots button', (a) => a.length), 0, 'no colors with nothing on');
  const plain = (t) => JSON.stringify(JSON.parse(t), (k, v) => (typeof v === 'number' ? +v.toFixed(9) : v)); // turning the screen may tidy the last digit of a placement
  assert.equal(plain(await p.evaluate(() => JSON.stringify(window.__ink.state()))), plain(before), 'nothing saved');
  // Match photos of me takes them off, so a tattoo put on from a photo is never hidden
  await p.evaluate(() => window.__ink.setClothes({ top: 'tee', bottom: 'pants' })); await p.click('#bodyBtn'); await wait(300); await p.$eval('#bodyPhotoBtn', (e) => e.click()); await got();
  assert.deepEqual(await p.evaluate(() => { const c = window.__ink.clothes(); return [c.top, c.bottom, document.querySelector('#bodyMatch').hidden]; }), ['none', 'none', false], 'off while photos are matched');
  console.log('PASS t394 clothes panel: ' + seen.join(', '));
}
