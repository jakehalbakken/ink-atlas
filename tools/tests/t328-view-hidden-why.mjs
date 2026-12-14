// t328 Pictures and files say when this screen hides your tattoos (QA batch 146): with only On my skin showing at
// the top of Layers and every tattoo planned, Share > Layered file said "Add a tattoo first" and Preview > Before / after said
// "Mark a tattoo as planned", though the tattoos were there and planned. Now both say the tattoos are hidden on this
// screen and to tap All. A tattoo hidden with its eye keeps the old words. Nothing in the project changes.
import assert from 'node:assert/strict';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export default async function (p) {
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => !!document.querySelector('#toast') && !!window.__ink && !!document.querySelector('#ldView button'), { timeout: 60000 });
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false });
    window.__toasts = [];
    const t = document.querySelector('#toast');
    new MutationObserver(() => { const s = t.textContent.trim(); if (s && window.__toasts[window.__toasts.length - 1] !== s) window.__toasts.push(s); }).observe(t, { childList: true, subtree: true, characterData: true });
    const s = structuredClone(window.__ink.state()); s.tattoos.forEach((x) => { x.hidden = false; delete x.status; }); window.__ink.loadState(s);
  });
  await wait(800);
  assert.ok(await p.evaluate(() => window.__ink.state().tattoos.length >= 1), 'the project has tattoos');
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));

  // only On my skin on this screen, and every tattoo is planned
  await p.evaluate(() => document.querySelector('#ldView button[data-view=existing]').click()); await wait(500);
  assert.deepEqual(await p.evaluate(() => window.__ink.shownIds()), [], 'nothing shows on this screen');

  async function tap(button) {
    await p.evaluate(() => { window.__toasts.length = 0; });
    await p.click('#shareBtn'); await wait(300);
    await p.evaluate((b) => document.querySelector(b).click(), button); await wait(600);
    const t = await p.evaluate(() => window.__toasts.slice());
    await p.evaluate(() => { const s = document.querySelector('#share'); if (s && !s.hidden) document.querySelector('#shareBtn').click(); }); await wait(200);
    return t;
  }
  const words = /Your tattoos are hidden on this screen\. Tap All at the top of Layers, then try this\./;
  const plannedWords = /Your planned tattoos are hidden on this screen\. Tap All at the top of Layers, then try this\./;
  const psd = await tap('#cPsd');
  assert.ok(psd.some((s) => words.test(s)), `Layered file says the screen hides them: ${JSON.stringify(psd)}`);
  assert.ok(!psd.some((s) => /Add a tattoo first/.test(s)), 'it does not ask for a new tattoo');
  await p.evaluate(() => { window.__toasts.length = 0; document.querySelector('#baBtn').click(); }); await wait(500);
  const ba = await p.evaluate(() => window.__toasts.slice());
  assert.ok(ba.some((s) => plannedWords.test(s)), `Before / after says the screen hides the planned ones: ${JSON.stringify(ba)}`);
  assert.ok(!ba.some((s) => /Mark a tattoo as planned/.test(s)), 'it does not ask to mark one planned');
  assert.equal(await p.evaluate(() => document.querySelector('#baBtn').getAttribute('aria-pressed')), 'false', 'before and after stays off');

  // All brings them back, and hidden with the eye keeps the old words
  await p.evaluate(() => document.querySelector('#ldView button[data-view=all]').click()); await wait(500);
  assert.ok(await p.evaluate(() => window.__ink.shownIds().length >= 1), 'All shows them again');
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, 'the project is unchanged');
  await p.evaluate(() => { const s = structuredClone(window.__ink.state()); s.tattoos.forEach((x) => { x.hidden = true; }); window.__ink.loadState(s); }); await wait(600);
  const eye = await tap('#cPsd');
  assert.ok(eye.some((s) => /No tattoos are showing\. Show one, then try this\./.test(s)), `hidden with the eye keeps its words: ${JSON.stringify(eye)}`);
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t328 pictures and files say when this screen hides the tattoos, eye-hidden keeps its words');
}
