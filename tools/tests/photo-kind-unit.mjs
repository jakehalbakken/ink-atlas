// Whole person or a close-up: the pose finder's answer held against the skin finder's (photo-kind.js).
import assert from 'node:assert/strict';
import { photoKind, sameMirrored } from '../../src/photo-kind.js';
const w = 60, h = 80, box = (x0, y0, x1, y1) => { const m = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x / w >= x0 && x / w < x1 && y / h >= y0 && y / h < y1) m[y * w + x] = 1; return m; };
// a person: head at the top, shoulders, hips; facing the camera, so the left shoulder is at the right
const person = (cx, top, tall, side = 1) => { const L = Array.from({ length: 33 }, () => ({ x: cx, y: top + tall * 0.07, z: 0, visibility: 1 })), put = (i, dx, dy) => { L[i] = { x: cx + side * dx * tall, y: top + dy * tall, z: 0, visibility: 1 }; }; put(11, 0.12, 0.2); put(12, -0.12, 0.2); put(23, 0.07, 0.52); put(24, -0.07, 0.52); return L; };
const flip = (L) => { const o = L.map((q) => ({ ...q, x: 1 - q.x })); for (const [a, b] of [[11, 12], [23, 24]]) [o[a], o[b]] = [o[b], o[a]]; return o; };
const whole = person(0.5, 0.05, 0.9), body = box(0.35, 0.05, 0.65, 0.95), face = box(0.45, 0.07, 0.55, 0.15), P = { lm2: whole, mask: body, seen: body, face, w, h };
assert.equal(photoKind(P), 'body', 'a whole person');
assert.equal(photoKind({ ...P, lm2: null }), 'part', 'nobody found');
assert.equal(photoKind({ ...P, lm2: whole.map((q, i) => (i === 11 ? { ...q, x: 1.1 } : q)) }), 'part', 'a shoulder out of the picture');
const tiny = person(0.6, 0.3, 0.2), arm = box(0.4, 0, 0.8, 1);
assert.equal(photoKind({ lm2: tiny, mask: box(0.55, 0.3, 0.65, 0.5), seen: arm, face: null, w, h }), 'part', 'a figure tattooed on the arm is not the person');
assert.equal(photoKind({ ...P, face: box(0.4, 0.75, 0.6, 0.85) }), 'part', 'a face far from the head it found');
assert.equal(photoKind({ ...P, face: new Float32Array(w * h) }), 'look', 'a head seen from the front with no face: a fist, or a phone held over it');
assert.equal(photoKind({ ...P, lm2: person(0.5, 0.05, 0.9, -1), face: new Float32Array(w * h) }), 'body', 'from behind there is no face to see');
assert.equal(photoKind({ ...P, seen: box(0.3, 0.05, 0.8, 0.95) }), 'look', 'a good part of what it sees is not the person it found');
assert.ok(sameMirrored(whole, flip(whole), w, h)); assert.ok(!sameMirrored(whole, null, w, h)); assert.ok(!sameMirrored(whole, flip(person(0.2, 0.4, 0.4)), w, h), 'somebody else when mirrored');
console.log('PASS photo-kind-unit');
