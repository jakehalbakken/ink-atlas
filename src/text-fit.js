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

// A name too long for its space, shortened in the middle so its ending still shows:
// "Sunflower stem with… (left)". The ending kept is a short bracketed part at the end
// ("(left)", "(sample)"), else a short last word, else its last six letters; as much of the
// start as fits goes before "…". fits(text) says whether a text fits (it may lay it out to see).
// Letters are kept whole (an emoji or accented letter is never cut in two). QA batch 121.
export function fitEnd(fits, text) {
  const s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if (!s || fits(s)) return s;
  const split = (x) => (typeof Intl !== 'undefined' && Intl.Segmenter
    ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(x), (y) => y.segment)
    : Array.from(x));
  const letters = split(s);
  const m = /\s*(\([^()]{1,16}\))$/.exec(s), w = /\s(\S{1,12})$/.exec(s);
  let tail = m && m.index > 0 ? m[1] : w ? w[1] : letters.slice(-6).join(''), gap = !!((m && m.index > 0) || w);
  if (split(tail).length >= letters.length - 1) { tail = letters.slice(-Math.min(6, letters.length - 1)).join(''); gap = false; }
  const nTail = split(tail).length, room = letters.length - nTail;
  const make = (n) => letters.slice(0, n).join('').replace(/[\s,;:.\-–(]+$/, '') + '…' + (gap ? ' ' : '') + tail;
  let lo = 1, hi = room - 1, best = 0;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (fits(make(mid))) { best = mid; lo = mid + 1; } else hi = mid - 1; }
  if (best) return make(best);
  return fits('…' + tail) ? '…' + tail : letters.slice(0, 1).join('') + '…';
}

// Put text into an element that shows one line, keeping the end of the text when it is
// cut (fitEnd), with an optional suffix such as " (3)" that is always kept whole. The full
// text stays in data-fit-full, and the element is fitted again when the window changes size.
let refitting = false;
export function fitInto(elm, text, suffix = '') {
  if (!elm) return;
  const full = String(text == null ? '' : text);
  elm.dataset.fitFull = full; elm.dataset.fitSuffix = suffix;
  elm.textContent = full + suffix;
  if (!elm.isConnected || !elm.clientWidth) return;
  const fits = (s) => { elm.textContent = s + suffix; return elm.scrollWidth <= elm.clientWidth + 1; };
  elm.textContent = fitEnd(fits, full) + suffix;
  if (!refitting && typeof addEventListener === 'function') {
    refitting = true;
    let raf = 0;
    const again = () => { raf = 0; for (const e of document.querySelectorAll('[data-fit-full]')) fitInto(e, e.dataset.fitFull, e.dataset.fitSuffix || ''); };
    addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(again); });
  }
}
