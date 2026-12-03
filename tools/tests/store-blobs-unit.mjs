// Pictures held as blob: URLs (2026-12-03, Jake: "still crashing when im trying to place and clean up a
// new tattoo"). Once a picture is on disk the page holds it as a Blob behind a blob: URL, so a save can
// be handed one. The store must never write a blob: URL: a picture not on disk yet is read back through
// the page's resolver, one already on disk is left as it is, one found missing from disk is written again
// from the resolver, an earlier save does the same, and with no resolver the save fails and writes nothing.
// Run: node tools/tests/store-blobs-unit.mjs (needs fake-indexeddb: npm i --no-save fake-indexeddb)
import assert from 'node:assert/strict';
await import(process.env.FAKE_IDB || 'fake-indexeddb/auto');
const { openStore } = await import('../../src/store.js');
const pic = (n) => 'data:image/png;base64,' + Buffer.from('picture ' + n).toString('base64');
const st = (keys) => ({ v: 2, tattoos: keys.map((k, i) => ({ id: 't' + i, name: 'Piece ' + i, img: k, pos: [0, 1, 0.1], normal: [0, 0, 1] })) });
const back = { 'blob:x/a': pic('a'), 'blob:x/b': pic('b'), 'blob:x/c': pic('c') };
const resolve = async (u) => back[u];

// 1. a picture first saved as its data URL, then handed over as a blob: URL: nothing new is written
let S = await openStore(); S.setResolver(resolve);
await S.save(st(['a']), { a: pic('a') });
assert.ok(S.isStored('a'), 'a picture saved is known to be on disk');
await S.save(st(['a']), { a: 'blob:x/a' });
let L = await (await openStore()).load();
assert.equal(L.images.a, pic('a'), 'a picture on disk is never written over with its blob: URL');

// 2. a picture never on disk, handed over as a blob: URL: written as its data URL
await S.save(st(['a', 'b']), { a: 'blob:x/a', b: 'blob:x/b' });
L = await (await openStore()).load();
assert.equal(L.images.b, pic('b'), 'a new picture held as a Blob is written as its data URL');

// 3. a picture on disk whose record went missing (another window swept it): written again from the Blob
const raw = await new Promise((res, rej) => { const r = indexedDB.open('ink-atlas-proto'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
await new Promise((res, rej) => { const t = raw.transaction('kv', 'readwrite'); t.objectStore('kv').delete('img:a'); t.oncomplete = res; t.onerror = () => rej(t.error); });
raw.close();
await S.save(st(['a', 'b']), { a: 'blob:x/a', b: 'blob:x/b' });
L = await (await openStore()).load();
assert.equal(L.images.a, pic('a'), 'a missing record is written again as its data URL');

// 4. an earlier save with a new picture held as a Blob
await S.addRecovery(st(['a', 'b', 'c']), { a: 'blob:x/a', b: 'blob:x/b', c: 'blob:x/c' }, 'Test');
const R = await openStore(); await R.load(); const list = R.listRecovery(); assert.ok(list.length >= 1, 'the earlier save is listed');
const rec = await R.loadRecovery(list[0].id);
assert.equal(rec.images.c, pic('c'), 'an earlier save keeps the picture as its data URL');

// 5. no resolver: the save is refused and the project on disk stays as it was
const N = await openStore();
await assert.rejects(N.save(st(['a', 'b', 'c', 'd']), { a: 'blob:x/a', b: 'blob:x/b', c: 'blob:x/c', d: 'blob:x/d' }), /read back/, 'a blob: URL that cannot be read back is never written');
L = await (await openStore()).load();
assert.equal(L.state.tattoos.length, 2, 'the project on disk is untouched');
assert.ok(Object.values(L.images).every((v) => v.startsWith('data:image/')), 'no blob: URL ever reaches the disk');

// 6. set aside with a blob: URL among its pictures: kept as data URLs
await S.quarantine({ state: st(['a']) }, { a: 'blob:x/a' });
const q = await (await openStore()).listQuarantine(); const qq = await S.loadQuarantine(q[0].key);
assert.equal(qq.images.a, pic('a'), 'a set-aside copy keeps data URLs');
console.log('store blobs: ok');
