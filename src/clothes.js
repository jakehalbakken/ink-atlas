// Clothes: a top and a bottom over the body, to see which tattoos an outfit covers. For looking
// only: nothing is saved and the ink underneath is untouched.
//
// Each garment is cut from a real sewing pattern (tools/clothes/patterns.mjs), sewn and hung on the
// standard body on a computer, and kept as a small file that is only fetched when it is worn. Here
// it is graded to the body on screen, carried through the pose by the skeleton and settled by the
// cloth solver (cloth-sim.js), so its folds are the ones that cloth makes on this body in this pose.
//
// coverage() is the plain rule for what an outfit covers (used by What it shows in and Try other
// spots, which compare outfits without drawing them): a signed margin per body vertex, in metres,
// above 0 where it is covered, worked out on the rest body from the rig's bone weights and the
// distances along the arm and leg. A check keeps it in step with the garments themselves.
import { POSE_BONES, boneWeightSum } from './pose.js';
import { INDEX, COUNTS } from './mesh.js';

export const TOPS = Object.freeze({ none: 'None', bra: 'Sports bra', tank: 'Tank top', tee: 'T-shirt', long: 'Long sleeve', crew: 'Sweatshirt' });
export const BOTTOMS = Object.freeze({ none: 'None', swim: 'Underwear', shorts: 'Shorts', leggings: 'Leggings', pants: 'Jeans', joggers: 'Sweatpants' });

function descendants(root) {
  const i0 = POSE_BONES.findIndex((b) => b.name === root), out = [root], keep = new Set([i0]);
  POSE_BONES.forEach((b, i) => { if (keep.has(b.parent)) { keep.add(i); out.push(b.name); } });
  return out;
}
let groups = null;
function boneGroups() {
  if (!groups) {
    const g = (roots) => { const a = roots.map((r) => boneWeightSum(descendants(r))); return a[0].map((_, v) => a.reduce((s, x) => s + x[v], 0)); };
    groups = { arm: g(['upperarm01.L', 'upperarm01.R']), leg: g(['upperleg01.L', 'upperleg01.R']), head: g(['neck01']) };
  }
  return groups;
}
const joint = (joints, name, end = 'head') => { const b = POSE_BONES.find((x) => x.name === name), i = b[end] * 3; return [joints[i], joints[i + 1], joints[i + 2]]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(...a);

// Garments, in metres on a 1.75 m body (the body is always normalised to that height).
// neck: radius of the neck opening and how far it dips at the front and back.
// sleeve / leg: length from the shoulder or hip joint, or `full` for wrist or ankle length (end: past it).
// hem: how far above the hip joint a top ends. All measured on the garments (clothes-fit-unit.mjs).
export const TOP_CUT = {
  tank: { neck: 0.109, front: 0.125, back: 0.025, strap: 0.146, armpit: 0.155, hem: 0.014 },
  tee: { neck: .075, front: 0.045, back: 0.015, sleeve: 0.186, hem: 0.02 },
  long: { neck: .075, front: 0.04, back: 0.012, sleeve: 'full', end: 0, hem: 0.014 },
};
export const BOTTOM_CUT = {
  swim: { waist: 0.044, leg: 0.085 }, // swimwear, cut higher on the leg than the underwear you can put on, so it never promises too much
  shorts: { waist: 0.075, leg: 0.255 },
  pants: { waist: 0.075, leg: 'full', end: 0.015 },
};

// Signed coverage per vertex for one garment, from rest positions and rest joints.
export function coverage(positions, joints, top = 'none', bottom = 'none') {
  const n = positions.length / 3, G = boneGroups();
  if (G.arm.length !== n) throw new Error('Clothes need the full body');
  const neck = joint(joints, 'neck01'), neckY = neck[1], neckZ = neck[2], hipY = joint(joints, 'upperleg01.L')[1], frontZ = joint(joints, 'spine01')[2];
  const limb = (side, a, b) => { const s = joint(joints, a + side), e = joint(joints, b + side), d = sub(e, s), l = len(d); return { s, dir: d.map((x) => x / l), l }; };
  const arms = { L: limb('.L', 'upperarm01', 'wrist'), R: limb('.R', 'upperarm01', 'wrist') }, legs = { L: limb('.L', 'upperleg01', 'foot'), R: limb('.R', 'upperleg01', 'foot') };
  const shoulderY = arms.L.s[1];
  const T = TOP_CUT[top], B = BOTTOM_CUT[bottom];
  const outTop = new Float32Array(n).fill(-1), outBottom = new Float32Array(n).fill(-1);
  for (let v = 0; v < n; v++) {
    const p = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]], side = p[0] >= 0 ? 'L' : 'R';
    const arm = G.arm[v], leg = G.leg[v], head = G.head[v];
    // How far a limb part reaches: only bites where the vertex mostly follows that limb,
    // so the side of the chest never gets cut by a sleeve length (and no seam shows where
    // the torso meets the arm or leg).
    const limbCut = (weight, reach, t) => Math.max(reach - t, (0.5 - weight) * 0.2);
    if (T) {
      const front = Math.min(1, Math.max(0, (p[2] - frontZ) / 0.06));
      const dip = T.back + (T.front - T.back) * front;
      const neckOpen = Math.max(neckY - 0.012 - dip - p[1], Math.hypot(p[0], p[2] - neckZ) - T.neck);
      const a = arms[side], t = dot(sub(p, a.s), a.dir), reach = !T.sleeve ? -1 : T.sleeve === 'full' ? a.l + T.end : T.sleeve;
      let m = Math.min((0.5 - leg - head) * 0.2, limbCut(arm, reach, t), neckOpen, Math.max(p[1] - (hipY + T.hem), (arm - 0.5) * 0.2));
      if (T.strap) m = Math.min(m, Math.max(shoulderY - T.armpit - p[1], T.strap - Math.abs(p[0])));
      outTop[v] = m;
    }
    if (B) {
      const l = legs[side], t = dot(sub(p, l.s), l.dir), reach = B.leg === 'full' ? l.l + B.end : B.leg;
      outBottom[v] = Math.min((0.5 - arm - head) * 0.2, limbCut(leg, reach, t), hipY + B.waist - p[1]);
    }
  }
  return { top: outTop, bottom: outBottom };
}


/* ---------- the garments on the body ---------- */
import { readGarment, garmentBones, carry, cling, clung, grade, drawMesh, refine, seamLinks, straightenSeams, foldShade, createCloth, normals } from './garment.js';
import { createCollider } from './cloth-sim.js';
import { createFabric } from './fabric.js';
import { createRestRig, poseTransforms } from './pose.js';
import { WARDROBE } from './wardrobe.js';
import { skinVeil } from './skin.js';

function bodyTriangles() { const out = []; for (let t = 0; t < INDEX.length; t += 3) if (INDEX[t] < COUNTS.body && INDEX[t + 1] < COUNTS.body && INDEX[t + 2] < COUNTS.body) out.push(INDEX[t], INDEX[t + 1], INDEX[t + 2]); return Int32Array.from(out); }
const STANDARD = {};
// the standard body a garment was sewn on
function standardBody(figure, body) { if (!STANDARD[figure]) { body.set(createRestRig({ figure }).positions, 2); STANDARD[figure] = body.P.slice(); } return STANDARD[figure]; }

const HEM = { depth: 0.0021, turn: 0.011, rings: 3, firm: 3 }; // how thick an edge is, and how far the turned part goes in
const VEIL = { from: 0.004, to: 0.026, back: 0.035 }; // skin this far in from the edge of the clothes starts to be set back, and by how much at most
const LED = { to: 0.16, by: 0.06, hips: 1.05 }; // this high above its lowest point, how strongly at the hem, and only for tops that reach the hips
const SETTLE = { pose: 130, shape: 90, layer: 70 };

// One garment being worn: its cloth, its drawn mesh and where it is.
function createWorn({ THREE, g, slot, body, look, colour }) {
  const d = drawMesh(g), bones = garmentBones(g, slot === 'top' ? 0.3 : 1), n = g.n, S = createCloth({ n, E: g.E, EL: g.EL, B: g.B, BL: g.BL, gap: new Float32Array(n).fill(look.gap ?? 0.004) });
  S.hold = g.hold; Object.assign(S, look.cloth || {});
  // a turned and stitched hem is stiffer than the cloth above it, so it hangs flat and does not curl over
  { const ring = new Uint8Array(n).fill(9); let now = [...new Set(Array.from(d.open, (v) => d.of[v]).filter((v) => v < n))]; for (const v of now) ring[v] = 0; for (let r = 1; r <= HEM.rings; r++) { const next = []; for (const v of now) for (let k = g.links.off[v]; k < g.links.off[v + 1]; k++) { const u = g.links.list[k]; if (ring[u] > r) { ring[u] = r; next.push(u); } } now = next; }
    S.firm = Float32Array.from({ length: g.BL.length }, (_, c) => (Math.min(ring[g.B[c * 2]], ring[g.B[c * 2 + 1]]) < 9 ? HEM.firm : 1)); }
  const P = new Float32Array(d.m * 3), N = new Float32Array(d.m * 3), Nc = new Float32Array(n * 3), shade = new Float32Array(n), fineShade = new Float32Array(d.m);
  const count = d.of.length, open = d.open;
  // the turned hem: for every open edge, points at the edge, over it, and inside it
  const rimOf = new Map(), rim = []; for (const v of open) if (!rimOf.has(v)) { rimOf.set(v, rim.length); rim.push(v); }
  const total = count + rim.length * 3, index = new Uint32Array(d.index.length + open.length / 2 * 18); index.set(d.index);
  { let k = d.index.length; for (let e = 0; e < open.length; e += 2) { const a = open[e], b = open[e + 1], ra = count + rimOf.get(a) * 3, rb = count + rimOf.get(b) * 3; const quad = (p, q, r, s) => { index[k++] = p; index[k++] = r; index[k++] = q; index[k++] = q; index[k++] = r; index[k++] = s; }; quad(a, b, ra, rb); quad(ra, rb, ra + 1, rb + 1); quad(ra + 1, rb + 1, ra + 2, rb + 2); } }
  // which way is into the cloth at each open edge, along the drawn mesh
  const inward = [], beside = [], turned = new Float32Array(rim.length * 3), even = new Float32Array(rim.length * 3); { const isRim = new Map(rim.map((v, i) => [d.of[v], i])); rim.forEach((v, i) => { const w = d.of[v], L = d.links; inward[i] = []; beside[i] = []; for (let k = L.off[w]; k < L.off[w + 1]; k++) { const u = L.list[k]; if (isRim.has(u)) beside[i].push(isRim.get(u)); else inward[i].push(u); } }); }
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), cuv = new Float32Array(total * 2), info = new Float32Array(total * 4), cart = new Float32Array(total * 2), sh = new Float32Array(total).fill(1);
  const src = (i) => (i < count ? i : rim[(i - count) / 3 | 0]);
  const meta = seamDistances(g, d);
  for (let i = 0; i < total; i++) { const v = src(i); cuv[i * 2] = d.uv[v * 2]; cuv[i * 2 + 1] = d.uv[v * 2 + 1]; info[i * 4] = i < count ? meta.hem[v] : 0; info[i * 4 + 1] = meta.seam[v]; info[i * 4 + 2] = g.panels[d.pan[v]].rib ? 1 : 0; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('cuv', new THREE.BufferAttribute(cuv, 2)); geo.setAttribute('cinfo', new THREE.BufferAttribute(info, 4)); geo.setAttribute('cshade', new THREE.BufferAttribute(sh, 1).setUsage(THREE.DynamicDrawUsage)); geo.setIndex(new THREE.BufferAttribute(index, 1));
  const fabric = createFabric({ THREE, look, g, colour, lift: slot === 'top' ? 0.009 : 0.004 });
  { const q = [0, 0]; for (let i = 0; i < total; i++) { const v = src(i); fabric.artAt(q, d.uv[v * 2], d.uv[v * 2 + 1], d.pan[v]); cart[i * 2] = q[0]; cart[i * 2 + 1] = q[1]; } geo.setAttribute('cart', new THREE.BufferAttribute(cart, 2)); }
  const mesh = new THREE.Mesh(geo, fabric.material); mesh.renderOrder = 2; mesh.frustumCulled = false; mesh.visible = false;
  // drawn once more into the depth alone, a little nearer, before the ink: no tattoo shows through cloth
  const mask = new THREE.Mesh(geo, fabric.mask); mask.renderOrder = 5; mask.frustumCulled = false; mask.raycast = () => {}; mask.userData.notBody = true; mesh.add(mask);
  const seams = []; seamLinks(g).forEach((q, v) => { if (q && q.length === 2) seams.push([v, q[0], q[1]]); }); const Xs = new Float32Array(n * 3);
  const edge = [...new Set(Array.from(open, (v) => d.of[v]).filter((v) => v < n))];
  if (look.cling) S.hold = Float32Array.from(g.hold, (h) => Math.max(h, look.cling)); // tight clothes stay on the skin they lie on
  // the bottom of a top is led a little by where the body carries it, so it never flips up over the lap
  if (slot === 'top') { let low = Infinity; for (let i = 0; i < n; i++) low = Math.min(low, g.X[i * 3 + 1]); if (low < LED.hips) { const H = S.hold = S.hold.slice(); for (let i = 0; i < n; i++) H[i] = Math.max(H[i], LED.by * Math.min(1, Math.max(0, 1 - (g.X[i * 3 + 1] - low) / LED.to))); } }
  let bound = null;
  const W = {
    edge, g, S, d, mesh, fabric, look, slot, left: 0, x0: g.X, skin: new Float32Array(n * 3), prev: null, bones, graded: null, turn: 0,
    // Cut to this body. from: the standard body, to: this one (both evened out the same way)
    size(from, rest) { const r = grade(g, from, rest.P, body); if (look.cling) bound = cling(r.X, g.near, rest); W.x0 = r.X; S.EL = r.EL; S.BL = r.BL; W.graded = r.moved; W.prev = null; },
    // Move with the skeleton. transforms null: standing.
    move(transforms, drop, fresh) {
      const was = W.prev; if (bound) clung(bound, body, W.skin); else if (transforms) carry(W.x0, bones, transforms, drop, W.skin); else W.skin.set(W.x0);
      if (!was || fresh) S.start(W.skin, g.near); else { const X = S.X, k = 0.96; for (let i = 0; i < X.length; i++) X[i] = W.skin[i] + (X[i] - was[i]) * k; S.V.fill(0); }
      W.prev = W.skin.slice(); S.anchor = W.skin;
    },
    // rough: while it still moves, the folds are shaded again only now and then
    draw(rough) {
      normals(S.X, g.tris, Nc); refine(d, straightenSeams(seams, S.X, Nc, Xs), P); if (rough) refine(d, Nc, N); else normals(P, d.fine, N);
      if (!rough || W.turn++ % 5 === 0) {
        foldShade(g, S.X, Nc, shade); const { sOff, sI, sW } = d; for (let v = 0; v < d.m; v++) { let s = 0; for (let k = sOff[v]; k < sOff[v + 1]; k++) s += shade[sI[k]] * sW[k]; fineShade[v] = s; } }
      for (let i = 0; i < count; i++) { const v = d.of[i] * 3, o = i * 3; pos[o] = P[v]; pos[o + 1] = P[v + 1]; pos[o + 2] = P[v + 2]; nor[o] = N[v]; nor[o + 1] = N[v + 1]; nor[o + 2] = N[v + 2]; sh[i] = fineShade[d.of[i]]; }
      for (let r = 0; r < rim.length; r++) { const v = d.of[rim[r]] * 3; for (let c = 0; c < 3; c++) { let s = 0; for (const u of inward[r]) s += P[u * 3 + c] - P[v + c]; turned[r * 3 + c] = s / (inward[r].length || 1); } }
      for (let it = 0; it < 3; it++) { even.set(turned); for (let r = 0; r < rim.length; r++) { const B = beside[r]; if (B.length) for (let c = 0; c < 3; c++) { let s = 0; for (const u of B) s += even[u * 3 + c]; turned[r * 3 + c] = even[r * 3 + c] * 0.4 + s / B.length * 0.6; } } }
      for (let r = 0; r < rim.length; r++) {
        const v = d.of[rim[r]] * 3, o = (count + r * 3) * 3; let tx = turned[r * 3], ty = turned[r * 3 + 1], tz = turned[r * 3 + 2]; const nx = N[v], ny = N[v + 1], nz = N[v + 2], along = tx * nx + ty * ny + tz * nz; tx -= nx * along; ty -= ny * along; tz -= nz * along; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
        const put = (k, a, b, na, nb, s) => { const q = o + k * 3; pos[q] = P[v] + tx * a - nx * b; pos[q + 1] = P[v + 1] + ty * a - ny * b; pos[q + 2] = P[v + 2] + tz * a - nz * b; nor[q] = tx * na + nx * nb; nor[q + 1] = ty * na + ny * nb; nor[q + 2] = tz * na + nz * nb; sh[count + r * 3 + k] = s; };
        put(0, -0.0007, HEM.depth * 0.5, -0.8, 0.6, 0.95); put(1, 0, HEM.depth, -0.7, -0.7, 0.8); put(2, HEM.turn, HEM.depth, 0, -1, 0.6);
      }
      for (const k of ['position', 'normal', 'cshade']) geo.attributes[k].needsUpdate = true;
    },
    dispose() { geo.dispose(); fabric.dispose(); },
  };
  return W;
}
// For each drawn vertex, how far it is along the flat pattern from the nearest open edge and the
// nearest seam of its panel (metres). The fabric draws its stitching and hems from these.
function seamDistances(g, d) {
  const hem = new Float32Array(d.of.length).fill(9), seam = new Float32Array(d.of.length).fill(9), uv = g.uv, segs = g.panels.map(() => []), openPair = new Set();
  for (let e = 0; e < d.open.length; e += 4) openPair.add(Math.min(d.open[e], d.open[e + 3]) + '_' + Math.max(d.open[e], d.open[e + 3]));
  for (const [name, vs] of Object.entries(g.edgeVerts)) { const p = g.panels.findIndex((x) => name.startsWith(x.name + '.')); if (p < 0) continue; for (let k = 1; k < vs.length; k++) { const a = vs[k - 1], b = vs[k]; segs[p].push([uv[a * 2], uv[a * 2 + 1], uv[b * 2], uv[b * 2 + 1], openPair.has(Math.min(a, b) + '_' + Math.max(a, b)) ? 1 : 0]); } }
  // only the edges within a few centimetres matter, so they are looked up on a grid (cell C)
  const C = 0.045, grids = segs.map((L) => { const m = new Map(); for (const q of L) for (let i = Math.floor(Math.min(q[0], q[2]) / C) - 1; i <= Math.floor(Math.max(q[0], q[2]) / C) + 1; i++) for (let j = Math.floor(Math.min(q[1], q[3]) / C) - 1; j <= Math.floor(Math.max(q[1], q[3]) / C) + 1; j++) { const k = i * 4096 + j; let c = m.get(k); if (!c) m.set(k, (c = [])); c.push(q); } return m; });
  for (let i = 0; i < d.of.length; i++) {
    const x = d.uv[i * 2], y = d.uv[i * 2 + 1], L = grids[d.pan[i]].get(Math.floor(x / C) * 4096 + Math.floor(y / C)); hem[i] = seam[i] = C; if (!L) continue;
    for (const [ax, ay, bx, by, op] of L) { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), q = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (op) { if (q < hem[i]) hem[i] = q; } else if (q < seam[i]) seam[i] = q; }
  }
  return { hem, seam };
}

// The soft shadow cloth throws on the skin round a sleeve, a collar, a hem or a waistband.
const SHADOW = { reach: 0.034, dark: 0.36 };
function createShadow(THREE, body) {
  const geo = new THREE.BufferGeometry(), col = new Float32Array(body.n * 4), index = new Uint32Array(body.index.length), at = new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage), idx = new THREE.BufferAttribute(index, 1).setUsage(THREE.DynamicDrawUsage), seen = new Int32Array(body.n).fill(-1);
  const pos = new THREE.BufferAttribute(new Float32Array(body.n * 3), 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', pos); geo.setAttribute('color', at); geo.setIndex(idx); geo.setDrawRange(0, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
  mesh.renderOrder = 450; mesh.frustumCulled = false; mesh.visible = false; mesh.raycast = () => {}; mesh.name = 'clothes shadow';
  return {
    mesh,
    // skin: the drawn body's own positions; worn: the garments on it
    draw(skin, worn) {
      col.fill(0); seen.fill(-1); let tag = 0; const { off, list } = body.links, R = SHADOW.reach;
      for (const w of worn) {
        const X = w.S.X, near = w.S.near;
        for (const i of w.edge) {
          const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2], queue = [near[i]]; seen[near[i]] = ++tag;
          while (queue.length) {
            const v = queue.pop(), d = Math.hypot(skin[v * 3] - x, skin[v * 3 + 1] - y, skin[v * 3 + 2] - z); if (d >= R) continue;
            const a = SHADOW.dark * (1 - d / R); if (a > col[v * 4 + 3]) col[v * 4 + 3] = a;
            for (let k = off[v]; k < off[v + 1]; k++) { const u = list[k]; if (seen[u] !== tag) { seen[u] = tag; queue.push(u); } }
          }
        }
      }
      // evened out over the skin, so no hard corners show between its points
      for (let it = 0; it < 2; it++) { const was = col.slice(); for (let v = 0; v < body.n; v++) { const a = off[v], b = off[v + 1]; if (b === a) continue; let m = 0; for (let k = a; k < b; k++) m += was[list[k] * 4 + 3]; col[v * 4 + 3] = was[v * 4 + 3] * 0.6 + m / (b - a) * 0.4; } }
      let k = 0; const T = body.index; for (let t = 0; t < T.length; t += 3) if (col[T[t] * 4 + 3] + col[T[t + 1] * 4 + 3] + col[T[t + 2] * 4 + 3] > 0.01) { index[k++] = T[t]; index[k++] = T[t + 1]; index[k++] = T[t + 2]; }
      pos.array.set(skin.subarray(0, body.n * 3)); pos.needsUpdate = at.needsUpdate = idx.needsUpdate = true; geo.setDrawRange(0, k);
    },
  };
}

// load(name, figure) -> Promise<ArrayBuffer>: only asked for what is worn.
export function createClothes({ THREE, bodyGeo, scene, rig, posed, transforms, figure, load, onChange }) {
  const body = createCollider(bodyTriangles(), COUNTS.body), rest = createCollider(body.index, COUNTS.body), files = new Map(), pad = new Float32Array(COUNTS.body);
  const SLOTS = ['bottom', 'top'], LISTS = { top: TOPS, bottom: BOTTOMS };
  let choice = { top: 'none', bottom: 'none' }, colours = {}, worn = { top: null, bottom: null }, wearing = { top: '', bottom: '' }, bareDepth = 0, shapeAt = null, poseAt = null, failed = null, stepMs = 2, asked = 0, coverAt = '', draped = '', shadowTurn = 0;
  const covered = new Uint8Array(COUNTS.body), shadow = createShadow(THREE, body); scene.add(shadow.mesh);
  const figureOf = () => (figure() === 'female' ? 'female' : 'male');
  const fetchGarment = (name, fig) => { const k = name + '-' + fig; if (!files.has(k)) files.set(k, load(name, fig).then(readGarment).catch((e) => { files.delete(k); throw e; })); return files.get(k); };
  // Bring what is worn in line with what is chosen. Resolves when the files are here.
  let dressing = 0;
  async function dress() { dressing++; try { await redress(); } finally { dressing--; if (!dressing && onChange) onChange(); } }
  async function redress() {
    const turn = ++asked; failed = null;
    for (const slot of SLOTS) {
      const want = choice[slot] === 'none' ? '' : choice[slot] + '-' + figureOf(); if (want === wearing[slot]) continue;
      let g = null; if (want) { try { g = await fetchGarment(choice[slot], figureOf()); } catch (e) { if (turn === asked) { failed = e; for (const k of SLOTS) choice[k] = wearing[k] ? wearing[k].split('-')[0] : 'none'; } return; } if (turn !== asked) return; }
      if (worn[slot]) { scene.remove(worn[slot].mesh); worn[slot].dispose(); worn[slot] = null; }
      wearing[slot] = want;
      if (g) { const look = WARDROBE[slot][choice[slot]]; worn[slot] = createWorn({ THREE, g, slot, body, look, colour: colourOf(slot, choice[slot]) }); scene.add(worn[slot].mesh); }
      shapeAt = null;
    }
  }
  const colourOf = (slot, name) => { const L = WARDROBE[slot][name]; if (!L) return null; return L.colours.find((c) => c.id === colours[slot + ':' + name]) || L.colours[0]; };
  const list = () => SLOTS.map((k) => worn[k]).filter(Boolean);
  // how far the bottom stands off the skin, so the top hangs over it
  function layer() {
    pad.fill(0); const b = worn.bottom, t = worn.top; if (!t) return; if (!b) { t.S.pad = null; return; }
    const { P, N, links: { off, list: nb } } = body, X = b.S.X, near = b.S.near;
    for (let i = 0; i < b.g.n; i++) { const v = near[i], o = i * 3, p = v * 3, h = (X[o] - P[p]) * N[p] + (X[o + 1] - P[p + 1]) * N[p + 1] + (X[o + 2] - P[p + 2]) * N[p + 2] + 0.003; if (h > pad[v] && h < 0.06) pad[v] = h; }
    for (let it = 0; it < 2; it++) { const was = pad.slice(); for (let v = 0; v < COUNTS.body; v++) { let m = 0, c = 0; for (let k = off[v]; k < off[v + 1]; k++) { const h = was[nb[k]]; if (h > 0) { m += h; c++; } } if (c > 1) pad[v] = Math.max(was[v] * 0.85, was[v] ? was[v] * 0.6 + m / c * 0.4 : m / c * 0.9); } }
    t.S.pad = pad;
  }
  // One frame: follow the shape and the pose, then settle for a few milliseconds. budget Infinity
  // settles it all at once (for pictures). Returns true while there is more settling to do.
  function sync(shapeKey, poseVersion, budget = 9) {
    if (!dressing && !failed && unmatched()) dress(); // the figure changed
    const L = list(); if (!L.length) { shadow.mesh.visible = false; return false; }
    const src = posed() || bodyGeo, shapeNow = shapeKey + '|' + wearing.top + '|' + wearing.bottom, poseNow = poseVersion + '|' + !!posed();
    const reshaped = shapeNow !== shapeAt, moved = reshaped || poseNow !== poseAt;
    if (moved) {
      if (reshaped) { const std = standardBody(figureOf(), rest).slice(); rest.set(bodyGeo.attributes.position.array, 2); for (const w of L) w.size(std, rest); }
      body.set(src.attributes.position.array, 2); const tr = transforms(), still = !tr.list;
      for (const w of L) { const first = reshaped && !w.prev; w.move(tr.list, tr.drop, first || (still && !w.left && !w.graded)); w.left = still && !w.graded && !(w.slot === 'top' && worn.bottom) ? 0 : Math.max(w.left, tr.list ? SETTLE.pose : w.graded ? SETTLE.shape : SETTLE.layer); }
      shapeAt = shapeNow; poseAt = poseNow; coverAt = '';
    }
    const t0 = performance.now(); let did = 0;
    const bot = worn.bottom, tp = worn.top;
    if (moved) layer();
    while (L.some((w) => w.left > 0)) {
      const a = performance.now(); let k = 0; for (const w of L) if (w.left > 0) { w.S.drag = w.left > 25 ? 0.95 : 0.8; w.S.step(body); w.left--; k++; }
      did++; if (bot && tp && did % 6 === 0) layer();
      stepMs = stepMs * 0.9 + (performance.now() - a) * 0.1; void k;
      if (performance.now() - t0 + stepMs > budget) break;
    }
    const more = L.some((w) => w.left > 0); if ((did || moved) && (!more || draped !== shapeNow)) { drape(src); draped = shapeNow; } else if (src.attributes.veil !== veil) src.setAttribute('veil', veil);
    if (did || moved) { for (const w of L) w.draw(more); if (!more || shadowTurn++ % 3 === 0) shadow.draw(src.attributes.position.array, L); coverAt = ''; }
    for (const w of L) w.mesh.visible = !bareDepth; shadow.mesh.visible = !bareDepth;
    return more;
  }
  // Which skin the clothes on screen hide: straight out from each body vertex, is there cloth?
  function hides() {
    const key = wearing.top + '|' + wearing.bottom + '|' + shapeAt + '|' + poseAt; if (coverAt === key && !busy()) return covered; coverAt = key; covered.fill(0);
    for (const w of list()) { const h = shadowOn(w, body); for (let v = 0; v < covered.length; v++) if (h[v]) covered[v] = 1; }
    enclosed(covered, body.links); return covered;
  }
  // How far inside the clothes each bit of skin is, 0 at their edges and out in the open to 1 a few
  // centimetres in: that much of it is drawn further back (skin.js), so none shows through a fold.
  const veil = new THREE.BufferAttribute(new Float32Array(bodyGeo.attributes.position.count), 1).setUsage(THREE.DynamicDrawUsage); bodyGeo.setAttribute('veil', veil);
  function drape(geo) {
    if (geo.attributes.veil !== veil) geo.setAttribute('veil', veil);
    const h = hides(), { P, links: { off, list: nb } } = body, D = new Float32Array(h.length), far = VEIL.to; for (let v = 0; v < h.length; v++) D[v] = h[v] ? far : 0;
    for (let turn = 0, go = true; go && turn < 12; turn++) { go = false; const f = (v) => { if (!D[v]) return; let m = D[v]; for (let k = off[v]; k < off[v + 1]; k++) { const u = nb[k]; if (D[u] + 1e-4 >= m) continue; const l = D[u] + Math.hypot(P[u * 3] - P[v * 3], P[u * 3 + 1] - P[v * 3 + 1], P[u * 3 + 2] - P[v * 3 + 2]); if (l < m) m = l; } if (m < D[v] - 1e-4) { D[v] = m; go = true; } }; if (turn & 1) for (let v = h.length - 1; v >= 0; v--) f(v); else for (let v = 0; v < h.length; v++) f(v); }
    veil.array.fill(0); for (let v = 0; v < h.length; v++) veil.array[v] = Math.min(1, Math.max(0, (D[v] - VEIL.from) / (VEIL.to - VEIL.from))); veil.needsUpdate = true;
  }
  const unmatched = () => SLOTS.some((s) => wearing[s] !== (choice[s] === 'none' ? '' : choice[s] + '-' + figureOf()));
  const busy = () => list().some((w) => w.left > 0) || (!failed && unmatched());
  return {
    get choice() { return { ...choice }; }, get failed() { return failed; }, busy,
    get fetching() { return dressing > 0; },
    colour: (slot, name = choice[slot]) => (name === 'none' ? null : colourOf(slot, name).id),
    setColour(slot, id) { colours[slot + ':' + choice[slot]] = id; if (worn[slot]) worn[slot].fabric.setColour(colourOf(slot, choice[slot])); },
    set(next) { const c = { ...choice, ...next }; for (const k of SLOTS) if (!Object.hasOwn(LISTS[k], c[k])) throw new Error('Unknown clothes'); choice = { top: c.top, bottom: c.bottom }; return dress(); },
    refit: () => dress(), sync,
    // around each drawing of the main scene, and never for anything else that draws this body
    drawing(on) { skinVeil.value = on && !bareDepth && list().some((w) => w.mesh.visible) ? VEIL.back : 0; },
    meshes: () => ['top', 'bottom'].map((k) => (worn[k] ? worn[k].mesh : null)),
    worn: () => worn,
    // Run fn with the clothes off and the whole body drawn (for exports of the skin).
    bare(fn) { bareDepth++; const L = list(); for (const w of L) w.mesh.visible = false; shadow.mesh.visible = false; try { return fn(); } finally { bareDepth--; if (!bareDepth) { for (const w of L) w.mesh.visible = true; shadow.mesh.visible = L.length > 0; } } },
    // Share of a tattoo's skin (decal support vertices) that the clothes cover, 0..1.
    coveredShare(supports) { if (!supports || !supports.length || !list().length) return 0; const h = hides(); let c = 0; for (const v of supports) if (h[v]) c++; return c / supports.length; },
    covered(vertex) { return !!list().length && !!hides()[vertex]; },
  };
}
// A small patch of skin with cloth all round it is under the cloth too (between the thighs, say).
export function enclosed(h, { off, list }, small = 160) {
  const seen = new Uint8Array(h.length);
  for (let v = 0; v < h.length; v++) {
    if (h[v] || seen[v]) continue; const patch = [v]; seen[v] = 1;
    for (let i = 0; i < patch.length; i++) for (let k = off[patch[i]]; k < off[patch[i] + 1]; k++) { const u = list[k]; if (!h[u] && !seen[u]) { seen[u] = 1; patch.push(u); } }
    if (patch.length <= small) for (const u of patch) h[u] = 1;
  }
  return h;
}
// Body vertices with this garment straight out from them (or just inside it, where it lies flat).
export function shadowOn(w, body, reach = 0.09, under = 0.006) {
  const out = new Uint8Array(body.n), { P, N } = body, X = w.S.X, T = w.g.tris, cell = 0.03, grid = new Map(), key = (x, y, z) => (x + 200) * 160000 + (y + 200) * 400 + z + 200, f = (v) => Math.floor(v / cell);
  for (let t = 0; t < T.length; t += 3) { const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3; const x0 = f(Math.min(X[a], X[b], X[c])), x1 = f(Math.max(X[a], X[b], X[c])), y0 = f(Math.min(X[a + 1], X[b + 1], X[c + 1])), y1 = f(Math.max(X[a + 1], X[b + 1], X[c + 1])), z0 = f(Math.min(X[a + 2], X[b + 2], X[c + 2])), z1 = f(Math.max(X[a + 2], X[b + 2], X[c + 2])); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { const k = key(x, y, z); let q = grid.get(k); if (!q) grid.set(k, (q = [])); q.push(t); } }
  const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < X.length; i++) { const k = i % 3; box[k] = Math.min(box[k], X[i]); box[k + 3] = Math.max(box[k + 3], X[i]); }
  for (let v = 0; v < body.n; v++) {
    const o = v * 3, nx = N[o], ny = N[o + 1], nz = N[o + 2], sx = P[o] - nx * under, sy = P[o + 1] - ny * under, sz = P[o + 2] - nz * under;
    if (sx < box[0] - 0.01 || sx > box[3] + 0.01 || sy < box[1] - 0.01 || sy > box[4] + 0.01 || sz < box[2] - 0.01 || sz > box[5] + 0.01) continue;
    let hit = false, last = -1; for (let s = 0; s <= reach && !hit; s += cell * 0.5) {
      const k = key(f(sx + nx * s), f(sy + ny * s), f(sz + nz * s)); if (k === last) continue; last = k; const q = grid.get(k); if (!q) continue;
      for (const t of q) { // ray against triangle
        const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, e1x = X[b] - X[a], e1y = X[b + 1] - X[a + 1], e1z = X[b + 2] - X[a + 2], e2x = X[c] - X[a], e2y = X[c + 1] - X[a + 1], e2z = X[c + 2] - X[a + 2], px = ny * e2z - nz * e2y, py = nz * e2x - nx * e2z, pz = nx * e2y - ny * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue;
        const i = 1 / det, tx = sx - X[a], ty = sy - X[a + 1], tz = sz - X[a + 2], u = (tx * px + ty * py + tz * pz) * i; if (u < -1e-3 || u > 1.001) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, w2 = (nx * qx + ny * qy + nz * qz) * i; if (w2 < -1e-3 || u + w2 > 1.001) continue; const h = (e2x * qx + e2y * qy + e2z * qz) * i; if (h >= 0 && h <= reach + under) { hit = true; break; }
      }
    }
    if (hit) out[v] = 1;
  }
  return out;
}
