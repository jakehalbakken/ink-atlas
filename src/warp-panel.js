// Bend and warp a tattoo on the body (2026-11-21, Jake: "I also want to be able to bend and warp and
// transform tattoos that are on the body ... I just wish that I could play with the shape of it a
// little bit more"). Like Procreate's Warp: a grid over the tattoo on the skin whose points you drag,
// Distort for the four corners only (perspective), and Arc to curve the whole piece. The shape is kept
// as t.warp (src/ink-warp.js), the artwork never changes, Reset takes it off, and each drag, slider
// pull or reset is one undo step. The maths is in ink-warp.js; this file is the bar and the handles.
import { identityWarp, warpOf, warpKey, cleanWarp, warpAt, movePoint, distortCorner, cornerIndexes, regrid, arcWarp, WARP_DEFAULT, describeWarp, gridFn, warpFn, warpBounds } from './ink-warp.js';
import { LIQ_M, gridBase, skinDab, liquifyFn, dabsAlong } from './liquify.js';

// a shape is kept as it is saved (rounded), and a flat one not at all
const put = (t, w) => { const c = cleanWarp(w); if (c) t.warp = c; else delete t.warp; };
const TIPS = {
  warp: 'Drag a dot to bend the ink. Drag ink to move it, or bare skin to turn the view. Pinch to zoom.',
  distort: 'Drag a corner to stretch it in perspective. Straight lines stay straight.',
  arc: 'Slide to curve it up or down. Drag a dot in Warp to fine-tune.',
  liquify: 'Paint over the tattoo with the Pencil or a finger to push its lines around. Off the tattoo, a finger still turns the view.',
  select: 'Draw a loop round part of the tattoo with the Pencil or a finger. That part becomes its own layer in the same place, ready to move, bend or liquify on its own.',
};

// api: get() the selected tattoo or null, spot(t, x, y) a frame point on screen ({ x, y, ok } or
// null), jac(t, x, y) the frame-to-screen change there ([[dxdx, dxdy], [dydx, dydy]]), vp() the
// viewport's box, begin() before a change (one undo step), change(fn) with the tattoo while it moves,
// end() after, canChange(t), draft(on) small pictures while a finger moves, used(), onClose().
export function createWarpPanel(api) {
  const $ = (s) => document.querySelector(s);
  const bar = $('#warpBar'), host = $('#warpGrid'), svg = $('#warpLines'), pts = $('#warpPts');
  let open = false, mode = 'warp', n = WARP_DEFAULT, arcBase = null, arcKey = '', arcSnap = false, drag = null, dots = [], forId = null;
  // Liquify: the brush, its size on screen (pt across) and strength, and the stroke under way
  let liqTool = 'push', liqSize = 90, liqStr = 0.5, stroke = null;
  // Select: whether a loop cuts the piece out of the tattoo or copies it
  let pickHow = 'cut';
  const ring = $('#warpRing');

  const curWarp = (t) => warpOf(t) || identityWarp(n);
  const setMode = (m) => {
    finishDrag(); mode = m; arcBase = null;
    for (const b of bar.querySelectorAll('[data-wmode]')) b.setAttribute('aria-pressed', String(b.dataset.wmode === m));
    $('#warpGridRow').hidden = m !== 'warp'; $('#warpArcRow').hidden = m !== 'arc'; $('#warpLiqRow').hidden = m !== 'liquify'; $('#warpPickRow').hidden = m !== 'select';
    if (m !== 'liquify') liqEnd(false);
    if (m === 'arc') $('#warpArc').value = 0;
    $('#warpTip').textContent = TIPS[m];
    build(); place();
    if (api.onMode) api.onMode(m);
  };
  const sync = () => {
    const t = api.get(); if (!t) return;
    const w = warpOf(t); if (w) n = w.n;
    for (const b of bar.querySelectorAll('[data-wn]')) b.setAttribute('aria-pressed', String(+b.dataset.wn === n));
    $('#warpReset').disabled = !w;
    $('#warpState').textContent = w ? describeWarp(w) : 'Not warped yet';
  };
  // the dots: every grid point in Warp, the four corners in Distort, none in Arc
  function build() {
    pts.textContent = ''; dots = [];
    if (!open || mode === 'arc' || mode === 'liquify' || mode === 'select') return;
    const ks = mode === 'distort' ? cornerIndexes(n) : [...Array(n * n).keys()];
    ks.forEach((k, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'wpt' + (mode === 'distort' ? ' corner' : '');
      b.setAttribute('aria-label', mode === 'distort' ? ['Top left', 'Top right', 'Bottom right', 'Bottom left'][i] + ' corner' : 'Warp point ' + (k + 1));
      b.dataset.k = k; b.dataset.i = i;
      b.addEventListener('pointerdown', down); b.addEventListener('pointermove', move);
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
      pts.append(b); dots.push(b);
    });
  }
  // how far a liquify carries a grid point of the drawing past the grid's own point
  function lift(w, k) {
    if (!w.l || mode === 'distort') return [0, 0];
    const N = w.n, i = Math.floor(k / N), j = k % N;
    return liquifyFn(w.l)(j / (N - 1), i / (N - 1));
  }
  function solve(J, dx, dy) { // the frame change that moves the screen point by (dx, dy)
    const [[a, b], [c, d]] = J, det = a * d - b * c;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-9) return null;
    return [(d * dx - b * dy) / det, (-c * dx + a * dy) / det];
  }
  function down(e) {
    if (e.pointerType === 'touch' && api.joinView(e)) return;
    const t = api.get(); if (!t || drag || !api.canChange(t)) return;
    e.preventDefault(); e.stopPropagation(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    const k = +e.currentTarget.dataset.k, w = curWarp(t), [ox, oy] = lift(w, k);
    drag = { id: e.pointerId, type: e.pointerType, el: e.currentTarget, k, i: +e.currentTarget.dataset.i, base: w, px: w.p[k * 2], py: w.p[k * 2 + 1], ox, oy, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    e.currentTarget.classList.add('on');
  }
  function move(e) {
    const g = drag; if (!g || g.id !== e.pointerId) return;
    const t = api.get(); if (!t) return;
    if (!g.moved && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 3) return;
    // follow the finger through the skin's own stretch where the dot is, so the dot stays under the
    // finger on a curved arm as well as on the flat of the back. Where the dot's own spot on the skin
    // is on screen, aim from there at the finger, so a small error on a curve never builds up over a
    // long drag; past the stencil's edge, follow the finger's own steps.
    const J = api.jac(t, g.px + g.ox, g.py + g.oy), at = api.spot(t, g.px + g.ox, g.py + g.oy);
    const fix = at && at.ok && Math.hypot(e.clientX - at.x, e.clientY - at.y) < 160;
    const dd = J && (fix ? solve(J, e.clientX - at.x, e.clientY - at.y) : solve(J, e.clientX - g.x, e.clientY - g.y));
    g.x = e.clientX; g.y = e.clientY;
    if (!dd) return;
    const nx = g.px + dd[0], ny = g.py + dd[1];
    let next = mode === 'distort' ? distortCorner(g.base, g.i, nx, ny) : movePoint(curWarp(t), g.k, nx, ny);
    if (mode === 'distort' && next.p[g.k * 2] === g.base.p[g.k * 2] && next.p[g.k * 2 + 1] === g.base.p[g.k * 2 + 1] && (nx !== g.base.p[g.k * 2] || ny !== g.base.p[g.k * 2 + 1])) return; // would fold over
    g.px = next.p[g.k * 2]; g.py = next.p[g.k * 2 + 1];
    if (!g.moved) { g.moved = true; api.begin(); api.draft(true); document.body.classList.add('warp-dragging'); }
    api.change((tt) => { put(tt, next); });
    place();
  }
  function up(e) {
    const g = drag; if (!g || g.id !== e.pointerId) return;
    finishDrag(false); place();
  }
  // a drag ends here whether the finger lifts or the dots are rebuilt under it (another finger taps
  // Distort, Arc, a grid size, Reset or Done): the change is kept as its one undo step and saved
  function finishDrag(held = true) {
    const g = drag; if (!g) return;
    drag = null; g.el.classList.remove('on'); document.body.classList.remove('warp-dragging');
    try { g.el.releasePointerCapture(g.id); } catch (_) { /* ignore */ }
    if (g.moved) { api.draft(false); api.end(); api.used(mode, held); sync(); }
  }
  // draw the grid on the skin and put the dots where its points are on screen
  function place() {
    if (!open) return;
    const t = api.get(); if (!t) { close(); return; }
    if (mode === 'liquify') showSizeIn(t);
    const w = curWarp(t), vp = api.vp(), N = w.n, S = 14;
    const lines = [];
    const run = (fn) => { let d = '', pen = false; for (let s = 0; s <= S; s++) { const [x, y] = fn(s / S), q = api.spot(t, x, y); if (!q || !q.ok) { pen = false; continue; } const X = ((q.x - vp.left) / vp.k).toFixed(1), Y = ((q.y - vp.top) / vp.k).toFixed(1); d += (pen ? 'L' : 'M') + X + ' ' + Y; pen = true; } return d; };
    if (mode === 'distort' || mode === 'arc' || mode === 'liquify' || mode === 'select') {
      // just the edges and a light middle cross: Distort and Arc act on the whole piece
      for (const v of [0, 1]) { lines.push([run((s) => warpAt(w, s, v)), 'edge']); lines.push([run((s) => warpAt(w, v, s)), 'edge']); }
      lines.push([run((s) => warpAt(w, s, 0.5)), 'mid']); lines.push([run((s) => warpAt(w, 0.5, s)), 'mid']);
    } else {
      for (let i = 0; i < N; i++) { const v = i / (N - 1), cls = i === 0 || i === N - 1 ? 'edge' : 'mid'; lines.push([run((s) => warpAt(w, s, v)), cls]); lines.push([run((s) => warpAt(w, v, s)), cls]); }
    }
    let html = '';
    for (const [d, cls] of lines) if (d) html += `<path class="${cls}" d="${d}"/>`;
    svg.innerHTML = html;
    // a dot on top of one already shown is left out (zoom in to pull them apart): two in one place
    // cannot be told apart by a finger
    const at = [];
    if (drag) at.push([drag.x, drag.y]);
    for (const b of dots) {
      const k = +b.dataset.k, mine = drag && drag.el === b, [lx, ly] = mine ? [0, 0] : lift(w, k), q = mine ? { x: drag.x, y: drag.y, ok: true } : api.spot(t, w.p[k * 2] + lx, w.p[k * 2 + 1] + ly);
      if (!q || !q.ok || (!mine && at.some(([x, y]) => Math.hypot(q.x - x, q.y - y) < 20))) { b.hidden = true; continue; }
      if (!mine) at.push([q.x, q.y]);
      b.hidden = false; b.style.left = (q.x - vp.left) / vp.k + 'px'; b.style.top = (q.y - vp.top) / vp.k + 'px';
    }
    host.hidden = false;
  }
  function openPanel(m = 'warp') {
    const t = api.get(); if (!t) return false;
    open = true; forId = t.id; const w = warpOf(t); n = w ? w.n : WARP_DEFAULT;
    bar.hidden = false; document.body.classList.add('warping');
    sync(); setMode(m);
    return true;
  }
  function close() {
    if (!open) return;
    open = false; finishDrag(); liqEnd(false); if (ring) { ring.hidden = true; ring.classList.remove('preview'); }
    if (arcSnap) { arcSnap = false; api.draft(false); api.end(); }
    bar.hidden = true; host.hidden = true; pts.textContent = ''; svg.innerHTML = ''; dots = [];
    document.body.classList.remove('warping', 'warp-dragging');
    api.onClose();
  }

  // ---------- Liquify ----------
  // The frame point (in the warp's own frame, where the drawing is now) under a screen point: the
  // nearest of a few points of the drawing on screen, then a few Newton steps through the skin's
  // stretch there. null when the point is not over the tattoo.
  function frameAt(t, w, X, Y) {
    const f = warpFn(w), b = warpBounds(w);
    let best = null, bd = Infinity;
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
      const [x, y] = f(j / 8, i / 8), q = api.spot(t, x, y); if (!q || !q.ok) continue;
      const d = Math.hypot(q.x - X, q.y - Y); if (d < bd) { bd = d; best = [x, y]; }
    }
    if (!best) return null;
    let c = best;
    for (let it = 0; it < 6; it++) {
      const q = api.spot(t, c[0], c[1]), J = api.jac(t, c[0], c[1]); if (!q || !J) break;
      const dd = solve(J, X - q.x, Y - q.y); if (!dd) break;
      c = [Math.min(b[2] + 0.5, Math.max(b[0] - 0.5, c[0] + dd[0])), Math.min(b[3] + 0.5, Math.max(b[1] - 0.5, c[1] + dd[1]))];
      if (Math.hypot(dd[0], dd[1]) < 1e-4) break;
    }
    return c;
  }
  // the brush's reach in heights of the frame and which way round the view shows the frame, from the
  // skin's stretch where the brush is, so the brush is the size of its ring on screen
  function reachAt(t, w, c) {
    const J = api.jac(t, c[0], c[1]); if (!J) return null;
    const det = J[0][0] * J[1][1] - J[0][1] * J[1][0], asp = Math.max(0.05, t.aspect || 1), vp = api.vp();
    const px = Math.sqrt(Math.abs(det) / asp); if (!(px > 1e-6)) return null;
    return { J, r: (liqSize * vp.k / 2) / px, sign: det < 0 ? -1 : 1 };
  }
  // the brush's width on the skin at real size, beside Size, so a brush reads as a size on the body and
  // not a number of screen points; it changes as the view zooms in or out (QA batch 193)
  const sizeIn = $('#warpLiqIn');
  function showSizeIn(t) {
    if (!sizeIn) return;
    let words = '';
    const h = t && api.inches ? api.inches(t).h : 0;
    if (h > 0) {
      const w = curWarp(t), [x, y] = warpAt(w, 0.5, 0.5), R = reachAt(t, w, [x, y]);
      if (R && R.r > 0) { const d = 2 * R.r * h; words = (d < 10 ? Math.round(d * 10) / 10 : Math.round(d)) + ' in'; }
    }
    if (sizeIn.textContent !== words) sizeIn.textContent = words;
  }
  function showRing(X, Y) {
    if (!ring) return;
    const vp = api.vp();
    ring.hidden = false; ring.style.width = ring.style.height = liqSize + 'px';
    ring.style.left = (X - vp.left) / vp.k + 'px'; ring.style.top = (Y - vp.top) / vp.k + 'px';
  }
  function dab(kind, at, move, k) {
    const g = stroke; if (!g) return;
    const next = skinDab(g.l, g.P, kind, at, g.r, k, { aspect: Math.max(0.05, g.t.aspect || 1), move, sign: g.sign });
    if (next !== g.l) { g.l = next; g.dirty = true; }
  }
  function show() {
    const g = stroke; if (!g || !g.dirty) return;
    g.dirty = false;
    if (!g.moved) { g.moved = true; api.begin(); api.draft(true); document.body.classList.add('warp-dragging'); }
    const next = { n: g.w.n, p: g.w.p, l: g.l };
    api.change((tt) => { put(tt, next); });
  }
  const strength = (e) => liqStr * (e && e.pointerType === 'pen' && e.pressure > 0 ? Math.min(1, Math.max(0.2, e.pressure * 1.5)) : 1);
  // A stroke starts here when the Pencil, or a finger on the tattoo, comes down while Liquify is open
  function liqDown(e) {
    if (!open || mode !== 'liquify' || stroke || drag) return false;
    const t = api.get(); if (!t || !api.canChange(t)) return false;
    const w0 = warpOf(t), w = w0 || identityWarp(n), c = frameAt(t, w, e.clientX, e.clientY); if (!c) return false;
    const R = reachAt(t, w, c); if (!R) return false;
    const m = w.l ? w.l.m : LIQ_M;
    stroke = { id: e.pointerId, t, w0, w, P: gridBase(gridFn(w), m), l: w.l || null, c, r: R.r, sign: R.sign, x: e.clientX, y: e.clientY, k: strength(e), moved: false, dirty: false, timer: 0, t0: performance.now() };
    showRing(e.clientX, e.clientY);
    if (liqTool !== 'push') {
      dab(liqTool, c, [0, 0], stroke.k); show(); place();
      // twirl, pinch, expand and put back keep working while the brush is held still
      stroke.timer = setInterval(() => { const g = stroke; if (!g) return; dab(liqTool, g.c, [0, 0], g.k * 0.6); show(); place(); }, 50);
    }
    return true;
  }
  function liqMove(e) {
    const g = stroke; if (!g || e.pointerId !== g.id) return;
    const X = e.clientX, Y = e.clientY;
    if (Math.hypot(X - g.x, Y - g.y) < 0.5) return;
    showRing(X, Y);
    const t = g.t, J = api.jac(t, g.c[0], g.c[1]), at = api.spot(t, g.c[0], g.c[1]);
    // aim from where the brush's middle is on the skin, so it never drifts from under the finger
    const fix = at && at.ok && Math.hypot(X - at.x, Y - at.y) < 160;
    const dd = J && (fix ? solve(J, X - at.x, Y - at.y) : solve(J, X - g.x, Y - g.y));
    g.x = X; g.y = Y; g.k = strength(e);
    if (!dd) return;
    const next = [g.c[0] + dd[0], g.c[1] + dd[1]];
    let prev = g.c;
    for (const p of dabsAlong(g.c, next, g.r)) {
      if (liqTool === 'push') dab('push', p, [p[0] - prev[0], p[1] - prev[1]], g.k);
      else dab(liqTool, p, [0, 0], g.k * 0.35);
      prev = p;
    }
    g.c = next;
    show(); place();
  }
  // the stroke ends: kept as one undo step, or taken back (keep false with takeBack) when a second
  // finger comes down just after it started, so a pinch to zoom leaves the tattoo as it was
  function liqEnd(keep = true, takeBack = false) {
    const g = stroke; if (!g) return;
    stroke = null; clearInterval(g.timer);
    if (ring) ring.hidden = true;
    document.body.classList.remove('warp-dragging');
    if (!g.moved) return;
    if (takeBack || !keep) { if (takeBack) api.change((tt) => { if (g.w0) put(tt, g.w0); else delete tt.warp; }); }
    api.draft(false); api.end(); if (!takeBack) api.used('liquify', false); sync(); place();
  }
  // the brush, its size and strength are kept on this device, never in the project, so a reload
  // or another tattoo picks up the brush as it was left, Procreate's way (QA batch 192)
  const LIQ_KEEP = 'ia-liq', LIQ_TOOLS = ['push', 'twirlR', 'twirlL', 'pinch', 'expand', 'restore'];
  const keepLiq = () => { try { localStorage.setItem(LIQ_KEEP, JSON.stringify({ tool: liqTool, size: liqSize, str: Math.round(liqStr * 100) })); } catch (e) {} };
  const showLiqTool = () => { for (const o of bar.querySelectorAll('[data-liq]')) o.setAttribute('aria-pressed', String(o.dataset.liq === liqTool)); };
  for (const b of bar.querySelectorAll('[data-liq]')) b.addEventListener('click', () => {
    liqTool = b.dataset.liq; showLiqTool(); keepLiq();
  });
  const sizeEl = $('#warpLiqSize'), strEl = $('#warpLiqStr');
  try {
    const k = JSON.parse(localStorage.getItem(LIQ_KEEP) || 'null');
    if (k && typeof k === 'object') {
      if (LIQ_TOOLS.includes(k.tool)) liqTool = k.tool;
      if (Number.isFinite(k.size)) liqSize = Math.round(Math.min(240, Math.max(20, k.size)));
      if (Number.isFinite(k.str)) liqStr = Math.min(100, Math.max(5, Math.round(k.str))) / 100;
    }
  } catch (e) {}
  showLiqTool();
  if (sizeEl) sizeEl.value = liqSize;
  if (strEl) strEl.value = Math.round(liqStr * 100);
  // the ring shows the brush's size on the middle of the tattoo for a moment while the size changes,
  // Procreate's way, so a new size is seen before the next stroke (QA batch 191)
  let ringT = 0;
  const previewRing = () => {
    if (!open || mode !== 'liquify' || stroke || !ring) return;
    const t = api.get(); if (!t) return;
    const [x, y] = warpAt(curWarp(t), 0.5, 0.5), q = api.spot(t, x, y); if (!q || !q.ok) return;
    showRing(q.x, q.y); ring.classList.add('preview');
    clearTimeout(ringT); ringT = setTimeout(() => { ring.classList.remove('preview'); if (!stroke) ring.hidden = true; }, 900);
  };
  if (sizeEl) sizeEl.addEventListener('input', () => { liqSize = +sizeEl.value || 90; previewRing(); keepLiq(); showSizeIn(api.get()); });
  // [ and ] size the brush with a keyboard, as they do in Clean up and when drawing on the skin (QA batch 190)
  const liqSizeStep = (up) => { liqSize = Math.round(Math.min(240, Math.max(20, liqSize * (up ? 1.25 : 1 / 1.25)))); if (sizeEl) sizeEl.value = liqSize; previewRing(); keepLiq(); showSizeIn(api.get()); return liqSize; };
  if (strEl) strEl.addEventListener('input', () => { liqStr = (+strEl.value || 50) / 100; keepLiq(); });

  for (const b of bar.querySelectorAll('[data-pick]')) b.addEventListener('click', () => {
    pickHow = b.dataset.pick;
    for (const o of bar.querySelectorAll('[data-pick]')) o.setAttribute('aria-pressed', String(o === b));
  });
  for (const b of bar.querySelectorAll('[data-wmode]')) b.addEventListener('click', () => setMode(b.dataset.wmode));
  for (const b of bar.querySelectorAll('[data-wn]')) b.addEventListener('click', () => {
    const t = api.get(), m = +b.dataset.wn; if (!t || m === n || !api.canChange(t)) return;
    finishDrag(); n = m; const w = warpOf(t);
    if (w) { api.begin(); api.change((tt) => { put(tt, regrid(w, m)); }); api.end(); }
    sync(); build(); place();
  });
  $('#warpReset').addEventListener('click', () => {
    finishDrag(); liqEnd();
    const t = api.get(); if (!t || !warpOf(t) || !api.canChange(t)) return;
    api.begin(); api.change((tt) => { delete tt.warp; }); api.end();
    $('#warpArc').value = 0; arcBase = null; arcKey = ''; sync(); place();
  });
  $('#warpDone').addEventListener('click', () => close());
  // Arc: a live slider over the shape it had when the slider was first pulled, one undo step a pull
  const arc = $('#warpArc');
  arc.addEventListener('input', () => {
    const t = api.get(); if (!t || !api.canChange(t)) return;
    if (!arcBase) arcBase = regrid(curWarp(t), 5);
    if (!arcSnap) { arcSnap = true; api.begin(); api.draft(true); }
    const v = +arc.value / 100;
    api.change((tt) => { put(tt, arcWarp(arcBase, v, tt.aspect)); arcKey = warpKey(warpOf(tt)); });
    place();
  });
  arc.addEventListener('change', () => { if (!arcSnap) return; arcSnap = false; api.draft(false); api.end(); api.used('arc'); sync(); place(); });

  return { open: openPanel, close, place, isOpen: () => open, refresh: () => {
    if (!open || drag || stroke) return;
    const t = api.get(); if (!t) { close(); return; }
    // the slider keeps its place only while the shape is still the one it made (an undo or another
    // tattoo starts it again from the middle)
    if (t.id !== forId || (arcBase && warpKey(warpOf(t)) !== arcKey)) { arcBase = null; arcKey = ''; $('#warpArc').value = 0; }
    forId = t.id; const w = warpOf(t); n = w ? w.n : n; sync(); build(); place();
  }, mode: () => mode,
  dotType: () => drag?.type,
  takeFinger: () => {
    if (drag?.type !== 'touch') return null;
    const { id, x, y, moved } = drag;
    finishDrag(false);
    return { id, x, y, moved };
  },
  pickOn: () => open && mode === 'select' && !drag && !stroke, pickHow: () => pickHow, setMode: (m) => { if (open && TIPS[m]) setMode(m); },
  liqOn: () => open && mode === 'liquify' && !drag, liqSizeStep, liqReach: () => liqSize / 2, liqDown, liqMove, liqEnd, liqBusy: () => !!stroke,
  liquify: () => ({ tool: liqTool, size: liqSize, strength: liqStr, stroke: stroke ? { r: stroke.r, c: stroke.c.slice(), sign: stroke.sign } : null }) };
}
