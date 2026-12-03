// Plain names for tattoos named by a machine-made file name (src/tattoo-name.js).
import assert from 'node:assert/strict';
import { isCodeName, plainName } from '../../src/tattoo-name.js';

for (const n of ['AF364765-CF99-4301-A726-1C018610A5D3', 'af364765-cf99-4301-a726-1c018610a5d3.jpeg', 'AF364765-CF99-4301-A726-1C018610A5D3 copy', 'AF364765CF994301A7261C018610A5D3', 'image', 'Image.png', 'download', 'untitled', '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b', 'AF364765-CF99-4301-A726-1C018610A5D3 2'])
  assert.ok(isCodeName(n), `a code: ${n}`);
for (const n of ['IMG_0379', 'IMG_0379 copy', 'Rose', 'Sleeve piece 2', 'Sketch', 'ChatGPT Image Nov 29, 2025, 08_20_15 PM', 'sleeve_design_final_2024_v3', 'abcdefabcdefabcdefabcdef', '', null, 'deadbeef', 'Left thigh piece'])
  assert.ok(!isCodeName(n), `a real name: ${n}`);

assert.equal(plainName('AF364765-CF99-4301-A726-1C018610A5D3', 'Left thigh', []), 'Left thigh piece');
assert.equal(plainName('AF364765-CF99-4301-A726-1C018610A5D3', 'Left thigh', ['Left thigh piece']), 'Left thigh piece 2');
assert.equal(plainName('AF364765-CF99-4301-A726-1C018610A5D3', 'Left thigh', ['left thigh piece', 'Left thigh piece 2']), 'Left thigh piece 3');
assert.equal(plainName('AF364765-CF99-4301-A726-1C018610A5D3 copy', 'Chest', []), 'Chest piece copy');
assert.equal(plainName('image', null, []), 'Tattoo');
assert.equal(plainName('image', null, ['Tattoo']), 'Tattoo 2');
console.log('PASS tattoo-name-unit: code names found, real names kept, plain names by area and numbered');
