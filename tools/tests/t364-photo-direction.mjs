// Correcting the direction of a photo must move the detected ink to that face
// of the body. Use the app's own off-centre Sunburst, as in t68.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const match = () => p.evaluate(() => window.__ink.bodyMatch());
  await p.evaluate(() => {
    const I = window.__ink, s = I.state();
    I.loadState({ ...s, tattoos: s.tattoos.filter((t) => /Sunburst/.test(t.name)) });
    Object.assign(I.goal, { theta: 0, phi: 1.55, roll: 0, tx: 0, ty: 1.12, tz: 0, r: 2.7 });
    Object.assign(I.cur, I.goal); I.redraw();
  });
  const style = await p.addStyleTag({ content: 'body *{visibility:hidden!important} #stage canvas{visibility:visible!important}' });
  await p.waitForFunction(() => window.__ink.settled()); await wait(600);
  const photo = await p.screenshot({ encoding: 'base64' });
  await style.evaluate((s) => s.remove());
  await p.evaluate(() => {
    const I = window.__ink; I.loadState({ ...I.state(), tattoos: [] });
  });
  const choose = async (v) => {
    await p.click('#bmView [data-v=' + v + ']');
    await p.waitForFunction((v) => window.__ink.bodyMatch().read.view === v, {}, v);
    const b = await match();
    assert.equal(b.ink?.view ?? null, v === 'side' ? null : v, 'ink follows ' + v);
    assert.equal(await p.$eval('#bmInk', (e) => e.hidden), v === 'side', 'only Front and Back offer ink');
    if (b.ink) {
      assert.equal(b.ink.mirror, false, 'a corrected direction starts unmirrored');
      assert.equal(await p.$eval('#bmMirror', (e) => e.hidden), v === 'back', 'only Front offers mirror');
    }
  };
  const tapBox = () => p.evaluate(() => {
    const [l, t, r, b] = window.__ink.bodyMatch().ink.pieces[0], c = document.querySelector('#bmPic'), rect = c.getBoundingClientRect();
    c.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: rect.left + (l + r) / 2 * rect.width / c.width, clientY: rect.top + (t + b) / 2 * rect.height / c.height }));
  });
  for (const [width, height, finalView] of [[1180, 820, 'back'], [820, 1180, 'front']]) {
    await p.setViewport({ width, height, deviceScaleFactor: 1 });
    await p.click('#bodyBtn'); await wait(250);
    await p.evaluate((data) => {
      const photo = new File([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], 'sample.png', { type: 'image/png' });
      const dt = new DataTransfer(); dt.items.add(photo);
      const input = document.querySelector('#bodyPhotoFile');
      input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true }));
    }, photo);
    await p.waitForFunction(() => { const b = window.__ink.bodyMatch(); return b.open && !b.busy; }, { timeout: 90000 });
    assert.equal((await match()).ink?.view, 'front', 'found ink on the chest sample');
    await p.click('#bmMirror'); assert.ok((await match()).ink.mirror);
    await tapBox();
    await choose('side');
    await choose('back');
    assert.ok(!(await match()).ink.on.includes(0), 'a box left out stays left out');
    await tapBox();
    if (finalView === 'front') await choose('front');
    await p.click('#bmInkAdd');
    await p.waitForFunction(() => !window.__ink.bodyMatch().open);
    const tattoos = await p.evaluate(() => window.__ink.state().tattoos);
    const sign = finalView === 'front' ? 1 : -1;
    assert.ok(tattoos.some((t) => t.status === 'existing' && t.normal[2] * sign > 0.5 && t.pos[0] * sign > 0.02), 'right of photo and on the ' + finalView);
    await p.click('#undo'); await wait(350);
    assert.equal(await p.evaluate(() => window.__ink.state().tattoos.length), 0, 'one undo removes the imported ink');
  }
  console.log('PASS photo direction, mirror, picks and undo in both iPad orientations');
}
