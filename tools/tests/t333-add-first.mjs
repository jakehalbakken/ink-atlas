// Add tattoo, right from the note (QA batch 151): a picture or tool that needs a tattoo, in a
// project with none, says to add one first and its note carries an Add tattoo button (44 pt) that
// closes the panel and opens the picture chooser; a comment-only person gets no button.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  // remove every tattoo through Layers' own Select, so the project really has none
  const n0 = await p.evaluate(() => window.__ink.state().tattoos.length);
  await p.evaluate(() => { for (const t of window.__ink.state().tattoos.slice()) { window.__ink.select(t.id); document.querySelector('#bDelTop').click(); } });
  await wait(800);
  if (await p.evaluate(() => window.__ink.state().tattoos.length)) await p.evaluate(() => document.querySelectorAll('.modal button, #toast button').forEach((b) => /delete|remove/i.test(b.textContent) && b.click()));
  await wait(600);
  assert.equal(await p.evaluate(() => window.__ink.state().tattoos.length), 0, 'no tattoos left (had ' + n0 + ')');
  await p.evaluate(() => { window.chooserOpened = 0; const f = document.querySelector('#file'); f.click = () => { window.chooserOpened++; }; });
  await p.click('#shareBtn'); await wait(600);
  assert.ok(await p.evaluate(() => !document.querySelector('#share').hidden), 'Share is open');
  await p.evaluate(() => document.querySelector('#cLabels').click()); await wait(400);
  const t = await p.evaluate(() => { const b = document.querySelector('#toast button'), r = b && b.getBoundingClientRect(); return { text: document.querySelector('#toast').textContent, shown: !document.querySelector('#toast').hidden, b: b && b.textContent, h: r && r.height, w: r && r.width }; });
  assert.ok(t.shown && /add a tattoo first/i.test(t.text), 'says to add one first: ' + t.text);
  assert.equal(t.b, 'Add tattoo', 'the note carries Add tattoo');
  assert.ok(t.h >= 44 && t.w >= 44, 'Add tattoo is 44 pt ' + JSON.stringify(t));
  await p.evaluate(() => document.querySelector('#toast button').click()); await wait(400);
  // since 2026-12-24 the plus asks where from first (t374)
  assert.equal(await p.$eval('#addMenu', (m) => m.hidden), false, 'it asks where the picture comes from'); await p.evaluate(() => document.querySelector('#addFile').click()); await wait(200);
  assert.equal(await p.evaluate(() => window.chooserOpened), 1, 'it opens the picture chooser');
  assert.ok(await p.evaluate(() => document.querySelector('#share').hidden), 'Share closes so the new tattoo is in view');
  // another note of the same kind, from a different tool
  await p.click('#shareBtn'); await wait(600);
  await p.evaluate(() => document.querySelector('#cMirror').click()); await wait(300);
  assert.equal(await p.evaluate(() => document.querySelector('#toast button')?.textContent), 'Add tattoo', 'In a mirror offers it too');
  // a comment-only person cannot add, so gets no button
  await p.evaluate(() => { const t = document.querySelector('#toast'); t.hidden = true; t.replaceChildren(); document.body.classList.add('comment-only'); });
  if (await p.evaluate(() => document.querySelector('#share').hidden)) { await p.click('#shareBtn'); await wait(600); }
  await wait(700); // a second tap on a picture card within half a second of the last one is taken as the same tap
  await p.evaluate(() => document.querySelector('#cLabels').click());
  await wait(500);
  const c = await p.evaluate(() => ({ text: document.querySelector('#toast').textContent, b: document.querySelector('#toast button')?.textContent || null }));
  assert.ok(/add a tattoo first/i.test(c.text), 'a comment-only person still gets the note: ' + c.text);
  assert.equal(c.b, null, 'no Add tattoo for a comment-only person');
  await p.evaluate(() => document.body.classList.remove('comment-only'));
  console.log('PASS t333 Add tattoo from the note');
}
