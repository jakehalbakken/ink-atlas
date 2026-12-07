// A double tap on Save while the share sheet is opening shares once (QA batch 72). The browser refuses
// a second share sheet with InvalidStateError, and that used to fall through to a download, so one
// double tap gave the share sheet and a second numbered file. Now the second tap does nothing, and the
// number moves on by one. Plan as a message works the same way. A closed preview lets go of its picture.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.evaluate(() => {
    window.shares = []; window.downloads = []; let open = false;
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => {
      if (open) { const e = new Error('An earlier share has not yet completed.'); e.name = 'InvalidStateError'; throw e; }
      open = true; window.shares.push(d.files ? d.files[0].name : 'text');
      await new Promise((r) => setTimeout(r, 600)); open = false;
    } });
    const old = URL.createObjectURL; URL.createObjectURL = function (b) { if (b && b.name) window.downloads.push(b.name); return old.call(this, b); };
  });
  await p.evaluate(() => { document.querySelector('#share').hidden = false; document.querySelector('#cView').click(); });
  await p.waitForFunction(() => !document.querySelector('#preview').hidden); await wait(300);
  const nameLine = () => p.$eval('#pvName', (e) => e.textContent.replace(/^Saves as /, ''));
  const first = await nameLine();
  // a double tap
  await p.evaluate(() => { const b = document.querySelector('#pvSave'); b.click(); setTimeout(() => b.click(), 80); });
  await wait(1500);
  assert.deepEqual(await p.evaluate(() => window.shares), [first], 'one share sheet');
  assert.deepEqual(await p.evaluate(() => window.downloads), [], 'and no download beside it');
  const second = await nameLine();
  assert.notEqual(second, first, 'the name moves on');
  assert.match(await p.$eval('#toast', (e) => e.textContent), /^Shared /, 'says it was shared');
  // a later tap shares the next number
  await p.evaluate(() => document.querySelector('#pvSave').click()); await wait(1200);
  assert.deepEqual(await p.evaluate(() => window.shares), [first, second], 'a later tap shares again, with the next number');
  assert.deepEqual(await p.evaluate(() => window.downloads), [], 'still no download');
  // Plan as a message: a double tap opens one share sheet and copies nothing beside it
  await p.evaluate(() => document.querySelector('#preview [data-close]')?.click()); await wait(300);
  assert.equal(await p.evaluate(() => document.querySelector('#pvImg').getAttribute('src')), null, 'the closed preview lets its picture go');
  // a new picture still shows, and Escape lets it go too
  await p.evaluate(() => { document.querySelector('#share').hidden = false; document.querySelector('#cView').click(); });
  await p.waitForFunction(() => !document.querySelector('#preview').hidden && document.querySelector('#pvImg').complete && document.querySelector('#pvImg').naturalWidth > 0, { timeout: 30000 });
  await p.keyboard.press('Escape'); await wait(300);
  assert.equal(await p.evaluate(() => document.querySelector('#preview').hidden && document.querySelector('#pvImg').getAttribute('src')), null, 'Escape lets it go');
  await p.evaluate(() => { const st = window.__ink.state(); st.tattoos.forEach((t) => { t.status = 'planned'; }); window.__ink.commitTest(); });
  await p.evaluate(() => { window.copied = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.copied.push(t); } } }); });
  await p.evaluate(() => { document.querySelector('#share').hidden = false; const b = document.querySelector('#cMessage'); b.click(); setTimeout(() => b.click(), 80); });
  await wait(1500);
  assert.deepEqual(await p.evaluate(() => window.shares.slice(2)), ['text'], 'one share sheet for the plan');
  assert.deepEqual(await p.evaluate(() => window.copied), [], 'nothing copied beside it');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('share once ok');
}
