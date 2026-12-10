import assert from 'node:assert/strict';
// QA batch 102: Layers and groups > Move or resize them together. A press that leaves every ticked
// tattoo where it was (Smaller on one already as small as a tattoo goes) adds no Undo step, and each
// press says what it did in plain words ("Made Sunburst (sample) larger.") instead of "1 pieces transformed."
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready && window.__ink.ready(), { timeout: 60000 }); await wait(800);
  const name = await p.evaluate(() => { const s = window.__ink.state(); s.tattoos = s.tattoos.filter((t) => /Sunburst/.test(t.name)); s.tattoos[0].width = 0.012; s.tattoos[0].locked = false; s.tattoos[0].status = 'planned'; window.__ink.commitTest(); return s.tattoos[0].name; });
  await wait(600);
  const open = async () => { await p.click('#projectsBtn'); await p.click('#openLayers'); await wait(); await p.click('[data-act=all]'); await p.click('#il-transform summary'); await wait(200); };
  await open();
  const status = () => p.$eval('#il-status', (x) => x.textContent.trim());
  const len0 = await p.evaluate(() => window.__ink.undoLen());
  const w0 = await p.evaluate(() => window.__ink.state().tattoos[0].width);

  await p.click('[data-transform=Smaller]'); await wait();
  const s1 = await status();
  console.log('smaller at the smallest:', s1);
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), len0, 'Smaller on a tattoo already as small as one goes adds no Undo step');
  assert.equal(await p.evaluate(() => window.__ink.state().tattoos[0].width), w0, 'the width is unchanged');
  assert.match(s1, /already as small as a tattoo goes/, 'it says the tattoo is already as small as it goes');
  assert.doesNotMatch(s1, /pieces transformed|\//, 'no "pieces transformed" and no slash');

  await p.click('[data-transform=Larger]'); await wait();
  const s2 = await status();
  console.log('larger:', s2);
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), len0 + 1, 'Larger is one Undo step');
  assert.ok(await p.evaluate(() => window.__ink.state().tattoos[0].width) > w0, 'Larger made it larger');
  assert.equal(s2, `Made ${name} larger.`, 'one tattoo is named in the message');

  await p.click('[data-transform="Turn right"]'); await wait();
  assert.equal(await status(), `Turned ${name}.`, 'a turn says Turned');
  await p.click('[aria-label="Move left"]'); await wait();
  assert.equal(await status(), `Moved ${name}.`, 'a nudge says Moved');
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), len0 + 3, 'each real change is its own Undo step');

  await p.click('[data-act=close]'); await wait();
  await p.click('#undo'); await wait();
  await p.click('#undo'); await wait();
  await p.click('#undo'); await wait();
  assert.equal(await p.evaluate(() => window.__ink.state().tattoos[0].width), w0, 'three undos put the width back');
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), len0, 'and nothing extra was left on the Undo list');

  // two tattoos: the message counts them
  await p.evaluate(() => { const s = window.__ink.state(); const t = s.tattoos[0]; t.width = 0.05; s.tattoos.push({ ...JSON.parse(JSON.stringify(t)), id: 'second-copy', name: 'Second', pos: [t.pos[0] + 0.03, t.pos[1], t.pos[2]] }); window.__ink.commitTest(); });
  await wait(800);
  await open();
  await p.click('[data-transform=Larger]'); await wait();
  const s3 = await status();
  console.log('two:', s3);
  assert.equal(s3, 'Made 2 tattoos larger.', 'two tattoos are counted');
  await p.click('[data-act=close]'); await wait();
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS t286 group move says what it did, and a press that changes nothing leaves Undo alone');
}
