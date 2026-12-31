// Match photos of me: the body takes your shape from photos of you, and the tattoos you already have go on
// it from the same photos (rebuilt 2026-12-29 after Jake: "right now the match photos is very terrible").
//
// One screen beside the body. Photos in, the body fits itself to all of them at once (photo-solve.js in a
// worker), then circling a tattoo on a photo lifts it off, lays it flat (photo-cut.js) and puts it on the
// body, where it is dragged, sized and turned like any other. The same tattoo circled on another photo is
// joined on. A photo of only an arm or a leg is told which part it is and its two ends. Everything runs on
// this device; the photos are dropped when the screen closes. Done is one undo step, Cancel leaves no trace.
import { plainWhy } from './plain-why.js';
import { loadPoseFinder, releasePoseFinder } from './body-match.js';
import { loadSkinFinder, releaseSkinFinder, maskAt } from './on-photo.js';
import { mirrorPoints, exifFocal35 } from './photo-pose.js';
import { createRestRig, skinPose } from './pose.js';
import { INDEX } from './mesh.js';
import { drawIds, scaleCamera, wholeLimb, PARTS } from './photo-solve.js';
import { loopMask, onePart, inkInLoop, layFlat, shifted, lineUp, blend, despeckle, inkBox } from './photo-cut.js';
import { photoKind, sameMirrored } from './photo-kind.js';
import { inkFromDarkening } from './layer-ops.js';
import { UV_MARGIN } from './decal.js';

const MAX = 2048, FIT = 640, SPAN = 1 - 2 * UV_MARGIN;
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'onclick') n.addEventListener('click', v); else if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v); } n.append(...kids); return n; };
const PART_WORDS = { forearm: 'forearm', upperarm: 'upper arm', thigh: 'thigh', shin: 'lower leg' };

export function createPhotoMe(api) {
  let S = null; // the session while the screen is open
  const pic = $('#bmPic'), g2 = pic.getContext('2d');

  // ---- reading a photo ----
  async function decode(file) {
    const url = URL.createObjectURL(file);
    try { const img = new Image(); img.src = url; await img.decode(); return img; } finally { URL.revokeObjectURL(url); }
  }
  function canvasOf(img, side, flip) {
    const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height; if (!W || !H) throw new Error('That picture could not be opened.');
    const k = Math.min(1, side / Math.max(W, H)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
    const g = c.getContext('2d', { willReadFrequently: true }); if (flip) { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(img, 0, 0, c.width, c.height); return c;
  }
  async function read(file, keep = false) {
    const img = await decode(file), small = canvasOf(img, 1280, false), w0 = small.width, h0 = small.height, k = Math.min(1, FIT / Math.max(w0, h0)), w = Math.round(w0 * k), h = Math.round(h0 * k);
    const p = { file, w, h, mirror: false, kind: 'body', part: null, ends: null, loops: [], fit: null, focal35: null, full: [img.naturalWidth, img.naturalHeight] };
    try { p.focal35 = exifFocal35(await file.slice(0, 262144).arrayBuffer()); } catch { /* a usual phone lens is assumed */ }
    const thumb = canvasOf(img, 160, false); p.thumb = thumb.toDataURL('image/jpeg', 0.8); thumb.width = thumb.height = 0;
    try {
      const seg = (await loadSkinFinder()).segment(small), m = seg.confidenceMasks || [];
      if (m.length >= 4) { const bg = maskAt(m[0], w, h), a = maskAt(m[2], w, h), b = maskAt(m[3], w, h); p.mask = new Float32Array(w * h); p.cloth = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { p.mask[i] = 1 - bg[i]; p.cloth[i] = p.mask[i] > 0.5 && a[i] + b[i] < 0.5 ? 1 : 0; } }
      if (m.length >= 4) { p.seen = p.mask; p.face = maskAt(m[3], w, h); }
      for (const x of m) x.close();
      const r = (await loadPoseFinder()).detect(small), pm = r.segmentationMasks && r.segmentationMasks[0], plain = (l) => l && l[0] && l[0].map(({ x, y, z, visibility }) => ({ x, y, z, visibility }));
      p.lm2 = plain(r.landmarks); p.lmW = plain(r.worldLandmarks);
      if (pm) { if (p.lm2) p.mask = maskAt(pm, w, h); pm.close(); }
    } finally { small.width = small.height = 0; }
    if (!p.mask) throw new Error('I could not see a person in that photo.');
    // a whole person, or a close-up of an arm or a leg (photo-kind.js); a doubt gets a second look, mirrored
    p.canBody = !!(p.lm2 && p.lmW); let guess = p.canBody ? photoKind(p) : 'part';
    if (guess === 'look') { const again = canvasOf(img, 1280, true); try { const r = (await loadPoseFinder()).detect(again); for (const m of r.segmentationMasks || []) m.close(); guess = sameMirrored(p.lm2, r.landmarks && r.landmarks[0], w, h) ? 'body' : 'part'; } finally { again.width = again.height = 0; } }
    p.kind = guess; if (!keep) p.face = null;
    return p;
  }
  // the person's outline: for a close-up the skin finder's, since the pose finder may have found somebody else
  const personIn = (p) => (p.kind === 'part' && p.seen) || p.mask;
  function flipPhoto(p) {
    const f = (a) => { if (!a) return a; const o = new a.constructor(a.length); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) o[y * p.w + x] = a[y * p.w + p.w - 1 - x]; return o; };
    p.mirror = !p.mirror; p.mask = f(p.mask); p.seen = f(p.seen); p.cloth = f(p.cloth); if (p.lm2 && p.lmW) ({ lm2: p.lm2, lmW: p.lmW } = mirrorPoints(p.lm2, p.lmW));
    if (p.ends) p.ends = p.ends.map(([x, y]) => [1 - x, y]);
    p.fit = null; p.view = null;
  }

  // ---- fitting ----
  let worker = null, jobs = 0;
  function runFit(photos, shape, onProgress) {
    const id = ++jobs;
    if (worker) { worker.terminate(); worker = null; }
    return new Promise((res, rej) => {
      const w = worker = new Worker(new URL('./photo-solve-worker.js', import.meta.url), { type: 'module' });
      const end = (fn, v) => { w.terminate(); if (worker === w) worker = null; fn(v); };
      w.onmessage = (e) => { if (id !== jobs) return; const d = e.data; if (d.progress != null) onProgress(d.progress); else if (d.done) end(res, d.done); else end(rej, new Error(d.error)); };
      w.onerror = (e) => end(rej, new Error(e.message || 'The fit stopped.'));
      const st = api.shape(), send = photos.map((p) => ({ w: p.w, h: p.h, mask: personIn(p), cloth: p.cloth, focal35: p.focal35, lm2: p.lm2, lmW: p.lmW, part: p.kind === 'part' ? p.part : null, ends: p.ends }));
      w.postMessage({ photos: send, state: shape ? { figure: st.figure, muscle: 0.5, weight: 0.5, fit: {} } : st, head: api.head(), shape });
    });
  }
  const ready = (p) => p.kind === 'body' ? p.canBody : !!(p.part && p.ends && p.ends.length === 2);
  // photos: which to fit; shape: whether the body's sliders move too
  async function fit(photos, shape) {
    const s = S, list = photos.filter(ready); if (!list.length) { render(); return; }
    const mine = ++s.run; s.busy = true; s.progress = 0; render();
    try {
      const r = await runFit(list, shape, (f) => { if (S === s && s.run === mine) { s.progress = f; bar(); } });
      if (S !== s || s.run !== mine) return;
      if (shape) { s.fromPhotos = r.state; s.covered = r.covered; s.use = 'photos'; api.setShape(r.state, s.recs.map((q) => q.f)); }
      list.forEach((p, i) => { const f = r.photos[i]; p.problem = f.error || null; p.fit = f.error ? null : { rot: f.rot, cam: f.cam, edge: f.edge }; p.view = null; });
      for (const p of list) if (p.fit) api.tried(p.kind === 'part' ? 'photoLimb' : 'bodyPhotos');
    } catch (e) { if (S === s && s.run === mine) { console.error('photo fit', e); s.note = plainWhy(e, 'The body could not be fitted to these photos. Try other ones.'); } }
    finally { if (S === s && s.run === mine) { s.busy = false; render(); } }
  }
  const fitAll = () => fit(S.photos, S.use === 'photos' && S.photos.some((p) => p.kind === 'body' && p.canBody));
  // the posed body behind a photo, with what each pixel of it shows
  function viewOf(p) {
    if (!p.fit) return null;
    if (!p.view) { const st = api.shape(), posed = skinPose(createRestRig(st), p.fit.rot, { muscle: st.muscle ?? 0.5 }).positions, cam = scaleCamera(p.fit.cam, p.w, p.h); p.view = { posed, cam, ids: drawIds(posed, cam, null, p.kind === 'part' ? wholeLimb(p.part) : null) }; }
    return p.view;
  }

  // ---- lifting a tattoo ----
  // one photo's piece in a frame (a flat picture W x H of the skin round a spot), moved by its own offset
  function pieceIn(src, c, W, H, off = src.off, at = [0, 0]) {
    const f = layFlat(api.decal(c), src.view.posed, src.view.cam, src.view.ids, src.cut, src.k, W, H);
    if (!off) return f;
    // the offset is measured about the first photo's own frame, whose middle sits at `at` here (metres)
    const px = W * SPAN / c.width, cs = Math.cos(off.ang), sn = Math.sin(off.ang), ox = at[0] * px, oy = -at[1] * px;
    return shifted(f, { ang: off.ang, dx: off.dx * px + ox - (ox * cs - oy * sn), dy: off.dy * px + oy - (ox * sn + oy * cs) });
  }
  const frame = (f, width, aspect = 1) => ({ id: null, pos: f.pos, normal: f.normal, rot: f.rot, width, aspect });
  // where a box of a frame's picture is, in metres right and up of its middle
  const flatBox = (b, c, W, H) => { const u = (x) => ((x / W - UV_MARGIN) / SPAN - 0.5) * c.width, v = (y) => (0.5 - (y / H - UV_MARGIN) / SPAN) * c.width / c.aspect; const x0 = u(b.x), x1 = u(b.x + b.w), y1 = v(b.y), y0 = v(b.y + b.h); return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
  // the sources' ink in a square frame wide enough to hold it all: { c, box }
  function measure(rec, first, sources = rec.sources) {
    const n = 320; let w = first;
    for (let i = 0; ; i++) {
      const c = frame(rec.f, Math.min(rec.cap, w)), all = despeckle(blend(sources.map((s) => pieceIn(s, c, n, n)))), b = inkBox(all); if (!b) return null;
      const m = UV_MARGIN * n + 3, tight = b.x > m && b.y > m && b.x + b.w < n - m && b.y + b.h < n - m;
      if (tight || i === 4 || c.width >= rec.cap - 1e-6) return { c, box: flatBox(b, c, n, n), all };
      w *= 1.4;
    }
  }
  // the finished picture: { url, aspect, width, cx, cy (its middle in the frame, metres) }
  function render2(rec) {
    const m = measure(rec, rec.width || 0.12); if (!m) return null;
    const mid = api.slide({ pos: rec.f.pos, normal: rec.f.normal, rot: rec.f.rot }, m.box.cx, m.box.cy), wC = Math.min(0.9, m.box.w * 1.1 + 0.008), hC = m.box.h * 1.1 + 0.008, c = frame(mid, wC, wC / hC);
    const px = Math.max(...rec.sources.map((s) => s.density)) * 1.15; let W = wC * px / SPAN, H = hC * px / SPAN; const k = Math.min(1, 1500 / Math.max(W, H)); W = Math.max(48, Math.round(W * k)); H = Math.max(48, Math.round(H * k));
    const all = despeckle(blend(rec.sources.map((s) => pieceIn(s, c, W, H, s.off, [-m.box.cx, -m.box.cy])))), b = inkBox(all); if (!b) return null;
    const o = document.createElement('canvas'); o.width = b.w; o.height = b.h; const d = new ImageData(b.w, b.h);
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = ((y + b.y) * W + x + b.x) * 3, j = (y * b.w + x) * 4; d.data[j] = all.dark[i]; d.data[j + 1] = all.dark[i + 1]; d.data[j + 2] = all.dark[i + 2]; d.data[j + 3] = 255; }
    inkFromDarkening(d.data); o.getContext('2d', { willReadFrequently: true }).putImageData(d, 0, 0); // read straight back, so it stays off the graphics chip
     const url = o.toDataURL('image/png'); o.width = o.height = 0;
    const q = flatBox(b, c, W, H);
    return { url, aspect: b.w / b.h, width: q.w, cx: m.box.cx + q.cx, cy: m.box.cy + q.cy };
  }
  // put it on the body: where its own fit says, or, once the person has moved it, where they moved it
  async function place(rec, step = true) {
    const a = render2(rec); if (!a) return false;
    const now = rec.id && api.tattoo(rec.id), scale = now ? now.width / rec.width : 1;
    const base = now ? { pos: now.pos, normal: now.normal, rot: now.rot || 0 } : { pos: rec.f.pos, normal: rec.f.normal, rot: rec.f.rot };
    const q = now ? api.slide(base, (a.cx - rec.cx) * scale, (a.cy - rec.cy) * scale) : api.slide(base, a.cx, a.cy);
    if (!S) return false; if (step) api.step(); if (rec.id) api.remove(rec.id);
    const t = await api.add(a.url, rec.name, { ...q, width: a.width * scale }); if (!t || !S) return false;
    const way = { id: t.id, width: a.width, cx: a.cx, cy: a.cy, sources: rec.sources }; Object.assign(rec, way); rec.ways.push(way); S.ids.add(t.id); api.commit(); api.show(t); return true;
  }
  // Undo and redo change what is on the body, so each tattoo keeps every way it has been here, and the one
  // that is on the body now is the one that counts
  function known(rec) {
    if (rec.id && api.tattoo(rec.id)) return true;
    const w = [...rec.ways].reverse().find((q) => api.tattoo(q.id)); if (!w) return false;
    Object.assign(rec, w); for (const q of w.sources) q.rec = rec; return true;
  }
  function fullCanvas(p) {
    if (S.full && S.full.p === p && S.full.mirror === p.mirror) return Promise.resolve(S.full.c);
    if (S.full) { S.full.c.width = S.full.c.height = 0; S.full = null; }
    return decode(p.file).then((img) => { const c = canvasOf(img, MAX, p.mirror); if (S) S.full = { p, mirror: p.mirror, c }; return c; });
  }
  async function lift(p, loop) { // loop: points as shares of the photo
    const s = S, v = viewOf(p); if (!v || s.busy) return;
    s.busy = true; s.note = ''; render();
    try {
      const c = await fullCanvas(p), k = c.width / p.w, pts = loop.map(([x, y]) => [x * c.width, y * c.height]), xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      const x = Math.max(0, Math.floor(Math.min(...xs)) - 2), y = Math.max(0, Math.floor(Math.min(...ys)) - 2), box = { x, y, w: Math.min(c.width, Math.ceil(Math.max(...xs)) + 3) - x, h: Math.min(c.height, Math.ceil(Math.max(...ys)) + 3) - y };
      if (box.w < 12 || box.h < 12) { s.note = 'Draw a loop right around the tattoo.'; return; }
      const inside = loopMask(pts, box), at = (i, j) => Math.min(p.h - 1, Math.floor((j + box.y) / k)) * p.w + Math.min(p.w - 1, Math.floor((i + box.x) / k));
      // only the part of you the loop is on: not the wall, and not the hip behind an arm
      const part = onePart(v.ids, personIn(p), (() => { const o = new Set(), e = Math.max(1, Math.floor(k)); for (let j = 0; j < box.h; j += e) for (let i = 0; i < box.w; i += e) if (inside[j * box.w + i]) o.add(at(i, j)); return o; })());
      for (let j = 0; j < box.h; j++) for (let i = 0; i < box.w; i++) if (inside[j * box.w + i] && !part.has(at(i, j))) inside[j * box.w + i] = 0;
      const cut = { ...inkInLoop(c.getContext('2d').getImageData(box.x, box.y, box.w, box.h).data, inside, box.w, box.h), inside, box };
      if (cut.share < 0.006) { s.note = 'I could not see any ink in that loop. Draw it a little outside the tattoo, with some bare skin all round.'; return; }
      // where the ink is on the body
      const P = api.positions(), I = INDEX, on = [], step = Math.max(1, Math.round(Math.sqrt(box.w * box.h) / 90)); let mx = 0, my = 0;
      for (let j = 0; j < box.h; j += step) for (let i = 0; i < box.w; i += step) { const o = (j * box.w + i) * 3; if (Math.min(cut.dark[o], cut.dark[o + 1], cut.dark[o + 2]) > 200) continue; const X = Math.round((i + box.x + 0.5) / k - 0.5), Y = Math.round((j + box.y + 0.5) / k - 0.5), q = Y * p.w + X; if (X < 0 || Y < 0 || X >= p.w || Y >= p.h || v.ids.id[q] < 0) continue; on.push([X, Y, q]); mx += X; my += Y; }
      if (on.length < 4) { s.note = p.kind === 'part' ? 'That spot is off the part you marked. Check the two dots, then circle it again.' : 'That spot is not on the body in this photo. Try a photo where it shows more straight on.'; return; }
      mx /= on.length; my /= on.length; const rest = (q) => { const t = v.ids.id[q], a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, d = I[t * 3 + 2] * 3, m = v.ids.b1[q], n = v.ids.b2[q], u = 1 - m - n; return [0, 1, 2].map((e) => P[a + e] * u + P[b + e] * m + P[d + e] * n); };
      const mid = on.reduce((b, o) => { const e = (o[0] - mx) ** 2 + (o[1] - my) ** 2; return e < b[0] ? [e, o] : b; }, [Infinity, null])[1], C = rest(mid[2]), f = api.spot(C, v.ids.id[mid[2]]);
      const R = Math.max(...on.map((o) => { const q = rest(o[2]); return Math.hypot(q[0] - C[0], q[1] - C[1], q[2] - C[2]); }));
      const src = { p, view: v, cut, k, off: null, density: v.cam.f * k / Math.max(0.1, v.ids.z[mid[2]]) };
      const was = join(src, f, C, R);
      p.loops.push({ loop, src }); s.last = { src, R, C, f, rec: null, joined: !!was.rec, other: was.near };
      if (was.rec) await joinTo(was.rec, src, was.off); else await fresh(src, f, R);
      api.tried('photo-ink');
    } catch (e) { console.error('photo tattoo', e); if (S === s) s.note = 'That tattoo could not be lifted off the photo. Try circling it again.'; }
    finally { if (S === s) { s.busy = false; render(); } }
  }
  async function fresh(src, f, R) {
    const rec = { id: null, name: api.name(f), f, cap: f.girth ? Math.min(0.9, f.girth * 1.04) : 0.9, sources: [src], width: 2.3 * R + 0.02, cx: 0, cy: 0, R, ways: [] };
    if (await place(rec)) { S.all.push(rec); S.recs.push(rec); src.rec = rec; if (S.last) S.last.rec = rec; } else S.note = 'That tattoo is too close to the edge of the body in this photo. Try one where it shows more straight on.';
  }
  // the tattoo already lifted that this looks like, on the same part of the body: { rec, off } or { near }
  function tryJoin(rec, src, R, C) {
    const gap = Math.hypot(C[0] - rec.f.pos[0], C[1] - rec.f.pos[1], C[2] - rec.f.pos[2]), w = Math.min(rec.cap, 2.5 * Math.max(rec.width / 2 + Math.hypot(rec.cx, rec.cy), gap + R) + 0.1), n = 300, c = frame(rec.f, w);
    const a = blend(rec.sources.map((q) => pieceIn(q, c, n, n))), b = pieceIn(src, c, n, n, null), px = n * SPAN / w, r = lineUp(a, b, Math.round(Math.min(n * 0.3, 0.06 * px)));
    return r && { score: r.score, overlap: r.overlap, off: { dx: r.dx / px, dy: r.dy / px, ang: r.ang } };
  }
  function join(src, f, C, R) {
    let best = null, near = null;
    for (const rec of S.recs) {
      if (rec.f.limb !== f.limb || rec.sources.some((q) => q.p === src.p)) continue;
      const gap = Math.hypot(C[0] - rec.f.pos[0], C[1] - rec.f.pos[1], C[2] - rec.f.pos[2]); if (gap > rec.R + R + 0.12) continue;
      if (!near || gap < near.gap) near = { rec, gap };
      const r = tryJoin(rec, src, R, C); if (r && r.score > 0.55 && (!best || r.score > best.score)) best = { rec, ...r };
    }
    return best ? { rec: best.rec, off: best.off } : { near: near && near.rec };
  }
  async function joinTo(rec, src, off, step) {
    src.off = off || { dx: 0, dy: 0, ang: 0 }; const had = rec.sources; rec.sources = [...had, src];
    if (await place(rec, step)) { src.rec = rec; rec.R = Math.max(rec.R, rec.width / 2); if (S.last) S.last.rec = rec; return true; }
    rec.sources = had; src.off = null; return false;
  }
  // the person says the last loop was read wrong: the same tattoo after all, or a different one
  async function flipJoin() {
    const s = S, L = s.last; if (!L || s.busy) return; s.busy = true; render();
    try {
      if (L.joined) { const rec = L.rec; rec.sources = rec.sources.filter((q) => q !== L.src); await place(rec); L.src.off = null; L.src.rec = null; L.joined = false; L.other = rec; await fresh(L.src, L.f, L.R); }
      else if (L.other && s.recs.includes(L.other)) { const mine = L.rec, to = L.other, r = tryJoin(to, L.src, L.R, L.C); api.step(); if (mine) { api.remove(mine.id); s.recs = s.recs.filter((q) => q !== mine); } L.joined = true; await joinTo(to, L.src, r && r.score > 0.2 ? r.off : null, false); }
    } catch (e) { console.error('photo join', e); s.note = 'That could not be changed. Undo, then circle it again.'; }
    finally { if (S === s) { s.busy = false; render(); } }
  }
  function drop(rec) {
    api.step(); api.remove(rec.id); S.recs = S.recs.filter((q) => q !== rec); if (S.last && S.last.rec === rec) S.last = null; api.commit(); render();
  }

  // ---- the photo on screen: one finger circles, two fingers zoom ----
  const cur = () => S && S.photos[S.at];
  const need = (p) => (p && p.kind === 'part' && p.part ? (p.ends ? p.ends.length : 0) : 2) < 2;
  let zoom = { k: 1, x: 0, y: 0 }, stroke = null, touches = new Map(), pinch = null, dragEnd = -1;
  function draw() {
    const p = cur(); if (!p) { pic.width = pic.height = 1; return; }
    const box = pic.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.max(1, Math.round(box.width * dpr)), H = Math.max(1, Math.round(box.height * dpr));
    if (pic.width !== W || pic.height !== H) { pic.width = W; pic.height = H; }
    g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, W, H);
    const c = S.full && S.full.p === p && S.full.mirror === p.mirror ? S.full.c : null; if (!c) { fullCanvas(p).then(() => { if (cur() === p) draw(); }).catch(() => {}); return; }
    g2.setTransform(zoom.k, 0, 0, zoom.k, zoom.x * W, zoom.y * H); g2.drawImage(c, 0, 0, W, H);
    const lw = 2 * dpr / zoom.k, accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#7ee0b0';
    if (p.fit && !stroke) { const o = outline(p, accent); if (o) { g2.globalAlpha = 0.85; g2.drawImage(o, 0, 0, W, H); g2.globalAlpha = 1; } }
    const path = (pts, close) => { g2.beginPath(); pts.forEach(([x, y], i) => (i ? g2.lineTo(x * W, y * H) : g2.moveTo(x * W, y * H))); if (close) g2.closePath(); for (const [col, w] of [['#000a', lw * 2.2], ['#fff', lw]]) { g2.strokeStyle = col; g2.lineWidth = w; g2.stroke(); } };
    g2.lineJoin = g2.lineCap = 'round';
    for (const l of p.loops) if (l.src.rec && S.recs.includes(l.src.rec)) path(l.loop, true);
    if (stroke) path(stroke, false);
    if (p.kind === 'part' && p.ends) { if (p.ends.length === 2) path(p.ends, false); for (const [x, y] of p.ends) { g2.beginPath(); g2.arc(x * W, y * H, 9 * dpr / zoom.k, 0, 7); g2.fillStyle = accent; g2.fill(); g2.strokeStyle = '#fff'; g2.lineWidth = lw; g2.stroke(); } }
  }
  function outline(p, colour) {
    const v = viewOf(p); if (!v) return null; if (v.line && v.lineCol === colour) return v.line;
    const c = v.line || document.createElement('canvas'), { w, h } = p, id = v.ids.id, d = new ImageData(w, h), t = document.createElement('canvas').getContext('2d'); t.fillStyle = colour; t.fillRect(0, 0, 1, 1); const [r, g, b] = t.getImageData(0, 0, 1, 1).data;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (id[i] < 0 || (id[i - 1] >= 0 && id[i + 1] >= 0 && id[i - w] >= 0 && id[i + w] >= 0)) continue; for (const j of [i, i - 1, i - w]) { d.data[j * 4] = r; d.data[j * 4 + 1] = g; d.data[j * 4 + 2] = b; d.data[j * 4 + 3] = 255; } }
    c.width = w; c.height = h; c.getContext('2d').putImageData(d, 0, 0); v.line = c; v.lineCol = colour; return c;
  }
  const spotAt = (e) => { const r = pic.getBoundingClientRect(); return [((e.clientX - r.left) / r.width - zoom.x) / zoom.k, ((e.clientY - r.top) / r.height - zoom.y) / zoom.k]; };
  const holdIn = () => { zoom.k = Math.max(1, Math.min(8, zoom.k)); zoom.x = Math.min(0, Math.max(1 - zoom.k, zoom.x)); zoom.y = Math.min(0, Math.max(1 - zoom.k, zoom.y)); };
  pic.addEventListener('pointerdown', (e) => {
    const p = cur(); if (!p || S.busy) return; e.preventDefault(); try { pic.setPointerCapture(e.pointerId); } catch { /* a made-up event */ } touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) { stroke = null; dragEnd = -1; pinch = pinchOf(); draw(); return; } if (touches.size > 2) return;
    const at = spotAt(e);
    if (p.kind === 'part' && p.part) { const r = pic.getBoundingClientRect(), i = (p.ends || []).findIndex(([x, y]) => Math.hypot((x - at[0]) * r.width * zoom.k, (y - at[1]) * r.height * zoom.k) < 26); if (i >= 0) { dragEnd = i; return; } if (need(p)) return; }
    if (p.fit) { stroke = [at]; draw(); }
  });
  const pinchOf = () => { const [a, b] = [...touches.values()], r = pic.getBoundingClientRect(); return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: ((a[0] + b[0]) / 2 - r.left) / r.width, y: ((a[1] + b[1]) / 2 - r.top) / r.height }; };
  pic.addEventListener('pointermove', (e) => {
    if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && touches.size === 2) { const n = pinchOf(), k = Math.max(1, Math.min(8, zoom.k * n.d / pinch.d)), ix = (pinch.x - zoom.x) / zoom.k, iy = (pinch.y - zoom.y) / zoom.k; zoom = { k, x: n.x - ix * k, y: n.y - iy * k }; holdIn(); pinch = n; draw(); $('#bmWhole').hidden = zoom.k < 1.02; return; }
    if (dragEnd >= 0) { cur().ends[dragEnd] = spotAt(e).map((v) => Math.max(0, Math.min(1, v))); draw(); return; }
    if (stroke) { for (const q of (e.getCoalescedEvents ? e.getCoalescedEvents() : [e])) stroke.push(spotAt(q)); draw(); }
  });
  const up = (e) => {
    if (!touches.delete(e.pointerId)) return; const p = cur();
    if (pinch) { if (!touches.size) pinch = null; return; }
    if (dragEnd >= 0) { dragEnd = -1; if (p && p.ends.length === 2 && e.type === 'pointerup') { p.fit = null; fit([p], false); } return; }
    if (e.type !== 'pointerup') { stroke = null; draw(); return; }
    if (p && p.kind === 'part' && p.part && need(p)) { p.ends = [...(p.ends || []), spotAt(e)]; if (p.ends.length === 2) fit([p], false); else render(); return; }
    const pts = stroke; stroke = null; if (!pts || !p) return;
    const r = pic.getBoundingClientRect(), xs = pts.map((q) => q[0] * r.width * zoom.k), ys = pts.map((q) => q[1] * r.height * zoom.k);
    if (Math.max(...xs) - Math.min(...xs) < 14 && Math.max(...ys) - Math.min(...ys) < 14) { S.note = 'Draw a loop around the tattoo with your finger or the Pencil.'; render(); return; }
    lift(p, pts);
  };
  pic.addEventListener('pointerup', up); pic.addEventListener('pointercancel', up);
  pic.addEventListener('wheel', (e) => { if (!cur()) return; e.preventDefault(); const r = pic.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, k = Math.max(1, Math.min(8, zoom.k * Math.exp(-e.deltaY * 0.002))), ix = (x - zoom.x) / zoom.k, iy = (y - zoom.y) / zoom.k; zoom = { k, x: x - ix * k, y: y - iy * k }; holdIn(); $('#bmWhole').hidden = zoom.k < 1.02; draw(); }, { passive: false });
  $('#bmWhole').addEventListener('click', () => { zoom = { k: 1, x: 0, y: 0 }; $('#bmWhole').hidden = true; draw(); });

  // ---- the panel ----
  function bar() { $('#bmBar').hidden = !S || !S.busy; $('#bmBar i').style.width = Math.round((S ? S.progress : 0) * 100) + '%'; }
  function words() {
    const p = cur(), n = S.recs.length;
    if (S.reading) return S.reading;
    if (S.busy) return S.progress < 1 && S.progress > 0 ? 'Fitting the body to your photos...' : 'Working...';
    if (S.note) return S.note;
    if (!p) return '';
    if (p.kind === 'part') {
      if (!p.part) return p.canBody ? 'Which part is in this photo? If it shows your whole body, tap My body.' : 'Which part is in this photo?';
      const [a, b] = PARTS[p.part.limb].names; if (need(p)) return p.ends && p.ends.length ? `Now tap the ${b}.` : `Tap the ${a} in the photo.`;
    }
    if (p.problem) return p.problem;
    if (!p.fit) return 'This photo is not lined up yet.';
    if (S.last && S.last.rec && S.last.src.p === p) return S.last.joined ? `Joined onto ${S.last.rec.name}.` : `${S.last.rec.name} is on the body. Drag it there if it sits a little off, then circle the next one.`;
    if (p.kind === 'body' && p.fit.edge > 5) return 'The line does not follow you closely in this photo, so tattoos from it may land a little off. A plainer background helps. Circle a tattoo to put it on the body.';
    return n ? 'Circle another tattoo, or the same one in another photo to fill in the rest of it.' : 'Now circle a tattoo with your finger, a little outside its edge.';
  }
  function render() {
    if (!S) return; S.recs = S.all.filter(known); if (S.last && S.last.rec && !S.recs.includes(S.last.rec)) S.last = null;
    const p = cur(), any = S.photos.length > 0; $('#bodyMatch').classList.toggle('has', any); $('#bodyMatch').setAttribute('aria-busy', String(!!S.busy));
    $('#bmStart').hidden = any || !!S.reading; $('#bmWork').hidden = !any && !S.reading && !S.note; $('#bmWork').classList.toggle('none', !any); $('#bmClose').disabled = !!S.busy;
    const strip = $('#bmStrip'); strip.replaceChildren(...S.photos.map((q, i) => el('button', { class: 'bm-th', type: 'button', 'aria-pressed': String(i === S.at), 'aria-label': `Photo ${i + 1}${q.loops.length ? `, ${q.loops.length} circled` : ''}`, onclick: () => { if (S.busy) return; S.at = i; S.note = ''; S.last = null; zoom = { k: 1, x: 0, y: 0 }; $('#bmWhole').hidden = true; render(); } }, (() => { const im = el('img', { src: q.thumb, alt: '' }); if (q.mirror) im.style.transform = 'scaleX(-1)'; return im; })(), ...(q.kind === 'part' && !ready(q) ? [el('span', { class: 'bm-ask' }, '?')] : []))), el('button', { class: 'bm-th add', type: 'button', id: 'bmAgain', 'aria-label': 'Add photos', onclick: pick }, '+'));
    bar(); $('#bmText').textContent = words(); if (!p) return;
    const st = $('#bmStage'); st.style.aspectRatio = `${p.w} / ${p.h}`; st.style.setProperty('--ar', p.w / p.h);
    const press = (sel, key, v) => document.querySelectorAll(`${sel} [data-${key}]`).forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset[key] === v)); b.disabled = !!S.busy; });
    press('#bmTaken', 'm', p.mirror ? '1' : '0'); press('#bmKind', 'k', p.kind); $('#bmKind').hidden = !p.canBody;
    $('#bmPart').hidden = p.kind !== 'part'; $('#bmWork').classList.toggle('ask', p.kind === 'part' && !p.part); press('#bmFacing', 'f', p.part ? p.part.facing : ''); $('#bmFaces').hidden = !p.part; const dr = p.part || p.draft || {}; press('#bmSide', 's', dr.side || ''); press('#bmLimb', 'l', dr.limb || '');
    $('#bmEnds').hidden = !(p.kind === 'part' && p.ends && p.ends.length); $('#bmEnds').disabled = !!S.busy;
    const L = S.last && S.last.src.p === p ? S.last : null, j = $('#bmJoin'); j.hidden = !(L && L.rec && (L.joined || (L.other && S.recs.includes(L.other)))) || S.busy; if (!j.hidden) j.textContent = L.joined ? 'It is a different tattoo' : `It is part of ${L.other.name}`;
    const list = $('#bmList'); list.replaceChildren(...S.recs.map((r) => el('div', { class: 'bm-row' }, el('button', { class: 'btn', type: 'button', onclick: () => { const t = api.tattoo(r.id); if (t) api.show(t); } }, r.name), el('button', { class: 'btn', type: 'button', 'aria-label': `Remove ${r.name}`, onclick: () => { if (!S.busy) drop(r); } }, 'Remove')))); list.hidden = !S.recs.length;
    $('#bmShape').hidden = !S.photos.some((q) => q.kind === 'body' && q.canBody); press('#bmShape', 'b', S.use);
    $('#bmShapeText').hidden = $('#bmShape').hidden || !(S.covered || S.measured); $('#bmShapeText').textContent = S.measured && S.use === 'mine' ? 'You typed your measurements, so the body keeps them. A tape is closer than a photo.' : S.covered && S.use === 'photos' ? 'Your clothes hide your chest and waist, so I left those as they were. Fitted clothes or bare skin show your shape.' : '';
    $('#bmMore').hidden = !S.recs.length && !S.photos.some((q) => q.fit); $('#bmOnPhoto').hidden = !api.hasTattoos(); $('#bmFace').hidden = !S.photos.some((q) => q.kind === 'body' && q.lm2 && Math.abs(q.lm2[7].x - q.lm2[8].x) * q.w / Math.max(q.w, q.h) > 0.06);
    draw();
  }
  const pick = () => { if (S && S.busy) return; const f = $('#bodyPhotoFile'); f.value = ''; f.click(); };
  async function add(files) {
    const list = [...files].filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|heic|heif|webp)$/i.test(f.name || '')).slice(0, 12); if (!list.length) return;
    if (!S) open(); const s = S; if (s.busy) return; s.busy = true; s.progress = 0; s.note = ''; let why = '', got = 0, body = false; const fresh0 = s.photos.length;
    for (let i = 0; i < list.length; i++) {
      s.reading = list.length > 1 ? `Reading photo ${i + 1} of ${list.length}...` : 'Reading your photo...'; render();
      try { const p = await read(list[i]); if (S !== s) return; s.photos.push(p); got++; body ||= p.kind === 'body'; } catch (e) { if (S !== s) return; console.warn('photo read', e); why = plainWhy(e, 'That photo could not be read. Try another one.'); }
    }
    s.reading = ''; s.busy = false; if (got) { s.at = fresh0; } if (why) s.note = got ? `${got} of ${list.length} photos could be read. ${why}` : why; render();
    if (got) { const keep = s.note; await fit(body ? s.photos : s.photos.slice(fresh0), body && s.use === 'photos'); if (S === s && keep && !s.note) { s.note = keep; render(); } }
  }
  function open() {
    if (S) return; api.begin(); S = { photos: [], at: 0, recs: [], all: [], ids: new Set(), use: 'photos', run: 0, progress: 0, note: '', mine: api.shape(), measured: api.measured() }; if (S.measured) S.use = 'mine';
    zoom = { k: 1, x: 0, y: 0 }; api.panel(true); render();
  }
  function close(keep) {
    if (!S) return; const s = S; if (s.busy && keep) return; S = null; jobs++; if (worker) { worker.terminate(); worker = null; }
    const ids = s.ids; for (const p of s.photos) p.view = p.mask = p.seen = p.cloth = null; if (s.full) s.full.c.width = s.full.c.height = 0;
    $('#bmStrip').replaceChildren(); $('#bmList').replaceChildren(); pic.width = pic.height = 1; $('#bodyPhotoFile').value = ''; stroke = null; touches.clear(); pinch = null;
    api.panel(false); api.end(keep, ids, !!(keep && s.fromPhotos && s.use === 'photos')); releasePoseFinder(); releaseSkinFinder();
  }
  $('#bodyPhotoFile').addEventListener('change', (e) => { const f = e.target.files; if (f && f.length) add([...f]); });
  $('#bmPick').addEventListener('click', pick); $('#bmClose').addEventListener('click', () => close(true)); $('#bmCancel').addEventListener('click', () => close(false));
  $('#bmTaken').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'), p = cur(); if (!b || !p || S.busy || (b.dataset.m === '1') === p.mirror) return; if (p.loops.some((l) => S.recs.includes(l.src.rec))) { S.note = 'Remove the tattoos from this photo first, then change this.'; render(); return; } flipPhoto(p); S.note = ''; fit([p], false); });
  $('#bmKind').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'), p = cur(); if (!b || !p || S.busy || b.dataset.k === p.kind) return; p.kind = b.dataset.k; p.fit = null; p.view = null; S.note = ''; if (ready(p)) fit([p], false); else render(); });
  const part = (o) => { const p = cur(); if (!p || S.busy) return; const was = p.part || {}, n = { ...was, ...o }; if (n.side && n.limb) { n.facing ||= n.limb === 'thigh' || n.limb === 'shin' ? 'front' : 'outside'; } p.part = n.side && n.limb ? n : null; p.draft = n; if (o.limb && was.limb && o.limb !== was.limb) p.ends = null; S.note = ''; p.fit = null; p.view = null; if (ready(p)) fit([p], false); else render(); };
  const choose = (sel, key, name) => $(sel).addEventListener('click', (e) => { const b = e.target.closest(`[data-${key}]`), p = cur(); if (!b || !p) return; if (!p.part) p.part = p.draft || null; part({ [name]: b.dataset[key] }); render(); });
  choose('#bmSide', 's', 'side'); choose('#bmLimb', 'l', 'limb'); choose('#bmFacing', 'f', 'facing');
  $('#bmEnds').addEventListener('click', () => { const p = cur(); if (!p || S.busy) return; p.ends = null; p.fit = null; p.view = null; S.note = ''; render(); });
  $('#bmJoin').addEventListener('click', flipJoin);
  $('#bmShape').addEventListener('click', async (e) => { const b = e.target.closest('[data-b]'); if (!b || S.busy || b.dataset.b === S.use) return; S.use = b.dataset.b; S.note = ''; if (S.use === 'mine') { api.setShape(S.mine, S.recs.map((q) => q.f)); await fit(S.photos, false); } else if (S.fromPhotos) { api.setShape(S.fromPhotos, S.recs.map((q) => q.f)); await fit(S.photos, false); } else await fitAll(); });
  $('#bmOnPhoto').addEventListener('click', () => { if (!S || S.busy) return; const files = S.photos.map((p) => p.file); close(true); api.onPhotos(files); });
  $('#bmFace').addEventListener('click', () => { if (!S || S.busy) return; const p = [...S.photos].filter((q) => q.kind === 'body' && q.lm2).sort((a, b) => Math.abs(b.lm2[7].x - b.lm2[8].x) - Math.abs(a.lm2[7].x - a.lm2[8].x))[0]; if (p) api.face(p.file); });
  addEventListener('resize', () => { if (S) requestAnimationFrame(draw); });
  return { open, add, close, read, get isOpen() { return !!S; }, get hasWork() { return !!(S && (S.busy || S.photos.length)); }, sync: () => { if (S && !S.busy) render(); }, lift: (loop) => lift(cur(), loop),
    state: () => (S ? { open: true, busy: !!S.busy, at: S.at, use: S.use, covered: !!S.covered, note: S.note, text: $('#bmText').textContent, photos: S.photos.map((p) => ({ w: p.w, h: p.h, kind: p.kind, part: p.part, ends: p.ends, mirror: p.mirror, fitted: !!p.fit, edge: p.fit && p.fit.edge, problem: p.problem || null, loops: p.loops.length, fit: p.fit })), recs: S.recs.map((r) => ({ id: r.id, name: r.name, sources: r.sources.length })), last: S.last && { joined: S.last.joined, other: S.last.other && S.last.other.name } } : { open: false }) };
}
