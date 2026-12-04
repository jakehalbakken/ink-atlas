// Plan a whole sleeve (src/sleeve-canvas.js, sendSleeve and sleeveBackNow in src/app.js): Procreate >
// Send an arm or leg as one canvas makes a PSD at real size with the skin, a grid, each tattoo on that
// limb as its own layer in place and an empty layer to draw on. The same file back changes nothing.
// Painting on a tattoo's layer gives it new artwork on the same skin with the earlier kept as a
// version; drawing on the empty layer comes back as a new planned tattoo where it was drawn; one
// undo step puts it all back. A cropped canvas is refused. Limb buttons are 44 pt.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state())));
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false });
    window.saved = {}; const old = URL.createObjectURL;
    URL.createObjectURL = function (blob) { if (blob.name) window.saved[blob.askedAs || blob.name] = blob.arrayBuffer(); return old.call(this, blob); };
    window.toasts = []; new MutationObserver(() => { const t = document.querySelector('#toast').textContent; if (t) window.toasts.push(t); }).observe(document.querySelector('#toast'), { childList: true, subtree: true, characterData: true });
  });
  // a planned piece on the outside of the left upper arm, drawn as a dark square on clear
  const id = await p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 200; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#202020'; g.fillRect(30, 30, 140, 140);
    const at = window.__ink.surfaceAt([2, 1.28, 0.0], [-1, 0, 0]); if (!at) return null;
    const t = await window.__ink.addArt(c.toDataURL('image/png'), 'Arm square', { ...at, width: 0.06 }); window.__ink.commitTest(); return t && t.id;
  });
  assert.ok(id, 'a piece on the arm');
  await wait(600);
  const s0 = await st(), t0 = s0.tattoos.find((t) => t.id === id);

  // ---- send
  await p.click('#drawNew'); await wait(300);
  await p.click('#pmSleeveSend'); await wait(200);
  const limbs = await p.evaluate(() => [...document.querySelectorAll('#pmLimbs .btn')].map((b) => ({ key: b.dataset.limb, text: b.textContent, h: b.getBoundingClientRect().height, w: b.getBoundingClientRect().width })));
  assert.equal(limbs.length, 4, 'four limbs'); for (const b of limbs) assert.ok(b.h >= 44 && b.w >= 44, 'limb button 44 pt ' + JSON.stringify(b));
  const arm = limbs.find((b) => /\(\d+\)/.test(b.text) && /arm/i.test(b.text));
  assert.ok(arm, 'an arm with a tattoo on it: ' + JSON.stringify(limbs));
  await p.click(`#pmLimbs [data-limb=${arm.key}]`);
  await p.waitForFunction(() => Object.keys(window.saved).some((k) => /sleeve.*\.psd$/.test(k)), { timeout: 120000 });
  const info = await p.evaluate(async (id) => {
    const P = await window.__ink.psd(), name = Object.keys(window.saved).find((k) => /sleeve.*\.psd$/.test(k)), buf = new Uint8Array(await window.saved[name]);
    window.sleeveBuf = buf; const r = P.readPsd(buf, { merged: false }), last = window.__ink.sleeveCanvas();
    // ink pixels a layer holds: the square's area on the canvas, whichever way it is turned there
    const inkPx = (l) => { const a = l.pixels && l.pixels[-1]; if (!a) return 0; let n = 0; for (let i = 0; i < a.length; i++) if (a[i] >= 128) n++; return n; };
    return { name, W: r.width, H: r.height, ppi: r.ppi, layers: r.layers.map((l) => ({ name: l.name, locked: l.locked, hidden: l.hidden, blend: l.blend, box: [l.left, l.top, l.right, l.bottom], ink: inkPx(l) })), last };
  }, id);
  assert.equal(info.ppi, info.last.ppi, 'real resolution in the file');
  assert.ok(Math.abs(info.W / info.ppi - (info.last.widthIn + 2)) < 0.2, 'canvas width is the limb at real size plus margins');
  assert.ok(Math.abs(info.H / info.ppi - (info.last.heightIn + 2)) < 0.2, 'canvas length is the limb at real size plus margins');
  assert.match(info.layers[0].name, /^Skin, Ink Atlas sleeve [A-Z2-9]{4}$/); assert.ok(info.layers[0].locked, 'skin locked');
  assert.ok(info.layers.some((l) => /^Guides/.test(l.name) && l.locked), 'guides');
  // a sheet made to sketch on: guides and rulers locked and showing, the fine grid there but turned off
  const byName = (n) => info.layers.find((l) => l.name === n);
  assert.ok(byName('Ruler and labels') && byName('Ruler and labels').locked && !byName('Ruler and labels').hidden, 'rulers and labels');
  assert.ok(byName('Grid, 1 cm') && byName('Grid, 1 cm').locked && byName('Grid, 1 cm').hidden, 'a 1 cm grid, turned off');
  const sq = info.layers.find((l) => l.name === 'Arm square'); assert.ok(sq && !sq.locked && sq.blend === 'mul ', 'the piece is its own multiply layer');
  // the square is 70% of a 6 cm file; with no turn a tattoo stands upright in the world, so on the
  // slanting upper arm it sits turned on the canvas, and its side is measured from its area
  const sqW = Math.sqrt(sq.ink) / info.ppi * 2.54, wantCm = 0.06 * 0.92 * (140 / 200) * 100 * (s0.heightCm || 175) / 175;
  assert.ok(Math.abs(sqW - wantCm) < 0.6, `the piece is at real size on the canvas: ${sqW.toFixed(2)} cm vs ${wantCm.toFixed(2)}`);
  assert.equal(info.layers[info.layers.length - 1].name, 'Draw new pieces here');

  // ---- helpers: rebuild the file with changes and bring it back
  await p.evaluate(() => {
    window.rebuild = async (change = {}) => {
      const P = await window.__ink.psd(), r = P.readPsd(window.sleeveBuf, { merged: false }), W = change.W || r.width, H = change.H || r.height;
      const layers = r.layers.map((l) => {
        const w = l.right - l.left, h = l.bottom - l.top, rgba = new Uint8ClampedArray(w * h * 4);
        for (let i = 0; i < w * h; i++) { rgba[i * 4] = l.pixels[0][i]; rgba[i * 4 + 1] = l.pixels[1][i]; rgba[i * 4 + 2] = l.pixels[2][i]; rgba[i * 4 + 3] = l.pixels[-1] ? l.pixels[-1][i] : 255; }
        const L = { name: l.name, box: { left: l.left, top: l.top, right: l.right, bottom: l.bottom }, rgba, blend: l.blend, opacity: l.opacity, locked: l.locked, hidden: l.hidden };
        return (change.layer && change.layer(L, r)) || L;
      });
      const merged = new Uint8ClampedArray(W * H * 4).fill(255);
      return new Uint8Array(await P.writePsd({ width: W, height: H, layers, merged, ppi: r.ppi }).arrayBuffer());
    };
    window.sendBack = async (bytes, name = 'Sleeve.psd') => { const dt = new DataTransfer(); dt.items.add(new File([bytes], name, { type: 'image/vnd.adobe.photoshop' })); const f = document.querySelector('#file'); f.files = dt.files; f.dispatchEvent(new Event('change', { bubbles: true })); };
  });
  const back = async (fn, name) => { await p.evaluate(async (src, name) => { window.toasts = []; const bytes = await window.rebuild(src ? { layer: eval(src) } : {}); await window.sendBack(bytes, name); }, fn ? fn.toString() : null, name); await wait(4000); };

  // ---- the same file back: nothing changes
  const undo0 = await p.evaluate(() => window.__ink.undoLen());
  await back(null);
  let s1 = await st();
  assert.equal(s1.tattoos.length, s0.tattoos.length, 'nothing added'); assert.equal(s1.tattoos.find((t) => t.id === id).img, t0.img, 'nothing changed');
  assert.ok((await p.evaluate(() => window.toasts.join(' | '))).includes('Nothing in that file changed'), 'says so');

  // ---- paint the piece red and draw a new mark under it on the empty layer
  const before = await p.evaluate((id) => window.__ink.inkOnSkin(id), id);
  await back(`(L) => {
    if (L.name === 'Arm square') { for (let i = 0; i < L.rgba.length; i += 4) if (L.rgba[i + 3] > 20) { L.rgba[i] = 220; L.rgba[i + 1] = 30; L.rgba[i + 2] = 30; } return L; }
    if (L.name === 'Draw new pieces here') {
      const sq = window.__ink.sleeveCanvas().layers.find((x) => x.name === 'Arm square').box, s = 80, left = Math.round((sq.left + sq.right) / 2 - s / 2), top = sq.bottom + 60;
      const rgba = new Uint8ClampedArray(s * s * 4); for (let i = 0; i < s * s; i++) rgba.set([20, 60, 200, 255], i * 4);
      return { ...L, box: { left, top, right: left + s, bottom: top + s }, rgba };
    }
  }`);
  const s2 = await st(), t2 = s2.tattoos.find((t) => t.id === id), added = s2.tattoos.filter((t) => !s0.tattoos.some((q) => q.id === t.id));
  assert.notEqual(t2.img, t0.img, 'the piece has new artwork');
  assert.ok((t2.versions || []).length >= 1, 'the earlier artwork kept as a version');
  const after = await p.evaluate((id) => window.__ink.inkOnSkin(id), id);
  assert.ok(before && after, 'ink on the skin before and after');
  assert.ok(Math.hypot(...before.c.map((v, i) => v - after.c[i])) < 0.006, 'ink stays on the same skin');
  assert.equal(added.length, 1, 'one new piece: ' + await p.evaluate(() => window.toasts.join(' | ')));
  assert.match(added[0].name, /^Sleeve piece/); assert.notEqual(added[0].status, 'existing');
  const d = Math.hypot(...added[0].pos.map((v, i) => v - t0.pos[i])), want = ((sq.box[3] - sq.box[1]) / 2 + 60 + 40) / (info.last.ppi / 2.54) / 100 * 175 / (s0.heightCm || 175); // from the square's middle: half its box, the gap, half the mark
  assert.ok(Math.abs(d - want) < 0.025, `new piece lands under the square on the skin: ${d.toFixed(3)} vs ${want.toFixed(3)}`);
  assert.ok(Math.abs(added[0].width * 0.92 - 80 / (info.last.ppi / 2.54) / 100 * 175 / (s0.heightCm || 175)) < 0.006, 'and at the size it was drawn');
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), undo0 + 1, 'one undo step');

  // ---- undo puts it all back
  await p.click('#undo'); await wait(1200);
  const s3 = await st();
  assert.equal(s3.tattoos.length, s0.tattoos.length); assert.equal(s3.tattoos.find((t) => t.id === id).img, t0.img);

  // ---- a cropped canvas is refused
  await p.evaluate(async () => {
    const P = await window.__ink.psd(), r = P.readPsd(window.sleeveBuf, { merged: false }), W = r.width, H = Math.round(r.height * 0.8);
    const layers = r.layers.map((l) => ({ name: l.name, box: { left: 0, top: 0, right: 0, bottom: 0 }, rgba: new Uint8ClampedArray(0) }));
    window.toasts = []; await window.sendBack(new Uint8Array(await P.writePsd({ width: W, height: H, layers, merged: new Uint8ClampedArray(W * H * 4).fill(255), ppi: r.ppi }).arrayBuffer()), 'cropped.psd');
  });
  await wait(2500);
  assert.ok((await p.evaluate(() => window.toasts.join(' | '))).includes('cropped or stretched'), 'cropped canvas refused');
  assert.equal((await st()).tattoos.length, s0.tattoos.length, 'nothing added from it');
  console.log('PASS t241 plan a whole sleeve');
}
