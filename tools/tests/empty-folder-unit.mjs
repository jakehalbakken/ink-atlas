// QA batch 104: dragging the last line out of a folder, or merging the last pieces of a folder into one
// outside it, takes the emptied folder with it; a folder that still holds tattoos stays.
// Run: node tools/tests/empty-folder-unit.mjs
import assert from 'node:assert/strict';
import { moveLine, applyMerge } from '../../src/layer-ops.js';

const mk = () => ({
  groups: [{ id: 'g1', name: 'Arm' }, { id: 'g2', name: 'Leg' }],
  tattoos: [
    { id: 'a', name: 'Rose', group: 'g1' },
    { id: 'b', name: 'Sun', group: 'g2' },
    { id: 'c', name: 'Moon', group: 'g2' },
    { id: 'd', name: 'Star' },
  ],
});
const names = (s) => s.groups.map((g) => g.name);

// the only line in Arm dragged out of it: Arm goes
let s = mk(); assert.equal(moveLine(s, 'a', { group: null }), true); assert.deepEqual(names(s), ['Leg']);
// the only line in Arm dragged into Leg: Arm goes, Leg stays with three
s = mk(); moveLine(s, 'a', { before: 'b' }); assert.deepEqual(names(s), ['Leg']); assert.equal(s.tattoos.filter((t) => t.group === 'g2').length, 3);
// one of two lines in Leg dragged out: Leg stays
s = mk(); moveLine(s, 'b', { group: null }); assert.deepEqual(names(s), ['Arm', 'Leg']);
// reordered inside its own folder: the folder stays
s = mk(); moveLine(s, 'c', { before: 'b' }); assert.deepEqual(names(s), ['Arm', 'Leg']);
// an empty folder the move had nothing to do with stays as it was
s = mk(); s.groups.push({ id: 'g3', name: 'Back' }); moveLine(s, 'b', { group: null }); assert.deepEqual(names(s), ['Arm', 'Leg', 'Back']);

// merging Sun and Moon (both in Leg) into Star (no folder): Leg goes
s = mk(); applyMerge(s, ['b', 'c', 'd'], 'd', { id: 'd', name: 'Star' }); assert.deepEqual(names(s), ['Arm']);
// merging Rose into Moon (in Leg): Arm goes, Leg stays
s = mk(); applyMerge(s, ['a', 'c'], 'c', { id: 'c', name: 'Moon', group: 'g2' }); assert.deepEqual(names(s), ['Leg']);
// merging Sun into Moon, both in Leg: Leg stays
s = mk(); applyMerge(s, ['b', 'c'], 'c', { id: 'c', name: 'Moon', group: 'g2' }); assert.deepEqual(names(s), ['Arm', 'Leg']);
console.log('empty-folder-unit: all good');
