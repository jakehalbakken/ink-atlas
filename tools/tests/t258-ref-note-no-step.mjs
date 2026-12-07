// A reference note that changes nothing takes no undo step (QA batch 76). A space typed at the end of a
// picture's note on the reference board, then a tap away, used to add an undo step that changed nothing and
// wiped Redo. Now the note stays as it was and Redo is kept; a real change is still one step.
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.evaluate(() => document.querySelector('#ldList .ld-tat').click()); await wait(600);
  const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#e8d8c8'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#7a1f2b'; g.beginPath(); g.arc(160, 100, 70, 0, 7); g.fill(); return c.toDataURL('image/png').split(',')[1]; });
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 't258-')), 'ref.png'); fs.writeFileSync(file, Buffer.from(png, 'base64'));
  await p.evaluate(() => document.querySelector('#bRefs').click()); await wait(400);
  assert.equal((await p.evaluate(() => window.__ink.refs())).open, true, 'the board opens');
  await (await p.$('#refsFile')).uploadFile(file);
  await p.waitForFunction(() => window.__ink.refs().tiles === 1, { timeout: 15000 });
  await p.evaluate(() => document.querySelector('.refTile').click()); await wait(300);
  const setNote = (v) => p.evaluate((v) => { const n = document.querySelector('#refText'); n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const steps = () => p.evaluate(() => window.__ink.undoLen());
  const note = () => p.evaluate(() => window.__ink.state().refs[0].note || '');
  const canRedo = () => p.evaluate(() => !document.querySelector('#redo').disabled);
  // a real note is one step; Undo then leaves something to Redo
  await setNote('Line weight'); await wait(300);
  assert.equal(await note(), 'Line weight', 'note kept');
  await setNote('Line weight, darker'); await wait(300);
  assert.equal(await note(), 'Line weight, darker', 'note changed');
  await p.evaluate(() => document.querySelector('#undo').click()); await wait(500);
  assert.equal(await note(), 'Line weight', 'Undo puts the note back');
  assert.ok(await canRedo(), 'Redo is there');
  const s0 = await steps();
  // a space at the end changes nothing: no step, Redo kept
  await setNote('Line weight   '); await wait(300);
  assert.equal(await steps(), s0, 'no undo step for the same note');
  assert.ok(await canRedo(), 'Redo is kept');
  assert.equal(await p.$eval('#refText', (e) => e.value), 'Line weight', 'the box shows the note as it is');
  await p.evaluate(() => document.querySelector('#redo').click()); await wait(500);
  assert.equal(await note(), 'Line weight, darker', 'Redo brings the change back');
  // clearing it is a real change and still one step
  const s1 = await steps();
  await setNote(''); await wait(300);
  assert.equal(await note(), '', 'cleared'); assert.equal(await steps(), s1 + 1, 'clearing is one step');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('ref note no step ok');
}
