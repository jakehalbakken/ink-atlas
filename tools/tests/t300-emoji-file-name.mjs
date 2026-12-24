// QA batch 118: a project whose name has an emoji right where the file name cuts it saves a
// file whose name is whole (no half emoji, which the share sheet turns into a box or refuses).
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  await p.evaluate(() => {
    window.names = [];
    navigator.canShare = () => true;
    navigator.share = async ({ files }) => { window.names.push(files[0].name); };
    window.__ink.state().projectName = 'a'.repeat(39) + '🌵 ankle';
  });
  await p.evaluate(() => { document.querySelector('#share').hidden = false; document.querySelector('#cView').click(); });
  await p.waitForFunction(() => !document.querySelector('#preview').hidden); await wait(300);
  const line = await p.$eval('#pvName', (e) => e.textContent);
  const lone = (s) => /[\ud800-\udbff](?![\udc00-\udfff])|(?:^|[^\ud800-\udbff])[\udc00-\udfff]/.test(s);
  assert.ok(!lone(line), 'the preview name has no half emoji: ' + JSON.stringify(line));
  await p.click('#pvSave'); await p.waitForFunction(() => window.names.length === 1); await wait(150);
  const name = await p.evaluate(() => window.names[0]);
  assert.ok(!lone(name), 'the saved file name has no half emoji: ' + JSON.stringify(name));
  assert.ok(/^Ink It Through - a{39} - View 1\.png$/.test(name), 'the name keeps the rest: ' + name);
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t300 emoji file name: ' + name);
}
