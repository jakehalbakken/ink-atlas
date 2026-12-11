// t295 the artist sheet shows a tattoo's whole name when it fits in its column, and when it
// doesn't, as many words as fit and then …, never cut off mid word at 30 letters or run past the column.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.evaluate(() => { navigator.share = async () => {}; navigator.canShare = () => true; HTMLAnchorElement.prototype.click = function () {}; });
  const font = '600 28px Figtree, system-ui, sans-serif';
  // the first tattoo's name row on the sheet: x from 1236, y 200 to 260
  const sheetRow = async (name) => {
    await p.evaluate((name) => { const st = window.__ink.state(); st.tattoos.forEach((t) => { t.hidden = false; }); st.tattoos[0].name = name; }, name);
    await p.evaluate(() => { document.querySelector('#share').hidden = false; document.querySelector('#pvImg').removeAttribute('src'); document.getElementById('cSheet').click(); });
    await p.waitForFunction(() => document.querySelector('#pvTitle').textContent === 'Artist sheet' && document.querySelector('#pvImg').src.startsWith('data:') && document.querySelector('#pvImg').naturalWidth > 0, { timeout: 90000 });
    const r = await p.evaluate(() => { const i = document.querySelector('#pvImg'); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(1230, 205, c.width - 1230, 55).data, w = c.width - 1230; let hi = -1; for (let y = 0; y < 55; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (d[k] < 120 && d[k + 1] < 120 && d[k + 2] < 120 && x + 1230 > hi) hi = x + 1230; } return { hi, W: c.width }; });
    await p.keyboard.press('Escape'); await wait(400);
    return r;
  };
  const widthOf = (s) => p.evaluate((s, font) => { const g = document.createElement('canvas').getContext('2d'); g.font = font; return g.measureText(s).width; }, s, font);
  // a name longer than 30 letters that fits the column shows whole
  const fits = 'little lilies in tall fields of light in July';
  assert.ok(fits.length > 30);
  const full = await widthOf(fits), cut = await widthOf(fits.slice(0, 30));
  assert.ok(full <= 500, `the test name fits the column (${Math.round(full)} px)`);
  const a = await sheetRow(fits);
  console.log('fits', JSON.stringify(a), Math.round(full), Math.round(cut));
  assert.ok(a.hi >= 1236 + cut + 40, `the whole name shows, not just its first 30 letters (ink ends at ${a.hi}, 30 letters end at ${Math.round(1236 + cut)})`);
  assert.ok(a.hi <= 1236 + full + 4, 'and nothing past it');
  // a name too wide for the column ends inside it
  const wide = 'Moonflower Mandala Medallion Mountain Monarch Moth Memorial W';
  assert.ok(await widthOf(wide) > 520);
  const b = await sheetRow(wide);
  console.log('wide', JSON.stringify(b));
  assert.ok(b.hi <= 1236 + 502, `a long name stays in its column (ink ends at ${b.hi})`);
  assert.ok(b.hi >= 1236 + 380, 'and uses most of it');
  assert.equal(await p.evaluate(() => window.__ink.state().tattoos[0].name), wide, 'the name itself is unchanged');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t295-sheet-names');
}
