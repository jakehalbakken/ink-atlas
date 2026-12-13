// QA batch 138: a photo or a scan that can't be used says why in everyday words. A file named
// like a photo that is not one, and a 3D scan cut short, used to put the browser's own words on
// screen ("The source image cannot be decoded.", "Offset is outside the bounds of the DataView").
// On a photo of me, Match photos of me and Bring in a 3D scan now say the file looks damaged or is
// not the right kind and what to do. Nothing in the project changes.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const JARGON = /decod|DataView|offset|bounds|TypeError|RangeError|EncodingError|undefined|null|\.js\b|Error\b/i;
const FILE = 'The file looks damaged or is not the right kind. Save it again and try once more.';

export default async function (p) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  fs.mkdirSync('shots', { recursive: true });
  fs.writeFileSync('shots/t320-not-a-photo.jpg', 'These are my notes, not a photo.\n');
  // a GLB header that promises more than the file holds
  const glb = Buffer.alloc(40); glb.write('glTF', 0, 'latin1'); glb.writeUInt32LE(2, 4); glb.writeUInt32LE(4000, 8); glb.writeUInt32LE(3000, 12); glb.write('JSON', 16, 'latin1');
  fs.writeFileSync('shots/t320-cut-short.glb', glb);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos.map((t) => [t.id, t.pos, t.w])));
  const plain = (what, s) => { assert.doesNotMatch(s, JARGON, what + ' reads in everyday words: ' + s); };

  // On a photo of me
  await p.click('#lookBtn'); await wait(250);
  const [chooser] = await Promise.all([p.waitForFileChooser({ timeout: 5000 }).catch(() => null), p.click('#onPhotoBtn')]);
  if (chooser) await chooser.cancel();
  await (await p.$('#opFile')).uploadFile('shots/t320-not-a-photo.jpg');
  await p.waitForFunction(() => { const s = window.__ink.onPhoto(); return s.photos.length === 1 && (s.photos[0].fit || s.photos[0].error) && document.querySelector('#opBusy').hidden; }, { timeout: 60000 });
  const op = await p.$eval('#opText', (e) => e.textContent.trim());
  console.log('On a photo of me:', op);
  plain('On a photo of me', op);
  assert.equal(op, FILE);
  await p.keyboard.press('Escape'); await wait(400);

  // Match photos of me
  await (await p.$('#bodyPhotoFile')).uploadFile('shots/t320-not-a-photo.jpg');
  await p.waitForFunction(() => { const t = document.querySelector('#bmText'); return t && t.textContent && !/Reading|Looking|Finding/i.test(t.textContent); }, { timeout: 60000 });
  const bm = await p.$eval('#bmText', (e) => e.textContent.trim());
  console.log('Match photos of me:', bm);
  plain('Match photos of me', bm);
  assert.equal(bm, FILE);
  await p.keyboard.press('Escape'); await wait(400);

  // Bring in a 3D scan
  await (await p.$('#scanFile')).uploadFile('shots/t320-cut-short.glb');
  await p.waitForFunction(() => document.querySelector('.scan-busy') && document.querySelector('.scan-busy').classList.contains('err'), { timeout: 60000 });
  const sc = await p.$eval('#scanMsg', (e) => e.textContent.trim());
  console.log('Bring in a 3D scan:', sc);
  plain('Bring in a 3D scan', sc);
  assert.equal(sc, 'That scan file could not be read. Try exporting it again as GLB.');

  const after = await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos.map((t) => [t.id, t.pos, t.w])));
  assert.equal(after, before, 'no tattoo changed');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t320 a photo or scan that cannot be used says why in everyday words');
}
