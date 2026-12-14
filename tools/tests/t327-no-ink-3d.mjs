// t327 The 3D body says when no tattoos are showing (QA batch 145): with every tattoo hidden, Share > 3D body for
// Procreate and 3D model for computer apps used to say "Painting your tattoos onto the skin" and then save the
// plain body. Now they say the file is the plain body (or the body with your paint), the same words the 3D body
// with each tattoo separate already used. With a tattoo showing, the usual words stay. The project is unchanged.
import assert from 'node:assert/strict';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export default async function (p) {
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => !!document.querySelector('#toast') && !!window.__ink, { timeout: 60000 });
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false });
    window.__toasts = [];
    const t = document.querySelector('#toast');
    new MutationObserver(() => { const s = t.textContent.trim(); if (s && window.__toasts[window.__toasts.length - 1] !== s) window.__toasts.push(s); }).observe(t, { childList: true, subtree: true, characterData: true });
    const s = structuredClone(window.__ink.state()); s.tattoos.forEach((x) => { x.hidden = true; }); delete s.paint; window.__ink.loadState(s);
  });
  await wait(600);
  const n = await p.evaluate(() => window.__ink.state().tattoos.length);
  assert.ok(n >= 1, 'the project has tattoos to hide');
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));

  async function run(open, button) {
    await p.evaluate(() => { window.__toasts.length = 0; window.__lastPainted = null; });
    await p.click('#shareBtn'); await wait(300);
    if (open) await p.evaluate(() => { document.querySelector('#shMore').open = true; });
    await p.click(button);
    await p.waitForFunction(() => !!window.__lastPainted, { timeout: 120000 });
    await wait(300);
    return p.evaluate(() => window.__toasts.slice());
  }

  const usdz = await run(false, '#cUsdz');
  assert.ok(usdz.some((s) => /No tattoos showing, so this is the plain body\./.test(s)), `3D body for Procreate says it is the plain body: ${JSON.stringify(usdz)}`);
  assert.ok(!usdz.some((s) => /Painting your tattoos/.test(s)), 'it does not say it is painting tattoos on');
  assert.equal(await p.evaluate(() => window.__lastPainted.inked), 0, 'and the file has no ink');

  const obj = await run(true, '#cObjBaked');
  assert.ok(obj.some((s) => /No tattoos showing, so this is the plain body\./.test(s)), `3D model for computer apps says it is the plain body: ${JSON.stringify(obj)}`);
  assert.ok(!obj.some((s) => /Painting your tattoos/.test(s)), 'it does not say it is painting tattoos on');

  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, 'the project is unchanged');

  // with a tattoo showing, the usual words stay
  await p.evaluate(() => { const s = structuredClone(window.__ink.state()); s.tattoos[0].hidden = false; window.__ink.loadState(s); });
  await wait(800);
  const shown = await run(false, '#cUsdz');
  assert.ok(shown.some((s) => /Making the 3D body for Procreate/.test(s)), `with a tattoo showing it says it is making the 3D body: ${JSON.stringify(shown)}`);
  assert.ok(!shown.some((s) => /No tattoos showing/.test(s)), 'and not that none are showing');
  assert.ok(await p.evaluate(() => window.__lastPainted.inked) >= 1, 'and the file has the ink');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t327 3D body says when no tattoos are showing, usual words with ink, project unchanged');
}
