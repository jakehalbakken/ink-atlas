// Calendar lines fold at 75 bytes without splitting a character: a name with an emoji, accented
// letters or another alphabet keeps every character whole, no line runs past 75 bytes, and
// unfolding gives back exactly what was written. Run: node tools/tests/ics-fold-unit.mjs
import assert from 'node:assert/strict';
import { planSittings, sittingsCalendar, planCalendarFile, foldLine } from '../../src/sittings.js';
const plan = planSittings({ lo: 6, hi: 8, sessions: 2 }, { start: '2026-12-12' });
const lone = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
const enc = new TextEncoder();
for (let k = 0; k < 160; k++) {
  const name = 'R'.repeat(k) + ' 🌹🌹 Rosé 蓮 peony', wear = 'Wear a tank top 🌹 so the spot is open.';
  for (const ics of [sittingsCalendar(name, plan, new Date('2026-12-11T00:00:00Z'), wear, 't1'), planCalendarFile([{ name, plan, wear, id: 't1' }], new Date('2026-12-11T00:00:00Z'))]) {
    assert.ok(!lone.test(ics), `a character split in two at ${k}`);
    for (const l of ics.split('\r\n')) assert.ok(enc.encode(l).length <= 75, `line over 75 bytes at ${k}: ${l}`);
    const flat = ics.replace(/\r\n /g, '');
    assert.ok(flat.includes(`SUMMARY:${name}: sitting 1 of 2`), `name whole after unfolding at ${k}`);
    assert.ok(flat.includes(wear), 'wear line whole');
  }
}
// a plain line folds as before: 75, then a space and 74 at a time
const plain = 'X'.repeat(200), f = foldLine(plain).split('\r\n');
assert.deepEqual(f.map((l) => l.length), [75, 75, 52]); assert.equal(f.slice(1).every((l) => l[0] === ' '), true);
assert.equal(foldLine('short'), 'short');
console.log('PASS ics-fold-unit');
