// Paste a picture from the clipboard (2026-11-29, Jake: images made in ChatGPT, then Ink Atlas,
// then Procreate, "it's just very complex and hard to like work with"). In ChatGPT a picture is
// copied with Copy (or press and hold, Copy); here it comes in with the Paste button or a keyboard
// paste. The clipboard can hold the picture itself, or a web page's copy of it (HTML with an
// <img>), or only its address. Pure apart from the clipboard and fetch calls, which are passed in.

const IMAGE = /^image\/(png|jpeg|jpg|webp|gif|heic|heif)$/i;

// The picture's own type among a clipboard item's types, best first (PNG keeps transparency).
export function pickImageType(types) {
  const list = [...(types || [])].map(String);
  for (const want of ['image/png', 'image/webp', 'image/jpeg', 'image/jpg', 'image/heic', 'image/heif', 'image/gif']) if (list.some((t) => t.toLowerCase() === want)) return list.find((t) => t.toLowerCase() === want);
  return list.find((t) => /^image\//i.test(t) && !/svg/i.test(t)) || null;
}

// The address of the first picture in a piece of copied HTML or text: a data: picture first, then
// an https address. Returns { data } or { url } or null.
export function imageAddressIn(text) {
  const s = String(text || '');
  const data = /data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+/i.exec(s);
  if (data) return { data: data[0].replace(/\s+/g, '') };
  const img = /<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/i.exec(s);
  const raw = img ? img[1] : (/^\s*(https:\/\/\S+)\s*$/i.exec(s) || [])[1];
  if (!raw) return null;
  const url = raw.replace(/&amp;/g, '&');
  return /^https:\/\//i.test(url) ? { url } : null;
}

// data: picture -> Blob
export function blobFromData(dataUrl) {
  const m = /^data:([^;,]+);base64,(.*)$/i.exec(dataUrl || ''); if (!m) return null;
  const bin = atob(m[2]), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type: m[1] });
}

// From a paste event's clipboardData (a keyboard paste): the picture file, or the address of one.
export function fromPasteData(dt) {
  if (!dt) return { reason: 'none' };
  const f = [...(dt.files || [])].find((x) => IMAGE.test(x.type || ''));
  if (f) return { blob: f };
  for (const it of [...(dt.items || [])]) if (it.kind === 'file' && IMAGE.test(it.type || '')) { const g = it.getAsFile(); if (g) return { blob: g }; }
  const html = dt.getData ? dt.getData('text/html') : '', text = dt.getData ? dt.getData('text/plain') : '';
  const at = imageAddressIn(html) || imageAddressIn(text);
  if (at && at.data) { const b = blobFromData(at.data); if (b) return { blob: b }; }
  if (at && at.url) return { url: at.url };
  return { reason: text || html ? 'text' : 'none' };
}

// From the clipboard itself (the Paste button). read is navigator.clipboard.read. On an iPad the
// first call shows the system's own small Paste button, which has to be tapped; saying no, or a
// browser without it, comes back as { reason: 'denied' } or { reason: 'unsupported' }.
export async function fromClipboard(read) {
  if (typeof read !== 'function') return { reason: 'unsupported' };
  let items;
  try { items = await read(); } catch (e) { return { reason: /NotAllowed|denied|permission/i.test(String(e && (e.name || e.message))) ? 'denied' : 'unsupported' }; }
  let addr = null, anyText = false;
  for (const item of items || []) {
    const type = pickImageType(item.types);
    if (type) { try { const b = await item.getType(type); if (b && b.size) return { blob: b.type ? b : new Blob([b], { type }) }; } catch { /* try the next */ } }
    for (const kind of ['text/html', 'text/plain']) {
      if (!(item.types || []).includes(kind)) continue;
      anyText = true;
      try { const t = await (await item.getType(kind)).text(); addr = addr || imageAddressIn(t); } catch { /* nothing */ }
    }
  }
  if (addr && addr.data) { const b = blobFromData(addr.data); if (b) return { blob: b }; }
  if (addr && addr.url) return { url: addr.url };
  return { reason: anyText ? 'text' : 'none' };
}

// A picture's address fetched, where its site allows it. Returns a Blob or null.
export async function fetchImage(url, doFetch = globalThis.fetch) {
  try {
    const r = await doFetch(url, { mode: 'cors', credentials: 'omit' });
    if (!r.ok) return null;
    const b = await r.blob();
    return b && IMAGE.test(b.type || '') && b.size ? b : null;
  } catch { return null; }
}

// What to tell someone when nothing came in.
export function pasteProblem(reason) {
  if (reason === 'denied') return 'Paste was not allowed. Tap Paste again, then tap the small Paste button the iPad shows.';
  if (reason === 'link') return 'That copied as a link, not the picture. Where the picture is, press and hold it, tap Copy, then Paste here.';
  if (reason === 'text') return 'What you copied is text, not a picture. Where the picture is, press and hold it, tap Copy, then Paste here.';
  if (reason === 'unsupported') return 'This browser cannot read pictures from the clipboard. Save the picture to Photos, then use Add tattoo.';
  return 'No picture copied yet. Where the picture is, press and hold it, tap Copy, then come back and Paste.';
}
