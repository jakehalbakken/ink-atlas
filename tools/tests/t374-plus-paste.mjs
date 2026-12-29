// The plus offers Paste a picture (2026-12-24, Jake: "when you click the plus, the paste the picture option
// is not even there, and it should be"). Every plus asks first: Photo or file, or Paste a picture. Checked
// with an empty project and a full one, Layers open and folded, on the simple screen and with every tool, on
// an iPad both ways up and a phone; signed in too when run on the accounts build (as t81; PART=in for that alone).
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const ready = async () => { await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 40000 }); await wait(900); };
  const count = () => p.evaluate(() => window.__ink.state().tattoos.length);
  const menu = (want, what) => p.evaluate(() => document.querySelector('#addMenu').hidden).then((h) => assert.equal(!h, want, what));
  const canPress = async (id, what) => {
    const b = await p.evaluate((id) => { const n = document.getElementById(id), b = n.getBoundingClientRect(), t = b.width ? document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) : null; return { on: !!t && n.contains(t), w: b.width, h: b.height, in: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight, fits: n.scrollWidth <= n.clientWidth + 1 }; }, id);
    assert.ok(b.on && b.in && b.fits && b.w >= 43.5 && b.h >= 43.5, `${what}: ${id} can be pressed ${JSON.stringify(b)}`);
  };
  const clipboard = () => p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); g.lineWidth = 9; g.beginPath(); g.arc(100, 100, 70, 0, 7); g.stroke();
    const blob = await new Promise((r) => c.toBlob(r, 'image/png')); Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => [new ClipboardItem({ 'image/png': blob })] } });
  });
  const grew = async (n, what) => { await p.waitForFunction((n) => window.__ink.state().tattoos.length === n + 1, { timeout: 150000, polling: 200 }, n).catch(() => assert.fail(what)); await wait(600); };
  const fold = async (v) => { await p.evaluate((v) => { const d = document.querySelector('#layersDock'); if (d.classList.contains('open') !== v) document.querySelector('#ldToggle').click(); }, v); await wait(350); };
  const empty = async () => { await p.evaluate(() => { const s = structuredClone(window.__ink.state()); s.tattoos = []; window.__ink.loadState(s); }); await wait(500); };
  const offers = async (plus, at) => { await canPress(plus, at); await p.click('#' + plus); await wait(150); await menu(true, at + ': the plus opens the choices'); for (const id of ['addFile', 'addPaste']) await canPress(id, at); };
  const run = async (who, sizes, screens) => {
    for (const simple of screens) for (const [name, w, h] of sizes) {
      await p.evaluate((v) => localStorage.setItem('ia-simple', v), simple); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await p.reload({ waitUntil: 'load', timeout: 120000 }); await ready(); await clipboard();
      const at = `${who}, ${name}, ${simple === '1' ? 'simple' : 'every tool'}`; await empty(); await fold(false); // an open Layers covers the card on a phone
      if (await p.$eval('#emptyAdd', (e) => e.getClientRects().length > 0)) { await offers('emptyAdd', at + ', empty card'); await p.click('#addPaste'); await grew(0, at + ': paste from the empty card'); await p.evaluate(() => window.__ink.select(null)); await wait(300); await empty(); }
      for (const open of [true, false]) {
        await p.evaluate(() => window.__ink.select(null)); await fold(open); const here = `${at}, Layers ${open ? 'open' : 'folded'}, ${await count()} tattoos`;
        await offers('add', here); let n = await count(); await p.click('#addPaste'); await grew(n, here + ': paste'); await menu(false, here + ': the choices close');
        await p.evaluate(() => window.__ink.select(null)); await fold(open); await offers('add', here);
        n = await count(); const [c] = await Promise.all([p.waitForFileChooser({ timeout: 8000 }), p.click('#addFile')]); await c.accept(['public/apple-touch-icon.png']); await grew(n, here + ': a file'); await menu(false, here + ': closed after a file');
      }
      // it closes like the other menus and leaves everything alone
      await p.evaluate(() => window.__ink.select(null)); await fold(true); const n = await count();
      await p.click('#add'); await p.click('#add'); await menu(false, 'the plus again closes it'); await p.click('#add'); await p.keyboard.press('Escape'); await menu(false, 'Escape closes it');
      await p.click('#add'); await p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await menu(false, 'a tap elsewhere closes it'); assert.equal(await count(), n);
    }
  };
  await ready(); if (process.env.PART !== 'in') await run('signed out', [['on its side', 1180, 820], ['upright', 820, 1180], ['phone', 390, 844]], ['1', '0']);
  if (await p.evaluate(() => document.querySelector('#accountBtn').getClientRects().length > 0)) {
    const { startFakeSupabase } = await import('../fake-supabase.mjs'), fake = await startFakeSupabase({ port: 54329 });
    try {
      await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 }); await p.reload({ waitUntil: 'load', timeout: 120000 }); await ready();
      await p.click('#accountBtn'); await p.waitForSelector('#account input[type=email]'); await wait(200);
      await p.type('#account input[autocomplete=name]', 'Jake'); await p.type('#account input[type=email]', 'jake@example.com'); await p.type('#account input[type=password]', 'tattoos1'); await p.click('#account button[type=submit]');
      await p.waitForFunction(() => window.__ink.account().signedIn, { timeout: 20000 }); await p.waitForFunction(() => window.__ink.account().view === 'move', { timeout: 20000 });
      await p.evaluate(() => [...document.querySelectorAll('#account button')].find((b) => b.textContent === 'Not now').click()); await wait(400); await p.click('#account .acct-close'); await run('signed in', [['on its side', 1180, 820], ['upright', 820, 1180]], ['1']);
    } finally { await fake.stop(); }
  }
  console.log('PASS t374 every plus offers Paste a picture');
}
