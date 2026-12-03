// Clean up's two session pictures are kept by key, not as text inside the project (src/cleanup-store.js).
import assert from 'node:assert/strict';
import { storedSession, fullSession, liftSessions, sessionKeys, hasInlineSessions, validStoredSession } from '../../src/cleanup-store.js';
import { imageKeysFor } from '../../src/project.js';
import { applyArtworkRevision } from '../../src/cleanup-links.js';

const H1 = 'a'.repeat(64), H2 = 'b'.repeat(64);
const W = 'data:image/png;base64,' + 'W'.repeat(4000), R = 'data:image/png;base64,' + 'R'.repeat(4000);
const session = { version: 1, sourceHash: H1, outputHash: H2, workingDataUrl: W, restoreDataUrl: R, crop: { x: 2, y: 3, w: 40, h: 50 } };
let n = 0; const pics = {}; const put = (u) => { const k = 'k' + n++; pics[k] = u; return k; };

// stored form keeps only keys and the crop
const st = storedSession(session, put);
assert.deepEqual(Object.keys(st).sort(), ['crop', 'outputHash', 'restore', 'sourceHash', 'version', 'working']);
assert.equal(pics[st.working], W); assert.equal(pics[st.restore], R);
assert.ok(JSON.stringify(st).length < 300, 'the stored session is small');
// and comes back whole
assert.deepEqual(await fullSession(st, (k) => pics[k]), session);
assert.deepEqual(await fullSession(session, () => null), session, 'the older inline form still works');
assert.equal(await fullSession({ ...st, working: 'gone' }, (k) => pics[k]), null, 'a missing picture opens Clean up fresh');
assert.equal(await fullSession(null, () => null), null);
assert.equal(await fullSession({ version: 2 }, () => null), null, 'a damaged session opens fresh');
assert.throws(() => validStoredSession({ ...st, crop: { x: 0, y: 0, w: 0, h: 5 } }));
assert.throws(() => validStoredSession({ ...st, sourceHash: 'nope' }));

// lifting an older save: project, layouts and checkpoints; shared text stored once; a damaged one dropped
n = 0; for (const k of Object.keys(pics)) delete pics[k];
const old = {
  tattoos: [{ id: 't', img: 'out', artworkId: 'a' }],
  artworks: { a: { source: 'src', output: 'out', cleanupSession: session }, b: { source: 'x', output: 'y', cleanupSession: { ...session, workingDataUrl: 'oops' } }, c: { source: 'p', output: 'q' } },
  layouts: [{ id: 'l1', state: { tattoos: [], artworks: { a: { source: 'src', output: 'out', cleanupSession: { ...session } } } } }],
  checkpoints: [{ id: 'c1', state: { artworks: { a: { cleanupSession: session } } } }],
};
assert.equal(hasInlineSessions(old), true);
const changed = liftSessions(old, put);
assert.equal(changed, 4);
assert.equal(hasInlineSessions(old), false);
assert.equal(Object.keys(pics).length, 2, 'the same two pictures are stored once');
assert.equal(old.artworks.a.cleanupSession.working, old.layouts[0].state.artworks.a.cleanupSession.working);
assert.equal(old.artworks.b.cleanupSession, undefined, 'a damaged session is dropped');
assert.equal(old.artworks.b.source, 'x', 'its pictures are untouched');
assert.ok(!JSON.stringify(old).includes('data:image'), 'no picture text left in the project');
assert.equal(liftSessions(old, put), 0, 'lifting twice changes nothing');
// the keys are listed so they are saved, sent and backed up with the project
const keys = imageKeysFor(old);
for (const k of sessionKeys(old.artworks.a)) assert.ok(keys.includes(k));
assert.deepEqual(sessionKeys({ cleanupSession: session }), [], 'an inline session lists no keys');
// a cleaned picture's revision takes the stored form
const rev = applyArtworkRevision({ tattoos: [{ id: 't', img: 'out', artworkId: 'a' }], artworks: { a: { source: 'src', output: 'out' } } }, 't', 'new', 1, { session: st });
assert.deepEqual(rev.nextState.artworks[rev.artworkId].cleanupSession, st);
// and the older form still
const rev2 = applyArtworkRevision({ tattoos: [{ id: 't', img: 'out', artworkId: 'a' }], artworks: {} }, 't', 'new', 1, { session: { ...session, workingDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', restoreDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', crop: { x: 0, y: 0, w: 1, h: 1 } } });
assert.equal(typeof rev2.nextState.artworks[rev2.artworkId].cleanupSession.workingDataUrl, 'string');
console.log('PASS cleanup-store-unit');
