// t298 a tattoo whose name has an emoji goes to Procreate on the sleeve canvas with its whole name, and
// painting on its layer comes back as that tattoo's new artwork, not as a new piece (QA batch 116).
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
    const t = await window.__ink.addArt(c.toDataURL('image/png'), 'Arm rose 🌹', { ...at, width: 0.06 }); window.__ink.commitTest(); return t && t.id;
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
  assert.ok(info.layers.some((l) => l.name === 'Arm rose 🌹'), 'the layer carries the whole name: ' + JSON.stringify(info.layers.map((l) => l.name)));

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
  await back(`(L) => { if (L.name === 'Arm rose 🌹') { for (let i = 0; i < L.rgba.length; i += 4) if (L.rgba[i + 3] > 20) { L.rgba[i] = 220; L.rgba[i + 1] = 30; L.rgba[i + 2] = 30; } return L; } }`);
  const s2 = await st(), t2 = s2.tattoos.find((t) => t.id === id), added = s2.tattoos.filter((t) => !s0.tattoos.some((q) => q.id === t.id));
  console.log('toasts', await p.evaluate(() => window.toasts.join(' | ')));
  assert.equal(added.length, 0, 'no new piece: ' + added.map((t) => t.name).join(', '));
  assert.notEqual(t2.img, t0.img, 'the rose has its new artwork');
  assert.equal(t2.name, 'Arm rose 🌹', 'its name is whole');
  console.log('PASS t298');
}
