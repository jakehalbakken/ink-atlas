// The stencil sheet (2026-12-29, Jake bought a Phomemo stencil printer: "set up a tattoo on a sheet for a
// stencil printer (to see how it prints, look at it where it is on the body, and see how it's sized
// up right and proportionately and all that stuff)"). Real paper beside the live body: the tattoo's
// stencil lies on the sheet at the size it has on the body, moved and turned with a finger, and the same
// lines show on the skin. Changing the size changes both. Nothing is ever shrunk to fit: what would be
// cut off is said, with Turn it or Print on 2 sheets. Lines come from stencil.js, the maths from
// sheet-layout.js, the PDF from pdf-writer.js. Only the Size slider changes the project (one undo step, the
// same slider as the tattoo's own panel); the paper, printer and line choices are kept per device in
// localStorage ia-stencil-sheet, and where things sit on the paper only while the screen is open.
import * as L from './sheet-layout.js';
import { thickenLines, lineBounds, stencilInk, pngWithDpi } from './stencil.js';
import { PdfPage, buildPdf, deflateBrowser } from './pdf-writer.js';
import './slider.js';

const KEY = 'ia-stencil-sheet', FILE_DPI = 300, INK = [62, 44, 116], IN = 25.4;
const FAT = 0.4; // mm the Line weight slider adds to each side of a line at its top end

const CSS = `
#stencilSheet{position:fixed;left:0;right:0;bottom:0;height:min(64%,800px);z-index:5;display:flex;flex-direction:column;background:var(--surface-solid);color:var(--text);border-top:1px solid var(--line);border-radius:var(--r-lg) var(--r-lg) 0 0;box-shadow:var(--shadow);padding-bottom:env(safe-area-inset-bottom);overscroll-behavior:none;animation:ia-rise .25s cubic-bezier(.2,.9,.25,1.04)}
#stencilSheet[hidden],#stencilSheet [hidden]{display:none!important}
@media (orientation:landscape) and (min-width:960px){#stencilSheet{left:auto;top:var(--below,64px);height:auto;width:min(62vw,880px);border-radius:var(--r-lg) 0 0 0;border-left:1px solid var(--line)}}
@media (max-width:699px){#stencilSheet{height:min(74%,800px)}}
@media (prefers-reduced-motion:reduce){#stencilSheet{animation:none}}
#stencilSheet header{flex:none;display:flex;align-items:center;gap:10px;padding:10px 12px 8px 18px}
#stencilSheet header h2{flex:1;min-width:0;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ssMain{flex:1;min-height:0;display:flex}
#ssPaper{position:relative;flex:1 1 0;min-width:0;margin:0 0 12px 12px;border-radius:var(--r-md);overflow:hidden;background:var(--fill-soft);touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
#ssCanvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;outline-offset:-3px}
#ssView{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);grid-template-columns:1fr 1fr;width:216px;background:var(--surface-solid)!important;box-shadow:0 2px 10px rgba(0,0,0,.25)}
#ssPages{position:absolute;left:50%;top:8px;transform:translateX(-50%);display:flex;align-items:center;gap:4px;background:var(--surface-solid);border-radius:var(--r-md);box-shadow:0 2px 10px rgba(0,0,0,.25);font-size:14px;font-weight:600;white-space:nowrap}
#ssPages .btn{width:44px;padding:0;border-color:transparent;background:transparent}
#ssSide{flex:0 0 312px;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:0 12px 12px;display:flex;flex-direction:column;gap:12px}
#ssSide>*{flex:none}
#ssSay{padding:11px 13px;border-radius:var(--r-md);background:var(--fill-soft);font-size:14px;line-height:1.38;display:flex;flex-direction:column;gap:8px}
#ssSay p{margin:0}#ssSay p b{font-weight:650}#ssSay .sub{color:var(--muted);font-size:13px}
#ssSay.off{background:color-mix(in srgb,var(--danger-fill) 14%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--danger-fill) 55%,transparent)}
#ssSay .row{display:flex;gap:8px;flex-wrap:wrap}#ssSay .row .btn{flex:1 1 auto}
#ssTools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
#ssTools .btn{flex-direction:column;gap:5px;min-height:60px;padding:7px 2px;font-size:12px;line-height:1.1;font-weight:600}
#ssAdd{display:flex;flex-direction:column;border-radius:var(--r-md);background:var(--fill-soft);overflow:hidden}
#ssAdd .btn{justify-content:flex-start;gap:12px;min-height:52px;border:0;border-radius:0;background:transparent;text-align:left;font-weight:500;padding:4px 12px}
#ssAdd .btn+.btn{border-top:1px solid var(--line)}
#ssAdd img{flex:none;width:40px;height:40px;object-fit:contain;border-radius:8px;background:#f4f1ec}#ssAdd span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stencilSheet .seg.two{grid-template-columns:1fr 1fr}
#ssPaperSeg .btn{padding:0 4px;font-size:14px}
#ssSide details{border-radius:var(--r-md);background:var(--fill-soft);padding:0 13px}
#ssSide summary{min-height:48px;display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none;font-weight:600;font-size:15px;-webkit-tap-highlight-color:transparent}
#ssSide summary::-webkit-details-marker{display:none}
#ssSide summary span{flex:1;text-align:right;font-weight:400;font-size:13px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ssSide summary::after{content:"";margin-left:auto;flex:none;width:8px;height:8px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:translateY(-2px) rotate(45deg)}
#ssSide details[open]>summary::after{transform:translateY(2px) rotate(-135deg)}
#ssSide .in{display:flex;flex-direction:column;gap:12px;padding:2px 0 14px}
#ssSide .line{display:flex;align-items:center;gap:8px;min-height:44px;font-size:15px}#ssSide .line>span{flex:1}
#ssSide #ssWhere{font-size:13px;margin:6px 2px 0}
#ssSide .line .btn.step{width:44px;padding:0;font-size:20px}#ssSide .line output{min-width:58px;text-align:center;font-variant-numeric:tabular-nums;font-weight:600}
#ssSide label.line{cursor:pointer}#ssSide label.line input{width:22px;height:22px;accent-color:var(--accent-fill)}
#ssSide p,#ssSide ol{margin:0;font-size:14px;line-height:1.42;color:var(--muted)}#ssSide ol{padding-left:20px;display:flex;flex-direction:column;gap:8px}#ssSide #ssSay p{color:var(--text)}#ssSide #ssSay .sub{color:var(--muted)}
#ssFoot{flex:none;display:flex;gap:8px;padding:0 12px 12px}#ssFoot .btn.primary{flex:1}
@media (max-width:699px){#ssMain{flex-direction:column;overflow-y:auto;overscroll-behavior:contain;gap:10px}#ssPaper{flex:0 0 min(50vh,360px);margin:0 12px}#ssSide{flex:none;overflow:visible}}
`;

export function createStencilSheet(C) {
  const doc = document, el = C.el, head = doc.createElement('style'); head.textContent = CSS; doc.head.append(head);
  const ui = { open: false, items: [], sel: null, split: false, page: 0, view: 'fit', look: 'stencil', add: false, panX: 0, panY: 0, gest: null, h: false, v: false };
  let setup = L.cleanSetup(readSetup()), root, cv, src = new Map(), run = 0, traceTimer = 0, fileTimer = 0, fileRun = 0, files = null, dots = null, dotsTimer = 0, raf = 0, pad = null, keyNo = 0, lastSizes = '', failed = null;
  function readSetup() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(setup)); } catch { /* for this visit */ } }
  const mm = () => { try { return localStorage.getItem('ia-units') === 'mm'; } catch { return false; } };
  const len = (v) => (mm() ? `${Math.round(v)} mm` : `${(v / IN).toFixed(1)} in`);
  const by = (w, h) => (mm() ? `${Math.round(w)} × ${Math.round(h)} mm` : `${(w / IN).toFixed(1)} × ${(h / IN).toFixed(1)} in`);
  const $ = (s) => root.querySelector(s);
  const active = () => ui.items.find((i) => i.key === ui.sel) || ui.items[0] || null;
  const nameOf = (id) => (C.tattoo(id) || {}).name || 'This tattoo';
  // a piece with its real size now and where its lines are in its picture
  const full = (it) => { const z = C.sizeOf(it.id), s = src.get(it.id); return { ...it, w: z.w, h: z.h, ink: (s && s.ink) || [0, 0, 1, 1] }; };
  // The size said here is the size of the lines, edge to edge as they stand on the body: what a ruler reads
  // on the print. The tattoo's own panel goes by the whole picture, empty edges and all, so it can say more.
  const inkSize = (f) => ({ w: f.w * (f.ink[2] - f.ink[0]), h: f.h * (f.ink[3] - f.ink[1]) });
  const area = () => L.usable(setup);
  const wrap360 = (d) => ((d % 360) + 360) % 360;

  /* ---------- the screen ---------- */
  function build() {
    const btn = (id, cls, text, fn, more = {}) => el('button', { class: 'btn ' + cls, type: 'button', id, text, onclick: fn, ...more });
    const seg = (id, label, opts, fn, cls = 'two') => el('div', { class: 'seg ' + cls, id, role: 'group', 'aria-label': label }, ...opts.map(([k, t]) => el('button', { class: 'btn', type: 'button', 'data-k': k, text: t, onclick: () => fn(k) })));
    const slide = (id, words, value, label) => el('div', { class: 'lbl' }, words, el('ink-slider', { id, min: '0', max: '100', value: String(value), origin: '0', 'aria-label': label }));
    const step = (id, words, fn) => el('div', { class: 'line' }, el('span', { text: words }), btn(id + 'Less', 'step', '−', () => fn(-1), { 'aria-label': words + ': less' }), el('output', { id }), btn(id + 'More', 'step', '+', () => fn(1), { 'aria-label': words + ': more' }));
    const tick = (id, words, on, fn) => { const n = el('input', { id, type: 'checkbox' }); n.checked = on; n.addEventListener('change', () => fn(n.checked)); return el('label', { class: 'line' }, el('span', { text: words }), n); };
    const typed = (id, words, fn) => el('div', { class: 'line' }, el('span', { text: words }), el('button', { class: 'mval', type: 'button', id, onclick: fn }));
    root = el('section', { id: 'stencilSheet', role: 'dialog', 'aria-label': 'Stencil sheet' },
      el('header', {}, el('h2', { text: 'Stencil sheet' }), btn('ssDone', '', 'Done', close)),
      el('div', { id: 'ssMain' },
        el('div', { id: 'ssPaper' }, el('canvas', { id: 'ssCanvas', tabindex: '0', role: 'img', 'aria-label': 'The sheet' }),
          el('div', { id: 'ssPages', hidden: '' }, btn('ssPrev', '', '‹', () => turnPage(-1), { 'aria-label': 'Sheet before' }), el('span', { id: 'ssPageNo' }), btn('ssNext', '', '›', () => turnPage(1), { 'aria-label': 'Next sheet' })),
          seg('ssView', 'How big the sheet shows', [['fit', 'Whole sheet'], ['real', 'Real size']], (k) => { ui.view = k; ui.panX = ui.panY = 0; if (k === 'real') { const f = active() && L.boxOf(full(active()), setup.mirror), p = L.sheetOf(setup); if (f) { ui.panX = f.x + f.w / 2 - p.w / 2; ui.panY = f.y + f.h / 2 - p.h / 2; } } show(); })),
        el('div', { id: 'ssSide', 'data-scroll': '' },
          el('div', { id: 'ssSay', role: 'status' }),
          el('div', { class: 'lbl', id: 'ssSizeLbl' }, el('span', { class: 'lbl-row' }, el('span', { text: 'Size on you and on paper' }), el('span', { class: 'val', id: 'ssSizeVal' })), el('ink-slider', { id: 'ssSize', min: '0', max: '1000', step: '1', value: '500', 'aria-label': 'Size on you and on paper' })),
          el('div', { id: 'ssTools', role: 'group', 'aria-label': 'On the sheet' }, btn('ssTurn', 'i-redo', 'Turn', () => turnBy(90)), btn('ssCenter', 'i-align', 'Center', centre), btn('ssMore', 'i-plus', 'Add', () => { ui.add = !ui.add; show(); }, { 'aria-expanded': 'false', 'aria-controls': 'ssAdd' }), btn('ssOff', 'i-trash', 'Take off', takeOff)),
          el('div', { id: 'ssAdd', hidden: '', role: 'group', 'aria-label': 'Add to the sheet' }),
          el('div', { class: 'lbl' }, 'On the body', seg('ssLook', 'On the body', [['stencil', 'Stencil'], ['art', 'Tattoo']], (k) => { ui.look = k; lookOnBody(); show(); }), el('p', { id: 'ssWhere' })),
          slide('ssDetail', 'Detail: bold lines to fine shading', Math.round(setup.detail * 100), 'Detail'),
          slide('ssWeight', 'Line weight: as drawn to heavy', Math.round(setup.weight * 100), 'Line weight'),
          el('details', { id: 'ssSetup' }, el('summary', {}, 'Paper', el('span', { id: 'ssSetupIs' })), el('div', { class: 'in' },
            seg('ssPaperSeg', 'Paper size', L.SHEET_ORDER.map((k) => [k, L.SHEETS[k].name]), pickPaper, 'four'),
            el('p', { id: 'ssPaperIs' }),
            el('div', { id: 'ssOwn', class: 'in', style: 'padding:0;gap:4px' }, typed('ssOwnW', 'Width', () => typeOwn('w')), typed('ssOwnH', 'Height', () => typeOwn('h'))),
            step('ssEdge', 'Keep clear of the edges', (d) => { setup.edge = Math.min(25, Math.max(0, setup.edge + d)); changed(); }),
            tick('ssMirror', 'Mirror it for the skin', setup.mirror, (on) => { setup.mirror = on; changed(); }),
            el('p', { id: 'ssMirrorIs' }),
            tick('ssRuler', 'Print a ruler to measure', setup.ruler, (on) => { setup.ruler = on; changed(); }))),
          el('details', { id: 'ssCheck' }, el('summary', {}, 'Check the printed size', el('span', { id: 'ssCheckIs' })), el('div', { class: 'in' },
            el('p', { id: 'ssCheckHow' }), btn('ssCheckPrint', '', 'Print the size check', printCheck),
            typed('ssGotX', 'Line across measures', () => typeGot('kx')), typed('ssGotY', 'Line down measures', () => typeGot('ky')),
            el('p', { id: 'ssCheckSay' }), btn('ssCheckReset', 'quiet', 'Forget these measurements', () => { delete setup.cal[setup.paper]; delete got[setup.paper]; changed(); C.toast('Printing at plain real size again.'); }))),
          el('details', { id: 'ssHow' }, el('summary', {}, 'Printing on a Phomemo'), el('div', { class: 'in' }, el('ol', { id: 'ssSteps' }))))),
      el('div', { id: 'ssFoot' }, btn('ssPicture', '', 'Save as a picture', () => save('png')), btn('ssPrint', 'primary i-print', 'Print', () => save('pdf'))));
    root.hidden = true; C.host.append(root); cv = $('#ssCanvas');
    $('#ssDetail').addEventListener('input', () => { setup.detail = $('#ssDetail').value / 100; soonTrace(200); }); $('#ssWeight').addEventListener('input', () => { setup.weight = $('#ssWeight').value / 100; soonTrace(200); });
    for (const s of ['#ssDetail', '#ssWeight']) $(s).addEventListener('change', keep);
    // the Size slider works on the piece picked on the sheet, the same way the tattoo's own slider does
    $('#ssSize').addEventListener('pointerdown', () => { const a = active(); if (a) C.select(a.id); }, true); $('#ssSize').addEventListener('keydown', () => { const a = active(); if (a) C.select(a.id); }, true);
    C.bindSize($('#ssSize'));
    new ResizeObserver(() => { if (ui.open) paint(); }).observe($('#ssPaper'));
    // turned on its side or back, the body beside the sheet is framed again
    let turned = 0, across = innerWidth > innerHeight; addEventListener('resize', () => { clearTimeout(turned); turned = setTimeout(() => { const now = innerWidth > innerHeight; if (now === across) return; across = now; if (ui.open && active()) C.focus(active().id); }, 450); });
    bindPaper();
  }
  const pressed = (id, k) => { for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset.k === k)); };

  /* ---------- opening, closing, following the project ---------- */
  function open(id) {
    const t = C.tattoo(id); if (!t) return false;
    if (!root) build();
    C.closePanels(); C.select(id);
    Object.assign(ui, { open: true, items: [{ key: ++keyNo, id, x: 0, y: 0, deg: 0, fresh: true }], sel: keyNo, split: false, page: 0, view: 'fit', add: false, panX: 0, panY: 0 });
    root.hidden = false; $('#ssSide').scrollTop = 0; for (const d of root.querySelectorAll('details')) d.open = false;
    C.onLayout(); show(); trace(); C.focus(id); C.markTried('stencilSheet');
    return true;
  }
  function close() {
    if (!ui.open) return; ui.open = false; closePad(); root.hidden = true; run++; fileRun++; clearTimeout(traceTimer); clearTimeout(fileTimer); clearTimeout(dotsTimer);
    // nothing is kept once it closes: each stencil can be 24 MB of picture
    C.setLook(null); for (const s of src.values()) if (s.canvas) s.canvas.width = s.canvas.height = 0; src.clear(); dropDots(); files = null; cv.width = cv.height = 0; ui.items = [];
    C.onLayout();
  }
  // the project changed (a size, an undo, a tattoo removed): the sheet follows it
  function refresh() {
    if (!ui.open) return;
    const n = ui.items.length; ui.items = ui.items.filter((i) => C.tattoo(i.id)); if (!ui.items.some((i) => i.key === ui.sel)) ui.sel = ui.items.length ? ui.items[0].key : null;
    if (n !== ui.items.length) ui.split = false;
    lastSizes = sizes(); show(); soonTrace(60);
  }
  const sizes = () => ui.items.map((i) => { const z = C.sizeOf(i.id); return z.w.toFixed(3) + 'x' + z.h.toFixed(3); }).join();
  // while a finger sizes the tattoo on the body, the paper keeps up with the lines it has
  function follow() { if (!ui.open) return; if (!ui.items.every((i) => C.tattoo(i.id))) { refresh(); return; } const s = sizes(); if (s === lastSizes) return; lastSizes = s; show(); soonTrace(260); }
  function changed() { keep(); if (!L.SHEETS[setup.paper]) setup.paper = 'letter'; ui.page = 0; show(); soonFiles(); }

  /* ---------- the lines ---------- */
  const keyOf = (id) => { const z = C.sizeOf(id); return [C.artKey(id), z.w.toFixed(1), setup.detail, setup.weight].join('|'); };
  function soonTrace(ms) { files = null; fileRun++; ready(); clearTimeout(traceTimer); traceTimer = setTimeout(trace, ms); }
  async function trace() {
    const mine = ++run; clearTimeout(traceTimer); show();
    for (const id of [...new Set(ui.items.map((i) => i.id))]) {
      const k = keyOf(id); if (src.get(id) && src.get(id).key === k) continue;
      await new Promise((r) => setTimeout(r, 20)); if (mine !== run || !ui.open) return;
      let s = null; try { s = await C.stencil(id, setup.detail); } catch { s = null; } if (mine !== run || !ui.open) { return; }
      const was = src.get(id), next = { key: k, canvas: null, ink: null, soft: null, lost: !s };
      if (s) {
        const lines = thickenLines(s.lines, s.w, s.h, setup.weight * FAT / IN * s.dpi); next.ink = lineBounds(lines, s.w, s.h); next.soft = s.soft;
        if (next.ink) { const c = doc.createElement('canvas'); c.width = s.w; c.height = s.h; c.getContext('2d').putImageData(new ImageData(stencilInk(lines, s.w, s.h, INK), s.w, s.h), 0, 0); next.canvas = c; }
      }
      src.set(id, next); if (was && was.canvas) was.canvas.width = was.canvas.height = 0;
      settle(id); lookOnBody(); show();
    }
    for (const id of [...src.keys()]) if (!ui.items.some((i) => i.id === id)) { const s = src.get(id); if (s.canvas) s.canvas.width = s.canvas.height = 0; src.delete(id); }
    lookOnBody(); show(); soonFiles();
  }
  const tracing = () => ui.items.some((i) => !src.get(i.id) || src.get(i.id).key !== keyOf(i.id));
  // the first time a piece's lines are known it is put in the middle, turned if only that fits
  function settle(id) {
    for (const it of ui.items) if (it.id === id && it.fresh) {
      it.fresh = false; const a = area();
      if (L.canFit(full(it), a, setup.mirror) === 'turned') { it.deg = wrap360(it.deg + 90); it.turned = true; }
      Object.assign(it, L.centred(full(it), a, setup.mirror));
    }
  }
  function lookOnBody() {
    if (!ui.open) return;
    const m = new Map(); if (ui.look === 'stencil') for (const i of ui.items) { const s = src.get(i.id); if (s && s.canvas) m.set(i.id, { c: s.canvas, k: s.key }); }
    C.setLook(m.size ? m : null);
  }

  /* ---------- moving things about ---------- */
  function moved() { ui.page = 0; show(); soonFiles(); }
  function turnBy(d) { const it = active(); if (!it) return; if (ui.split) ui.split = false; it.deg = wrap360(Math.round(it.deg / 90) * 90 + d); const f = full(it); if (L.fitsAt(f, area(), setup.mirror, it.deg)) Object.assign(it, L.moveIn(f, area(), setup.mirror)); moved(); }
  function centre() { const it = active(); if (!it) return; Object.assign(it, L.centred(full(it), area(), setup.mirror)); moved(); }
  function takeOff() { const it = active(); if (!it || ui.items.length < 2) return; ui.items = ui.items.filter((i) => i !== it); ui.sel = ui.items[0].key; C.select(ui.items[0].id); moved(); trace(); }
  async function add(id) {
    ui.add = false; ui.split = false; show();
    const it = { key: ++keyNo, id, x: 0, y: 0, deg: 0 }; ui.items.push(it); await trace(); if (!ui.open || !ui.items.includes(it)) return;
    const others = ui.items.filter((i) => i !== it).map(full), a = area(); let r = L.findRoom(full(it), others, a, setup.mirror);
    if (!r) { const all = L.arrange(ui.items.map(full), a, setup.mirror); if (all) { ui.items.forEach((i, n) => Object.assign(i, all[n])); r = all[ui.items.indexOf(it)]; } }
    if (!r) { ui.items = ui.items.filter((i) => i !== it); show(); lookOnBody(); C.toast(`There is no room left for ${nameOf(id)} on this sheet at its real size. Print this one, then set up another.`); soonFiles(); return; }
    Object.assign(it, r); ui.sel = it.key; C.select(id); lookOnBody(); moved();
  }
  function pickPaper(k) { setup.paper = k; ui.split = false; const a = area(); for (const it of ui.items) { const f = full(it); if (ui.items.length === 1) { const c = L.canFit(f, a, setup.mirror); if (c === 'turned') it.deg = wrap360(it.deg + 90); Object.assign(it, L.centred(full(it), a, setup.mirror)); } else Object.assign(it, L.moveIn(f, a, setup.mirror)); } changed(); }
  function split() { const it = active(); if (!it) return; const s = L.splitOver(full(it), area(), setup.mirror); if (!s) { C.toast('This paper is too small to split it over.'); return; } ui.split = true; ui.page = 0; it.x = L.sheetOf(setup).w / 2; it.y = L.sheetOf(setup).h / 2; show(); soonFiles(); }
  const splitPlan = () => (ui.split && active() ? L.splitOver(full(active()), area(), setup.mirror) : null);
  function turnPage(d) { const s = splitPlan(); if (!s) return; ui.page = Math.min(s.pages.length - 1, Math.max(0, ui.page + d)); show(); }

  // What one sheet holds: the pieces where they go, what part may be drawn, joins and the ruler.
  function pages() {
    const s = splitPlan(), a = area();
    const ruler = (boxes) => (setup.ruler ? L.rulerSpot(boxes, a, mm() ? 50 : 50.8) : null);
    if (s) { const f = full(active()); return s.pages.map((p) => ({ put: [{ ...f, x: p.x, y: p.y, deg: p.deg }], clip: p.clip, joins: p.joins, ruler: ruler([{ x: p.clip.x - 6, y: p.clip.y - 6, w: p.clip.w + 12, h: p.clip.h + 12 }]) })); }
    const put = ui.items.map(full); return [{ put, clip: null, joins: [], ruler: ruler(put.map((f) => L.boxOf(f, setup.mirror))) }];
  }

  /* ---------- drawing a sheet, in mm ---------- */
  function drawPieces(g, pg) {
    g.save(); if (pg.clip) { g.beginPath(); g.rect(pg.clip.x, pg.clip.y, pg.clip.w, pg.clip.h); g.clip(); }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (const f of pg.put) { const s = src.get(f.id); if (!s || !s.canvas || !s.canvas.width) continue; g.save(); g.translate(f.x, f.y); g.rotate(f.deg * Math.PI / 180); if (setup.mirror) g.scale(-1, 1); g.drawImage(s.canvas, -f.w / 2, -f.h / 2, f.w, f.h); g.restore(); }
    g.restore();
  }
  function drawMarks(g, pg, ink) {
    g.save(); g.strokeStyle = g.fillStyle = ink; g.lineWidth = 0.35; g.lineCap = 'butt';
    const line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    pg.joins.forEach((j) => { const c = pg.clip; for (const e of [-3, 3]) { const [x, y] = j.axis === 'x' ? [j.at, e < 0 ? c.y + e : c.y + c.h + e] : [e < 0 ? c.x + e : c.x + c.w + e, j.at]; line(x - 2.2, y, x + 2.2, y); line(x, y - 2.2, x, y + 2.2); } });
    const r = pg.ruler; if (r) {
      const whole = mm() ? 5 : 2, unit = mm() ? 10 : IN, parts = mm() ? 1 : 4, n = whole * parts, words = mm() ? '50 mm' : '2 in';
      const bar = (b, up) => { // the bar on the outer edge with its ticks pointing in, end to end exactly 2 in
        const base = up ? (r.right ? b.x + b.w : b.x) : r.bottom ? b.y + b.h : b.y, dir = up ? (r.right ? -1 : 1) : r.bottom ? -1 : 1;
        const at = (v, d) => (up ? [base + dir * d, b.y + v] : [b.x + v, base + dir * d]);
        line(...at(0, 0.175), ...at(unit * whole, 0.175));
        for (let i = 0; i <= n; i++) { const v = i * unit / parts + (i === 0 ? 0.175 : i === n ? -0.175 : 0), d = i === 0 || i === n ? 4 : i % parts ? 1.6 : 2.8; line(...at(v, 0), ...at(v, d)); }
        if (!up) { g.font = '600 3.4px Helvetica,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(words, b.x + b.w / 2 + (mm() ? 5 : 6), base + dir * 5.4); }
      };
      bar(r.flat, false); if (r.up) bar(r.up, true);
    }
    g.restore();
  }
  // One sheet as the printer gets it: pure black dots on white at `dpi`. The correction from the size
  // check goes in here, about the middle of the sheet, so the paper that comes out is the one on screen.
  function dotSheet(draw, dpi, corr) {
    const p = L.sheetOf(setup), most = Math.min(1, Math.sqrt(16e6 / (p.w * p.h / IN / IN * dpi * dpi))), d = dpi * most, W = Math.round(p.w / IN * d), H = Math.round(p.h / IN * d);
    const c = doc.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
    g.scale(W / p.w, H / p.h); if (corr) { g.translate(p.w / 2, p.h / 2); g.scale(corr.kx, corr.ky); g.translate(-p.w / 2, -p.h / 2); }
    draw(g); return { c, g, W, H, dpi: d, page: p };
  }
  function blacken(S, grey) { // half covered or more prints
    const im = S.g.getImageData(0, 0, S.W, S.H), d = im.data, out = grey ? new Uint8Array(S.W * S.H) : null; let black = 0;
    for (let p = 0, o = 0; o < d.length; p++, o += 4) { const on = d[o + 3] >= 128; if (on) black++; const v = on ? 0 : 255; if (out) out[p] = v; d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255; }
    S.g.setTransform(1, 0, 0, 1, 0, 0); S.g.putImageData(im, 0, 0); S.grey = out; S.black = black; return S;
  }

  /* ---------- the files, made ahead so a tap hands them straight to the share sheet ---------- */
  const usableNow = () => ui.items.length && !tracing() && ui.items.some((i) => src.get(i.id).canvas);
  function ready() { if (!root) return; $('#ssPrint').disabled = $('#ssPicture').disabled = !files; $('#ssPrint').textContent = files || !usableNow() ? printWords() : 'Getting it ready'; }
  const printWords = () => { const s = splitPlan(); return s && s.pages.length > 1 ? `Print ${s.pages.length} sheets` : 'Print'; };
  function soonFiles() { files = null; const mine = ++fileRun; ready(); clearTimeout(fileTimer); if (usableNow()) fileTimer = setTimeout(() => makeFiles(mine), 500); }
  async function toPdf(sheets, title) {
    const images = {}, pg = sheets.map((S, i) => { images['S' + i] = { w: S.W, h: S.H, channels: 1, data: S.grey }; return new PdfPage(S.page.w, S.page.h).image('S' + i, 0, 0, S.page.w, S.page.h); });
    return new Blob([await buildPdf(pg, images, { deflate: C.deflate || deflateBrowser, title, subject: 'Print at 100% / Actual size' })], { type: 'application/pdf' });
  }
  async function makeFiles(mine) {
    if (!ui.open || ui.gest) return; failed = null;
    try {
      const list = pages(), corr = L.correctionOf(setup), sheets = []; let png = null;
      for (const pg of list) {
        const S = blacken(dotSheet((g) => { drawPieces(g, pg); drawMarks(g, pg, '#000'); }, FILE_DPI, corr), true); sheets.push(S);
        if (list.length === 1) { const b = await new Promise((r) => S.c.toBlob(r, 'image/png')); if (mine !== fileRun) return; png = new Blob([pngWithDpi(new Uint8Array(await b.arrayBuffer()), S.dpi)], { type: 'image/png' }); }
        S.c.width = S.c.height = 0; await new Promise((r) => setTimeout(r, 0)); if (mine !== fileRun) return;
      }
      const base = nameOf(active().id).replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'tattoo', pdf = await toPdf(sheets, 'Stencil sheet'); if (mine !== fileRun) return;
      files = { pdf, png, base, sheets: sheets.map((S) => ({ W: S.W, H: S.H, dpi: S.dpi, black: S.black, page: S.page })) };
      window.__lastSheet = { ...files, pages: list.length, setup: JSON.parse(JSON.stringify(setup)), put: list.map((p) => p.put.map((f) => ({ id: f.id, w: f.w, h: f.h, x: f.x, y: f.y, deg: f.deg, ink: f.ink }))), rulers: list.map((p) => p.ruler) };
    } catch (e) { if (mine !== fileRun) return; failed = e; }
    ready(); if (failed) C.toast('The sheet could not be made just now. Try it once more.');
    $('#ssPicture').hidden = !!files && !files.png;
  }
  async function save(kind) {
    if (!files || !files[kind]) return; const f = files;
    await C.saveFile(`${f.base}-stencil-sheet.${kind}`, f[kind]);
  }

  /* ---------- the size check ---------- */
  const got = {}; // what was typed, per paper, for this visit
  function drawCheck(g, p, lines) {
    const e = Math.max(setup.edge, 3), small = p.w < 120, X = e + 9, Y = e + (small ? 12 : 15), u = IN, f = (s, w = 400) => { g.font = `${w} ${s}px Helvetica,Arial,sans-serif`; };
    g.strokeStyle = g.fillStyle = '#000'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const line = (x1, y1, x2, y2, w = 0.4) => { g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    f(small ? 3 : 4.6, 700); g.fillText('Size check', X, e + (small ? 5 : 7)); f(small ? 2.4 : 3.3); g.fillText('Print at 100%. Measure both lines, end to end.', X + (small ? 20 : 30), e + (small ? 5 : 7));
    const words = (n) => (mm() ? `${(n * IN).toFixed(1)} mm` : `${n} in`);
    line(X, Y, X + lines.across * u, Y); for (let i = 0; i <= lines.across * 4; i++) { const x = X + i * u / 4 + (i === 0 ? 0.2 : i === lines.across * 4 ? -0.2 : 0); line(x, Y, x, Y + (i % 4 ? 2 : i % (lines.across * 4) ? 4 : 6)); }
    line(X, Y, X, Y + lines.down * u); for (let i = 0; i <= lines.down * 4; i++) { const y = Y + i * u / 4 + (i === 0 ? 0.2 : i === lines.down * 4 ? -0.2 : 0); line(X, y, X + (i % 4 ? 2 : i % (lines.down * 4) ? 4 : 6), y); }
    f(small ? 3 : 4, 700); g.fillText(`Across: ${words(lines.across)}`, X + 9, Y + (small ? 10 : 12)); g.save(); g.translate(X + (small ? 10 : 12), Y + lines.down * u - 2); g.rotate(-Math.PI / 2); g.fillText(`Down: ${words(lines.down)}`, 0, 0); g.restore();
    // which way round it comes out, set the way the stencils are now
    const rx = X + (small ? 26 : 46), ry = Y + (small ? 34 : 56), rs = small ? 18 : 34; g.save(); g.translate(rx, ry); if (setup.mirror) g.scale(-1, 1); f(rs, 700); g.textAlign = 'center'; g.fillText('R', 0, 0); g.restore();
    f(small ? 2.4 : 3.3); g.textAlign = 'left'; const tx = rx + (small ? 9 : 18); g.fillText('Press this on your skin.', tx, ry - (small ? 5 : 9)); g.fillText('The R should read', tx, ry - (small ? 1.6 : 4.4)); g.fillText('the right way around.', tx, ry + (small ? 1.8 : 0.2));
    // the finest line it can hold
    const ly = ry + (small ? 9 : 20), lx = X + (small ? 15 : 28); g.fillText('The finest line that comes out whole:', lx, ly); [0.15, 0.25, 0.4, 0.6, 0.8].forEach((w, i) => { const y = ly + (i + 1) * (small ? 4.4 : 7); line(lx, y, lx + (small ? 30 : 70), y, w); g.fillText(`${w} mm`, lx + (small ? 32 : 74), y + 1); });
    if (!small) { g.fillText('The steps at each edge are 1 mm apart, starting at the edge.', lx, ly + 48); g.fillText('Count the ones that are missing: that is how far in the printer reaches.', lx, ly + 53); }
    // how close to each edge it prints: a step a millimetre, in from the paper's edge
    const n = 10, st = small ? 2.4 : 3.4; f(small ? 1.9 : 2.5); g.textAlign = 'center';
    for (let i = 0; i < n; i++) { const at = (i - n / 2) * st; for (const [x, y, dx, dy] of [[p.w / 2 + at, i, st * 0.8, 0], [p.w / 2 + at, p.h - i, st * 0.8, 0], [i, p.h * 0.72 + at, 0, st * 0.8], [p.w - i, p.h * 0.72 + at, 0, st * 0.8]]) line(x, y, x + dx, y + dy, 0.35); }
  }
  function checkWords() { const l = L.checkLines(setup); return mm() ? [`${(l.across * IN).toFixed(1)} mm`, `${(l.down * IN).toFixed(1)} mm`] : [`${l.across} in`, `${l.down} in`]; }
  async function printCheck() {
    const b = $('#ssCheckPrint'); if (b.disabled) return; b.disabled = true;
    try { const p = L.sheetOf(setup), S = blacken(dotSheet((g) => drawCheck(g, p, L.checkLines(setup)), FILE_DPI, null), true); S.c.width = S.c.height = 0; const pdf = await toPdf([S], 'Size check'); window.__lastCheck = { pdf, W: S.W, H: S.H, grey: S.grey, lines: L.checkLines(setup), page: p }; await C.saveFile('size-check.pdf', pdf); }
    catch { C.toast('The size check could not be made just now. Try it once more.'); } finally { b.disabled = false; }
  }
  function closePad() { if (pad) { const q = pad; pad = null; q.close(); } }
  function type(title, hint, inches, then) { closePad(); pad = C.openPad({ title, hint, inches, unit: mm() ? 'cm' : 'in', host: C.host, place: placePad, onDone: (v) => { pad = null; if (v) then(v); }, onCancel: () => { pad = null; } }); pad.el.id = 'sheetPad'; }
  function placePad(n) { const r = root.getBoundingClientRect(), s = $('#ssSide').getBoundingClientRect(), w = Math.min(320, innerWidth - 24); n.style.width = w + 'px'; n.style.left = Math.max(8, Math.min(innerWidth - w - 8, s.left - w - 12 > 8 ? s.left - w - 12 : (r.left + r.right) / 2 - w / 2)) + 'px'; n.style.bottom = Math.max(12, innerHeight - r.bottom + 12) + 'px'; n.style.zIndex = 9; }
  function typeOwn(k) { type(k === 'w' ? 'Paper width' : 'Paper height', 'Measure the sheet itself.', setup.custom[k] / IN, (v) => { const m = v * IN, hi = k === 'w' ? 450 : 600; if (m < 40 || m > hi) { C.toast('Type the size of the paper, from 1.6 in up.'); return; } setup.custom[k] = m; delete setup.cal.custom; pickPaper('custom'); }); }
  function typeGot(k) {
    const l = L.checkLines(setup), want = k === 'kx' ? l.across : l.down, words = checkWords()[k === 'kx' ? 0 : 1];
    type(k === 'kx' ? 'Line across' : 'Line down', `It should be ${words}. Type what your ruler says.`, (got[setup.paper] || {})[k] || want, (v) => {
      const r = L.correctionFrom(want, v);
      if (!r.ok) { C.toast(r.why === 'small' ? 'That is far too small, so something is shrinking the page. Turn off fit to page in the printing app, set it to 100% and print the check again.' : 'That is far too big, so something is stretching the page. Set the printing app to 100%, check it has the same paper size and print the check again.', '', null, 9000); return; }
      got[setup.paper] = { ...(got[setup.paper] || {}), [k]: v }; const c = { ...L.correctionOf(setup), [k]: r.k }; if (c.kx === 1 && c.ky === 1) delete setup.cal[setup.paper]; else setup.cal[setup.paper] = c; changed();
    });
  }

  /* ---------- what is said ---------- */
  // The most useful line about this sheet, with the button that sorts it out.
  function verdict() {
    const it = active(); if (!it) return { text: 'Nothing is on the sheet. Tap Add to put a planned tattoo on it.' };
    const s = src.get(it.id), f = full(it), z = inkSize(f), size = by(z.w, z.h);
    if (!s) return { text: 'Tracing the lines.' };
    if (s.lost) return { off: true, text: `The artwork for ${nameOf(it.id)} could not be read.` };
    if (!s.canvas) return { off: true, text: 'There is nothing to trace at this detail. Slide Detail up.' };
    const a = area(), plan = splitPlan();
    if (plan) return { text: `${nameOf(it.id)} prints over ${plan.pages.length} sheets at its real size, ${size}.`, sub: `Cut one along a join, lay it over the next with ${mm() ? '10 mm' : 'about ⅜ in'} of overlap and match the crosses.`, acts: [['One sheet', () => { ui.split = false; Object.assign(it, L.centred(full(it), area(), setup.mirror)); moved(); }]] };
    for (const q of [it, ...ui.items.filter((i) => i !== it)]) {
      const qf = full(q); if (!src.get(q.id) || !src.get(q.id).canvas) continue;
      const b = L.boxOf(qf, setup.mirror), o = L.past(b, a); if (o.ok) continue;
      const fit = L.canFit(qf, a, setup.mirror), out = ['left', 'right', 'top', 'bottom'].filter((k) => o[k]).map((k) => `${len(o[k])} at the ${k}`).join(', ').replace(/, ([^,]*)$/, ' and $1'), nm = nameOf(q.id);
      const pick = (fn) => () => { ui.sel = q.key; fn(); };
      if (fit === 'here') return { off: true, text: `Part of ${nm} is past where the printer reaches: ${out} would be cut off.`, acts: [['Move it in', pick(() => { Object.assign(q, L.moveIn(full(q), area(), setup.mirror)); moved(); })]] };
      if (fit === 'turned') return { off: true, text: `${nm} is too long this way around: ${out} would be cut off.`, acts: [['Turn it', pick(() => { turnBy(90); centre(); })]] };
      const flat = [0, 90].find((d) => L.fitsAt(qf, a, setup.mirror, d)), need = inkSize(qf);
      if (flat !== undefined) return { off: true, text: `${nm} is too big for this sheet at this angle: ${out} would be cut off.`, acts: [['Straighten it', pick(() => { q.deg = flat; centre(); })]] };
      const n = L.splitOver(qf, a, setup.mirror); return { off: true, text: `${nm} is too big for one sheet at its real size. Printed like this, its edges would be cut off.`, sub: `It is ${by(need.w, need.h)} and this sheet prints up to ${by(a.w, a.h)}. It is never shrunk to fit.`, acts: n && ui.items.length === 1 ? [[`Print on ${n.pages.length} sheets`, pick(split)]] : [] };
    }
    const bs = ui.items.map((i) => ({ i, b: L.boxOf(full(i), setup.mirror) })); for (let i = 0; i < bs.length; i++) for (let j = 0; j < i; j++) if (L.overlaps(bs[i].b, bs[j].b, -0.5)) return { off: true, text: `${nameOf(bs[j].i.id)} and ${bs[i].i.id === bs[j].i.id ? 'its copy' : nameOf(bs[i].i.id)} are on top of each other.`, acts: L.arrange(ui.items.map(full), a, setup.mirror) ? [['Set them apart', () => { const r = L.arrange(ui.items.map(full), area(), setup.mirror); ui.items.forEach((x, n) => Object.assign(x, r[n])); moved(); }]] : [] };
    const roomy = by(f.w, f.h) !== size && (z.w < f.w * 0.96 || z.h < f.h * 0.96);
    const sub = [roomy ? `Measured across the lines. The tattoo's panel says ${by(f.w, f.h)} because it counts the empty space around them.` : '', setup.mirror ? 'It prints flipped, so it reads right on your skin.' : '', s.soft ? `The artwork file is small for this size (about ${s.soft.dpi} dots per inch), so the lines may print soft.` : ''].filter(Boolean).join(' ');
    return { text: ui.items.length > 1 ? `All ${ui.items.length} fit at real size. ${nameOf(it.id)} is ${size}, measured across the lines.` : `It fits${it.turned && it.deg % 180 ? ', turned sideways,' : ''} at real size: ${size}, on paper and on you.`, sub };
  }
  let said = '';
  function show() {
    if (!ui.open) return;
    const it = active(), t = it && C.tattoo(it.id), v = verdict(), box = $('#ssSay'), k = JSON.stringify([v.off, v.text, v.sub, (v.acts || []).map((a) => a[0])]);
    // the buttons go by the newest state, but the box is only rebuilt when its words change, so it is read out once
    box._acts = (v.acts || []).map((a) => a[1]);
    if (k !== said) { said = k; box.classList.toggle('off', !!v.off); box.replaceChildren(el('p', { text: v.text }), ...(v.sub ? [el('p', { class: 'sub', text: v.sub })] : []), ...((v.acts || []).length ? [el('div', { class: 'row' }, ...v.acts.map((a, i) => el('button', { class: 'btn', type: 'button', text: a[0], onclick: () => box._acts[i] && box._acts[i]() })))] : [])); }
    if (t) { const at = src.get(it.id), z = inkSize(full(it)), S = $('#ssSize'); $('#ssSizeVal').textContent = at && at.canvas ? by(z.w, z.h) : ''; if (!C.sliding()) S.value = C.sizeToSlider(t); const still = !!t.locked || C.commentOnly(); S.toggleAttribute('disabled', still); S.style.opacity = still ? 0.4 : ''; S.style.pointerEvents = still ? 'none' : ''; }
    $('#ssOff').disabled = ui.items.length < 2; for (const s of ['#ssTurn', '#ssCenter']) $(s).disabled = !it || ui.split; $('#ssMore').setAttribute('aria-expanded', String(ui.add));
    const add_ = $('#ssAdd'); add_.hidden = !ui.add;
    if (ui.add) { const on = new Set(ui.items.map((i) => i.id)), rows = it ? [[it.id, `Another copy of ${nameOf(it.id)}`]] : []; for (const q of C.planned()) if (!on.has(q.id)) rows.push([q.id, q.name || 'Tattoo']); add_.replaceChildren(...rows.map(([id, words]) => { return el('button', { class: 'btn', type: 'button', onclick: () => add(id) }, C.thumb(id), el('span', { text: words })); })); }
    $('#ssWhere').textContent = it ? [C.where(it.id), `Real size goes by your height in Body, ${C.height()}.`].filter(Boolean).join(' ') : '';
    pressed('#ssLook', ui.look); pressed('#ssView', ui.view); pressed('#ssPaperSeg', setup.paper);
    const p = L.sheetOf(setup); $('#ssSetupIs').textContent = `${L.SHEETS[setup.paper].name}${setup.mirror ? ', mirrored' : ''}`;
    $('#ssPaperIs').textContent = { letter: 'US Letter, 8.5 × 11 in. The usual sheet for the Phomemo M08F and TP81 in the US.', a4: 'A4, 210 × 297 mm. The same printers outside the US.', small: `${by(p.w, p.h)}. The sheet for the small Phomemo TP31.`, custom: 'Type the size of your sheet.' }[setup.paper];
    $('#ssOwn').hidden = setup.paper !== 'custom'; $('#ssOwnW').textContent = len(setup.custom.w); $('#ssOwnH').textContent = len(setup.custom.h);
    $('#ssEdge').textContent = `${setup.edge} mm`; $('#ssEdgeLess').disabled = setup.edge <= 0; $('#ssEdgeMore').disabled = setup.edge >= 25; $('#ssMirror').checked = setup.mirror; $('#ssRuler').checked = setup.ruler;
    $('#ssMirrorIs').textContent = setup.mirror ? 'A stencil is laid face down, so it prints backwards and reads right on you. It is flipped here, so leave mirror off in the printing app.' : 'It prints the way it looks on you. Lettering would come out backwards on the skin unless the printing app mirrors it.';
    const c = L.correctionOf(setup), w = checkWords(), g = got[setup.paper] || {}, l = L.checkLines(setup), off = c.kx !== 1 || c.ky !== 1, show1 = (want, k_) => (g[k_] || c[k_] !== 1 ? len((g[k_] || want / c[k_]) * IN) : 'Type it');
    $('#ssCheckIs').textContent = off ? 'Corrected' : ''; $('#ssCheckHow').textContent = `Print it once on this paper and hold a ruler to it. The line across should be ${w[0]} and the line down ${w[1]}. If yours are a little off, type what you measure and every sheet is corrected.`;
    const fine = (v) => (mm() ? `${(v * IN).toFixed(1)} mm` : `${v.toFixed(2)} in`); $('#ssGotX').textContent = g.kx ? fine(g.kx) : off ? fine(l.across / c.kx) : show1(l.across, 'kx'); $('#ssGotY').textContent = g.ky ? fine(g.ky) : off ? fine(l.down / c.ky) : show1(l.down, 'ky');
    const pc = (v) => `${v > 1 ? '+' : '−'}${Math.abs((v - 1) * 100).toFixed(1)}%`; $('#ssCheckSay').textContent = off ? `Every sheet on this paper is corrected by ${pc(c.kx)} across and ${pc(c.ky)} down, so it comes out at real size.` : g.kx || g.ky ? 'Your printer is right on size. Nothing to correct.' : ''; $('#ssCheckSay').hidden = !$('#ssCheckSay').textContent; $('#ssCheckReset').hidden = !off;
    const steps = ['Tap Print and pick the Phomemo app. If it is not in the list, save the file to Files and open it from the Phomemo app.', `Choose ${setup.paper === 'custom' ? 'your paper size' : `${L.SHEETS[setup.paper].name === 'Small' ? 'the same small sheet' : L.SHEETS[setup.paper].name} paper`} there. Keep the size at 100% and turn off anything that fits or fills the page.`, setup.mirror ? 'Leave its mirror switch off. The sheet is already flipped.' : 'Turn its mirror switch on, or turn on Mirror it for the skin here.', setup.ruler ? `Before you use the stencil, measure the printed ruler. It should be exactly ${mm() ? '50 mm' : '2 in'}.` : 'Before you use the stencil, measure it with a ruler.'];
    if ($('#ssSteps').dataset.k !== steps.join()) { $('#ssSteps').dataset.k = steps.join(); $('#ssSteps').replaceChildren(...steps.map((x) => el('li', { text: x }))); }
    const plan = splitPlan(); $('#ssPages').hidden = !plan; if (plan) { ui.page = Math.min(ui.page, plan.pages.length - 1); $('#ssPageNo').textContent = `Sheet ${ui.page + 1} of ${plan.pages.length}`; $('#ssPrev').disabled = !ui.page; $('#ssNext').disabled = ui.page >= plan.pages.length - 1; }
    cv.setAttribute('aria-label', `${L.SHEETS[setup.paper].name} sheet, ${by(p.w, p.h)}. ${v.text} Arrow keys move it, [ and ] turn it.`);
    if (!plan) $('#ssPicture').hidden = false; ready(); paint();
  }

  /* ---------- the paper on screen ---------- */
  let T = { s: 1, ox: 0, oy: 0 };
  function dropDots() { clearTimeout(dotsTimer); if (dots) { dots.c.width = dots.c.height = 0; dots = null; } }
  function paint() { dropDots(); if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }
  function draw() {
    if (!ui.open) return;
    const box = $('#ssPaper'), W = box.clientWidth, H = box.clientHeight; if (!(W > 20 && H > 20)) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1), cw = Math.round(W * dpr), ch = Math.round(H * dpr); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    const g = cv.getContext('2d'), p = L.sheetOf(setup), css = getComputedStyle(doc.documentElement), col = (n) => css.getPropertyValue(n).trim(), a = area();
    const RUL = 26, foot = 60, topRoom = ui.split ? 58 : 10;
    if (ui.view === 'fit') { const s = Math.min((W - RUL - 14) / p.w, (H - RUL - foot - topRoom + 10) / p.h); T = { s, ox: RUL + (W - RUL - 14 - p.w * s) / 2 + 2, oy: topRoom + RUL - 8 + (H - RUL - foot - topRoom + 8 - p.h * s) / 2 }; }
    else { const s = C.ppi() / IN; ui.panX = Math.min(p.w / 2, Math.max(-p.w / 2, ui.panX)); ui.panY = Math.min(p.h / 2, Math.max(-p.h / 2, ui.panY)); T = { s, ox: W / 2 - (p.w / 2 + ui.panX) * s, oy: H / 2 - (p.h / 2 + ui.panY) * s }; }
    const { s, ox, oy } = T; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 14; g.shadowOffsetY = 3; g.fillStyle = '#fdfdfb'; g.fillRect(ox, oy, p.w * s, p.h * s); g.restore();
    const all = pages(), pg = all[Math.min(ui.page, all.length - 1)], ink = `rgb(${INK})`;
    g.save(); g.beginPath(); g.rect(ox, oy, p.w * s, p.h * s); g.clip(); g.translate(ox, oy); g.scale(s, s);
    // what the printer can't reach, shaded, and what is past it shown faint
    g.fillStyle = 'rgba(40,34,28,.07)'; g.beginPath(); g.rect(0, 0, p.w, p.h); g.rect(a.x, a.y, a.w, a.h); g.fill('evenodd');
    if (dots) g.drawImage(dots.c, 0, 0, p.w, p.h);
    else {
      if (!pg.clip) { g.save(); g.globalAlpha = 0.22; drawPieces(g, pg); g.restore(); }
      g.save(); g.beginPath(); g.rect(a.x, a.y, a.w, a.h); g.clip(); drawPieces(g, pg); g.restore(); drawMarks(g, pg, ink);
    }
    g.lineWidth = 1 / s; g.setLineDash([4 / s, 4 / s]); g.strokeStyle = 'rgba(40,34,28,.28)'; g.strokeRect(a.x, a.y, a.w, a.h); g.setLineDash([]);
    // whatever would be cut off is marked in red
    if (!ui.split) for (const f of pg.put) { const o = L.past(L.boxOf(f, setup.mirror), a); if (o.ok || !src.get(f.id) || !src.get(f.id).canvas) continue; g.fillStyle = 'rgba(216,59,49,.16)'; const b = L.boxOf(f, setup.mirror); if (o.left) g.fillRect(0, b.y, a.x, b.h); if (o.right) g.fillRect(a.x + a.w, b.y, p.w - a.x - a.w, b.h); if (o.top) g.fillRect(b.x, 0, b.w, a.y); if (o.bottom) g.fillRect(b.x, a.y + a.h, b.w, p.h - a.y - a.h); }
    g.strokeStyle = col('--select') || '#e5352b'; g.lineWidth = 1 / s; if (ui.h) { g.beginPath(); g.moveTo(p.w / 2, 0); g.lineTo(p.w / 2, p.h); g.stroke(); } if (ui.v) { g.beginPath(); g.moveTo(0, p.h / 2); g.lineTo(p.w, p.h / 2); g.stroke(); }
    g.restore();
    const it = active(); if (it && !ui.split && src.get(it.id) && src.get(it.id).canvas) { // the outline and its turning dot
      const q = corners(it); g.strokeStyle = col('--select') || '#e5352b'; g.lineWidth = 1.5; g.setLineDash([6, 4]); g.beginPath(); q.box.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(...q.top); g.lineTo(...q.dot); g.stroke(); g.beginPath(); g.arc(q.dot[0], q.dot[1], 9, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.stroke();
    }
    drawScales(g, W, H, p, col);
    if (ui.view === 'real' && !dots && !ui.gest && usableNow()) { clearTimeout(dotsTimer); dotsTimer = setTimeout(printDots, 220); }
  }
  // Real size shows the very dots the printer lays down, at its own 203 to the inch
  function printDots() {
    if (!ui.open || ui.view !== 'real' || ui.gest || !usableNow()) return;
    const all = pages(), pg = all[Math.min(ui.page, all.length - 1)], a = area(), S = dotSheet((g) => { g.save(); g.beginPath(); g.rect(a.x, a.y, a.w, a.h); g.clip(); drawPieces(g, pg); g.restore(); drawMarks(g, pg, '#000'); }, L.PRINTER_DPI, null);
    const im = S.g.getImageData(0, 0, S.W, S.H), d = im.data; for (let o = 0; o < d.length; o += 4) { const on = d[o + 3] >= 128; d[o] = INK[0]; d[o + 1] = INK[1]; d[o + 2] = INK[2]; d[o + 3] = on ? 255 : 0; } S.g.setTransform(1, 0, 0, 1, 0, 0); S.g.putImageData(im, 0, 0);
    dropDots(); dots = S; draw();
  }
  function drawScales(g, W, H, p, col) { // rulers along the top and the left of the paper
    const { s, ox, oy } = T, unit = mm() ? 10 : IN, sub = mm() ? 1 : 2, x0 = ox, y0 = oy, at = 22; g.save(); g.fillStyle = g.strokeStyle = col('--muted') || '#888'; g.lineWidth = 1; g.font = '600 11px -apple-system,system-ui,sans-serif';
    if (ui.view === 'real') { g.save(); g.fillStyle = col('--surface-solid') || '#fff'; g.fillRect(0, 0, W, at + 2); g.fillRect(0, 0, at + 4, H); g.restore(); } // the paper runs under the rulers here
    const top = ui.view === 'real' ? at : Math.max(at, y0 - 4), left = ui.view === 'real' ? at + 2 : Math.max(at, x0 - 4), every = mm() ? 5 : 1; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (let i = 0; i <= Math.floor(p.w / unit * sub + 1e-6); i++) { const x = x0 + i * unit / sub * s; if (x < left - 6 || x > W) continue; const big = i % (sub * every) === 0; g.beginPath(); g.moveTo(x, top); g.lineTo(x, top - (big ? 6 : 3)); g.stroke(); if (big) g.fillText(String(i / sub * (mm() ? 10 : 1)), x, top - 8); }
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let i = 0; i <= Math.floor(p.h / unit * sub + 1e-6); i++) { const y = y0 + i * unit / sub * s; if (y < top - 4 || y > H) continue; const big = i % (sub * every) === 0; g.beginPath(); g.moveTo(left, y); g.lineTo(left - (big ? 6 : 3), y); g.stroke(); if (big) g.fillText(String(i / sub * (mm() ? 10 : 1)), left - 8, y); }
    g.restore();
  }
  // the outline of a piece on screen, by its lines, and the dot above it that turns it
  function corners(it) {
    const f = full(it), r = f.deg * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), [a0, b0, a1, b1] = f.ink, xs = setup.mirror ? [1 - a1, 1 - a0] : [a0, a1];
    const at = (u, v, up = 0) => { const x = (u - 0.5) * f.w, y = (v - 0.5) * f.h, X = f.x + x * c - y * n, Y = f.y + x * n + y * c; return [T.ox + X * T.s + n * up, T.oy + Y * T.s - c * up]; };
    const m = (xs[0] + xs[1]) / 2; let dot = at(m, b0, 28); const W = cv.clientWidth, H = cv.clientHeight, top = at(m, b0);
    if (dot[0] < 12 || dot[1] < 12 || dot[0] > W - 12 || dot[1] > H - 12) dot = at(m, b0, -28); // no room above: inside
    return { box: [at(xs[0], b0), at(xs[1], b0), at(xs[1], b1), at(xs[0], b1)], top, dot };
  }
  function bindPaper() {
    const spot = (e) => { const r = cv.getBoundingClientRect(), k = cv.clientWidth / (r.width || 1); return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
    const inside = (it, q, slop) => { const b = L.boxOf(full(it), setup.mirror), x = (q.x - T.ox) / T.s, y = (q.y - T.oy) / T.s, m = slop / T.s, mx = Math.max(m, (44 / T.s - b.w) / 2), my = Math.max(m, (44 / T.s - b.h) / 2); return x > b.x - mx && x < b.x + b.w + mx && y > b.y - my && y < b.y + b.h + my; };
    cv.addEventListener('pointerdown', (e) => {
      if (ui.gest || (e.pointerType === 'mouse' && e.button)) return; const q = spot(e), it = active(); try { cv.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      if (ui.split) { if (ui.view === 'real') ui.gest = { id: e.pointerId, kind: 'pan', q, x: ui.panX, y: ui.panY }; return; }
      if (it && src.get(it.id) && src.get(it.id).canvas) { const d = corners(it).dot; if (Math.hypot(d[0] - q.x, d[1] - q.y) < 26) { const f = full(it), cx = T.ox + f.x * T.s, cy = T.oy + f.y * T.s; ui.gest = { id: e.pointerId, kind: 'turn', it, cx, cy, from: Math.atan2(q.y - cy, q.x - cx), deg: it.deg }; return; } }
      const hit = [it, ...ui.items.slice().reverse()].find((i) => i && inside(i, q, 10));
      if (hit) { if (ui.sel !== hit.key) { ui.sel = hit.key; C.select(hit.id); show(); } ui.gest = { id: e.pointerId, kind: 'move', it: hit, q, x: hit.x, y: hit.y }; }
      else if (ui.view === 'real') ui.gest = { id: e.pointerId, kind: 'pan', q, x: ui.panX, y: ui.panY };
    });
    cv.addEventListener('pointermove', (e) => {
      const G = ui.gest; if (!G || G.id !== e.pointerId) return; const q = spot(e);
      if (G.kind === 'pan') { ui.panX = G.x - (q.x - G.q.x) / T.s; ui.panY = G.y - (q.y - G.q.y) / T.s; paint(); return; }
      if (G.kind === 'move') { if (!G.on && Math.hypot(q.x - G.q.x, q.y - G.q.y) < 4) return; G.on = true; G.it.x = G.x + (q.x - G.q.x) / T.s; G.it.y = G.y + (q.y - G.q.y) / T.s; const m = L.catchMiddle(full(G.it), area(), setup.mirror, 7 / T.s); G.it.x = m.x; G.it.y = m.y; ui.h = m.h; ui.v = m.v; }
      else { G.on = true; G.it.deg = L.catchTurn(G.deg + (Math.atan2(q.y - G.cy, q.x - G.cx) - G.from) * 180 / Math.PI); }
      show();
    });
    const end = (e) => { const G = ui.gest; if (!G || G.id !== e.pointerId) return; ui.gest = null; ui.h = ui.v = false; if (e.type === 'pointercancel' && G.on) { if (G.kind === 'move') Object.assign(G.it, { x: G.x, y: G.y }); else if (G.kind === 'turn') G.it.deg = G.deg; } if (G.on && G.kind !== 'pan') moved(); else { paint(); if (!files) soonFiles(); } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('keydown', (e) => { // on the paper the keys move the stencil there, not the tattoo on the body
      if (e.metaKey || e.ctrlKey || e.altKey) return; const it = active(), d = e.shiftKey ? 10 : 1, k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
      if (!it || ui.split) return; if (k) { it.x += k[0]; it.y += k[1]; } else if (e.key === '[' || e.key === ']') it.deg = wrap360(it.deg + (e.key === ']' ? 1 : -1) * (e.shiftKey ? 15 : 1)); else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); takeOff(); return; } else return;
      e.preventDefault(); e.stopPropagation(); moved();
    });
  }
  return { open, close, refresh, follow, get isOpen() { return ui.open; }, state: () => ({ ...ui, items: ui.items.map((i) => ({ ...i, box: L.boxOf(full(i), setup.mirror), w: full(i).w, h: full(i).h })), setup, area: area(), T: { ...T }, ready: !!files, tracing: tracing() }), screenOf: (key) => { const it = ui.items.find((i) => i.key === key), r = cv.getBoundingClientRect(), f = full(it), q = corners(it); return { x: r.left + T.ox + f.x * T.s, y: r.top + T.oy + f.y * T.s, dot: [r.left + q.dot[0], r.top + q.dot[1]] }; } };
}
