// Find any tool names and reaches every control it offers (QA batch 64). A sweep of every line Find
// offers found two faults: once Body had been opened, each measurement box next to a Fine-tune slider
// was offered under the number it showed ("9 in") instead of its name, so typing ankle or chest
// never found it; and Hide planned and Hide on my skin were offered under Layers but live only on the
// folded rail, so Find opened Layers and rang nothing. Now a box goes by its name whatever it reads,
// and Find folds Layers to its rail to show the quick hide buttons.
import assert from 'node:assert/strict';
// the ring glides to its button and the rail may still be opening, so look until it lands (up to 6 s) instead of once after a fixed wait
async function settle(look) { let r; for (let k = 0; k < 24; k++) { r = await look(); if (r === 'ok') return r; await new Promise((z) => setTimeout(z, 250)); } return r; }
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  const rows = (q) => p.evaluate((q) => { const i = document.querySelector('#findQ'); i.value = q; i.dispatchEvent(new Event('input')); return [...document.querySelectorAll('#findList .find-row')].map((e) => e.querySelector('b').textContent); }, q);
  const openFind = async () => { await p.evaluate(() => document.querySelector('#doneBtn')?.click()); await p.keyboard.press('Escape'); await wait(200); await p.evaluate(() => document.querySelector('#findBtn').click()); await wait(250); };
  // open Body so the measurement boxes show their numbers, then close it
  await p.evaluate(() => document.querySelector('#bodyBtn').click()); await wait(1200);
  const shown = await p.evaluate(() => [...document.querySelectorAll('#bodyPop .mval')].map((b) => b.textContent.trim()).filter((t) => /\d/.test(t)).length);
  assert.ok(shown >= 10, 'the measurement boxes show their numbers (' + shown + ')');
  for (const [w, h] of [[1180, 820], [820, 1180], [744, 1133]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 }); await wait(700);
    await openFind();
    for (const part of ['Ankle', 'Chest', 'Upper arm length']) {
      const r = await rows(part.toLowerCase());
      assert.ok(r.includes(part + ': type your own measurement'), `${w}x${h} ${part}: its measurement box is found by name (${r.slice(0, 4).join(' / ')})`);
    }
    const all = new Set(); for (const q of ['in', 'cm', 'a', 'e', 'o']) for (const l of await rows(q)) all.add(l);
    const numbers = [...all].filter((l) => !/[a-z]{3}/i.test(l));
    assert.deepEqual(numbers, [], `${w}x${h}: no line is only a number`);
    assert.ok((await rows('height')).includes('Height: type your own height'), `${w}x${h}: the height box is found by name, not as the height it shows`);
    const nudge = await rows('nudge');
    assert.ok(['left', 'right', 'up', 'down'].every((d) => nudge.includes(`Nudge ${d} 2 mm`)), `${w}x${h}: the nudge buttons say which way (${nudge.slice(0, 5).join(' / ')})`);
    assert.ok((await rows('2 inches')).includes('2 inches wide'), `${w}x${h}: the size buttons say what they do`);
    // the measurement box is rung when picked
    const k = (await rows('ankle')).indexOf('Ankle: type your own measurement');
    await p.evaluate((k) => document.querySelectorAll('#findList .find-row')[k].click(), k); await wait(400);
    const onBox = await settle(() => p.evaluate(() => { const ring = document.querySelector('#pointRing'); if (!ring || ring.hidden) return 'no ring'; const r = ring.getBoundingClientRect(); const hit = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((e) => e !== ring && !document.querySelector('#pointTip').contains(e)); const b = hit && hit.closest('.mval, .mrow'); return b ? 'ok' : 'on ' + (hit && (hit.id || hit.className)); }));
    assert.equal(onBox, 'ok', `${w}x${h}: the ring is on the Ankle box`);
    // Hide planned folds Layers to its rail and rings the button
    for (const label of ['Hide planned', 'Hide on my skin']) {
      // a quick hide with nothing of its kind is greyed out, and Find leaves it out
      if (await p.evaluate((label) => [...document.querySelectorAll('.ld-kind')].find((x) => x.title === label).disabled, label)) { console.log(`${w}x${h} ${label}: nothing of that kind, left out`); continue; }
      await openFind();
      const r = await rows(label.toLowerCase()); const j = r.indexOf(label);
      assert.ok(j >= 0, `${w}x${h} ${label}: offered (${r.slice(0, 3).join(' / ')})`);
      await p.evaluate((j) => document.querySelectorAll('#findList .find-row')[j].click(), j); await wait(400);
      const res = await settle(() => p.evaluate((label) => {
        const ring = document.querySelector('#pointRing'); if (!ring || ring.hidden) return 'no ring';
        const r = ring.getBoundingClientRect(); const hit = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((e) => e !== ring && !document.querySelector('#pointTip').contains(e));
        const b = hit && hit.closest('.ld-kind'); return b && b.title === label ? 'ok' : 'on ' + (hit && (hit.id || hit.className));
      }, label));
      assert.equal(res, 'ok', `${w}x${h} ${label}: the ring is on the button`);
      const box = await p.evaluate((label) => { const b = [...document.querySelectorAll('.ld-kind')].find((x) => x.title === label).getBoundingClientRect(); return [b.width, b.height]; }, label);
      assert.ok(box[0] >= 44 && box[1] >= 44, `${w}x${h} ${label}: 44 pt (${box})`);
    }
  }
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, 'the project is untouched');
  // with a tattoo on my skin, Hide on my skin is found and rung on the rail too
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 }); await wait(600);
  const id = await p.evaluate(() => window.__ink.state().tattoos[0].id);
  await p.evaluate((id) => window.__ink.select(id), id); await wait(500);
  await p.evaluate(() => document.querySelector('#bOnSkin').click()); await wait(500);
  await p.evaluate(() => window.__ink.select(null)); await wait(300);
  await openFind();
  const r2 = await rows('hide on my skin'); const j2 = r2.indexOf('Hide on my skin');
  assert.ok(j2 >= 0, 'Hide on my skin offered once a tattoo is on my skin (' + r2.slice(0, 3).join(' / ') + ')');
  await p.evaluate((j) => document.querySelectorAll('#findList .find-row')[j].click(), j2); await wait(400);
  const on = await settle(() => p.evaluate(() => { const ring = document.querySelector('#pointRing'); if (!ring || ring.hidden) return 'no ring'; const r = ring.getBoundingClientRect(); const hit = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((e) => e !== ring && !document.querySelector('#pointTip').contains(e)); return hit && hit.closest('#ldExisting') ? 'ok' : 'on ' + (hit && (hit.id || hit.className)); }));
  assert.equal(on, 'ok', 'the ring is on Hide on my skin');
  console.log('PASS t246 Find any tool names measurement boxes by name and reaches the quick hide buttons');
}
