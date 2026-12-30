// Find any tool by typing: plain maths, no page. Each item is { label, where, desc, words };
// the app builds the list from its own panels at the moment of the search, so a button that is
// added later is found with no change here.

export function fold(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9\s]+/g, ' ').replace(/\s+/g, ' ').trim();
}
const toks = (s) => fold(s).split(' ').filter(Boolean);

// a few words people type that the labels don't use, keyed by a word that is in the label
export const EXTRA_WORDS = {
  clean: 'erase eraser rub background remove crop cut out photoshop fix edit blur sharpen levels curves contrast brightness threshold',
  stencil: 'print transfer outline lines artist phomemo thermal sheet paper', print: 'stencil paper pdf',
  size: 'bigger smaller width inches resize scale', width: 'size bigger smaller inches resize scale',
  turn: 'rotate angle', warp: 'distort curve transform perspective', bend: 'distort curve transform',
  mirror: 'flip reverse', blend: 'colour color hue tint recolour recolor multiply mode', color: 'colour hue tint recolor recolour', colors: 'colour colours',
  share: 'send export', undo: 'back history', camera: 'ar live',
  photo: 'picture image', picture: 'photo image save screenshot png', pose: 'arms move position posture', hair: 'haircut',
  tape: 'measure ruler length distance', pain: 'hurt sore painful', aging: 'heal healed fade age old',
  procreate: 'draw drawing paint ipad', draw: 'pencil sketch paint', layers: 'list order merge folder folders rename name',
  duplicate: 'copy clone', delete: 'remove bin trash', remove: 'delete bin trash', hide: 'show eye visible',
  lock: 'freeze pin', light: 'lighting sun daylight', clothes: 'outfit shirt tshirt shorts jeans pants leggings sweatshirt hoodie bra underwear wear cover',
  measure: 'inches tape size', approval: 'artist client yes approve', sittings: 'session appointment calendar schedule',
  wrap: 'around sleeve band', account: 'sign in login cloud sync', saves: 'lost restore recover backup',
  skin: 'tone colour color', face: 'selfie', scan: '3d lidar polycam scaniverse', spots: 'placement where location',
  sort: 'folder folders area areas', select: 'multi multiple several many pick', add: 'new upload import artwork picture image',
  center: 'centre middle', gray: 'grey', see: 'eyes mirror selfie myself', open: 'room space covered free empty', height: 'tall short',
  type: 'gender sex', eye: 'colour color iris', cost: 'price money rate hours', time: 'hours long', layout: 'alternatives options compare',
  new: 'whats help features news',
  strength: 'opacity transparency transparent lighter darker faint',
  projects: 'project new rename duplicate archive shelf', plan: 'project projects', view: 'zoom camera',
};
// small words that carry no meaning in a search like "how do I blur it", left out unless they are all there is
const STOP = new Set('a an the to i me do does can could would should how where is it of for in what with this that please make get want need use you your we be'.split(' '));

// one letter wrong, missing, extra or two swapped, for words of six letters or more (stencel for stencil)
function nearly(a, b) {
  if (a.length < 6 || b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, miss = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++miss > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++;
    else if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; } else { i++; j++; }
  }
  return miss + (a.length - i) + (b.length - j) <= 1;
}

// score one item; 0 means it does not match every typed word
export function score(item, query) {
  let q = toks(query); if (!q.length) return 0;
  const keep = q.filter((w) => !STOP.has(w)); if (keep.length) q = keep;
  const label = toks(item.label), more = toks([item.where, item.desc, item.words].join(' '));
  const lab = fold(item.label), whole = fold(query);
  let s = 0;
  for (const w of q) {
    let best = 0;
    for (const t of label) { if (t === w) best = Math.max(best, 4); else if (t.startsWith(w)) best = Math.max(best, 3); else if (w.length >= 3 && t.includes(w)) best = Math.max(best, 2); }
    // a word typed without its space (backup for Back up, cutout for Cut out) still finds it
    if (!best && w.length >= 4 && lab.replace(/ /g, '').includes(w)) best = 3;
    if (!best) for (const t of label) if (nearly(w, t)) { best = 2; break; }
    if (best < 2) for (const t of more) { if (t === w || t.startsWith(w)) best = Math.max(best, 1); }
    if (!best) return 0;
    s += best;
  }
  if (lab.startsWith(whole)) s += 5; else if (lab.includes(whole)) s += 2;
  return s - label.length * 0.01; // shorter labels first when equal
}

// the best matches, one per label and place (and per tattoo), best first
export function search(items, query, limit = 30) {
  const seen = new Set(), out = [];
  for (const it of items) { const s = score(it, query); if (s > 0) out.push([s, it]); }
  out.sort((a, b) => b[0] - a[0]);
  const res = [];
  for (const [, it] of out) { const k = fold(it.label) + '|' + fold(it.where) + (it.tattoo ? '|' + it.tattoo : ''); /* each tattoo is its own row, even two with one name (QA batch 161) */ if (seen.has(k)) continue; seen.add(k); res.push(it); if (res.length >= limit) break; }
  return res;
}

// extra words for a label, from the words in it
export function wordsFor(label) {
  const add = [];
  for (const w of toks(label)) for (const [k, v] of Object.entries(EXTRA_WORDS)) if (w.startsWith(k)) add.push(v);
  return add.join(' ');
}
