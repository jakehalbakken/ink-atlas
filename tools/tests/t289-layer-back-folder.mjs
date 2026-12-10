// QA batch 105: a Procreate layer drawn again and brought back replaces its tattoo, and the new one
// now keeps the old one's folder and its place in Layers, instead of landing at the end outside any
// folder and leaving the old folder empty. One Undo step puts the old one back where it was.
import assert from 'node:assert/strict';
import { bodyCornerUVs } from '../../src/uv-bake.js';
import { procreateFile } from '../procreate-fixture.mjs';
export default async function (p) {
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const state = async () => JSON.parse(await p.evaluate(() => JSON.stringify(window.__ink.state())));
  const before = await state();
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false });
    window.saved = {}; const old = URL.createObjectURL;
    URL.createObjectURL = function (blob) { if (blob.name) window.saved[blob.askedAs||blob.name] = blob.arrayBuffer(); return old.call(this, blob); };
    window.toasts = []; new MutationObserver(() => { const t = document.querySelector('#toast').textContent; if (t) window.toasts.push(t); }).observe(document.querySelector('#toast'), { childList: true, subtree: true, characterData: true });
  });
  const send = async () => {
    await p.evaluate(() => { delete window.saved['ink-atlas-model.usdz']; });
    if (await p.$eval('#pcMenu', (e) => e.hidden)) { await p.click('#drawNew'); await wait(200); }
    await p.click('#pm3dSend');
    await p.waitForFunction(() => !!window.saved['ink-atlas-model.usdz'], { timeout: 120000 });
    await p.click('[data-close="pcMenu"]').catch(() => {}); await wait(200);
  };

  await send();

  // spots on the body: three on the front of each thigh, clear of the sample tattoos
  const uv = bodyCornerUVs();
  await p.waitForFunction(() => window.__ink.settled(), { timeout: 30000 }).catch(() => {});
  const spot = async (t) => {
    const hit = await p.evaluate((t) => window.__ink.surfaceAt([t[0], t[1], 0.6], [0, 0, -1]), t);
    const f = await p.evaluate((h) => { const pt = window.__ink.projectPoint(h.pos); return window.__ink.hitBody(pt.x, pt.y); }, hit);
    const o = f.faceIndex * 6;
    return { pos: hit.pos, u: (uv[o] + uv[o + 2] + uv[o + 4]) / 3, v: (uv[o + 1] + uv[o + 3] + uv[o + 5]) / 3 };
  };
  const thighL = await spot([0.11, 0.62]), thighR = await spot([-0.11, 0.62]), shinL = await spot([0.11, 0.53]), shinR = await spot([-0.1, 0.53]), upL = await spot([0.1, 0.75]), upR = await spot([-0.1, 0.75]);

  // the sent skin picture, at the Procreate document's size, rows as the picture has them
  const W = 1024;
  const skinB64 = await p.evaluate(async (W) => {
    const b = new Uint8Array(await window.saved['ink-atlas-model.usdz']), dv = new DataView(b.buffer); let i = 0, png = null;
    while (i + 30 < b.length && dv.getUint32(i, true) === 0x04034b50) { const len = dv.getUint32(i + 18, true), n = dv.getUint16(i + 26, true), x = dv.getUint16(i + 28, true), nm = new TextDecoder().decode(b.subarray(i + 30, i + 30 + n)), s = i + 30 + n + x; if (nm.endsWith('.png')) png = b.slice(s, s + len); i = s + len; }
    const img = await createImageBitmap(new Blob([png], { type: 'image/png' })), c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, W);
    const d = g.getImageData(0, 0, W, W).data; let s = ''; for (let k = 0; k < d.length; k += 32768) s += String.fromCharCode(...d.subarray(k, k + 32768)); return btoa(s);
  }, W);
  const skin = new Uint8ClampedArray(Buffer.from(skinB64, 'base64'));
  const blank = () => new Uint8ClampedArray(W * W * 4);
  // marks drawn where the picture has them (as t72 does: u across, v down the picture)
  const disc = (px, m, rgba, r = 0.012) => { const cx = m.u * W, cy = m.v * W, R = r * W; for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) if (Math.hypot(x - cx, y - cy) <= R) px.set(rgba, (y * W + x) * 4); };
  const over = (dst, src) => { for (let o = 0; o < dst.length; o += 4) { const a = src[o + 3] / 255; if (a) for (let k = 0; k < 3; k++) dst[o + k] = Math.round(dst[o + k] * (1 - a) + src[o + k] * a); } };
  const make = (roseAt) => {
    const rose = blank(); disc(rose, roseAt, [200, 20, 40, 255]);
    const script = blank(); disc(script, thighR, [25, 25, 30, 255], 0.01); disc(script, shinL, [25, 25, 30, 255], 0.01);
    const ghost = blank(); disc(ghost, shinR, [0, 0, 255, 255], 0.02);
    const base = new Uint8ClampedArray(skin); disc(base, shinR, [30, 140, 60, 255], 0.009); // painted straight on the skin
    const comp = new Uint8ClampedArray(base); over(comp, script); over(comp, rose);
    return procreateFile({ width: W, height: W, layers: [
      { uuid: 'R0SE0000-1111', name: 'Rose', pixels: rose }, { uuid: 'SCR1PT00-2222', name: 'Script', pixels: script },
      { uuid: 'GH0ST000-3333', name: 'Ghost', hidden: true, pixels: ghost }, { uuid: 'BASE0000-4444', name: 'Layer 1', pixels: base },
    ], composite: { uuid: 'C0MP0000-5555', pixels: comp } });
  };
  const bringBack = (bytes, name) => p.evaluate(async (b64, name) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return window.__ink.bringBack(new File([u], name)); }, Buffer.from(bytes).toString('base64'), name);

  const file1 = make(thighL);
  const ids = await bringBack(file1, 'my tattoos.procreate');
  assert.equal(ids.length, 4, 'four tattoos from the layers');
  // Rose filed alone in a Thigh folder at the top of Layers, Script 1 in a Shin folder
  const roseId = await p.evaluate((ids) => {
    const s = window.__ink.state(), rose = s.tattoos.find((t) => ids.includes(t.id) && t.name === 'Rose'), sc = s.tattoos.find((t) => ids.includes(t.id) && t.name === 'Script 1');
    s.groups = [...(s.groups || []), { id: 'gThigh', name: 'Thigh' }, { id: 'gShin', name: 'Shin' }];
    rose.group = 'gThigh'; sc.group = 'gShin';
    s.tattoos = [rose, ...s.tattoos.filter((t) => t !== rose)];
    window.__ink.commitTest(); return rose.id;
  }, ids);
  await wait(600);
  const folders = () => p.evaluate(() => { const s = window.__ink.state(); return (s.groups || []).filter((g) => /Thigh|Shin/.test(g.name)).map((g) => [g.name, s.tattoos.filter((t) => t.group === g.id).map((t) => t.name)]); });
  assert.deepEqual(await folders(), [['Thigh', ['Rose']], ['Shin', ['Script 1']]]);
  const n0 = await p.evaluate(() => window.__ink.state().tattoos.length), len = await p.evaluate(() => window.__ink.undoLen());

  // Rose redrawn in Procreate: the new Rose takes the old one's folder and place
  const ids2 = await bringBack(make({ u: thighL.u + 0.012, v: thighL.v + 0.02 }), 'my tattoos v2.procreate');
  assert.equal(ids2.length, 1, 'only the changed layer comes back');
  const s = await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state())));
  console.log('after:', JSON.stringify(await folders()), s.tattoos.slice(0, 2).map((t) => t.name));
  assert.equal(s.tattoos.length, n0, 'it takes the old Rose\'s place');
  assert.ok(!s.tattoos.some((t) => t.id === roseId), 'old Rose gone');
  assert.deepEqual(await folders(), [['Thigh', ['Rose']], ['Shin', ['Script 1']]], 'the new Rose is in the Thigh folder, no empty folder left');
  assert.equal(s.tattoos[0].id, ids2[0], 'the new Rose is where the old one was in Layers');
  assert.equal(await p.evaluate(() => window.__ink.undoLen()), len + 1, 'one Undo step');
  if (!(await p.evaluate(() => document.querySelector('#layersDock').classList.contains('open')))) { await p.click('#ldToggle'); await wait(400); }
  const inFolder = await p.evaluate((id) => { const el = document.querySelector(`#ldList .ld-tat[data-id="${id}"]`); return !!el && !!el.closest('[data-group="gThigh"]'); }, ids2[0]);
  await p.screenshot({ path: 'shots/t289-layer-back-folder.png' });
  assert.ok(inFolder, 'Layers shows the new Rose inside Thigh');
  await p.evaluate(() => window.__ink.undo()); await wait(400);
  assert.deepEqual(await folders(), [['Thigh', ['Rose']], ['Shin', ['Script 1']]], 'Undo puts the old Rose back in its folder');
  assert.equal(await p.evaluate(() => window.__ink.state().tattoos[0].id), roseId, 'and at the top');
  assert.deepEqual(errs, [], 'no page errors');
  console.log('PASS t289 a redrawn Procreate layer keeps its folder and place in Layers');
}
