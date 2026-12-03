// QA batch 56: Clean up's two session pictures live in picture records, so undo steps and saves stay small
// in a big project, and a save from before keeps working (src/cleanup-store.js).
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(800);
  // ten photo-like layers at the 1600 px storage size (noisy, so their PNGs are as big as real photos)
  await p.evaluate(async () => {
    const i = window.__ink, s = JSON.parse(JSON.stringify(i.state())), base = s.tattoos[0], out = [];
    const art = (n) => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const g = c.getContext('2d'); const id = g.createImageData(1600, 1200); for (let q = 0; q < id.data.length; q += 4) { const v = 120 + ((Math.random() * 120) | 0); id.data[q] = v; id.data[q + 1] = v - 20; id.data[q + 2] = v - 40; id.data[q + 3] = 255; } g.putImageData(id, 0, 0); g.fillStyle = '#111'; g.fillRect(500, 350, 600, 500); const u = c.toDataURL('image/png'); c.width = c.height = 0; return u; };
    for (let n = 0; n < 10; n++) { const hit = i.surfaceAt([-0.1 + (n % 5) * 0.05, 1.35 - Math.floor(n / 5) * 0.12, 2], [0, 0, -1]); out.push({ ...JSON.parse(JSON.stringify(base)), ...hit, id: 'k' + n, name: 'Photo ' + n, img: i.putImage(art(n)), aspect: 4 / 3, status: 'planned', width: 0.08, rot: 0 }); }
    for (const t of out) await i.loadImage(t.img);
    s.tattoos = out; delete s.artworks; i.loadState(s);
  });
  await wait(3000);
  const cleanUp = async (id, steps) => {
    await p.evaluate((id) => window.__ink.select(id), id); await wait(800);
    await p.click('#bCleanup'); await p.waitForSelector('#ink-cleanup canvas', { timeout: 60000 }); await wait(1200);
    const out = await steps(); await wait(400);
    await p.click('[data-action=apply]'); await p.waitForFunction(() => !document.querySelector('#ink-cleanup'), { timeout: 60000 }); await wait(1500);
    return out;
  };
  const box = () => p.$eval('#ink-cleanup canvas', (c) => { const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const alphaAt = (fx, fy) => p.$eval('#ink-cleanup canvas', (c, fx, fy) => c.getContext('2d').getImageData(Math.round(c.width * fx), Math.round(c.height * fy), 1, 1).data[3], fx, fy);
  const alphaMid = () => alphaAt(0.5, 0.5);
  const tap = async (fx, fy, k = 3) => { const r = await box(); for (let j = 0; j < k; j++) await p.mouse.click(r.x + r.w * fx, r.y + r.h * fy); };
  // erase the middle of Photo 0, Done
  await cleanUp('k0', async () => { await p.click('[data-mode=erase]'); await tap(0.5, 0.5); await tap(0.4, 0.42); });
  const look = await p.evaluate(() => { const s = window.__ink.state(), t = s.tattoos.find((q) => q.id === 'k0'), a = s.artworks[t.artworkId]; return { sess: a.cleanupSession, json: JSON.stringify(s).length }; });
  assert.equal(typeof look.sess.working, 'string', 'the session keeps its working picture by key');
  assert.equal(look.sess.workingDataUrl, undefined);
  assert.ok(look.json < 200000, `the project stays small after a Clean up (${look.json} characters)`);
  // the second Clean up on the same picture carries on: Restore paints the erased middle back
  const back = await cleanUp('k0', async () => { await p.click('[data-mode=restore]'); const before = await alphaMid(); const r = await box(); for (let k = 0; k < 3; k++) await p.mouse.click(r.x + r.w * 0.5, r.y + r.h * 0.5); return { before, after: await alphaMid() }; });
  assert.ok(back.before < 128 && back.after > 128, `Restore brings back what was erased (${back.before} to ${back.after})`);
  // more Clean ups on other photos, then many undo steps: the undo memory stays small
  for (const id of ['k1', 'k2']) await cleanUp(id, async () => { await p.click('[data-mode=erase]'); const r = await box(); await p.mouse.click(r.x + r.w * 0.4, r.y + r.h * 0.4); });
  for (let k = 0; k < 15; k++) { await p.evaluate(() => { const i = window.__ink, t = i.state().tattoos.find((q) => q.id === 'k3'); i.select('k3'); }); await p.keyboard.press('ArrowRight'); await wait(60); }
  const mem = await p.evaluate(() => window.__ink.mem());
  console.log('undo', mem.undo, 'steps', mem.undoMB, 'MB');
  assert.ok(mem.undoMB < 3, `undo steps stay small with three cleaned photos (${mem.undoMB} MB)`);
  // a save from before batch 56 (the pictures inline) opens, moves them out, and still carries on
  const inlineKeys = await p.evaluate(async () => {
    const i = window.__ink, s = JSON.parse(JSON.stringify(i.state())), pic = (k) => (i.imageData ? i.imageData(k) : i.imageOf(k));
    const t = s.tattoos.find((q) => q.id === 'k0'), a = s.artworks[t.artworkId], st = a.cleanupSession;
    a.cleanupSession = { version: 1, sourceHash: st.sourceHash, outputHash: st.outputHash, workingDataUrl: await pic(st.working), restoreDataUrl: await pic(st.restore), crop: st.crop };
    i.loadState(s); await i.flush();
    const db = await new Promise((r) => { const q = indexedDB.open('ink-atlas-proto'); q.onsuccess = () => r(q.result); });
    const rec = await new Promise((r) => { const q = db.transaction('kv').objectStore('kv').get('project'); q.onsuccess = () => r(q.result); }); db.close();
    return { inlineSaved: JSON.stringify(rec.state).includes('data:image'), old: [st.working, st.restore] };
  });
  assert.equal(inlineKeys.inlineSaved, true, 'the older form is what was saved (the test sets it up)');
  await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 60000 }); await wait(4000);
  const after = await p.evaluate(async () => {
    const i = window.__ink, s = i.state(), t = s.tattoos.find((q) => q.id === 'k0'), st = s.artworks[t.artworkId].cleanupSession;
    await i.flush();
    const db = await new Promise((r) => { const q = indexedDB.open('ink-atlas-proto'); q.onsuccess = () => r(q.result); });
    const rec = await new Promise((r) => { const q = db.transaction('kv').objectStore('kv').get('project'); q.onsuccess = () => r(q.result); }); db.close();
    return { n: s.tattoos.length, key: st && st.working, pic: st && ((await (i.imageData ? i.imageData(st.working) : i.imageOf(st.working))) || '').slice(0, 15), inState: JSON.stringify(s).includes('data:image'), inSave: JSON.stringify(rec.state).includes('data:image'), listed: rec.imageKeys.includes(st.working) && rec.imageKeys.includes(st.restore) };
  });
  console.log('after reload', JSON.stringify(after));
  assert.equal(after.n, 10);
  assert.equal(after.inState, false, 'opening moves the inline pictures out');
  assert.equal(after.inSave, false, 'and the next save keeps them out');
  assert.equal(after.listed, true, 'the session pictures are saved with the project');
  assert.equal(after.pic, 'data:image/png;');
  // Clean up still carries on from the moved session after the reload
  // (the second spot erased in the first Clean up is still erased: only the session's own picture can bring it back)
  const back2 = await cleanUp('k0', async () => { await p.click('[data-mode=restore]'); const before = await alphaAt(0.4, 0.42); await tap(0.4, 0.42); return { before, after: await alphaAt(0.4, 0.42) }; });
  assert.ok(back2.before < 128 && back2.after > 128, `Restore works after the move and a reload (${back2.before} to ${back2.after})`);
  console.log('PASS t237 Clean up pictures kept out of undo steps and saves, older saves moved and still carry on');
}
