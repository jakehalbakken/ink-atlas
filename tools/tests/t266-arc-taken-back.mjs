// QA batch 83: in Bend and warp, an Arc drag the iPad takes back for a scroll leaves no Undo step and keeps Redo;
// a real Arc pull is still one step.
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const fail = (m) => { throw new Error(m); };
  const id = await p.evaluate(() => { const t = window.__ink.state().tattoos.find((q) => q.status !== 'existing') || window.__ink.state().tattoos[0]; t.locked = false; t.status = 'planned'; t.hidden = false; return t.id; });
  await p.evaluate((id) => window.__ink.select(id), id); await wait(400);
  const st = () => p.evaluate(() => ({ s: JSON.stringify(window.__ink.state()), u: window.__ink.undoLen(), redo: !document.querySelector('#redo').disabled }));
  await p.evaluate((id) => { const t = window.__ink.state().tattoos.find((q) => q.id === id); const n = document.querySelector('#name'); n.value = (t.name || 'x') + ' 2'; n.dispatchEvent(new Event('change')); }, id); await wait(200);
  await p.evaluate(() => document.querySelector('#undo').click()); await wait(400);
  await p.evaluate(() => document.querySelector('#bWarp').click()); await wait(800);
  await p.evaluate(() => document.querySelector('[data-wmode=arc]')?.click()); await wait(400);
  if (await p.evaluate(() => !document.querySelector('#warpArc')?.offsetParent)) fail('Arc slider not on screen');
  const a = await st(); if (!a.redo) fail('no redo to start with');
  const drag = (end) => p.evaluate((end) => {
    const s = document.querySelector('#warpArc'), th = s.querySelector('.sl-thumb').getBoundingClientRect(), x = th.left + th.width / 2, y = th.top + th.height / 2;
    const ev = (type, cx) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 11, pointerType: 'touch', clientX: cx, clientY: y, button: 0, isPrimary: true }));
    ev('pointerdown', x); ev('pointermove', x + 30); ev('pointermove', x + 60); ev(end, x + 60);
  }, end);
  await drag('pointercancel'); await wait(600);
  const b = await st();
  if (b.u !== a.u) fail('an Arc drag taken back for a scroll added an undo step');
  if (!b.redo) fail('an Arc drag taken back for a scroll cleared Redo');
  if (b.s !== a.s) fail('an Arc drag taken back for a scroll changed the project');
  await drag('pointerup'); await wait(600);
  const c = await st();
  if (c.u !== a.u + 1 || c.s === a.s) fail('a real Arc pull should be one step');
  if (errs.length) fail('page errors: ' + errs.join(' | '));
  console.log('Arc drag taken back: no step, Redo kept; a real pull one step');
}
