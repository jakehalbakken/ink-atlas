// Show me on a box taller than its panel (QA batch 37). On an 11 inch iPad on its side the edit sheet
// under Layers is about 400 px tall and the Sittings box about 450, so Show me left the box's top
// half under the sheet's edge and its ring ran off the bottom of the screen. Checks at four iPad
// sizes: the box shows from its top, and the ring stays on screen, on the box.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  for (const [w, h] of [[1180, 820], [1133, 744], [1366, 1024], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await wait(900);
    await p.evaluate(() => document.querySelector('#doneBtn')?.click()); await p.keyboard.press('Escape'); await wait(200);
    if (await p.$eval('#newPop', (e) => e.hidden)) { await p.$eval('#newBtn', (e) => e.click()); await wait(250); }
    await p.$eval('#newList .newrow[data-feature="sittings"] .btn:not(.tick)', (e) => e.click()); await wait(1200);
    const m = await p.evaluate(() => {
      const n = document.querySelector('#sitBox'), c = document.querySelector('#pointRing');
      let sc = n.parentElement; for (; sc && sc !== document.body; sc = sc.parentElement) { const o = getComputedStyle(sc).overflowY; if (o === 'auto' || o === 'scroll') break; }
      const a = n.getBoundingClientRect(), b = c.getBoundingClientRect(), s = sc.getBoundingClientRect();
      return { hidden: c.hidden, box: [a.top, a.bottom, a.height], ring: [b.top, b.bottom, b.left, b.right], panel: [s.top, s.bottom], boxLR: [a.left, a.right] };
    });
    console.log(`${w}x${h}`, JSON.stringify(m));
    assert.equal(m.hidden, false, `${w}x${h}: the ring shows`);
    assert.ok(m.ring[0] >= 0 && m.ring[1] <= h + 0.5, `${w}x${h}: the ring stays on screen`);
    // A one-sitting piece has no Weeks between box (batch 152), so the box can now fit whole: then it only has to be in view.
    assert.ok(m.box[0] >= m.panel[0] - 0.5 && (m.box[0] <= m.panel[0] + 40 || m.box[1] <= m.panel[1] + 0.5), `${w}x${h}: the box shows from its top`);
    assert.ok(m.ring[0] <= m.box[0] + 0.5 && m.ring[2] <= m.boxLR[0] + 0.5 && m.ring[3] >= m.boxLR[1] - 0.5, `${w}x${h}: the ring is around the box's top and sides`);
    assert.ok(m.ring[1] - m.ring[0] >= Math.min(m.box[2], m.panel[1] - m.panel[0]) - 50, `${w}x${h}: the ring covers what shows of the box`);
  }
  console.log('PASS t214 Show me on a box taller than its panel');
}
