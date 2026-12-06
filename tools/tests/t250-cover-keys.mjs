// A full-screen view owns the keyboard (QA batch 68). Before, with Real size on screen, the Stencil,
// Ink check or Try on up, the arrows, [ ], - and =, Delete and Cmd+Z still moved, sized, removed or undid
// the selected tattoo hidden behind it, / opened Find out of sight under it, and Escape over the stencil
// or Ink check let go of the tattoo behind instead of closing them. Now nothing reaches the body behind,
// Escape closes the view on top and the tattoo stays selected, and once it is closed every key works again.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  p.on('dialog', (d) => d.dismiss().catch(() => {}));
  const look = () => p.evaluate(() => JSON.stringify(window.__ink.state().tattoos.map((t) => [t.id, t.pos, t.rot, t.width])));
  for (const [w, h] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 });
    if (w === 1180) { await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500); } else await wait(800);
    const tid = await p.evaluate(() => window.__ink.state().tattoos[0].id);
    for (const [name, btn, root] of [['Real size', '#bRealSize', '#realSize'], ['Stencil', '#bStencil', '#stencil'], ['Ink check', '#bInkCheck', '#inkCheck'], ['Try on', '#bTryOn', '#tryOn']]) {
      const at = `${w}x${h} ${name}`;
      await p.evaluate((id) => window.__ink.select(id), tid); await wait(500);
      const before = await look(), count = await p.evaluate(() => window.__ink.state().tattoos.length);
      await p.evaluate((s) => document.querySelector(s).click(), btn); await wait(1500);
      assert.ok(await p.evaluate((s) => !document.querySelector(s).hidden, root), `${at}: opens`);
      for (const k of ['ArrowLeft', 'ArrowUp', ']', '=', '-', 'Delete']) { await p.keyboard.press(k); await wait(150); }
      await p.keyboard.down('Meta'); await p.keyboard.press('z'); await p.keyboard.press('d'); await p.keyboard.press('k'); await p.keyboard.up('Meta'); await wait(300);
      await p.keyboard.press('/'); await wait(300);
      assert.equal(await look(), before, `${at}: no key moved, sized, undid or removed the tattoo behind it`);
      assert.equal(await p.evaluate(() => window.__ink.state().tattoos.length), count, `${at}: nothing duplicated or removed`);
      assert.ok(await p.evaluate(() => document.querySelector('#findPop').hidden), `${at}: Find did not open out of sight`);
      assert.ok(await p.evaluate((s) => !document.querySelector(s).hidden, root), `${at}: still up`);
      await p.keyboard.press('Escape'); await wait(500);
      assert.ok(await p.evaluate((s) => document.querySelector(s).hidden, root), `${at}: Escape closes it`);
      assert.equal(await p.evaluate(() => window.__ink.selected()), tid, `${at}: the tattoo is still selected`);
      // and once it is closed the keys work on the body again
      await p.keyboard.press(']'); await wait(300);
      assert.notEqual(await look(), before, `${at}: ] turns the tattoo again once it is closed`);
      await p.keyboard.down('Meta'); await p.keyboard.press('z'); await p.keyboard.up('Meta'); await wait(400);
      assert.equal(await look(), before, `${at}: Cmd+Z undoes it again`);
    }
    // over At the shop: Escape closes Real size and the stencil above it and leaves the shop up
    await p.evaluate(() => window.__ink.select(null)); await wait(300);
    const shopBtn = await p.evaluate(() => !!document.querySelector('#cShop'));
    if (shopBtn) {
      await p.evaluate(() => document.querySelector('#cShop').click()); await wait(1500);
      const shopUp = await p.evaluate(() => !document.querySelector('#shop').hidden); console.log(`${w}x${h} shop up: ${shopUp}`);
      if (shopUp) {
        for (const [b, r] of [['#spReal', '#realSize'], ['#spStencil', '#stencil']]) {
          await p.evaluate((s) => document.querySelector(s).click(), b); await wait(1200);
          assert.ok(await p.evaluate((s) => !document.querySelector(s).hidden, r), `${w}x${h} ${r} over the shop`);
          await p.keyboard.press('Escape'); await wait(500);
          assert.ok(await p.evaluate((s) => document.querySelector(s).hidden, r), `${w}x${h}: Escape closes ${r} over the shop`);
          assert.ok(await p.evaluate(() => !document.querySelector('#shop').hidden), `${w}x${h}: the shop stays up under ${r}`);
        }
        await p.keyboard.press('Escape'); await wait(500);
        assert.ok(await p.evaluate(() => document.querySelector('#shop').hidden), `${w}x${h}: a second Escape closes the shop`);
      }
    }
  }
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS t250 full-screen views keep the keys: Real size, Stencil, Ink check and Try on');
}
