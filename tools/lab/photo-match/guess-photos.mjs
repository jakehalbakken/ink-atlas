// Is a photo a whole person or a close-up of an arm or a leg? Takes many made-up photos of the 3D body
// (other shapes, poses, clothes, rooms, from far away to an arm only), reads each the way the app does and
// keeps what the finder said, beside the truth. first-guess.mjs scores ways of telling them apart.
// KINDS=arm,torso (default a mix) OUT=/tmp/guess N=20 SEED=1 node tools/shot.mjs /tmp/x.png tools/lab/photo-match/guess-photos.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRestRig, poseTransforms, POSE_BONES } from '../../../src/pose.js';
import { catalogRotations } from '../../../src/pose-catalog.js';
import { jointAt } from '../../../src/photo-solve.js';
const N = +(process.env.N || 20), OUT = process.env.OUT || '/tmp/guess'; let seed = +(process.env.SEED || 1);
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, R = (a, b) => a + (b - a) * rnd(), one = (L) => L[Math.floor(rnd() * L.length)];
const IX = Object.fromEntries(POSE_BONES.map((b, i) => [b.name, i])), D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], U = (a) => { const k = Math.hypot(...a); return a.map((x) => x / k); };
const qrot = (q, v) => { const u = q.slice(0, 3), c = X(u, v), d = X(u, c); return v.map((a, i) => a + 2 * (q[3] * c[i] + d[i])); };
const ARM = ['neutral', 'straightDown', 'straightPalms', 'relaxedSides', 'elbow', 'leftForward', 'leftBiceps', 'guard', 'raised', 'armsLifted', 'reachForward', 'overheadLeft'], WHOLE = [...ARM, 'twist', 'turnRight', 'rightElbow', 'rightBiceps', 'doubleBiceps', 'stride', 'openArms', 'raisedBoth'];
const AT = { forearm: ['lowerarm01.L', 'wrist.L'], upperarm: ['upperarm01.L', 'lowerarm01.L'], arm: ['upperarm01.L', 'wrist.L'], thigh: ['upperleg01.L', 'lowerleg01.L'], shin: ['lowerleg01.L', 'foot.L'], leg: ['upperleg01.L', 'foot.L'] };
export default async function (p) {
  mkdirSync(OUT, { recursive: true }); const W = 600, H = 800, wait = (ms) => new Promise((r) => setTimeout(r, ms)), I = (f, ...a) => p.evaluate(f, ...a);
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await p.setViewport({ width: W, height: H, deviceScaleFactor: 1 }); await wait(600);
  await p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important} #bmPic,#toArt,#onPhoto canvas{visibility:hidden!important}' });
  await I(() => { window.__ink.state().tattoos = []; window.__ink.commitTest(); for (const k of 'abc') document.documentElement.style.setProperty('--stage-' + k, '#00ff00'); });
  for (const v of ['light', 'dark']) { await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: v }]); await wait(200); } // the backdrop is painted again, green
  const rows = [], ART = (process.env.ART || '').split(',').filter(Boolean).map((f) => 'data:image/png;base64,' + readFileSync(f).toString('base64')); // ART=a.png,b.png: tattoos on the left arm, to see a figure in the ink read as a person
  for (let n = 0; n < N; n++) {
    const kind = one((process.env.KINDS || 'whole,whole,half,arm,arm,forearm,upperarm,thigh,shin,leg').split(',')), arm = ['arm', 'forearm', 'upperarm', 'hang'].includes(kind);
    const shape = { figure: one(['male', 'male', 'female', 'neutral']), muscle: R(0.3, 0.8), weight: R(0.3, 0.75), fit: {} }, pose = kind === 'hang' ? one(['straightDown', 'relaxedSides', 'neutral', 'straightPalms']) : arm ? one(ARM) : ['whole', 'half', 'torso'].includes(kind) ? one(WHOLE) : one(['neutral', 'stride', 'kneeLeft', 'relaxedSides', 'seated']);
    const wear = { top: arm ? one(['none', 'none', 'tank', 'tee']) : one(['none', 'tank', 'tee', 'long']), bottom: ['thigh', 'shin', 'leg'].includes(kind) ? one(['swim', 'shorts']) : one(['swim', 'shorts', 'pants']) };
    const rig = createRestRig(shape), T = poseTransforms(rig, pose === 'neutral' ? {} : catalogRotations(pose, rig)), at = (j) => { const t = T[IX[j]], q = qrot(t.q, jointAt(rig, j)); return q.map((x, i) => x + t.t[i]); };
    const J = { sL: at('upperarm01.L'), sR: at('upperarm01.R'), hL: at('upperleg01.L'), hR: at('upperleg01.R') }, view = { phi: 1.5 + R(-0.25, 0.25), roll: R(-0.12, 0.12) }; let t, r;
    if (kind === 'whole') { t = [0, R(0.75, 0.95), 0]; r = R(3.6, 5); view.theta = one([0, Math.PI, 1.2, -1.2, 0.6]) + R(-0.4, 0.4); }
    else if (kind === 'half') { t = [R(-0.05, 0.05), R(1.05, 1.3), 0]; r = R(1.7, 2.8); view.theta = one([0, Math.PI, 0.7, -0.7]) + R(-0.4, 0.4); }
    else if (kind === 'torso') { t = [R(-0.06, 0.06), R(1.02, 1.16), 0]; r = R(1.15, 1.6); view.theta = one([0, Math.PI]) + R(-0.6, 0.6); } // chest to hips, no head in it
    else if (kind === 'hang') { const b = at('lowerarm01.L'); t = [b[0] + R(-0.08, 0.04), b[1] + R(-0.12, 0.08), b[2]]; r = R(0.75, 1.2); view.theta = R(0.2, 1.4); } // the arm down, a slice of the chest and hip beside it
    else { const [a, b] = AT[kind].map(at), k = R(0.3, 0.7), len = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); t = a.map((x, i) => x + (b[i] - x) * k); r = Math.max(0.42, len * R(1.7, 3.1)); view.theta = arm ? R(-0.6, 2.4) : R(-0.9, 2.2); }
    // green behind the body, cut out below and laid on a made-up room
    await I(async (S, w, P, v, t, r, light) => { const K = window.__ink; K.setShape(S); K.setClothes(w); K.setPose(P); K.setLight && K.setLight(light); Object.assign(K.goal, v, { tx: t[0], ty: t[1], tz: t[2], r }); Object.assign(K.cur, K.goal); K.redraw(); }, shape, wear, pose, view, t, r, one(['studio', 'daylight', 'warm']));
    if (ART.length) { const spots = [['upperarm01.L', 'lowerarm01.L', 0.6], ['lowerarm01.L', 'wrist.L', 0.45]].map(([a, b, k]) => { const A = jointAt(rig, a), B = jointAt(rig, b); return A.map((x, i) => x + (B[i] - x) * k); }), th = view.theta + R(-0.3, 0.3);
      await I(async (art, spots, th, w) => { const K = window.__ink; K.state().tattoos = []; K.setPose('neutral'); const d = [Math.sin(th), 0, Math.cos(th)]; for (let i = 0; i < 2; i++) { const h = K.surfaceAt(spots[i].map((x, k) => x + d[k]), d.map((x) => -x)); if (h) { const t = await K.addArt(art[i % art.length], 'T' + i, { pos: h.pos, normal: h.normal, width: w, rot: i ? 0.45 : 0.3 }); t.opacity = 1; } } K.commitTest(); K.select && K.select(null); }, ART.slice().sort(() => rnd() - 0.5), spots, th, R(0.06, 0.09)); await I((P) => window.__ink.setPose(P), pose); }
    await p.waitForFunction(() => window.__ink.settled() && window.__ink.pose().settled, { timeout: 15000 }); await I(() => window.__ink.redraw()); await wait(250);
    const file = `${OUT}/${process.env.SEED || 1}-${String(n).padStart(3, '0')}-${kind}`, shot = await p.screenshot({ encoding: 'base64' });
    const cam = await I(() => { const s = window.__ink.self(); return { c: s.cam, l: s.look, fov: s.fov, roll: window.__ink.cur.roll }; });
    const f = U(cam.l); let rt = U(X(f, [0, 1, 0])), up = X(rt, f); const c0 = Math.cos(cam.roll || 0), s0 = Math.sin(cam.roll || 0), F = H / 2 / Math.tan(cam.fov * Math.PI / 360);
    const pr = (w) => { const q = w.map((x, i) => x - cam.c[i]), z = D(q, f); return z > 0.02 ? [0.5 + F * D(q, rt) / z / W, 0.5 - F * D(q, up) / z / H] : null; };
    const got = await I(async (b64, room) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const w = img.width, h = img.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
      const col = (q) => `hsl(${q[0]} ${q[1]}% ${q[2]}%)`; g.filter = 'blur(6px)'; g.fillStyle = col(room.wall); g.fillRect(-20, -20, w + 40, h + 40); g.fillStyle = col(room.floor); g.fillRect(-20, h * room.line, w + 40, h); for (const b of room.bits) { g.fillStyle = col(b.c); g.fillRect(b.x * w, b.y * h, b.w * w, b.h * h); } g.filter = 'none';
      const bg = g.getImageData(0, 0, w, h), t = document.createElement('canvas'); t.width = w; t.height = h; const u = t.getContext('2d', { willReadFrequently: true }); u.drawImage(img, 0, 0); const px = u.getImageData(0, 0, w, h), o = px.data; let on = 0;
      for (let i = 0; i < o.length; i += 4) { const gr = o[i + 1] - Math.max(o[i], o[i + 2]), a = 1 - Math.min(1, Math.max(0, (gr - 14) / 70)); if (a > 0.5) on++; const nn = (Math.random() - 0.5) * 12; for (let k = 0; k < 3; k++) { let v = o[i + k]; if (k === 1 && gr > 0) v = Math.max(o[i], o[i + 2]); o[i + k] = v * a + bg.data[i + k] * (1 - a) + nn; } o[i + 3] = 255; }
      u.putImageData(px, 0, 0); const blob = (cv) => new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.88)), one = async (cv, name) => { const q = await window.__ink.photoMe.read(new File([await blob(cv)], name, { type: 'image/jpeg' }), true).catch((e) => ({ err: String(e) })); return q; };
      const variant = (draw) => { const v = document.createElement('canvas'); v.width = w; v.height = h; const x = v.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); draw(x); return v; }, lm = (q) => q && q.lm2 && q.lm2.map((m) => [m.x, m.y, m.z, m.visibility].map((x) => Math.round(x * 1e4) / 1e4));
      const a = await one(t, 'a.jpg'), b = await one(variant((x) => { x.translate(w, 0); x.scale(-1, 1); x.drawImage(t, 0, 0); }), 'b.jpg'), d = await one(variant((x) => x.drawImage(t, w * 0.15, h * 0.15, w * 0.7, h * 0.7)), 'c.jpg');
      const grid = (v) => { if (!v) return null; const s = 40, m = []; for (let y = 0; y < Math.round(s * h / w); y++) for (let x = 0; x < s; x++) m.push(v[Math.min(a.h - 1, Math.floor((y + 0.5) * a.w / s)) * a.w + Math.floor((x + 0.5) * a.w / s)] > 0.5 ? 1 : 0); return m.join(''); };
      return { url: t.toDataURL('image/jpeg', 0.85), on: on / (w * h), kind: a.kind, err: a.err, lm: lm(a), lmW: a.lmW && a.lmW.map((m) => [m.x, m.y, m.z, m.visibility]), flip: lm(b), small: lm(d), mask: grid(a.mask), seen: grid(a.seen), face: grid(a.face) };
    }, shot, { wall: [R(0, 360), R(0, 25), R(25, 90)], floor: [R(0, 360), R(0, 35), R(15, 60)], line: R(0.55, 1.2), bits: Array.from({ length: Math.floor(R(0, 7)) }, () => ({ c: [R(0, 360), R(0, 60), R(10, 95)], x: R(-0.1, 1), y: R(-0.1, 1), w: R(0.05, 0.5), h: R(0.05, 0.6) })) });
    writeFileSync(file + '.jpg', Buffer.from(got.url.split(',')[1], 'base64')); delete got.url;
    rows.push({ file, want: kind, pose, wear, roll: cam.roll, truth: Object.fromEntries(Object.entries(J).map(([k, v]) => [k, pr(v)])), ...got }); if (n % 10 === 9) console.log(n + 1);
  }
  writeFileSync(`${OUT}/seed-${process.env.SEED || 1}.json`, JSON.stringify(rows));
}
