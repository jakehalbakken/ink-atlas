// Fit one line of text into a width: the whole text when it fits, otherwise as many whole
// words as fit with "…" after them, or, for one long word, as many letters as fit.
// measure(text) gives a width (a canvas's measureText(text).width).
export function fitText(measure, text, maxW) {
  const s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if (!s || measure(s) <= maxW) return s;
  const words = s.split(' ');
  let out = '';
  for (const w of words) { const next = out ? out + ' ' + w : w; if (measure(next + '…') > maxW) break; out = next; }
  if (out) return out.replace(/[\s,;:.\-–]+$/, '') + '…';
  const letters = typeof Intl !== 'undefined' && Intl.Segmenter
    ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), (x) => x.segment)
    : Array.from(s);
  while (letters.length > 1 && measure(letters.join('') + '…') > maxW) letters.pop();
  return letters.join('') + '…';
}

// Cut text to at most n characters (as JavaScript counts them) without breaking a letter,
// an emoji or an accented letter in two: a cut never leaves half of an emoji behind,
// which shows as a box or a question mark. Whole letters as a reader sees them
// (Intl.Segmenter where the browser has it), otherwise whole code points.
export function cutText(text, n) {
  const s = String(text == null ? '' : text);
  if (s.length <= n) return s;
  let out = '';
  const parts = typeof Intl !== 'undefined' && Intl.Segmenter
    ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), (x) => x.segment)
    : Array.from(s);
  for (const p of parts) { if (out.length + p.length > n) break; out += p; }
  return out;
}

// The first letter of a name, as one whole letter, for a round badge: an emoji or an
// accented letter at the start stays whole instead of half of it showing as a box.
export function firstLetter(text, fallback = '?') {
  const s = String(text == null ? '' : text).trim();
  if (!s) return fallback;
  const first = typeof Intl !== 'undefined' && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)[Symbol.iterator]().next().value.segment
    : Array.from(s)[0];
  return first.toUpperCase();
}
