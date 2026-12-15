// Find any tool lists each tattoo, even two with one name, each with where it sits, and each row
// goes to its own tattoo.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const ids = await p.evaluate(() => { const s = window.__ink.state(), ts = s.tattoos.slice(0, 2); ts.forEach((t) => { t.name = 'Pasted picture'; t.hidden = false; }); window.__ink.commitTest(); return ts.map((t) => t.id); });
  assert.equal(ids.length, 2);
  await p.click('#findBtn'); await wait(400);
  await p.type('#findQ', 'pasted'); await wait(500);
  const rows = await p.$$eval('#findList .find-row', (bs) => bs.map((b) => b.textContent));
  const tat = rows.filter((r) => r.startsWith('Pasted picture'));
  assert.equal(tat.length, 2, 'two rows: ' + JSON.stringify(rows));
  assert.notEqual(tat[0], tat[1], 'the rows say where each sits: ' + JSON.stringify(tat));
  const hit = [];
  for (let i = 0; i < 2; i++) {
    if (i) { await p.click('#findBtn'); await wait(400); await p.$eval('#findQ', (e) => { e.value = ''; }); await p.type('#findQ', 'pasted'); await wait(500); }
    const bs = await p.$$('#findList .find-row'); let n = -1;
    for (let k = 0, c = 0; k < bs.length; k++) if ((await bs[k].evaluate((b) => b.textContent)).startsWith('Pasted picture')) { if (c === i) { n = k; break; } c++; }
    await bs[n].click(); await wait(600);
    hit.push(await p.evaluate(() => window.__ink.selected && window.__ink.selected()));
  }
  assert.deepEqual([...hit].sort(), [...ids].sort(), 'each row goes to its own tattoo: ' + JSON.stringify(hit));
  console.log('PASS t343 find twins');
}
