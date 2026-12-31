// What Try designs keeps on the device (src/idea-keep.js): only whole, known things come back, hearted
// artwork is never dropped to make room, and making new designs is off unless a build or a device asks for
// the free stand-ins (src/idea-provider.js), with no key or address of a paid service in the app.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { cleanKept, trimMade, MOST_STARS } from '../../src/idea-keep.js';
import { ideaProvider, practiceProvider, serverProvider } from '../../src/idea-provider.js';

const rules = { rays: ['Original', 'Fan'], inks: ['Original', 'Black'], sampleIds: new Set(['P01', 'P02']) }, png = 'data:image/png;base64,AAAA';
for (const bad of [null, undefined, 3, 'x', {}, { v: 2, made: [], stars: [] }, { v: 1, made: 'x', stars: {} }]) assert.deepEqual(cleanKept(bad, rules), { v: 1, made: [], stars: [] });
const d = cleanKept({ v: 1, made: [{ id: 'I1', name: 'Rose', kind: 'import', src: png, thumb: png, extra: 1 }, { id: 'I1', src: png }, { id: 'P01', src: png }, { id: 'I2', src: 'https://example.com/a.png' }, { id: 'M3', kind: 'made', src: png, thumb: 'nope' }, null],
  stars: [{ id: 'P01', ray: 'Fan', tone: 'Original', thumb: png }, { id: 'P01', ray: 'Fan', tone: 'Original' }, { id: 'P01', ray: 'Zig', tone: 'Original' }, { id: 'gone', ray: 'Fan', tone: 'Original' }, { id: 'I1', ray: 'Original', tone: 'Black' }] }, rules);
assert.deepEqual(d.made.map((m) => [m.id, m.name, m.kind, m.thumb]), [['I1', 'Rose', 'import', png], ['M3', 'Untitled', 'made', null]]);
assert.deepEqual(d.stars.map((s) => [s.id, s.ray, s.tone]), [['P01', 'Fan', 'Original'], ['I1', 'Original', 'Black']]);
assert.ok(cleanKept({ v: 1, made: Array.from({ length: 90 }, (_, i) => ({ id: 'I' + i, src: png })), stars: Array.from({ length: 90 }, (_, i) => ({ id: 'I' + i, ray: 'Fan', tone: 'Black' })) }, rules).stars.length === MOST_STARS);
const many = Array.from({ length: 30 }, (_, i) => ({ id: 'I' + i })), kept = trimMade(many, [{ id: 'I0' }, { id: 'I3' }], 10).map((m) => m.id);
assert.deepEqual(kept, ['I0', 'I3', 'I22', 'I23', 'I24', 'I25', 'I26', 'I27', 'I28', 'I29'], 'the hearted ones however old, then the newest, in order');

// off by default; the stand-ins are free and say so; the paid way needs a server and passes only what it was given
assert.equal(ideaProvider(), null, 'making new designs is off');
const pr = practiceProvider({ wait: 0, pick: [{ name: 'Orbit', src: png }] }); assert.equal((await pr.quote({ count: 4 })).totalUSD, 0); const rows = await pr.generate('x', { count: 3 }, undefined); assert.equal(rows.length, 3); assert.match(rows[0].name, /^Stand-in/);
const calls = [], sv = serverProvider(async (name, body) => { calls.push([name, body]); return name === 'quote' ? { id: 'q1', totalUSD: 0.3 } : { designs: [{ name: 'a', src: png }] }; });
assert.equal((await sv.quote({ count: 1, prompt: 'x' })).id, 'q1'); assert.equal((await sv.generate('q1', { prompt: 'x', count: 1 })).length, 1); assert.deepEqual(calls[1], ['generate', { quoteId: 'q1', prompt: 'x', count: 1 }]);
for (const f of await readdir(new URL('../../src/', import.meta.url))) if (f.endsWith('.js') && f !== 'body.js') { const t = await readFile(new URL('../../src/' + f, import.meta.url), 'utf8'); assert.ok(!/api\.openai\.com|sk-[A-Za-z0-9_-]{20}|OPENAI_API_KEY|fal\.run/.test(t), f + ' has no paid service or key in it'); }
console.log('PASS idea-keep-unit');
