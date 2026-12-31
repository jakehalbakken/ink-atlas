// A close-up of an arm with a figure tattooed on it (2026-12-30): the pose finder takes the figure for the
// person, and the photo used to be fitted as a whole body with the tattoo ending up on a foot. Now it is
// asked about, the arm is lined up by its own outline, and a tattoo circled on it lands on the arm. The
// photo of the whole person beside it is still a body, without asking.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { person } from '../photo-person.mjs';
export default async function (p) {
  const screen = (process.env.SIZE || '1194x834').split('x').map(Number), tag = `shots/t384-${screen[0]}`, P = await person(p, tag, ['front', 'arm'], screen), { M, wait } = P, b64 = (n) => readFileSync(`${tag}-${n}.png`).toString('base64');
  // the person from the front down to the hips, small and gray, as ink on the upper arm of the close-up
  const at = P.joints.arm, out = await p.evaluate(async (arm, front) => {
    const load = async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); return i; }, a = await load(arm), f = await load(front), c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const g = c.getContext('2d'); g.drawImage(a, 0, 0);
    const t = document.createElement('canvas'), W = 460, H = 480; t.width = W; t.height = H; const u = t.getContext('2d', { willReadFrequently: true }); u.drawImage(f, (f.width - W) / 2, 40, W, H, 0, 0, W, H);
    const px = u.getImageData(0, 0, W, H), d = px.data; for (let i = 0; i < d.length; i += 4) { if (d[i] - d[i + 2] > 26) d[i] = d[i + 1] = d[i + 2] = (d[i + 1] - 70) * 1.7; else d[i + 3] = 0; } u.putImageData(px, 0, 0);
    const k = 380 / H; g.drawImage(t, 0.25 * a.width - W * k / 2, 0.25 * a.height - 190, W * k, 380); return c.toDataURL('image/png');
  }, b64('arm'), b64('front'));
  writeFileSync(`${tag}-figure.png`, Buffer.from(out.split(',')[1], 'base64'));
  await P.open(); await P.add('figure'); let m = await M(); console.log(m.photos[0].kind, m.text); if (process.env.JUST) return;
  assert.equal(m.photos[0].kind, 'part', 'the figure in the ink is not the person'); assert.match(m.text, /Which part/); assert.match(m.text, /tap My body/); const gap = await p.evaluate(() => { const b = document.querySelector('#bmKind').getBoundingClientRect(), t = document.querySelector('#bmText').getBoundingClientRect(); return b.top - t.bottom; }); assert.ok(gap >= 0 && gap < 30, `My body is right under the question (${gap})`); await P.targets('which part'); await p.screenshot({ path: `${tag}-1-ask.png` });
  await p.click('#bmSide [data-s=L]'); await wait(100); await p.click('#bmLimb [data-l=forearm]'); await wait(150); await p.click('#bmFacing [data-f=front]'); await wait(100); await P.tap(at[0]); await P.tap(at[1]); m = await M(); assert.ok(m.photos[0].fitted, 'two taps line it up');
  await P.circle(P.boxes.arm[0]); m = await M(); console.log(m.text); assert.equal(m.recs.length, 1, m.text); await P.check(m.recs[0].id, 0, 0.045);
  await P.add('front'); m = await M(); assert.equal(m.photos[1].kind, 'body', 'the whole person is still a body');
}
