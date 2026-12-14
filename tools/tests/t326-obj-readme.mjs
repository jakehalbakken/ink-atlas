// t326 The OBJ with separate ink explains itself in plain words (QA batch 144): the read-me inside the zip that
// Share > Other 3D files and the old app > OBJ with separate ink saves says how to open it and what looks
// different in another 3D app in everyday words, with none of the old code words (decal, UV-baked, rig, procedural,
// map_Kd, geometry, transforms). The manifest for apps keeps its technical list. The project is unchanged.
// New to try names that Share section the way the screen does, not "More".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
export default async function (p) {
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false });
    const old = URL.createObjectURL; URL.createObjectURL = function (blob) { if (blob.type !== 'image/png' && !window.__objZip) window.__objZip = blob.arrayBuffer(); return old.call(this, blob); };
  });
  await p.click('#shareBtn');
  const section = await p.evaluate(() => { const d = document.querySelector('#shMore'); d.open = true; return d.querySelector('summary').textContent.trim(); });
  await p.click('#cObj');
  await p.waitForFunction(() => !!window.__objZip, { timeout: 30000 });
  const files = await p.evaluate(async () => {
    const b = await window.__objZip, v = new DataView(b), texts = {}; let i = 0;
    while (i + 30 < b.byteLength && v.getUint32(i, true) === 0x04034b50) {
      const len = v.getUint32(i + 18, true), n = v.getUint16(i + 26, true), extra = v.getUint16(i + 28, true);
      const name = new TextDecoder().decode(new Uint8Array(b, i + 30, n)), start = i + 30 + n + extra;
      if (/\.(json|txt)$/.test(name)) texts[name] = new TextDecoder().decode(new Uint8Array(b, start, len));
      i = start + len;
    }
    return texts;
  });
  const readme = files['README.txt'];
  assert.ok(readme, 'the zip has a read-me');
  for (const w of [/decal/i, /uv-baked/i, /\brig\b/i, /procedural/i, /map_Kd/, /geometry/i, /transforms/i, /alpha/i, /\bmesh/i])
    assert.ok(!w.test(readme), `no code word ${w} in the read-me:\n${readme}`);
  assert.match(readme, /open model\.obj in your 3D app/, 'says how to open it');
  assert.match(readme, /Sizes are in meters/, 'says the units in plain words');
  assert.match(readme, /standing/, 'says the body comes out standing');
  assert.match(readme, /see-through/, 'explains the see-through pictures');
  const manifest = JSON.parse(files['manifest.json']);
  assert.ok(Array.isArray(manifest.limitations) && manifest.limitations.length >= 4, 'the manifest keeps its list for apps');
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, 'the project is unchanged');

  // New to try names the Share section as the screen does
  const list = readFileSync(new URL('../../src/whats-new.js', import.meta.url), 'utf8');
  assert.ok(!/Open Share, then More,/.test(list), 'New to try does not send people to a More that is not there');
  assert.ok(list.includes(`Open Share, then ${section}, and tap OBJ with separate ink`), `New to try names "${section}"`);
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t326 OBJ read-me in plain words, manifest kept, project unchanged');
}
