// QA batch 83: in Measured wrap, a slider (the focal area width) is one undo step that puts back the value it had
// before the drag, a drag taken back for a scroll leaves no step, and the brush size (not part of the project) none.
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const fail = (m) => { throw new Error(m); };
  await p.evaluate(() => document.getElementById('planBtn')?.click()); await wait(300);
  await p.evaluate(() => document.getElementById('openWrap').click()); await wait(500);
  await p.evaluate(() => document.getElementById('wsStart').click()); await wait(700);
  await p.evaluate(() => document.querySelector('#wsTabs [data-step=design]').click()); await wait(600);
  const sliderOf = (word) => p.evaluate((word) => { const l = [...document.querySelectorAll('#wrapStudio label.f')].find((x) => x.textContent.includes(word) && x.querySelector('ink-slider')?.offsetParent); if (!l) return false; document.querySelectorAll('[data-zz]').forEach((e) => e.removeAttribute('data-zz')); l.querySelector('ink-slider').setAttribute('data-zz', '1'); return true; }, word);
  if (!await sliderOf('Focal area width')) fail('no focal area width slider on the design step');
  const st = () => p.evaluate(() => ({ s: JSON.stringify(window.__ink.state()), u: window.__ink.undoLen(), w: window.__ink.wrap().api.reg().focal?.w ?? null, redo: !document.querySelector('#redo').disabled }));
  const drag = (end, dx = 60) => p.evaluate((end, dx) => {
    const s = document.querySelector('[data-zz]'), th = s.querySelector('.sl-thumb').getBoundingClientRect(), x = th.left + th.width / 2, y = th.top + th.height / 2;
    const ev = (type, cx) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 13, pointerType: 'touch', clientX: cx, clientY: y, button: 0, isPrimary: true }));
    ev('pointerdown', x); ev('pointermove', x + dx / 2); ev('pointermove', x + dx); ev(end, x + dx);
  }, end, dx);
  const a = await st();
  await drag('pointerup'); await wait(700);
  const b = await st();
  if (b.u !== a.u + 1) fail('a focal width drag should be one undo step, got ' + (b.u - a.u));
  if (b.w === a.w) fail('the drag did not change the width');
  await p.evaluate(() => document.querySelector('#undo').click()); await wait(700);
  const c = await st();
  if (c.w !== a.w) fail(`Undo after a focal width drag should put back ${a.w}, got ${c.w}`);
  if (!c.redo) fail('no Redo after the undo');
  await sliderOf('Focal area width');
  await drag('pointercancel'); await wait(700);
  const d = await st();
  if (d.u !== c.u || !d.redo || d.w !== c.w || d.s !== c.s) fail('a focal width drag taken back for a scroll left a step or a change');
  if (errs.length) fail('page errors: ' + errs.join(' | '));
  console.log('Measured wrap slider: one step, Undo puts back the old value, a taken-back drag no step');
}
