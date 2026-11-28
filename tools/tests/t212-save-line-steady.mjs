// The save line keeps the top row still (QA batch 35). On an 11 inch iPad on its side, every save
// flipped the line between "Saving" and "Saved on this device"; the narrower one let the top row
// reflow, so Full body switched between its label and its icon each save, the toolbar ran past the
// right edge for a frame, and a held Undo let go before Go back to could open. Checks, frame by frame
// through several saves at each size: Full body keeps one look, Undo never moves, the toolbar stays
// on screen, the line never narrows, and a held Undo opens the list.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  await (await p.$$('#ldList .ld-tat'))[0].click(); await wait(300);
  for (const [w, h] of [[1180, 820], [1194, 834], [1133, 744], [1366, 1024], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await wait(900);
    const rec = await p.evaluate(async () => {
      const out = [], tb = document.querySelector('#top .toolbar'), u = document.querySelector('#undo'), s = document.querySelector('#saved');
      let go = true; const tick = () => { if (!go) return; const r = tb.getBoundingClientRect(); out.push({ tight: document.body.classList.contains('views-tight'), low: document.body.classList.contains('views-low'), ux: Math.round(u.getBoundingClientRect().x), right: r.right, sw: s.getBoundingClientRect().width, text: s.textContent }); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      const e = document.querySelector('#exactWidth');
      for (const cm of [6, 7, 6.5, 7.5]) { e.value = (cm / 2.54).toFixed(2); e.dispatchEvent(new Event('change')); await new Promise((r) => setTimeout(r, 900)); }
      go = false; return out;
    });
    const texts = [...new Set(rec.map((r) => r.text))];
    console.log(`${w}x${h}`, rec.length, 'frames', JSON.stringify(texts), 'tight', [...new Set(rec.map((r) => r.tight))], 'undo x', [...new Set(rec.map((r) => r.ux))]);
    assert.ok(texts.some((t) => /^Saving/.test(t)) && texts.some((t) => /^Saved/.test(t)), `${w}x${h}: several saves ran`);
    assert.equal(new Set(rec.map((r) => r.tight + '/' + r.low)).size, 1, `${w}x${h}: Full body keeps one look through the saves`);
    assert.ok(Math.max(...rec.map((r) => r.ux)) - Math.min(...rec.map((r) => r.ux)) <= 1, `${w}x${h}: Undo stays where it is`);
    assert.ok(rec.every((r) => r.right <= w + 0.5), `${w}x${h}: the toolbar stays on screen`);
    for (let i = 1; i < rec.length; i++) assert.ok(rec[i].sw >= rec[i - 1].sw - 0.5, `${w}x${h}: the save line never narrows (${rec[i - 1].text} to ${rec[i].text})`);
  }
  // a held Undo opens Go back to, also while a save is under way
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 }); await wait(900);
  await p.evaluate(() => { const e = document.querySelector('#exactWidth'); e.value = (8 / 2.54).toFixed(2); e.dispatchEvent(new Event('change')); });
  const box = await (await p.$('#undo')).boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await wait(700); await p.mouse.up(); await wait(300);
  assert.equal(await p.$eval('#historyPop', (e) => e.hidden), false, 'holding Undo opens Go back to');
  console.log('PASS t212 the save line keeps the top row still');
}
