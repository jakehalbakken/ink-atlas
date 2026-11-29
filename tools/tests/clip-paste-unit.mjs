// Paste a picture: what the clipboard holds becomes a picture, an address to fetch, or a plain reason.
import assert from 'node:assert/strict';
import { pickImageType, imageAddressIn, blobFromData, fromPasteData, fromClipboard, fetchImage, pasteProblem } from '../../src/clip-paste.js';

assert.equal(pickImageType(['text/html', 'image/jpeg', 'image/png']), 'image/png');
assert.equal(pickImageType(['image/svg+xml', 'text/plain']), null);
assert.equal(pickImageType(['image/x-custom']), 'image/x-custom');
assert.equal(pickImageType([]), null);

const png = 'data:image/png;base64,iVBORw0KGgo=';
assert.deepEqual(imageAddressIn(`<div><img alt="x" src="${png}"></div>`), { data: png });
assert.deepEqual(imageAddressIn('<img src="https://files.example.com/a.png?x=1&amp;y=2">'), { url: 'https://files.example.com/a.png?x=1&y=2' });
assert.deepEqual(imageAddressIn('  https://example.com/pic.webp  '), { url: 'https://example.com/pic.webp' });
assert.equal(imageAddressIn('<img src="http://plain.example.com/a.png">'), null, 'only https');
assert.equal(imageAddressIn('a rose on the forearm'), null);

const b = blobFromData(png); assert.equal(b.type, 'image/png'); assert.equal(b.size, 8);
assert.equal(blobFromData('nope'), null);

// a keyboard paste
const file = new File([new Uint8Array([1, 2, 3])], 'x.png', { type: 'image/png' });
const dt = (o) => ({ files: o.files || [], items: o.items || [], getData: (k) => (o.data || {})[k] || '' });
assert.equal(fromPasteData(dt({ files: [file] })).blob, file);
assert.equal(fromPasteData(dt({ items: [{ kind: 'file', type: 'image/jpeg', getAsFile: () => file }] })).blob, file);
assert.equal(fromPasteData(dt({ data: { 'text/html': `<img src="${png}">` } })).blob.type, 'image/png');
assert.deepEqual(fromPasteData(dt({ data: { 'text/html': '<img src="https://cdn.example.com/f.png">' } })), { url: 'https://cdn.example.com/f.png' });
assert.deepEqual(fromPasteData(dt({ data: { 'text/plain': 'hello' } })), { reason: 'text' });
assert.deepEqual(fromPasteData(dt({})), { reason: 'none' });
assert.deepEqual(fromPasteData(null), { reason: 'none' });

// the Paste button
const item = (types, get) => ({ types, getType: async (t) => get(t) });
assert.equal((await fromClipboard(async () => [item(['image/png'], () => new Blob([new Uint8Array(4)], { type: 'image/png' }))])).blob.size, 4);
assert.equal((await fromClipboard(async () => [item(['image/png'], () => new Blob([new Uint8Array(4)]))])).blob.type, 'image/png', 'a typeless blob gets its type');
assert.equal((await fromClipboard(async () => [item(['text/html'], () => new Blob([`<img src="${png}">`]))])).blob.type, 'image/png');
assert.deepEqual(await fromClipboard(async () => [item(['text/plain'], () => new Blob(['https://x.example.com/p.jpg']))]), { url: 'https://x.example.com/p.jpg' });
assert.deepEqual(await fromClipboard(async () => [item(['text/plain'], () => new Blob(['a note']))]), { reason: 'text' });
assert.deepEqual(await fromClipboard(async () => []), { reason: 'none' });
assert.deepEqual(await fromClipboard(async () => { const e = new Error('no'); e.name = 'NotAllowedError'; throw e; }), { reason: 'denied' });
assert.deepEqual(await fromClipboard(async () => { throw new TypeError('x'); }), { reason: 'unsupported' });
assert.deepEqual(await fromClipboard(null), { reason: 'unsupported' });
// a picture that fails to read falls through to the next item
assert.equal((await fromClipboard(async () => [item(['image/png'], () => { throw new Error('gone'); }), item(['image/jpeg'], () => new Blob([new Uint8Array(2)], { type: 'image/jpeg' }))])).blob.type, 'image/jpeg');

// fetching an address
const ok = await fetchImage('https://a.example.com/x.png', async () => ({ ok: true, blob: async () => new Blob([new Uint8Array(3)], { type: 'image/png' }) }));
assert.equal(ok.size, 3);
assert.equal(await fetchImage('https://a.example.com/x', async () => ({ ok: true, blob: async () => new Blob(['<html>'], { type: 'text/html' }) })), null);
assert.equal(await fetchImage('https://a.example.com/x', async () => ({ ok: false })), null);
assert.equal(await fetchImage('https://a.example.com/x', async () => { throw new TypeError('cors'); }), null);

for (const r of ['denied', 'link', 'text', 'unsupported', 'none', undefined]) { const m = pasteProblem(r); assert.ok(m.length > 20 && !/—/.test(m), r); }
console.log('clip-paste-unit ok');
