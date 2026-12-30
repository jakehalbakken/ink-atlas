// Is a photo a whole person, or a close-up of an arm or a leg? Pure maths, for Match photos of me.
// The pose finder always looks for a person and says it is sure even when it is wrong (2026-12-30): in a
// close-up it took a fist for a head, and a figure tattooed on an arm for the person. So what it found is
// held against what the skin finder sees in the same photo, and when that leaves a doubt, against what the
// pose finder says of the same photo mirrored. Anything still in doubt is asked about.
// lm2: the 33 points (x, y 0..1). mask: the person the pose finder drew. seen: skin, hair and clothes by the
// skin finder. face: the skin finder's face skin. All w x h, 0..1.
const HEAD = [0, 2, 5, 7, 8], TRUNK = [11, 12, 23, 24], OTHER = { 11: 12, 12: 11, 23: 24, 24: 23 };
const span = (a, b, w, h) => Math.hypot((a.x - b.x) * w, (a.y - b.y) * h), mid = (L, I) => ({ x: I.reduce((s, i) => s + L[i].x, 0) / I.length, y: I.reduce((s, i) => s + L[i].y, 0) / I.length });
const sizeOf = (L, w, h) => Math.max(1e-6, span(L[11], L[12], w, h), span(mid(L, [11, 12]), mid(L, [23, 24]), w, h));
// 'body', 'part', or 'look' for a second look (sameMirrored)
export function photoKind({ lm2, mask, seen, face, w, h }) {
  const L = lm2, inPic = (i) => { const q = L[i]; return q && (q.visibility ?? 1) > 0.5 && q.x > 0.01 && q.x < 0.99 && q.y > 0.01 && q.y < 0.99; };
  // a whole person needs both shoulders and a hip in the picture
  if (!L || !(inPic(11) && inPic(12) && (inPic(23) || inPic(24)))) return 'part';
  if (!mask || !seen) return 'body';
  let all = 0, both = 0; for (let i = 0; i < seen.length; i++) if (seen[i] > 0.5) { all++; if (mask[i] > 0.5) both++; }
  const share = both / Math.max(1, all); if (share < 0.5) return 'part'; // most of the person in the picture is not the person it found
  // the face is where the head is, or there is none to see
  const size = sizeOf(L, w, h), head = mid(L, HEAD); let near = Infinity, cells = 0;
  if (face) for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (face[y * w + x] > 0.5) { cells++; near = Math.min(near, Math.hypot(x + 0.5 - head.x * w, y + 0.5 - head.y * h)); }
  const shows = cells * 4 > w * h * 0.0008; if (shows && near / size > 0.25) return 'part';
  const facing = L[11].x > L[12].x, headIn = head.x > 0.03 && head.x < 0.97 && head.y > 0.03 && head.y < 0.97;
  return share < 0.72 || (!shows && facing && headIn) ? 'look' : 'body';
}
// A real person is found in the same place when the photo is mirrored
export function sameMirrored(lm2, flipped, w, h) {
  if (!lm2 || !flipped) return false; const size = sizeOf(lm2, w, h);
  return TRUNK.every((i) => { const q = flipped[OTHER[i]]; return span(lm2[i], { x: 1 - q.x, y: q.y }, w, h) / size < 0.6; });
}
