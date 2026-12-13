import assert from 'node:assert/strict';
import { plainWhy, couldNot, WHY } from '../../src/plain-why.js';
// Raw browser and code errors turn into everyday words; the app's own sentences are kept.
const te = (m, name = 'Error') => Object.assign(new Error(m), { name });
assert.equal(plainWhy(te('Failed to fetch dynamically imported module: https://x.io/ink-atlas/assets/body-tools-abc.js', 'TypeError')), WHY.load);
assert.equal(plainWhy(te('Importing a module script failed.', 'TypeError')), WHY.load);
assert.equal(plainWhy(te('error loading dynamically imported module')), WHY.load);
assert.equal(plainWhy(te('Failed to fetch', 'TypeError')), WHY.net);
assert.equal(plainWhy(te('Load failed', 'TypeError')), WHY.net);
assert.equal(plainWhy(te('The quota has been exceeded.', 'QuotaExceededError')), WHY.full);
assert.equal(plainWhy(te('Array buffer allocation failed', 'RangeError')), WHY.memory);
assert.equal(plainWhy(te("Cannot read properties of undefined (reading 'pos')", 'TypeError')), WHY.other);
assert.equal(plainWhy(te('x is not a function', 'TypeError')), WHY.other);
assert.equal(plainWhy(te('Placement identity already exists.')), WHY.other);
assert.equal(plainWhy(te('bad state')), WHY.other);
assert.equal(plainWhy(te('damaged tile')), WHY.file);
assert.equal(plainWhy(te('not a PSD')), WHY.file);
assert.equal(plainWhy(te('there is nothing drawn on Proposed garden')), 'There is nothing drawn on Proposed garden.');
assert.equal(plainWhy(te('v47 supports at most 50 groups')), 'v47 supports at most 50 groups.');
assert.equal(plainWhy(te('stopped')), WHY.other);
assert.equal(plainWhy(null), WHY.other);
assert.equal(plainWhy(te('')), WHY.other);
assert.equal(plainWhy(te('weird'), 'Try once more.'), 'Try once more.');
// the app's own words stay
assert.equal(plainWhy(te('The project changed. Reopen the fitting preview.')), 'The project changed. Reopen the fitting preview.');
assert.equal(plainWhy(te('Notes changed while this window was open')), 'Notes changed while this window was open.');
assert.equal(plainWhy(Object.assign(te('Pick a .glb 3D file under 25 MB.'), { plain: true })), 'Pick a .glb 3D file under 25 MB.');
assert.equal(couldNot('open notes', te('Failed to fetch dynamically imported module: a.js')), 'Could not open notes. ' + WHY.load);
assert.equal(couldNot('open notes.', te('The project changed.')), 'Could not open notes. The project changed.');
assert.equal(couldNot('open Projects', Object.assign(te(WHY.update), { plain: true })), 'Could not open Projects. ' + WHY.update);
// a picture the device cannot open reads as a damaged file, not browser words
assert.equal(plainWhy(Object.assign(te('The source image cannot be decoded.'), { name: 'EncodingError' })), WHY.file);
assert.equal(plainWhy(te('The source image could not be decoded.')), WHY.file);
assert.equal(plainWhy(te('not a picture')), WHY.file);
// a file cut short reads past its end: damaged file, not "Offset is outside the bounds of the DataView"
assert.equal(plainWhy(Object.assign(te('Offset is outside the bounds of the DataView'), { name: 'RangeError' })), WHY.file);
assert.equal(plainWhy(te('Unexpected end of data')), WHY.file);
for (const v of Object.values(WHY)) assert.ok(!/—/.test(v) && /[.]$/.test(v));
console.log('plain-why-unit: all good');
