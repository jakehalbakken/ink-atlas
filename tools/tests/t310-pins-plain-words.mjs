// Pins and drawing on the body in plain words (QA batch 128). Its tips read "legacy mark(s)
// unavailable on this mesh; retained", "Approximate mesh-edge surface route", "Cyan line follows
// mesh edges", "Pin removed locally. Save notes to keep this change" (the button reads Save notes
// and drawing) and "Tap again to clear drawings locally". Now every tip uses everyday words and
// names the button that keeps the change.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 600) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  const jargon = /mesh|legacy|retained|locally|route|chord|surface gap|unavailable|cyan|\(s\)|single-finger/i;
  const read = () => p.evaluate(() => {
    const h = document.querySelector('#ink-body-tools');
    return { status: h.querySelector('.bt-status').textContent, count: h.querySelector('.bt-drawing-count').textContent, measure: h.querySelector('.bt-measure').textContent, save: h.querySelector('[data-save]').textContent.trim() };
  });
  const seen = [];
  const note = async () => { const r = await read(); seen.push(r.status, r.count, r.measure); return r; };
  await p.click('#projectsBtn'); await wait(300); await p.click('#openBodyTools'); await wait(1200);
  const r = await p.$eval('#ink-body-tools .bt-stage', (e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
  // Drawing: the count line explains how to draw.
  await p.click('#ink-body-tools [data-mode=drawing]'); await wait(300);
  let s = await note();
  assert.match(s.count, /^0 of 180 drawing marks\./, 'the count reads in words: ' + s.count);
  assert.match(s.count, /Drag with one finger or the Pencil to draw/, 'the count says how to draw: ' + s.count);
  // Pin: placing and removing a pin name the real Save button.
  await p.click('#ink-body-tools [data-mode=pin]'); await wait(300);
  await p.mouse.click(r.x + r.w * 0.5, r.y + r.h * 0.38); await wait(500);
  s = await note();
  assert.match(s.status, /Pin placed\./, 'a pin is placed: ' + s.status);
  assert.ok(s.status.includes(s.save), 'placing a pin names the Save button, ' + s.save + ': ' + s.status);
  await p.click('#ink-body-tools [data-delete]'); await wait(300);
  s = await note();
  assert.match(s.status, /^Pin removed\./, 'removing a pin says so: ' + s.status);
  assert.ok(s.status.includes(s.save), 'removing a pin names the Save button: ' + s.status);
  // Measure: the rough length along the skin in plain words.
  await p.click('#ink-body-tools [data-mode=measure]'); await wait(300);
  await p.mouse.click(r.x + r.w * 0.5, r.y + r.h * 0.38); await p.mouse.click(r.x + r.w * 0.5, r.y + r.h * 0.46); await wait(800);
  s = await note();
  assert.match(s.measure, /Straight-line distance: [\d.]+ cm/, 'the straight line is measured: ' + s.measure);
  assert.match(s.measure, /Rough length along the skin: [\d.]+ cm|^Straight-line distance[^.]*\.\d*[^.]*\.$/, 'the skin length reads in plain words: ' + s.measure);
  assert.match(s.status, /follows the skin|only the straight line shows/, 'the tip under it is plain: ' + s.status);
  // Clearing drawings asks once in plain words.
  await p.click('#ink-body-tools [data-clear-drawings]'); await wait(300);
  s = await note();
  assert.match(s.status, /^Tap again to clear the drawings\. Pins stay/, 'clearing asks once in plain words: ' + s.status);
  await p.click('#ink-body-tools [data-clear-drawings]'); await wait(300);
  s = await note();
  assert.ok(s.status.startsWith('Drawings cleared.') && s.status.includes(s.save), 'clearing names the Save button: ' + s.status);
  const bad = seen.filter((t) => jargon.test(t));
  assert.deepEqual(bad, [], 'no technical words on the screen');
  await p.click('#ink-body-tools [data-close]'); await wait(600);
  assert.equal(await p.evaluate(() => !!document.querySelector('#ink-body-tools')), false, 'Cancel closes it');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t310 Pins and drawing on the body speaks in plain words and names the Save button');
}
