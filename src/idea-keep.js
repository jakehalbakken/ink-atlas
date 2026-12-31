// What Try designs keeps on this device between visits: the versions you hearted, and the artwork that was
// imported or generated there, so a design that was paid for is never lost with the page. Its own IndexedDB
// database `ink-atlas-ideas`, never in the project, the backups or the account. Photos are never kept.
const DB = 'ink-atlas-ideas', STORE = 'kept', KEY = 'studio';
export const MOST_MADE = 24, MOST_STARS = 24, MOST_CHARS = 8.5e6;

let dbp = null;
function open() {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('No storage'));
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => { const db = r.result; db.onversionchange = db.onclose = () => { db.close(); dbp = null; }; res(db); };
    r.onerror = () => { dbp = null; rej(r.error); }; r.onblocked = () => { dbp = null; rej(new Error('Storage blocked')); };
  });
  return dbp;
}
async function run(mode, fn) {
  const db = await open();
  return new Promise((res, rej) => {
    let t; try { t = db.transaction(STORE, mode); } catch (e) { dbp = null; rej(e); return; }
    const q = fn(t.objectStore(STORE));
    t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error || new Error('Storage failed'));
  });
}

const words = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const isPng = (v) => typeof v === 'string' && v.startsWith('data:image/png;base64,') && v.length <= MOST_CHARS;
// What was stored, with anything that does not look right left out. rays and inks: the names allowed.
export function cleanKept(d, { rays, inks, sampleIds }) {
  const out = { v: 1, made: [], stars: [] };
  if (!d || typeof d !== 'object' || d.v !== 1) return out;
  const ids = new Set();
  for (const m of Array.isArray(d.made) ? d.made : []) {
    if (!m || typeof m.id !== 'string' || !m.id || ids.has(m.id) || sampleIds.has(m.id) || !isPng(m.src)) continue;
    ids.add(m.id); out.made.push({ id: m.id.slice(0, 40), name: words(m.name, 50) || 'Untitled', kind: m.kind === 'made' ? 'made' : 'import', src: m.src, thumb: isPng(m.thumb) ? m.thumb : null });
  }
  for (const s of Array.isArray(d.stars) ? d.stars : []) {
    if (!s || !(ids.has(s.id) || sampleIds.has(s.id)) || !rays.includes(s.ray) || !inks.includes(s.tone)) continue;
    if (out.stars.length < MOST_STARS && !out.stars.some((x) => x.id === s.id && x.ray === s.ray && x.tone === s.tone)) out.stars.push({ id: s.id, ray: s.ray, tone: s.tone, thumb: isPng(s.thumb) ? s.thumb : null });
  }
  return out;
}
// The newest ones, and every hearted one however old.
export function trimMade(made, stars, most = MOST_MADE) {
  const liked = new Set(stars.map((s) => s.id)), keep = new Set(made.filter((m) => liked.has(m.id)));
  for (let i = made.length - 1; i >= 0 && keep.size < most; i--) keep.add(made[i]);
  return made.filter((m) => keep.has(m));
}
export async function readKept(rules) { try { return cleanKept(await run('readonly', (s) => s.get(KEY)), rules); } catch (e) { return cleanKept(null, rules); } }
export async function writeKept(d) { await run('readwrite', (s) => s.put(d, KEY)); return true; }
