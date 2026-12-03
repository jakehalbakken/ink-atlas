// Clean up keeps two pictures so a later Clean up can carry on where it stopped: the whole working
// picture (what Crop and Trim cut down from) and the picture Restore paints back. They used to sit as
// text inside the project, so every undo step, every save and every earlier save copied both of them
// whole, and a big project with a few cleaned photos ran the iPad out of memory (2026-12-03, QA batch 56).
// Now each is an ordinary picture record and the project keeps only its key. Pure: the caller stores
// the pictures (put returns a key for a picture's text) and reads them back (get gives a key's text).
const HEX = /^[a-f0-9]{64}$/;
const okKey = (k) => typeof k === 'string' && k.length > 0 && k.length <= 512;
const inline = (s) => !!s && typeof s === 'object' && (typeof s.workingDataUrl === 'string' || typeof s.restoreDataUrl === 'string');
const crop = (c) => {
  if (!c || !['x', 'y', 'w', 'h'].every((k) => Number.isInteger(c[k])) || c.x < 0 || c.y < 0 || c.w < 1 || c.h < 1 || c.x + c.w > 1600 || c.y + c.h > 1600) throw new Error('Invalid cleanup session crop');
  return { x: c.x, y: c.y, w: c.w, h: c.h };
};

// The form the project keeps.
export function validStoredSession(v) {
  if (!v || v.version !== 1 || !HEX.test(v.sourceHash) || !HEX.test(v.outputHash) || !okKey(v.working) || !okKey(v.restore)) throw new Error('Invalid stored cleanup session');
  return { version: 1, sourceHash: v.sourceHash, outputHash: v.outputHash, working: v.working, restore: v.restore, crop: crop(v.crop) };
}

// A session as Clean up hands it back (two picture texts) into the form the project keeps.
export function storedSession(session, put) {
  return validStoredSession({ version: 1, sourceHash: session.sourceHash, outputHash: session.outputHash, working: put(session.workingDataUrl), restore: put(session.restoreDataUrl), crop: session.crop });
}

// The session Clean up needs, from either form. Null when a picture it needs is not here, so Clean up
// opens fresh on the picture as it is rather than failing.
export async function fullSession(s, get) {
  if (!s || typeof s !== 'object') return null;
  if (inline(s)) return s;
  let v; try { v = validStoredSession(s); } catch (e) { return null; }
  const [w, r] = await Promise.all([get(v.working), get(v.restore)]);
  if (typeof w !== 'string' || typeof r !== 'string' || !w.startsWith('data:image/') || !r.startsWith('data:image/')) return null;
  return { version: 1, sourceHash: v.sourceHash, outputHash: v.outputHash, workingDataUrl: w, restoreDataUrl: r, crop: v.crop };
}

// The picture keys a project's artwork record holds for its Clean up session.
export function sessionKeys(rec) {
  const s = rec && rec.cleanupSession;
  if (!s || typeof s !== 'object' || inline(s)) return [];
  return [s.working, s.restore].filter(okKey);
}

// Every artwork record still holding its session pictures as text, in the project and in its named
// layouts and checkpoints, gets them moved out to picture records. The same text found twice (a layout
// keeps a copy of the record) is stored once. A session that is damaged is dropped, as Clean up could
// not have used it: the picture itself is never touched. Returns how many records changed.
export function liftSessions(state, put) {
  let n = 0;
  const seen = new Map(), key = (u) => { if (!seen.has(u)) seen.set(u, put(u)); return seen.get(u); };
  const scan = (s) => {
    const recs = s && s.artworks;
    if (!recs || typeof recs !== 'object' || Array.isArray(recs)) return;
    for (const rec of Object.values(recs)) {
      if (!rec || typeof rec !== 'object' || !inline(rec.cleanupSession)) continue;
      const v = rec.cleanupSession;
      const good = typeof v.workingDataUrl === 'string' && typeof v.restoreDataUrl === 'string' && v.workingDataUrl.startsWith('data:image/') && v.restoreDataUrl.startsWith('data:image/');
      let next = null;
      if (good) { try { next = validStoredSession({ version: v.version, sourceHash: v.sourceHash, outputHash: v.outputHash, working: 'x', restore: 'x', crop: v.crop }); } catch (e) { next = null; } }
      if (next) { next.working = key(v.workingDataUrl); next.restore = key(v.restoreDataUrl); rec.cleanupSession = next; }
      else delete rec.cleanupSession;
      n++;
    }
  };
  scan(state);
  for (const group of ['layouts', 'checkpoints']) for (const s of Array.isArray(state && state[group]) ? state[group] : []) scan(s && (s.state || s));
  return n;
}

// Cheap check: does anything still hold session pictures as text?
export function hasInlineSessions(state) {
  const any = (s) => { const recs = s && s.artworks; if (!recs || typeof recs !== 'object') return false; for (const rec of Object.values(recs)) if (rec && inline(rec.cleanupSession)) return true; return false; };
  if (any(state)) return true;
  for (const group of ['layouts', 'checkpoints']) for (const s of Array.isArray(state && state[group]) ? state[group] : []) if (any(s && (s.state || s))) return true;
  return false;
}
