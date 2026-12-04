// Sleeve canvas (src/sleeve-canvas.js): the layout at real size, matching what comes back to what
// was sent, finding the body triangle under a point and placing a new piece; plus the PSD a sleeve
// travels in (src/psd.js): empty layers, locks, real resolution and one layer read at a time.
import assert from 'node:assert/strict';
import * as SC from '../../src/sleeve-canvas.js';
import { writePsd, readPsd, StripPacker } from '../../src/psd.js';
const near = (a, b, e = 1e-6, m = '') => assert.ok(Math.abs(a - b) < e, `${m} ${a} vs ${b}`);

// ---- layout: a 30 cm round, 70 cm long arm on a 175 cm body
{
  const cmPer = 175 / 1.75; // body units: 1 unit = 100 cm on a 175 cm body
  const lay = SC.sleeveLayout({ half: 0.15, length: 0.7, heightCm: 175 });
  assert.ok(lay.ppi % 10 === 0 && lay.ppi >= 30 && lay.ppi <= 300, 'round ppi ' + lay.ppi);
  assert.ok(lay.W * lay.H <= SC.MAX_PIXELS, 'under the pixel cap');
  near(lay.ppu, lay.ppi / 2.54 * cmPer, 1e-9, 'pixels a body unit');
  near(lay.widthIn, 30 / 2.54, 1e-9, 'real width'); near(lay.heightIn, 70 / 2.54, 1e-9, 'real length');
  assert.equal(lay.pad, Math.round(SC.MARGIN_IN * lay.ppi)); assert.equal(SC.MARGIN_IN, 1, 'an inch of paper for the rulers');
  // a smaller canvas at a tall height gets more pixels per inch, capped at 300
  const wrist = SC.sleeveLayout({ half: 0.04, length: 0.1, heightCm: 190 });
  assert.equal(wrist.ppi, 300);
  near(wrist.ppu, 300 / 2.54 * 190 / 1.75, 1e-9, 'real height scales');
  // pixel and back
  const [px, py] = SC.toPixel(lay, 0.05, 0.2), [x, y] = SC.fromPixel(lay, px, py);
  near(x, 0.05); near(y, 0.2);
  assert.ok(px < lay.W / 2, 'across is mirrored, seen from the outside');
  // a canvas whose skin starts 3 cm down the limb map
  const cut = SC.sleeveLayout({ half: 0.15, length: 0.67, heightCm: 175, y0: 0.03 });
  near(SC.toPixel(cut, 0, 0.03)[1], cut.pad, 1e-9, 'the cut top is at the margin');
  const [qx, qy] = SC.fromPixel(cut, ...SC.toPixel(cut, -0.02, 0.4)); near(qx, -0.02); near(qy, 0.4);
}

// ---- names, codes and what each layer is
{
  const code = SC.newCode(() => 0.1); assert.match(code, /^[A-Z2-9]{4}$/);
  assert.equal(SC.codeIn(SC.skinName(code)), code);
  assert.equal(SC.codeIn('Skin, Ink Atlas sleeve AB2C copy'), 'AB2C');
  assert.equal(SC.codeIn('Rose'), null);
  const names = SC.layerNames(['Rose', 'rose', '', 'Draw new pieces here', 'Ink Atlas sleeve ABCD']);
  assert.deepEqual(names.slice(0, 4), ['Rose', 'rose 2', 'Tattoo', 'Draw new pieces here 2']);
  assert.equal(new Set(names.map((n) => n.toLowerCase())).size, names.length, 'unique');
  assert.ok(!SC.codeIn(names[4]), 'a tattoo name never reads as the skin');
  const trip = { code, layers: [{ name: 'Rose', id: 't1' }, { name: 'rose 2', id: 't2', ref: true }] };
  assert.deepEqual(SC.layerKind(SC.skinName(code), trip), { kind: 'skin' });
  assert.deepEqual(SC.layerKind('Guides, 5 cm grid', trip), { kind: 'guides' }, 'a file sent before the new look');
  for (const n of [SC.GUIDES_NAME, SC.GRID_NAME, SC.RULER_NAME, 'ruler and labels copy']) assert.deepEqual(SC.layerKind(n, trip), { kind: 'guides' }, n);
  assert.deepEqual(SC.layerKind('Grid flower', { layers: [{ name: 'Grid flower', id: 'g1' }] }), { kind: 'tattoo', id: 'g1', ref: false }, 'a piece of that name still comes back');
  assert.deepEqual(SC.layerNames(['Grid, 1 cm', 'Ruler and labels', 'Guides']), ['Grid, 1 cm 2', 'Ruler and labels 2', 'Guides 2']);
  assert.deepEqual(SC.layerKind('ROSE', trip), { kind: 'tattoo', id: 't1', ref: false });
  assert.deepEqual(SC.layerKind('rose 2', trip), { kind: 'tattoo', id: 't2', ref: true });
  assert.deepEqual(SC.layerKind('Layer 3', trip), { kind: 'new' });
  assert.deepEqual(SC.layerKind('Draw new pieces here', trip), { kind: 'new' });
}

// ---- trips kept, newest first, ten at most
{
  let list = [];
  for (let i = 0; i < 14; i++) list = SC.keepTrip(list, { code: 'C' + i });
  assert.equal(list.length, 10); assert.equal(list[0].code, 'C13');
  list = SC.keepTrip(list, { code: 'C8', again: true });
  assert.equal(list.filter((x) => x.code === 'C8').length, 1); assert.ok(SC.findTrip(list, 'C8').again);
  assert.equal(SC.findTrip(list, 'nope'), null);
}

// ---- the same tattoo, or one that moved
{
  const t = { img: 'a', pos: [0.1, 1.2, 0.05], normal: [0, 0, 1], rot: 0.3, width: 0.08, aspect: 1.5, flip: false, imageTopDown: true };
  assert.equal(SC.tattooSig(t), SC.tattooSig({ ...t, pos: [0.1000000001, 1.2, 0.05], name: 'renamed' }));
  assert.notEqual(SC.tattooSig(t), SC.tattooSig({ ...t, width: 0.09 }));
  assert.notEqual(SC.tattooSig(t), SC.tattooSig({ ...t, img: 'b' }));
}

// ---- a canvas resized in Procreate, or cropped
{
  const trip = { W: 3000, H: 7000 };
  assert.deepEqual(SC.canvasFit(trip, 3000, 7000), { s: 1 });
  near(SC.canvasFit(trip, 1500, 3500).s, 0.5);
  near(SC.canvasFit(trip, 1501, 3500).s, 0.50016, 1e-4, 'a pixel of rounding');
  assert.equal(SC.canvasFit(trip, 3000, 6000), null, 'cropped');
  assert.equal(SC.canvasFit(trip, 2000, 7000), null, 'stretched');
}

// ---- which triangle is under a point
{
  const tris = [{ tri: 7, p: [[10, 10], [110, 10], [10, 110]] }, { tri: 9, p: [[110, 10], [110, 110], [10, 110]] }];
  const ix = SC.mapIndex(tris, 200, 200, 32);
  const a = SC.locate(ix, 30, 30); assert.equal(a.tri, 7); near(a.w[0] + a.w[1] + a.w[2], 1);
  near(a.w[0] * 10 + a.w[1] * 110 + a.w[2] * 10, 30); near(a.w[0] * 10 + a.w[1] * 10 + a.w[2] * 110, 30);
  assert.equal(SC.locate(ix, 100, 100).tri, 9);
  const edge = SC.locate(ix, 112, 50, 6); assert.ok(edge && edge.tri === 9, 'just off the edge snaps on');
  assert.equal(SC.locate(ix, 180, 180, 6), null, 'off the skin');
}

// ---- a new piece placed from its box: on a flat patch facing +z, canvas right = +x, canvas down = -y
{
  // canvas pixel (x, y) -> 3D (x/1000, -y/1000, 0)
  const p = [[0, 0], [100, 0], [0, 100]], q = p.map(([x, y]) => [x / 1000, -y / 1000, 0]);
  const st = SC.pixelSteps(p, q);
  near(st.right[0], 0.001); near(st.right[1], 0); near(st.up[1], 0.001); near(st.up[0], 0);
  const frame = (n) => { assert.ok(Math.abs(n[2] - 1) < 1e-9, 'outward is +z'); return { right: [1, 0, 0], up: [0, 1, 0] }; };
  const pl = SC.placeFromBox({ pos: [0, 0, 0], steps: st, boxW: 92, frame, margin: 0.04 });
  near(pl.rot, 0); near(pl.width, 0.092 / 0.92); near(pl.normal[0], 0); near(pl.normal[1], 0); near(pl.normal[2], 1);
  // the same canvas turned a quarter on the body: canvas up runs along +x
  const turned = SC.placeFromBox({ pos: [0, 0, 0], steps: { right: [0, -0.001, 0], up: [0.001, 0, 0] }, boxW: 50, frame });
  near(turned.rot, -Math.PI / 2, 1e-9, 'top of the canvas turned to +x');
}

// ---- the PSD a sleeve travels in
{
  const W = 40, H = 30, skin = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) skin.set([200, 160, 140, 255], i * 4);
  const sp = new StripPacker(); sp.add(skin.subarray(0, W * 16 * 4), W, 16); sp.add(skin.subarray(W * 16 * 4), W, H - 16);
  const tat = new Uint8ClampedArray(6 * 4 * 4); for (let i = 0; i < 24; i++) tat.set([10, 20, 30, 128], i * 4);
  const merged = new StripPacker(3); merged.add(skin, W, H);
  const blob = writePsd({ width: W, height: H, ppi: 150, merged: { packed: merged.packed }, layers: [
    { name: SC.skinName('AB2C'), packed: sp.packed, locked: true },
    { name: 'Rose', box: { left: 5, top: 7, right: 11, bottom: 11 }, rgba: tat, blend: 'mul ', opacity: 235 },
    { name: SC.NEW_NAME, box: { top: 0, left: 0, bottom: 0, right: 0 }, rgba: new Uint8ClampedArray(0) },
  ] });
  const buf = new Uint8Array(await blob.arrayBuffer());
  const head = readPsd(buf, { want: () => false, merged: false });
  assert.equal(head.ppi, 150); assert.equal(head.layers.length, 3);
  assert.deepEqual(head.layers.map((l) => l.name), [SC.skinName('AB2C'), 'Rose', SC.NEW_NAME]);
  assert.ok(head.layers[0].locked && !head.layers[1].locked);
  assert.equal(head.layers[1].blend, 'mul '); assert.equal(head.layers[1].opacity, 235);
  let n = -1; const one = readPsd(buf, { want: () => ++n === 1, merged: false }).layers;
  assert.equal(Object.keys(one[0].pixels).length, 0, 'only the layer asked for is unpacked');
  assert.equal(one[1].pixels[0][0], 10); assert.equal(one[1].pixels[-1][3], 128);
  assert.equal(one[2].right - one[2].left, 0, 'the empty layer reads as empty');
  const full = readPsd(buf); assert.equal(full.merged[0][0], 200);
}
console.log('sleeve-canvas-unit ok');
