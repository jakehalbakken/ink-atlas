// File choosers and share sheets open during the tap in a big project (2026-12-03). Crash fix 5 made
// a tap in Share, Procreate or Plan wait for every showing picture to open and then press the button
// again for you; the iPad lets a file chooser or share sheet open only during the tap itself, so
// Open a backup file and Bring back your drawing could do nothing. Those, Done and Plan's buttons now
// go through at once; a picture-making card still waits for the pictures; a file brought back still
// finds every picture open.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1000);
  await p.evaluate(async () => {
    const i = window.__ink, s = JSON.parse(JSON.stringify(i.state())), base = s.tattoos[0], out = [];
    const art = (n) => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1600, 1200); const id = g.getImageData(0, 0, 1600, 1200); for (let q = 0; q < id.data.length; q += 4) { const v = (Math.random() * 40) | 0; id.data[q] -= v; id.data[q + 1] -= v; id.data[q + 2] -= v; } g.putImageData(id, 0, 0); g.fillStyle = `hsl(${n * 37 % 360} 60% 25%)`; g.font = '500px sans-serif'; g.fillText(String(n), 500, 800); return c.toDataURL('image/png'); };
    for (let n = 0; n < 40 && out.length < 30; n++) { const hit = i.surfaceAt([-0.12 + (n % 5) * 0.06, 1.42 - Math.floor(n / 5) * 0.07, 2], [0, 0, -1]); if (hit) out.push({ ...JSON.parse(JSON.stringify(base)), ...hit, id: 'k' + out.length, name: 'Piece ' + out.length, img: i.putImage(art(out.length)), aspect: 4 / 3, status: 'planned', hidden: false, width: 0.05, rot: 0 }); }
    for (const t of out) await i.loadImage(t.img);
    s.tattoos = out; i.loadState(s);
  });
  await wait(5000);
  await p.evaluate(() => window.__ink.flush()); await wait(1500);
  const stubs = () => p.evaluate(() => {
    window.__log = [];
    Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
    Object.defineProperty(navigator, 'share', { value: async () => { window.__log.push('share'); }, configurable: true });
    const oc = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { if (this.type === 'file') { window.__log.push('chooser ' + this.id); return; } return oc.call(this); };
  });
  // a fresh page each time: its pictures open for the body, then close again once the ink is on it
  const closed = async () => { await p.reload(); await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(6000); await p.evaluate(() => window.__ink.releaseDecoded()); await wait(200); await stubs(); };
  const toastNow = () => p.evaluate(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent : ''; });
  // open a panel with every showing picture closed, tap at once, and look in the same moment
  const tap = async (panel, btn) => {
    await closed();
    assert.ok((await p.evaluate(() => window.__ink.mem().decoded)) <= 3, 'pictures closed before ' + btn);
    // open and tap in one moment, before the panel's own opening has had time to open the pictures
    const log = await p.evaluate((pn, b) => { document.querySelector(pn).hidden = false; document.querySelector(b).click(); return window.__log.splice(0); }, panel, btn);
    return { log, toast: await toastNow() };
  };
  let r = await tap('#share', '#cRestore');
  assert.deepEqual(r.log, ['chooser file'], 'Open a backup file opens its chooser during the tap: ' + JSON.stringify(r));
  assert.ok(!/pictures ready/.test(r.toast), 'and does not wait: ' + r.toast);
  r = await tap('#pcMenu', '#pm3dBack');
  assert.deepEqual(r.log, ['chooser paintedFile'], 'Bring back your drawing opens its chooser during the tap');
  r = await tap('#pcMenu', '#pmSleeveBack');
  assert.deepEqual(r.log, ['chooser paintedFile'], 'Bring the sleeve back opens its chooser during the tap');
  r = await tap('#share', '#cBackup');
  await wait(3000); r.log.push(...(await p.evaluate(() => window.__log.splice(0))));
  assert.ok(!/pictures ready/.test(r.toast), 'Back up project does not wait for pictures');
  // Done closes the panel at once
  await closed(); await p.evaluate(() => { document.querySelector('#share').hidden = false; document.querySelector('#share [data-close]').click(); });
  assert.equal(await p.evaluate(() => document.querySelector('#share').hidden), true, 'Done closes Share at once');
  // Plan's buttons open their panels at once
  await closed(); await p.evaluate(() => { document.querySelector('#planMenu').hidden = false; document.querySelector('#openNew').click(); });
  assert.ok(!/pictures ready/.test(await toastNow()), 'Plan does not wait');
  // a card that makes a picture still waits for every showing picture, then goes through and labels them all
  r = await tap('#share', '#cLabels');
  // (its wait message can come from the card's own run a moment later, so it is not read here)
  await p.waitForFunction(() => !document.querySelector('#preview').hidden, { timeout: 60000 });
  assert.equal((await p.evaluate(() => window.__ink.labels())).length, 30, 'and labels every piece');
  // a file brought back after the chooser opened finds every showing picture open
  await closed();
  const opened = await p.evaluate(async () => { const f = document.querySelector('#paintedFile'); const dt = new DataTransfer(); dt.items.add(new File(['not a model'], 'x.txt', { type: 'text/plain' })); f.files = dt.files; f.dispatchEvent(new Event('change')); await new Promise((r) => setTimeout(r, 4000)); return window.__ink.mem().decoded; });
  assert.ok(opened >= 30, 'bringing a file back opens every showing picture first: ' + opened);
  const tried = await p.evaluate(() => (window.__ink.state().tattoos || []).length);
  assert.equal(tried, 30, 'nothing lost');
  // pictures that open in a moment: the press that goes through after the wait is not taken for a
  // second tap on the card (the wait's own message ended the card's work just before)
  await p.evaluate(async () => {
    const i = window.__ink, s = JSON.parse(JSON.stringify(i.state())), small = (n) => { const c = document.createElement('canvas'); c.width = 64; c.height = 48; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 48); g.fillStyle = `hsl(${n * 37 % 360} 60% 25%)`; g.fillRect(8, 8, 48, 32); return c.toDataURL('image/png'); };
    s.tattoos = s.tattoos.slice(0, 24).map((t, n) => ({ ...t, img: i.putImage(small(n)) }));
    for (const t of s.tattoos) await i.loadImage(t.img);
    i.loadState(s);
  });
  await wait(4000); await p.evaluate(() => window.__ink.flush()); await wait(1500);
  for (let n = 0; n < 3; n++) {
    await closed();
    await p.evaluate(() => { document.querySelector('#share').hidden = false; document.querySelector('#cLabels').click(); });
    await p.waitForFunction(() => !document.querySelector('#preview').hidden, { timeout: 15000 }).catch(() => { throw new Error('Picture with sizes did nothing after a short wait for its pictures (try ' + (n + 1) + ')'); });
    assert.equal((await p.evaluate(() => window.__ink.labels())).length, 24, 'and labels every piece');
  }
  console.log('PASS t236 file choosers and share sheets open during the tap in a big project');
}
