// Text that follows the device's own text size (2026-12-28). Every px font size in the app's styles is
// written at build time as calc(Npx * var(--ts, 1)) (textScale in vite.config.js), so new panels get it for
// free; this sets --ts. An iPhone or iPad says it through the system body font (17 px at the usual size),
// anything else through the browser's own text size (16 px). It only grows, up to a third: under that size
// a text box would make the iPad zoom in, over it the panels stop fitting. The bars over the body, the
// glyph tiles and the Layers switch keep their size, as the system's own do. At the usual size it is exactly 1 and nothing changes.
export const TEXT_MAX = 1.35;
export function textScale({ apple = 0, medium = 16 } = {}) {
  const k = Math.max(apple > 0 ? apple / 17 : 1, medium > 0 ? medium / 16 : 1);
  return Math.round(Math.min(TEXT_MAX, Math.max(1, k)) * 100) / 100;
}
export function followTextSize(doc = document) {
  const p = doc.createElement('span'), w = doc.defaultView; p.setAttribute('aria-hidden', 'true');
  const read = (font) => { p.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;' + font; return parseFloat(w.getComputedStyle(p).fontSize) || 0; };
  const set = () => {
    doc.body.append(p);
    // a Mac's system body font is 13 px whatever the person picked, so only a touch screen is asked
    const apple = w.navigator.maxTouchPoints > 1 && w.CSS && w.CSS.supports('font', '-apple-system-body') ? read('font:-apple-system-body') : 0;
    const k = textScale({ apple, medium: read('font-size:medium') }); p.remove();
    if (parseFloat(doc.documentElement.style.getPropertyValue('--ts') || 1) !== k) doc.documentElement.style.setProperty('--ts', k);
    return k;
  };
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden) set(); }); w.addEventListener('pageshow', set);
  return set();
}
// Two fingers on a page of words (the policy, the terms) make its text bigger or smaller.
export function pinchText(area, words) {
  let from = 0, k0 = 1, k = 1; const gap = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  const base = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ts')) || 1;
  area.addEventListener('touchstart', (e) => { const w = words(); from = w && e.touches.length === 2 ? gap(e) : 0; k0 = k; }, { passive: true });
  area.addEventListener('touchmove', (e) => { const w = words(); if (!w || !from || e.touches.length !== 2) return; k = Math.min(2.6, Math.max(1, k0 * gap(e) / from)); w.style.setProperty('--ts', Math.round(base() * k * 100) / 100); }, { passive: true });
  for (const n of ['touchend', 'touchcancel']) area.addEventListener(n, () => { from = 0; }, { passive: true });
  return { apply() { const w = words(); if (w && k > 1) w.style.setProperty('--ts', Math.round(base() * k * 100) / 100); } };
}
