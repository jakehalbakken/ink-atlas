// Plain names for tattoos whose name came from a file name made by a machine (2026-12-03: a thigh
// piece showed as "AF364765-CF99-4301-A726-1C018610A5D3" in Layers, the edit sheet and the message
// after the iPad closed the page). Pure: no DOM, no three.js.

// A name that says nothing to a person: a long code such as the one the iPad gives a photo shared
// from another app, or a stock word a browser or app puts on a file. A name with any words of its
// own ("IMG_0379", "Rose", "Sleeve piece 2") is left alone.
const CODE = /^(?:[0-9a-f]{20,}|[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12})/i;
const STOCK = /^(?:image|images|img|photo|picture|pic|file|download|downloaded|untitled|blob|screenshot)$/i;

// What comes after the code that is worth keeping: " copy", " copy 2", " 3" and the like.
const TAIL = /^(?:[ _.-]*(?:\(?\d{1,3}\)?|copy(?: \d{1,3})?|edited|edit))*$/i;

export function isCodeName(name) {
  if (typeof name !== 'string') return false;
  const n = name.trim().replace(/\.(?:jpe?g|png|heic|heif|webp|gif|tiff?|bmp)$/i, '');
  if (!n) return false;
  if (STOCK.test(n)) return true;
  const m = CODE.exec(n); if (!m) return false;
  // the code-like run must hold a digit, so a long plain word is never taken for a code
  if (!/\d/.test(m[0])) return false;
  return TAIL.test(n.slice(m[0].length));
}

// The tail kept from a code name ("AF36...D3 copy" keeps " copy").
function tailOf(name) {
  const n = name.trim().replace(/\.(?:jpe?g|png|heic|heif|webp|gif|tiff?|bmp)$/i, '');
  if (STOCK.test(n)) return '';
  const m = CODE.exec(n); if (!m) return '';
  const rest = n.slice(m[0].length).replace(/^[ _.-]+/, '').trim();
  return /copy/i.test(rest) ? ' copy' : '';
}

// A plain name for a tattoo with a code name: where it sits ("Left thigh piece"), or "Tattoo" when
// that is not known, numbered when another tattoo already has it. `area` is a name such as "Left
// thigh" or null, `taken` the names already in use.
export function plainName(name, area, taken = []) {
  const base = (area ? `${area} piece` : 'Tattoo') + tailOf(String(name || ''));
  const used = new Set(taken.map((x) => String(x || '').trim().toLowerCase()));
  if (!used.has(base.toLowerCase())) return base;
  for (let i = 2; i < 1000; i++) { const n = `${base} ${i}`; if (!used.has(n.toLowerCase())) return n; }
  return base;
}
