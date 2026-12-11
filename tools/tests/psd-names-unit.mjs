// A layer name with an emoji, accents or another alphabet goes into a PSD whole and comes back the
// same, so a sleeve sent to Procreate matches each tattoo's layer again on the way back.
import assert from 'node:assert/strict';
import { writePsd, readPsd } from '../../src/psd.js';
import { layerNames, layerKind } from '../../src/sleeve-canvas.js';
const w = 4, h = 4, rgba = new Uint8ClampedArray(w * h * 4).fill(200);
const names = ['Rose 🌹', 'Rosé', '鶴 and 蓮', 'Moth 🦋🖤 with stars', 'Plain'];
const buf = new Uint8Array(await writePsd({ width: w, height: h, merged: rgba, layers: names.map((name) => ({ name, rgba })) }).arrayBuffer());
const back = readPsd(buf).layers.map((L) => L.name);
assert.deepEqual(back, names, 'names come back whole: ' + JSON.stringify(back));
// the sleeve's own round trip: names sent, file read back, every tattoo found again
const sent = layerNames(['Rose 🌹', 'Rose 🌹', 'P'.repeat(59) + '🌸']);
assert.ok(sent.every((n) => !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(n)), 'layer names have no half emoji: ' + JSON.stringify(sent));
const trip = { layers: sent.map((name, i) => ({ name, id: 't' + i })) };
const file = new Uint8Array(await writePsd({ width: w, height: h, merged: rgba, layers: sent.map((name) => ({ name, rgba })) }).arrayBuffer());
const kinds = readPsd(file).layers.map((L) => layerKind(L.name, trip));
assert.deepEqual(kinds.map((k) => k.kind + ':' + k.id), ['tattoo:t0', 'tattoo:t1', 'tattoo:t2'], 'each tattoo matched to its own layer');
console.log('PASS psd-names-unit');
