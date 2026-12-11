// QA batch 118: project names, plan names, saved answers and notes never end in half an emoji.
import assert from 'node:assert/strict';
import { planningName } from '../../src/planning.js';
import { projectLabel, counterKey } from '../../src/export-names.js';
import { cleanAsks } from '../../src/approval.js';
import { saveBodyNote } from '../../src/body-notes.js';

const lone = (s) => /[\ud800-\udbff](?![\udc00-\udfff])|(?:^|[^\ud800-\udbff])[\udc00-\udfff]/.test(s);
const pad = (n, c = 'a') => c.repeat(n);

// a project name with an emoji right at the 40-letter cut
const proj = pad(39) + '🌵 ankle';
const label = projectLabel(proj);
assert.ok(!lone(label), 'file name project part has no half emoji: ' + JSON.stringify(label.slice(-3)));
assert.ok(!lone(counterKey('ink-atlas-sizes.png', proj)), 'export counter key whole');

// a plan name at the 80-letter cut, and its numbered copy
const name = pad(79) + '🌹';
const first = planningName(new Set(), name);
assert.ok(!lone(first), 'plan name whole: ' + JSON.stringify(first.slice(-3)));
const second = planningName(new Set([first]), pad(77) + '🌹🌹 x');
assert.ok(!lone(second), 'numbered plan name whole: ' + JSON.stringify(second.slice(-4)));
const dup = planningName(new Set([pad(78) + '🌹']), pad(78) + '🌹');
assert.ok(!lone(dup) && / 2$/.test(dup), 'numbered copy whole and numbered: ' + JSON.stringify(dup.slice(-5)));

// an answer kept from an approval page
const asks = cleanAsks([{ ref: 'ABCDE', ids: ['a'], at: 1, reply: { by: pad(59) + '🖤 Mar', note: pad(499) + '🔥 yes', at: '2026-12-11' } }]);
assert.ok(!lone(asks[0].reply.by), 'answer by whole');
assert.ok(!lone(asks[0].reply.note), 'answer note whole');

// a note on the body
const st = { tattoos: [], notes: [] };
saveBodyNote(st, { text: pad(4999) + '🌿 more' });
assert.ok(!lone(st.notes[0].text) && st.notes[0].text.length <= 5000, 'body note whole');

// plain names are unchanged
assert.equal(projectLabel('My sleeve'), 'My sleeve');
assert.equal(planningName(new Set(['Front']), 'Front'), 'Front 2');
console.log('name-cut-unit: all good');
