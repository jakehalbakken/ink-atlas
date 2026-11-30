// A Layers line's options have room (2026-11-30, QA). Tapping the selected line opens its options inside
// the list, but with the edit panel under Layers the list is only about three lines tall on an iPad, so in
// a big project the options opened almost out of sight: in landscape 66 of their 360 px showed and not one
// button (Zoom to it, Duplicate, Delete...) was in view; and the name box ran 15 px past the panel. While a
// line's options are open the edit panel now folds to its name line for the moment (nothing saved), the line
// and its options come into view, and they close again with a second tap, the panel's arrow or a new pick.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const SIZES = [[1180, 820], [1133, 744], [820, 1180], [744, 1133]];
  let first = true;
  for (const [w, h] of SIZES) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 });
    if (!first) await p.reload(); first = false;
    await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(800);
    await p.evaluate(async () => {
      try { localStorage.setItem('ia-sheet-min', '0'); } catch { /* private mode */ }
      const s = JSON.parse(JSON.stringify(window.__ink.state())), base = s.tattoos[0];
      const art = (i) => { const c = document.createElement('canvas'); c.width = 200; c.height = 150; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 200, 150); g.fillStyle = '#111'; g.font = '60px sans-serif'; g.fillText(String(i), 70, 95); return c.toDataURL('image/png'); };
      s.tattoos = Array.from({ length: 40 }, (_, i) => ({ ...JSON.parse(JSON.stringify(base)), id: 'lo' + i, name: 'Piece ' + i, img: window.__ink.putImage(art(i)), aspect: 4 / 3, status: i % 3 ? 'planned' : 'existing', hidden: false, width: 0.04, pos: base.pos }));
      for (const t of s.tattoos) await window.__ink.loadImage(t.img);
      window.__ink.loadState(s);
    });
    await wait(2000);
    if (!(await p.evaluate(() => !!document.querySelector('#ldList .ld-tat')))) { await p.click('#ldToggle'); await wait(500); }
    const lineAt = (id) => p.evaluate((id) => { const l = document.querySelector(`#ldList .ld-tat[data-id="${id}"]`); l.scrollIntoView({ block: 'nearest' }); const b = l.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, id);
    // pick a line far down the list, then tap it again for its options
    let c = await lineAt('lo30'); await p.touchscreen.tap(c.x, c.y); await wait(700);
    assert.equal(await p.evaluate(() => window.__ink.state().selected || null) ?? 'lo30', 'lo30');
    const sheetFull = await p.evaluate(() => Math.round(document.querySelector('#sheet').getBoundingClientRect().height));
    c = await lineAt('lo30'); await p.touchscreen.tap(c.x, c.y); await wait(900);
    const m = await p.evaluate(() => {
      const L = document.querySelector('#ldList'), l = L.getBoundingClientRect(), a = document.querySelector('#ldList .ld-acts'); if (!a) return null;
      const box = (e) => { const b = e.getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right, h: b.height }; };
      const btns = [...a.querySelectorAll('button')].map((e) => ({ text: e.textContent.trim(), ...box(e) }));
      return { list: box(L), acts: box(a), name: box(a.querySelector('.ld-name')), btns, sideways: L.scrollWidth - L.clientWidth, sheet: Math.round(document.querySelector('#sheet').getBoundingClientRect().height), opts: document.body.classList.contains('ld-opts'), min: localStorage.getItem('ia-sheet-min'), row: box(a.closest('.ld-row')) };
    });
    console.log(w, h, 'list', Math.round(m.list.t), Math.round(m.list.b), 'options', Math.round(m.acts.t), Math.round(m.acts.b), 'sheet', sheetFull, '->', m.sheet);
    assert.ok(m, 'the options open');
    assert.ok(m.opts, 'the edit panel folds while they are open');
    assert.ok(m.sheet < sheetFull * 0.5, `the edit panel is folded to its name line (${sheetFull} -> ${m.sheet})`);
    assert.equal(m.min, '0', 'folding for the options is not saved as the panel folded');
    assert.ok(m.name.t >= m.list.t - 1, 'the name box at the top of the options is in view');
    for (const b of m.btns) {
      assert.ok(b.t >= m.list.t - 1 && b.b <= m.list.b + 1, `${b.text} is in view in the list at ${w}x${h} (${Math.round(b.t)}..${Math.round(b.b)} in ${Math.round(m.list.t)}..${Math.round(m.list.b)})`);
      assert.ok(b.h >= 43.5, `${b.text} is 44 pt tall`);
    }
    assert.ok(m.btns.some((b) => b.text === 'Delete') && m.btns.some((b) => b.text === 'Zoom to it'), 'Zoom to it and Delete are there');
    assert.ok(m.name.r <= m.acts.r + 0.5 && m.name.l >= m.acts.l - 0.5, `the name box stays inside the panel (${Math.round(m.name.r)} vs ${Math.round(m.acts.r)})`);
    assert.ok(m.sideways <= 1, 'the list does not scroll sideways: ' + m.sideways);
    // a second tap on the line closes them and the edit panel comes back in full
    c = await lineAt('lo30'); await p.touchscreen.tap(c.x, c.y); await wait(700);
    let st = await p.evaluate(() => ({ acts: !!document.querySelector('#ldList .ld-acts'), opts: document.body.classList.contains('ld-opts'), sheet: Math.round(document.querySelector('#sheet').getBoundingClientRect().height) }));
    assert.ok(!st.acts && !st.opts && st.sheet >= sheetFull - 2, 'a second tap closes them and the edit panel is whole again: ' + JSON.stringify(st));
    // the edit panel's arrow closes them too, and leaves the panel open
    c = await lineAt('lo30'); await p.touchscreen.tap(c.x, c.y); await wait(600);
    await p.click('#bSheetMin'); await wait(600);
    st = await p.evaluate(() => ({ acts: !!document.querySelector('#ldList .ld-acts'), opts: document.body.classList.contains('ld-opts'), min: document.querySelector('#sheet').classList.contains('min'), sheet: Math.round(document.querySelector('#sheet').getBoundingClientRect().height) }));
    assert.ok(!st.acts && !st.opts && !st.min && st.sheet >= sheetFull - 2, 'the arrow closes the options and the panel stays open: ' + JSON.stringify(st));
    // picking another tattoo closes them, so its edit panel shows in full
    c = await lineAt('lo30'); await p.touchscreen.tap(c.x, c.y); await wait(600);
    assert.ok(await p.evaluate(() => document.body.classList.contains('ld-opts')), 'open again');
    await p.evaluate(() => window.__ink.select('lo5')); await wait(700);
    st = await p.evaluate(() => ({ acts: !!document.querySelector('#ldList .ld-acts'), opts: document.body.classList.contains('ld-opts'), sheet: Math.round(document.querySelector('#sheet').getBoundingClientRect().height) }));
    assert.ok(!st.acts && !st.opts && st.sheet > 100, 'a new pick closes them: ' + JSON.stringify(st));
    // the ... button on a line that is not selected opens its options in view as well
    const more = await p.evaluate(() => { const b = document.querySelector('#ldList .ld-row[data-id="lo20"] .ld-more'); b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await p.touchscreen.tap(more.x, more.y); await wait(900);
    const d = await p.evaluate(() => { const L = document.querySelector('#ldList').getBoundingClientRect(), del = [...document.querySelectorAll('#ldList .ld-acts button')].find((b) => b.textContent.trim() === 'Delete'); const r = del && del.getBoundingClientRect(); return r ? { inView: r.top >= L.top - 1 && r.bottom <= L.bottom + 1 } : null; });
    assert.ok(d && d.inView, '... on another line shows its options in view');
    await p.evaluate(() => window.__ink.select(null)); await wait(400);
    assert.ok(!(await p.evaluate(() => document.body.classList.contains('ld-opts'))), 'Done with nothing picked leaves nothing folded');
  }
  console.log("PASS t224 a Layers line's options have room at four iPad sizes");
}
