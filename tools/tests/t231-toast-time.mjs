// Messages stay up long enough to read (2026-12-01 QA): an 18-word message, such as the one after
// Ask for approval, used to go in 5.2 seconds like a one-word one. Now a message gets about 200
// words a minute plus a moment to notice it, more with a button, never less than asked, at most
// 16 seconds. Checks the timing, then the real Ask for approval message on screen at 1180x820.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const tt = await p.evaluate(() => ({
    short: window.__ink.toastTime('Saved.'),
    long: window.__ink.toastTime('Send it to your artist or client. When they reply, copy it and tap Bring in answers in Share.'),
    withBtn: window.__ink.toastTime('Send it to your artist or client. When they reply, copy it and tap Bring in answers in Share.', 'Undo'),
    huge: window.__ink.toastTime('x'.repeat(2000)),
    asked: window.__ink.toastTime('Looking for 2 pictures.', null, 60000),
  }));
  assert.equal(tt.short, 5200, 'a short message keeps its 5.2 seconds');
  assert.ok(tt.long >= 5800 && tt.long > tt.short, 'a long message stays longer: ' + tt.long);
  assert.ok(tt.withBtn > tt.long, 'a button adds time');
  assert.equal(tt.huge, 16000, 'never more than 16 seconds');
  assert.equal(tt.asked, 60000, 'never less than the caller asked');
  // the real message after Ask for approval
  await p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false }); window.saved = {}; const old = URL.createObjectURL; URL.createObjectURL = function (blob) { if (blob.name) window.saved[blob.askedAs || blob.name] = blob.text(); return old.call(this, blob); }; });
  await p.evaluate(() => { for (const t of window.__ink.state().tattoos) { t.status = 'planned'; t.hidden = false; } window.__ink.commitTest(); }); await wait(300);
  await p.click('#shareBtn'); await wait(300);
  await p.click('#cApprove');
  await p.evaluate(() => { HTMLAnchorElement.prototype.click = () => {}; });
  await p.locator('#reviewSend').click();
  await p.waitForFunction(() => !document.querySelector('#toast').hidden && /Bring in answers/.test(document.querySelector('#toast').textContent), { timeout: 60000 });
  const t0 = Date.now();
  const words = await p.$eval('#toast', (e) => e.textContent.trim().split(/\s+/).length);
  assert.ok(words >= 15, 'the approval message is a long one: ' + words + ' words');
  await wait(6200);
  assert.ok(await p.$eval('#toast', (e) => !e.hidden && /Bring in answers/.test(e.textContent)), 'still up after 6.2 seconds');
  await p.waitForFunction(() => document.querySelector('#toast').hidden, { timeout: 12000 });
  assert.ok(Date.now() - t0 < 16500, 'and gone by 16 seconds');
  console.log('ok t231 toast time: a long message stays up long enough to read, short ones keep 5.2 s, a button adds time, capped at 16 s');
}
