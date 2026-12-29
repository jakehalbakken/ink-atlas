// Quick spots: the usual tattoo placements, to try a piece on one spot after another. Each spot
// is a point along a bone of the body's own skeleton (so it follows every body shape), and a
// direction to look at the skin from. The ink goes where a ray from that direction meets the
// skin, turned to run along the limb.
//
// dir: 'front' (+z), 'back' (-z), 'out' (away from the middle), 'in' (towards it). side: which
// side of the body the spot is on is chosen by the user; 'mid' spots sit on the centre line.

export const SPOTS = [
  { id: 'forearm-front', label: 'Forearm, front', bone: 'lowerarm01', at: 0.75, dir: 'front' },
  { id: 'forearm-back', label: 'Forearm, back', bone: 'lowerarm01', at: 0.75, dir: 'back' },
  { id: 'upperarm-out', label: 'Upper arm, outside', bone: 'upperarm02', at: 0.45, dir: 'out' },
  { id: 'upperarm-front', label: 'Upper arm, front', bone: 'upperarm02', at: 0.45, dir: 'front' },
  { id: 'shoulder', label: 'Shoulder', bone: 'upperarm01', at: 0.35, dir: 'out' },
  { id: 'wrist', label: 'Wrist', bone: 'lowerarm02', at: 0.85, dir: 'front' },
  { id: 'chest', label: 'Chest', bone: 'clavicle', at: 0.55, dir: 'front', drop: 0.09 },
  { id: 'ribs', label: 'Ribs', bone: 'spine03', at: 0.2, dir: 'out', fwd: 0.07 },
  { id: 'hip', label: 'Hip', bone: 'pelvis', at: 1, dir: 'out' },
  { id: 'shoulder-blade', label: 'Shoulder blade', bone: 'clavicle', at: 0.7, dir: 'back', drop: 0.12 },
  { id: 'thigh-front', label: 'Thigh, front', bone: 'upperleg02', at: 0.2, dir: 'front' },
  { id: 'thigh-out', label: 'Thigh, outside', bone: 'upperleg02', at: 0.2, dir: 'out' },
  { id: 'calf', label: 'Calf', bone: 'lowerleg01', at: 0.65, dir: 'back' },
  { id: 'shin', label: 'Shin', bone: 'lowerleg01', at: 0.65, dir: 'front' },
  { id: 'ankle', label: 'Ankle', bone: 'lowerleg02', at: 0.9, dir: 'out' },
  { id: 'sternum', label: 'Sternum', bone: 'spine03', at: 0.5, dir: 'front', mid: true },
  { id: 'stomach', label: 'Stomach', bone: 'spine04', at: 0.85, dir: 'front', mid: true },
  { id: 'upper-back', label: 'Upper back', bone: 'spine02', at: 0.5, dir: 'back', mid: true },
  { id: 'lower-back', label: 'Lower back', bone: 'spine05', at: 0.6, dir: 'back', mid: true },
  { id: 'nape', label: 'Back of neck', bone: 'neck01', at: 0.5, dir: 'back', mid: true },
];

// side: 'L' or 'R' (the body's own left is +x). bones: [{name, head, tail}] with joints a flat
// array of xyz. Returns { point, dir, along } as plain arrays: the bone point (pushed sideways
// for a side spot on a middle bone), the direction to look from, and the limb's direction
// pointing up the body (towards the head), or null for an unknown bone.
export function spotAim(spot, side, bones, joints) {
  const name = spot.mid || /^spine|^neck/.test(spot.bone) ? spot.bone : `${spot.bone}.${side}`;
  const b = bones.find((x) => x.name === name); if (!b) return null;
  const h = [0, 1, 2].map((i) => joints[b.head * 3 + i]), t = [0, 1, 2].map((i) => joints[b.tail * 3 + i]);
  const p = h.map((v, i) => v + (t[i] - v) * spot.at);
  const sx = spot.mid ? 0 : side === 'L' ? 1 : -1;
  if (spot.mid) p[0] = 0;
  if (spot.drop) p[1] -= spot.drop;
  if (spot.fwd) p[2] += spot.fwd;
  // up the body: from tail to head, or straight up when the bone runs across
  let along = h.map((v, i) => v - t[i]); if (along[1] < 0) along = along.map((v) => -v);
  const al = Math.hypot(...along); along = al > 1e-9 ? along.map((v) => v / al) : [0, 1, 0];
  if (Math.abs(along[1]) < 0.2) along = [0, 1, 0];
  let dir;
  if (spot.dir === 'front') dir = [0, 0, 1];
  else if (spot.dir === 'back') dir = [0, 0, -1];
  else {
    // sideways, square to the limb so a slanting arm is seen straight on
    const out = [sx || 1, 0, 0], d = out[0] * along[0];
    dir = [out[0] - d * along[0], -d * along[1], -d * along[2]];
    if (spot.dir === 'in') dir = dir.map((v) => -v);
    const n = Math.hypot(...dir); dir = dir.map((v) => v / n);
  }
  // a sideways spot on a middle bone (ribs, hip) is moved out to that side before looking
  if (!spot.mid && /^spine|^neck/.test(spot.bone)) p[0] = 0;
  return { point: p, dir, along };
}

// The turn (radians) that sets a tattoo's up along `along`, for a tattoo whose frame up with
// no turn is `up0` on a skin with normal n. All plain [x,y,z].
export function turnAlong(up0, along, n) {
  const dn = along[0] * n[0] + along[1] * n[1] + along[2] * n[2];
  const a = along.map((v, i) => v - dn * n[i]), al = Math.hypot(...a);
  if (al < 1e-6) return 0;
  const c = up0[0] * a[0] + up0[1] * a[1] + up0[2] * a[2];
  const x = [up0[1] * a[2] - up0[2] * a[1], up0[2] * a[0] - up0[0] * a[2], up0[0] * a[1] - up0[1] * a[0]];
  return Math.atan2(x[0] * n[0] + x[1] * n[1] + x[2] * n[2], c);
}

// Compare spots: one short line under each spot, how much it usually hurts and the lightest
// everyday clothes that hide a piece this size there. level: the pain map's level (0..10) under
// it; shares: the part each outfit covers, in visibility.js OUTFITS order; leg: a leg spot, where
// the shorts do the hiding. Pure. Returns '' with nothing to say.
const HIDE = 0.9;
export function spotNote(level, shares, leg = false) {
  const pain = level == null ? '' : level < 3.5 ? 'Low pain' : level < 6.5 ? 'Some pain' : level < 8 ? 'High pain' : 'Very high pain';
  let hide = '';
  if (shares && shares.length === 5) {
    const i = shares.findIndex((s) => s >= HIDE);
    hide = i < 0 ? 'always shows' : i === 0 ? 'hidden in swimwear' : i <= 2 && leg ? 'shorts hide it' : ['', 'a tank top hides it', 'a T-shirt hides it', 'long pants hide it', 'long sleeves hide it'][i];
  }
  if (!pain) return hide ? hide[0].toUpperCase() + hide.slice(1) : '';
  return hide ? `${pain}, ${hide}` : pain;
}

// Round the limb: the length of the loop the plane through `point` square to `axis` cuts round the
// skin, walked from triangle `tri` across shared edges so it never jumps to the other arm or the
// body. index: triangle vertex indices; `edges` (from edgeTris) can be passed in to reuse. Returns
// the loop's length, or null when the walk leaves the mesh or never closes.
export function edgeTris(index, triCount) {
  const m = new Map();
  for (let t = 0; t < triCount; t++) for (let k = 0; k < 3; k++) {
    const a = index[t * 3 + k], b = index[t * 3 + (k + 1) % 3], key = a < b ? a * 4194304 + b : b * 4194304 + a;
    const l = m.get(key); if (l) l.push(t); else m.set(key, [t]);
  }
  return m;
}
export function girthAt(pos, index, tri, point, axis, edges, maxSteps = 4000) {
  const f = (v) => (pos[v * 3] - point[0]) * axis[0] + (pos[v * 3 + 1] - point[1]) * axis[1] + (pos[v * 3 + 2] - point[2]) * axis[2] + 1e-7;
  const keyOf = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
  const cross = (a, b) => { const fa = f(a), fb = f(b), s = fa / (fa - fb); return [0, 1, 2].map((i) => pos[a * 3 + i] + (pos[b * 3 + i] - pos[a * 3 + i]) * s); };
  // the edges of a triangle the plane crosses
  const cut = (t) => { const out = []; for (let k = 0; k < 3; k++) { const a = index[t * 3 + k], b = index[t * 3 + (k + 1) % 3]; if ((f(a) > 0) !== (f(b) > 0)) out.push([a, b]); } return out; };
  const first = cut(tri); if (first.length !== 2) return null;
  let total = 0, t = tri, enter = first[0], steps = 0;
  const startKey = keyOf(...first[0]);
  while (steps++ < maxSteps) {
    const c = cut(t); if (c.length !== 2) return null;
    const ek = keyOf(...enter), exit = keyOf(...c[0]) === ek ? c[1] : c[0];
    const p = cross(...enter), q = cross(...exit); total += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const xk = keyOf(...exit); if (xk === startKey) return total;
    const nb = (edges.get(xk) || []).filter((u) => u !== t); if (nb.length !== 1) return null;
    t = nb[0]; enter = exit;
  }
  return null;
}

// Whether a piece fits a limb spot at its size: across goes round the limb, along runs up it, both
// in the same units as girth (the loop round the limb) and room (the length of limb to use). '' when
// it fits comfortably.
export function fitNote(across, along, girth, room) {
  if (girth > 0 && across > girth * 0.85) return 'too wide, it goes nearly all the way around';
  if (room > 0 && along > room) return 'too long for here at this size';
  if (girth > 0 && across > girth * 0.5) return 'wraps more than half way around';
  return '';
}
