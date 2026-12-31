// The simple screen (simple.js): add, place, Compare, Share on the screen, everything else under More
// or one button down in its own panel, and nothing out of reach: every row in both menus opens
// something, Show me and Find a tool bring a tucked away control into view, and one tap shows it all.
import assert from 'node:assert/strict';
import { NEW_FEATURES } from '../../src/whats-new.js';
const NO_RING = ['legReach', 'undoNamesWrapAndLayouts', 'picsLight', 'keys', 'planCal']; // tips that only say something, with no control to ring
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const ready = async () => { await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 40000 }); await wait(700); };
  const vis = (s) => p.evaluate((q) => [...document.querySelectorAll(q)].filter((n) => n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden').map((n) => n.id || n.textContent.trim()), s);
  const every = await vis('#top .toolbar .btn'); assert.ok(every.includes('lookBtn') && !every.includes('moreBtn'), 'a scripted check starts with every tool: ' + every);
  await p.evaluate(() => localStorage.setItem('ia-simple', '1'));
  const click = async (s, ms = 350) => { await p.evaluate((q) => { const n = document.querySelector(q); if (!n) throw new Error('no ' + q); n.click(); }, s); await wait(ms); };
  for (const [name, w, h] of [['iPad on its side', 1180, 820], ['iPad upright', 820, 1180], ['iPad mini', 744, 1133], ['phone', 390, 844]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await p.reload({ waitUntil: 'load' }); await ready();
    assert.deepEqual((await vis('#top .toolbar .btn')).filter((x) => x !== 'accountBtn'), ['undo', 'redo', 'bodyBtn', 'compareBtn', 'moreBtn', 'shareBtn'], name + ': the top row');
    const fit = await p.evaluate(() => { const t = document.querySelector('#top .toolbar').getBoundingClientRect(); return { l: t.left, r: t.right, w: innerWidth, small: [...document.querySelectorAll('#top .btn')].filter((n) => n.getClientRects().length).filter((n) => n.getBoundingClientRect().height < 43.5 || n.getBoundingClientRect().width < 43.5).map((n) => n.id || n.textContent) }; });
    assert.ok(fit.l >= 0 && fit.r <= fit.w, name + ': fits ' + JSON.stringify(fit)); assert.deepEqual(fit.small, [], name + ': 44 pt');
    // the edit sheet
    await p.evaluate(() => window.__ink.select(window.__ink.state().tattoos[0].id)); await wait(600);
    assert.ok((await vis('#sheet .editor-quick .btn')).length <= 4, name + ': few quick buttons');
    assert.deepEqual(await vis('#bWarp, #bProcreate, #refRow'), [], 'tucked away');
    await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; }); await wait(200); assert.deepEqual(await vis('#bWarp, #bProcreate'), ['bWarp', 'bProcreate'].sort((a, b) => 0), 'More controls brings them back');
    await p.evaluate(() => { document.querySelector('#editorAdvanced').open = false; window.__ink.select(null); }); await wait(200);
    // menus: on screen, big enough, each row leads somewhere
    for (const [btn, menu] of [['#compareBtn', '#compareMenu'], ['#moreBtn', '#moreMenu']]) {
      await click(btn); const m = await p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { l: r.left, r: r.right, b: r.bottom, w: innerWidth, h: innerHeight, rows: [...document.querySelectorAll(q + ' .btn')].map((n) => n.getBoundingClientRect().height) }; }, menu);
      assert.ok(m.l >= 0 && m.r <= m.w && m.b <= m.h, `${name}: ${menu} on screen ${JSON.stringify(m)}`); assert.ok(m.rows.every((x) => x >= 43.5));
      await p.keyboard.press('Escape'); await wait(150); assert.deepEqual(await vis(menu), [], 'Escape closes it');
    }
    for (const [host, btn, more, probe] of [['#share', '#shareBtn', '#shareMore', '#cSpin'], ['#bodyPop', '#bodyBtn', '#bodyMore', '#fitGroups']]) {
      await click(btn); assert.deepEqual(await vis(probe), [], name + ': the short list first'); const few = (await vis(host + ' :is(.card,h5,h3)')).length;
      await click(more); assert.equal((await vis(probe)).length, 1, 'then all of it'); assert.ok((await vis(host + ' :is(.card,h5,h3)')).length > few);
      await click(`[data-close=${host.slice(1)}]`); await click(btn); assert.deepEqual(await vis(probe), [], 'short again next time'); await click(`[data-close=${host.slice(1)}]`);
    }
  }
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 }); await p.reload({ waitUntil: 'load' }); await ready();
  const lead = { 'Before and after': () => document.querySelector('#baBtn').getAttribute('aria-pressed') === 'true', 'Try other spots': '#spotPop', 'Three sizes': '#preview', 'How it ages': '#agePop', 'On your own skin': '#tryOn', Pose: '#posePop', Clothes: '#clothesPop', 'Pain map': '#painBar', 'More looks': '#lookMenu', 'Send feedback': '#reportSheet', Plan: '#planMenu', Procreate: '#pcMenu', 'Find a tool': '#findPop', 'New to try': '#newPop', 'Show me how it works': '#guide', 'Privacy and your data': '#dataSheet' };
  for (const [title, want] of Object.entries(lead)) {
    await p.evaluate((t) => { const b = [...document.querySelectorAll('.sm-menu .btn')].find((x) => (x.querySelector('b') || x).textContent === t); b.click(); }, title); if (title === 'Three sizes') await p.waitForFunction(() => document.querySelector('#preview').getClientRects().length, { timeout: 30000 }).catch(() => 0); else await wait(700);
    const ok = typeof want === 'string' ? (await vis(want)).length > 0 : await p.evaluate(want); assert.ok(ok, title + ' opens');
    await p.reload({ waitUntil: 'load' }); await ready();
  }
  // Find a tool and Show me reach what is tucked away
  await click('#moreBtn'); await p.evaluate(() => [...document.querySelectorAll('#moreMenu .btn')].find((b) => /Find/.test(b.textContent)).click()); await wait(200); await p.type('#findQ', 'spin video'); await p.keyboard.press('Enter'); await wait(600); assert.deepEqual(await vis('#cSpin'), ['cSpin'], 'Find opens the rest of Share');
  await p.reload({ waitUntil: 'load' }); await ready();
  const all = process.env.SHOWALL ? process.env.SHOWALL.split('/').map(Number) : null; // SHOWALL=1/4: every Show me, a quarter at a time
  const list = NEW_FEATURES.filter((f) => !f.needs).filter((f, i) => (all ? i % all[1] === all[0] - 1 : ['paste', 'bodyHair', 'offline', 'findTool', 'simpleScreen', 'warp', 'light', 'pcReturn', 'layerMode'].includes(f.id) || i % 40 === 5)), bad = [];
  for (const f of list) {
    await p.evaluate(() => document.querySelector('#openNew').click()); await wait(120);
    await p.evaluate((id) => document.querySelector(`#newList .newrow[data-feature="${id}"] .btn:not(.tick)`).click(), f.id); await wait(550);
    await p.waitForFunction(() => !document.querySelector('#pointRing').hidden, { timeout: 5000 }).catch(() => 0); // the first look at a spot takes a moment
    const r = await p.evaluate(() => { const t = document.querySelector('#pointTip'), g = document.querySelector('#pointRing'), b = g.getBoundingClientRect(); return { text: t.textContent, tip: !t.hidden, ring: !g.hidden && b.right > 8 && b.bottom > 8 && b.left < innerWidth - 8 && b.top < innerHeight - 8 }; });
    if (!r.tip || (!r.ring && !/^(Put a |Accounts are not switched on)/.test(r.text) && !NO_RING.includes(f.id))) bad.push(f.id + ':' + JSON.stringify(r));
    await p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await wait(80);
  }
  console.log('Show me with the simple screen: ' + (list.length - bad.length) + ' of ' + list.length + (bad.length ? ' no ring: ' + bad.join(' ') : ''));
  if (!all) assert.deepEqual(bad, []);
  // the rebuilt Match photos of me waits behind More body tools, full size
  await p.reload({ waitUntil: 'load' }); await ready(); await click('#bodyBtn'); await click('#bodyMore'); assert.ok((await p.evaluate(() => { const n = document.querySelector('#bodyPhotoBtn'); n.scrollIntoView({ block: 'center' }); return n.getBoundingClientRect().height; })) >= 44, 'More body tools shows Match photos of me');
  await click('[data-close=bodyPop]');
  // one tap shows every tool, kept on this device, and the switch in Plan puts it back
  await click('#moreAll'); assert.ok((await vis('#top .toolbar .btn')).includes('lookBtn')); assert.deepEqual(await vis('#moreBtn, #compareBtn'), []);
  await p.reload({ waitUntil: 'load' }); await ready(); assert.ok((await vis('#lookBtn')).length, 'kept'); await click('#simpleCard'); assert.ok((await vis('#moreBtn')).length); assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state()).includes('ia-simple')), false);
  console.log('simple screen: ok');
}
