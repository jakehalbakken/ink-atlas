// Flexed arms and raised arms look like arms (2026-12-30, Jake on the story pictures: "the bicep looks
// fucked"). A bent elbow is smoothed round the joint, so the inside folds into fewer hard creases and
// crushed triangles and the point of the elbow is no single corner; an arm raised overhead or out to the
// side no longer swells into a ball at the shoulder; standing is untouched; left and right match.
import assert from 'node:assert/strict';
import { createRestRig, skinPose, poseTransforms, POSE_BONES, boneWeightSum } from '../../src/pose.js';
import { catalogRotations, catalogMotionRotations } from '../../src/pose-catalog.js';
import { INDEX, COUNTS } from '../../src/mesh.js';
const NB = COUNTS.body, idx = Object.fromEntries(POSE_BONES.map((b, i) => [b.name, i]));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((x) => x / l); };
const at = (P, v) => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]];
const rot = (q, p) => { const [x, y, z] = p, [a, b, c, w] = q, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); return [x + w * tx + b * tz - c * ty, y + w * ty + c * tx - a * tz, z + w * tz + a * ty - b * tx]; };
const rotsOf = (key, rest) => key.startsWith('m:') ? catalogMotionRotations(key.split(':')[1], +key.split(':')[2]) : catalogRotations(key, rest);
const OLD = { noMush: true, noShoulder: true }, report = [];
for (const shape of [{ figure: 'male', muscle: .5 }, { figure: 'male', muscle: .9 }, { figure: 'female', muscle: .5 }]) {
  const rest = createRestRig(shape), name = shape.figure + ' ' + shape.muscle;
  const still = skinPose(rest, {}, { muscle: shape.muscle }).positions; let d = 0; for (let i = 0; i < still.length; i++) d = Math.max(d, Math.abs(still[i] - rest.positions[i]));
  assert.ok(d < 1e-6, `${name}: standing leaves the body where it is (${d})`);
  const side = {};
  for (const s of ['L', 'R']) {
    // the elbow: triangles round the joint
    const wu = boneWeightSum(['upperarm01.' + s, 'upperarm02.' + s]), wl = boneWeightSum(['lowerarm01.' + s, 'lowerarm02.' + s, 'wrist.' + s]);
    const E = at(rest.joints, POSE_BONES[idx['lowerarm01.' + s]].head), tris = [];
    for (let t = 0; t < INDEX.length; t += 3) { const v = [INDEX[t], INDEX[t + 1], INDEX[t + 2]]; if (v.every((x) => x < NB && wu[x] + wl[x] > .6 && len(sub(at(rest.positions, x), E)) < .12)) tris.push(t); }
    const em = new Map(); for (const t of tris) for (let k = 0; k < 3; k++) { const a = INDEX[t + k], b = INDEX[t + (k + 1) % 3], key = a < b ? a + '_' + b : b + '_' + a; (em.get(key) || em.set(key, []).get(key)).push(t); }
    const fn = (P, t) => cr(sub(at(P, INDEX[t + 1]), at(P, INDEX[t])), sub(at(P, INDEX[t + 2]), at(P, INDEX[t])));
    const quality = (P, T) => {
      let fold = 0, sharp = 0;
      for (const t of tris) { const vs = [INDEX[t], INDEX[t + 1], INDEX[t + 2]], up = vs.reduce((a, v) => a + wu[v] - wl[v], 0) > 0, q = T[idx[up ? 'upperarm02.' + s : 'lowerarm01.' + s]].q; if (dot(rot(q, unit(fn(rest.positions, t))), unit(fn(P, t))) < 0) fold++; }
      for (const [, ts] of em) if (ts.length === 2 && dot(unit(fn(P, ts[0])), unit(fn(P, ts[1]))) < Math.cos(50 * Math.PI / 180)) sharp++;
      return { fold, sharp };
    };
    let now = { fold: 0, sharp: 0 }, was = { fold: 0, sharp: 0 };
    for (const key of ['guard', 'doubleBiceps', s === 'L' ? 'leftBiceps' : 'rightBiceps', s === 'L' ? 'elbow' : 'rightElbow', 'm:elbow:.5', 'm:warmup:.5']) {
      const R = rotsOf(key, rest), T = poseTransforms(rest, R), a = quality(skinPose(rest, R, { muscle: shape.muscle }).positions, T), b = quality(skinPose(rest, R, { muscle: shape.muscle, ...OLD }).positions, T);
      now.fold += a.fold; now.sharp += a.sharp; was.fold += b.fold; was.sharp += b.sharp;
    }
    assert.ok(now.fold < was.fold * .6, `${name} ${s}: fewer folded triangles inside the elbow (${now.fold} from ${was.fold})`);
    assert.ok(now.sharp < was.sharp * .75, `${name} ${s}: fewer hard creases round the elbow (${now.sharp} from ${was.sharp})`);
    // the shoulder: skin within 9 cm of the joint keeps about its volume with the arm up
    const S = at(rest.joints, POSE_BONES[idx['upperarm01.' + s]].head), near = [];
    for (let t = 0; t < INDEX.length; t += 3) { const v = [INDEX[t], INDEX[t + 1], INDEX[t + 2]]; if (v.every((x) => x < NB && len(sub(at(rest.positions, x), S)) < .09)) near.push(...v); }
    const vol = (P, T) => { const tq = T[idx['upperarm01.' + s]], C = rot(tq.q, S).map((x, i) => x + tq.t[i]); let V = 0; for (let k = 0; k < near.length; k += 3) { const a = sub(at(P, near[k]), C), b = sub(at(P, near[k + 1]), C), c = sub(at(P, near[k + 2]), C); V += dot(a, cr(b, c)) / 6; } return Math.abs(V); };
    const v0 = vol(rest.positions, poseTransforms(rest, {})), shoulder = [];
    for (const key of ['raisedBoth', 'm:jacks:.5', 'm:press:.5', 'doubleBiceps', 'm:lateral:.5']) {
      const R = rotsOf(key, rest), T = poseTransforms(rest, R), v = vol(skinPose(rest, R, { muscle: shape.muscle }).positions, T) / v0, o = vol(skinPose(rest, R, { muscle: shape.muscle, ...OLD }).positions, T) / v0;
      assert.ok(v > .85 && v < 1.2, `${name} ${s} ${key}: the shoulder keeps about its volume (${(v * 100).toFixed(0)}%, was ${(o * 100).toFixed(0)}%)`);
      shoulder.push(v);
    }
    const sr = rotsOf('sideReach', rest); if (sr['upperarm01.' + s]) { const T = poseTransforms(rest, sr), v = vol(skinPose(rest, sr, { muscle: shape.muscle }).positions, T) / v0; assert.ok(v > .85 && v < 1.2, `${name} ${s} side reach shoulder ${(v * 100).toFixed(0)}%`); }
    side[s] = { now, was, shoulder };
    report.push(`${name} ${s}: folds ${now.fold}/${was.fold}, creases ${now.sharp}/${was.sharp}, shoulder ${shoulder.map((x) => (x * 100).toFixed(0)).join(' ')}%`);
  }
  assert.ok(Math.abs(side.L.now.fold - side.R.now.fold) <= 4 && Math.abs(side.L.now.sharp - side.R.now.sharp) <= 8, `${name}: left and right match`);
}
console.log('PASS arm-flex-unit: ' + report.join('; '));
