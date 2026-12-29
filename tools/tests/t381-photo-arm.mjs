// Match photos of me with a photo of only an arm (2026-12-29 rebuild): it asks which part, two taps mark the
// elbow and the wrist, a circled tattoo lands on its spot without the body's shape changing, Remove takes
// it off, a loop on bare skin says so, and Cancel leaves the project exactly as it was. SIZE as in t380.
import assert from 'node:assert/strict';
import { person } from '../photo-person.mjs';
export default async function (p) {
  const screen = (process.env.SIZE || '834x1194').split('x').map(Number), tag = `shots/t381-${screen[0]}`, P = await person(p, tag, ['arm'], screen), { I, M, wait } = P;
  await I(() => window.__ink.flush()); const before = await I(() => JSON.stringify(window.__ink.state())), undo0 = await I(() => window.__ink.undoLen());
  await P.open(); await P.add('arm'); let m = await M(); console.log(m.photos[0].kind, m.text); assert.equal(m.photos[0].kind, 'part', 'an arm on its own is asked about'); assert.match(m.text, /Which part/); await P.targets('which part'); await p.screenshot({ path: `${tag}-1-ask.png` });
  await p.click('#bmSide [data-s=L]'); await wait(100); await p.click('#bmLimb [data-l=forearm]'); await wait(150); m = await M(); assert.match(m.text, /Tap the elbow/); await p.click('#bmFacing [data-f=front]'); await wait(100);
  await P.tap(P.joints.arm[0]); assert.match((await M()).text, /tap the wrist/); await P.tap(P.joints.arm[1]); m = await M(); console.log(m.text, JSON.stringify(m.photos[0].edge)); assert.ok(m.photos[0].fitted, 'two taps line it up'); await p.screenshot({ path: `${tag}-2-lined.png` });
  await P.circle(P.boxes.arm[0]); m = await M(); console.log(m.text, m.note); assert.equal(m.recs.length, 1, m.text); await p.screenshot({ path: `${tag}-3-tattoo.png` }); await P.check(m.recs[0].id, 0, 0.045);
  await p.$eval('#bmList .bm-row .btn:last-child', (e) => e.click()); await wait(200); assert.equal(await I(() => window.__ink.state().tattoos.length), 0, 'Remove takes it off');
  await P.circle({ x: P.boxes.arm[0].x + 20, y: P.boxes.arm[0].y + P.boxes.arm[0].h * 1.5, w: 60, h: 40 }); m = await M(); console.log(m.text); assert.equal(m.recs.length, 0); assert.match(m.text, /could not see any ink/);
  await P.circle(P.boxes.arm[0]); assert.equal((await M()).recs.length, 1); await p.click('#bmCancel'); await wait(500);
  assert.equal(await I(() => JSON.stringify(window.__ink.state())), before, 'Cancel leaves everything as it was'); assert.equal(await I(() => window.__ink.undoLen()), undo0, 'and no undo step');
}
