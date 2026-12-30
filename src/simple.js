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
body.simple #sheet:not([data-all]):not(:has(#editorAdvanced[open])) :is(#bWarp,#bProcreate,.editor-arrange,#refRow,#gap,#bLock:not([aria-pressed=true])){display:none!important}
body.simple #sheet #quickSpots{display:inline-flex!important}#quickSize{flex-direction:column;gap:10px;padding:2px 2px 4px}#quickSize .lbl{margin:0}
@media (max-width:699px){body.simple #quickSize .lbl:has(#rTurn){display:none}} /* two fingers and the dot turn it; a phone keeps the room for the body */
body.simple #sheet:not([data-all]):not(:has(#editorAdvanced[open])) .editor-quick{grid-template-columns:repeat(4,minmax(0,1fr))}
body.simple #sheet:not([data-all]):not(:has(#editorAdvanced[open])) .editor-quick:has(#bLock[aria-pressed=true]){grid-template-columns:repeat(5,minmax(0,1fr))}
body.simple :is(#bodyPop,#share,#posePop):not([data-all]) .adv{display:none!important}
body.simple :is(#bodyPop,#share,#posePop)[data-all] .simple-more{display:none!important}
/* Match photos of me isn't good enough for someone new yet (Jake, 2026-12-29: "It doesn't really work"): only Show every tool, Find a tool and Show me bring it up */
body.simple #bodyPop:not([data-all=""]) #bodyPhotoBtn{display:none!important}
/* with a link to send, the file and paste way of asking for a yes waits under More ways to share */
body.simple #share:not([data-all]):has(#cLink:not([hidden])) .ask{display:none!important}
/* Layers is as tall as its list, so a body with two tattoos is not half hidden by an empty panel */
body.simple #layersDock.open:not(.selecting){bottom:auto;max-height:calc(100% - var(--below) - 16px - var(--kb,0px) - env(safe-area-inset-bottom,0px))}
body.simple #layersDock.open.with-sheet:not(.selecting){max-height:calc(100% - var(--below) - 24px - var(--kb,0px) - env(safe-area-inset-bottom,0px) - var(--sheet-h,0px))}
.i-dots::before{-webkit-mask-image:${icon('<circle cx="5" cy="12" r="1.6" fill="black"/><circle cx="12" cy="12" r="1.6" fill="black"/><circle cx="19" cy="12" r="1.6" fill="black"/>')};mask-image:${icon('<circle cx="5" cy="12" r="1.6" fill="black"/><circle cx="12" cy="12" r="1.6" fill="black"/><circle cx="19" cy="12" r="1.6" fill="black"/>')}}
.i-shield::before{-webkit-mask-image:${icon('<path d="M12 3l7 3v5.5c0 4.4-2.9 7.6-7 9.5-4.1-1.9-7-5.1-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.2 10"/>')};mask-image:${icon('<path d="M12 3l7 3v5.5c0 4.4-2.9 7.6-7 9.5-4.1-1.9-7-5.1-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.2 10"/>')}}
.sm-menu{position:fixed;top:var(--below);right:16px;z-index:5;display:flex;flex-direction:column;gap:2px;padding:6px;width:308px;max-width:calc(100vw - 16px);max-height:calc(100% - var(--below) - 16px);overflow-y:auto;overscroll-behavior:contain;transition:opacity .25s ease}
.sm-menu[hidden]{display:none}.sm-menu:not([hidden]){animation:ia-grow .24s cubic-bezier(.2,.95,.3,1.08);transform-origin:top center}
.sm-menu .btn{justify-content:flex-start;text-align:left;gap:12px;min-height:44px;flex:none;font-weight:500;border-color:transparent;background:transparent;border-radius:10px;padding:6px 12px}
.sm-menu .btn:has(small){min-height:56px}
.sm-menu .sm-tiles{flex:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:4px}.sm-menu .sm-tiles .btn{flex-direction:column;justify-content:center;text-align:center;gap:6px;min-height:66px;padding:8px 2px;font-size:12px;line-height:1.15;font-weight:600;background:var(--fill);border-radius:12px;white-space:normal}.sm-menu .sm-tiles .btn::before{width:22px;height:22px;color:var(--text)}
.sm-menu .btn::before{color:var(--muted);flex:none}.sm-menu .btn span{display:flex;flex-direction:column;gap:1px;min-width:0}.sm-menu .btn small{font-size:13px;font-weight:400;color:var(--muted);white-space:normal;line-height:1.25}
.sm-menu .sm-sep{flex:none;height:1px;background:var(--line);margin:4px 12px}
.sm-menu .btn[aria-pressed=true]::after{content:"✓";margin-left:auto;color:var(--stencil);font-weight:700}
@media (hover:hover){.sm-menu .btn:hover{background:var(--fill)}}
@media (prefers-reduced-motion:reduce){.sm-menu:not([hidden]){animation:none}}
body.hands-on .sm-menu{opacity:.08}
@media (min-width:700px){body:has(.sm-menu:not([hidden])) :is(#layersDock,#dock){visibility:hidden;pointer-events:none}}
@media (max-width:699px){body:has(.sm-menu:not([hidden])) :is(#layersDock,#dock){visibility:hidden;pointer-events:none}.sm-menu{right:8px}
/* a phone has no room for words beside the glyphs, so they go under them, as in a tab bar */
body.simple:not(.guiding) #top .toolbar{gap:1px;padding:3px 4px}
body.simple #top .toolbar .tb:not([hidden]){font-size:10.5px!important;font-weight:600;letter-spacing:0;flex-direction:column;gap:3px!important;width:50px!important;min-width:48px;min-height:48px;padding:0!important;justify-content:center;border-radius:12px}
body.simple #top .toolbar .tb[class*=" i-"]::before{width:21px;height:21px}body.simple #top .toolbar .tb-sep{margin:0 1px}body.simple #top .toolbar .btn.primary{margin-left:2px}}
`;

// o: { el, onLayout(), closePanels(), compare: [{ id, icon, title, sub, run, on? }], more: [...], onChange(on) }
export function createSimple(o) {
  const $ = (s) => document.querySelector(s), { el } = o;
  document.head.append(el('style', { text: CSS }));
  let on = false;
  const menus = [];
  const row = (it) => (it.node = el('button', { class: 'btn i-' + it.icon, type: 'button', id: it.id, 'aria-label': it.label || null, onclick: () => { close(); it.run(); } }, it.sub ? el('span', {}, el('b', { style: 'font-weight:500', text: it.title }), el('small', { text: it.sub })) : it.title));
  function menu(id, label, items, btn) {
    const m = el('div', { id, class: 'sm-menu glass', role: 'group', 'aria-label': label, 'data-scroll': '' }); m.hidden = true;
    for (const it of items) {
      if (it === '-') { m.append(el('div', { class: 'sm-sep', 'aria-hidden': 'true' })); continue; }
      if (Array.isArray(it)) { m.append(el('div', { class: 'sm-tiles', role: 'group', 'aria-label': 'See it' }, ...it.map(row))); continue; }
      m.append(row(it));
    }
    ($('#viewport') || document.body).append(m); menus.push({ m, btn, items: items.flat() }); return m;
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
  for (const [host, id, text] of [['#bodyPop', 'bodyMore', 'More body tools'], ['#share .modal', 'shareMore', 'More ways to share'], ['#posePop', 'poseMore', 'Every pose']]) {
    const b = el('button', { class: 'btn simple-only simple-more', id, type: 'button', style: 'width:100%;justify-content:center', text, onclick: () => { b.closest('#bodyPop,#share,#posePop').dataset.all = 'more'; } });
    const before = host === '#bodyPop' ? null : host === '#posePop' ? $('#poseList').nextElementSibling : $('#cRestore'); if (before) before.before(b); else $(host).append(b);
  }
  // the longer lists in Body and Share, behind their own button
  const ADV = '#plainBody,#measureMeBtn,#beardRow,#bodyHairRow,#hairPhotoBtn,#fitGroups,#eyeCols,#cMessage,#cShop,#cSheet,#cLabels,#cOnPhoto,#cSizes,#cPoses,#cMirror,#cSleeve,#cDistance,#cAging,#cBodyChange,#cSpin,#cSketch,#shMore,#poseList .pose-more';
  for (const n of document.querySelectorAll(ADV)) {
    if (/^(fitGroups|eyeCols)$/.test(n.id)) { n.closest('section').classList.add('adv'); continue; }
    if (n.id === 'cSketch') { const c = n.closest('.cards'); c.classList.add('adv'); c.previousElementSibling.classList.add('adv'); continue; }
    n.classList.add('adv'); if (/^(beardRow|bodyHairRow)$/.test(n.id)) n.previousElementSibling.classList.add('adv');
  }
  $('#bodyPhotoBtn')?.closest('section').classList.add('adv');
  for (const s of ['#cApprove', '#cAnswers']) $(s)?.closest('.cards').classList.add('ask'); $('#cApprove')?.closest('.cards').previousElementSibling.classList.add('ask');
  // size, the first thing anyone changes, is on the panel itself; Show every tool has it under More controls as before
  const quick = el('div', { id: 'quickSize', class: 'simple-only' }), sliders = ['#rSize', '#rTurn'].map((s) => $(s)?.closest('.lbl')).filter(Boolean), home = sliders[0]?.parentElement;
  $('#statusSeg')?.before(quick);
  // a locked tattoo keeps its Lock tile on the short panel, so it can be unlocked there; otherwise it sits in the second row
  const lockTile = $('#bLock'), lockNext = lockTile?.nextElementSibling;
  const seat = (now) => { if (lockTile) { if (now) $('#bCleanup')?.after(lockTile); else lockNext?.before(lockTile); } if (!home) return; if (now) quick.append(...sliders); else home.prepend(...sliders); };
  $('#bCleanup')?.before(el('button', { class: 'btn i-body', id: 'quickSpots', type: 'button', style: 'display:none', text: 'Other spots', onclick: () => $('#bSpots').click() }));
  const applies = () => on && !document.body.classList.contains('comment-only');
  function paint() {
    const now = applies(), was = document.body.classList.contains('simple');
    document.body.classList.toggle('simple', now); if (!now) close();
    if (now !== was || quick.childElementCount !== (now ? sliders.length : 0)) seat(now);
    if (now !== was) o.onLayout();
  }
  function set(v, keep = true) {
    on = !!v; for (const s of ['#top', '#sheet', '#bodyPop', '#share', '#posePop', '#layersDock']) { const n = $(s); if (n) delete n.dataset.all; }
    if (keep) try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* for this visit */ }
    paint(); o.onChange(on);
  }
  // Something points at a control this screen hides (Show me, Find a tool): its panel shows everything.
  function reveal(n) {
    if (!applies() || !n || n.getClientRects().length) return false;
    const r = n.closest('#top,#sheet,#bodyPop,#share,#posePop,#layersDock'); if (!r || r.dataset.all === '') return false;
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
