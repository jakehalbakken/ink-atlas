// Match photos of me: putting a wrong guess right (2026-12-29 rebuild). The same tattoo in two photos is told
// apart and put together by hand, undo and redo inside the visit keep the list the same as the body, and
// Keep my shape puts the sliders back with the tattoo still on its spot.
import assert from 'node:assert/strict';
import { person, STD } from '../photo-person.mjs';
export default async function (p) {
  const screen = (process.env.SIZE || '1180x820').split('x').map(Number), tag = `shots/t383-${screen[0]}`, P = await person(p, tag, ['front', 'side'], screen), { I, M, wait } = P;
  await P.open(); await P.add('front', 'side'); let m; await P.circle(P.boxes.front[0]);
  // the same tattoo in the other photo, told apart and then put together by hand
  await P.photo(1); await P.circle(P.boxes.side[0]); m = await M(); assert.equal(m.recs[0].sources, 2, 'joined: ' + m.text); await p.click('#bmJoin'); await wait(100); await P.idle(); m = await M(); assert.deepEqual(m.recs.map((r) => r.sources), [1, 1], 'told apart'); await p.click('#bmJoin'); await wait(100); await P.idle(); m = await M(); assert.deepEqual(m.recs.map((r) => r.sources), [2], 'and together again');
  // undo and redo inside the visit: the list is always what is on the body
  const same = async (what, n) => { m = await M(); const t = await I(() => window.__ink.state().tattoos.map((q) => q.id).sort()); assert.deepEqual(m.recs.map((q) => q.id).sort(), t, what); assert.equal(t.length, n, what); };
  await p.click('#undo'); await wait(250); await same('undo takes them apart', 2); await p.click('#redo'); await wait(250); await same('redo puts them together', 1);
  await P.check(m.recs[0].id, 0, 0.05);
  await p.$eval('#bmShape [data-b=mine]', (e) => e.click()); await wait(150); await P.idle(); assert.deepEqual(await I(() => [window.__ink.state().weight, Object.keys(window.__ink.state().fit || {}).length]), [STD.weight, 0], 'Keep my shape puts the sliders back'); await P.check((await M()).recs[0].id, 0, 0.05);
  await p.click('#bmClose'); await wait(500); assert.equal(await I(() => window.__ink.state().tattoos.length), 1);
}
