// The guided first open (2026-12-24, Jake: "fix those 3 things": a short guided start is one of them).
// Someone who has never opened the app gets a tattoo onto a body in four taps: the body, a design (theirs
// or one of four drawn in sample-art.js), a spot, then the three moves. Skip leaves a plain body and the
// Add tattoo card. It never runs over a saved project, a shared link or an invite, and More > Show me how
// it works runs it again on the project on screen without touching what is already there.

import { logo } from './logo.js';
const CSS = `
#guide{position:fixed;z-index:6;right:24px;top:50%;transform:translateY(-50%);width:380px;max-height:calc(100% - 32px);padding:20px;display:flex;flex-direction:column;gap:14px;background:var(--panel-solid);border-radius:var(--r-lg);overflow-y:auto;overscroll-behavior:contain}
#guide[hidden]{display:none}#guide:not([hidden]){animation:ia-fade .25s ease-out}
#guide .g-top{display:flex;align-items:center;gap:6px;min-height:44px;margin:-8px -8px -6px 0}
#guide .g-dots{display:flex;gap:6px;flex:1}#guide .g-dots i{width:22px;height:4px;border-radius:2px;background:var(--fill-strong)}#guide .g-dots i.on{background:var(--stencil)}
#guide h2:focus{outline:none}#guide h2{margin:0;font:700 22px/1.2 var(--body);letter-spacing:-.01em}#guide p{margin:0;color:var(--muted);font-size:15px;line-height:1.35}
#guide .g-arts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#guide .g-art{padding:0;aspect-ratio:1;min-height:64px;border-radius:14px;border:2px solid transparent;background:#f4f1ec;position:relative;cursor:pointer}#guide .g-art img{position:absolute;inset:11%;width:78%;height:78%;object-fit:contain}
#guide .g-art[aria-pressed=true]{border-color:var(--stencil)}
#guide .g-spots{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}#guide .g-spots .btn[aria-pressed=true]{background:var(--accent-fill);color:var(--on-accent)}
#guide .g-skins{display:flex;gap:10px;justify-content:center}#guide .g-skins button{width:44px;height:44px;border-radius:50%;border:2px solid var(--line);cursor:pointer;padding:0}#guide .g-skins button[aria-pressed=true]{box-shadow:0 0 0 2px var(--panel-solid),0 0 0 5px var(--stencil)}
#guide ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:12px}#guide li{display:flex;flex-direction:column;gap:1px}#guide li b{font-weight:600}#guide li span{color:var(--muted);font-size:14px}
#guide .g-foot{display:flex;gap:8px}#guide .g-foot .btn{min-height:50px;font-size:17px}#guide .g-foot .btn.primary{flex:1}
body.guiding :is(#views,#layersDock,#dock,#foot){display:none!important}body.guiding #top .toolbar{visibility:hidden}
body.guiding:not(.guide-move) #handles{display:none}
body.hands-on #guide{opacity:.08;transition:opacity .12s ease}
@media (min-width:700px) and (orientation:portrait){#guide{left:50%;right:auto;top:auto;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:520px}}
@media (max-width:699px){#guide{left:8px;right:8px;top:auto;bottom:calc(8px + env(safe-area-inset-bottom,0px));transform:none;width:auto;padding:16px;gap:10px;max-height:58%}#guide h2{font-size:20px}#guide .g-spots .btn{padding:0 6px;font-size:14px}}
@media (prefers-reduced-motion:reduce){#guide:not([hidden]){animation:none}}
`;
export const GUIDE_SPOTS = ['forearm-front', 'upperarm-out', 'chest', 'ribs', 'shoulder-blade', 'upper-back', 'thigh-front', 'calf'];

// o: { el, spots: [{ id, label }], skins: [hex], arts: [{ id, name, src }], figure(), skin(), setFigure(f), setSkin(i),
//      useArt(art) -> tattoo, pickFile() -> tattoo | null, place(spotId), move(on), opening(), signIn() -> fn | null, fullBody(), layout(), finished(done, placed) }
export function createGuide(o) {
  const { el } = o, card = el('section', { id: 'guide', class: 'glass', role: 'dialog', 'aria-label': 'Your first tattoo', 'data-scroll': '' });
  card.hidden = true; document.head.append(el('style', { text: CSS })); (document.querySelector('#viewport') || document.body).append(card);
  let step = 0, art = null, spot = null, busy = false;
  const btn = (text, onclick, cls = 'btn', props = {}) => el('button', { class: cls, type: 'button', onclick, ...props }, text);
  const pick = (list, on, make) => list.map((x) => { const b = make(x); b.setAttribute('aria-pressed', String(on(x))); return b; });
  async function once(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const steps = [
    () => ({
      title: 'Who is it going on?', text: 'Four quick steps put a tattoo on a body. Start with the one closest to yours. You can shape it later.',
      body: [el('div', { class: 'seg', role: 'group', 'aria-label': 'Body type' }, ...pick([['male', 'Male'], ['neutral', 'Neutral'], ['female', 'Female']], (f) => o.figure() === f[0], (f) => btn(f[1], () => { o.setFigure(f[0]); draw(); }))),
        el('div', { class: 'g-skins', role: 'group', 'aria-label': 'Skin tone' }, ...pick(o.skins.map((c, i) => [c, i]), (s) => o.skin() === s[1], (s) => btn('', () => { o.setSkin(s[1]); draw(); }, '', { style: `background:${s[0]}`, 'aria-label': `Skin tone ${s[1] + 1}` })))],
      next: 'Next',
    }),
    () => ({
      title: 'Pick a tattoo', text: 'Start with one of these, or use a picture of your own. You can change it any time.',
      body: [el('div', { class: 'g-arts', role: 'group', 'aria-label': 'Designs to try' }, ...pick(o.arts, (a) => art === a.id, (a) => el('button', { class: 'g-art', type: 'button', 'aria-label': a.name, 'data-art': a.id, onclick: () => once(async () => { if (await o.useArt(a, spot || GUIDE_SPOTS[0])) { art = a.id; spot = spot || GUIDE_SPOTS[0]; go(2); } }) }, el('img', { src: a.src, alt: '' })))),
        btn('Use my own picture', () => once(async () => { if (await o.pickFile(spot || GUIDE_SPOTS[0])) { art = 'own'; spot = spot || GUIDE_SPOTS[0]; go(2); } }), 'btn i-photo', { id: 'gOwn' })],
      next: art ? 'Next' : null,
    }),
    () => ({
      title: 'Where should it go?', text: 'Tap a few and watch it move.',
      body: [el('div', { class: 'g-spots', role: 'group', 'aria-label': 'Spots' }, ...pick(o.spots, (s) => spot === s.id, (s) => btn(s.label, () => { if (o.place(s.id)) { spot = s.id; draw(); } }, 'btn', { 'data-spot': s.id })))],
      next: 'Looks good',
    }),
    () => ({
      title: 'Now make it yours', text: 'Try these on the body.',
      body: [el('ul', {}, ...[['Move it', 'Drag the tattoo with one finger.'], ['Resize and turn it', 'Two fingers on the tattoo, or drag its dots.'], ['Look around', 'Drag anywhere else. Pinch to zoom.']].map(([b, s]) => el('li', {}, el('b', { text: b }), el('span', { text: s })))),
        el('p', { text: 'Compare shows it before and after, and Share sends it to your artist. Anything confusing? Tell us in More, Send feedback.' })],
      next: 'Done',
    }),
  ];
  function draw() {
    const s = steps[step](), had = card.contains(document.activeElement) && document.activeElement, was = had && (had.dataset.spot || had.textContent);
    card.replaceChildren(...[
      el('div', { class: 'g-top' }, el('div', { class: 'g-dots', role: 'img', 'aria-label': `Step ${step + 1} of ${steps.length}` }, ...steps.map((_, i) => el('i', { class: i <= step ? 'on' : '' }))), step < 3 ? btn('Skip', () => end(false), 'btn quiet', { id: 'gSkip' }) : null),
      step ? null : logo(64), el('h2', { text: s.title, tabindex: '-1' }), el('p', { text: s.text }), ...s.body,
      el('div', { class: 'g-foot' }, step ? btn('Back', () => go(step - 1), 'btn', { id: 'gBack' }) : null, s.next ? btn(s.next, () => (step === 3 ? end(true) : go(step + 1)), 'btn primary', { id: 'gNext' }) : null),
      !step && o.signIn() ? btn('I already have an account', () => { const f = o.signIn(); end(false); f && f(); }, 'btn quiet', { id: 'gSignIn' }) : null].filter(Boolean));
    if (was) { const again = [...card.querySelectorAll('button')].find((b) => (b.dataset.spot || b.textContent) === was); if (again) again.focus({ preventScroll: true }); }
  }
  function go(n) { step = n; document.body.classList.toggle('guide-move', step === 3); draw(); o.layout(); o.move(step === 3); card.scrollTop = 0; card.querySelector('h2').focus({ preventScroll: true }); if (step === 0) o.fullBody(); }
  function open() { o.opening(); art = null; spot = null; card.hidden = false; document.body.classList.add('guiding'); go(0); }
  function end(done) { if (card.hidden) return; card.hidden = true; document.body.classList.remove('guiding', 'guide-move'); o.layout(); o.finished(done, !!art); }
  return { open, end, get isOpen() { return !card.hidden; }, card, step: () => step };
}
