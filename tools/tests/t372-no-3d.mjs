// A browser that can't show 3D says so, with what usually fixes it, in place of Loading for good
// (found on inkitthrough.com, 2026-12-24). A second Chrome is started with 3D really switched off:
// at iPad and phone sizes, dark and light, the words fit, Try again is on screen, works and is big
// enough, nothing behind can be pressed, and saves on the device are left exactly as they were.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
export default async function (p) {
  const U = p.url().split('?')[0], wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  assert.equal(await p.$('#no3d'), null, 'a browser with 3D never sees it');
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox', '--disable-3d-apis', '--disable-gpu'] });
  try {
    const q = await b.newPage();
    // a save from an earlier visit, when 3D still worked
    await q.goto(new URL('favicon.svg', U).href);
    const read = () => q.evaluate(() => new Promise((res, rej) => { const o = indexedDB.open('ink-atlas-proto'); o.onupgradeneeded = () => o.result.createObjectStore('kv'); o.onerror = () => rej(o.error); o.onsuccess = () => { const d = o.result, r = d.transaction('kv').objectStore('kv').get('project'); r.onsuccess = () => { d.close(); res(JSON.stringify([d.version, r.result, { ...localStorage }['ia-hair']])); }; }; }));
    await read();
    await q.evaluate(() => new Promise((res) => { localStorage.setItem('ia-hair', 'buzz'); const o = indexedDB.open('ink-atlas-proto'); o.onsuccess = () => { const d = o.result, t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put({ state: { v: 2, tattoos: [{ id: 'mine' }] }, keys: ['a'] }, 'project'); t.oncomplete = () => { d.close(); res(); }; }; }));
    const kept = await read(); assert.match(kept, /mine/);
    for (const [w, h, look] of [[1180, 820, 'dark'], [820, 1180, 'light'], [390, 844, 'dark'], [375, 560, 'light']]) {
      await q.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await q.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: look }]);
      await q.goto(U, { waitUntil: 'load' }); await q.waitForSelector('#no3d', { timeout: 20000 }); await wait(300);
      const r = await q.evaluate(() => { const g = document.querySelector('#no3dAgain'), a = g.getBoundingClientRect(), n = document.querySelector('#no3d'); return { gl: !!document.createElement('canvas').getContext('webgl2'), text: n.innerText, role: n.getAttribute('role'), wide: n.scrollWidth <= innerWidth, h: a.height, on: a.top >= 0 && a.bottom <= innerHeight, top: document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2) === g, behind: document.elementsFromPoint(innerWidth - 30, 30)[0].closest('#no3d') === n, inert: document.querySelector('#viewport').inert, loading: document.querySelector('#saved').textContent }; });
      assert.equal(r.gl, false, '3D is really off here');
      assert.match(r.text, /can't show 3D/); assert.match(r.text, /still here/); assert.equal(r.role, 'alertdialog');
      assert.ok(r.wide && r.on && r.top && r.h >= 44, `${w}x${h}: Try again is on screen and big enough ${JSON.stringify(r)}`);
      assert.ok(r.behind && r.inert, `${w}x${h}: nothing behind it can be pressed`); assert.equal(r.loading, '', 'no Loading left');
      await q.screenshot({ path: `shots/no3d-${w}.png` });
    }
    await Promise.all([q.waitForNavigation({ timeout: 15000 }), q.click('#no3dAgain')]); await q.waitForSelector('#no3d', { timeout: 20000 });
    assert.equal(await read(), kept, 'the save is exactly as it was');
    console.log('PASS t372 no 3D says so');
  } finally { await b.close(); }
}
