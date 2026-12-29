// The logo (53, picked by Jake 2026-12-27): the drawings are symbols at the top of index.html, made from
// docs/logo with fewer points. The ink takes the text colour, so it reads in dark and light; the needle's
// end is always red. Under 170 px wide the gaps round the letters close up, so a small one is the symbol alone.
export const NAME_FROM = 170;
export function logo(height = 64) {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), u = document.createElementNS(ns, 'use'), wide = Math.round(height * 1545 / 552), mark = wide < NAME_FROM;
  s.setAttribute('class', 'ink-logo'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Ink It Through');
  s.style.height = height + 'px'; s.style.width = (mark ? Math.round(height * 595 / 525) : wide) + 'px';
  u.setAttribute('href', mark ? '#inkMark' : '#inkLogo'); s.append(u); return s;
}
