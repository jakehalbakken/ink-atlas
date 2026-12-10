import assert from 'node:assert/strict';
// QA batch 103: Layers and groups. Grouping tattoos under a new name, or taking them out of their group,
// no longer leaves the folder they came from empty in Layers; a name already used adds to that folder
// instead of making a second folder with the same name; the Layers panel's own Group never reuses a name.
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready && window.__ink.ready(), { timeout: 60000 }); await wait(800);
  const names = await p.evaluate(() => { const s = window.__ink.state(); while (s.tattoos.length < 3) { const c = JSON.parse(JSON.stringify(s.tattoos[0])); c.id = 'copy' + s.tattoos.length; c.name = 'Copy ' + s.tattoos.length; s.tattoos.push(c); } s.tattoos = s.tattoos.slice(0, 3); for (const t of s.tattoos) delete t.group; s.groups = []; window.__ink.commitTest(); return s.tattoos.map((t) => t.name); });
  assert.equal(names.length, 3, 'three tattoos to work with');
  await wait(600);
  const groups = () => p.evaluate(() => (window.__ink.state().groups || []).map((g) => [g.name, window.__ink.state().tattoos.filter((t) => t.group === g.id).length]));
  const tick = async (list) => { await p.click('[data-act=none]').catch(() => {}); for (const n of list) await p.click(`input[aria-label="Tick ${n}"]`); await wait(150); };
  const group = async (name) => { await p.click('#il-group-name', { clickCount: 3 }); await p.type('#il-group-name', name); await p.click('[data-act=group]'); await wait(); };
  await p.click('#projectsBtn'); await p.click('#openLayers'); await wait();

  await tick([names[0], names[1]]); await group('Arm');
  assert.deepEqual(await groups(), [['Arm', 2]], 'one folder with two tattoos');
  await tick([names[0], names[1]]); await group('Leg');
  console.log('after regrouping:', JSON.stringify(await groups()));
  assert.deepEqual(await groups(), [['Leg', 2]], 'the Arm folder they left is gone, not left empty');

  await tick([names[2]]); await group('leg');
  console.log('same name:', JSON.stringify(await groups()));
  assert.deepEqual(await groups(), [['Leg', 3]], 'a name already used adds to that folder');

  const len = await p.evaluate(() => window.__ink.undoLen());
  await tick([names[0], names[1], names[2]]); await p.click('[data-act=ungroup]'); await wait();
  assert.deepEqual(await groups(), [], 'taking every tattoo out of its folder leaves no empty folder');
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), len + 1, 'one Undo step');
  await p.click('[data-act=close]'); await wait();
  await p.click('#undo'); await wait();
  assert.deepEqual(await groups(), [['Leg', 3]], 'Undo puts the folder back with its tattoos');

  // the Layers panel's own Group: a free number even when Group 2 is taken
  await p.evaluate(() => { const s = window.__ink.state(); s.groups = [{ id: 'g2', name: 'Group 2' }]; s.tattoos.forEach((t, i) => { if (i === 0) t.group = 'g2'; else delete t.group; }); window.__ink.commitTest(); });
  await wait(500);
  if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }
  const ids = await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.id));
  await p.click('#ldSelect'); await wait(300);
  await p.click(`#ldList .ld-tat[data-id="${ids[1]}"]`); await wait(200);
  await p.click(`#ldList .ld-tat[data-id="${ids[2]}"]`); await wait(200);
  await p.click('#ldPickBar .ld-tiles button[aria-label="Group the 2"]'); await wait(400);
  console.log('panel Group with Group 2 taken:', JSON.stringify(await groups()));
  assert.deepEqual(await groups(), [['Group 2', 1], ['Group 3', 2]], 'a new folder with a free name, not a second Group 2');
  assert.deepEqual(errs, [], 'no page errors');
}
