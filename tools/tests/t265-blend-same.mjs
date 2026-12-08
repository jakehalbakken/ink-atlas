// QA batch 83: in Blend and colour, tapping the blend mode already in use, or a colour slider drag the iPad
// takes back for a scroll, leaves no Undo step and keeps Redo; picking another mode is still one step.
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const fail = (m) => { throw new Error(m); };
  const id = await p.evaluate(() => { const t = window.__ink.state().tattoos.find((q) => !q.locked && q.status !== 'existing') || window.__ink.state().tattoos[0]; t.locked = false; return t.id; });
  await p.evaluate((id) => window.__ink.select(id), id); await wait(400);
  const st = () => p.evaluate(() => ({ s: JSON.stringify(window.__ink.state()), u: window.__ink.undoLen(), redo: !document.querySelector('#redo').disabled }));
  const makeRedo = async () => { await p.evaluate((id) => { const t = window.__ink.state().tattoos.find((q) => q.id === id); const n = document.querySelector('#name'); n.value = (t.name || 'x') + ' 2'; n.dispatchEvent(new Event('change')); }, id); await wait(200); await p.evaluate(() => document.querySelector('#undo').click()); await wait(400); };
  await p.evaluate(() => document.querySelector('#bLook').click()); await wait(700);
  if (await p.evaluate(() => !document.querySelector('#inkLook .lk-mode'))) fail('Blend and colour did not open');
  await makeRedo();
  const a = await st(); if (!a.redo) fail('no redo to start with');
  // the mode in use, tapped again
  await p.evaluate(() => document.querySelector('#inkLook .lk-mode[aria-pressed=true]').click()); await wait(500);
  const b = await st();
  if (b.u !== a.u) fail('tapping the blend mode in use added an undo step');
  if (!b.redo) fail('tapping the blend mode in use cleared Redo');
  if (b.s !== a.s) fail('tapping the blend mode in use changed the project');
  // a Hue drag taken back for a scroll
  await p.evaluate(() => {
    const s = document.querySelector('#inkLook ink-slider'), th = s.querySelector('.sl-thumb').getBoundingClientRect(), x = th.left + th.width / 2, y = th.top + th.height / 2;
    const ev = (type, cx) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', clientX: cx, clientY: y, button: 0, isPrimary: true }));
    ev('pointerdown', x); ev('pointermove', x + 30); ev('pointermove', x + 60); ev('pointercancel', x + 60);
  }); await wait(500);
  const c = await st();
  if (c.u !== a.u || !c.redo || c.s !== a.s) fail('a colour slider drag taken back for a scroll left an undo step or a change');
  // another mode is one step
  await p.evaluate(() => document.querySelector('#inkLook .lk-mode[aria-pressed=false]').click()); await wait(500);
  const d = await st();
  if (d.u !== a.u + 1 || d.s === a.s) fail('picking another blend mode should be one step');
  if (errs.length) fail('page errors: ' + errs.join(' | '));
  console.log('blend mode in use and a taken-back colour drag: no step, Redo kept');
}
