// Scores src/photo-kind.js on the photos guess-photos.mjs made: node first-guess.mjs /tmp/guess3 [more folders]
import { readFileSync, readdirSync } from 'node:fs';
import { photoKind, sameMirrored } from '../../../src/photo-kind.js';
const T = {}, odd = []; for (const dir of process.argv.slice(2)) for (const f of readdirSync(dir).filter((x) => /^seed-.*json$/.test(x))) for (const r of JSON.parse(readFileSync(`${dir}/${f}`))) {
  const pts = (l) => l && l.map(([x, y, z, visibility]) => ({ x, y, z, visibility })), grid = (s) => s && Float32Array.from(s, Number); if (!r.seen) continue;
  const w = 40, h = r.seen.length / 40, lm2 = pts(r.lm); let k = lm2 ? photoKind({ lm2, mask: grid(r.mask), seen: grid(r.seen), face: grid(r.face), w, h }) : 'part'; const looked = k === 'look'; if (looked) k = sameMirrored(lm2, pts(r.flip), w, h) ? 'body' : 'part';
  const t = r.truth, ok = (q) => q && q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1; let off = 9; if (lm2 && Object.values(t).every(Boolean)) { const P = [t.sL, t.sR, t.hL, t.hR].map(([x, y]) => [x * w, y * h]), q = [11, 12, 23, 24].map((i) => [lm2[i].x * w, lm2[i].y * h]), tor = Math.max(0.3, Math.hypot((P[0][0] + P[1][0] - P[2][0] - P[3][0]) / 2, (P[0][1] + P[1][1] - P[2][1] - P[3][1]) / 2)); off = Math.min(...[[0, 1, 2, 3], [1, 0, 3, 2]].map((o) => Math.max(...o.map((j, i) => Math.hypot(q[i][0] - P[j][0], q[i][1] - P[j][1]))))) / tor; }
  const right = off < 0.5 && r.want !== 'x', before = r.kind, key = `${r.want.padEnd(9)} finder ${!lm2 ? 'found nobody' : right ? 'found the person' : 'was fooled'}`; const c = T[key] ||= { photos: 0, 'was body': 0, 'now body': 0, 'second look': 0 }; c.photos++; if (before === 'body') c['was body']++; if (k === 'body') c['now body']++; if (looked) c['second look']++;
  if ((k === 'body') !== right && lm2 && before === 'body') odd.push(`${r.file.split('/').pop()} ${r.pose} now ${k}, off ${off.toFixed(2)}`);
}
console.table(T); console.log(odd.join('\n'));
