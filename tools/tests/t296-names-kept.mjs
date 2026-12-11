// t296 long tattoo names are kept in two more places: the Artwork missing stand-in shows the name
// fitted inside its frame (whole words and … when it is too wide, never run off the picture), and a
// picture brought in from another app's JSON keeps its name up to 60 letters, not cut at 40.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  // a save whose pictures are nowhere opens with stand-ins; one tattoo has a long, wide name
  const wide = 'Mammoth Monument Mountain Maximum Memorial Medallion';
  await p.evaluate(async (wide) => { const st = JSON.parse(JSON.stringify(window.__ink.state())); st.tattoos[0].name = wide; st.tattoos[1].name = 'Rose'; st.tattoos.forEach((t, i) => { t.img = 'lost_key_' + i; }); await window.__ink.store().addRecovery(st, {}, 'Lost pictures'); }, wide);
  await p.evaluate(() => { document.querySelector('#toast').hidden = true; document.querySelector('#cRecover').click(); }); await wait(900);
  const li = await p.evaluate(() => [...document.querySelectorAll('#rcList .card')].findIndex((b) => /Lost pictures/.test(b.textContent)));
  assert.ok(li >= 0, 'the lost copy is listed');
  await p.evaluate((i) => document.querySelectorAll('#rcList .card')[i].click(), li); await wait(3000);
  const key = await p.evaluate(() => window.__ink.state().tattoos[0].img);
  assert.ok(key.startsWith('gone_'), 'it opened with a stand-in');
  await p.waitForFunction(async (k) => { const o = await window.__ink.store().findImages([k]); return typeof o[k] === 'string'; }, { timeout: 20000, polling: 500 }, key);
  // the name row of the 400 px stand-in: y 270 to 310, inside the dashed frame (x 20 to 380)
  const row = await p.evaluate(async (k) => {
    const src = (await window.__ink.store().findImages([k]))[k];
    const im = await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(20, 270, 360, 40).data; let lo = 999, hi = -1;
    for (let y = 0; y < 40; y++) for (let x = 0; x < 360; x++) { const q = (y * 360 + x) * 4; if (d[q] < 150) { lo = Math.min(lo, x + 20); hi = Math.max(hi, x + 20); } }
    return { lo, hi, w: im.width };
  }, key);
  console.log('stand-in name row', JSON.stringify(row));
  assert.equal(row.w, 400);
  assert.ok(row.hi > row.lo, 'the name is on the stand-in');
  assert.ok(row.lo >= 36 && row.hi <= 364, `the name fits inside the frame with room to spare (ink from ${row.lo} to ${row.hi})`);
  assert.equal(await p.evaluate(() => window.__ink.state().tattoos[0].name), wide, 'the name itself is kept whole');
  // a picture from another app's JSON keeps its whole name
  const long = 'Swallow and peony across the left collarbone, fine line';
  assert.ok(long.length > 40 && long.length <= 60);
  await p.evaluate(async (long) => {
    const c = document.createElement('canvas'); c.width = 120; c.height = 80; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 120, 80); g.fillStyle = '#123'; g.fillRect(20, 20, 80, 40);
    const json = JSON.stringify({ pieces: [{ name: long, art: c.toDataURL('image/png') }] });
    const dt = new DataTransfer(); dt.items.add(new File([json], 'from-another-app.json', { type: 'application/json' }));
    const f = document.querySelector('#file'); f.files = dt.files; f.dispatchEvent(new Event('change', { bubbles: true }));
  }, long);
  await p.waitForFunction((long) => window.__ink.state().tattoos.some((t) => t.name.startsWith(long.slice(0, 30))), { timeout: 20000 }, long);
  const got = await p.evaluate((long) => window.__ink.state().tattoos.find((t) => t.name.startsWith(long.slice(0, 30))).name, long);
  assert.equal(got, long, 'the imported picture keeps its whole name');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t296-names-kept');
}
