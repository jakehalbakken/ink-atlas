// QA batch 117: a name's first letter and the notes and answers cut to their limits keep an
// emoji or accented letter whole (no half emoji, which shows as a box or a question mark).
import assert from 'node:assert/strict';
import { firstLetter } from '../../src/text-fit.js';
import { parseAnswers, cleanReview } from '../../src/approval.js';
import { cleanRegion, cleanSession, startingRegion } from '../../src/measured-region.js';

const lone = (s) => /[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/.test(s);

assert.equal(firstLetter('🌹 Rose'), '🌹');
assert.equal(firstLetter('élan'), 'É');
assert.equal(firstLetter('  liv'), 'L');
assert.equal(firstLetter(''), '?');
assert.equal(firstLetter(null), '?');
assert.equal(firstLetter('👍🏽 Sam'), '👍🏽');

const pad = (n) => 'a'.repeat(n);
const asks = [{ ref: 'ABCDE', ids: ['t1'] }];
const r = parseAnswers(`ref ABCDE\nFrom: ${pad(59)}🌵 the artist\n1 change: ${pad(299)}🌵 more\nAlso: ${pad(499)}🌵 end`, asks, [{ id: 't1', name: 'Rose' }]);
assert.ok(!lone(r.by), 'who it is from has no half emoji: ' + JSON.stringify(r.by.slice(-2)));
assert.ok(!lone(r.note), 'the note has no half emoji');
assert.equal(r.answers.length, 1);
assert.ok(!lone(r.answers[0].note), 'the answer has no half emoji');
assert.ok(r.answers[0].note.startsWith('aaa'));

const rv = cleanReview({ verdict: 'changes', note: pad(299) + '🌵', by: pad(59) + '🌵' });
assert.equal(rv.note, pad(299)); assert.equal(rv.by, pad(59));

const s = cleanSession({ id: 's1', at: '', calib: 1, ppi: 300, w: 10, h: 10, wMm: 10, hMm: 10, originMm: [0, 0], name: pad(79) + '🌵', layers: [pad(59) + '🌵'] });
if (s) { assert.ok(!lone(s.name || ''), 'trip name whole'); assert.ok(!(s.layers || []).some(lone), 'layer names whole'); }

const reg = startingRegion('legR');
const c = cleanRegion({ ...reg, fitted: { at: '2026-12-11', ok: true, note: pad(299) + '🌵' } });
assert.ok(c && c.fitted && !lone(c.fitted.note), 'fitting note whole');
console.log('letter-cut-unit: all good');
