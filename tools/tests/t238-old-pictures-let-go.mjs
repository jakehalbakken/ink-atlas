// QA batch 57: the picture a Clean up replaced (kept as a version) is let go once nothing shows it, so
// cleaning up photo after photo no longer keeps every old one open (about 7 MB each on an iPad).
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 820, height: 1180, hasTouch: false, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(800);
  const build = (n) => p.evaluate(async (n) => {
    const i = window.__ink, s = JSON.parse(JSON.stringify(i.state())), base = { ...s.tattoos[0] }, out = []; delete base.versions; delete base.vName; delete base.artworkId;
    const art = () => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1600, 1200); g.fillStyle = '#111'; g.fillRect(500, 350, 600, 500); const u = c.toDataURL('image/png'); c.width = c.height = 0; return u; };
    for (let q = 0; q < n; q++) { const hit = i.surfaceAt([-0.12 + (q % 5) * 0.06, 1.42 - Math.floor(q / 5) * 0.07, 2], [0, 0, -1]); out.push({ ...JSON.parse(JSON.stringify(base)), ...hit, id: 'k' + q, name: 'Photo ' + q, img: i.putImage(art()), aspect: 4 / 3, status: 'planned', width: 0.05, rot: 0 }); }
    for (const t of out) await i.loadImage(t.img);
    s.tattoos = out; delete s.artworks; i.loadState(s);
  }, n);
  const cleanUp = async (id) => {
    await p.evaluate((id) => window.__ink.select(id), id); await wait(800);
    await p.click('#bCleanup'); await p.waitForSelector('#ink-cleanup canvas', { timeout: 60000 }); await wait(1200);
    await p.click('[data-mode=erase]'); const r = await p.$eval('#ink-cleanup canvas', (c) => { const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
    for (let k = 0; k < 3; k++) await p.mouse.click(r.x + r.w * 0.5, r.y + r.h * 0.5);
    await wait(300); await p.click('[data-action=apply]'); await p.waitForFunction(() => !document.querySelector('#ink-cleanup'), { timeout: 60000 }); await wait(1500);
  };
  const settle = async () => { await p.evaluate(() => window.__ink.select(null)); await wait(3000); await p.evaluate(() => window.__ink.releaseDecoded()); await wait(300); return p.evaluate(() => window.__ink.mem().decoded); };
  for (const [n, room] of [[26, 0], [6, 6]]) {
    await build(n); await wait(4000);
    const before = await settle();
    for (const id of ['k0', 'k1', 'k2']) await cleanUp(id);
    const after = await settle();
    const vers = await p.evaluate(() => window.__ink.state().tattoos.filter((t) => (t.versions || []).length).length);
    console.log(n, 'layers: decoded before', before, 'after three Clean ups', after, 'with versions', vers);
    assert.equal(vers, 3, 'each cleaned photo keeps its earlier picture as a version');
    assert.ok(after <= Math.max(before, room), `the replaced pictures are let go (${before} open before, ${after} after)`);
  }
  // a version still opens when it is looked at, after it was let go
  await p.evaluate(() => window.__ink.select('k0')); await wait(800);
  const back = await p.evaluate(async () => { const i = window.__ink, t = i.state().tattoos.find((q) => q.id === 'k0'), v = t.versions[0]; return i.loadImage(v.img); });
  assert.equal(back, true, 'a let-go version opens again from its record');
  console.log('PASS t238 pictures a Clean up replaced are let go and open again when wanted');
}
