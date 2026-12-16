// What changed since you last looked (src/changes.js).
import assert from 'node:assert/strict';
import { changesBetween } from '../../src/changes.js';
import { cleanReacts, cleanSuggest } from '../../src/project.js';
import { mergeStates } from '../../src/merge.js';

const T = (id, more) => ({ id, name: id, img: 'k' + id, width: 0.1, rot: 0, pos: [0, 1, 0], ...more });
const before = { skin: 1, muscle: 0.5, tattoos: [T('Rose'), T('Koi'), T('Moth')], notes: [{ id: 'n1', text: 'old', by: 'Jake' }] };
const after = JSON.parse(JSON.stringify(before));
after.tattoos[0].pos = [0, 1.02, 0]; after.tattoos[0].width = 0.12;
after.tattoos[1].review = { verdict: 'changes', note: 'a little smaller please', by: 'Artist' };
after.tattoos = after.tattoos.filter((t) => t.id !== 'Moth');
after.tattoos.push(T('Swallow'));
after.notes.push({ id: 'n2', text: 'move it up', by: 'Artist', pin: { tri: 1, w: [1, 0, 0] } }, { id: 'n3', text: 'mine', by: 'Jake' });
after.refs = [{ id: 'r1', img: 'x', by: 'Artist' }, { id: 'r2', img: 'y', by: 'Artist' }];
after.muscle = 0.7;
const got = changesBetween(before, after, { me: 'Jake', inches: (w) => w * 100 / 2.54 });
const texts = got.map((c) => c.text);
assert.deepEqual(texts, [
  '"Rose": moved it, made it bigger (3.9 to 4.7 in)',
  'Artist asked for a change on "Koi": "a little smaller please"',
  'Added "Swallow"',
  'Removed "Moth"',
  'Artist commented: "move it up"',
  'Artist added 2 reference pictures',
  'Changed the body shape',
]);
// a small size change never reads "3.1 to 3.1", and ten inches and up read whole (QA batch 175)
{
  const grow = (a, b) => { const x = { skin: 1, tattoos: [T('Rose', { width: a })] }, y = JSON.parse(JSON.stringify(x)); y.tattoos[0].width = b; return changesBetween(x, y, { inches: (w) => w * 100 / 2.54 }).map((c) => c.text); };
  assert.deepEqual(grow(0.0775, 0.0799), ['"Rose": made it bigger (3.05 to 3.15 in)']);
  assert.deepEqual(grow(0.0787, 0.0889), ['"Rose": made it bigger (3.1 to 3.5 in)']);
  assert.deepEqual(grow(0.254, 0.3048), ['"Rose": made it bigger (10 to 12 in)']);
  assert.deepEqual(grow(0.2545, 0.2609), ['"Rose": made it bigger (10.02 to 10.27 in)']);
}
assert.equal(got[0].tattooId, 'Rose'); assert.equal(got[4].noteId, 'n2'); assert.equal(got[4].pinned, true);
assert.deepEqual(changesBetween(before, JSON.parse(JSON.stringify(before))), [], 'nothing changed');
// my own answer is not news to me
const mine = JSON.parse(JSON.stringify(before)); mine.tattoos[2].review = { verdict: 'approved', by: 'Jake' };
assert.deepEqual(changesBetween(before, mine, { me: 'Jake' }), []);
assert.deepEqual(changesBetween(before, mine, { me: 'Liv' }).map((c) => c.text), ['Jake said yes to "Moth"']);
assert.deepEqual(changesBetween(null, after), [], 'nothing to compare with');
// replies and resolving
const later = JSON.parse(JSON.stringify(after));
later.notes[1].replies = [{ id: 'r1', text: 'how much higher?', by: 'Jake' }, { id: 'r2', text: 'an inch', by: 'Artist' }];
later.notes[1].done = { by: 'Artist', at: '2026-11-15' };
assert.deepEqual(changesBetween(after, later, { me: 'Jake' }).map((c) => c.text), ['Artist replied to "move it up": "an inch"', 'Artist marked "move it up" resolved']);
assert.equal(changesBetween(after, later, { me: 'Jake' })[0].noteId, 'n2');
assert.deepEqual(changesBetween(after, later, { me: 'Artist' }).map((c) => c.text), ['Jake replied to "move it up": "how much higher?"']);
const reopened = JSON.parse(JSON.stringify(later)); delete reopened.notes[1].done;
assert.deepEqual(changesBetween(later, reopened, { me: 'Artist' }).map((c) => c.text), ['Reopened "move it up"']);
// mentions of me come first and say so
{
  const b = { tattoos: [], notes: [{ id: 'm1', text: 'old', by: 'Jake', replies: [] }] };
  const a = { tattoos: [T('New')], notes: [{ id: 'm1', text: 'old', by: 'Jake', replies: [{ id: 'x', text: '@jake smaller?', by: 'Liv' }] }, { id: 'm2', text: 'hi @Liv', by: 'Mara' }] };
  const c = changesBetween(b, a, { me: 'Jake H' });
  assert.equal(c[0].mention, true); assert.match(c[0].text, /^Liv mentioned you on "old": "@jake smaller\?"$/);
  assert.equal(c.find((x) => x.noteId === 'm2').mention, undefined, 'a mention of someone else is a comment');
}
// reactions: cleaned to one of each kind per person, merged from both sides, listed for the others
{
  assert.deepEqual(cleanReacts([{ e: '👍', by: 'Liv' }, { e: '👍', by: 'Liv' }, { e: '💩', by: 'Liv' }, { e: '🔥', by: '' }, { e: '❤️', by: 'Jake', id: 'x' }]),
    [{ id: '👍|Liv', e: '👍', by: 'Liv' }, { id: '❤️|Jake', e: '❤️', by: 'Jake' }]);
  const base = { notes: [{ id: 'n', text: 'Darker here', reacts: [{ id: '👀|Mara', e: '👀', by: 'Mara' }] }] };
  const l = JSON.parse(JSON.stringify(base)); l.notes[0].reacts.push({ id: '👍|Jake', e: '👍', by: 'Jake' });
  const r = JSON.parse(JSON.stringify(base)); r.notes[0].reacts = [{ id: '🔥|Liv', e: '🔥', by: 'Liv' }];
  const m = mergeStates(base, l, r);
  assert.deepEqual(m.notes[0].reacts.map((x) => x.id).sort(), ['🔥|Liv', '👍|Jake'].sort(), 'both added, the one taken back stays gone');
  const c = changesBetween(base, r, { me: 'Jake' });
  assert.ok(c.some((x) => x.kind === 'react' && x.text === 'Liv reacted 🔥 to "Darker here"'));
  assert.ok(!changesBetween(base, l, { me: 'Jake' }).some((x) => x.kind === 'react'), 'not my own');
}
// a suggested spot is kept only when it is a real placement
assert.equal(cleanSuggest({ tattooId: 'a', pos: [0, 1, 0], normal: [0, 0, 2], width: 5, rot: 0.5, wrap: 0.3, bend: 0, junk: 1 }).width, 0.9);
assert.deepEqual(cleanSuggest({ tattooId: 'a', pos: [0, 1, 0], normal: [0, 0, 2], width: 0.1, rot: 0.5, wrap: 0.3, bend: 0 }), { tattooId: 'a', pos: [0, 1, 0], normal: [0, 0, 1], width: 0.1, rot: 0.5, wrap: 0.3 });
assert.equal(cleanSuggest({ tattooId: 'a', pos: [0, 1], normal: [0, 0, 1], width: 0.1, rot: 0 }), null);
assert.equal(cleanSuggest({ pos: [0, 1, 0], normal: [0, 0, 1], width: 0.1, rot: 0 }), null);
assert.match(changesBetween({ notes: [] }, { notes: [{ id: 's', text: 'Bigger here', by: 'Mara', suggest: {} }] }, { me: 'Jake' })[0].text, /^Mara suggested a new spot: "Bigger here"$/);
// QA batch 162: a bend, a blend or colour change and ink strength are listed too
{
  const T = (x) => ({ tattoos: [{ id: 'a', name: 'Rose', pos: [0, 1, 0], width: 0.1, rot: 0, ...x }] });
  const one = (a, b) => changesBetween(T(a), T(b), { me: 'Jake' }).map((c) => c.text);
  const W = { n: 3, p: [0, 0, 0.5, 0, 1, 0, 0, 0.5, 0.5, 0.6, 1, 0.5, 0, 1, 0.5, 1, 1, 1] };
  assert.deepEqual(one({}, { warp: W }), ['"Rose": bent it']);
  assert.deepEqual(one({ warp: W }, {}), ['"Rose": took the bend out']);
  assert.deepEqual(one({ warp: W }, { warp: { ...W, p: W.p.map((v, i) => (i === 8 ? 0.7 : v)) } }), ['"Rose": changed how it is bent']);
  assert.deepEqual(one({}, { blend: 'screen' }), ['"Rose": changed its blend or colour']);
  assert.deepEqual(one({}, { adjust: { hue: 30 } }), ['"Rose": changed its blend or colour']);
  assert.deepEqual(one({ opacity: 0.92 }, { opacity: 0.5 }), ['"Rose": made the ink fainter']);
  assert.deepEqual(one({ opacity: 0.5 }, {}), ['"Rose": made the ink stronger']);
  assert.deepEqual(one({ opacity: 0.92 }, {}), []);
}
// QA batch 163: the artist note, the sitting dates, who did it and paint are listed too
{
  const T = (x) => ({ tattoos: [{ id: 'a', name: 'Rose', pos: [0, 1, 0], width: 0.1, rot: 0, ...x }] });
  const one = (a, b) => changesBetween(T(a), T(b), { me: 'Jake' }).map((c) => c.text);
  assert.deepEqual(one({}, { note: 'Fine lines' }), ['"Rose": added a note for the artist']);
  assert.deepEqual(one({ note: 'Fine lines' }, { note: 'Bold lines' }), ['"Rose": changed the note for the artist']);
  assert.deepEqual(one({ note: 'Fine lines' }, {}), ['"Rose": took off the note for the artist']);
  assert.deepEqual(one({}, { sittings: { start: '2027-01-05' } }), ['"Rose": changed the sitting dates']);
  assert.deepEqual(one({ sittings: { start: '2027-01-05', gap: 3 } }, { sittings: { start: '2027-01-05', gap: 4 } }), ['"Rose": changed the sitting dates']);
  assert.deepEqual(one({ sittings: { start: '2027-01-05' } }, {}), ['"Rose": took off the sitting dates']);
  assert.deepEqual(one({ sittings: { start: '2027-01-05', away: '2027-02-01' } }, { sittings: { start: '2027-01-05', away: '2027-03-01' } }), []);
  assert.deepEqual(one({}, { made: { artist: 'Alex' } }), ['"Rose": changed who did it']);
  const P = (img) => ({ tattoos: [], ...(img ? { paint: { img, hidden: false } } : {}) });
  assert.deepEqual(changesBetween(P(''), P('p1')).map((c) => c.text), ['Added paint on the body']);
  assert.deepEqual(changesBetween(P('p1'), P('p2')).map((c) => c.text), ['Changed the paint on the body']);
  assert.deepEqual(changesBetween(P('p1'), P('')).map((c) => c.text), ['Took the paint off the body']);
  assert.deepEqual(changesBetween(P('p1'), P('p1')).map((c) => c.text), []);
}
// QA batch 164: a lock and measured wraps are listed too
{
  const T = (x) => ({ tattoos: [{ id: 'a', name: 'Rose', pos: [0, 1, 0], width: 0.1, rot: 0, ...x }] });
  const one = (a, b) => changesBetween(T(a), T(b), { me: 'Jake' }).map((c) => c.text);
  assert.deepEqual(one({}, { locked: true }), ['"Rose": locked it in place']);
  assert.deepEqual(one({ locked: true }, { locked: false }), ['"Rose": unlocked it']);
  assert.deepEqual(one({}, { locked: true, status: 'existing' }), ['"Rose": marked it as already on you']);
  const L = [{ id: 'l1', circ: 228 }, { id: 'l2', circ: 318, gap: 102 }];
  const G = (rs) => ({ tattoos: [], regions: rs });
  const R = (x) => ({ id: 'w1', name: 'Ankle', limb: 'legR', levels: L, ...x });
  const two = (a, b) => changesBetween(G(a), G(b)).map((c) => c.text);
  assert.deepEqual(two([], [R()]), ['Added the measured wrap "Ankle"']);
  assert.deepEqual(two([R()], []), ['Removed the measured wrap "Ankle"']);
  assert.deepEqual(two([R()], [R({ levels: [L[0], { ...L[1], circ: 320 }] })]), ['Measured wrap "Ankle": changed its measurements']);
  assert.deepEqual(two([R()], [R({ art: [{ id: 'p', img: 'x' }] })]), ['Measured wrap "Ankle": changed its design']);
  assert.deepEqual(two([R()], [R({ focal: 90 })]), []);
}
// QA batch 165: folders and the order of the layers are listed too
{
  const t = (id, x) => ({ id, name: id.toUpperCase(), pos: [0, 1, 0], width: 0.1, rot: 0, ...x });
  const P = (ts, gs = [{ id: 'g1', name: 'Left thigh' }]) => ({ tattoos: ts, groups: gs });
  const c = (a, b) => changesBetween(a, b, { me: 'Jake' }).map((x) => x.text);
  assert.deepEqual(c(P([t('a')]), P([t('a', { group: 'g1' })])), ['"A": put it in the folder "Left thigh"']);
  assert.deepEqual(c(P([t('a', { group: 'g1' })]), P([t('a')])), ['"A": took it out of its folder']);
  assert.deepEqual(c(P([t('a'), t('b'), t('c')]), P([t('a', { group: 'g1' }), t('b', { group: 'g1' }), t('c', { group: 'g1' })])), ['Moved 3 tattoos between folders']);
  assert.deepEqual(c(P([t('a', { group: 'g1' })]), P([t('a', { group: 'g1' })], [{ id: 'g1', name: 'Thigh' }])), ['Renamed the folder "Left thigh" to "Thigh"']);
  assert.deepEqual(c(P([t('a'), t('b')]), P([t('b'), t('a')])), ['Changed the order of the layers']);
  assert.deepEqual(c(P([t('a'), t('b'), t('c')]), P([t('a'), t('c')])), ['Removed "B"']);
  assert.deepEqual(c(P([t('a'), t('b')]), P([t('a'), t('n'), t('b')])), ['Added "N"']);
}
// QA batch 166: going back to an earlier design, deleted comments and removed reference pictures are listed
{
  const T = (x) => ({ tattoos: [{ id: 'a', name: 'Rose', pos: [0, 1, 0], width: 0.1, rot: 0, img: 'i3', vName: 'v3', versions: [{ name: 'v1', img: 'i1' }, { name: 'v2', img: 'i2' }], ...x }] });
  const one = (a, b) => changesBetween(T(a), T(b), { me: 'Jake' }).map((c) => c.text);
  assert.deepEqual(one({}, { img: 'i2', vName: 'v2', versions: [{ name: 'v1', img: 'i1' }, { name: 'v3', img: 'i3' }] }), ['"Rose": switched to its earlier design "v2"']);
  assert.deepEqual(one({}, { img: 'i4', vName: 'v4' }), ['"Rose": changed the artwork']);
  const N = (ns, rs) => ({ tattoos: [], notes: ns, refs: rs });
  const c = (a, b) => changesBetween(a, b, { me: 'Jake' }).map((x) => x.text);
  const n1 = { id: 'n1', text: 'Move it up a bit', by: 'Liv' };
  assert.deepEqual(c(N([n1], []), N([], [])), ['Deleted the comment "Move it up a bit"']);
  assert.deepEqual(c(N([], [{ id: 'r1', img: 'x' }]), N([], [])), ['Took off a reference picture']);
  assert.deepEqual(c(N([], [{ id: 'r1', img: 'x' }, { id: 'r2', img: 'y' }, { id: 'r3', img: 'z' }]), N([], [{ id: 'r3', img: 'z' }])), ['Took off 2 reference pictures']);
  assert.deepEqual(c(N([n1], [{ id: 'r1', img: 'x' }]), N([n1], [{ id: 'r1', img: 'x' }])), []);
}
// QA batch 167: a note on the whole plan in a brought-in answer was never listed
{
  const P = (asks) => ({ tattoos: [], asks });
  const c = (a, b) => changesBetween(a, b, { me: 'Jake' }).map((x) => x.text);
  const ask = { ref: 'ABCDE', ids: ['a'], at: 1 };
  assert.deepEqual(c(P([ask]), P([{ ...ask, reply: { by: 'Liv', note: 'Love the plan, can we start in March?', at: '2026-12-16' } }])), ['Liv wrote about the whole plan: "Love the plan, can we start in March?"']);
  assert.deepEqual(c(P([]), P([{ ...ask, reply: { by: '', note: 'Looks great', at: '2026-12-16' } }])), ['Someone wrote about the whole plan: "Looks great"']);
  assert.deepEqual(c(P([ask]), P([{ ...ask, reply: { by: 'Liv', note: '', at: '2026-12-16' } }])), []);
  assert.deepEqual(c(P([ask]), P([{ ...ask, reply: { by: 'Jake', note: 'My own note', at: '2026-12-16' } }])), []);
  const r = { ...ask, reply: { by: 'Liv', note: 'Same', at: '2026-12-16' } };
  assert.deepEqual(c(P([r]), P([r])), []);
  assert.deepEqual(c(P([r]), P([{ ...ask, reply: { by: 'Liv', note: 'Changed my mind', at: '2026-12-16' } }])), ['Liv wrote about the whole plan: "Changed my mind"']);
}
console.log('changes-unit: ok');
