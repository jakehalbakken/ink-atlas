// Measured wrap's Quick screen, Dec 13: a file that can't be used said so in the browser's own
// words ("That picture could not be used: not a picture", or a reader's error). Now it names
// what could not happen, then a plain reason and what to do, and nothing on the project changes.
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
export default async function (p) {
  const wait = (n) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos));
  await p.evaluate(() => window.__ink.wrap().open()); await wait(400);
  await p.evaluate(() => document.getElementById('wsStart').click()); await wait(500);
  const regBefore = await p.evaluate(() => JSON.stringify(window.__ink.wrap().api.reg()));
  const dir = mkdtempSync(join(tmpdir(), 't319-'));
  const bad = join(dir, 'Cactus.png'); writeFileSync(bad, 'this is a note, not a picture');
  const badPsd = join(dir, 'Ankle wrap.psd'); writeFileSync(badPsd, Buffer.from('8BPS this file was cut short'));
  const JARGON = /:\s|not a picture|decod|TypeError|RangeError|undefined|DataView|offset|bounds|\.js|Error/;
  const toastAfter = async (inputId, file) => {
    await p.evaluate(() => { const t = document.querySelector('#toast'); t.textContent = ''; t.hidden = true; });
    const inp = await p.$('#' + inputId); await inp.uploadFile(file);
    await p.waitForFunction(() => { const t = document.querySelector('#toast'); return !t.hidden && t.textContent.length > 10; }, { timeout: 15000 });
    await wait(200);
    return p.$eval('#toast', (e) => (e.querySelector('span,.msg,p')?.textContent || e.firstChild?.textContent || e.textContent));
  };
  let t = await toastAfter('wqPhotoFile', bad);
  assert.equal(t, 'That picture could not be opened.', 'a picture that will not open says so plainly');
  assert.ok(!JARGON.test(t), 'no browser words: ' + t);
  t = await toastAfter('wqBackFile', badPsd);
  assert.equal(t, 'That file could not be read. The file looks damaged or is not the right kind. Save it again and try once more.', 'names what failed, then why and what to do');
  assert.ok(!JARGON.test(t), 'no browser words: ' + t);
  assert.ok(/[.]$/.test(t.trim()), 'whole sentence: ' + t);
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.wrap().api.reg())), regBefore, 'the wrap is unchanged');
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state().tattoos)), before, 'tattoos unchanged');
  assert.deepEqual(errs, [], 'no page errors');
  await p.screenshot({ path: 'shots/t319-wrap-plain-why.png' });
  console.log('t319: ok');
}
