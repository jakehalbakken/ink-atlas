// The male genitals are off the body for everyone (2026-12-24): nothing draws them, no control brings them
// back, and an older project that had them opens with nothing lost and no tattoo moved. Ink or a comment
// placed on them goes to the nearest skin.
// node tools/tests/genitals-default-unit.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { cleanState } from '../../src/project.js';
import { FIT_GROUPS, FIT_KEYS, RETIRED_FIT_KEYS, fitVisible } from '../../src/fit.js';
import { INDEX, COUNTS, shapePositions, b64 } from '../../src/mesh.js';
import { BODY_IDX_GENITAL } from '../../src/body.js';
import { shapeOf } from '../../src/scan-store.js';
import { rehomeGroinInk, nearestSkin } from '../../src/groin-ink.js';
import { photoFitPayload } from '../../src/photo-fit.js';
import { changesBetween } from '../../src/changes.js';

const ok = () => true, src = (f) => readFileSync(new URL('../../src/' + f, import.meta.url), 'utf8');
const base = { app: 'ink-atlas-proto', v: 2, figure: 'male', muscle: 0.5, weight: 0.5, fit: {}, tattoos: [] };
const bodyEnd = COUNTS.body + COUNTS.eyes;

// 1. the numbers saved anchors count on
assert.deepEqual(COUNTS, { body: 13380, eyes: 144, genital: 763 }, 'vertex counts');
assert.equal(createHash('sha256').update(Buffer.from(INDEX.buffer, INDEX.byteOffset, INDEX.byteLength)).digest('hex').slice(0, 16), 'a7a9468dca11a989', 'the body triangles are the same, in the same order');

// 2. no triangle uses a genital vertex, and nothing in the app asks for their triangles
assert.ok(INDEX.every((v) => v < bodyEnd), 'the body is drawn without them');
for (const f of readdirSync(new URL('../../src/', import.meta.url))) if (/\.(js|html)$/.test(f) && f !== 'body.js') {
  const s = src(f);
  assert.ok(!/BODY_IDX_GENITAL|INDEX_ALL/.test(s), f + ' does not load the genital triangles');
  if (!['fit.js', 'rig.js'].includes(f)) assert.ok(!/penis|testicle|scrot/i.test(s), f + ' has no words for them');
}

// 3. no control, for any figure
for (const g of FIT_GROUPS) { assert.ok(!/genital/i.test(g.title) && !g.toggle, 'no genitals group'); for (const i of g.items) assert.ok(!RETIRED_FIT_KEYS.includes(i.key), 'no slider ' + i.key); }
assert.ok(fitVisible('breasts', 'female') && fitVisible('breasts', 'neutral') && !fitVisible('breasts', 'male'), 'the breast sliders stay');
assert.ok(FIT_GROUPS.some((g) => g.items.some((i) => i.key === 'cup')), 'breast size stays');
assert.match(src('app.js').match(/const freshState = [^\n]*/)[0], /genitals: false/, 'a new project');
assert.match(src('v47-import.js'), /genitals:false/, 'an imported v47 backup');

// 4. a save keeps what it had, and its three sliders move no body skin
const old = { ...base, genitals: true, fit: { waist: 0.2, penisLen: 0.6, penisGirth: -0.4, testicles: 0.5 } };
const kept = cleanState(old, ok).state;
assert.deepEqual(kept.fit, old.fit, 'every slider in the save is kept'); assert.equal(kept.genitals, true);
assert.equal(shapeOf(kept), shapeOf(old), 'a scan fitted to that body still belongs to it');
assert.deepEqual(photoFitPayload(old).fit, old.fit, 'Line up with your photos keeps them too');
for (const k of RETIRED_FIT_KEYS) assert.ok(FIT_KEYS.has(k));
const P = shapePositions(kept), plain = shapePositions({ ...kept, fit: { waist: 0.2 } });
for (let i = 0; i < bodyEnd * 3; i++) if (P[i] !== plain[i]) assert.fail('the sliders moved body vertex ' + (i / 3 | 0));
assert.equal(changesBetween({ ...base, genitals: true }, { ...base, genitals: false }).length, 0, 'What changed says nothing about it');

// 5. ink on the body's own skin stays to the last digit, all over and thickly round the groin
const N = new Float32Array(P.length); // vertex normals from the body triangles
for (let t = 0; t < INDEX.length; t += 3) { const [a, b, c] = [INDEX[t] * 3, INDEX[t + 1] * 3, INDEX[t + 2] * 3], e = [0, 1, 2].map((k) => P[b + k] - P[a + k]), f = [0, 1, 2].map((k) => P[c + k] - P[a + k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) N[v + k] += n[k]; }
for (let v = 0; v < P.length; v += 3) { const l = Math.hypot(N[v], N[v + 1], N[v + 2]) || 1; for (let k = 0; k < 3; k++) N[v + k] /= l; }
const G = b64(BODY_IDX_GENITAL, Uint16Array), mid = (I, t) => [0, 1, 2].map((k) => (P[I[t * 3] * 3 + k] + P[I[t * 3 + 1] * 3 + k] + P[I[t * 3 + 2] * 3 + k]) / 3);
const ink = (id, pos, normal) => ({ id, name: 'Rose', img: 'k', aspect: 1, pos, normal, width: 0.04, rot: 0.3, opacity: 0.9 });
const near = []; let onGroin = 0;
for (let t = 0; t * 3 < INDEX.length; t++) { if (INDEX[t * 3] >= COUNTS.body) continue; const p = mid(INDEX, t), groin = Math.abs(p[0]) < 0.12 && p[1] > 0.72 && p[1] < 0.95 && p[2] > -0.05; if (!groin && t % 97) continue; if (groin) onGroin++; const v = INDEX[t * 3] * 3; near.push(ink('b' + t, p, [N[v], N[v + 1], N[v + 2]])); }
assert.ok(onGroin > 150, 'enough ink around the groin: ' + onGroin);
{
  const s = { ...kept, tattoos: near }, was = JSON.stringify(s.tattoos), r = rehomeGroinInk(s, P, N, INDEX, COUNTS);
  assert.equal(r.tattoos, 0); assert.equal(JSON.stringify(s.tattoos), was, 'not one tattoo on the body moved');
}

// 6. ink on the genitals comes back to the skin, the same tattoo otherwise
{
  const tattoos = []; for (let t = 0; t < G.length / 3; t += 5) tattoos.push(ink('g' + t, mid(G, t), [0, 0, 1]));
  const before = JSON.parse(JSON.stringify(tattoos)), notes = [{ id: 'c1', text: 'smaller here', pin: { tri: INDEX.length / 3 + 700, w: [0.2, 0.3, 0.5] } }, { id: 'c2', text: 'fine', pin: { tri: 500, w: [1, 0, 0] } }];
  const s = { ...kept, tattoos, notes }, r = rehomeGroinInk(s, P, N, INDEX, COUNTS);
  assert.ok(r.tattoos > tattoos.length * 0.5, `most were off the skin: ${r.tattoos} of ${tattoos.length}`); assert.equal(s.tattoos.length, before.length, 'none lost');
  let far = 0; s.tattoos.forEach((t, i) => {
    const h = nearestSkin(t.pos, P, N, INDEX, COUNTS.body); assert.ok(h.dist <= 0.0031, 'on the skin: ' + h.dist); assert.ok(Math.abs(Math.hypot(...t.normal) - 1) < 1e-6);
    far = Math.max(far, Math.hypot(...t.pos.map((x, k) => x - before[i].pos[k])));
    assert.deepEqual({ ...t, pos: 0, normal: 0 }, { ...before[i], pos: 0, normal: 0 }, 'only its place changed');
  });
  assert.ok(far < 0.15, 'to the skin nearest it: ' + far);
  assert.equal(r.pins, 1); assert.ok(notes[0].pin.tri < INDEX.length / 3 && notes[0].text === 'smaller here', 'the comment is kept and has a place on the body'); assert.deepEqual(notes[1].pin, { tri: 500, w: [1, 0, 0] });
  const again = JSON.stringify(s); rehomeGroinInk(s, P, N, INDEX, COUNTS); assert.equal(JSON.stringify(s), again, 'opening it again changes nothing');
  const off = { ...kept, genitals: false, tattoos: [ink('x', mid(G, 700), [0, 0, 1])] }, w = JSON.stringify(off); rehomeGroinInk(off, P, N, INDEX, COUNTS); assert.equal(JSON.stringify(off), w, 'a project that never showed them is left alone');
}
console.log('genitals-default-unit: ok,', near.length, 'tattoos on the body,', onGroin, 'around the groin');
