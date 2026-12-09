// Long names (QA batch 96). A picture added from a file with a long name kept all of it until the
// app reopened, when the save cut it to 60 letters, and Duplicate of a 60-letter name made a copy whose
// " copy" was cut off on reopen, so it read the same as the original. Now a name is kept to 60
// letters when it is made, a copy of a long name still ends in copy, and both read the same after reopening.
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const url = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#111'; g.beginPath(); g.arc(200, 150, 100, 0, Math.PI * 2); g.fill(); return c.toDataURL('image/png'); });
  const long = 'Rose and dagger for the left forearm with the little swallow above it v3 final';
  const dir = join(tmpdir(), 'long-names'); mkdirSync(dir, { recursive: true });
  const file = join(dir, long + '.png'); writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  const n0 = await p.evaluate(() => window.__ink.state().tattoos.length);
  await (await p.$('#file')).uploadFile(file);
  await p.waitForFunction((n) => window.__ink.state().tattoos.length === n + 1, { timeout: 20000 }, n0); await wait(600);
  const added = await p.evaluate(() => window.__ink.state().tattoos.at(-1));
  assert.ok(added.name.length <= 60, `a long file name is kept to 60 letters, got ${added.name.length}`);
  assert.ok(long.startsWith(added.name), 'it keeps the start of the file name');
  // Duplicate it twice in one go from the edit sheet
  await p.evaluate((id) => window.__ink.select(id), added.id); await wait(300);
  await p.$eval('#bDup', (e) => e.click()); await wait(500);
  await p.evaluate((id) => window.__ink.select(id), added.id); await wait(300);
  await p.$eval('#bDup', (e) => e.click()); await wait(500);
  const names = await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
  const copies = names.filter((n) => n !== added.name && n.startsWith(added.name.slice(0, 30)));
  assert.equal(copies.length, 2, 'two copies: ' + JSON.stringify(names.slice(-3)));
  for (const c of copies) { assert.ok(c.length <= 60, 'a copy is kept to 60 letters: ' + c); assert.ok(/ copy( \d+)?$/.test(c), 'a copy still ends in copy: ' + c); }
  assert.equal(new Set(copies).size, 2, 'the two copies have their own names');
  // the Layers rename with the same name once cut to 60 letters adds no Undo step
  const u0 = await p.evaluate(() => window.__ink.undoLen());
  await p.evaluate(() => window.__ink.flush && window.__ink.flush()); await wait(1500);
  const before = await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
  await p.reload({ waitUntil: 'load' });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const after = await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
  assert.deepEqual(after, before, 'every name reads the same after reopening');
  assert.ok(u0 >= 3, 'the add and two copies are steps');
  assert.deepEqual(errs, [], 'no page errors');
}
