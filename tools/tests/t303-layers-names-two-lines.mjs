// QA batch 121: a tattoo's name in Layers takes up to two lines, and one longer than that is
// shortened in the middle so its ending shows: names that differ only at the end ("... (left)"
// and "... (right)") read apart; they used to be cut to the same start ("Sunflower ste…").
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.evaluate(() => { const c = document.querySelector('#coachOk'); c && c.click(); });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  const names = ['Sunflower stem with leaves (left)', 'Sunflower stem with leaves (right)', 'Sunburst (sample)', 'Rose', 'W'.repeat(60)];
  await p.evaluate((names) => { const s = structuredClone(window.__ink.state()); const t = s.tattoos[0]; s.tattoos = names.map((n, i) => ({ ...structuredClone(t), id: 'n' + i, name: n })); window.__ink.loadState(s); }, names);
  await wait(700);
  const sizes = [[1180, 820], [820, 1180], [1366, 1024], [1024, 1366], [1133, 744], [744, 1133], [1210, 834]];
  for (const [w, h] of sizes) {
    await p.setViewport({ width: w, height: h }); await wait(500);
    const rows = await p.evaluate(() => [...document.querySelectorAll('#ldList .ld-tat')].map((l) => {
      const b = l.querySelector('b'), r = l.getBoundingClientRect(), lh = parseFloat(getComputedStyle(b).lineHeight);
      return { text: b.textContent, full: b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1, lines: Math.round(b.clientHeight / lh), top: r.top, bottom: r.bottom, h: r.height, label: l.getAttribute('aria-label') };
    }));
    assert.equal(rows.length, names.length, `${w}x${h}: a line per tattoo`);
    for (const r of rows) assert.ok(r.full, `${w}x${h}: "${r.text}" fits its line`);
    for (const r of rows) assert.ok(r.lines <= 2, `${w}x${h}: "${r.text}" takes at most two lines (${r.lines})`);
    for (const [i, r] of rows.entries()) assert.ok(r.label.startsWith(names[i] + ','), `${w}x${h}: the whole name "${names[i].slice(0, 20)}" stays in the line's label`);
    assert.ok(rows[0].text.endsWith('(left)') && rows[1].text.endsWith('(right)'), `${w}x${h}: the left and right copies read apart: "${rows[0].text}" / "${rows[1].text}"`);
    assert.ok(rows[0].text.startsWith('Sunflower'), `${w}x${h}: the start is kept`);
    assert.equal(rows[2].text, names[2], `${w}x${h}: "Sunburst (sample)" reads in full`);
    assert.ok(rows[4].text.includes('…') && rows[4].text.endsWith('WWWWWW') && rows[4].lines === 2, `${w}x${h}: a 60-letter name is shortened in the middle on two lines: "${rows[4].text}"`);
    for (const r of rows) assert.ok(r.h >= 44, `${w}x${h}: "${r.text.slice(0, 20)}" is at least 44 pt tall (${r.h})`);
    for (let i = 1; i < rows.length; i++) assert.ok(rows[i].top >= rows[i - 1].bottom - 0.5, `${w}x${h}: lines ${i - 1} and ${i} do not overlap`);
    const short = rows[3];
    assert.equal(short.lines, 1, `${w}x${h}: a short name stays on one line`);
  }
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t303 long names in Layers read apart');
}
