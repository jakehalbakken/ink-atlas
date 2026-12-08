// Looks good tapped again on a yes already given today, or the same change asked again, takes no undo step
// and keeps Redo (QA batch 85). Before, each tap wrote the same answer back as an empty undo step.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1500);
  const S = () => p.evaluate(() => window.__ink.state());
  const steps = () => p.evaluate(() => window.__ink.undoLen());
  const canRedo = () => p.evaluate(() => !document.querySelector('#redo').disabled);
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  const id = (await S()).tattoos.find((t) => t.status !== 'existing').id;
  await p.evaluate((id) => window.__ink.select(id), id); await wait(500);
  const review = async () => (await S()).tattoos.find((t) => t.id === id).review;
  // a real change, undone, so Redo is there
  await click('#bFlip'); await wait(300); await click('#undo'); await wait(400);
  assert.ok(await canRedo(), 'Redo is there');
  const s0 = await steps();
  await click('#bApprove'); await wait(300);
  assert.equal(await steps(), s0 + 1, 'Looks good is one step');
  assert.equal((await review())?.verdict, 'approved', 'approved');
  // a second real change, undone, for Redo
  await click('#bFlip'); await wait(300); await click('#undo'); await wait(400);
  assert.ok(await canRedo(), 'Redo is there again');
  const s1 = await steps();
  await click('#bApprove'); await wait(300);
  assert.equal(await steps(), s1, 'Looks good again takes no step');
  assert.ok(await canRedo(), 'Redo kept after Looks good again');
  // the same change asked again
  await click('#bAskChange'); await wait(200);
  await p.evaluate(() => { document.querySelector('#changeNote').value = 'Move it up an inch'; }); await click('#bSendChange'); await wait(300);
  assert.equal(await steps(), s1 + 1, 'asking for a change is one step');
  assert.equal((await review())?.verdict, 'changes', 'change asked');
  await click('#bFlip'); await wait(300); await click('#undo'); await wait(400);
  const s2 = await steps();
  await click('#bAskChange'); await wait(200);
  await p.evaluate(() => { document.querySelector('#changeNote').value = 'Move it up an inch'; }); await click('#bSendChange'); await wait(300);
  assert.equal(await steps(), s2, 'the same change again takes no step');
  assert.ok(await canRedo(), 'Redo kept after the same change');
  // take back is still a step
  await click('#bUnreview'); await wait(300);
  assert.equal(await steps(), s2 + 1, 'Take back is one step');
  assert.equal(await review(), undefined, 'taken back');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('answer again ok');
}
