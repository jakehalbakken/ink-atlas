// Every sitting in a calendar file has its own UID: a calendar keeps one event per UID, so two pieces
// whose names start alike, share no plain letters, or are the same, must not give the same UID.
// Run: node tools/tests/sitting-uid-unit.mjs
import assert from 'node:assert/strict';
import { planSittings, planCalendarFile, sittingsCalendar } from '../../src/sittings.js';
const one = () => planSittings({ lo: 2, hi: 3, sessions: 1 }, { start: '2026-12-12' });
const uids = (ics) => (ics.replace(/\r\n /g, '').match(/^UID:.*$/gm) || []);
const stamp = new Date('2026-12-11T10:00:00Z');
// names that start alike, names with no plain letters, the same name twice: each its own UID
const cases = [
  [{ name: 'Peony on the left forearm', id: 't1' }, { name: 'Peony on the left forearm, inner', id: 't2' }],
  [{ name: '蓮', id: 't3' }, { name: '鶴', id: 't4' }],
  [{ name: 'Tattoo', id: 't5' }, { name: 'Tattoo', id: 't6' }],
];
for (const pair of cases) {
  const ics = planCalendarFile(pair.map((p) => ({ name: p.name, plan: one(), id: p.id })), stamp);
  const u = uids(ics);
  assert.equal(u.length, 2, pair[0].name);
  assert.notEqual(u[0], u[1], `${pair[0].name} and ${pair[1].name} share a UID`);
}
// without an id, names that start alike or have no plain letters still differ
for (const [a, b] of [['Peony on the left forearm', 'Peony on the left forearm, inner'], ['蓮', '鶴']]) {
  const ics = planCalendarFile([{ name: a, plan: one() }, { name: b, plan: one() }], stamp);
  const u = uids(ics); assert.notEqual(u[0], u[1], `${a} and ${b} without ids`);
}
// one piece's own file and the whole plan's file give that sitting the same UID
const own = uids(sittingsCalendar('Rose', one(), stamp, '', 't9'))[0];
const all = uids(planCalendarFile([{ name: 'Rose', plan: one(), id: 't9' }], stamp))[0];
assert.equal(own, all);
assert.match(own, /^UID:20261212-1-t9@ink-atlas$/);
console.log('PASS sitting-uid-unit');
