// Artwork library boards: a rename to the board's own name, artwork added again or taken off a
// board it is not on takes no undo step and leaves the project as it was (QA batch 91).
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 700) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const u = () => p.evaluate(() => window.__ink.undoLen());
  const st = () => p.evaluate(() => JSON.stringify(window.__ink.state()));
  const status = () => p.$eval('.al-status', (e) => e.textContent);
  await p.click('#projectsBtn'); await wait(300);
  await p.evaluate(() => document.querySelector('#openArtworkLibrary').click());
  await p.waitForSelector('#ink-artwork-library'); await wait();
  await p.click('[data-board-tools] summary');
  let u0 = await u();
  await p.type('[data-board-name]', 'Ideas'); await p.click('[data-board-create]'); await wait();
  assert.equal(await u(), u0 + 1, 'a new board is one undo step');
  const id = await p.evaluate(() => window.__ink.state().artworkBoards.at(-1).id);
  // the same name again
  u0 = await u(); let s0 = await st();
  await p.$eval('[data-board-name]', (e) => { e.value = 'Ideas'; }); await p.click('[data-board-rename]'); await wait();
  assert.equal(await u(), u0, 'renaming to the same name takes no undo step');
  assert.equal(await st(), s0, 'renaming to the same name leaves the project as it was');
  assert.match(await status(), /Nothing to change/);
  await p.$eval('[data-board-name]', (e) => { e.value = '  Ideas  '; }); await p.click('[data-board-rename]'); await wait();
  assert.equal(await u(), u0, 'the same name with spaces takes no undo step');
  // removing artwork that is not on the board
  await p.select('[data-board]', ''); await wait(300); await p.click('.al-card'); await p.select('[data-board]', id); await wait(300);
  await p.click('[data-board-remove]'); await wait();
  assert.equal(await u(), u0, 'taking off artwork that is not on the board takes no undo step');
  assert.equal(await st(), s0);
  // add it, then add it again
  await p.click('[data-board-add]'); await wait();
  assert.equal(await u(), u0 + 1, 'adding artwork is one undo step');
  u0 = await u(); s0 = await st();
  await p.select('[data-board]', ''); await wait(300); await p.click('.al-card'); await p.select('[data-board]', id); await wait(300);
  await p.click('[data-board-add]'); await wait();
  assert.equal(await u(), u0, 'adding artwork already on the board takes no undo step');
  assert.equal(await st(), s0);
  // a real rename still works
  await p.$eval('[data-board-name]', (e) => { e.value = 'Favourites'; }); await p.click('[data-board-rename]'); await wait();
  assert.equal(await u(), u0 + 1, 'a real rename is one undo step');
  assert.equal(await p.evaluate(() => window.__ink.state().artworkBoards.at(-1).name), 'Favourites');
  assert.match(await status(), /Board saved/);
  console.log('PASS t275 artwork boards: taps that change nothing take no undo step');
}
