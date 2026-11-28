// Find any tool's scoring (QA batch 36): a word typed without its space finds the label with it,
// and a short label such as the Back view no longer comes up for backup.
// Run: node tools/tests/find-tools-unit.mjs
import assert from 'node:assert/strict';
import { search, wordsFor } from '../../src/find-tools.js';

const it = (label, where = 'Share') => ({ label, where, desc: '', words: wordsFor(label) });
const items = [it('Back', 'Top bar'), it('Back muscle', 'Body'), it('Back up project'), it('Cut out', 'Clean up'), it('Stencil for your artist', 'Edit'), it('Front', 'Top bar')];

const first = (q) => search(items, q).map((r) => r.label);
assert.equal(first('backup')[0], 'Back up project', 'backup finds Back up project first');
assert.ok(!first('backup').includes('Back'), 'backup does not offer the Back view');
assert.ok(!first('backup').includes('Back muscle'), 'backup does not offer Back muscle');
assert.equal(first('cutout')[0], 'Cut out', 'cutout finds Cut out');
assert.equal(first('back')[0], 'Back', 'back still finds the Back view first');
assert.ok(first('back').includes('Back up project'), 'back still lists Back up project');
assert.equal(first('stencil')[0], 'Stencil for your artist');
assert.deepEqual(first('xyz'), [], 'nothing for a word that is nowhere');
console.log('PASS find-tools-unit');
