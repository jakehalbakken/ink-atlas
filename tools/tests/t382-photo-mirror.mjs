// Match photos of me with a photo taken in a mirror (2026-12-29 rebuild): In a mirror flips it, the body is
// lined up again, the photo's writing reads the right way, and a tattoo on the left arm goes on the left
// arm.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { person } from '../photo-person.mjs';
export default async function (p) {
  const screen = (process.env.SIZE || '1180x820').split('x').map(Number), tag = `shots/t382-${screen[0]}`, P = await person(p, tag, ['front', 'side'], screen), { I, M, wait } = P;
  const flip = async (name) => { const b64 = await I(async (src) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0); return c.toDataURL('image/png').split(',')[1]; }, 'data:image/png;base64,' + fs.readFileSync(`${tag}-${name}.png`, 'base64')); fs.writeFileSync(`${tag}-${name}.png`, Buffer.from(b64, 'base64')); };
  await flip('front'); await P.open(); await P.add('front'); await p.click('#bmTaken [data-m="1"]'); await wait(200); await P.idle(); let m = await M(); assert.ok(m.photos[0].mirror && m.photos[0].fitted, 'flipped and lined up: ' + m.text);
  // flipped back, the tattoos are where they were in the photo before the mirror
  await P.circle(P.boxes.front[0]); m = await M(); console.log(m.text); assert.equal(m.recs.length, 1, m.text); assert.match(m.recs[0].name, /^Left/); await P.check(m.recs[0].id, 0, 0.05); await p.screenshot({ path: `${tag}-1-mirror.png` });
  await p.click('#bmTaken [data-m="0"]'); await wait(150); assert.match((await M()).text, /Remove the tattoos/, 'not flipped under a tattoo already lifted');
}
