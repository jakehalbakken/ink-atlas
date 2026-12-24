// A preview copy (built with VITE_PREVIEW=1 and served at /ink-atlas/preview/) is on the same site
// as the live app, so the device would hand it the same saves. Before anything else runs, everything
// a preview keeps on the device gets its own names: it never reads or writes the live project, its
// earlier saves, the shelf, drafts or settings, and the live app never sees what a preview kept.
// The live build leaves storage exactly as it was. Imported first by app.js.
export const PREVIEW = import.meta.env.VITE_PREVIEW === '1';
export const PREVIEW_PREFIX = 'preview:';

export function separateStorage(win, P = PREVIEW_PREFIX) {
  const idb = win.indexedDB;
  if (idb) {
    const open = idb.open.bind(idb), del = idb.deleteDatabase.bind(idb), list = idb.databases && idb.databases.bind(idb);
    idb.open = (name, ...rest) => open(P + name, ...rest);
    idb.deleteDatabase = (name) => del(P + name);
    if (list) idb.databases = async () => (await list()).filter((d) => typeof d.name === 'string' && d.name.startsWith(P)).map((d) => ({ ...d, name: d.name.slice(P.length) }));
  }
  let ls = null; try { ls = win.localStorage; } catch (e) { ls = null; }
  if (ls) {
    const keys = () => { const out = []; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.startsWith(P)) out.push(k.slice(P.length)); } return out; };
    const own = {
      getItem: (k) => ls.getItem(P + k),
      setItem: (k, v) => ls.setItem(P + k, v),
      removeItem: (k) => ls.removeItem(P + k),
      key: (i) => keys()[i] ?? null,
      get length() { return keys().length; },
      clear: () => { for (const k of keys()) ls.removeItem(P + k); },
    };
    Object.defineProperty(win, 'localStorage', { value: own, configurable: true });
  }
}

if (PREVIEW && typeof window !== 'undefined') {
  separateStorage(window);
  document.title = 'Ink It Through Preview';
  const name = document.querySelector('.brand b'); if (name) name.textContent = 'Ink It Through Preview';
}
