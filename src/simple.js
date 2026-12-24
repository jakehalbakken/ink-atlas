// The simple screen (2026-12-24, Jake: "fix those 3 things": a simpler screen is one of them). One path
// shows: add art, place it, Compare, Share. Everything else is still in the app, one tap away under More,
// and each panel (Body, Share, a tattoo's sheet) shows its short list first with a button for the rest.
// Kept per device in localStorage ia-simple ('1' or '0'), never in the project. Nothing is removed or
// renamed: the same buttons are only hidden by the stylesheet below, so Find a tool, Show me and the keys
// reach every one of them, and reveal() shows a hidden one the moment something points at it.
// The scripted checks were written with every tool showing, so a driven browser starts that way unless a
// check asks for this screen (localStorage ia-simple = '1').

const KEY = 'ia-simple';
export const driven = () => { try { return !!navigator.webdriver && localStorage.getItem('ia-real') !== '1'; } catch { return false; } };
export function readSimple() { try { const v = localStorage.getItem(KEY); return v === '1' ? true : v === '0' ? false : null; } catch { return null; } }

const icon = (d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`)}")`;
const CSS = `
.simple-only{display:none!important}body.simple .simple-only{display:flex!important}
body.simple #top:not([data-all]) :is(#findBtn,#newBtn,#lookBtn,#projectsBtn),body.simple:not(.view-locked) #top:not([data-all]) :is(#viewLock,.vl-sep){display:none}
body.simple #layersDock:not([data-all]) :is(#pasteArt,#drawSkin,#drawNew,.ld-mode),body.simple:not(.skin-ink) #layersDock:not([data-all]) #ldView,body.simple #layersDock:not([data-all]):not(.selecting) .ld-foot{display:none!important}
body.simple #layersDock:not([data-all]) .ld-line{grid-template-columns:minmax(0,1fr) 44px 44px}
body.simple #sheet:not([data-all]):not(:has(#editorAdvanced[open])) :is(#bWarp,#bProcreate,.editor-arrange,#refRow,#gap){display:none!important}
body.simple #sheet:not([data-all]):not(:has(#editorAdvanced[open])) .editor-quick{grid-template-columns:repeat(3,minmax(0,1fr))}
body.simple :is(#bodyPop,#share):not([data-all]) .adv{display:none!important}
body.simple :is(#bodyPop,#share)[data-all] .simple-more{display:none!important}
.i-dots::before{-webkit-mask-image:${icon('<circle cx="5" cy="12" r="1.6" fill="black"/><circle cx="12" cy="12" r="1.6" fill="black"/><circle cx="19" cy="12" r="1.6" fill="black"/>')};mask-image:${icon('<circle cx="5" cy="12" r="1.6" fill="black"/><circle cx="12" cy="12" r="1.6" fill="black"/><circle cx="19" cy="12" r="1.6" fill="black"/>')}}
.i-shield::before{-webkit-mask-image:${icon('<path d="M12 3l7 3v5.5c0 4.4-2.9 7.6-7 9.5-4.1-1.9-7-5.1-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.2 10"/>')};mask-image:${icon('<path d="M12 3l7 3v5.5c0 4.4-2.9 7.6-7 9.5-4.1-1.9-7-5.1-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.2 10"/>')}}
.sm-menu{position:fixed;top:var(--below);right:16px;z-index:5;display:flex;flex-direction:column;gap:2px;padding:6px;width:288px;max-width:calc(100vw - 16px);max-height:calc(100% - var(--below) - 16px);overflow-y:auto;overscroll-behavior:contain;transition:opacity .25s ease}
.sm-menu[hidden]{display:none}.sm-menu:not([hidden]){animation:ia-grow .24s cubic-bezier(.2,.95,.3,1.08);transform-origin:top center}
.sm-menu .btn{justify-content:flex-start;text-align:left;gap:12px;min-height:44px;flex:none;font-weight:500;border-color:transparent;background:transparent;border-radius:10px;padding:4px 12px}
.sm-menu .btn::before{color:var(--muted);flex:none}.sm-menu .btn span{display:flex;flex-direction:column;gap:1px;min-width:0}.sm-menu .btn small{font-size:13px;font-weight:400;color:var(--muted);white-space:normal;line-height:1.25}
.sm-menu .sm-sep{flex:none;height:1px;background:var(--line);margin:4px 12px}
.sm-menu .btn[aria-pressed=true]::after{content:"✓";margin-left:auto;color:var(--stencil);font-weight:700}
@media (hover:hover){.sm-menu .btn:hover{background:var(--fill)}}
@media (prefers-reduced-motion:reduce){.sm-menu:not([hidden]){animation:none}}
body.hands-on .sm-menu{opacity:.08}
@media (min-width:700px){body:has(.sm-menu:not([hidden])) :is(#layersDock,#dock){visibility:hidden;pointer-events:none}}
@media (max-width:699px){body:has(.sm-menu:not([hidden])) #layersDock{visibility:hidden;pointer-events:none}.sm-menu{right:8px}}
`;

// o: { el, onLayout(), closePanels(), compare: [{ id, icon, title, sub, run, on? }], more: [...], onChange(on) }
export function createSimple(o) {
  const $ = (s) => document.querySelector(s), { el } = o;
  document.head.append(el('style', { text: CSS }));
  let on = false;
  const menus = [];
  function menu(id, label, items, btn) {
    const m = el('div', { id, class: 'sm-menu glass', role: 'group', 'aria-label': label, 'data-scroll': '' }); m.hidden = true;
    for (const it of items) {
      if (it === '-') { m.append(el('div', { class: 'sm-sep', 'aria-hidden': 'true' })); continue; }
      const b = el('button', { class: 'btn i-' + it.icon, type: 'button', id: it.id, onclick: () => { close(); it.run(); } }, it.sub ? el('span', {}, el('b', { style: 'font-weight:500', text: it.title }), el('small', { text: it.sub })) : it.title);
      it.node = b; m.append(b);
    }
    ($('#viewport') || document.body).append(m); menus.push({ m, btn, items }); return m;
  }
  function close() { for (const x of menus) { x.m.hidden = true; x.btn.setAttribute('aria-expanded', 'false'); } }
  function open(x) {
    const was = !x.m.hidden; o.closePanels(); close(); if (was) return;
    for (const it of x.items) if (it !== '-') { if (it.show) it.node.hidden = !it.show(); if (it.on) it.node.setAttribute('aria-pressed', String(!!it.on())); }
    x.m.hidden = false; x.btn.setAttribute('aria-expanded', 'true');
    const r = x.btn.getBoundingClientRect(); x.m.style.right = Math.max(8, Math.min(Math.round(innerWidth - r.right - 4), innerWidth - x.m.offsetWidth - 8)) + 'px';
  }
  const share = $('#shareBtn');
  const cmp = el('button', { class: 'btn tb i-ba simple-only', id: 'compareBtn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'compareMenu', text: 'Compare' });
  const more = el('button', { class: 'btn tb i-dots simple-only', id: 'moreBtn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'moreMenu', text: 'More' });
  share.before(cmp, more);
  menu('compareMenu', 'Compare', o.compare, cmp); menu('moreMenu', 'More', o.more, more);
  cmp.addEventListener('click', () => open(menus[0])); more.addEventListener('click', () => open(menus[1]));
  // a tap anywhere else puts a menu away, as it does for Preview
  document.addEventListener('pointerdown', (e) => { if (menus.some((x) => !x.m.hidden) && !e.target.closest('.sm-menu,#compareBtn,#moreBtn')) close(); }, true);
  document.addEventListener('click', (e) => { if (menus.some((x) => !x.m.hidden) && !e.target.closest('.sm-menu,#compareBtn,#moreBtn')) close(); }, true); // and from the keyboard
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menus.some((x) => !x.m.hidden)) { e.stopImmediatePropagation(); const b = menus.find((x) => !x.m.hidden).btn; close(); b.focus(); } }, true);
  // the line between the views and the lock goes with the lock
  const lock = $('#viewLock'); if (lock && lock.previousElementSibling?.classList.contains('tb-sep')) lock.previousElementSibling.classList.add('vl-sep');
  for (const [host, id, text] of [['#bodyPop', 'bodyMore', 'More body tools'], ['#share .modal', 'shareMore', 'More ways to share']]) {
    const b = el('button', { class: 'btn simple-only simple-more', id, type: 'button', style: 'width:100%;justify-content:center', text, onclick: () => { b.closest('#bodyPop,#share').dataset.all = ''; } });
    const before = host === '#bodyPop' ? null : $('#cRestore'); if (before) before.before(b); else $(host).append(b);
  }
  // the longer lists in Body and Share, behind their own button
  const ADV = '#plainBody,#measureMeBtn,#beardRow,#bodyHairRow,#hairPhotoBtn,#fitGroups,#eyeCols,#cMessage,#cShop,#cSheet,#cLabels,#cOnPhoto,#cSizes,#cPoses,#cMirror,#cSleeve,#cDistance,#cAging,#cBodyChange,#cSpin,#cSketch,#shMore';
  for (const n of document.querySelectorAll(ADV)) {
    if (/^(fitGroups|eyeCols)$/.test(n.id)) { n.closest('section').classList.add('adv'); continue; }
    if (n.id === 'cSketch') { const c = n.closest('.cards'); c.classList.add('adv'); c.previousElementSibling.classList.add('adv'); continue; }
    n.classList.add('adv'); if (/^(beardRow|bodyHairRow)$/.test(n.id)) n.previousElementSibling.classList.add('adv');
  }
  $('#bodyPhotoBtn')?.closest('section').classList.add('adv');
  const applies = () => on && !document.body.classList.contains('comment-only');
  function paint() {
    const now = applies(), was = document.body.classList.contains('simple');
    document.body.classList.toggle('simple', now); if (!now) close();
    if (now !== was) o.onLayout();
  }
  function set(v, keep = true) {
    on = !!v; for (const s of ['#top', '#sheet', '#bodyPop', '#share', '#layersDock']) { const n = $(s); if (n) delete n.dataset.all; }
    if (keep) try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* for this visit */ }
    paint(); o.onChange(on);
  }
  // Something points at a control this screen hides (Show me, Find a tool): its panel shows everything.
  function reveal(n) {
    if (!applies() || !n || n.getClientRects().length) return false;
    const r = n.closest('#top,#sheet,#bodyPop,#share,#layersDock'); if (!r || r.dataset.all != null) return false;
    r.dataset.all = ''; o.onLayout(); return true;
  }
  // what reveal() opened up is tidied away again once the person has moved on
  function tidy(all) { for (const s of all ? ['#top', '#layersDock', '#sheet'] : ['#top']) { const n = $(s); if (n && n.dataset.all != null) { delete n.dataset.all; o.onLayout(); } } }
  let picked;
  // a panel opened again starts from its short list
  function panelClosed(id) { const n = $(id); if (n && n.hidden) delete n.dataset.all; }
  // what the state on screen changes here: the On my skin switch only means something once there is some
  function refresh(state, filtered, sel) {
    if (sel !== picked) { picked = sel; tidy(true); }
    document.body.classList.toggle('skin-ink', !!filtered || state.tattoos.some((t) => t.status === 'existing'));
    paint();
    const look = $('#lookBtn'); more.classList.toggle('active', look.classList.contains('active')); more.classList.toggle('has-new', look.classList.contains('has-new'));
  }
  return { set, get on() { return on; }, get applies() { return applies(); }, reveal, refresh, tidy, close, panelClosed, anchor: () => (applies() && !$('#lookBtn').getClientRects().length ? more : $('#lookBtn')), menuOpen: () => menus.some((x) => !x.m.hidden) };
}
