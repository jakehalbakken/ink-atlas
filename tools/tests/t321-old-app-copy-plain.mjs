// QA batch 139: Copy for the old Ink Atlas reads in everyday words. Its panel was headed "Original
// v47 compatibility export" and spoke of a "lossless round trip", "decal rendering" and a "rebuild
// backup"; when a project could not be copied (31 tattoos in one list) the toast said "V47 supports
// at most 30 tattoos per canvas or planned list; nothing was truncated." Now the panel says what the
// file is and what stays in the full backup, and the toast says why in plain words. Nothing changes.
import assert from 'node:assert/strict';

const JARGON = /v47|rebuild|lossless|round trip|runtime|decal|canonical|metadata|truncat|model-unit|companion|extension|identit/i;

export default async function (p) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  await p.evaluate(() => { window.savedJson = {}; });
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));

  const open = async () => {
    await p.click('#shareBtn'); await wait(300);
    await p.evaluate(() => { const d = document.querySelector('#shMore'); if (d) d.open = true; });
    await p.click('#cV47'); await wait(600);
  };
  await open();
  await p.waitForSelector('#v47Export');
  const panel = await p.$eval('#v47Export', (e) => { e.querySelector('details').open = true; return { head: e.querySelector('h2').textContent, label: e.getAttribute('aria-label'), text: e.innerText, buttons: [...e.querySelectorAll('button')].map((b) => b.textContent) }; });
  console.log('panel:', panel.head, '|', panel.buttons.join(' / '));
  assert.equal(panel.head, 'Copy for the old Ink Atlas', 'the heading matches the Share card');
  assert.equal(panel.label, 'Copy for the old Ink Atlas');
  assert.doesNotMatch(panel.text, JARGON, 'the panel reads in everyday words: ' + panel.text);
  assert.deepEqual(panel.buttons, ['Save the full backup', 'Save the copy for the old app', 'Done']);
  await p.evaluate(() => [...document.querySelectorAll('#v47Export button')].find((b) => b.textContent === 'Done').click());
  await wait(200);

  // a project with more planned tattoos in one list than the old app holds
  const t = await p.evaluate(async () => {
    const s = window.__ink.state(); const one = s.tattoos.find((x) => x.status !== 'existing') || s.tattoos[0];
    window.__keep = JSON.stringify(s.tattoos);
    for (let i = 0; i < 31; i++) s.tattoos.push({ ...JSON.parse(JSON.stringify(one)), id: 'many' + i, name: 'Copy ' + i, status: 'planned' });
    document.querySelector('#toast').textContent = '';
    document.querySelector('#cV47').click();
    await new Promise((r) => setTimeout(r, 1500));
    const text = document.querySelector('#toast').textContent.trim();
    s.tattoos.length = 0; s.tattoos.push(...JSON.parse(window.__keep));
    return { text, panel: !!document.querySelector('#v47Export') };
  });
  console.log('too many:', t.text);
  assert.equal(t.panel, false, 'no copy panel for a project the old app cannot hold');
  assert.match(t.text, /^Could not make the copy for the older app\. The old app holds at most 30 tattoos in one list/);
  assert.doesNotMatch(t.text, JARGON, 'the reason reads in everyday words: ' + t.text);

  const after = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  assert.equal(after, before, 'nothing in the project changed');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t321 Copy for the old Ink Atlas reads in everyday words');
}
