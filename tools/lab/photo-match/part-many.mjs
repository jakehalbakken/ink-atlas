// Photos of only an arm or a leg, made up in numbers: a body of another shape in a random stance, the camera
// at a random side, tilt and distance, the two ends marked about 1 cm off and the side picked to the nearest
// of the four. How far from its true spot does the skin in the middle of the picture land?
// node part-many.mjs [cases a limb] [seed]
import { fitPhotos, drawIds, jointAt, project, PARTS, FACING, wholeLimb } from '../../../src/photo-solve.js';
import { createRestRig, skinPose, poseTransforms, axisAngle, POSE_BONES } from '../../../src/pose.js';
import { INDEX } from '../../../src/mesh.js';
const N = +(process.argv[2] || 12); let seed = +(process.argv[3] || 1); const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, R = (a, b) => a + (b - a) * rnd();
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map((x) => x * k), len = (a) => Math.hypot(...a), unit = (a) => mul(a, 1 / len(a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const qrot = (q, v) => { const [x, y, z, w] = q, u = [x, y, z], c = cross(u, v), d = cross(u, c); return v.map((a, i) => a + 2 * (w * c[i] + d[i])); }, qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const IX = Object.fromEntries(POSE_BONES.map((b, i) => [b.name, i])), std = { figure: 'male', muscle: 0.5, weight: 0.5, fit: {} };
const all = [];
for (const limb of process.env.LIMB ? [process.env.LIMB] : Object.keys(PARTS)) {
  const errs = [], turned = [];
  for (let n = 0; n < N; n++) {
    const side = rnd() < 0.5 ? 'L' : 'R', L = PARTS[limb], k = () => R(-0.5, 0.5), st = { figure: 'male', muscle: R(0.35, 0.75), weight: R(0.35, 0.7), fit: { upperArmSize: k(), foreArmSize: k(), foreArmLen: k(), upperArmLen: k(), thighSize: k(), calfSize: k(), thighLen: k(), shinLen: k() } };
    const rig = createRestRig(st), rot = {}, arm = limb === 'forearm' || limb === 'upperarm', bend = arm ? R(0, 1.3) : R(0, 0.9);
    rot[`${arm ? 'lowerarm01' : 'lowerleg01'}.${side}`] = arm ? axisAngle(unit([-1, side === 'L' ? -0.6 : 0.6, 0]), bend) : axisAngle([1, 0, 0], bend);
    rot[`${arm ? 'upperarm01' : 'upperleg01'}.${side}`] = axisAngle(unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), R(0, arm ? 0.6 : 0.25));
    const pose = skinPose(rig, rot, { muscle: st.muscle }).positions, T = poseTransforms(rig, rot), at = (j) => { const t = T[IX[j]]; return add(qrot(t.q, jointAt(rig, j)), t.t); }, A = at(`${L.ends[0]}.${side}`), B = at(`${L.ends[1]}.${side}`), a = unit(sub(B, A));
    // the view, chosen on the standing limb (which side it faces) and carried to the stance
    const Q = T[IX[`${L.bone}.${side}`]].q, a0 = unit(sub(jointAt(rig, `${L.ends[1]}.${side}`), jointAt(rig, `${L.ends[0]}.${side}`))), sq = (v) => unit(sub(v, mul(a0, dot(v, a0)))), v0 = qrot(axisAngle(a0, R(-Math.PI, Math.PI)), sq([0, 0, 1]));
    const facing = Object.keys(FACING).map((f) => [f, dot(sq(FACING[f](side)), v0)]).sort((x, y) => y[1] - x[1])[0][0], tilt = R(-0.75, 0.75), v1 = qrot(Q, v0), v = unit(add(mul(v1, Math.cos(tilt)), mul(a, Math.sin(tilt))));
    const w = 480, h = 640, zoomed = rnd() < 0.4 ? 2 : 1, dist = R(0.55, 1.4) * (arm ? 1 : 1.6) * zoomed, f = 640 * 26 * zoomed / 36 * R(0.98, 1.02), told = rnd() < 0.5 ? 26 * zoomed : null, roll = R(-Math.PI, Math.PI); let r = unit(cross(Math.abs(v[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1], v)); r = qrot(axisAngle(v, roll), r);
    const cam = { eye: add(mul(add(A, B), 0.5), mul(v, dist)), R: [r, cross(v, r), v], f, w, h }, ids = drawIds(pose, cam), mask = Float32Array.from(ids.id, (x) => (x >= 0 ? 1 : 0)); // rows of the camera: right, up, back towards it
    const mine = wholeLimb({ limb, side }), mid0 = project(cam, mul(add(A, B), 0.5)), t0 = ids.id[Math.round(mid0[1]) * w + Math.round(mid0[0])]; if (!(t0 >= 0) || mine[INDEX[t0 * 3]] < 0.5) { n--; continue; } // hidden behind the other leg or the body: nobody takes that photo
    const slip = () => mul(unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), 0.012), ends = [A, B].map((q) => { const s = project(cam, add(q, slip())); return [s[0] / w, s[1] / h]; });
    const q0 = fitPhotos({ photos: [{ w, h, mask, focal35: told, part: { limb, side, facing }, ends }], state: std, shape: false }).photos[0]; if (q0.error) { errs.push(1); continue; }
    const rig2 = createRestRig(std), P2 = rig2.positions, P1 = rig2.positions, pos2 = skinPose(rig2, q0.rot, { muscle: 0.5 }).positions, i2 = drawIds(pos2, q0.cam, null, wholeLimb({ limb, side })), e = [], c = project(cam, mul(add(A, B), 0.5)), wide = 0.03 * f / dist;
    const spot = (I, i, P) => { const t = I.id[i], g = [0, 1, 2].map((q) => { const o = INDEX[t * 3 + q] * 3; return [P[o], P[o + 1], P[o + 2]]; }); return add(add(mul(g[0], 1 - I.b1[i] - I.b2[i]), mul(g[1], I.b1[i])), mul(g[2], I.b2[i])); };
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const i = Math.round(c[1] + y / 4 * wide) * w + Math.round(c[0] + x / 4 * wide); if (!(ids.id[i] >= 0) || !(i2.id[i] >= 0)) continue; e.push(len(sub(spot(ids, i, P1), spot(i2, i, P2)))); }
    e.sort((x, y) => x - y); const m = e.length ? e[e.length >> 1] * 100 : 99; errs.push(m); if (process.env.EACH) console.log(limb, side, facing, 'tilt', (tilt * 57.3).toFixed(0), 'dist', dist.toFixed(2), 'edge', q0.edge.toFixed(2), 'err', m.toFixed(1));
  }
  errs.sort((x, y) => x - y); all.push(...errs); console.log(limb.padEnd(9), 'middle', errs[errs.length >> 1].toFixed(1), 'cm, 90% within', errs[Math.floor(errs.length * 0.9)].toFixed(1), 'worst', errs[errs.length - 1].toFixed(1));
}
