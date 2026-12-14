// t329 Quick hide speaks the same words as its buttons (QA batch 147): the buttons at the top of Layers read
// Hide on my skin and Hide planned, but the note they brought up called the tattoos on your skin "Existing tattoos".
// Now it says "Tattoos on your skin are hidden on this screen" and "... are showing again", and the planned one keeps
// the same shape. Only the screen changes, never the project.
import assert from 'node:assert/strict';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export default async function (p) {
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.waitForFunction(() => !!document.querySelector('#toast') && !!window.__ink && !!document.querySelector('#ldExisting'), { timeout: 60000 });
  await p.evaluate(() => {
    window.__toasts = [];
    const t = document.querySelector('#toast');
    new MutationObserver(() => { const s = t.textContent.trim(); if (s && window.__toasts[window.__toasts.length - 1] !== s) window.__toasts.push(s); }).observe(t, { childList: true, subtree: true, characterData: true });
    const s = structuredClone(window.__ink.state()); s.tattoos.forEach((x, i) => { x.hidden = false; if (i === 0) x.status = 'existing'; else delete x.status; }); window.__ink.loadState(s);
  });
  await wait(800);
  assert.ok(await p.evaluate(() => window.__ink.state().tattoos.length >= 2), 'the project has a tattoo on my skin and a planned one');
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  async function press(id) {
    await p.evaluate(() => { window.__toasts.length = 0; });
    await p.evaluate((b) => document.querySelector(b).click(), id); await wait(500);
    return p.evaluate(() => window.__toasts.slice());
  }
  const off = await press('#ldExisting');
  assert.ok(off.some((s) => s === 'Tattoos on your skin are hidden on this screen. Tap again to bring them back.'), `hiding says it in the button's words: ${JSON.stringify(off)}`);
  const on = await press('#ldExisting');
  assert.ok(on.some((s) => s === 'Tattoos on your skin are showing again.'), `showing again says it too: ${JSON.stringify(on)}`);
  const poff = await press('#ldPlanned');
  assert.ok(poff.some((s) => s === 'Planned tattoos are hidden on this screen. Tap again to bring them back.'), `planned hide: ${JSON.stringify(poff)}`);
  const pon = await press('#ldPlanned');
  assert.ok(pon.some((s) => s === 'Planned tattoos are showing again.'), `planned back: ${JSON.stringify(pon)}`);
  assert.ok(![...off, ...on, ...poff, ...pon].some((s) => /Existing/.test(s)), 'no note says Existing');
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, 'the project is unchanged');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t329 quick hide notes use the buttons\' own words');
}
