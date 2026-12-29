// Layouts and views: renaming a saved layout, checkpoint or view to the name it already has
// changes nothing, so it takes no undo step; a real rename still does (QA batch 89).
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 500) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  await p.click('#projectsBtn'); await p.click('#openPlanning'); await wait();
  const u = () => p.evaluate(() => window.__ink.undoLen());
  const st = () => p.evaluate(() => JSON.stringify(window.__ink.state()));
  const rename = async (tab, name) => {
    await p.evaluate(() => document.querySelector('.ink-planning .ip-more')?.click()); await wait(250);
    await p.evaluate(() => [...document.querySelectorAll('.ink-planning .ip-acts button')].find((b) => b.textContent === 'Rename')?.click()); await wait(250);
    await p.evaluate((name) => { const i = document.querySelector('.ink-planning .ip-acts input'); i.value = name; }, name);
    await p.evaluate(() => [...document.querySelectorAll('.ink-planning .ip-acts button')].find((b) => b.textContent === 'Save name')?.click()); await wait(600);
  };
  for (const tab of ['layouts', 'checkpoints', 'views']) {
    await p.click(`[data-tab="${tab}"]`); await wait(250);
    await p.type('.ink-planning [data-name]', 'Keep ' + tab); await p.click('.ink-planning [data-save]'); await wait(700);
    const name = await p.evaluate((tab) => window.__ink.state()[tab].at(-1).name, tab);
    const u0 = await u(), s0 = await st();
    await rename(tab, name);
    assert.equal(await u(), u0, tab + ': the same name takes no undo step');
    assert.equal(await st(), s0, tab + ': the same name changes nothing');
    await rename(tab, '  ' + name + '  ');
    assert.equal(await u(), u0, tab + ': the same name with spaces around it takes no undo step');
    const row = await p.evaluate(() => document.querySelector('.ink-planning .ip-text b')?.textContent);
    assert.equal(row, name, tab + ': the line shows its name again');
    await rename(tab, name + ' two');
    assert.equal(await u(), u0 + 1, tab + ': a real rename is one undo step');
    assert.equal(await p.evaluate((tab) => window.__ink.state()[tab].at(-1).name, tab), name + ' two');
  }
  await p.click('.ink-planning [data-close]'); await wait();
  console.log('PASS t273 renaming a layout, checkpoint or view to the same name takes no undo step');
}
