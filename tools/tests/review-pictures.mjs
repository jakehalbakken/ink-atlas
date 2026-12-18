// Compare the actual pictures, including background ink in an approval close-up.
// A visible but unchecked tattoo must give the same pixels as a hidden one.
import assert from 'node:assert/strict';

export default async function (p) {
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async ({ files }) => {
      const doc = new DOMParser().parseFromString(await files[0].text(), 'text/html');
      window.shots.push([...doc.querySelectorAll('.body-view img, .pics img:not(.art)')].map(e => e.src));
    } });
    const ink = window.__ink, [a, b] = ink.state().tattoos;
    a.status = b.status = 'planned';
    a.hidden = b.hidden = false;
    b.pos = [...a.pos]; b.normal = [...a.normal]; b.width = a.width * 1.4;
    ink.commitTest();
  });
  async function capture(card, skipSecond) {
    const n = await p.evaluate(() => window.shots.length);
    await p.locator('#shareBtn').click();
    await p.locator(card).click();
    if (skipSecond) await p.locator('#reviewPieces label:last-child input').click();
    await p.locator('#reviewSend').click();
    await p.waitForFunction(n => window.shots.length > n, { timeout: 20000 }, n);
  }
  for (const card of ['#cPacket', '#cApprove']) {
    await p.evaluate(() => {
      window.shots = [];
      window.__ink.state().tattoos[1].hidden = false;
      window.__ink.commitTest();
    });
    await p.waitForFunction(() => window.__ink.shownIds().length === 2);
    await capture(card, false);
    await capture(card, true);
    assert.equal(await p.evaluate(() => window.__ink.shownIds().length), 2, 'original view restored');
    await p.evaluate(() => { window.__ink.state().tattoos[1].hidden = true; window.__ink.commitTest(); });
    await capture(card, false);
    const result = await p.evaluate(() => ({
      count: shots[1].length,
      sameAsHidden: shots[1].every((v, i) => v === shots[2][i]),
      differentWithBoth: shots[0][0] !== shots[1][0]
    }));
    assert.equal(result.count, card === '#cPacket' ? 4 : 1);
    assert(result.differentWithBoth, 'the overlapping tattoo affects the picture when selected');
    assert(result.sameAsHidden, 'the unchecked tattoo disappears from every picture');
  }
  console.log('PASS review pictures: overlapping ink stays out of the body views and close-up');
}
