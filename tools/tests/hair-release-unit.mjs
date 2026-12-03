// Strand builds (createHairStrands in src/hair-shell.js) are let go a while after no strand style
// is wanted: every kept geometry disposed, nothing shown, and wanting strands again grows them
// again. A quick switch back inside the wait keeps the build, as before.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createHairStrands } from '../../src/hair-shell.js';

// timers run by hand
let now = 0; const timers = new Map(); let nextId = 1;
globalThis.setTimeout = (fn, ms) => { const id = nextId++; timers.set(id, { fn, at: now + ms }); return id; };
globalThis.clearTimeout = (id) => { timers.delete(id); };
const advance = (ms) => { now += ms; for (const [id, t] of [...timers]) if (t.at <= now) { timers.delete(id); t.fn(); } };

const geo = new THREE.BufferGeometry();
const P = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0]);
geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3));
geo.setAttribute('hair', new THREE.BufferAttribute(new Float32Array(5), 1));
geo.setIndex([0, 1, 2]); geo.userData.hairKey = 'shape1';
const body = new THREE.Object3D(); body.geometry = geo;
let builds = 0;
const build = (R, N, I, H, style) => {
  builds++;
  return { position: new Float32Array(12).fill(style === 'long' ? 2 : 1), normal: new Float32Array(12), shade: new Float32Array(4), index: new Uint32Array([0, 1, 2]), strands: style === 'long' ? 20 : 10, anchors: [0, 1, 2, 3] };
};
const h = createHairStrands({ THREE, body, build, skullMove: () => new THREE.Matrix4().elements });
const disposed = new Set();
const watch = () => { const g = h.mesh.geometry; g.addEventListener('dispose', () => disposed.add(g)); return g; };

h.set('medium'); const gMedium = watch();
assert.equal(builds, 1); assert.ok(h.mesh.visible); assert.equal(h.mesh.userData.strands, 10);
h.set('long'); const gLong = watch();
assert.equal(builds, 2); assert.equal(h.mesh.userData.strands, 20);
h.set('medium'); assert.equal(builds, 2, 'back to Medium straight from the kept build'); assert.equal(h.mesh.geometry, gMedium);

// Bald, then Long again inside the wait: nothing let go, nothing grown again
h.set('bald'); assert.equal(h.mesh.visible, false);
advance(10000); h.set('long');
assert.equal(builds, 2, 'kept while choosing'); assert.equal(h.mesh.geometry, gLong); assert.ok(h.mesh.visible);
advance(30000); assert.equal(disposed.size, 0, 'nothing let go while strands are wanted');

// Bald and left: after the wait every build goes
h.set('bald');
advance(19999); assert.equal(disposed.size, 0, 'not before the wait');
advance(1);
assert.ok(disposed.has(gMedium) && disposed.has(gLong), 'both kept builds disposed');
assert.equal(h.mesh.geometry.attributes.position, undefined, 'the mesh holds nothing');
assert.equal(h.mesh.visible, false); assert.equal(h.mesh.userData.strands, undefined);
assert.equal(h.slow('long'), true, 'Long would take a build again');
assert.equal(h.covers([0, 0, 0]), false); assert.equal(h.probe(null), null);

// a colour change while bald does not start a second wait or bring anything back
h.set('bald', '#222222'); advance(25000); assert.equal(builds, 2);

// strands again: grown again, shown
h.set('long'); assert.equal(builds, 3); assert.ok(h.mesh.visible); assert.equal(h.mesh.userData.strands, 20);
assert.ok(h.mesh.geometry.attributes.position, 'a new geometry');
assert.ok(!disposed.has(h.mesh.geometry));
// nothing built: no wait is started at all
const h2 = createHairStrands({ THREE, body, build, skullMove: () => new THREE.Matrix4().elements });
const before = timers.size; h2.set('none'); assert.equal(timers.size, before, 'no wait with nothing kept');
console.log('PASS hair release: kept builds stay through a quick switch, go 20 s after strands are no longer wanted, grow again when wanted');
