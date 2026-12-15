// Bring in answers by name: "Rose copy: ..." goes to Rose copy, not to Rose; a name two tattoos
// share is not guessed, and the note says to answer those by number.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const ids = await p.evaluate(() => {
    const s = window.__ink.state(), ts = s.tattoos.slice(0, 2);
    ts[0].name = 'Rose'; ts[1].name = 'Rose copy'; ts.forEach((t) => { t.status = 'planned'; delete t.review; });
    window.__ink.commitTest(); return ts.map((t) => t.id);
  });
  const bring = async (text) => {
    await p.evaluate(() => { document.querySelector('#share') && (document.querySelector('#cAnswers').click()); }); await wait(300);
    if (await p.$eval('#answers', (e) => e.hidden)) { await p.evaluate(() => document.querySelector('#cAnswers').click()); await wait(300); }
    await p.$eval('#ansText', (e, v) => { e.value = v; }, text); await p.click('#ansRead'); await wait(500);
  };
  await bring('Rose copy: change it: smaller\nRose: yes');
  const rev = await p.evaluate((ids) => ids.map((id) => { const r = window.__ink.state().tattoos.find((t) => t.id === id).review; return r ? [r.verdict, r.note] : null; }), ids);
  assert.deepEqual(rev, [['approved', ''], ['changes', 'smaller']], 'each name to its own tattoo: ' + JSON.stringify(rev));
  // two tattoos with one name: nothing is guessed, the note says why
  await p.evaluate((ids) => { const s = window.__ink.state(); for (const id of ids) { const t = s.tattoos.find((q) => q.id === id); t.name = 'Pasted picture'; delete t.review; } window.__ink.commitTest(); }, ids); await wait(400);
  await bring('Pasted picture: yes');
  const after = await p.evaluate((ids) => ({ rev: ids.map((id) => window.__ink.state().tattoos.find((t) => t.id === id).review || null), note: document.querySelector('#ansNote').textContent, open: !document.querySelector('#answers').hidden }), ids);
  assert.deepEqual(after.rev, [null, null], 'neither is given the answer');
  assert.ok(after.open, 'the panel stays open');
  assert.match(after.note, /More than one tattoo is called Pasted picture.*by their number/, after.note);
  console.log('PASS t342 answers by name');
}
