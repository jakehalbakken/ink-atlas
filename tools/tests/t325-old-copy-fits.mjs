// QA batch 143: Copy for the old Ink Atlas says what to do when part of the project won't fit the
// old app's file. Its own checks that each placement, size and saved list fits that file said what
// failed in code words: a tattoo with a broken ink strength gave "Invalid v47 tattoo transform: a1b2",
// a broken placement gave "Invalid anchor for Rose", and two tattoos sharing an id said only
// "Something went wrong. Try again." Now each says what to do (save the full backup instead), and a
// broken placement names the tattoo. Nothing in the project changes. Plus the unit maths.
import assert from 'node:assert/strict';
import { oldCopyWhy, OLD_COPY_BAD, WHY } from '../../src/plain-why.js';

const JARGON = /v47|invalid|identit|transform|anchor|canonical|rebuild|duplicate|something went wrong/i;

export default async function (p) {
  // the words, on their own
  assert.equal(oldCopyWhy(new Error('Invalid v47 tattoo transform: a1b2')), OLD_COPY_BAD);
  assert.equal(oldCopyWhy(new Error('Duplicate tattoo identity in v47 list')), OLD_COPY_BAD);
  assert.equal(oldCopyWhy(new TypeError('Cannot read properties of undefined')), OLD_COPY_BAD);
  assert.equal(oldCopyWhy(Object.assign(new Error('Your height is outside what the old app takes.'), { plain: true })), 'Your height is outside what the old app takes.');
  assert.equal(oldCopyWhy(new RangeError('Array buffer allocation failed')), WHY.memory, 'a device problem keeps its own words');
  assert.equal(oldCopyWhy(Object.assign(new Error('quota'), { name: 'QuotaExceededError' })), WHY.full);

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));

  // break one tattoo a way the old file can't hold, ask for the copy, read the toast, put it back
  const tryCopy = (how) => p.evaluate(async (how) => {
    const s = window.__ink.state(); const keep = JSON.stringify(s.tattoos);
    const t = s.tattoos.find((x) => x.status !== 'existing' && x.pos) || s.tattoos[0];
    if (how === 'strength') t.opacity = 0.02;
    if (how === 'spot') t.pos = [NaN, 0, 0];
    if (how === 'twice') s.tattoos.push({ ...JSON.parse(JSON.stringify(t)), name: 'Twin' });
    const name = t.name;
    document.querySelector('#toast').textContent = '';
    document.querySelector('#cV47').click();
    await new Promise((r) => setTimeout(r, 1500));
    const text = document.querySelector('#toast').textContent.trim();
    const panel = !!document.querySelector('#v47Export');
    if (panel) document.querySelector('#v47Export').remove();
    s.tattoos.length = 0; s.tattoos.push(...JSON.parse(keep));
    return { text, panel, name };
  }, how);

  for (const how of ['strength', 'spot', 'twice']) {
    const r = await tryCopy(how);
    console.log(how + ':', r.text);
    assert.equal(r.panel, false, how + ': no copy panel');
    assert.match(r.text, /^Could not make the copy for the older app\. /, how + ': says what could not be done');
    assert.match(r.text, /Save the full backup instead\./, how + ': says what to do instead');
    assert.match(r.text, /Nothing was changed\.$/, how + ': says nothing changed');
    assert.doesNotMatch(r.text, JARGON, how + ': everyday words: ' + r.text);
    if (how === 'spot') assert.ok(r.text.includes(r.name + ' has no clear spot on the body'), 'a broken placement names the tattoo');
  }

  // a project that fits still opens the panel
  await p.evaluate(() => { document.querySelector('#cV47').click(); });
  await wait(1200);
  assert.ok(await p.$('#v47Export'), 'a project that fits still gets its copy');
  await p.evaluate(() => document.querySelector('#v47Export').remove());

  const after = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  assert.equal(after, before, 'nothing in the project changed');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t325 Copy for the old Ink Atlas says what to do when part won\'t fit');
}
