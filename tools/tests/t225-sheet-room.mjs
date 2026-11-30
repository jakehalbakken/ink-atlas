// More room in the edit panel (2026-11-30, QA). With two tattoos in Layers a third of the right-hand
// column stood empty above the edit panel while More controls scrolled in what was left, More controls
// broke its own name over two lines, and in About this spot a button like Show that pose squeezed its
// words into a column four words wide. Layers now asks only for the room its lines take (still keeping
// three lines in a big project), the name stays on one line and the button goes under its words.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const SIZES = [[820, 1180], [744, 1133], [1180, 820], [1366, 1024]];
  let first = true;
  for (const [w, h] of SIZES) {
    await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 });
    if (!first) await p.reload(); first = false;
    await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1000);
    if (!(await p.evaluate(() => !!document.querySelector('#ldList .ld-tat')))) { await p.click('#ldToggle'); await wait(500); }
    const id = await p.evaluate(() => document.querySelector('#ldList .ld-tat').dataset.id);
    await p.evaluate((id) => window.__ink.select(id), id); await wait(900);
    await p.evaluate(() => { const d = document.querySelector('#editorAdvanced'); if (!d.open) d.querySelector('summary').click(); document.querySelectorAll('#editorAdvanced details.fold').forEach((f) => { f.open = true; }); }); await wait(900);
    const m = await p.evaluate(() => {
      const L = document.querySelector('#layersDock').getBoundingClientRect(), list = document.querySelector('#ldList'), lr = list.getBoundingClientRect(), lines = [...list.querySelectorAll('.ld-row')];
      const lastBottom = lines.length ? lines[lines.length - 1].getBoundingClientRect().bottom : lr.top;
      const sh = document.querySelector('#sheet'), S = sh.getBoundingClientRect();
      const sum = document.querySelector('#editorAdvanced > summary'), tn = [...sum.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()), rg = document.createRange(); rg.selectNodeContents(tn); const tr = [...rg.getClientRects()].filter((r) => r.width > 1);
      const rows = ['#stretchRow', '#readRow', '#lineRow', '#evenRow'].map((s) => document.querySelector(s)).filter((r) => r && !r.hidden && r.offsetParent).map((r) => { const t = r.firstElementChild.getBoundingClientRect(), b = r.querySelector('.btn:not([hidden])'), br = b && b.getBoundingClientRect(), rr = r.getBoundingClientRect(); return { id: r.id, words: Math.round(t.width), btn: br && { h: br.height, l: br.left, r: br.right }, row: { l: rr.left, r: rr.right } }; });
      return { lines: lines.length, empty: Math.round(lr.bottom - lastBottom), layers: Math.round(L.height), sheet: Math.round(S.height), gap: Math.round(S.top - L.bottom), scrolls: sh.scrollHeight > sh.clientHeight + 2, titleLines: new Set(tr.map((r) => Math.round(r.top))).size, rows, sideways: sh.scrollWidth - sh.clientWidth };
    });
    console.log(w, h, JSON.stringify(m));
    assert.ok(m.scrolls, 'More controls open: the edit panel has more than it can show');
    assert.ok(m.empty <= 24, `Layers leaves no empty room under its ${m.lines} lines while the edit panel scrolls (${m.empty} px)`);
    assert.ok(m.gap >= 4 && m.gap <= 16, 'Layers ends just above the edit panel: ' + m.gap);
    assert.equal(m.titleLines, 1, 'More controls keeps its name on one line');
    assert.ok(m.rows.length >= 2, 'About this spot shows its rows with buttons');
    for (const r of m.rows) {
      assert.ok(r.words >= 180, `${r.id}: its words keep room (${r.words} px)`);
      if (r.btn) { assert.ok(r.btn.h >= 43.5, `${r.id}: its button is 44 pt`); assert.ok(r.btn.l >= r.row.l - 0.5 && r.btn.r <= r.row.r + 0.5, `${r.id}: its button stays inside the row`); }
    }
    assert.ok(m.sideways <= 1, 'the edit panel does not scroll sideways');
    await p.screenshot({ path: `shots/t225-${w}x${h}.png` });
  }
  // a big project still keeps three lines of Layers above the edit panel
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 }); await p.reload();
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(800);
  await p.evaluate(async () => {
    const s = JSON.parse(JSON.stringify(window.__ink.state())), base = s.tattoos[0];
    s.tattoos = Array.from({ length: 30 }, (_, i) => ({ ...JSON.parse(JSON.stringify(base)), id: 'sr' + i, name: 'Piece ' + i, hidden: false }));
    window.__ink.loadState(s);
  }); await wait(1500);
  await p.evaluate(() => window.__ink.select('sr3')); await wait(900);
  await p.evaluate(() => { const d = document.querySelector('#editorAdvanced'); if (!d.open) d.querySelector('summary').click(); }); await wait(700);
  const big = await p.evaluate(() => { const list = document.querySelector('#ldList'), line = list.querySelector('.ld-row').getBoundingClientRect().height; return { shown: list.clientHeight / line }; });
  console.log('30 tattoos', JSON.stringify(big));
  assert.ok(big.shown >= 2.6, 'a big project keeps about three lines in view: ' + big.shown.toFixed(2));
  console.log('PASS t225 more room in the edit panel');
}
