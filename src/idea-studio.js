// Try designs (2026-12-31). Jake asked for ChatGPT-quality ideas on the body that know what is around them,
// and had ChatGPT build the first version of this screen (its kit: comparing on a painted spot, remix,
// favorites, photos, the flash sheet and the price-first generator hook). This is that studio on the app's own
// controls. You brush a spot on the body, flip through designs in it, compare two, remix, heart, and add one.
// Nothing in the project changes until onCommit, and then only by one new planned tattoo: its picture is the
// fitted ink alone, cut to the spot and clear of every tattoo that shows there. See docs/ai-ideas.md.
import { prepareInk, renderInk, maskBounds } from './idea-render.js';
import { mixInk, rayModes, inkModes } from './idea-mix.js';
import { coarse, bestFit, keepClear } from './idea-fit.js';
import { CSS, PAGE } from './idea-layout.js';
import { samples } from './idea-samples.js';
import { readKept, writeKept, trimMade, MOST_STARS } from './idea-keep.js';
import './slider.js';

const N = 896, GRID = 64, FAVES = 'faves', YOURS = 'yours';
const RAY_WORDS = { 'No rays': 'None' }, SWATCH = { Black: '#161616', Red: '#cc272c', Blue: '#2143ce' };
const PLACEHOLDER = 'A trumpet flower turning into smoke, fine line, open at the top so it runs up to my shoulder.';
const own = new Set(samples.map((s) => s.id)), NO_RAYS = new Set(['P04', 'P33', 'P34']); // these three have no separate rays to redraw
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sheet = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const free = (c) => { if (c) c.width = c.height = 0; };
const plain = (item) => ({ item, ray: 'Original', tone: 'Original' });
const keyOf = (v) => [v.item.id, v.ray, v.tone].join('/');
const mixWords = (v) => [v.ray === 'Original' ? '' : v.ray === 'No rays' ? 'no rays' : v.ray.toLowerCase() + ' rays', v.tone === 'Original' ? '' : v.tone === 'Swap' ? 'red and blue swapped' : v.tone.toLowerCase() + ' ink'].filter(Boolean).join(', ');
const nameOf = (v) => [v.item.name, mixWords(v)].filter(Boolean).join(', ');
function picture(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That picture could not be opened.')); i.src = src; }); }
function copyOf(img, limit) { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, limit / Math.max(w, h)), c = sheet(Math.max(1, Math.round(k * w)), Math.max(1, Math.round(k * h))), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height); return c; }
function urlOf(img, limit, paper = false) { const c = copyOf(img, limit); if (paper) { const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } const u = c.toDataURL('image/png'); free(c); return u; }
const alphaOf = (c) => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;

// o: guide, mask, there (square canvases, the same way up; there: the ink already on that skin), widthCm, spot (where it is, in words), mm (true: millimeters),
// provider (idea-provider.js, or null), onCommit({ canvas, name }) -> true once it is on the body,
// onBody(canvas) -> a picture of it on the body, save(canvas, name), toast. Resolves true when one was added.
export async function openIdeaStudio(o) {
  const { guide, mask, widthCm, provider = null } = o;
  const box = maskBounds(mask), kept = await readKept({ rays: rayModes, inks: inkModes, sampleIds: own });
  const dlg = document.createElement('dialog'); dlg.id = 'ideaStudio'; dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'isHead');
  const style = document.createElement('style'); style.textContent = CSS; dlg.innerHTML = PAGE; dlg.prepend(style);
  document.body.append(dlg);
  const $ = (id) => dlg.querySelector('#' + id), cv = $('isCanvas'), g = cv.getContext('2d');
  const press = (n, on) => n.setAttribute('aria-pressed', String(!!on)), btn = (text, fn, attrs = {}) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = text; b.onclick = fn; for (const k in attrs) b.setAttribute(k, attrs[k]); return b; };

  /* ---------- what there is to pick from ---------- */
  const sets = new Map(); for (const it of samples) { const v = plain({ ...it, sample: true }); if (!sets.has(it.series)) sets.set(it.series, []); sets.get(it.series).push(v); }
  const byId = new Map([...sets.values()].flat().map((v) => [v.item.id, v.item]));
  let made = kept.made.map((m) => ({ ...m, sample: false })); for (const m of made) byId.set(m.id, m);
  const stars = new Map(); for (const s of kept.stars) { const v = { item: byId.get(s.id), ray: s.ray, tone: s.tone, thumb: s.thumb }; stars.set(keyOf(v), v); }
  const yours = () => made.map(plain).reverse(), list = (s) => (s === FAVES ? [...stars.values()] : s === YOURS ? yours() : sets.get(s) || []);
  let set = made.length ? YOURS : samples[0].series, now = made.length ? yours()[0] : plain(byId.get('P11') || samples[0]);
  if (!made.length) set = now.item.series;

  /* ---------- what is showing ---------- */
  let view = 'skin', pane = 'designs', pair = null, showing = 'B'; // pair: the version held as A; showing: A, B or Both
  let fit = { dx: 0, dy: 0, scale: 1, turn: 0 }, art = null, artKey = '', artB = null, run = 0, raf = 0, closed = false, busy = false, asked = null, quote = null, keeping = Promise.resolve();
  const photos = [], cache = new Map(), fits = new Map(), bodies = new Map(), stopper = new AbortController(), scratch = sheet(448), scratchB = sheet(448);
  let bodyTimer = 0, bodyRun = 0;
  const shown = () => (pair && showing === 'A' ? pair : now), photo = () => (view === 'photo0' ? photos[0] : view === 'photo1' ? photos[1] : null);
  const both = () => !!pair && showing === 'Both';
  const room = (() => { const c = sheet(GRID * 4); c.getContext('2d', { willReadFrequently: true }).drawImage(mask, 0, 0, c.width, c.height); const open = coarse(alphaOf(c), c.width, c.height, GRID, GRID, 4, 3); free(c); const cell = widthCm / GRID; return { n: GRID, open: o.there ? keepClear(open, coarse(alphaOf(o.there), o.there.width, o.there.height, GRID, GRID, 4, 3), GRID, Math.max(1, Math.round(1.2 / cell)), Math.max(1, Math.round(0.5 / cell))) : open }; })();
  // the edge of the marked area, faint and smoothed (the skin's own triangles make it ragged), so it is clear where ink can go
  const edge = (() => { const lo = copyOf(copyOf(mask, 224), 40), c = sheet(N), cx = c.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high'; cx.drawImage(lo, 0, 0, N, N); free(lo); const a = alphaOf(c), out = sheet(c.width, c.height), og = out.getContext('2d'), px = og.createImageData(c.width, c.height), W = c.width; for (let y = 2; y < c.height - 2; y++) for (let x = 2; x < W - 2; x++) { const i = (y * W + x) * 4 + 3; if (a[i] >= 128 && (a[i - 8] < 128 || a[i + 8] < 128 || a[i - W * 8] < 128 || a[i + W * 8] < 128)) { px.data[i - 3] = 229; px.data[i - 2] = 53; px.data[i - 1] = 43; px.data[i] = 150; } } og.putImageData(px, 0, 0); free(c); return out; })();

  function say(text, ...acts) { const m = $('isMsg'); m.replaceChildren(); if (!text) return; const p = document.createElement('p'); p.textContent = text; m.append(p); if (acts.length) { const r = document.createElement('div'); r.className = 'row'; r.append(...acts); m.append(r); } m.scrollIntoView({ block: 'nearest' }); }
  function working(on) { busy = on; dlg.toggleAttribute('data-busy', on); $('isMain').inert = on; $('isAdd').disabled = on || !ready(); }
  const ready = () => !!art && artKey === keyOf(shown()) && !both() && last.lost < 1 && !(photo() && !photo().gap);
  let last = { lost: 0 };

  /* ---------- pictures ---------- */
  async function inkOf(item) {
    if (cache.has(item.id)) { const c = cache.get(item.id); cache.delete(item.id); cache.set(item.id, c); return c; }
    const im = await picture(item.src); if (closed) return null; if (cache.has(item.id)) return cache.get(item.id);
    const c = prepareInk(im, { paper: !!item.sample, max: item.sample ? 768 : 1536 }); cache.set(item.id, c);
    for (const [id, old] of cache) { if (cache.size <= 8) break; if (old !== art && old !== artB) { cache.delete(id); free(old); } }
    return c;
  }
  async function mixed(v) { const src = await inkOf(v.item); return src && !closed ? mixInk(src, v.ray, v.tone) : null; }
  const drop = (c) => { if (c && ![...cache.values()].includes(c)) free(c); };
  // where a design starts: as big as the spot allows with nothing cut, then the person's own size, turn and place
  function placeOf(v, c) {
    let f = fits.get(v.item.id + v.ray);
    if (!f) { const s = copyOf(c, 160), cols = 26, rows = clamp(Math.round(26 * c.height / c.width), 6, 40); f = bestFit({ art: { cols, rows, ink: coarse(alphaOf(s), s.width, s.height, cols, rows, 4, 3) }, aspect: c.width / c.height, room, box }); free(s); fits.set(v.item.id + v.ray, f); }
    return { x: f.x + fit.dx, y: f.y + fit.dy, width: f.width * fit.scale, angle: fit.turn };
  }
  async function refresh() {
    const id = ++run, v = shown(), k = keyOf(v); quote = null; say(''); paintWords(); $('isAdd').disabled = true;
    try {
      const c = artKey === k ? art : await mixed(v), d = both() ? await mixed(pair) : null;
      if (id !== run || closed || !c) { if (c !== art) drop(c); drop(d); return; }
      if (c !== art) { const was = art; art = c; drop(was); } artKey = k; const wasB = artB; artB = d; if (wasB !== d) drop(wasB);
      draw(); paintWords();
    } catch (e) { if (id === run && !closed) { drop(art); art = null; artKey = ''; draw(); say(e.message); } }
  }

  /* ---------- the picture of the spot ---------- */
  // one version in the view that is on, onto a square canvas; returns how much of its ink is cut
  function scene(out, v, c, into) {
    const cg = out.getContext('2d'), S = out.width, spot = photo();
    cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalAlpha = 1; cg.globalCompositeOperation = 'source-over'; cg.imageSmoothingQuality = 'high'; cg.fillStyle = view === 'white' ? '#fff' : '#272523'; cg.fillRect(0, 0, S, S);
    const p = placeOf(v, c), res = renderInk(c, mask, p, 448, into);
    if (spot && spot.gap) {
      const { img, gap: q } = spot, d = Math.min(img.width, img.height, q.width * 2.3), x = clamp(q.x - d / 2, 0, img.width - d), y = clamp(q.y - d / 2, 0, img.height - d), k = S / d, span = q.width * k / box.w;
      cg.drawImage(img, x, y, d, d, 0, 0, S, S); cg.save(); cg.translate((q.x - x) * k, (q.y - y) * k); cg.rotate(q.turn); cg.globalCompositeOperation = 'multiply'; cg.globalAlpha = 0.88;
      cg.drawImage(res.canvas, -span * (box.x + box.w / 2), -span * (box.y + box.h / 2), span, span); cg.restore(); out.frame = { w: span / S, turn: q.turn };
    } else if (view === 'body') {
      const b = bodies.get(bodyKey(v)) || (v === shown() ? lastBody : null); if (b) { cg.globalAlpha = bodies.has(bodyKey(v)) ? 1 : 0.35; cg.drawImage(b, 0, 0, S, S); cg.globalAlpha = 1; } out.frame = null; // faint while the new one is on its way
    } else {
      if (view === 'skin') { cg.drawImage(guide, 0, 0, S, S); cg.globalAlpha = 0.8; cg.drawImage(edge, 0, 0, S, S); cg.globalAlpha = 0.94; cg.globalCompositeOperation = 'multiply'; }
      cg.drawImage(res.canvas, 0, 0, S, S); cg.globalAlpha = 1; cg.globalCompositeOperation = 'source-over'; out.frame = { w: 1, turn: 0 };
    }
    return { lost: res.clipped, p };
  }
  let half = null, lastBody = null, frame = null;
  function draw() {
    if (closed) return; cancelAnimationFrame(raf);
    const spot = photo(), marking = !!spot && !spot.gap; cv.classList.toggle('marking', marking); cv.classList.toggle('still', view === 'body' || both());
    for (const [id, k] of [['isSkin', 'skin'], ['isBody', 'body'], ['isPhoto0', 'photo0'], ['isPhoto1', 'photo1'], ['isWhite', 'white']]) press($(id), view === k);
    $('isPhoto0').hidden = !photos[0]; $('isPhoto1').hidden = !photos[1]; $('isRemark').hidden = !spot || marking; $('isBody').hidden = !o.onBody;
    let hint = '', cut = null; const wide = box.w >= box.h, tags = both() && !marking && art && artB; $('isTagA').hidden = $('isTagB').hidden = !tags;
    if (marking) markScene(spot);
    else if (!art) { g.fillStyle = '#272523'; g.fillRect(0, 0, N, N); frame = null; }
    else if (tags) {
      half ||= sheet(N); $('isStage').classList.toggle('across', !wide);
      const mid = view === 'body' || spot ? [0.5, 0.5] : [box.x + box.w / 2, box.y + box.h / 2], at = (m) => clamp(m * N - N / 4, 0, N / 2);
      for (const [i, v, c, into] of [[0, pair, artB, scratchB], [1, now, art, scratch]]) { scene(half, v, c, into); if (wide) g.drawImage(half, 0, at(mid[1]), N, N / 2, 0, i * N / 2, N, N / 2); else g.drawImage(half, at(mid[0]), 0, N / 2, N, i * N / 2, 0, N / 2, N); }
      g.fillStyle = '#141312'; if (wide) g.fillRect(0, N / 2 - 2, N, 4); else g.fillRect(N / 2 - 2, 0, 4, N);
      $('isTagA').textContent = 'A  ' + nameOf(pair); $('isTagB').textContent = 'B  ' + nameOf(now); frame = null;
    } else { cut = scene(cv, shown(), art, scratch); last = cut; frame = cv.frame; }
    if (view === 'body') askBody();
    if (cut && view === 'skin') hint = `${lengthOf(cut.p.width * widthCm)} wide. Drag it, or pinch to size and turn.`;
    else if (tags && !(view === 'body' && !bodies.has(bodyKey(now)))) hint = '';
    else if (view === 'body' && art) hint = bodies.has(bodyKey(shown())) ? 'How it sits on you. Move it in Skin.' : 'Putting it on you…';
    else if (spot && !marking && !tags) hint = 'Close, not exact. Where you marked the body decides the real place.';
    else if (marking) hint = spot.first ? 'Now tap the other end.' : 'Tap one end of the spot on this photo.';
    $('isHint').textContent = hint;
    const lost = cut ? cut.lost : 0, c = $('isCut'); c.hidden = !(lost > 0.012) || !!asked;
    if (!c.hidden) c.textContent = lost >= 1 ? 'The design is outside the spot. Tap Fit it to the spot again.' : `About ${Math.max(1, Math.round(lost * 100))}% of it would be cut off at the edge of your spot. Make it smaller or move it.`;
    cv.setAttribute('aria-label', art ? `${nameOf(shown())}. ${hint}` : 'Loading the design');
    for (const [id, val] of [['isSize', fit.scale * 100], ['isTurn', fit.turn * 180 / Math.PI], ['isLift', -fit.dy / box.h * 100]]) if (Math.round($(id).value) !== Math.round(val)) $(id).value = val;
    $('isFitIs').textContent = cut ? lengthOf(cut.p.width * widthCm) + ' wide' : '';
    $('isAdd').disabled = busy || !ready();
  }
  const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  const lengthOf = (cm) => (o.mm ? Math.round(cm * 10) + ' mm' : (cm / 2.54).toFixed(1) + ' in');
  // the drawn-on photo while its two ends are being marked
  function markScene(spot) { const { img } = spot, k = N / Math.max(img.width, img.height), x = (N - k * img.width) / 2, y = (N - k * img.height) / 2; g.fillStyle = '#272523'; g.fillRect(0, 0, N, N); g.drawImage(img, x, y, img.width * k, img.height * k); spot.at = { x, y, k }; if (spot.first) { g.beginPath(); g.arc(x + k * spot.first.x, y + k * spot.first.y, 13, 0, Math.PI * 2); g.fillStyle = '#e5352b'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); } frame = null; last = { lost: 0 }; }
  /* on the body itself: the app lays it there for one picture and takes it off again */
  const bodyKey = (v) => keyOf(v) + [fit.dx, fit.dy, fit.scale, fit.turn].map((n) => n.toFixed(4)).join();
  function askBody() {
    const want = (both() ? [pair, now] : [shown()]).filter((v) => !bodies.has(bodyKey(v))); if (!want.length) return;
    clearTimeout(bodyTimer); const id = ++bodyRun;
    bodyTimer = setTimeout(async () => {
      for (const v of want) {
        const c = v === shown() || v === now ? art : artB, k = bodyKey(v); if (!c || closed || view !== 'body' || id !== bodyRun) return;
        const out = finished(v, c); let pic = null; try { pic = await o.onBody(out); } catch { pic = null; } free(out);
        if (closed) return; if (!pic) { view = 'skin'; say('It could not be shown on the body just now. Skin still shows it.'); draw(); return; }
        const im = await picture(pic).catch(() => null); if (closed || !im) return;
        bodies.set(k, im); lastBody = im; while (bodies.size > 8) bodies.delete(bodies.keys().next().value);
      }
      if (id === bodyRun) draw();
    }, 180);
  }
  // the ink alone on a clear square, as sharp as the artwork is
  function finished(v, c) { const p = placeOf(v, c), n = clamp(Math.ceil(c.width / Math.max(0.05, p.width)), 1024, 2048); return renderInk(c, mask, p, n, null).canvas; }

  /* ---------- words and lists ---------- */
  function paintWords() {
    const v = shown(), liked = stars.has(keyOf(v)), rays = !!v.item.sample && !NO_RAYS.has(v.item.id), all = list(set);
    $('isName').textContent = both() ? 'Both together' : v.item.name; $('isSub').textContent = both() ? 'Tap the one you like better' : mixWords(v) || (v.item.sample ? 'Sample ' + v.item.id : v.item.kind === 'made' ? 'Made here' : 'Imported');
    const f = $('isFav'); press(f, liked); f.setAttribute('aria-label', liked ? 'Take this version out of favorites' : 'Favorite this version'); f.disabled = !art || both();
    $('isPin').hidden = !!pair; $('isAB').hidden = $('isUnpin').hidden = !pair; for (const [id, k] of [['isShowA', 'A'], ['isShowB', 'B'], ['isShowBoth', 'Both']]) press($(id), showing === k);
    if (pair) { $('isShowA').setAttribute('aria-label', 'Show A, ' + nameOf(pair)); $('isShowB').setAttribute('aria-label', 'Show B, ' + nameOf(now)); }
    // which designs
    const chips = [[FAVES, stars.size ? `♥ ${stars.size}` : ''], [YOURS, made.length ? `Yours ${made.length}` : ''], ...[...sets.keys()].map((s) => [s, s])].filter((x) => x[1]);
    $('isSets').replaceChildren(...chips.map(([k, t]) => btn(t, () => { set = k; paintWords(); }, { 'aria-pressed': String(k === set), 'aria-label': k === FAVES ? `Favorites, ${stars.size}` : k === YOURS ? `Yours, ${made.length}` : t })));
    $('isGrid').replaceChildren(...all.map((x) => {
      const b = btn('', () => pick(x), { 'aria-label': nameOf(x) }), im = new Image(), s = document.createElement('span'); b.className = 'thumb'; im.alt = ''; im.src = x.thumb || x.item.thumb || x.item.src; s.textContent = set === FAVES ? nameOf(x) : x.item.name; b.append(im, s);
      if (set !== FAVES && [...stars.values()].some((y) => y.item.id === x.item.id)) { const h = document.createElement('i'); h.className = 'h'; b.append(h); }
      press(b, set === FAVES ? keyOf(x) === keyOf(v) : x.item.id === v.item.id); return b;
    }));
    $('isSetNote').textContent = set === FAVES ? 'Kept on this device until you take the heart off.' : set === YOURS ? 'Kept on this device, newest first.' : 'Sample designs to try the spot with.';
    $('isSheet').hidden = set !== FAVES || !stars.size;
    // remix
    $('isRays').hidden = !rays; $('isPlain').parentElement.firstChild.hidden = !rays; for (const b of $('isRays').children) press(b, b.dataset.k === v.ray); for (const b of $('isInks').children) press(b, b.dataset.k === v.tone);
    $('isMixNote').textContent = rays ? 'The middle stays and the rays are drawn again.' : 'This one keeps its own lines. Its ink can still change.'; $('isPlain').disabled = v.ray === 'Original' && v.tone === 'Original';
    // ideas
    $('isRemote').hidden = !provider; $('isLocal').hidden = !!provider; $('isNearRow').hidden = !provider; $('isFromName').textContent = nameOf(v); $('isPrice').hidden = !!quote; $('isMake').hidden = !quote;
    if (pane === 'ideas' && art && artKey === keyOf(v)) $('isFromPic').src = urlOf(art, 96, true);
    if (provider) $('isSends').textContent = provider.practice ? 'Practice run: no AI is connected, so you get sample designs marked Stand-in. Nothing is sent and nothing is charged.' : sendsWords();
    for (const [id, k] of [['isTabDesigns', 'designs'], ['isTabRemix', 'remix'], ['isTabIdeas', 'ideas']]) press($(id), pane === k); $('isDesigns').hidden = pane !== 'designs'; $('isRemix').hidden = pane !== 'remix'; $('isIdeas').hidden = pane !== 'ideas';
  }
  function sendsWords() { const what = ['your words', $('isFrom').checked && 'this design', $('isNear').checked && 'the flat picture of this patch of skin']; const w = what.filter(Boolean); return `Sent to the image maker: ${w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0]}. Never your photos, your name or the rest of your body.`; }
  function pick(v) { if (pair && showing !== 'Both') showing = 'B'; now = { ...v }; refresh(); }
  function step(d) { const all = list(set); if (!all.length || busy) return; const at = all.findIndex((x) => (set === FAVES ? keyOf(x) === keyOf(now) : x.item.id === now.item.id)); if (at < 0) { pick(all[0]); return; } const next = at + d; if (next >= 0 && next < all.length) { pick(all[next]); return; } if (set === FAVES || set === YOURS) { pick(all[(next + all.length) % all.length]); return; } const names = [...sets.keys()], s = names[(names.indexOf(set) + d + names.length) % names.length], q = list(s); set = s; pick(d > 0 ? q[0] : q[q.length - 1]); }
  function change(part) { now = { ...plain(shown().item), ray: shown().ray, tone: shown().tone, ...part }; if (pair && showing === 'A') showing = 'B'; if (set === FAVES) { const m = now.item; set = m.sample ? m.series : YOURS; } refresh(); }
  function keep() { made = trimMade(made, [...stars.values()].map((v) => ({ id: v.item.id }))); const d = { v: 1, made: made.map(({ id, name, kind, src, thumb }) => ({ id, name, kind, src, thumb })), stars: [...stars.values()].map((v) => ({ id: v.item.id, ray: v.ray, tone: v.tone, thumb: v.thumb })) }; keeping = keeping.then(() => writeKept(d)).catch(() => { if (!closed) say('These could not be kept on this device. They stay until you close this screen, so save the ones you like.'); }); return keeping; }
  function star() { const v = shown(), k = keyOf(v); if (!art || artKey !== k) return; if (stars.has(k)) stars.delete(k); else if (stars.size >= MOST_STARS) { say(`That is ${MOST_STARS} favorites, as many as fit. Take a heart off one first.`); return; } else stars.set(k, { item: v.item, ray: v.ray, tone: v.tone, thumb: urlOf(art, 260, true) }); if (set === FAVES && !stars.size) set = v.item.sample ? v.item.series : YOURS; keep(); paintWords(); }
  async function insert(rows, kind) {
    const t = Date.now().toString(36), items = rows.map((r, i) => ({ id: `${kind === 'made' ? 'M' : 'I'}${t}${i}`, name: String(r.name || 'Untitled').slice(0, 50), kind, src: r.src, thumb: r.thumb, sample: false }));
    if (!items.length) throw new Error('There was no artwork in that.');
    made.push(...items.slice().reverse()); for (const m of items) byId.set(m.id, m); keep(); set = YOURS; pane = 'designs'; if (pair) showing = 'B'; now = plain(items[0]); await refresh();
  }
  const cleaned = (im) => { const c = prepareInk(im, { paper: true, max: 1536 }), r = { src: c.toDataURL('image/png'), thumb: urlOf(c, 260, true) }; free(c); return r; };

  /* ---------- buttons ---------- */
  for (const ray of rayModes) { const b = btn(RAY_WORDS[ray] || ray, () => change({ ray })); b.dataset.k = ray; $('isRays').append(b); }
  for (const tone of inkModes) { const b = btn(tone, () => change({ tone })); b.dataset.k = tone; if (SWATCH[tone]) { const i = document.createElement('i'); i.style.background = SWATCH[tone]; b.prepend(i); } $('isInks').append(b); }
  $('isPrompt').placeholder = PLACEHOLDER;
  for (const [id, k] of [['isTabDesigns', 'designs'], ['isTabRemix', 'remix'], ['isTabIdeas', 'ideas']]) $(id).onclick = () => { pane = k; if (both()) { showing = 'B'; refresh(); } else paintWords(); };
  for (const [id, k] of [['isSkin', 'skin'], ['isBody', 'body'], ['isPhoto0', 'photo0'], ['isPhoto1', 'photo1'], ['isWhite', 'white']]) $(id).onclick = () => { view = k; draw(); };
  $('isPrev').onclick = () => step(-1); $('isNext').onclick = () => step(1); $('isFav').onclick = star; $('isPlain').onclick = () => change({ ray: 'Original', tone: 'Original' });
  $('isPin').onclick = () => { pair = { ...now }; showing = 'B'; pane = pane === 'ideas' ? 'designs' : pane; paintWords(); say('This one is A. Pick or remix another to be B, then flip between them or see both.'); };
  $('isUnpin').onclick = () => { if (showing === 'A') now = { ...pair }; pair = null; showing = 'B'; refresh(); };
  for (const [id, k] of [['isShowA', 'A'], ['isShowB', 'B'], ['isShowBoth', 'Both']]) $(id).onclick = () => { showing = k; refresh(); };
  $('isRecenter').onclick = () => { fit = { dx: 0, dy: 0, scale: 1, turn: 0 }; draw(); };
  $('isSize').addEventListener('input', () => { fit.scale = $('isSize').value / 100; queue(); }); $('isTurn').addEventListener('input', () => { fit.turn = $('isTurn').value * Math.PI / 180; queue(); }); $('isLift').addEventListener('input', () => { fit.dy = -$('isLift').value / 100 * box.h; queue(); });
  $('isRemark').onclick = () => { const p = photo(); if (p) { p.first = p.gap = null; draw(); } };

  // one finger moves the design, two size and turn it; on a new photo two taps mark the ends of the spot
  const pts = new Map(); let grab = null, tapHalf = null;
  const at = (e) => { const r = cv.getBoundingClientRect(), s = Math.min(r.width, r.height); return { x: (e.clientX - r.left - (r.width - s) / 2) * N / s, y: (e.clientY - r.top - (r.height - s) / 2) * N / s }; };
  const hold = () => { const [a, c] = [...pts.values()]; grab = { ...fit, a, mid: c && { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }, len: c && Math.hypot(c.x - a.x, c.y - a.y), ang: c && Math.atan2(c.y - a.y, c.x - a.x) }; };
  cv.addEventListener('pointerdown', (e) => {
    if (!art || busy || (e.pointerType === 'mouse' && e.button)) return; const p = at(e), spot = photo();
    if (spot && !spot.gap) { if (!e.isPrimary) return; const a = { x: (p.x - spot.at.x) / spot.at.k, y: (p.y - spot.at.y) / spot.at.k }; if (a.x < 0 || a.y < 0 || a.x > spot.img.width || a.y > spot.img.height) return; if (!spot.first) spot.first = a; else { const [l, r] = spot.first.x < a.x ? [spot.first, a] : [a, spot.first], width = Math.hypot(r.x - l.x, r.y - l.y); if (width < spot.img.width * 0.03) { say('Those two taps are too close together. Tap the far end of the spot.'); return; } spot.gap = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2, width, turn: Math.atan2(r.y - l.y, r.x - l.x) }; say(''); } draw(); return; }
    if (both() && artB) { const second = box.w >= box.h ? p.y > N / 2 : p.x > N / 2; tapHalf = { id: e.pointerId, which: second ? 'B' : 'A' }; return; }
    if (!frame || pts.size >= 2) return; pts.set(e.pointerId, p); try { cv.setPointerCapture(e.pointerId); } catch { /* gone already */ } hold();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId) || !grab || !frame) return; pts.set(e.pointerId, at(e)); const [a, c] = [...pts.values()], m = c ? { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 } : a, m0 = c ? grab.mid : grab.a, dx = m.x - m0.x, dy = m.y - m0.y, co = Math.cos(frame.turn), si = Math.sin(frame.turn), k = N * frame.w;
    fit.dx = clamp(grab.dx + (co * dx + si * dy) / k, -box.w, box.w); fit.dy = clamp(grab.dy + (co * dy - si * dx) / k, -0.35 * box.h, 0.35 * box.h);
    if (c && grab.len > 20) { fit.scale = clamp(grab.scale * Math.hypot(c.x - a.x, c.y - a.y) / grab.len, 0.35, 1.55); let t = grab.turn + Math.atan2(c.y - a.y, c.x - a.x) - grab.ang; t = Math.atan2(Math.sin(t), Math.cos(t)); fit.turn = Math.abs(t) < 0.05 ? 0 : t; }
    queue();
  });
  cv.addEventListener('pointerup', (e) => { if (tapHalf && tapHalf.id === e.pointerId && both()) { showing = tapHalf.which; refresh(); } tapHalf = null; });
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(k, (e) => { if (pts.delete(e.pointerId)) { if (pts.size) hold(); else grab = null; } });
  cv.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || !frame) return; e.preventDefault(); const s = e.shiftKey ? 0.03 : 0.006; fit.dx = clamp(fit.dx + d[0] * s, -box.w, box.w); fit.dy = clamp(fit.dy + d[1] * s, -0.35 * box.h, 0.35 * box.h); queue(); });

  const files = async (input, most, fn) => { const f = [...input.files].slice(0, most); input.value = ''; if (!f.length) return; working(true); try { await fn(f); } catch (e) { say(e.message); } finally { working(false); draw(); } };
  const opened = async (f) => { if (f.size > 40e6) throw new Error('That picture is over 40 MB. Try a smaller one.'); const u = URL.createObjectURL(f); try { return await picture(u); } finally { URL.revokeObjectURL(u); } };
  $('isBring').onclick = () => $('isArtFiles').click(); $('isTry').onclick = () => $('isPhotoFiles').click();
  $('isArtFiles').onchange = () => files($('isArtFiles'), 12, async (f) => { const rows = []; for (const x of f) { rows.push({ ...cleaned(await opened(x)), name: x.name.replace(/\.[^.]+$/, '') }); if (closed) return; } await insert(rows, 'import'); });
  $('isPhotoFiles').onchange = () => files($('isPhotoFiles'), 2, async (f) => { const got = []; for (const x of f) got.push({ img: copyOf(await opened(x), 2000) }); if (closed) return; for (const p of photos) free(p.img); photos.splice(0, photos.length, ...got); view = 'photo0'; if (both()) showing = 'B'; paintWords(); });

  /* ---------- a flash sheet of the favorites: artwork on white, nothing else ---------- */
  $('isSheet').onclick = async () => {
    working(true);
    try {
      const all = [...stars.values()], cols = all.length === 1 ? 1 : 2, rows = Math.ceil(all.length / cols), W = Math.min(1664, Math.floor(7000 / rows) * cols), tile = Math.floor(W / cols), h = Math.floor(0.72 * tile), c = sheet(W, rows * h), x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, c.height); x.fillStyle = '#171614'; x.textAlign = 'center'; x.font = `500 ${Math.round(tile * 0.035)}px system-ui, sans-serif`;
      for (const [i, v] of all.entries()) { const a = await mixed(v); if (!a) return; const k = Math.min(0.86 * tile / a.width, 0.68 * h / a.height), cx = (i % cols + 0.5) * tile, cy = Math.floor(i / cols) * h; x.drawImage(a, cx - a.width * k / 2, cy + 0.43 * h - a.height * k / 2, a.width * k, a.height * k); x.fillText(nameOf(v), cx, cy + h * 0.9, tile * 0.93); if (a !== art && a !== artB) drop(a); }
      const r = await o.save(c, 'ink-atlas-flash-sheet.png'); free(c); if (r === 'downloaded') say('Flash sheet saved to your downloads.');
    } catch (e) { say('The flash sheet could not be saved. Try again.'); } finally { working(false); draw(); }
  };

  /* ---------- a new idea: words, what goes with them, the price, then the designs ---------- */
  let count = 4; for (const b of $('isCount').children) b.onclick = () => { count = +b.dataset.n; for (const x of $('isCount').children) press(x, x === b); unquote(); };
  function unquote() { quote = null; paintWords(); }
  $('isPrompt').addEventListener('input', () => { if (quote) unquote(); }); for (const id of ['isFrom', 'isNear']) $(id).onchange = unquote;
  $('isNearPic').src = urlOf(guide, 96);
  function brief() { const w = box.w / box.h; return [$('isFrom').checked ? `Make a variation of the attached design (${nameOf(shown())}). Keep what makes it recognizable.` : 'Draw a new tattoo design.', $('isPrompt').value.trim(), `Shape it for a space ${w >= 1 ? w.toFixed(2) + ' times as wide as it is tall' : (1 / w).toFixed(2) + ' times as tall as it is wide'}, about ${lengthOf(box.w * widthCm)} across on skin.`, 'One design on pure white, clean edges, no skin, no frame, no words, no shadow behind it.'].filter(Boolean).join(' '); }
  const noWords = () => { if ($('isPrompt').value.trim()) return false; say('Say what you want first, in your own words.'); $('isPrompt').focus(); return true; };
  const why = (e, then) => ({ refused: 'The image maker turned that idea down. Change the words and try again.', offline: 'There is no internet right now. Your idea stays here, so try again when you are back online.', limit: 'You have reached your limit of new designs for now.', price: 'The price changed. Tap See the price again.' }[e && e.code] || then);
  $('isPrice').onclick = async () => {
    if (!provider || busy || !art || noWords()) return; working(true); say('Getting the price…');
    try {
      const batch = { prompt: brief(), count }; if ($('isFrom').checked) batch.reference = urlOf(art, 1536); if ($('isNear').checked) { batch.guide = urlOf(guide, 1024); batch.mask = urlOf(mask, 1024); }
      const q = await provider.quote({ count, prompt: batch.prompt, inputs: ['guide', 'mask', 'reference'].filter((k) => batch[k]).map((k) => ({ role: k, chars: batch[k].length })) }, stopper.signal); if (closed) return;
      if (!q || !q.id || !Number.isFinite(q.totalUSD) || q.totalUSD < 0) throw new Error('no price');
      quote = { id: q.id, batch: Object.freeze(batch) }; $('isMake').textContent = provider.practice ? `Show ${count === 1 ? 'a stand-in' : count + ' stand-ins'}, free` : `Make ${count === 1 ? '1 design' : count + ' designs'}, up to $${(Math.ceil(q.totalUSD * 100) / 100).toFixed(2)}`; say(provider.practice ? '' : 'Nothing is made or charged until you tap the button with the price.'); paintWords();
    } catch (e) { if (!closed) say(why(e, 'The price could not be fetched, so nothing was started.')); } finally { working(false); draw(); }
  };
  let making = false;
  $('isMake').onclick = async () => {
    if (!provider || !quote || busy) return; const { id, batch } = quote; quote = null; making = true; working(true); say(provider.practice ? 'Getting stand-ins…' : 'Drawing. This can take a minute or two. Keep this screen open.');
    try {
      const rows = await provider.generate(id, batch, stopper.signal); if (closed) return; if (!Array.isArray(rows) || !rows.length || rows.length > batch.count) throw new Error('bad batch');
      const got = []; let bad = 0; for (const r of rows) { try { if (!r || typeof r.src !== 'string' || !r.src.startsWith('data:image/png;base64,') || r.src.length > 8.5e6) throw new Error('bad'); got.push({ ...cleaned(await picture(r.src)), name: r.name }); } catch { bad++; } }
      if (!got.length) throw new Error('bad batch'); await insert(got, 'made'); if (bad) say(`${bad} of ${rows.length} could not be opened. The rest are here.`);
    } catch (e) { if (!closed) { paintWords(); say(why(e, provider.practice ? 'The stand-ins could not be opened.' : 'The designs did not arrive. You may still have been charged, so check before trying again.')); } } finally { making = false; working(false); draw(); }
  };
  $('isCopy').onclick = async () => { if (noWords()) return; const t = brief(), f = $('isFallback'); try { await navigator.clipboard.writeText(t); f.hidden = true; say('Copied. Paste it into your image maker with the picture, then import what it draws.'); } catch { f.hidden = false; f.value = t; f.focus(); f.select(); say('Copy the words in the box below.'); } };
  $('isSaveRef').onclick = async () => { if (!art) return; const c = copyOf(art, 1536), cg = c.getContext('2d'); cg.globalCompositeOperation = 'destination-over'; cg.fillStyle = '#fff'; cg.fillRect(0, 0, c.width, c.height); try { if (await o.save(c, 'ink-atlas-design.png') === 'downloaded') say('Picture saved to your downloads.'); } catch { say('The picture could not be saved. Try again.'); } free(c); };

  /* ---------- adding it, and leaving ---------- */
  const done = new Promise((res) => dlg.addEventListener('close', () => { const ok = dlg.returnValue === 'added'; closed = true; run++; bodyRun++; clearTimeout(bodyTimer); cancelAnimationFrame(raf); stopper.abort(); for (const c of [art, artB, half, edge, scratch, scratchB, cv, ...cache.values(), ...photos.map((p) => p.img)]) free(c); cache.clear(); bodies.clear(); dlg.remove(); keeping.finally(() => res(ok)); }, { once: true }));
  async function add() {
    if (busy || !ready()) return; working(true); say('');
    let c = null; try { c = finished(shown(), art); if (await o.onCommit({ canvas: c, name: nameOf(shown()) })) { dlg.close('added'); return; } say('It could not be added just now. Nothing on your body changed.'); } catch (e) { say('It could not be added just now. Nothing on your body changed.'); } finally { free(c); if (!closed) { working(false); draw(); } }
  }
  $('isAdd').onclick = () => { if (busy || !ready()) return; if (!(last.lost > 0.012)) { add(); return; } asked = true; draw(); say(`About ${Math.max(1, Math.round(last.lost * 100))}% of this design falls outside your spot and would be cut off.`, btn('Go back', () => { asked = null; say(''); draw(); }), btn('Add it cut', () => { asked = null; add(); })); };
  let leaving = false; function leave() { if (making && !leaving && !provider.practice) { leaving = true; $('isMain').inert = false; say('Designs are still being drawn, and leaving now loses them. You may still be charged.', btn('Stay', () => { leaving = false; $('isMain').inert = busy; say('Still drawing…'); }), btn('Leave', () => dlg.close('cancel'))); return; } if (busy && !making) return; dlg.close('cancel'); }
  $('isCancel').onclick = leave; dlg.addEventListener('cancel', (e) => { e.preventDefault(); leave(); }); dlg.addEventListener('paste', (e) => e.stopPropagation());
  dlg.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); leave(); } });

  if (o.spot) $('isWhere').textContent = ' on the ' + o.spot;
  try { dlg.showModal(); $('isCanvas').focus({ preventScroll: true }); await refresh(); } catch (e) { dlg.close('cancel'); throw e; }
  return done;
}
