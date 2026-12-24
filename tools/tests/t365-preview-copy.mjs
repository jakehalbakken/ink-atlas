// The preview copy at /ink-atlas/preview/ is on the same site as the live app. It must keep its own
// project, saves and settings, and the live app's service worker must not answer for it.
// Run against a site built the way the deploy builds it: the live build in INK_DIST and a
// VITE_PREVIEW=1 build with --base /ink-atlas/preview/ copied into INK_DIST/preview.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ready = async () => { await p.waitForFunction(() => window.__ink?.ready(), { timeout: 60000 }); await p.evaluate(() => { const c = document.querySelector('#coachOk'); c && c.click(); }); };
  const savedOk = () => p.waitForFunction(() => /^Saved on this device/.test(document.querySelector('#saved')?.textContent || ''), { timeout: 30000 });
  const add = (name) => p.evaluate(async (name) => {
    const ink = window.__ink, art = document.createElement('canvas'); art.width = art.height = 200;
    const g = art.getContext('2d'); g.fillRect(40, 40, 120, 120);
    const t = await ink.addArt(art.toDataURL(), name, { ...ink.surfaceAt([0, 1.25, 2], [0, 0, -1]), width: 0.08 });
    ink.commitTest(); return t.id;
  }, name);
  const names = () => p.evaluate(() => window.__ink.state().tattoos.map((t) => t.name));
  const live = p.url();

  await ready();
  await add('Live rose'); await savedOk();
  await p.evaluate(() => localStorage.setItem('ia-light', 'warm'));
  const liveNames = await names();
  assert.ok(liveNames.includes('Live rose'));
  await p.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready);
  await p.reload({ waitUntil: 'load' }); await ready(); // now the live service worker answers this page
  assert.ok(await p.evaluate(() => !!navigator.serviceWorker.controller), 'the live service worker is in charge');

  await p.goto(live + 'preview/index.html', { waitUntil: 'load' }); await wait(1500); await ready();
  const pv = await p.evaluate(() => ({ title: document.title, brand: document.querySelector('.brand b').textContent, light: localStorage.getItem('ia-light'), keys: Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)) }));
  assert.equal(pv.title, 'Ink It Through Preview', 'the preview page loads, not the live one');
  assert.equal(pv.brand, 'Ink It Through Preview');
  assert.equal(pv.light, null, 'the preview does not see the live settings');
  assert.ok(!pv.keys.some((k) => k.startsWith('preview:')), 'its own keys read without the prefix');
  assert.ok(!(await names()).includes('Live rose'), 'the preview starts without the live project');
  await add('Preview star'); await savedOk();
  await p.evaluate(() => localStorage.setItem('ia-light', 'sun'));
  const dbs = await p.evaluate(async () => (await indexedDB.databases()).map((d) => d.name));
  assert.ok(dbs.includes('ink-atlas-proto') && !dbs.some((n) => n.startsWith('preview:')), 'the preview lists only its own databases: ' + dbs);
  await p.reload({ waitUntil: 'load' }); await wait(1500); await ready();
  assert.ok((await names()).includes('Preview star'), 'the preview keeps its own work after a reload');

  await p.goto(live, { waitUntil: 'load' }); await wait(1500); await ready();
  assert.deepEqual(await names(), liveNames, 'the live project is exactly as it was');
  const back = await p.evaluate(async () => ({ title: document.title, light: localStorage.getItem('ia-light'), raw: (await indexedDB.databases()).map((d) => d.name) }));
  assert.equal(back.title, 'Ink It Through');
  assert.equal(back.light, 'warm', 'the live settings are untouched');
  assert.ok(back.raw.includes('preview:ink-atlas-proto') && back.raw.includes('ink-atlas-proto'), 'two separate saves on the device: ' + back.raw);
  console.log('PASS the preview copy keeps its own saves, settings and page');
}
