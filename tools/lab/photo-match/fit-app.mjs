// The app's own fit (src/photo-solve.js) on the lab's photos: tape measurements and where tattoos land.
// SIDE=640 sets the longest side worked at. Usage: OUT=<folder> PERSON=<json> node fit-app.mjs front,sideL,back
import fs from 'node:fs'; import * as L from './lib.mjs';
const { fitPhotos, drawIds } = await import(L.S + 'photo-solve.js'); const { measureBody, unitsToInches } = await import(L.S + 'body-measure.js');
const { W, H, PP, createRestRig, skinPose, INDEX, COUNTS } = L, d = process.env.OUT || 'out', SIDE = +(process.env.SIDE || 640), k = SIDE / H, w = Math.round(W * k), h = Math.round(H * k);
const shots = JSON.parse(fs.readFileSync(d + '/shots.json')), ids = (process.argv[2] || 'front,sideL,back').split(',');
const rd = (id, e, T) => { const b = fs.readFileSync(`${d}/${id}.${e}`); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const small = (m, flip) => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const X = Math.min(W - 1, Math.floor((x + b * 0.5 + 0.25) / k)), Y = Math.min(H - 1, Math.floor((y + a * 0.5 + 0.25) / k)); s += m[Y * W + (flip ? W - 1 - X : X)]; n++; } o[y * w + x] = s / n; } return o; };
const photos = ids.map((id) => { const s = shots.find((q) => q.id === id), det = JSON.parse(fs.readFileSync(`${d}/${id}.json`)); let lm2 = det.lm, lmW = det.lmW; if (s.flip) ({ lm2, lmW } = PP.mirrorPoints(lm2, lmW)); const mask = small(rd(id, 'mask', Float32Array), s.flip), skin = fs.existsSync(`${d}/${id}.skin`) ? small(rd(id, 'skin', Float32Array), s.flip) : null; return { w, h, lm2, lmW, mask, cloth: skin && process.env.CLOTH !== '0' ? mask.map((v, i) => (v > 0.5 && skin[i] < 0.5 ? 1 : 0)) : null, focal35: 26 }; });
const KEY = ['shoulders', 'chest', 'waist', 'hips', 'upperArmSize', 'foreArmSize', 'thighSize', 'calfSize', 'thighLen', 'foreArmLen'], TRUE = JSON.parse(process.env.PERSON);
const cms = (st) => { const r = createRestRig(st), m = measureBody(r.positions, r.joints, INDEX, COUNTS.body, KEY); return KEY.map((q) => unitsToInches(m[q], 175) * 2.54); };
const st0 = { figure: TRUE.figure, muscle: 0.5, weight: 0.5, fit: {} }, T = cms(TRUE), err = (st) => cms(st).map((v, i) => v - T[i]), avg = (e) => e.reduce((s, x) => s + Math.abs(x), 0) / e.length;
const t0 = Date.now(), res = fitPhotos({ photos, state: st0, head: L.headPts(createRestRig(st0)) }), sec = (Date.now() - t0) / 1000, e = err(res.state);
console.log(d.padEnd(11), res.covered ? 'covered' : '', `untouched ${avg(err(st0)).toFixed(1)} rebuilt ${avg(e).toFixed(1)} cm in ${sec.toFixed(1)}s |`, KEY.map((q, i) => `${q} ${e[i].toFixed(1)}`).join(', '), '| edge', res.photos.map((p) => (p.error || p.edge?.toFixed(1))).join(' '));
