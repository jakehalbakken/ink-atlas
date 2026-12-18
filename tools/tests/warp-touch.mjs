// A picture with two inked strips has bare skin between them, inside the grid.
// Pinching should move the view even if a finger starts on a strip or a dot.
import assert from 'node:assert/strict';

export default async function (p) {
  const c = await p.target().createCDPSession();
  const touch = (type, ...points) => c.send('Input.dispatchTouchEvent', {
    type, touchPoints: points.map(({ x, y }, id) => ({ x, y, id })),
  });
  const state = () => p.evaluate(() => {
    const ink = window.__ink, t = ink.state().tattoos.at(-1);
    return { tattoo: t, undo: ink.undoLen(), view: { ...ink.goal } };
  });
  const drag = async (a, b) => {
    await touch('touchStart', a);
    if (b) await touch('touchStart', a, b);
    for (let i = 1; i <= 5; i++) {
      const next = [{ x: a.x + i * 6, y: a.y + i * 2 }];
      if (b) next.push({ x: b.x - i * 3, y: b.y + i * 2 });
      await touch('touchMove', ...next);
    }
    await touch('touchEnd');
    await p.waitForFunction(() => window.__ink.settled());
  };
  await p.setViewport({ width: 1180, height: 820, hasTouch: true });
  await p.waitForFunction(() => window.__ink?.ready());
  await p.evaluate(async () => {
    const ink = window.__ink, art = document.createElement('canvas');
    art.width = art.height = 300;
    const g = art.getContext('2d');
    g.fillRect(0, 0, 90, 300);
    g.fillRect(210, 0, 90, 300);
    const t = await ink.addArt(art.toDataURL(), 'Two strips', { ...ink.surfaceAt([0, 1.25, 2], [0, 0, -1]), width: 0.09 });
    ink.select(t.id);
    ink.commitTest();
    document.querySelector('#bWarp').click();
  });

  for (const [width, height] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width, height, hasTouch: true });
    const aim = async () => {
      await p.evaluate(() => {
        const ink = window.__ink, t = ink.state().tattoos.at(-1);
        ink.aim(t.pos, 0.34, Math.atan2(t.normal[0], t.normal[2]), Math.acos(t.normal[1]));
      });
      await p.waitForFunction(() => window.__ink.settled());
      await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    };
    await aim();
    const [clear, ink, dot] = await p.evaluate(() => {
      const api = window.__ink;
      return [[0.5, 0.5], [0.16, 0.5], [1/3, 1/3]].map(([u, v]) => {
        const { x, y } = api.warpSpot(api.selected(), u, v);
        return { x, y, target: document.elementFromPoint(x, y)?.tagName };
      });
    });
    assert.deepEqual([clear.target, ink.target, dot.target], ['CANVAS', 'CANVAS', 'BUTTON']);
    await touch('touchStart', { x: 50, y: height / 2 });
    await touch('touchEnd');
    assert.ok(await p.evaluate(() => window.__ink.warpPanel().isOpen()), 'a tap away keeps the grid open');
    for (const [a, b, label] of [[clear, null, 'a gap'], [clear, ink, 'second on ink'], [ink, clear, 'first on ink'], [dot, ink, 'first on a dot'], [ink, dot, 'second on a dot']]) {
      await aim();
      const before = await state();
      await drag(a, b);
      const after = await state();
      assert.deepEqual(after.tattoo, before.tattoo, label + ' leaves the tattoo alone');
      assert.equal(after.undo, before.undo, label + ' makes no undo step');
      assert.notEqual(after.view[b ? 'r' : 'theta'], before.view[b ? 'r' : 'theta'], label + ' changes the view');
      if (b) assert.notEqual(after.view.ty, before.view.ty, label + ' pans the view');
    }
    await aim();
    const before = await state();
    await drag(ink);
    const after = await state();
    assert.notDeepEqual(after.tattoo.pos, before.tattoo.pos, 'dragging the ink still moves it');
    assert.equal(after.undo, before.undo + 1);
    await p.click('#undo');
    await p.waitForFunction(pos => JSON.stringify(window.__ink.state().tattoos.at(-1).pos) === pos, {}, JSON.stringify(before.tattoo.pos));
    console.log('PASS Bend and warp touch at', width, height);
  }
}
