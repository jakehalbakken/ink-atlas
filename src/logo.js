// The logo (45, picked by Jake 2026-12-24): the drawings are symbols at the top of index.html, made from
// docs/logo with fewer points. The ink takes the text colour, so it reads in dark and light; the needle is
// always red. mark: the symbol alone.
export function logo(height = 48, { mark = false } = {}) {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), u = document.createElementNS(ns, 'use');
  s.setAttribute('class', 'ink-logo'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Ink It Through');
  s.style.height = height + 'px'; s.style.width = Math.round(height * (mark ? 1 : 1461 / 503)) + 'px';
  u.setAttribute('href', mark ? '#inkMark' : '#inkLogo'); s.append(u); return s;
}
