// Only work the user chose may leave the project. Capture the actual HTML in memory.
// Both the original file and the current artwork are distinct, even on the hidden piece.
import assert from 'node:assert/strict';

export default async function (p) {
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));
  const click = async (selector) => { await p.click(selector); await wait(); };
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
  await p.waitForFunction(() => window.__ink?.ready());
  await p.evaluate(() => document.querySelector('#coachOk')?.click());
  const visibleId = await p.evaluate(async () => {
    window.files = [];
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async ({ files }) => {
      window.files.push(await files[0].text());
    } });
    const ink = window.__ink, s = ink.state(), [a, b] = s.tattoos;
    // Give each sample an independent, recognisable original without changing the current file.
    async function original(t, width) {
      const c = document.createElement('canvas');
      c.width = width; c.height = 60;
      c.getContext('2d').fillRect(3, 4, width - 7, 31);
      const source = await ink.addArt(c.toDataURL(), 'Source', t);
      s.artworks[t.artworkId].source = source.img;
      s.tattoos.pop();
      delete s.artworks[source.artworkId];
      return source.img;
    }
    window.testArt = { original: await original(a, 91), secret: await original(b, 103), hidden: b.img };
    Object.assign(a, { name: 'Wide sun', hidden: false, status: 'planned', width: 0.115, aspect: 1,
      warp: { n: 3, p: [-.25,0,.5,0,1.25,0, -.25,.5,.5,.5,1.25,.5, -.25,1,.5,1,1.25,1] } });
    Object.assign(b, { name: 'Private sprig', hidden: true, status: 'planned', note: 'Private artist note' });
    s.heightCm = 175;
    s.notes = [{ id: 'c-private', pin: { tri: 1, w: [.2, .3, .5] }, text: 'Private comment',
      tattooId: b.id, by: 'Tester', replies: [{ id: 'r-private', by: 'Tester', text: 'Private reply' }] }];
    s.notes.push(
      { id: 'general', pin: { tri: 1, w: [.2, .3, .5] }, text: 'Whole plan note' },
      { id: 'allowed', pin: { tri: 1, w: [.2, .3, .5] }, text: 'Included note', tattooId: a.id },
      { id: 'suggest', pin: { tri: 1, w: [.2, .3, .5] }, text: 'Private suggestion', suggest: { tattooId: b.id } }
    );
    s.refs = [{ id: 'allowed', tattooId: a.id, img: a.img, note: 'Included caption' },
      { id: 'omitted', tattooId: b.id, img: b.img, note: 'Private caption' },
      { id: 'general', img: b.img, note: 'Whole plan caption' }];
    ink.commitTest();
    ink.select(a.id);
    await ink.flush();
    return a.id;
  });
  await wait();
  const snapshot = () => p.evaluate(() => {
    const ink = window.__ink, { asks = [], ...project } = ink.state();
    return { project, asks, undo: ink.undoLen(), selected: ink.selected() };
  });
  const before = await snapshot();
  assert.match(await p.$eval('#size', e => e.textContent), /6\.8 × 4\.5 in/, 'editor uses the widened artwork');

  async function review(which) {
    if (await p.$eval('#share', e => e.hidden)) await click('#shareBtn');
    await click(which);
    for (const id of ['#reviewSend', '#reviewCancel']) {
      await p.waitForSelector(id, { visible: true, timeout: 5000 });
      const reachable = await p.$eval(id, e => {
        const r = e.getBoundingClientRect();
        return r.width >= 44 && r.height >= 44 && e.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
      });
      assert(reachable, id + ' has a reachable 44 pt target');
    }
    if (which === '#cPacket') assert.equal(await p.$eval('#reviewOriginals', e => e.checked), false, 'originals start off every time');
  }
  async function send(packet, originals = false, extras = false) {
    const n = await p.evaluate(() => window.files.length);
    await click('#reviewSend');
    await p.waitForFunction(n => window.files.length > n, { timeout: 30000 }, n);
    const result = await p.evaluate(async ({ n, packet }) => {
      const html = window.files[n], doc = new DOMParser().parseFromString(html, 'text/html');
      const source = {};
      for (const [key, id] of Object.entries(window.testArt)) {
        const data = await window.__ink.imageData(id);
        if (!data?.startsWith('data:image/')) throw new Error('Missing test image ' + key);
        source[key] = html.includes(data);
      }
      const pieces = doc.querySelectorAll(packet ? '.tattoo' : 'section.card');
      const art = pieces[0]?.querySelector(packet ? '.art-pair img' : 'img.art');
      const im = new Image();
      im.src = art?.getAttribute('src') || '';
      await im.decode();
      return { count: pieces.length, files: window.files.length, name: html.includes('Wide sun'),
        privateWords: /Private (sprig|artist note|comment|reply|caption|suggestion)|Whole plan (note|caption)/.test(html), source,
        linked: html.includes('Included note'), caption: html.includes('Included caption'),
        size: pieces[0].textContent.match(/\d+\.\d+\s*[×x]\s*\d+\.\d+ in/)?.[0],
        ratio: im.naturalWidth / im.naturalHeight };
    }, { n, packet });
    assert.equal(result.files, n + 1, 'one file per confirmation');
    assert.equal(result.count, 1, 'only the visible piece');
    assert(result.name && !result.privateWords, 'no hidden name, notes, comment or reply, including in general comments');
    assert.equal(result.linked, extras, 'only include notes by choice');
    assert.equal(result.caption, !packet && extras, 'only include checked approval references');
    assert.deepEqual(result.source, { original: originals, secret: false, hidden: false }, 'only expressly included originals');
    assert.match(result.size, /^6\.8\s*[×x]\s*4\.5 in$/, 'size matches the editor');
    assert(Math.abs(result.ratio - 1.5) < .02, 'current artwork is warped');
  }

  await review('#cPacket');
  await click('#reviewCancel');
  assert.deepEqual(await snapshot(), before, 'cancelling the packet leaves the project untouched');
  await review('#cPacket');
  await send(true);
  await review('#cPacket');
  await click('#reviewOriginals');
  await click('#reviewNotes');
  assert.equal(await p.$eval('#reviewPlan', e => e.checked), false);
  await send(true, true, true);
  assert.deepEqual(await snapshot(), before, 'packets leave the project and history untouched');
  await p.setViewport({ width: 820, height: 1180, deviceScaleFactor: 1, hasTouch: true });
  await wait(650);
  await review('#cApprove');
  await click('#reviewCancel');
  assert.deepEqual(await snapshot(), before, 'no approval recorded on cancel');
  await review('#cApprove');
  assert.equal(await p.evaluate(() => window.files.length), 2, 'nothing sent on opening or cancelling');
  await click('#reviewComments');
  await click('#reviewRefs');
  assert.equal(await p.$eval('#reviewPlan', e => e.checked), false);
  await send(false, false, true);
  const after = await snapshot();
  assert.deepEqual(after.asks.at(-1).ids, [visibleId], 'approval answers only target the included piece');
  assert.deepEqual({ ...after, asks: after.asks.slice(0, -1) }, before, 'only the approval record changed');
  assert.deepEqual(errors, []);
  console.log('PASS artist review: hidden art and discussion stay private, originals by choice, warped sizes and artwork agree');
}
