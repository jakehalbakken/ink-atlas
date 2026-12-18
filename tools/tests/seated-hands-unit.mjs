// The Seated pose should leave both hands just over their thighs, without
// intersections. Check actual mesh triangles independently of the pose fitter.
import assert from 'node:assert/strict';
import { BufferGeometry, BufferAttribute, Matrix4 } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { createRestRig, skinPose, POSE_BONES, boneWeightSum } from '../../src/pose.js';
import { catalogRotations } from '../../src/pose-catalog.js';
import { INDEX } from '../../src/mesh.js';

function faces(side, region) {
  const names = POSE_BONES.map(b => b.name).filter(name => name.endsWith('.' + side) && region.test(name));
  const weights = boneWeightSum(names), ids = [];
  for (let i = 0; i < INDEX.length; i += 3) {
    const a = INDEX[i], b = INDEX[i + 1], c = INDEX[i + 2];
    if (weights[a] > 0.5 && weights[b] > 0.5 && weights[c] > 0.5) ids.push(a, b, c);
  }
  assert.ok(ids.length);
  return ids;
}
const sides = ['L', 'R'].map(side => ({
  side, hand: faces(side, /^(wrist|finger|metacarpal)/), thigh: faces(side, /^upperleg/),
}));
const shapes = [
  { figure: 'male' }, { figure: 'female' }, { figure: 'neutral' },
  { figure: 'male', weight: 0.92, muscle: 0.6 }, { figure: 'male', weight: 0.15, muscle: 0.55 },
  { figure: 'female', weight: 1 }, { figure: 'female', weight: 0, fit: { thighSize: -1, hips: -1 } },
  { figure: 'male', muscle: 1, weight: 1, fit: { thighSize: 1, hips: 1 } },
  { figure: 'male', fit: { upperArmLen: 0.6, foreArmLen: 0.6, hand: 0.5 } },
  { figure: 'female', fit: { upperArmLen: -0.6, foreArmLen: -0.6, hand: -0.5 } },
];
// Sample extreme proportions deterministically. The forearm can meet the
// thigh first on very short torsos, leaving the hand a little farther up.
const typical = shapes.length;
let seed = 7;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const keys = ['upperArmLen', 'foreArmLen', 'hand', 'thighLen', 'thighSize', 'torsoLen', 'shoulders', 'hips'];
for (let i = 0; i < 64; i++) {
  shapes.push({
    figure: ['male', 'female', 'neutral'][i % 3], muscle: random(), weight: random(),
    fit: Object.fromEntries(keys.map(key => [key, 2 * random() - 1])),
  });
}
const gaps = [];
for (const [index, shape] of shapes.entries()) {
  const rig = createRestRig({ muscle: 0.5, weight: 0.5, ...shape });
  const rotations = catalogRotations('seated', rig);
  assert.deepEqual(catalogRotations('seated', rig), rotations);
  const { positions } = skinPose(rig, rotations, { muscle: shape.muscle ?? 0.5 });
  const surface = (ids) => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    geo.setIndex(ids);
    geo.boundsTree = new MeshBVH(geo);
    return geo;
  };
  for (const { side, hand, thigh } of sides) {
    const h = surface(hand), t = surface(thigh);
    const closest = h.boundsTree.closestPointToGeometry(t, new Matrix4());
    gaps.push(closest.distance * 1000);
    assert.ok(closest.distance > 0 && closest.distance < (index < typical ? 0.025 : 0.05), side + ' hand to thigh gap ' + closest.distance + ' in ' + JSON.stringify(shape));
  }
}
console.log('PASS seated hands on', shapes.length, 'bodies, clearance', Math.min(...gaps).toFixed(1), 'to', Math.max(...gaps).toFixed(1), 'mm');
