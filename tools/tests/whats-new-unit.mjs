// New to try: every feature has its own id (QA batch 96). Two entries with one id share one tick, so
// trying either ticks both, and a first visit's badge counts one too few.
import assert from 'node:assert/strict';
import { NEW_FEATURES } from '../../src/whats-new.js';
const seen = new Map();
for (const f of NEW_FEATURES) { assert.ok(f.id && f.title && f.how && f.show, 'every field: ' + f.id); assert.ok(!seen.has(f.id), `id ${f.id} is used twice: ${seen.get(f.id)} and ${f.title}`); seen.set(f.id, f.title); }
console.log('whats-new-unit: all good,', NEW_FEATURES.length, 'features');
