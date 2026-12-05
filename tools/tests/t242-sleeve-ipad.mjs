// The sleeve canvas on every iPad size (QA batch 60). Procreate > Send an arm or leg as one canvas, at
// six iPad sizes on end and on its side: the card's words fit it, the four limb buttons are 44 pt, fit
// their names, sit on screen once scrolled to, and never overlap. Left open, the list counts its
// tattoos afresh each time the menu opens, the selected piece's limb first.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1000);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos));
  for (const [w, h] of [[1180, 820], [820, 1180], [1133, 744], [744, 1133], [1366, 1024], [1024, 1366]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 }); await wait(600);
    await p.click('#drawNew'); await wait(400);
    const open = await p.evaluate(() => document.querySelector('#pcMenu').checkVisibility());
    assert.ok(open, `${w}x${h}: the Procreate menu opens`);
    await p.$eval('#pmSleeveSend', (b) => b.scrollIntoView({ block: 'center' })); await wait(150);
    if (await p.$eval('#pmLimbs', (b) => b.hidden)) await p.click('#pmSleeveSend');
    await wait(300);
    await p.$eval('#pmLimbs', (b) => b.scrollIntoView({ block: 'center' })); await wait(200);
    const look = await p.evaluate(() => {
      const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, y: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
      const card = document.querySelector('#pmSleeveSend');
      const top = document.querySelector('#topbar') || document.querySelector('header');
      return {
        card: r(card), cardOver: card.scrollWidth > card.clientWidth + 1,
        menu: r(document.querySelector('#pcMenu')), top: top ? r(top) : null,
        btns: [...document.querySelectorAll('#pmLimbs .btn')].map((b) => ({ t: b.textContent.trim(), over: b.scrollWidth > b.clientWidth + 1, ...r(b) })),
        vw: innerWidth, vh: innerHeight,
      };
    });
    assert.ok(!look.cardOver, `${w}x${h}: the card's words fit`);
    assert.equal(look.btns.length, 4, `${w}x${h}: four limbs`);
    for (const b of look.btns) {
      assert.ok(b.w >= 44 && b.h >= 44, `${w}x${h}: "${b.t}" is 44 pt (${Math.round(b.w)}x${Math.round(b.h)})`);
      assert.ok(!b.over, `${w}x${h}: "${b.t}" fits its button`);
      assert.ok(b.l >= 0 && b.r <= look.vw + 0.5 && b.y >= 0 && b.b <= look.vh + 0.5, `${w}x${h}: "${b.t}" is on screen ${JSON.stringify(b)}`);
    }
    for (let i = 0; i < look.btns.length; i++) for (let j = i + 1; j < look.btns.length; j++) {
      const a = look.btns[i], c = look.btns[j];
      const ov = Math.min(a.r, c.r) - Math.max(a.l, c.l) > 0.5 && Math.min(a.b, c.b) - Math.max(a.y, c.y) > 0.5;
      assert.ok(!ov, `${w}x${h}: "${a.t}" and "${c.t}" do not overlap`);
    }
    assert.ok(look.menu.l >= 0 && look.menu.r <= look.vw + 0.5, `${w}x${h}: the menu is inside the screen ${JSON.stringify(look.menu)}`);
    await p.keyboard.press('Escape'); await wait(300);
    if (await p.evaluate(() => document.querySelector('#pcMenu').checkVisibility())) { await p.evaluate(() => document.querySelector('#pcMenu .done, #pcMenu [data-close]')?.click()); await wait(300); }
  }
  const after = await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos));
  assert.equal(after, before, 'nothing changed');
  // the list left open counts afresh: a tattoo added on the arm since shows in its number when the menu opens again
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 }); await wait(500);
  const counts = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#pmLimbs .btn')].map((b) => [b.dataset.limb, +(/\((\d+)\)/.exec(b.textContent) || [0, 0])[1]])));
  await p.click('#drawNew'); await wait(400);
  if (await p.$eval('#pmLimbs', (b) => b.hidden)) { await p.$eval('#pmSleeveSend', (b) => b.click()); await wait(300); }
  const c0 = await counts();
  await p.keyboard.press('Escape'); await wait(300);
  const id = await p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 200; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#202020'; g.fillRect(30, 30, 140, 140);
    const at = window.__ink.surfaceAt([2, 1.28, 0.0], [-1, 0, 0]); if (!at) return null;
    const t = await window.__ink.addArt(c.toDataURL('image/png'), 'Arm square', { ...at, width: 0.06 }); window.__ink.commitTest(); return t && t.id;
  });
  assert.ok(id, 'a piece on the arm'); await p.evaluate((id) => window.__ink.select(id), id); await wait(600);
  await p.click('#drawNew'); await wait(400);
  assert.ok(!(await p.$eval('#pmLimbs', (b) => b.hidden)), 'the limb list is still open');
  const c1 = await counts();
  const grew = Object.keys(c1).filter((k) => c1[k] === (c0[k] || 0) + 1);
  assert.equal(grew.length, 1, 'one limb counts the new piece ' + JSON.stringify({ c0, c1 }));
  const first = await p.$eval('#pmLimbs .btn', (b) => ({ key: b.dataset.limb, primary: b.classList.contains('primary') }));
  assert.ok(first.primary && first.key === grew[0], 'the selected new piece\'s limb comes first ' + JSON.stringify(first));
  console.log('PASS t242 the sleeve canvas menu at six iPad sizes: words fit, limbs 44 pt, on screen, apart; the list counts afresh');
}
