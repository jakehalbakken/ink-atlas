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
  let cut = s;
  while (cut.length > 1 && measure(cut + '…') > maxW) cut = cut.slice(0, -1);
  return cut + '…';
}
