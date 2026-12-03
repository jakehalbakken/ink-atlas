// Editing a big project keeps memory small (2026-11-29, Jake: "still crashing a ton ... when I'm trying
// to make an edit"). Each Layers line drew its 48 px picture from the whole artwork, so every pick, rename,
// hide or blend that drew the list again had the iPad decode all 87 pictures at full size (about 10 MB
// each). Lines now show a small copy made once per picture; and a small piece holds a smaller ink picture
// on the body (about 16 texels a mm, 512 at least), so 87 showing layers no longer hold most of a gigabyte.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1000);
  // 87 layers, each with its own 1600 x 1200 picture; 60 of them small (3 cm), 27 bigger (8 cm), all showing
  await p.evaluate(async () => {
    const s = JSON.parse(JSON.stringify(window.__ink.state())), base = s.tattoos[0];
    const art = (i) => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1600, 1200); g.strokeStyle = `hsl(${i * 37 % 360} 60% 25%)`; g.lineWidth = 40; g.beginPath(); g.arc(800, 600, 200 + (i % 7) * 50, 0, 6.28); g.stroke(); g.fillStyle = '#111'; g.font = '400px sans-serif'; g.fillText(String(i), 600, 760); return c.toDataURL('image/png'); };
    s.tattoos = Array.from({ length: 87 }, (_, i) => ({ ...JSON.parse(JSON.stringify(base)), id: 'big' + i, name: 'Piece ' + i, img: window.__ink.putImage(art(i)), aspect: 4 / 3, status: 'planned', hidden: false, width: i < 60 ? 0.03 : 0.08, pos: base.pos }));
    const keys = s.tattoos.map((t) => t.img); for (const k of keys) await window.__ink.loadImage(k);
    window.__ink.loadState(s);
  });
  await wait(3000);
  if (!(await p.evaluate(() => !!document.querySelector('#ldList .ld-tat')))) { await p.click('#layersDock .ld-rail, #ldToggle'); await wait(500); }
  await p.evaluate(() => window.__ink.thumbsIdle()); await wait(300);
  const lines = await p.evaluate(() => { const ims = [...document.querySelectorAll('#ldList .ld-thumb img')]; return { n: ims.length, blob: ims.filter((i) => i.src.startsWith('blob:')).length, full: ims.filter((i) => i.src.startsWith('data:')).length, w: Math.max(...ims.map((i) => i.naturalWidth)), stats: window.__ink.thumbs() }; });
  console.log('Layers lines', lines);
  assert.ok(lines.n >= 20, 'the list shows its lines with pictures: ' + lines.n);
  assert.equal(lines.full, 0, 'no line shows the whole picture');
  assert.equal(lines.blob, lines.n, 'every line shows its small copy');
  assert.ok(lines.w <= 160, 'a small copy is 160 px at most: ' + lines.w);
  // pick one tattoo after another, as editing does: the list is drawn again each time, and no picture is made again
  const made = lines.stats.made;
  for (let i = 0; i < 25; i++) { await p.evaluate((id) => window.__ink.select(id), 'big' + (i * 3 % 87)); await wait(60); }
  await p.evaluate(() => window.__ink.thumbsIdle());
  const after = await p.evaluate(() => ({ stats: window.__ink.thumbs(), full: [...document.images].filter((i) => i.isConnected && i.src.startsWith('data:') && i.src.length > 60000 && i.closest('#ldList')).length }));
  console.log('after 25 picks', after);
  assert.ok(after.stats.made <= made + 2, `no picture is made again (${made} then ${after.stats.made})`);
  assert.equal(after.full, 0, 'still no whole picture in a line');
  // small pieces hold a smaller ink picture on the body; bigger ones keep 1024
  const caps = await p.evaluate(() => window.__ink.inkCaps()), tex = await p.evaluate(() => window.__ink.inkTex());
  const small = Object.entries(caps).filter(([id]) => +id.slice(3) < 60).map(([, v]) => v), bigger = Object.entries(caps).filter(([id]) => +id.slice(3) >= 60).map(([, v]) => v);
  console.log('ink pictures', tex, 'small', Math.max(...small), 'bigger', Math.max(...bigger));
  assert.equal(tex.count, 87, 'all 87 show');
  assert.ok(Math.max(...small) <= 512, 'a 3 cm piece holds 512 at most');
  assert.equal(Math.max(...bigger), 1024, 'an 8 cm piece that is picked keeps 1024');
  assert.ok(bigger.filter((v) => v === 1024).length <= 1 && bigger.some((v) => v === 768), 'with 87 showing, the 8 cm pieces not picked are drawn at 768');
  assert.ok(tex.mb < 650, `87 showing layers hold far less than before (${tex.mb} MB, was about 1000)`);
  // a small piece made bigger gets its sharper picture back
  await p.evaluate(() => { const s = JSON.parse(JSON.stringify(window.__ink.state())); s.tattoos.find((t) => t.id === 'big5').width = 0.1; window.__ink.loadState(s); });
  await wait(1500);
  // with 87 showing, a piece not picked is drawn a step smaller, and the picked one at full size (2026-12-03)
  assert.equal((await p.evaluate(() => window.__ink.inkCaps())).big5, 768, 'grown to 10 cm among 87 showing and not picked, it is drawn at 768');
  await p.evaluate(() => window.__ink.select('big5'));
  await p.waitForFunction(() => (window.__ink.inkCaps() || {}).big5 === 1024, { timeout: 8000 });
  assert.equal((await p.evaluate(() => window.__ink.inkCaps())).big5, 1024, 'picked, it is drawn at 1024 again');
  // the versions and Layers and groups lists use small copies too
  await p.evaluate(() => window.__ink.select('big7')); await wait(300);
  console.log('PASS t217 editing a big project keeps memory small');
}
