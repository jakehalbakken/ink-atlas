// File handoff outside the artifact sandbox: use the native share sheet when the
// platform will accept the exact file, and fall back to a plain download otherwise.
// Per the v47 spec, a cancelled share keeps the file and never triggers a download.

function typeFor(name) {
  if (/\.png$/i.test(name)) return 'image/png';
  if (/\.jpe?g$/i.test(name)) return 'image/jpeg';
  if (/\.html?$/i.test(name)) return 'text/html';
  if (/\.json$/i.test(name)) return 'application/json';
  if (/\.usdz$/i.test(name)) return 'model/vnd.usdz+zip';
  if (/\.(zip|swatches)$/i.test(name)) return 'application/zip';
  if (/\.pdf$/i.test(name)) return 'application/pdf';
  if (/\.psd$/i.test(name)) return 'image/vnd.adobe.photoshop';
  if (/\.mp4$/i.test(name)) return 'video/mp4';
  if (/\.webm$/i.test(name)) return 'video/webm';
  return 'application/octet-stream';
}

export function dataUrlBlob(u) {
  const [h, b] = u.split(',');
  const bin = atob(b);
  const a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new Blob([a], { type: (h.match(/:(.*?);/) || [])[1] || 'application/octet-stream' });
}

function toFile(filename, data) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: typeFor(filename) });
  return new File([blob], filename, { type: blob.type || typeFor(filename) });
}

// Whether this browser can hand a file to the OS share sheet at all.
export function canShareFiles() {
  try { return !!(navigator.canShare && navigator.canShare({ files: [new File([''], 'probe.txt', { type: 'text/plain' })] })); }
  catch (_) { return false; }
}

// Every file the app saves gets its name from the namer the app sets (src/export-names.js):
// numbered from the last export, so nothing needs renaming. The number is kept only when the
// file went out, so a cancelled share sheet uses none.
let namer = null, lastName = '';
export function setFileNamer(fn) { namer = typeof fn === 'function' ? fn : null; }
export function lastFileName() { return lastName; }
// The name the next save of `filename` will get, without using up its number.
export function peekFileName(filename) {
  if (!namer) return filename;
  try { const r = namer(filename); return (r && r.name) || filename; } catch (_) { return filename; }
}

// Returns 'shared' | 'downloaded' | 'cancelled' | 'busy'. Must be called from a user gesture
// so the native share sheet is allowed to open.
// 'busy': a share sheet is already up (a double tap on Save). The second tap does nothing: the
// browser refuses a second sheet, and that refusal used to fall through to a download as well, so
// one double tap gave the share sheet and a second numbered file (QA batch 72).
let sheetUp = false;
export async function shareOrDownload(filename, data) {
  if (sheetUp) return 'busy';
  const asked = filename;
  let keep = null;
  if (namer) { try { const r = namer(filename); if (r && r.name) { filename = r.name; keep = r.commit; } } catch (_) { /* keep the asked name */ } }
  lastName = filename;
  const how = await handOff(filename, data, asked);
  if ((how === 'shared' || how === 'downloaded') && keep) { try { keep(); } catch (_) { /* the name still went out */ } }
  return how;
}

async function handOff(filename, data, asked) {
  const file = toFile(filename, data);
  try { Object.defineProperty(file, 'askedAs', { value: asked }); } catch (_) { /* only tests read it */ }
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    sheetUp = true;
    try { await navigator.share({ files: [file] }); return 'shared'; }
    catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
      if (err && err.name === 'InvalidStateError') return 'busy'; // another share sheet is still up
      /* otherwise fall back */
    } finally { sheetUp = false; }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
  return 'downloaded';
}
