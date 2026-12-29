// The body and the camera behind photos of a real person (Match photos of me, rebuilt 2026-12-29;
// Jake: "right now the match photos is very terrible. It doesn't really work.").
//
// One body shape is shared by every photo, and each photo has its own pose and its own camera. They
// are found together from the joints MediaPipe sees and, much more, from the whole outline of the
// person: the 3D body is drawn from the camera found so far, every point on its outline looks for the
// photo's outline straight out from it, and the pose, the camera and then the sliders move to close the
// gap. So photos from any angle count, arms at the sides are part of the outline instead of spoiling
// it, and how near the camera stood is part of the answer.
//
// A photo of only an arm or a leg has no joints to read: the person says which part it is and taps
// its two ends, and the same outline fit does the rest. How far the limb is turned about its own line
// can't be read from an outline, so that starts from the side given and is put right by a drag.
//
// Pure maths: no DOM, no three.js, so it runs in a worker (photo-solve-worker.js) and in Node.
import { INDEX, COUNTS } from './mesh.js';
import { POSE_BONES, createRestRig, skinPose, poseTransforms, vertexBones, boneWeightSum, axisAngle } from './pose.js';
import { fitPhoto, qmul, qrot, qinv, focalPixels } from './photo-pose.js';

// how much an edge made by clothing counts when the body is inside it
const CLOTH_PULL = 0.12;
const NT = INDEX.length / 3, BODY = COUNTS.body;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const IX = Object.fromEntries(POSE_BONES.map((b, i) => [b.name, i]));
export const jointAt = (rig, name, end = 'head') => { const k = POSE_BONES[IX[name]][end] * 3; return [rig.joints[k], rig.joints[k + 1], rig.joints[k + 2]]; };

// ---- the camera: { eye, R: [right, up, back], f (pixels), w, h } ----
export function cameraFromFit(c, w, h) {
  const [x, y, z, s] = c.quaternion;
  return { eye: c.position, f: c.f, w, h, R: [[1 - 2 * (y * y + z * z), 2 * (x * y + s * z), 2 * (x * z - s * y)], [2 * (x * y - s * z), 1 - 2 * (x * x + z * z), 2 * (y * z + s * x)], [2 * (x * z + s * y), 2 * (y * z - s * x), 1 - 2 * (x * x + y * y)]] };
}
// a body point in the picture: [x, y, distance in front of the camera]
export function project(cam, p) { const d = sub(p, cam.eye), z = -dot(cam.R[2], d); return [cam.w / 2 + cam.f * dot(cam.R[0], d) / z, cam.h / 2 - cam.f * dot(cam.R[1], d) / z, z]; }
// the same camera for the same photo at another size
export const scaleCamera = (cam, w, h) => ({ ...cam, f: cam.f * w / cam.w, w, h });

// Which body triangle each pixel of a camera's picture shows, with where in it (barycentric) and how far.
export function drawIds(P, cam, into = null, show = null) {
  const { w, h, f, R, eye } = cam, n = P.length / 3, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const dx = P[i * 3] - eye[0], dy = P[i * 3 + 1] - eye[1], dz = P[i * 3 + 2] - eye[2], z = -(R[2][0] * dx + R[2][1] * dy + R[2][2] * dz);
    Z[i] = z; X[i] = w / 2 + f * (R[0][0] * dx + R[0][1] * dy + R[0][2] * dz) / z; Y[i] = h / 2 - f * (R[1][0] * dx + R[1][1] * dy + R[1][2] * dz) / z;
  }
  const N = w * h, out = into && into.id.length === N ? into : { id: new Int32Array(N), b1: new Float32Array(N), b2: new Float32Array(N), z: new Float32Array(N), w, h };
  const { id, b1, b2, z: zb } = out; id.fill(-1); zb.fill(Infinity);
  for (let t = 0; t < NT; t++) {
    const a = INDEX[t * 3], b = INDEX[t * 3 + 1], c = INDEX[t * 3 + 2]; if (show && !(show[a] > 0.4)) continue; if (Z[a] < 0.05 || Z[b] < 0.05 || Z[c] < 0.05) continue;
    const A = (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]); if (A >= 0) continue; // facing away (the picture is y down)
    const x0 = Math.max(0, Math.ceil(Math.min(X[a], X[b], X[c]))), x1 = Math.min(w - 1, Math.floor(Math.max(X[a], X[b], X[c]))), y0 = Math.max(0, Math.ceil(Math.min(Y[a], Y[b], Y[c]))), y1 = Math.min(h - 1, Math.floor(Math.max(Y[a], Y[b], Y[c])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const u = ((X[c] - X[b]) * (y - Y[b]) - (x - X[b]) * (Y[c] - Y[b])) / A, v = ((X[a] - X[c]) * (y - Y[c]) - (x - X[c]) * (Y[a] - Y[c])) / A, q = 1 - u - v;
      if (u < -1e-4 || v < -1e-4 || q < -1e-4) continue;
      const z = 1 / (u / Z[a] + v / Z[b] + q / Z[c]), i = y * w + x; if (z >= zb[i]) continue;
      zb[i] = z; id[i] = t; b1[i] = v / Z[b] * z; b2[i] = q / Z[c] * z;
    }
  }
  return out;
}

// ---- small dense solver ----
function solve(A, b) {
  const n = b.length, M = A.map((r, i) => { const o = new Float64Array(n + 1); o.set(r); o[n] = b[i]; return o; });
  for (let i = 0; i < n; i++) {
    let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
    [M[i], M[p]] = [M[p], M[i]]; if (Math.abs(M[i][i]) < 1e-14) continue;
    for (let k = 0; k < n; k++) { if (k === i) continue; const f = M[k][i] / M[i][i]; if (f) for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
  }
  return M.map((r, i) => (Math.abs(r[i]) < 1e-14 ? 0 : r[n] / r[i]));
}
const normalEquations = (J, res, w) => ({
  A: J.map((a, i) => { const r = new Float64Array(J.length); for (let j = 0; j < J.length; j++) { const b = J[j]; let s = 0; for (let q = 0; q < a.length; q++) s += a[q] * b[q] * w[q]; r[j] = s; } return r; }),
  g: J.map((a) => { let s = 0; for (let q = 0; q < a.length; q++) s -= a[q] * res[q] * w[q]; return s; }),
});
const huber = (r, k) => { const a = Math.abs(r); return a <= k ? 1 : k / a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- the outline ----
// Points on the drawn body's outline, each with how far the photo's outline is straight out from it
// (d, pixels, negative inside). reach: how far to look. only: a per-vertex weight, to use one limb.
export function outlinePoints(ids, photo, reach, step = 5, only = null) {
  const { w, h, id } = ids, { mask, cloth } = photo, out = [], fg = (i) => id[i] >= 0; let tried = 0;
  for (let y = 6; y < h - 6; y++) for (let x = 6; x < w - 6; x++) {
    const i = y * w + x; if ((x + y * 3) % step || !fg(i)) continue;
    if (fg(i - 1) && fg(i + 1) && fg(i - w) && fg(i + w)) continue;
    const t = id[i], v0 = INDEX[t * 3]; if (v0 >= BODY || (only && only[v0] < 0.6)) continue;
    tried++;
    let nx = 0, ny = 0; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (!fg(i + a * w + b)) { nx += b; ny += a; }
    const l = Math.hypot(nx, ny); if (l < 1) continue; nx /= l; ny /= l;
    const m = (s) => { const X = x + nx * s, Y = y + ny * s, x0 = Math.floor(X), y0 = Math.floor(Y); if (x0 < 1 || y0 < 1 || x0 >= w - 2 || y0 >= h - 2) return -1; const u = X - x0, v = Y - y0, j = y0 * w + x0; return (mask[j] * (1 - u) + mask[j + 1] * u) * (1 - v) + (mask[j + w] * (1 - u) + mask[j + w + 1] * u) * v; };
    const m0 = m(0); if (m0 < 0) continue;
    const dir = m0 > 0.5 ? 1 : -1; let hit = null;
    for (let s = 1; s <= reach; s++) { const a = m(dir * (s - 1)), b = m(dir * s); if (b < 0) break; if ((a > 0.5) !== (b > 0.5)) { hit = dir * (s - 1 + (a - 0.5) / (a - b || 1)); break; } }
    if (hit == null) continue; // no edge near: a part out of the picture, or hidden
    // the photo's edge has to face the same way
    const X = Math.round(x + nx * hit), Y = Math.round(y + ny * hit); if (X < 5 || Y < 5 || X >= w - 5 || Y >= h - 5) continue;
    let gx = 0, gy = 0; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const k = 1 - mask[(Y + a) * w + X + b]; gx += b * k; gy += a * k; }
    if ((gx * nx + gy * ny) / (Math.hypot(gx, gy) || 1) < 0.7) continue;
    // clothes hang off the body, so an edge made by clothing only says the body is inside it
    let k = 1, worn = 0; if (cloth) { const cx = clamp(Math.round(X - nx * 6), 0, w - 1), cy = clamp(Math.round(Y - ny * 6), 0, h - 1); if (cloth[cy * w + cx] > 0.5) { worn = 1; if (hit > 0) k = CLOTH_PULL; } }
    out.push({ t, b1: ids.b1[i], b2: ids.b2[i], n: [nx, ny], d: hit - 0.5, k, worn });
  }
  out.tried = tried; return out;
}

// ---- one photo's pose and camera ----
const BONES = ['spine03', 'spine01', 'clavicle.L', 'clavicle.R', 'upperarm01.L', 'upperarm01.R', 'lowerarm01.L', 'lowerarm01.R', 'upperleg01.L', 'upperleg01.R', 'lowerleg01.L', 'lowerleg01.R'];
const POINTS = { 11: 'upperarm01.L', 12: 'upperarm01.R', 13: 'lowerarm01.L', 14: 'lowerarm01.R', 15: 'wrist.L', 16: 'wrist.R', 23: 'upperleg01.L', 24: 'upperleg01.R', 25: 'lowerleg01.L', 26: 'lowerleg01.R', 27: 'foot.L', 28: 'foot.R' };
let TOP = null; // each vertex's main bones
const tops = () => TOP || (TOP = Array.from({ length: BODY }, (_, v) => vertexBones(v).map(([n, w]) => [IX[n], w]).sort((a, b) => b[1] - a[1]).slice(0, 4)));
function carried(T, v, P) {
  const p = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], o = [0, 0, 0]; let s = 0;
  for (const [b, w] of tops()[v]) { const t = T[b], r = qrot(t.q, p); o[0] += w * (r[0] + t.t[0]); o[1] += w * (r[1] + t.t[1]); o[2] += w * (r[2] + t.t[2]); s += w; }
  return mul(o, 1 / s);
}
const turnRows = (R, w) => { const a = len(w); if (a < 1e-12) return R; const q = axisAngle(mul(w, 1 / a), a); return R.map((r) => qrot(q, r)); };
const seen = (l) => l && (l.visibility ?? 1) >= 0.5 && l.x > 0 && l.x < 1 && l.y > 0 && l.y < 1;

export function refinePose(ph, rig, { rounds = 8, reach = null, muscle = 0.5 } = {}) {
  const { w, h } = ph, S = Math.max(w, h) / 1280, only = ph.only || null, limb = !!only;
  const far = (reach ?? (limb ? 35 : 30)) * S, sJ = (limb ? 12 : 14) * S, mid = ph.pivot || [0, 1.1, 0];
  const joints = Object.entries(POINTS).filter(([i]) => seen(ph.lm2[i])).map(([i, n]) => ({ n: IX[n], p: jointAt(rig, n), at: [ph.lm2[i].x * w, ph.lm2[i].y * h] }));
  const bones = limb ? ph.bones : BONES;
  for (let it = 0; it < rounds; it++) {
    const P = skinPose(rig, ph.rot, { muscle }).positions, C = outlinePoints(drawIds(P, ph.cam, ph.buf, ph.show), ph, Math.max(6, far * (1 - it / rounds) + 6 * S), S < 0.75 ? 3 : 5, only);
    const rows = (rot, cam) => {
      const T = poseTransforms(rig, rot), out = new Float64Array(C.length + joints.length * 2); let k = 0;
      for (const c of C) {
        const u = 1 - c.b1 - c.b2, a = carried(T, INDEX[c.t * 3], rig.positions), b = carried(T, INDEX[c.t * 3 + 1], rig.positions), d = carried(T, INDEX[c.t * 3 + 2], rig.positions);
        const q = project(cam, [a[0] * u + b[0] * c.b1 + d[0] * c.b2, a[1] * u + b[1] * c.b1 + d[1] * c.b2, a[2] * u + b[2] * c.b1 + d[2] * c.b2]); out[k++] = q[0] * c.n[0] + q[1] * c.n[1];
      }
      for (const j of joints) { const q = project(cam, add(qrot(T[j.n].q, j.p), T[j.n].t)); out[k++] = q[0]; out[k++] = q[1]; }
      return out;
    };
    const base = rows(ph.rot, ph.cam), res = [], wt = [], sO = 2.5 * S, share = Math.min(1, 350 / Math.max(1, C.length)) / (sO * sO); let k = C.length;
    for (const c of C) { res.push(-c.d); wt.push(share * c.k * huber(c.d, 8 * S)); }
    for (const j of joints) for (const at of j.at) { const e = base[k++] - at; res.push(e); wt.push(huber(e, sJ) / (sJ * sJ)); }
    const np = 6 + bones.length * 3, e = 1e-3, dist = len(sub(ph.cam.eye, mid)), J = [];
    const turned = (cam, d) => { const a = len(d); if (a < 1e-12) return cam; const q = axisAngle(mul(d, 1 / a), a); return { ...cam, R: cam.R.map((r) => qrot(q, r)), eye: add(mid, qrot(q, sub(cam.eye, mid))) }; };
    for (let j = 0; j < np; j++) {
      let rot = ph.rot, cam = ph.cam;
      if (j < 3) { const d = [0, 0, 0]; d[j] = e; cam = turned(cam, d); }
      else if (j < 6) cam = { ...cam, eye: add(cam.eye, mul(cam.R[j - 3], e)) };
      else { const b = bones[(j - 6) / 3 | 0], a = [0, 0, 0]; a[(j - 6) % 3] = 1; rot = { ...rot, [b]: qmul(rot[b] || [0, 0, 0, 1], axisAngle(a, e)) }; }
      const r = rows(rot, cam); for (let i = 0; i < r.length; i++) r[i] = (r[i] - base[i]) / e; J.push(r);
    }
    const { A, g } = normalEquations(J, res, wt);
    for (let j = 0; j < np; j++) A[j][j] += j < 3 ? 20 : j < 6 ? 20 / (dist * dist) : 160; // a small step from where it stands
    const x = solve(A, g).map((v) => clamp(v, -0.12, 0.12));
    let cam = turned(ph.cam, x.slice(0, 3)); for (let j = 3; j < 6; j++) cam = { ...cam, eye: add(cam.eye, mul(cam.R[j - 3], x[j])) };
    const rot = { ...ph.rot };
    bones.forEach((b, i) => { const d = x.slice(6 + i * 3, 9 + i * 3), a = len(d); if (a > 1e-9) rot[b] = qmul(rot[b] || [0, 0, 0, 1], axisAngle(mul(d, 1 / a), a)); });
    ph.cam = cam; ph.rot = rot;
    const firm = C.filter((c) => c.k === 1); ph.edge = firm.length > 20 ? Math.sqrt(firm.reduce((s, c) => s + Math.min(64 * S * S, c.d * c.d), 0) / firm.length) / S : NaN; ph.met = C.tried ? C.length / C.tried : 0;
  }
  return ph;
}

// ---- starting points ----
// A photo with a person in it: from the joints alone (photo-pose.js).
export function startWhole(ph, rig, head) {
  const f = fitPhoto({ lm2: ph.lm2, lmW: ph.lmW, w: ph.w, h: ph.h, rest: rig, head, focal35: ph.focal35 });
  ph.rot = { ...f.rotations }; ph.cam = cameraFromFit(f.camera, ph.w, ph.h); ph.view = f.view;
  return ph;
}
// A photo of one part of an arm or a leg. part: { limb: 'forearm' | 'upperarm' | 'thigh' | 'shin', side: 'L' | 'R', facing }
// and its two ends in the picture (0..1), the end nearer the body first.
export const PARTS = {
  forearm: { bone: 'lowerarm01', ends: ['lowerarm01', 'wrist'], use: 'lowerarm', points: { L: [13, 15], R: [14, 16] }, names: ['elbow', 'wrist'], move: ['lowerarm01'] },
  upperarm: { bone: 'upperarm01', ends: ['upperarm01', 'lowerarm01'], use: 'upperarm', points: { L: [11, 13], R: [12, 14] }, names: ['shoulder', 'elbow'], move: ['lowerarm01'] },
  thigh: { bone: 'upperleg01', ends: ['upperleg01', 'lowerleg01'], use: 'upperleg', points: { L: [23, 25], R: [24, 26] }, names: ['hip', 'knee'], move: ['lowerleg01'] },
  shin: { bone: 'lowerleg01', ends: ['lowerleg01', 'foot'], use: 'lowerleg', points: { L: [25, 27], R: [26, 28] }, names: ['knee', 'ankle'], move: ['lowerleg01'] },
};
// the way each side of a limb looks, on the standing body: out to the side, in to the middle, forwards, back
export const FACING = { outside: (s) => [s === 'L' ? 1 : -1, 0, 0.0001], inside: (s) => [s === 'L' ? -1 : 1, 0, 0.0001], front: () => [0, 0, 1], back: () => [0, 0, -1] };
// The whole arm or leg a part belongs to (a weight per body vertex): the only thing drawn for a photo of a
// part, since where the rest of you is, nobody has said.
export function wholeLimb({ limb, side }) { const x = limb === 'forearm' || limb === 'upperarm' ? '(upperarm|lowerarm|wrist|metacarpal|finger|thumb)' : '(upperleg|lowerleg|foot|toe)'; return boneWeightSum(POSE_BONES.map((b) => b.name).filter((n) => new RegExp(`^${x}.*\\.${side}$`).test(n))); }
export function startPart(ph, rig, tilt = 0, roll = 0) {
  const { limb, side, facing = 'outside' } = ph.part, L = PARTS[limb], n = (x) => `${x}.${side}`;
  const A = jointAt(rig, n(L.ends[0])), B = jointAt(rig, n(L.ends[1])), a = unit(sub(B, A)), [p, q] = ph.ends.map(([x, y]) => [x * ph.w, y * ph.h]);
  let v = FACING[facing](side); v = unit(sub(v, mul(a, dot(v, a)))); ph.side0 = v; if (roll) v = qrot(axisAngle(a, roll), v); // the camera looks at that side, square to the limb
  const v0 = v, a0 = a, lean = Math.cos(tilt); v = add(mul(v0, lean), mul(a0, Math.sin(tilt))); // or leaning towards one end
  const f = focalPixels(ph.w, ph.h, ph.focal35), run = [q[0] - p[0], p[1] - q[1]], ang = Math.atan2(run[1], run[0]), dist = f * len(sub(B, A)) * lean / Math.max(8, Math.hypot(...run)), a2 = unit(sub(a0, mul(v, dot(a0, v))));
  const s = cross(v, a2), right = add(mul(a2, Math.cos(ang)), mul(s, -Math.sin(ang))), up = cross(v, right), mid = mul(add(A, B), 0.5), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const eye = sub(add(mid, mul(v, dist)), add(mul(right, (c[0] - ph.w / 2) / f * dist), mul(up, -(c[1] - ph.h / 2) / f * dist)));
  ph.rot = {}; ph.cam = { eye, R: [right, up, v], f, w: ph.w, h: ph.h }; ph.pivot = mid; ph.bones = L.move.map(n);
  ph.lm2 = []; L.points[side].forEach((i, k) => { ph.lm2[i] = { x: ph.ends[k][0], y: ph.ends[k][1], visibility: 1 }; });
  ph.show = wholeLimb(ph.part); ph.only = boneWeightSum(POSE_BONES.map((b) => b.name).filter((x) => new RegExp(`^${L.use}.*\\.${side}$`).test(x)));
  return ph;
}

// A part seen at a slant looks shorter, and the two ends alone can't say so: the fit is tried square on and
// leaning each way, and the one whose outline agrees best is kept, near the side the person picked.
export function fitPart(ph, rig, muscle) {
  let best = null; const own = ph.focal35 ?? null, L = PARTS[ph.part.limb], n = (x) => `${x}.${ph.part.side}`;
  const tryOne = (lens, tilt, roll, rounds = 10) => {
    ph.focal35 = lens; startPart(ph, rig, tilt, roll); const side0 = ph.side0; refinePose(ph, rig, { rounds, muscle });
    // how far round from the side the person picked it has gone
    const T = poseTransforms(rig, ph.rot), at = (j) => add(qrot(T[IX[j]].q, jointAt(rig, j)), T[IX[j]].t), A = at(n(L.ends[0])), B = at(n(L.ends[1])), a = unit(sub(B, A)), v = unit(sub(ph.cam.eye, mul(add(A, B), 0.5))), sq = unit(sub(v, mul(a, dot(v, a)))), turn = Math.acos(clamp(dot(sq, qrot(T[IX[n(L.bone)]].q, side0)), -1, 1));
    const score = (Number.isFinite(ph.edge) ? ph.edge : 9) + 5 * (1 - ph.met) + 6 * Math.max(0, turn - 0.5) ** 2;
    if (!best || score < best.score) best = { score, lens, tilt, rot: ph.rot, cam: ph.cam, edge: ph.edge, met: ph.met, turn };
  };
  // a photo that does not say which lens took it is tried as a phone's usual one and as zoomed in
  for (const lens of own ? [own] : [26, 52]) for (const tilt of [0, -0.7, 0.7]) tryOne(lens, tilt, 0);
  const { lens, tilt } = best; for (const roll of [-0.6, 0.6]) tryOne(lens, tilt, roll);
  ph.focal35 = own; Object.assign(ph, { rot: best.rot, cam: best.cam, edge: best.edge, met: best.met }); return best;
}

// ---- the shape ----
export const SHAPE_KEYS = ['weight', 'muscle', 'fit.shoulders', 'fit.chest', 'fit.waist', 'fit.hips', 'fit.depth', 'fit.belly', 'fit.butt', 'fit.torsoLen', 'fit.thighLen', 'fit.shinLen', 'fit.upperArmLen', 'fit.foreArmLen', 'fit.upperArmSize', 'fit.foreArmSize', 'fit.thighSize', 'fit.calfSize'];
export const getShape = (s, k) => (k.startsWith('fit.') ? (s.fit && s.fit[k.slice(4)]) || 0 : ((s[k] ?? 0.5) - 0.5) * 2);
export const setShape = (s, k, v) => { v = clamp(v, -1, 1); return k.startsWith('fit.') ? { ...s, fit: { ...s.fit, [k.slice(4)]: v } } : { ...s, [k]: v / 2 + 0.5 }; };
// A top hides the shape under it and hangs away from it, so what it covers is left alone: the sliders of
// the trunk hold still when most of the trunk's outline, over all the photos, is clothing.
const TRUNK = new Set(['weight', 'muscle', 'fit.chest', 'fit.waist', 'fit.hips', 'fit.depth', 'fit.belly', 'fit.butt', 'fit.thighSize']);
let CORE = null;
function trunkCovered(photos, rig, muscle) {
  CORE ||= boneWeightSum(POSE_BONES.map((b) => b.name).filter((n) => /^(spine|breast)/.test(n)));
  const hip = jointAt(rig, 'upperleg01.L')[1], top = jointAt(rig, 'upperarm01.L')[1], lo = hip + (top - hip) * 0.3; let on = 0, all = 0;
  for (const ph of photos) for (const c of outlinePoints(drawIds(skinPose(rig, ph.rot, { muscle }).positions, ph.cam, ph.buf), ph, 24, 3)) {
    const v = INDEX[c.t * 3], y = rig.positions[v * 3 + 1]; if (CORE[v] < 0.5 || y < lo || y > top) continue; all++; on += c.worn;
  }
  return all > 12 && on / all > 0.3;
}
// One step of every slider at once, towards the outlines of all the photos. home: the shape pulled towards.
function shapeStep(photos, state, home, held = null, pull = 6) {
  const rig = createRestRig(state), muscle = state.muscle ?? 0.5;
  const Cs = photos.map((ph) => outlinePoints(drawIds(skinPose(rig, ph.rot, { muscle }).positions, ph.cam, ph.buf), ph, 24 * Math.max(ph.w, ph.h) / 1280, Math.max(ph.w, ph.h) < 900 ? 4 : 7, ph.only || null));
  const total = Cs.reduce((s, C) => s + C.length, 0), read = (st) => {
    const r = createRestRig(st), out = new Float64Array(total); let k = 0;
    photos.forEach((ph, i) => {
      const P = skinPose(r, ph.rot, { muscle: st.muscle ?? 0.5 }).positions;
      for (const c of Cs[i]) { const a = INDEX[c.t * 3] * 3, b = INDEX[c.t * 3 + 1] * 3, d = INDEX[c.t * 3 + 2] * 3, u = 1 - c.b1 - c.b2; const q = project(ph.cam, [0, 1, 2].map((j) => P[a + j] * u + P[b + j] * c.b1 + P[d + j] * c.b2)); out[k++] = q[0] * c.n[0] + q[1] * c.n[1]; }
    });
    return out;
  };
  const base = read(state), res = [], wt = [];
  Cs.forEach((C, i) => { const S = Math.max(photos[i].w, photos[i].h) / 1280, sO = 2.5 * S; for (const c of C) { res.push(-c.d); wt.push(c.k * huber(c.d, 8 * S) * Math.min(1, 250 / C.length) / (sO * sO)); } });
  const J = SHAPE_KEYS.map((k) => { const v = getShape(state, k), s = v + 0.15 > 1 ? -0.15 : 0.15, r = read(setShape(state, k, v + s)); for (let i = 0; i < r.length; i++) r[i] = (r[i] - base[i]) / s; return r; });
  const { A, g } = normalEquations(J, res, wt);
  SHAPE_KEYS.forEach((k, i) => { A[i][i] += pull + 6; g[i] -= pull * (getShape(state, k) - getShape(home, k)); });
  if (held) SHAPE_KEYS.forEach((k, i) => { if (held.has(k)) { A[i][i] += 1e6; g[i] = 1e6 * (getShape(home, k) - getShape(state, k)); } });
  const x = solve(A, g); let st = state; SHAPE_KEYS.forEach((k, i) => { st = setShape(st, k, getShape(state, k) + clamp(x[i], -0.35, 0.35)); });
  return st;
}

// The whole fit. photos: [{ w, h, mask (person 0..1, w x h), cloth?, focal35, lm2 and lmW, or part and ends }].
// state: the body on screen. shape: false leaves the sliders alone and fits only the poses.
// Returns { state, covered (a top hid the trunk, so its sliders were left alone), photos: [{ rot, cam, edge (how far the outlines are apart, in 1280ths of the photo), error? }] }.
export function fitPhotos({ photos, state, head = null, shape = true, progress = () => {} }) {
  let st = { ...state, fit: { ...(state.fit || {}) } }; let home = { figure: st.figure, muscle: 0.5, weight: 0.5, fit: {} };
  let rig = createRestRig(st); const errors = [], ready = [];
  photos.forEach((ph, i) => { try { ph.buf = null; if (!ph.part) startWhole(ph, rig, head); ready.push(ph); } catch (e) { errors[i] = String((e && e.message) || e); } });
  const whole = ready.filter((ph) => !ph.part), loops = shape && whole.length ? 4 : 0, steps = ready.length + loops * (whole.length + 1) + (loops ? ready.length : 0); let done = 0;
  const tick = () => progress(Math.min(1, ++done / Math.max(1, steps)));
  for (const ph of ready) { if (ph.part) { if (!loops) fitPart(ph, rig, st.muscle); } else refinePose(ph, rig, { rounds: 8, muscle: st.muscle }); tick(); }
  const covered = !!loops && trunkCovered(whole, rig, st.muscle); if (covered) home = { ...st, fit: { ...st.fit } };
  for (let r = 0; r < loops; r++) {
    st = shapeStep(whole, st, home, covered ? TRUNK : null); rig = createRestRig(st); tick();
    for (const ph of whole) { refinePose(ph, rig, { rounds: 3, reach: 14, muscle: st.muscle }); tick(); }
  }
  // the photos of one part again, on the body the others made
  if (loops) for (const ph of ready) { if (ph.part) fitPart(ph, rig, st.muscle); tick(); }
  for (const k of Object.keys(st.fit)) { st.fit[k] = Math.round(st.fit[k] * 1000) / 1000; if (!st.fit[k]) delete st.fit[k]; }
  return { state: st, covered, photos: photos.map((ph, i) => (errors[i] ? { error: errors[i] } : { rot: ph.rot, cam: ph.cam, edge: ph.edge })) };
}
