// At the shop at every iPad size (QA batch 35). Held upright, with a long note and references,
// Real size on screen and Stencil ran past the bottom of the screen's card and showed half cut
// off until it was scrolled; the two pictures now give up height first. The shop's top bar
// shared its id with the skin-tone photo picker's, so it took that bar's padding and touched the
// pictures; it has its own id now. Checks: one element per id on the page, the top bar clear of
// the pictures, every button 44 pt and inside the card with nothing to scroll on an iPad, and on
// a phone the card still scrolls to them.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const dupes = await p.evaluate(() => { const c = {}; for (const e of document.querySelectorAll('[id]')) c[e.id] = (c[e.id] || 0) + 1; return Object.keys(c).filter((k) => c[k] > 1); });
  assert.deepEqual(dupes, [], 'every id is used once on the page');
  await p.evaluate(() => {
    const s = window.__ink.state(), pl = s.tattoos.filter((t) => t.status !== 'existing' && !t.hidden);
    for (const t of pl) { t.name = 'Botanical half sleeve with peonies and ferns'; t.note = 'Fine lines please, no colour. Keep the stems thin and leave skin between the leaves so it heals clean. '.repeat(4); }
    s.refs = [0, 1, 2, 3, 4, 5].map((i) => ({ id: 'rf' + i, img: pl[0].img, tattooId: pl[i % pl.length].id }));
  });
  const sizes = [[1180, 820], [820, 1180], [1133, 744], [744, 1133], [1366, 1024], [1024, 1366], [1210, 834], [834, 1210]];
  const look = () => p.evaluate(() => {
    const R = (e) => e.getBoundingClientRect(), card = document.querySelector('#spCard'), c = R(card), top = R(document.querySelector('#shopTop'));
    const btns = [...document.querySelectorAll('#shop button')].filter((e) => R(e).width > 0 && e.id !== 'spBig');
    return {
      gap: c.top - top.bottom, scroll: card.scrollHeight > card.clientHeight + 1,
      small: btns.filter((e) => R(e).height < 44 || R(e).width < 44).map((e) => e.id || 'ref'),
      outside: btns.filter((e) => !e.closest('#spNav') && !e.closest('#shopTop') && (R(e).bottom > c.bottom + 0.5 || R(e).top < c.top - 0.5)).map((e) => e.id || 'ref'),
      pics: R(document.querySelector('#spPics')).height, refs: document.querySelectorAll('#spRefs button').length, note: !document.querySelector('#spNote').hidden,
    };
  });
  for (const [w, h] of [...sizes, [390, 844]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 }); await wait(600);
    if (await p.evaluate(() => !window.__ink.state().tattoos.some((t) => t.note))) {
      // a change of touch emulation reloads the page, so the long text goes back in
      await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(900);
      await p.evaluate(() => { const s = window.__ink.state(), pl = s.tattoos.filter((t) => t.status !== 'existing' && !t.hidden);
        for (const t of pl) { t.name = 'Botanical half sleeve with peonies and ferns'; t.note = 'Fine lines please, no colour. Keep the stems thin and leave skin between the leaves so it heals clean. '.repeat(4); }
        s.refs = [0, 1, 2, 3, 4, 5].map((i) => ({ id: 'rf' + i, img: pl[0].img, tattooId: pl[i % pl.length].id })); });
    }
    await p.click('#shareBtn'); await wait(400); await p.click('#cShop');
    await p.waitForFunction(() => window.__shop && window.__shop.pics, { timeout: 30000 });
    while (await p.evaluate(() => window.__shop.i) > 0) { await p.click('#spPrev'); await wait(150); }
    await p.waitForFunction(() => window.__shop.pics && window.__shop.refs > 0, { timeout: 20000 }); await wait(400);
    const o = await look();
    console.log(`${w}x${h}`, JSON.stringify(o));
    assert.ok(o.note && o.refs > 0, `${w}x${h}: the note and references show`);
    assert.ok(o.gap >= 4, `${w}x${h}: the top bar stands clear of the pictures (${o.gap} px)`);
    assert.deepEqual(o.small, [], `${w}x${h}: every button is 44 pt`);
    if (w >= 700) {
      assert.equal(o.scroll, false, `${w}x${h}: nothing to scroll on an iPad`);
      assert.deepEqual(o.outside, [], `${w}x${h}: Real size on screen and Stencil sit in full inside the card`);
      assert.ok(o.pics >= 260, `${w}x${h}: the pictures keep their room (${Math.round(o.pics)} px)`);
    } else {
      assert.ok(o.scroll, 'on a phone the card scrolls to the buttons');
      await p.$eval('#spCard', (e) => { e.scrollTop = e.scrollHeight; }); await wait(200);
      assert.deepEqual((await look()).outside, [], 'scrolled, the buttons are in full');
    }
    await p.click('#spDone'); await wait(300);
    assert.equal(await p.$eval('#shop', (e) => e.hidden), true, `${w}x${h}: Done closes it`);
  }
  // the skin-tone photo picker keeps its own top bar
  assert.equal(await p.$$eval('#spTop', (a) => a.length), 1, 'the skin photo picker has the only #spTop');
  console.log('PASS t211 At the shop fits at every iPad size');
}
