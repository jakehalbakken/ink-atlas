// The words on the screen are American English (tools/us-spelling.mjs); names in the code are left alone.
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { american, fixJs, fixHtml, files } from '../us-spelling.mjs';
assert.equal(american('Colour the centre grey, wrap it round your arm. Round the wrist.'), 'Color the center gray, wrap it around your arm. Around the wrist.');
assert.equal(american('a round shape, .lk-colour, inkColour(x), data-colour="1"'), 'a round shape, .lk-colour, inkColour(x), data-colour="1"');
assert.equal(fixJs("const m = 'colour', t = 'Pick a colour'; // the colour\nx.colour = `<b class=\"colour\">Blend and colour</b>`;"), "const m = 'colour', t = 'Pick a color'; // the colour\nx.colour = `<b class=\"colour\">Blend and color</b>`;");
const left = [];
for (const f of files(false)) { const s = readFileSync(f, 'utf8'); if ((f.endsWith('.html') ? fixHtml(s) : fixJs(s)) !== s) left.push(f); }
assert.deepEqual(left, [], 'run node tools/us-spelling.mjs --fix');
console.log('PASS us-spelling-unit');
