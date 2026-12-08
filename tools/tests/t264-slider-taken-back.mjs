// QA batch 82: a slider drag the iPad takes back (it became a scroll), or one that ends where it started,
// leaves no Undo step, keeps Redo and puts the tattoo or body back exactly; a real drag is still one step.
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const fail = (m) => { throw new Error(m); };
  const id = await p.evaluate(() => window.__ink.state().tattoos[0].id);
  await p.evaluate((id) => window.__ink.select(id), id); await wait(500);
  const st = () => p.evaluate(() => ({ s: JSON.stringify(window.__ink.state()), u: window.__ink.undoLen(), redo: !document.querySelector('#redo').disabled }));
  // a step to undo, so Redo is there
  const makeRedo = async () => { await p.evaluate(() => { const t = window.__ink.state().tattoos[0]; document.querySelector('#name').value = (t.name || 'x') + ' 2'; document.querySelector('#name').dispatchEvent(new Event('change')); }); await wait(200); await p.evaluate(() => document.querySelector('#undo').click()); await wait(400); };
  // pointer gesture on a slider: down at the thumb, move dx, then 'cancel', or 'up' after moving back by back px
  const gesture = (sel, dx, end, back = 0) => p.evaluate((sel, dx, end, back) => {
    const s = document.querySelector(sel), th = s.querySelector('.sl-thumb').getBoundingClientRect(), x = th.left + th.width / 2, y = th.top + th.height / 2;
    const ev = (type, cx) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', clientX: cx, clientY: y, button: 0, isPrimary: true }));
    ev('pointerdown', x); ev('pointermove', x + dx / 2); ev('pointermove', x + dx);
    if (back) { ev('pointermove', x + dx - back); }
    ev(end === 'cancel' ? 'pointercancel' : 'pointerup', x + dx - back);
  }, sel, dx, end, back);
  const check = async (label, sel, stepped = false) => {
    await makeRedo(); const a = await st(); if (!a.redo) fail(label + ': no redo to start with');
    await gesture(sel, 60, 'cancel'); await wait(600);
    const b = await st();
    if (b.u !== a.u) fail(label + ': a drag taken back for a scroll added an undo step');
    if (!b.redo) fail(label + ': a drag taken back for a scroll cleared Redo');
    if (b.s !== a.s) fail(label + ': a drag taken back for a scroll did not put everything back');
    if (stepped) { // a slider that moves in whole steps can be dragged back onto where it started
      await gesture(sel, 60, 'up', 60); await wait(600);
      const c = await st();
      if (c.u !== a.u || !c.redo || c.s !== a.s) fail(label + ': a drag that ended where it started left an undo step or a change');
    }
    await gesture(sel, 60, 'up'); await wait(600);
    const d = await st();
    if (d.u !== a.u + 1) fail(label + ': a real drag should be one undo step, got ' + (d.u - a.u));
    if (d.s === a.s) fail(label + ': a real drag changed nothing');
    await p.evaluate(() => document.querySelector('#undo').click()); await wait(500);
  };
  await check('size', '#rSize');
  await check('turn', '#rTurn');
  await p.evaluate(() => document.querySelector('#bodyBtn').click()); await wait(600);
  await p.evaluate((id) => window.__ink.select(id), id); await wait(300);
  if (await p.evaluate(() => !document.querySelector('#rWeight')?.offsetParent)) { await p.evaluate(() => document.querySelector('#bodyBtn').click()); await wait(600); }
  await check('weight', '#rWeight');
  await check('height', '#rHeight', true);
  if (errs.length) fail('page errors: ' + errs.join(' | '));
  console.log('slider taken back: no step, Redo kept, exact; real drags one step each');
}
