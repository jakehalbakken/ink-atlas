// Offline mode: which photo tool files are kept, the room check that protects saves, and the words.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
const { visionFiles, MODELS, roomFor, offlineWords, toolError, TOOL_OFFLINE, VISION_MB, KEEP_FREE_MB, asksFirst } = await import('../../src/offline.js');
// every model the app loads is in the list, and every file named exists in public/vision or the runtime
const src = readdirSync(new URL('../../src/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => readFileSync(new URL('../../src/' + f, import.meta.url), 'utf8')).join('\n');
import { readFileSync } from 'node:fs';
for (const m of src.matchAll(/vision\/([a-z0-9_]+\.(?:tflite|task))/g)) assert.ok(MODELS.includes(m[1]), 'model kept for offline: ' + m[1]);
const have = new Set([...readdirSync(new URL('../../public/vision/', import.meta.url)), ...readdirSync(new URL('../../node_modules/@mediapipe/tasks-vision/wasm/', import.meta.url))]);
for (const simd of [true, false]) { const f = visionFiles(simd); assert.equal(f.length, 7); for (const x of f) assert.ok(have.has(x), 'file exists: ' + x); }
assert.ok(visionFiles(true).includes('vision_wasm_internal.wasm') && !visionFiles(true).some((f) => /nosimd/.test(f)), 'SIMD runtime only when SIMD works');
assert.ok(visionFiles(false).includes('vision_wasm_nosimd_internal.wasm'));
// the models are about the size said
let mb = 0; for (const f of visionFiles(true)) { const p = MODELS.includes(f) ? '../../public/vision/' + f : '../../node_modules/@mediapipe/tasks-vision/wasm/' + f; mb += readFileSync(new URL(p, import.meta.url)).length / 1e6; }
assert.ok(mb <= VISION_MB, 'photo tools about ' + Math.round(mb) + ' MB, under the ' + VISION_MB + ' MB said');
// room: unknown is fine, a nearly full device keeps its space for saves
assert.equal(roomFor(null), true); assert.equal(roomFor({}), true);
assert.equal(roomFor({ quota: 10e9, usage: 1e9 }), true);
assert.equal(roomFor({ quota: 1e9, usage: 1e9 - (VISION_MB + KEEP_FREE_MB - 1) * 1e6 }), false);
assert.equal(roomFor({ quota: 1e9, usage: 1e9 - (VISION_MB + KEEP_FREE_MB + 1) * 1e6 }), true);
// words
const w = (s) => offlineWords({ sw: true, core: true, got: 0, total: 7, phase: 'idle', online: true, ...s });
assert.match(w({ phase: 'ready' }), /^Ready\. .*no internet/);
assert.match(w({ phase: 'getting', got: 3 }), /3 of 7/);
assert.match(w({ phase: 'noroom' }), /50 MB more free space/);
assert.match(w({ online: false }), /next time you're online/);
assert.match(w({ core: false }), /Getting ready/);
assert.match(offlineWords({ sw: false }), /can't keep/);
for (const s of [w({}), w({ phase: 'ready' }), w({ phase: 'getting', got: 1 }), w({ phase: 'noroom' }), w({ online: false }), offlineWords({ sw: false })]) assert.ok(!/—|–/.test(s), 'no dashes: ' + s);
// a tool that cannot load with no internet says so; online the real reason stays
globalThis.navigator ??= {};
Object.defineProperty(globalThis, 'navigator', { value: { onLine: false }, configurable: true });
assert.equal(toolError(new Error('Failed to fetch')).message, TOOL_OFFLINE);
Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });
assert.equal(toolError(new Error('Failed to fetch')).message, 'Failed to fetch');
assert.equal(asksFirst(390, 844, false), true, 'a phone is asked'); assert.equal(asksFirst(820, 1180, false), false, 'an iPad is not'); assert.equal(asksFirst(1180, 820, true), true, 'saving data is asked');
assert.match(offlineWords({ sw: true, core: true, phase: 'ask', online: true }), /Tap to get the photo tools/);
console.log('PASS offline-unit: photo tool files, room check, words');
