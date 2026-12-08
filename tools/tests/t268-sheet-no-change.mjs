// A tap that changes nothing in Layers and groups or in Artist notes takes no undo step (QA batch 84).
// Show on lines that already show, Ungroup on lines in no group, ink strength set to what it is, and
// Save on a note that was not edited each took an empty undo step and wiped Redo. Real changes are still one step each.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1500);
  const S = () => p.evaluate(() => window.__ink.state());
  const steps = () => p.evaluate(() => window.__ink.undoLen());
  const canRedo = () => p.evaluate(() => !document.querySelector('#redo').disabled);
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await click('#ldToggle'); await wait(400); }
  assert.ok((await S()).tattoos.length >= 2, 'two tattoos');
  assert.ok((await S()).tattoos.every((t) => !t.hidden && !t.group), 'all showing, none grouped');
  await click('#ldSelect'); await wait(300);
  await p.evaluate(() => [...document.querySelectorAll('#ldPickBar button')].find((b) => b.textContent === 'Pick all').click()); await wait(300);
  // a real change, undone, so Redo is there
  await p.evaluate(() => document.querySelector('#ldPickBar .ld-tiles button[aria-label^="Hide the"]').click()); await wait(400);
  await click('#undo'); await wait(500);
  assert.ok(await canRedo(), 'Redo is there');
  await p.evaluate(() => document.querySelector('#ldPickBar .ld-tiles button[aria-label^="More for the"]').click()); await wait(500);
  assert.ok(await p.$('#ink-layers'), 'Layers and groups open');
  const act = (a) => p.evaluate((a) => document.querySelector(`#ink-layers [data-act="${a}"]`).click(), a);
  const s0 = await steps();
  for (const a of ['show', 'ungroup']) {
    await act(a); await wait(400);
    assert.equal(await steps(), s0, `${a} on lines it would not change takes no step`);
    assert.ok(await canRedo(), `Redo kept after ${a}`);
  }
  const op = Math.round(((await S()).tattoos[0].opacity ?? 1) * 100);
  if ((await S()).tattoos.every((t) => Math.round((t.opacity ?? 1) * 100) === op)) {
    await p.evaluate((v) => { document.querySelector('#il-opacity').value = String(v); }, op);
    await act('opacity'); await wait(400);
    assert.equal(await steps(), s0, 'ink strength set to what it is takes no step');
    assert.ok(await canRedo(), 'Redo kept after ink strength');
  }
  // a real change is still one step
  await act('hide'); await wait(400);
  assert.equal(await steps(), s0 + 1, 'Hide is one step');
  assert.ok((await S()).tattoos.every((t) => t.hidden), 'hidden');
  await act('show'); await wait(400);
  assert.equal(await steps(), s0 + 2, 'Show after Hide is one step');
  await p.keyboard.press('Escape'); await wait(400);
  assert.ok(!(await p.$('#ink-layers')), 'closed');
  await click('#ldSelect'); await wait(300);

  // Artist notes: Save on a note that was not edited
  await p.evaluate(() => { const b = document.querySelector('#openNotes'); b.click(); }); await wait(900);
  assert.ok(await p.$('#ink-body-notes'), 'Artist notes open');
  const nact = (a) => p.evaluate((a) => document.querySelector(`#ink-body-notes [data-act="${a}"]`).click(), a);
  await nact('new'); await wait(200);
  await p.evaluate(() => { document.querySelector('#ibn-text').value = 'Shade lightly near the elbow'; });
  const n0 = await steps();
  await nact('save'); await wait(400);
  assert.equal(await steps(), n0 + 1, 'a new note is one step');
  await click('#undo'); await wait(400); await click('#redo'); await wait(400);
  assert.ok(!(await canRedo()), 'nothing to redo now');
  await click('#undo'); await wait(400);
  assert.ok(await canRedo(), 'Redo is there again');
  await click('#redo'); await wait(400);
  // make a Redo to keep: a second note, undone
  await nact('new'); await wait(200);
  await p.evaluate(() => { document.querySelector('#ibn-text').value = 'Second note'; });
  await nact('save'); await wait(400);
  await click('#undo'); await wait(400);
  assert.ok(await canRedo(), 'Redo is there');
  const n1 = await steps();
  await p.evaluate(() => [...document.querySelectorAll('#ink-body-notes .ibn-note')].find((b) => b.textContent.includes('Shade lightly')).click()); await wait(300);
  await nact('save'); await wait(400);
  assert.equal(await steps(), n1, 'Save on an unedited note takes no step');
  assert.ok(await canRedo(), 'Redo kept after saving an unedited note');
  assert.equal((await S()).notes.filter((n) => n.text === 'Shade lightly near the elbow').length, 1, 'the note is still there once');
  // an edit is one step
  await p.evaluate(() => [...document.querySelectorAll('#ink-body-notes .ibn-note')].find((b) => b.textContent.includes('Shade lightly')).click()); await wait(300);
  await p.evaluate(() => { document.querySelector('#ibn-text').value = 'Shade lightly near the inner elbow'; });
  await nact('save'); await wait(400);
  assert.equal(await steps(), n1 + 1, 'an edit is one step');
  assert.ok((await S()).notes.some((n) => n.text === 'Shade lightly near the inner elbow'), 'edited');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('sheet no change ok');
}
