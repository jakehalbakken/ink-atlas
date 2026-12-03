// Thumbnails (src/thumbs.js) keep at most THUMB_KEEP, the least lately used let go first with its
// object URL revoked; one let go is made again from its own picture when asked for, and a
// picture that moved to a new source (sameThumb) keeps working either way.
import assert from 'node:assert/strict';

// a page just big enough for thumbs.js: an <img>, a canvas that makes a "PNG" naming what was
// drawn, and object URLs that can be counted
class FakeImg {
  constructor() { this.dataset = {}; this.src = ''; this.naturalWidth = 0; this.naturalHeight = 0; }
  removeAttribute(k) { if (k === 'src') this.src = ''; }
  async decode() { if (!this.src || this.src.startsWith('bad')) throw new Error('no'); this.naturalWidth = 1000; this.naturalHeight = 500; }
}
globalThis.Image = FakeImg;
globalThis.document = {
  createElement(tag) {
    if (tag === 'img') return new FakeImg();
    const c = { width: 0, height: 0, drawn: '', getContext: () => ({ drawImage: (im) => { c.drawn = im.src; } }), toBlob: (res) => res({ from: c.drawn, w: c.width, h: c.height }) };
    return c;
  },
};
const live = new Map(); let next = 0, revoked = 0;
URL.createObjectURL = (b) => { const u = `blob:t${next++}`; live.set(u, b); return u; };
URL.revokeObjectURL = (u) => { if (live.delete(u)) revoked++; };

const { thumbImg, thumbsIdle, thumbStats, sameThumb, THUMB_KEEP, THUMB_PX } = await import('../../src/thumbs.js');
const pic = (i) => `data:image/png;base64,picture-number-${i}`;
const showsPic = (im, i) => { const b = live.get(im.src); return !!b && b.from === pic(i) && b.w === THUMB_PX && b.h === THUMB_PX / 2; };

// more than the cap: the oldest go, their URLs revoked
const first = [];
for (let i = 0; i < THUMB_KEEP + 50; i++) first.push(thumbImg('k' + i, pic(i)));
await thumbsIdle();
assert.equal(thumbStats().made, THUMB_KEEP, 'never more than THUMB_KEEP kept');
assert.equal(live.size, THUMB_KEEP, 'only kept thumbnails hold a URL');
assert.equal(revoked, 50, 'each let-go URL revoked');
for (let i = 0; i < THUMB_KEEP + 50; i++) assert.ok(first[i].src.startsWith('blob:'), `line ${i} got its thumbnail when it was made`);
for (let i = 50; i < THUMB_KEEP + 50; i++) assert.ok(showsPic(first[i], i), `kept thumbnail ${i} is its own picture`);

// a let-go one asked for again is made again, from its own picture
const again = thumbImg('k3', pic(3));
assert.equal(again.src, '', 'not made yet');
await thumbsIdle();
assert.ok(showsPic(again, 3), 'made again correctly');
assert.equal(thumbStats().made, THUMB_KEEP);

// used ones move to the newest end: touch 100..149, then add 60 new, and they stay
for (let i = 100; i < 150; i++) assert.ok(showsPic(thumbImg('k' + i, pic(i)), i), `${i} straight from the kept ones`);
for (let i = 0; i < 60; i++) thumbImg('n' + i, pic(1000 + i));
await thumbsIdle();
for (let i = 100; i < 150; i++) assert.ok(showsPic(thumbImg('k' + i, pic(i)), i), `${i} kept because it was used`);
const madeBefore = next; thumbImg('k51', pic(51)); assert.equal(next, madeBefore, 'nothing made yet for an old one');
await thumbsIdle();

// a picture moved to a new source: the same thumbnail, and after the old one is let go the new
// source is made under its own id, correctly
{
  const a = thumbImg('moved', pic(7000)); await thumbsIdle();
  sameThumb('moved', pic(7000), 'blob:new-source-7000');
  const b = thumbImg('moved', 'blob:new-source-7000');
  assert.equal(b.src, a.src, 'the new source shows the thumbnail already made');
  for (let i = 0; i < THUMB_KEEP; i++) thumbImg('flood' + i, pic(20000 + i));
  await thumbsIdle();
  assert.ok(!live.has(a.src), 'the old thumbnail was let go and revoked');
  // the page's new source decodes like the picture it replaced
  const c = thumbImg('moved', 'blob:new-source-7000');
  assert.equal(c.src, '', 'made again');
  await thumbsIdle();
  assert.equal(live.get(c.src).from, 'blob:new-source-7000', 'made from the new source');
  assert.ok(showsPicLike(c), 'the right size');
  // asked for again, it is now straight from the kept ones under its own id
  const d = thumbImg('moved', 'blob:new-source-7000'); assert.equal(d.src, c.src);
}
function showsPicLike(im) { const b = live.get(im.src); return !!b && b.w === THUMB_PX && b.h === THUMB_PX / 2; }

// a picture that cannot be read is kept as nothing and takes no URL
{ const bad = thumbImg('bad', 'bad-picture'); await thumbsIdle(); assert.equal(bad.src, ''); }
assert.ok(thumbStats().made <= THUMB_KEEP && live.size <= THUMB_KEEP);
console.log(`PASS thumbs: at most ${THUMB_KEEP} kept, ${revoked} URLs revoked, let-go thumbnails made again correctly, used ones kept, moved pictures still right`);
