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
// QA batch 51: a word spelt one letter off, small words like how and to, and more everyday words
assert.equal(first('stencel')[0], 'Stencil for your artist', 'stencel, one letter off, finds Stencil');
assert.equal(first('how do i make a stencil')[0], 'Stencil for your artist', 'how, do, i and a are left out');
assert.deepEqual(first('frnt'), [], 'a four-letter word one letter off is not guessed at');
const more = [it('Ink strength', 'Selected tattoo'), it('Clean up', 'Selected tattoo'), it('Light', 'Preview'), it('Right', 'Top bar'), it('Projects', 'Plan')];
const pick = (q) => search(more, q).map((r) => r.label);
assert.equal(pick('opacity')[0], 'Ink strength', 'opacity finds Ink strength');
assert.equal(pick('transparency')[0], 'Ink strength', 'transparency finds Ink strength');
assert.equal(pick('blur')[0], 'Clean up', 'blur finds Clean up');
assert.equal(pick('new project')[0], 'Projects', 'new project finds Projects');
assert.ok(!pick('light').includes('Right'), 'light does not offer the Right view');
// two tattoos with one name are two rows, but the same tool in two places is still one (QA batch 161)
{
  const items = [{ label: 'Pasted picture', where: 'Planned tattoo', desc: 'Left forearm', words: 'tattoo layer', tattoo: 'a' }, { label: 'Pasted picture', where: 'Planned tattoo', desc: 'Right calf', words: 'tattoo layer', tattoo: 'b' }, { label: 'Stencil', where: 'Share', words: '' }, { label: 'Stencil', where: 'Share', words: '' }];
  assert.deepEqual(search(items, 'pasted').map((r) => r.tattoo), ['a', 'b'], 'each tattoo has its row');
  assert.equal(search(items, 'stencil').length, 1, 'a tool is still listed once');
}
console.log('PASS find-tools-unit');
