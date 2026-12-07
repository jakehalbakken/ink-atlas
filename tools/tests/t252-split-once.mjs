// Split a flash sheet only once (QA batch 70). A double tap on Split into N designs, or the toast's Split them
// followed by More controls' button while the designs were still being added, split the sheet twice: eight
// tattoos from a sheet of four, and one Undo left half of them behind. Now a second tap while a split is
// running does nothing, the sheet gives exactly one tattoo per design, and one Undo puts the sheet back.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const url = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 1000; c.height = 800; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1000, 800); g.fillStyle = '#111'; g.fillRect(100, 100, 200, 200); g.beginPath(); g.arc(700, 200, 110, 0, Math.PI * 2); g.fill(); g.fillRect(100, 500, 260, 160); g.beginPath(); g.moveTo(700, 480); g.lineTo(830, 720); g.lineTo(570, 720); g.closePath(); g.fill(); return c.toDataURL('image/png'); });
  const file = join(tmpdir(), 'split-once.png'); writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  const before = await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
  for (const how of ['double tap', 'toast then button']) {
    await (await p.$('#file')).uploadFile(file);
    await p.waitForFunction((n) => window.__ink.state().tattoos.length === n + 1, { timeout: 20000 }, before.length);
    const sheet = await p.evaluate(() => window.__ink.state().tattoos.at(-1).id);
    await p.evaluate(() => { document.querySelector('#editorAdvanced').open = true; });
    await p.waitForFunction(() => window.__ink.flashShown() === 4, { timeout: 10000 });
    await p.waitForFunction(() => !document.querySelector('#toast').hidden && /separate designs/.test(document.querySelector('#toast').textContent), { timeout: 10000 });
    const u0 = await p.evaluate(() => window.__ink.undoLen());
    if (how === 'double tap') await p.evaluate(() => { const b = document.querySelector('#bSplit'); b.click(); setTimeout(() => b.click(), 60); });
    else await p.evaluate(() => { document.querySelector('#toast button').click(); setTimeout(() => document.querySelector('#bSplit').click(), 60); });
    await p.waitForFunction((id) => !window.__ink.state().tattoos.some((t) => t.id === id), { timeout: 20000 }, sheet);
    await wait(2500);
    const names = await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
    assert.deepEqual(names, [...before, 'split-once 1', 'split-once 2', 'split-once 3', 'split-once 4'], `${how}: one tattoo per design, split once`);
    assert.equal(await p.evaluate(() => window.__ink.undoLen()), u0 + 1, `${how}: one undo step`);
    await p.evaluate(() => document.querySelector('#undo').click()); await wait(800);
    const back = await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
    assert.deepEqual(back, [...before, 'split-once'], `${how}: one Undo puts the sheet back`);
    // and the split still works on its own afterwards
    await p.evaluate(() => window.__ink.splitFlash(window.__ink.state().tattoos.at(-1).id)); await wait(1500);
    assert.equal(await p.evaluate(() => window.__ink.state().tattoos.length), before.length + 4, `${how}: a later split still works`);
    await p.evaluate(() => document.querySelector('#undo').click()); await wait(600);
    await p.evaluate(() => document.querySelector('#undo').click()); await wait(800); // take the sheet off again
    assert.deepEqual(await p.evaluate(() => window.__ink.state().tattoos.map((t) => t.name)), before, `${how}: back to the start`);
  }
  assert.deepEqual(errs, [], 'no page errors');
}
