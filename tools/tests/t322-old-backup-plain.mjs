// QA batch 140: opening a backup from the old Ink Atlas reads in everyday words. Its reader checks
// every part of the file and failed with code words: "Could not open that backup. Cannot safely map
// v47 tattoo Chest script." or "Not a v47 project." A good file said "Opened v47 project: 3 placed,
// 1 saved to place. Original source kept; some metadata is archive-only." Now a failure says what it
// means and the project stays exactly as it was, and a good file says how many tattoos are on the
// body and where the rest wait. The Saved artwork to place panel reads plainly too.
import assert from 'node:assert/strict';

const JARGON = /v47|rebuild|metadata|archive-only|source kept|placed, |deliberately|body position|imported project|invalid|identity|\.ink\.json/i;

export default async function (p) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  await p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false }); const old = URL.createObjectURL; window.savedJson = {}; URL.createObjectURL = function (blob) { if (blob.name?.endsWith('.json')) window.savedJson[blob.askedAs || blob.name] = blob.text(); return old.call(this, blob); }; });

  const label = await p.$eval('#cRestore', (b) => b.textContent);
  assert.doesNotMatch(label, JARGON, 'the Open a backup button reads plainly: ' + label);

  const tryOpen = (doc) => p.evaluate(async (doc) => {
    document.querySelector('#toast').textContent = '';
    await window.__ink.importBackup(JSON.stringify(doc));
    await new Promise((r) => setTimeout(r, 400));
    return document.querySelector('#toast').textContent.trim();
  }, doc);
  const picture = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 200; c.height = 120; const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(40, 30, 120, 60); return c.toDataURL('image/png'); });
  const studio = { id: 's', name: 'My tattoo plan', activeLayout: 'main', layouts: [{ id: 'main', name: 'Main', planned: [], order: [] }], artworks: [], groups: [], views: [], versions: [], boards: {}, marks: [] };
  const offBody = { format: 'ink-atlas-portable', project: { version: 1, skin: '#bb8f72', figure: 'male', measurements: { heightInches: 71 }, tattoos: [
    { id: 'a', name: 'Chest script', image: 'ink-atlas-image:0', aspect: 1.6, width: 0.15, rotation: 0, opacity: 0.88, status: 'existing', position: [8, 8, 8], normal: [0, 0, 1] }], studio }, assets: [picture] };

  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  const cases = [
    ['off the body', offBody, /^Could not open that backup\. Chest script sits where this body is shaped differently, so it could not be placed\. Your project is unchanged\.$/],
    ['a newer old-app file', { ...offBody, project: { ...offBody.project, version: 2 } }, /^Could not open that backup\. The file is from a version of the old Ink Atlas that this app cannot read\. Your project is unchanged\.$/],
    ['a missing picture', { ...offBody, project: { ...offBody.project, tattoos: [{ ...offBody.project.tattoos[0], image: 'ink-atlas-image:9999' }] } }, /^Could not open that backup\. (A tattoo’s picture is missing or is not a PNG, JPEG or WebP|Part of the file is damaged or was not saved by the old Ink Atlas)\. Your project is unchanged\.$/],
    ['a damaged part', { ...offBody, project: { ...offBody.project, studio: { ...studio, marks: [{ points: 'oops' }] } } }, /^Could not open that backup\. Part of the file is damaged or was not saved by the old Ink Atlas\. Your project is unchanged\.$/],
  ];
  for (const [what, doc, want] of cases) {
    const text = await tryOpen(doc);
    console.log(what + ':', text);
    assert.match(text, want, what);
    assert.doesNotMatch(text, JARGON, what + ' reads in everyday words');
    assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, what + ': the project is unchanged');
  }

  // a good file, made by the app's own Copy for the old Ink Atlas, with one piece that has no spot
  await p.click('#shareBtn'); await wait(300);
  await p.evaluate(() => { document.querySelector('#shMore').open = true; });
  await p.click('#cV47'); await p.waitForSelector('#v47Export');
  await p.evaluate(() => [...document.querySelectorAll('#v47Export button')].find((x) => x.textContent === 'Save the copy for the old app').click()); await wait(700);
  const portable = await p.evaluate(async () => JSON.parse(await window.savedJson['ink-atlas-v47-compatibility.ink.json']));
  await p.evaluate(() => [...document.querySelectorAll('#v47Export button')].find((x) => x.textContent === 'Done').click()); await wait(200);
  portable.project.tattoos.push({ ...portable.project.tattoos[0], id: 'wait-one', artworkId: 'wait-art', name: 'Waiting rose', position: null, normal: null, status: 'planned' });
  const placed = portable.project.tattoos.length - 1;
  const ok = await tryOpen(portable);
  console.log('good file:', ok);
  assert.match(ok, new RegExp(`^Opened [^:]+: ${placed} tattoo${placed === 1 ? '' : 's'} on the body, and 1 waiting in Plan under Saved artwork to place\\. The old file is kept as it was, so Share can save it again\\.`));
  assert.doesNotMatch(ok, JARGON, 'the opened line reads in everyday words');
  const s = await p.evaluate(() => { const s = window.__ink.state(); return { on: s.tattoos.length, waiting: s.unplacedTattoos.length }; });
  assert.deepEqual(s, { on: placed, waiting: 1 });

  await p.click('#projectsBtn'); await wait(300);
  const card = await p.$eval('#openUnplaced', (b) => (b.hidden ? '' : b.innerText));
  assert.doesNotMatch(card, JARGON, 'the Plan card reads plainly: ' + card);
  assert.match(card, /Saved artwork to place/);
  await p.click('#openUnplaced'); await wait(300);
  const sheet = await p.evaluate(() => { const d = [...document.querySelectorAll('.scrim[aria-label="Saved artwork to place"]')].pop(); return d ? d.innerText : ''; });
  console.log('panel:', sheet.replace(/\s+/g, ' '));
  assert.match(sheet, /These pieces had no spot on the body in the old Ink Atlas\. Tap one to put it in the middle of the view, then move it where you want it\./);
  assert.doesNotMatch(sheet, JARGON);
  const after = await p.evaluate(async () => {
    document.querySelector('#toast').textContent = '';
    [...document.querySelectorAll('.scrim button')].find((x) => x.textContent.startsWith('Place Waiting rose')).click();
    await new Promise((r) => setTimeout(r, 600));
    const s = window.__ink.state();
    return { text: document.querySelector('#toast').textContent.trim(), waiting: s.unplacedTattoos.length, on: !!s.tattoos.find((t) => t.id === 'wait-one' && t.pos) };
  });
  console.log('placed:', after.text);
  assert.equal(after.text, 'Placed in the middle of the view. Move and size it where you want it.');
  assert.deepEqual([after.waiting, after.on], [0, true]);
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t322 opening an old Ink Atlas backup reads in everyday words');
}
