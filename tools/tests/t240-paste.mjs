// Paste a picture (src/clip-paste.js, pasteArt in src/app.js): the clipboard button at the top of
// Layers and a keyboard paste bring a copied picture in as a planned tattoo where the view is
// looking, as one undo step; a sheet of several designs is offered Split them; text, a denied
// clipboard or nothing copied each say what to do; a paste into a text box is left alone.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state())));
  await p.evaluate(() => {
    window.toasts = []; new MutationObserver(() => { const t = document.querySelector('#toast').textContent; if (t) window.toasts.push(t); }).observe(document.querySelector('#toast'), { childList: true, subtree: true, characterData: true });
    window.png = async (sheet) => { const c = document.createElement('canvas'); c.width = 600; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 300); g.fillStyle = '#111';
      if (sheet) { g.fillRect(40, 60, 140, 180); g.fillRect(240, 60, 120, 180); g.fillRect(420, 60, 140, 180); } else { g.beginPath(); g.arc(300, 150, 110, 0, 7); g.fill(); }
      return await new Promise((r) => c.toBlob(r, 'image/png')); };
    window.pasteEvent = async (what, target = document.body) => {
      const dt = new DataTransfer();
      if (what === 'text') dt.setData('text/plain', 'a rose on the forearm');
      else if (what) dt.items.add(new File([await window.png(what === 'sheet')], 'image.png', { type: 'image/png' }));
      target.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    };
  });
  // the button is in Layers, 44 pt
  const b = await p.$eval('#pasteArt', (e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, label: e.textContent, shown: !!e.offsetParent }; });
  assert.ok(b.shown && b.w >= 44 && b.h >= 44, 'Paste in Layers, 44 pt ' + JSON.stringify(b));
  const s0 = await st(), undo0 = await p.evaluate(() => window.__ink.undoLen());
  // a picture takes a moment to come in, longer on a slow machine
  const more = (n) => p.waitForFunction((k) => window.__ink.state().tattoos.length >= k, { timeout: 15000 }, s0.tattoos.length + n).catch(() => {});

  // a keyboard paste of one picture
  await p.evaluate(() => window.pasteEvent('one')); await more(1); await wait(300);
  let s1 = await st();
  assert.equal(s1.tattoos.length, s0.tattoos.length + 1, 'one new tattoo');
  const t1 = s1.tattoos[s1.tattoos.length - 1];
  assert.equal(t1.name, 'Pasted picture'); assert.notEqual(t1.status, 'existing');
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), undo0 + 1, 'one undo step');
  assert.ok((await p.evaluate(() => window.toasts.join(' | '))).includes('Pasted'), 'says it came in');
  await p.click('#undo'); await wait(800);
  assert.equal((await st()).tattoos.length, s0.tattoos.length, 'undo takes it off');

  // the Paste button reads the clipboard (stubbed, as the iPad would after its own Paste tap)
  await p.evaluate(() => { const blob = window.png(true); Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => [{ types: ['text/html', 'image/png'], getType: async (t) => (t === 'image/png' ? blob : new Blob(['<img src="x">'], { type: 'text/html' })) }] } }); window.toasts = []; });
  await p.click('#pasteArt'); await more(1); await p.waitForFunction(() => window.toasts.join(' ').includes('separate designs'), { timeout: 15000 }).catch(() => {});
  const s2 = await st();
  assert.equal(s2.tattoos.length, s0.tattoos.length + 1, 'the button brings it in');
  assert.ok((await p.evaluate(() => window.toasts.join(' | '))).includes('separate designs'), 'a sheet offers Split them');

  // text, a denied clipboard and nothing copied each say what to do, and add nothing
  await p.evaluate(() => { window.toasts = []; });
  await p.evaluate(() => window.pasteEvent('text')); await wait(500);
  await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => { throw new DOMException('no', 'NotAllowedError'); } } }); });
  await p.click('#pasteArt'); await wait(500);
  await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => [] } }); });
  await p.click('#pasteArt'); await wait(500);
  const said = await p.evaluate(() => window.toasts.join(' | '));
  assert.ok(/text, not a picture/.test(said) || !said.includes('Pasted'), 'text pasted says so: ' + said);
  assert.ok(/not allowed/.test(said), 'denied says so: ' + said);
  assert.ok(/No picture copied/.test(said), 'nothing copied says so: ' + said);
  assert.equal((await st()).tattoos.length, s2.tattoos.length, 'none of them add anything');

  // a paste into a text box is left alone
  await p.evaluate(async () => { const i = document.createElement('input'); i.id = 'tmpBox'; document.body.append(i); i.focus(); await window.pasteEvent('one', i); });
  await wait(1500);
  assert.equal((await st()).tattoos.length, s2.tattoos.length, 'a paste in a text box adds no tattoo');
  console.log('PASS t240 paste a picture');
}
