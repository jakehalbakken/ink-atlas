// cutText and every name or note cut to its limit: a cut never leaves half of an emoji behind.
import assert from 'node:assert/strict';
import { cutText, fitText } from '../../src/text-fit.js';
import { cleanState } from '../../src/project.js';
import { renameFolder } from '../../src/body-areas.js';
import { kindOf } from '../../src/export-names.js';
const lone = (s) => /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(s);
const name59 = 'A'.repeat(59) + '🌹';            // 61 characters as JavaScript counts them
assert.equal(cutText('Rose', 60), 'Rose');
assert.equal(cutText(name59, 60), 'A'.repeat(59), 'the emoji goes whole, not half of it');
assert.ok(!lone(cutText(name59, 60)));
assert.equal(cutText('Rosé ❤️ lily', 6), 'Rosé ', 'a heart with its colour mark stays together or goes');
assert.equal(cutText('👨‍👩‍👧 family', 4), '', 'a joined emoji is never cut into its parts');
assert.equal(cutText(null, 5), '');
for (let n = 0; n < 40; n++) { const s = '鶴🌸'.repeat(10) + 'é'.normalize('NFD').repeat(5); assert.ok(!lone(cutText(s, n)) && cutText(s, n).length <= n, 'cut at ' + n); }
// one long word of emoji fitted to a width keeps whole emoji
const m = (s) => [...s].length * 10;
const f = fitText(m, '🌹'.repeat(30), 100);
assert.ok(!lone(f) && f.endsWith('…'), 'fitText keeps whole emoji: ' + JSON.stringify(f));
// a saved project with long names and notes ending in an emoji
const st = cleanState({ v: 2, tattoos: [{ id: 'a', img: 'k', name: name59, note: 'n'.repeat(499) + '🌿', made: { artist: 'B'.repeat(59) + '🖤' }, pos: [0, 0, 0], normal: [0, 0, 1], width: 0.1, aspect: 1, tri: 0, w: [1, 0, 0] }] }, () => true);
const t = st && st.state && st.state.tattoos[0];
assert.ok(t, 'the tattoo is kept');
{
  assert.ok(!lone(t.name), 'name whole: ' + JSON.stringify(t.name.slice(-3)));
  assert.equal(t.name, 'A'.repeat(59));
  if (t.note) assert.ok(!lone(t.note), 'note whole');
  if (t.made && t.made.artist) assert.ok(!lone(t.made.artist), 'artist whole');
}
// a folder renamed with an emoji at the limit
const s2 = { tattoos: [], groups: [{ id: 'g', name: 'Old' }] };
assert.ok(renameFolder(s2, 'g', 'F'.repeat(59) + '🦋'));
assert.ok(!lone(s2.groups[0].name), 'folder name whole');
// a saved file's kind keeps whole emoji
assert.ok(!lone(kindOf('Ink It Through - ' + 'x'.repeat(59) + '🌙.png', '')), 'file name whole');
console.log('PASS text-cut-unit');
