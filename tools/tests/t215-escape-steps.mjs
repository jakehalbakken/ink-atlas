// Escape with a keyboard works like Done (QA batch 38). Before, Escape closed menus and popovers but left
// Tape measure, Pain map, Open skin, How I see it, Comments and Bend and warp open, and never let go of
// the selected tattoo. Now, with no menu open, it closes the tool bar in use, one a press, then lets the
// tattoo go. A menu open still closes first with the tattoo kept, and a key typed in a box is left alone.
// Both iPad orientations.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const shown = (s) => p.evaluate((s) => { const e = document.querySelector(s); return !!(e && !e.hidden && e.getClientRects().length); }, s);
  const click = (s) => p.evaluate((s) => document.querySelector(s)?.click(), s);
  const selected = () => shown('#sheet');
  const pick = async () => { if (!(await selected())) { await p.evaluate(() => document.querySelector('#ldList .ld-tat')?.click()); await wait(600); } assert.ok(await selected(), 'a tattoo is selected'); };
  const clear = async () => { for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await wait(250); } };
  const look = (btn) => async () => { await click('#lookBtn'); await wait(250); await click(btn); };
  const bars = [['Tape measure', look('#tapeBtn'), '#tapeBar'], ['Pain map', look('#painBtn'), '#painBar'], ['Open skin', look('#roomBtn'), '#roomBar'], ['How I see it', look('#selfBtn'), '#selfBar'], ['Comments', look('#pinsBtn'), '#pinBar'], ['Bend and warp', () => click('#bWarp'), '#warpBar']];
  for (const [w, h] of [[1180, 820], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await wait(800);
    for (const [name, open, bar] of bars) {
      await clear(); await pick(); await open(); await wait(900);
      assert.ok(await shown(bar), `${w}x${h} ${name}: open`);
      await p.keyboard.press('Escape'); await wait(500);
      assert.ok(!(await shown(bar)), `${w}x${h} ${name}: Escape closes it`);
      if (await selected()) { await p.keyboard.press('Escape'); await wait(400); }
      assert.ok(!(await selected()), `${w}x${h} ${name}: the next Escape lets the tattoo go`);
    }
    // a menu open closes first and the tattoo stays selected
    await clear(); await pick(); await click('#shareBtn'); await wait(400);
    assert.ok(await shown('#share'), `${w}x${h}: Share open`);
    await p.keyboard.press('Escape'); await wait(400);
    assert.ok(!(await shown('#share')) && (await selected()), `${w}x${h}: Escape closes Share and keeps the tattoo`);
    // typing in a box: Escape leaves the tattoo selected
    await p.evaluate(() => { const i = document.querySelector('#name'); i.focus(); }); await wait(150);
    await p.keyboard.press('Escape'); await wait(400);
    assert.ok(await selected(), `${w}x${h}: Escape in the name box keeps the tattoo`);
    await p.evaluate(() => document.activeElement?.blur());
    await p.keyboard.press('Escape'); await wait(400);
    assert.ok(!(await selected()), `${w}x${h}: then Escape lets it go`);
    console.log(`${w}x${h} ok`);
  }
  console.log('PASS t215 Escape puts tools away, then lets the tattoo go');
}
