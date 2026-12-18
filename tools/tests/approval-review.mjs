// Approval review with more than one page of pieces, a cancelled native share and
// a project edit while the review is open. Only synthetic art, no downloads or sends.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (ms = 250) => new Promise(r => setTimeout(r, ms));
  const click = async selector => { await p.click(selector); await wait(); };
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.waitForFunction(() => window.__ink?.ready());
  const ids = await p.evaluate(async () => {
    window.attempts = 0;
    window.downloads = 0;
    window.cancelNext = true;
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async ({ files }) => {
      window.attempts++;
      if (window.cancelNext) {
        window.cancelNext = false;
        throw new DOMException('Cancelled by the user', 'AbortError');
      }
      window.approvalFile = await files[0].text();
    } });
    const originalClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.download) { window.downloads++; return; }
      return originalClick.call(this);
    };
    const ink = window.__ink, s = ink.state(), template = s.tattoos[0];
    s.tattoos = Array.from({ length: 21 }, (_, i) => ({
      ...structuredClone(template), id: 'art-' + (i + 1), name: 'Design ' + String(i + 1).padStart(2, '0'),
      status: 'planned', hidden: false
    }));
    const comment = (id, text, tattooId) => ({
      id, text, tattooId, by: 'Tester', pin: { tri: 1, w: [.2, .3, .5] },
      replies: [{ id: id + '-reply', by: 'Artist', text: text + ' reply' }]
    });
    s.notes = [
      comment('c1', 'Excluded comment', 'art-1'),
      comment('c2', 'Included comment', 'art-21'),
      comment('c3', 'General comment'),
      { ...comment('c4', 'Resolved comment', 'art-21'), done: true }
    ];
    ink.commitTest();
    await ink.flush();
    return s.tattoos.map(t => t.id);
  });
  const handoffs = () => p.evaluate(() => ({
    attempts: window.attempts, downloads: window.downloads, asks: window.__ink.state().asks || []
  }));
  const checked = () => p.$$eval('#reviewPieces input', boxes => boxes.map(b => b.checked));
  const review = async () => {
    if (await p.$eval('#share', e => e.hidden)) await click('#shareBtn');
    await click('#cApprove');
    await p.waitForSelector('#reviewSend', { visible: true, timeout: 5000 });
    assert.equal(await p.$eval('#reviewComments', e => e.checked), false, 'comments start off');
    if (await p.$eval('#reviewCloseUps', e => e.checked)) await click('#reviewCloseUps');
    assert.equal(await p.$eval('#reviewCloseUps', e => e.checked), false, 'no body pictures requested');
  };
  const first = '#reviewPieces label:first-child input';
  const last = '#reviewPieces label:last-child input';
  const initial = await handoffs();
  assert.equal(initial.asks.length, 0);

  // A cancelled share never creates an approval record or falls through to a download.
  await review();
  assert.deepEqual(await checked(), ids.map((_, i) => i < 20), 'all 21 offered, first 20 selected');
  assert.equal(await p.$eval(last, e => e.disabled), true, 'the cap prevents a 21st selection');
  await click('#reviewSend');
  await p.waitForFunction(() => window.attempts === 1, { timeout: 15000 });
  await wait();
  assert.deepEqual(await handoffs(), { ...initial, attempts: 1 }, 'no approval or download on native cancel');

  await p.setViewport({ width: 820, height: 1180, deviceScaleFactor: 1 });
  await wait(600);
  await review();
  await click(first);
  assert.equal(await p.$eval(last, e => e.disabled), false, 'unchecking one makes room for another');
  await click(last);
  assert.deepEqual(await checked(), ids.map((_, i) => i !== 0), 'the last tattoo replaces the first');
  assert.equal(await p.$eval(first, e => e.disabled), true, 'cap still holds after replacement');
  await click('#reviewComments');
  assert.equal(await p.$eval('#reviewPlan', e => e.checked), false, 'whole-plan comments need a separate choice');
  await click('#reviewPlan');
  await click('#reviewSend');
  await p.waitForFunction(() => window.approvalFile && window.__ink.state().asks?.length, { timeout: 15000 });
  const saved = await handoffs();
  assert.equal(saved.attempts, 2);
  assert.equal(saved.downloads, 0);
  assert.equal(saved.asks.length, 1);
  assert.deepEqual(saved.asks[0].ids, ids.slice(1), 'reply IDs match exactly the 20 selected pieces, in order');
  const result = await p.evaluate(() => {
    const html = window.approvalFile, doc = new DOMParser().parseFromString(html, 'text/html');
    const cards = [...doc.querySelectorAll('section.card')];
    return {
      names: cards.map(c => c.querySelector('h2').lastChild.textContent.trim()),
      closeUps: doc.querySelectorAll('.pics img:not(.art)').length,
      excluded: /Excluded comment|Resolved comment|Design 01/.test(html),
      linked: cards.at(-1)?.querySelector('.notes')?.textContent,
      general: doc.querySelector('.general')?.textContent
    };
  });
  assert.deepEqual(result.names, ids.slice(1).map((_, i) => 'Design ' + String(i + 2).padStart(2, '0')));
  assert.equal(result.closeUps, 0, 'no close-ups in the actual page');
  assert.equal(result.excluded, false, 'omitted and resolved comments stay off the whole page');
  assert.match(result.linked, /Included comment reply/);
  assert.match(result.general, /General comment reply/);
  assert.doesNotMatch(result.general, /Included comment/);

  // Simulate a collaborator hiding a selected piece. Sending fewer pieces silently
  // would also invalidate the review, so require another explicit confirmation.
  await review();
  await p.evaluate(() => {
    const ink = window.__ink;
    ink.state().tattoos[0].hidden = true;
    ink.commitTest();
  });
  await click('#reviewSend');
  await wait(750);
  assert.deepEqual(await handoffs(), saved, 'an out-of-date review cannot send or record anything');
  if (await p.$eval('#shareReview', e => !e.hidden)) await click('#reviewCancel');
  await review();
  assert.deepEqual(await checked(), Array(20).fill(true), 'fresh review excludes the newly hidden piece');
  assert.equal(await p.$eval('#reviewPieces', e => e.innerText.includes('Design 01')), false);
  await click('#reviewCancel');
  assert.deepEqual(await handoffs(), saved);
  assert.deepEqual(errors, []);
  console.log('PASS approval review: cap, selected IDs, comments, native cancel and changes during review');
}
