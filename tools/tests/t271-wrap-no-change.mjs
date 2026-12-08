// QA batch 87: in Measured wrap, a tap that leaves the project as it was takes no undo step and keeps Redo:
// the side the cut already runs on, the way the length was already measured, the focal direction already picked.
// A real change is still one step each.
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const fail = (m) => { throw new Error(m); };
  await p.evaluate(() => document.getElementById('planBtn')?.click()); await wait(300);
  await p.evaluate(() => document.getElementById('openWrap').click()); await wait(500);
  await p.evaluate(() => document.getElementById('wsStart').click()); await wait(700);
  const tab = async (k) => { await p.evaluate((k) => document.querySelector(`#wsTabs [data-step=${k}]`).click(), k); await wait(600); };
  const st = () => p.evaluate(() => ({ s: JSON.stringify(window.__ink.state()), u: window.__ink.undoLen(), redo: !document.querySelector('#redo').disabled }));
  // tap the button in a choice row (the row that holds a button with this text) whose text is `label`
  const pick = (rowHas, label) => p.evaluate((rowHas, label) => {
    const seg = [...document.querySelectorAll('#wrapStudio .seg')].find((s) => s.offsetParent && [...s.querySelectorAll('button')].some((b) => b.textContent === rowHas));
    const b = seg && [...seg.querySelectorAll('button')].find((x) => x.textContent === label);
    if (!b) return null; const was = b.getAttribute('aria-pressed'); b.click(); return was;
  }, rowHas, label);
  const pressed = (rowHas) => p.evaluate((rowHas) => {
    const seg = [...document.querySelectorAll('#wrapStudio .seg')].find((s) => s.offsetParent && [...s.querySelectorAll('button')].some((b) => b.textContent === rowHas));
    return seg && [...seg.querySelectorAll('button')].find((b) => b.getAttribute('aria-pressed') === 'true')?.textContent;
  }, rowHas);
  const undo = async () => { await p.evaluate(() => document.querySelector('#undo').click()); await wait(700); };

  await tab('measure');
  for (const [row, other] of [['Inside', null], ['Along the skin', 'Straight up']]) {
    const cur = await pressed(row);
    if (!cur) fail(`no picked choice in the ${row} row`);
    const alt = other && cur !== other ? other : (await p.evaluate((row) => [...[...document.querySelectorAll('#wrapStudio .seg')].find((s) => s.offsetParent && [...s.querySelectorAll('button')].some((b) => b.textContent === row)).querySelectorAll('button')].find((b) => b.getAttribute('aria-pressed') !== 'true').textContent, row));
    // a real change, undone, so Redo is there
    const a = await st();
    if (await pick(row, alt) === null) fail(`no ${alt} button`); await wait(600);
    const b = await st();
    if (b.u !== a.u + 1) fail(`${alt} in the ${row} row should be one undo step, got ${b.u - a.u}`);
    await undo();
    const c = await st();
    if (!c.redo) fail(`no Redo after undoing ${alt}`);
    if (c.s !== a.s) fail(`Undo did not put back ${cur}`);
    // the choice already picked, tapped again
    if (await pick(row, cur) !== 'true') fail(`${cur} should be the picked choice`); await wait(600);
    const d = await st();
    if (d.u !== c.u) fail(`${cur} tapped again in the ${row} row took an undo step`);
    if (!d.redo) fail(`${cur} tapped again in the ${row} row wiped Redo`);
    if (d.s !== c.s) fail(`${cur} tapped again changed the project`);
    // Redo still brings the real change back
    await p.evaluate(() => document.querySelector('#redo').click()); await wait(700);
    if ((await st()).s !== b.s) fail(`Redo did not bring back ${alt}`);
    await undo();
  }

  // the design step's focal direction
  await tab('design');
  const cur = await pressed('Front inside');
  if (!cur) fail('no focal direction picked');
  const c0 = await st();
  if (await pick('Front inside', cur) !== 'true') fail('focal direction should be picked'); await wait(600);
  const c1 = await st();
  if (c1.u !== c0.u || c1.s !== c0.s) fail('the focal direction already picked, tapped again, took a step or changed the project');
  if (c1.redo !== c0.redo) fail('the focal direction tapped again changed Redo');
  const alt = cur === 'Front' ? 'Front inside' : 'Front';
  await pick('Front inside', alt); await wait(600);
  if ((await st()).u !== c0.u + 1) fail('a new focal direction should be one undo step');

  // works at iPad portrait too
  await p.setViewport({ width: 820, height: 1180, deviceScaleFactor: 1 }); await wait(800);
  await tab('measure');
  const e0 = await st(); const sc = await pressed('Inside');
  await pick('Inside', sc); await wait(600);
  const e1 = await st();
  if (e1.u !== e0.u || e1.s !== e0.s) fail('portrait: the cut side tapped again took a step');
  if (errs.length) fail('page errors: ' + errs.join(' | '));
  console.log('Measured wrap no-change taps: no step, Redo kept; real changes one step each');
}
