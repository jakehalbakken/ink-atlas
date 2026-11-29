// Placing and editing in a big project keeps memory flat (2026-11-29, Jake: "still just randomly
// refreshing while I'm trying to place a tattoo and make edits on a tattoo on the body"). Chrome on an
// iPad reloads a page the system closed for memory, so whatever grows with each drag, resize or turn
// is what closes it. 87 layers like his (17 showing), a new picture brought in, then 120 one-finger
// drags, 40 resizes and 40 turns by key, a dozen undos and redos, and the same again: after the
// first round nothing may keep growing, in the JS heap, in canvases, in graphics memory or in pictures.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1000);
  const cdp = await p.target().createCDPSession(); await cdp.send('Performance.enable');
  // every canvas made from here on, so the ones still holding pixels can be counted
  await p.evaluate(() => { const made = (window.__canvases = []), ce = document.createElement.bind(document); document.createElement = (n, o) => { const e = ce(n, o); if (String(n).toLowerCase() === 'canvas') made.push(new WeakRef(e)); return e; }; });
  const measure = async (label) => {
    await cdp.send('HeapProfiler.collectGarbage'); await wait(200); await cdp.send('HeapProfiler.collectGarbage');
    const { metrics } = await cdp.send('Performance.getMetrics'), heap = Math.round(metrics.find((m) => m.name === 'JSHeapUsedSize').value / 1048576);
    const r = await p.evaluate(() => { const live = window.__canvases.map((w) => w.deref()).filter((c) => c && c.width * c.height > 0); return { canvases: live.length, canvasMB: Math.round(live.reduce((a, c) => a + c.width * c.height * 4, 0) / 1048576), gpu: window.__ink.gpu(), mem: window.__ink.mem() }; });
    const out = { label, heap, ...r }; console.log(JSON.stringify(out)); return out;
  };
  await p.evaluate(async () => {
    const s = JSON.parse(JSON.stringify(window.__ink.state())), base = s.tattoos[0];
    const art = (i) => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1600, 1200); g.strokeStyle = `hsl(${i * 37 % 360} 60% 25%)`; g.lineWidth = 40; g.beginPath(); g.arc(800, 600, 200 + (i % 7) * 50, 0, 6.28); g.stroke(); g.fillStyle = '#111'; g.font = '400px sans-serif'; g.fillText(String(i), 600, 760); const u = c.toDataURL('image/png'); c.width = c.height = 0; return u; };
    s.tattoos = Array.from({ length: 87 }, (_, i) => ({ ...JSON.parse(JSON.stringify(base)), id: 'soak' + i, name: 'Layer ' + i, img: window.__ink.putImage(art(i)), aspect: 4 / 3, status: i < 10 ? 'existing' : 'planned', hidden: i >= 17, width: 0.05, pos: base.pos }));
    for (const t of s.tattoos) await window.__ink.loadImage(t.img);
    window.__ink.loadState(s);
  });
  await wait(3000);
  const start = await measure('87 layers');
  // a hidden layer keeps no opened picture: what shows, plus a spare or two, and nothing more
  assert.ok(start.mem.decoded <= 20, `only showing layers keep an opened picture (${start.mem.decoded} of ${start.mem.images})`);
  // showing a hidden layer opens its picture again and its ink comes back; hiding it lets go again
  await p.evaluate(() => { window.__ink.state().tattoos.find((q) => q.id === 'soak50').hidden = false; window.__ink.commitTest(); });
  await p.waitForFunction(() => !!(window.__ink.inkCaps() || {}).soak50, { timeout: 8000 });
  await p.evaluate(() => { window.__ink.state().tattoos.find((q) => q.id === 'soak50').hidden = true; window.__ink.commitTest(); });
  await wait(2800);
  const back = await p.evaluate(() => window.__ink.mem().decoded);
  assert.ok(back <= start.mem.decoded, `hiding it again lets the picture go (${back})`);
  // place a new picture the way the app's Add tattoo does
  const pic = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 1400; c.height = 1000; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1400, 1000); g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(700, 500, 500, 300, 0.4, 0, 6.28); g.fill(); const u = c.toDataURL('image/png'); c.width = c.height = 0; return u; });
  await p.evaluate(async (a) => { const b = await (await fetch(a)).blob(), dt = new DataTransfer(); dt.items.add(new File([b], 'new piece.png', { type: 'image/png' })); const f = document.querySelector('#file'); f.files = dt.files; f.dispatchEvent(new Event('change', { bubbles: true })); }, pic);
  await wait(2500);
  const id = await p.evaluate(() => { const s = window.__ink.state(), t = s.tattoos[s.tattoos.length - 1]; window.__ink.select(t.id); return t.id; });
  assert.ok(id && !/^soak/.test(id), 'the new picture is a tattoo');
  await wait(500);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 })) });
  const centre = () => p.evaluate((id) => window.__ink.screenOfPos(window.__ink.state().tattoos.find((q) => q.id === id).pos), id);
  const round = async (r) => {
    for (let i = 0; i < 120; i++) {
      const c = await centre(), dx = Math.cos(i * 0.7) * 14, dy = Math.sin(i * 0.9) * 10;
      await touch('touchStart', [[c.x, c.y]]); for (let k = 1; k <= 4; k++) await touch('touchMove', [[c.x + dx * k / 4, c.y + dy * k / 4]]); await touch('touchEnd', []);
      if (i % 10 === 9) await wait(120);
    }
    for (let i = 0; i < 40; i++) { await p.keyboard.press(i % 2 ? '-' : '='); await wait(30); }
    for (let i = 0; i < 40; i++) { await p.keyboard.press(i % 2 ? '[' : ']'); await wait(30); }
    for (let i = 0; i < 12; i++) { await p.evaluate(() => document.querySelector('#undo').click()); await wait(80); }
    for (let i = 0; i < 12; i++) { await p.evaluate(() => document.querySelector('#redo').click()); await wait(80); }
    await wait(1500);
    return measure('round ' + r);
  };
  const r1 = await round(1), r2 = await round(2), r3 = await round(3);
  const moved = await p.evaluate((id) => window.__ink.state().tattoos.find((q) => q.id === id), id);
  assert.ok(moved && moved.pos, 'the tattoo is still there after all that');
  // after the first round (caches fill once), the next two add nothing that matters
  const grow = (k) => r3[k] - r1[k];
  console.log('growth r1 to r3', { heap: grow('heap'), canvasMB: grow('canvasMB'), textures: r3.gpu.textures - r1.gpu.textures, geometries: r3.gpu.geometries - r1.gpu.geometries, decodedMB: r3.mem.decodedMB - r1.mem.decodedMB, imageMB: r3.mem.imageMB - r1.mem.imageMB, undoMB: +(r3.mem.undoMB - r1.mem.undoMB).toFixed(1) }, 'from start', { heap: r3.heap - start.heap, canvasMB: r3.canvasMB - start.canvasMB });
  assert.ok(grow('heap') < 40, `the JS heap stays flat while editing (${r1.heap} then ${r3.heap} MB)`);
  assert.ok(grow('canvasMB') < 20, `canvases stay flat (${r1.canvasMB} then ${r3.canvasMB} MB)`);
  assert.ok(r3.gpu.textures - r1.gpu.textures <= 2, `graphics textures stay flat (${r1.gpu.textures} then ${r3.gpu.textures})`);
  assert.ok(r3.gpu.geometries - r1.gpu.geometries <= 4, `graphics shapes stay flat (${r1.gpu.geometries} then ${r3.gpu.geometries})`);
  assert.ok(r3.mem.imageMB - r1.mem.imageMB <= 1, 'no pictures are added by moving, sizing and turning');
  console.log('PASS t220 placing and editing keeps memory flat, hidden layers hold no opened picture', JSON.stringify({ start: start.heap, r1: r1.heap, r2: r2.heap, r3: r3.heap }));
}
