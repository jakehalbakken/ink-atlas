// Small pictures for lists (Layers, Layers and groups, versions, the reference board).
//
// A Layers line showed its 48 px picture straight from the full artwork, so the iPad decoded every
// picture at its full size (up to 1600 px, about 10 MB each) just to draw a thumbnail. With 87 layers
// that is close to 900 MB, and the list is drawn again every time a tattoo is picked, renamed, hidden
// or given a blend, so editing in a big project ran Chrome on the iPad out of memory and it closed
// the page (2026-11-29, Jake: "still crashing a ton ... when I'm trying to make an edit").
//
// Each picture is now made once as a small PNG (160 px on its long side, sharp at 3x on a 48 px
// line), one at a time so only one full picture is ever decoded for it, and kept as an object URL
// (the last THUMB_KEEP used). A line shows its thumbnail as soon as it is made.

export const THUMB_PX = 160;
// At most this many are kept, the least lately used let go first (its object URL revoked), so a
// long session that opens many projects does not keep every thumbnail it ever made. One asked for
// again is simply made again. Far more than any one list shows, so a list on screen keeps its own.
export const THUMB_KEEP = 400;
const made = new Map(); // id -> object URL, or null when the picture could not be read; oldest use first
const want = new Map(); // id -> { src, imgs: Set<HTMLImageElement> }
const order = [];
let running = false;

// The same key can be given new pictures (a drawing saved while it is drawn), so the id carries a
// little of the picture itself as well as its key.
const idOf = (key, src) => (key || '') + '|' + src.length + '|' + src.slice(-48);

// A picture the page swaps from its data URL to a blob: URL (2026-12-03) is the very same picture, so
// its thumbnail, made or on its way, carries over to the new source and nothing is made again.
const alias = new Map(); // id of the new source -> id of the one it replaced
export function sameThumb(key, from, to) {
  if (typeof from !== 'string' || typeof to !== 'string' || from === to) return;
  const a = idOf(key, from), b = idOf(key, to);
  if (!made.has(b) && !want.has(b)) alias.set(b, alias.get(a) || a);
}
const idFor = (key, src) => { const id = idOf(key, src); return alias.get(id) || id; };

function setSrc(im, url) { if (url) im.src = url; else im.removeAttribute('src'); }

// A made thumbnail, moved to the newest end as it is used.
function use(id) { const url = made.get(id); made.delete(id); made.set(id, url); return url; }
function keep(id, url) {
  made.delete(id); made.set(id, url);
  while (made.size > THUMB_KEEP) {
    const [old, u] = made.entries().next().value; made.delete(old);
    if (u) URL.revokeObjectURL(u);
    for (const [to, from] of alias) if (from === old) alias.delete(to); // the new source is made under its own id next time
  }
}

// An <img> for a list line: shows the small picture now when it is made, or as soon as it is.
export function thumbImg(key, src, alt = '') {
  const im = document.createElement('img'); im.alt = alt; im.decoding = 'async'; im.draggable = false;
  if (typeof src !== 'string' || !src) return im;
  const id = idFor(key, src);
  if (made.has(id)) { setSrc(im, use(id)); return im; }
  let w = want.get(id); if (!w) { w = { src, imgs: new Set() }; want.set(id, w); order.push(id); }
  w.imgs.add(im); im.dataset.thumb = id;
  pump();
  return im;
}

async function shrink(src) {
  const im = new Image(); im.decoding = 'async'; im.src = src;
  try { await im.decode(); } catch (e) { return null; }
  const w = im.naturalWidth, h = im.naturalHeight; if (!w || !h) return null;
  const s = Math.min(1, THUMB_PX / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(im, 0, 0, c.width, c.height);
  im.src = ''; // let the full picture go at once
  const blob = await new Promise((res) => { try { c.toBlob(res, 'image/png'); } catch (e) { res(null); } });
  c.width = c.height = 0;
  return blob ? URL.createObjectURL(blob) : null;
}

async function pump() {
  if (running) return; running = true;
  try {
    while (order.length) {
      const id = order.shift(), w = want.get(id); want.delete(id); if (!w) continue;
      // nothing on screen wants it any more (the list was drawn again): make it anyway, it is wanted next time
      let url = null; try { url = await shrink(w.src); } catch (e) { url = null; }
      keep(id, url);
      for (const im of w.imgs) if (im.dataset.thumb === id) { setSrc(im, url); delete im.dataset.thumb; }
      // a gap between pictures keeps the page answering while a long list is made
      await new Promise((r) => setTimeout(r, 0));
    }
  } finally { running = false; }
}

// For the checks: how many thumbnails are made and waiting.
export function thumbStats() { return { made: made.size, waiting: want.size, running }; }
// Done: everything asked for so far is made.
export function thumbsIdle() {
  return new Promise((res) => { const go = () => (!running && !want.size ? res(true) : setTimeout(go, 30)); go(); });
}
