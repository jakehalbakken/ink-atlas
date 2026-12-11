// A twin on the other side of the body keeps its side at the end of its name, keeps the whole
// name up to the 60 letters a save keeps, and never takes a name already used (QA batch 110).
// node tools/tests/side-name-unit.mjs
import assert from 'node:assert/strict';
import { sideCopyName } from '../../src/layer-ops.js';
import { planBodySymmetry } from '../../src/placement-tools.js';

const st = (...names) => ({ tattoos: names.map((name, i) => ({ id: 'n' + i, name })) });
assert.equal(sideCopyName(st('Rose'), 'Rose', 'left'), 'Rose (left)');
assert.equal(sideCopyName(st('Rose (left)'), 'Rose', 'left'), 'Rose 2 (left)', 'a second twin on the same side');
assert.equal(sideCopyName(st('Rose (left)', 'Rose 2 (left)'), 'Rose (left)', 'left'), 'Rose 3 (left)');
assert.equal(sideCopyName(st('Rose (left)'), 'Rose (left)', 'left', 'n0'), 'Rose (left)', 'the one renamed is left out');
const long = 'My grandmother’s rose with her name and the date she was born';
for (const side of ['left', 'right']) {
  const n = sideCopyName(st(), long, side);
  assert.ok(n.length <= 60, 'kept to 60: ' + n.length);
  assert.ok(n.endsWith(` (${side})`), 'the side stays on the end: ' + n);
  assert.ok(n.startsWith(long.slice(0, 40)), 'never shorter than 40 letters of the name');
}
const fifty = 'Peonies and a swallow across the left collarbone';
assert.equal(sideCopyName(st(), fifty, 'right'), fifty + ' (right)', 'a 48 letter name is kept whole');
assert.equal(sideCopyName(st(), '   ', 'left'), 'Tattoo (left)');
assert.equal(sideCopyName(st(), 'Rose · opposite side', 'left'), 'Rose (left)', 'the old opposite side ending goes');

// Line up tattoos > Copy to the other side names its copy the same way
const t = { id: 'a', name: 'Rose (left)', pos: [0.1, 1.3, 0.1], normal: [0.3, 0, 0.95], width: 0.05, aspect: 1, rot: 0, status: 'planned' };
const project = (p, n) => ({ pos: p, normal: n });
let plan = planBodySymmetry([t], 'a', project, 'b');
assert.equal(plan.additions[0].name, 'Rose (right)', 'not Rose (left) · opposite side');
plan = planBodySymmetry([t, { ...t, id: 'b', name: 'Rose (right)' }], 'a', project, 'c');
assert.equal(plan.additions[0].name, 'Rose 2 (right)', 'a second copy gets its own name');
plan = planBodySymmetry([{ ...t, name: long }], 'a', project, 'b');
assert.ok(plan.additions[0].name.length <= 60 && plan.additions[0].name.endsWith(' (right)'), plan.additions[0].name);
console.log('PASS side-name-unit: twins keep their side and whole name, and never share a name');
