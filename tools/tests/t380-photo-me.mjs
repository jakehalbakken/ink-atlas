// Match photos of me, rebuilt (Jake, 2026-12-29: "right now the match photos is very terrible"; "Rebuild
// it"). Two photos of someone with another shape and two tattoos: the body fits itself to both, circling a
// tattoo puts it on the body in the same place at the same size, the same tattoo in the second photo is
// joined on, and Done is one undo step with the tattoos locked on my skin. SIZE=834x1194 for another screen.
import assert from 'node:assert/strict';
import { bodyMeasure } from '../../src/body-match.js';
import { person, STD, TRUTH } from '../photo-person.mjs';
export default async function (p) {
  const screen = (process.env.SIZE || '1194x834').split('x').map(Number), tag = `shots/t380-${screen[0]}`, P = await person(p, tag, ['front', 'side'], screen), { I, M, wait } = P;
  const undo0 = await I(() => window.__ink.undoLen());
  await P.open(); assert.equal((await M()).open, true, 'the screen opens before any photo is asked for'); await P.targets('start'); await p.screenshot({ path: `${tag}-1-start.png` });
  const took = await P.add('front', 'side'); let m = await M(); console.log('two photos took', took.toFixed(1), 's', JSON.stringify(m.photos.map((x) => [x.kind, x.fitted, x.edge && +x.edge.toFixed(2), x.problem])), m.text);
  assert.ok(m.photos.every((x) => x.kind === 'body' && x.fitted), 'both photos are read as a whole body and fitted'); assert.match(m.text, /circle a tattoo/); await P.targets('fitted'); await p.screenshot({ path: `${tag}-2-fitted.png` });
  // the shape: the widths and lengths a tape would read, against the person's
  const got = await I(() => { const s = window.__ink.state(); return { figure: s.figure, muscle: s.muscle, weight: s.weight, fit: { ...s.fit } }; }), want = bodyMeasure(TRUTH), now = bodyMeasure(got), was = bodyMeasure(STD), off = (a) => { const k = Object.keys(want).filter((x) => Number.isFinite(want[x])); return k.reduce((s, x) => s + Math.abs(a[x] / want[x] - 1), 0) / k.length * 100; };
  console.log('shape off by', off(now).toFixed(1) + '%, before', off(was).toFixed(1) + '%'); assert.ok(off(now) < off(was) + 0.3, 'the body is no further from the person than before');
  await P.photo(0); await P.circle(P.boxes.front[0]); m = await M(); console.log(m.text, m.note); assert.equal(m.recs.length, 1, 'circling a tattoo puts it on the body: ' + m.text); assert.match(m.recs[0].name, /Left forearm/); await P.check(m.recs[0].id, 0, 0.045);
  await P.circle(P.boxes.front[1]); m = await M(); assert.equal(m.recs.length, 2, m.text); await P.check(m.recs[1].id, 1, 0.045); await p.screenshot({ path: `${tag}-3-two.png` });
  // the same tattoo in the other photo is joined on, not added again
  await P.photo(1); await P.circle(P.boxes.side[0]); m = await M(); console.log('second photo:', m.text, JSON.stringify(m.last)); await P.targets('joined'); await p.screenshot({ path: `${tag}-4-join.png` });
  assert.equal(m.recs.length, 2, 'the same tattoo again is not a new one'); assert.equal(m.recs[0].sources, 2, 'it is joined on'); await P.check(m.recs[0].id, 0, 0.045);
  await p.click('#bmClose'); await wait(600); const end = await I(() => ({ open: window.__ink.bodyMatch().open, undo: window.__ink.undoLen(), t: window.__ink.state().tattoos.map((t) => [t.name, t.status, t.locked]), toast: document.querySelector('#toast').textContent })); console.log(JSON.stringify(end));
  assert.equal(end.open, false); assert.equal(end.undo, undo0 + 1, 'one undo step'); assert.ok(end.t.length === 2 && end.t.every((t) => t[1] === 'existing' && t[2]), 'on my skin and locked'); await p.screenshot({ path: `${tag}-5-done.png` });
  await I(() => document.querySelector('#undo').click()); await wait(400); assert.deepEqual(await I(() => [window.__ink.state().tattoos.length, window.__ink.state().weight]), [0, 0.5], 'undo takes it all back');
}
