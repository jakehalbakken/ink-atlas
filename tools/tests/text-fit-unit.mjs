// fitText: the whole line when it fits, whole words and … when it doesn't, letters for one long word.
import assert from 'node:assert/strict';
import { fitText } from '../../src/text-fit.js';
const m = (s) => s.length * 10; // every letter 10 wide
assert.equal(fitText(m, 'Rose', 100), 'Rose');
assert.equal(fitText(m, '  Rose   on  the arm ', 200), 'Rose on the arm', 'spaces tidied');
assert.equal(fitText(m, 'Peonies and a swallow across the collarbone', 200), 'Peonies and a…', 'whole words, then …');
assert.ok(m(fitText(m, 'Peonies and a swallow across the collarbone', 200)) <= 200, 'never wider than the room');
assert.equal(fitText(m, 'Supercalifragilistic', 100), 'Supercali…', 'one long word is cut by letters');
assert.equal(fitText(m, 'Rose, lily and more', 90), 'Rose…', 'no comma left before …');
assert.equal(fitText(m, '', 100), '');
assert.equal(fitText(m, null, 100), '');
console.log('PASS text-fit-unit');
