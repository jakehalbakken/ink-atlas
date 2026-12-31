// A person to photograph for the Match photos of me checks: the 3D body with another shape and two tattoos
// on it (on the front of the left forearm and on the chest), pictures of it from different sides, and what
// is true about them, then the plain body back. Used by t380 and t381.
import assert from 'node:assert/strict';
export const STD = { figure: 'male', muscle: 0.5, weight: 0.5, fit: {} };
export const TRUTH = { figure: 'male', muscle: 0.5, weight: 0.58, fit: { shoulders: 0.4, waist: 0.3, upperArmSize: 0.4, foreArmSize: 0.3, thighLen: 0.3 } };
export async function person(p, tag, shots, screen) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), I = (f, ...a) => p.evaluate(f, ...a), VW = 1000, VH = 1100;
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await p.setViewport({ width: VW, height: VH, deviceScaleFactor: 1 }); await wait(500);
  // the person: a tattoo on the front of the left forearm and one on the chest
  await I(async (s) => {
    const K = window.__ink; K.state().tattoos = []; K.setShape(s); K.setPose('neutral');
    const art = (draw) => { const c = document.createElement('canvas'); c.width = 300; c.height = 420; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#111'; g.lineWidth = 26; draw(g); return c.toDataURL(); };
    const F = art((g) => { g.fillRect(40, 20, 40, 380); g.fillRect(40, 20, 220, 44); g.fillRect(40, 180, 150, 40); g.beginPath(); g.arc(220, 330, 46, 0, 7); g.fill(); });
    const R = art((g) => { g.beginPath(); g.arc(150, 150, 110, 0, 7); g.stroke(); g.fillRect(137, 260, 26, 140); g.fillRect(163, 330, 90, 26); });
    const P = K.positions(), at = (x, y, z, d) => K.surfaceAt([x, y, z], d);
    let hand = [0, 9]; for (let v = 0; v < 13380; v++) if (P[v * 3] > 0.25 && P[v * 3 + 1] > 0.6 && P[v * 3 + 1] < hand[1]) hand = [P[v * 3], P[v * 3 + 1]];
    let sh = [0, 0]; for (let v = 0; v < 13380; v++) if (P[v * 3 + 1] > 1.36 && P[v * 3 + 1] < 1.44 && P[v * 3] > sh[0]) sh = [P[v * 3], P[v * 3 + 1]];
    const k = 0.48, a = at(sh[0] - 0.05 + (hand[0] - sh[0] + 0.05) * k, sh[1] + (hand[1] - sh[1]) * k, 2, [0, 0, -1]), b = at(0.09, 1.27, 2, [0, 0, -1]);
    await K.addArt(F, 'Arm', { pos: a.pos, normal: a.normal, width: 0.05, rot: 0.5 }); await K.addArt(R, 'Chest', { pos: b.pos, normal: b.normal, width: 0.07 });
    for (const t of K.state().tattoos) t.opacity = 1; K.commitTest(); 
  }, TRUTH);
  await wait(400);
  const hide = 'body *{visibility:hidden!important} canvas{visibility:visible!important} #bmPic,#toArt,#onPhoto canvas{visibility:hidden!important}', boxes = {}, joints = {};
  const arm = await I(() => window.__ink.state().tattoos[0].pos);
  const views = { front: { theta: 0, ty: 0.87, r: 4.4 }, side: { theta: 0.65, ty: 0.87, r: 4.4 }, arm: { theta: 0.35, tx: arm[0], ty: arm[1], tz: arm[2], r: 0.85 } };
  for (const name of shots) {
    await I((v) => { const K = window.__ink; Object.assign(K.goal, { phi: 1.5, roll: 0, tx: 0, tz: 0 }, v); Object.assign(K.cur, K.goal); K.redraw(); }, views[name]);
    const st = await p.addStyleTag({ content: hide }); await p.waitForFunction(() => window.__ink.settled() && window.__ink.pose().settled, { timeout: 10000 }); await I(() => window.__ink.redraw()); await wait(400);
    await p.screenshot({ path: `${tag}-${name}.png` }); await st.evaluate((s) => s.remove());
    boxes[name] = await I(() => window.__ink.state().tattoos.map((t) => window.__ink.inkBox(t.id)).map((b) => b && { x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1] }));
    // where the left elbow and wrist are in the picture, as shares of it
    joints[name] = await I((vw, vh) => { const K = window.__ink, s = K.self(), c = s.cam, l = s.look, n = (v) => { const k = Math.hypot(...v); return v.map((x) => x / k); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], f = n(l), r = n(X(f, [0, 1, 0])), u = X(r, f), D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], F = vh / 2 / Math.tan(s.fov * Math.PI / 360); const pr = (w) => { const q = w.map((x, i) => x - c[i]), z = D(q, f); return [0.5 + F * D(q, r) / z / vw, 0.5 - F * D(q, u) / z / vh]; }; return ['lowerarm01.L', 'wrist.L'].map((j) => { const q = K.restJoint(j).map((x, i) => x - c[i]), z = D(q, f); return [0.5 + F * D(q, r) / z / vw, 0.5 - F * D(q, u) / z / vh]; }); }, VW, VH);
  }
  // where each tattoo's ink is on the skin, as a triangle's place, to look up on any other shape
  const spots = await I(() => window.__ink.state().tattoos.map((t) => { const o = window.__ink.inkOnSkin(t.id), P = window.__ink.positions(), X = window.__ink.bodyIndex(); let best = 0, bd = 9; for (let i = 0; i < X.length; i += 3) { let d = 0; for (let k = 0; k < 3; k++) d += ((P[X[i] * 3 + k] + P[X[i + 1] * 3 + k] + P[X[i + 2] * 3 + k]) / 3 - o.c[k]) ** 2; if (d < bd) { bd = d; best = i; } } return { v: [X[best], X[best + 1], X[best + 2]], area: o.area }; }));
  await I((s) => { const K = window.__ink; K.state().tattoos = []; K.commitTest(); K.setShape(s); K.setPose('neutral'); }, STD);
  await p.setViewport({ width: screen[0], height: screen[1], deviceScaleFactor: 1 }); await wait(600);
  const M = () => I(() => window.__ink.bodyMatch()), idle = async () => { await p.waitForFunction(() => !window.__ink.bodyMatch().busy, { timeout: 170000, polling: 150 }); await wait(200); };
  const onPhoto = async () => { await p.$eval('#bmStage', (e) => e.scrollIntoView({ block: 'nearest' })); await wait(60); return p.$eval('#bmPic', (e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; }); };
  return {
    I, M, idle, wait, boxes, joints, spots,
    open: async () => { await p.click('#bodyBtn'); await wait(250); await p.$eval('#bodyPhotoBtn', (e) => e.click()); await wait(300); },
    add: async (...names) => { const t0 = Date.now(); await (await p.$('#bodyPhotoFile')).uploadFile(...names.map((n) => `${tag}-${n}.png`)); await wait(300); await idle(); return (Date.now() - t0) / 1000; },
    photo: async (i) => { await p.$$eval('#bmStrip .bm-th:not(.add)', (b, k) => b[k].click(), i); await wait(250); },
    // a finger drawn round a tattoo on the photo showing
    circle: async (box) => {
      const r = await onPhoto(), cx = (box.x + box.w / 2) / VW, cy = (box.y + box.h / 2) / VH, rx = Math.max(box.w / VW * 0.75, 9 / r[2]) + 0.006, ry = Math.max(box.h / VH * 0.75, 9 / r[3]) + 0.006, at = (a) => [r[0] + (cx + Math.cos(a) * rx) * r[2], r[1] + (cy + Math.sin(a) * ry) * r[3]];
      await p.mouse.move(...at(0)); await p.mouse.down(); for (let i = 1; i <= 24; i++) await p.mouse.move(...at(i / 24 * Math.PI * 2)); const t0 = Date.now(); await p.mouse.up(); await wait(80); await idle(); console.log('circle took', ((Date.now() - t0) / 1000).toFixed(1), 's');
    },
    tap: async ([x, y]) => { const r = await onPhoto(); await p.mouse.click(r[0] + x * r[2], r[1] + y * r[3]); await wait(120); await idle(); },
    // how far a tattoo's ink sits from where the person has it, and its size against theirs
    check: async (id, which, far) => {
      const s = spots[which], name = ['Arm', 'Chest'][which], o = await I((k, v) => { const K = window.__ink, P = K.positions(), c = [0, 1, 2].map((q) => (P[v[0] * 3 + q] + P[v[1] * 3 + q] + P[v[2] * 3 + q]) / 3), q = K.inkOnSkin(k); return { d: Math.hypot(c[0] - q.c[0], c[1] - q.c[1], c[2] - q.c[2]), area: q.area }; }, id, s.v), size = Math.sqrt(o.area / s.area);
      console.log(name, 'sits', (o.d * 100).toFixed(1), 'cm off, size', size.toFixed(2)); assert.ok(o.d < far, `${name} lands on its spot (${(o.d * 100).toFixed(1)} cm)`); assert.ok(size > 0.75 && size < 1.3, `${name} keeps its size (${size.toFixed(2)})`);
    },
    // nothing a finger needs is under 44 px, and nothing runs out of the panel
    targets: async (what) => { const bad = await p.$$eval('#bodyMatch button', (L) => { const box = document.querySelector('#bodyMatch').getBoundingClientRect(); return L.filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return [b.textContent.trim() || b.id || b.className, Math.round(r.width), Math.round(r.height), r.left < box.left - 1 || r.right > box.right + 1 || b.scrollWidth > b.clientWidth + 1]; }).filter((x) => x[1] < 44 || x[2] < 44 || (x[3] && !/tattoo/.test(x[0]))); }); assert.deepEqual(bad, [], `${what}: every button is 44 px and inside the panel`); },
  };
}
