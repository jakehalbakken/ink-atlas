// A lift through shoulder height used to jump as the three arm bones changed
// their share of the turn. Check both crossings on the actual skinned surface.
import assert from 'node:assert/strict';
import { createRestRig, skinPose } from '../../src/pose.js';
import { catalogMotionRotations } from '../../src/pose-catalog.js';

const checks = [];
for (const shape of [{ figure: 'male' }, { figure: 'female' }, { figure: 'neutral' },
                     { figure: 'male', weight: 0.92, muscle: 0.6 }, { figure: 'female', weight: 0.15, muscle: 0.55 }]) {
  const rest = createRestRig({ muscle: 0.5, weight: 0.5, ...shape });
  for (const [motion, start, range] of [['jacks', 0, 2.15], ['press', 0.82, 1.3], ['stretch', 0, 2.15]]) {
    const rising = Math.acos(1 - 2 * (0.9 - start) / range) / (2 * Math.PI);
    const pose = (phase) => skinPose(rest, catalogMotionRotations(motion, phase), { muscle: shape.muscle ?? 0.5 }).positions;
    for (const phase of [rising, 1 - rising]) {
      const a = pose(phase - 1e-6), b = pose(phase + 1e-6);
      let mm = 0;
      for (let i = 0; i < a.length; i += 3) {
        mm = Math.max(mm, 1000 * Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2]));
      }
      checks.push({ motion, shape, phase, mm });
    }
  }
}
for (const m of ['jacks', 'press', 'stretch']) {
  const worst = Math.max(...checks.filter((c) => c.motion === m).map((c) => c.mm));
  console.log(m, 'largest jump across shoulder height', worst.toFixed(3), 'mm');
}
for (const c of checks) assert.ok(c.mm < 0.1, 'arm lift jumps at shoulder height ' + JSON.stringify(c));
console.log('PASS smooth overhead motion in both directions on five bodies');
