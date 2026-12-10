import assert from 'node:assert/strict';
// QA batch 104: removing the last tattoo in a folder (the bin, or Select > Delete in the Layers panel),
// or taking it out of its group in Layers and groups, takes the emptied folder away too, as one Undo
// step that brings the folder back; a folder that still holds tattoos stays.
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready && window.__ink.ready(), { timeout: 60000 }); await wait(800);
  const setup = () => p.evaluate(() => {
    const s = window.__ink.state(); while (s.tattoos.length < 4) { const c = JSON.parse(JSON.stringify(s.tattoos[0])); c.id = 'copy' + s.tattoos.length; c.name = 'Copy ' + s.tattoos.length; s.tattoos.push(c); }
    s.tattoos = s.tattoos.slice(0, 4); s.tattoos.forEach((t, i) => { t.locked = false; t.status = 'planned'; t.hidden = false; t.group = i === 0 ? 'gA' : i < 3 ? 'gB' : undefined; if (!t.group) delete t.group; });
    s.groups = [{ id: 'gA', name: 'Arm' }, { id: 'gB', name: 'Leg' }]; window.__ink.commitTest(); return s.tattoos.map((t) => t.id);
  });
  const groups = () => p.evaluate(() => (window.__ink.state().groups || []).map((g) => [g.name, window.__ink.state().tattoos.filter((t) => t.group === g.id).length]));
  const undoLen = () => p.evaluate(() => window.__ink.undoLen());
  let ids = await setup(); await wait(600);
  if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }

  // the bin on the only tattoo in Arm
  await p.click(`#ldList .ld-tat[data-id="${ids[0]}"]`); await wait(400);
  let len = await undoLen();
  await p.click('#bDelTop'); await wait(500);
  console.log('after the bin:', JSON.stringify(await groups()));
  assert.deepEqual(await groups(), [['Leg', 2]], 'the Arm folder goes with its last tattoo');
  assert.equal(await undoLen(), len + 1, 'one Undo step');
  assert.equal(await p.evaluate(() => document.querySelectorAll('#ldList [data-group="gA"]').length), 0, 'no empty Arm folder in Layers');
  await p.click('#undo'); await wait(500);
  assert.deepEqual(await groups(), [['Arm', 1], ['Leg', 2]], 'Undo brings the folder back with its tattoo');

  // Select > Delete on one of the two in Leg: Leg stays
  await p.click('#ldSelect'); await wait(300);
  await p.click(`#ldList .ld-tat[data-id="${ids[1]}"]`); await wait(200);
  await p.click('#ldPickBar .ld-tiles button[aria-label="Delete the 1"]').catch(async () => { await p.evaluate(() => [...document.querySelectorAll('#ldPickBar .ld-tiles button')].find((b) => /^Delete/.test(b.getAttribute('aria-label') || '')).click()); });
  await wait(500);
  console.log('after deleting one of two:', JSON.stringify(await groups()));
  assert.deepEqual(await groups(), [['Arm', 1], ['Leg', 1]], 'a folder that still holds a tattoo stays');
  await p.click('#undo'); await wait(500);

  // Select > Delete on both in Leg: Leg goes, one step
  ids = await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.id));
  if (!(await p.evaluate(() => !!document.querySelector('#ldPickBar') && !document.querySelector('#ldPickBar').hidden))) { await p.click('#ldSelect'); await wait(300); }
  await p.evaluate(() => { for (const b of document.querySelectorAll('#ldList .ld-tat.picked')) b.click(); }); await wait(200);
  await p.click(`#ldList .ld-tat[data-id="${ids[1]}"]`); await wait(200);
  await p.click(`#ldList .ld-tat[data-id="${ids[2]}"]`); await wait(200);
  len = await undoLen();
  await p.click('#ldPickBar .ld-tiles button[aria-label="Delete the 2"]'); await wait(500);
  console.log('after deleting both:', JSON.stringify(await groups()));
  assert.deepEqual(await groups(), [['Arm', 1]], 'the Leg folder goes with its last two tattoos');
  assert.equal(await undoLen(), len + 1, 'one Undo step');
  await p.click('#undo'); await wait(500);
  assert.deepEqual(await groups(), [['Arm', 1], ['Leg', 2]], 'Undo brings Leg back');
  await p.keyboard.press('Escape'); await wait(300);

  // Layers and groups: Take out of group on the only tattoo in Arm
  const armName = await p.evaluate(() => window.__ink.state().tattoos.find((t) => t.group === 'gA').name);
  await p.click('#projectsBtn'); await p.click('#openLayers'); await wait();
  await p.click(`#ink-layers button[aria-label="More for ${armName}"]`); await wait(300);
  len = await undoLen();
  await p.evaluate(() => [...document.querySelectorAll('#ink-layers .il-acts button')].find((b) => b.textContent === 'Take out of group').click()); await wait(500);
  console.log('after Take out of group:', JSON.stringify(await groups()));
  assert.deepEqual(await groups(), [['Leg', 2]], 'Arm goes when its last tattoo is taken out');
  assert.equal(await undoLen(), len + 1, 'one Undo step');
  assert.deepEqual(errs, [], 'no page errors');
}
