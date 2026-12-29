// Offline mode (2026-12-22, Jake: "I need an offline mode").
//
// The app itself (pages, scripts, three.js, the body, fonts, the scan reader) is kept on the device by
// the service worker at the first visit (vite.config.js, precache). The photo tools' runtime and models
// in vision/ are big (about 50 MB) and keep the same names from one version to the next, so they are
// fetched here, one at a time, in the background after the app opens, into the cache the service worker
// reads them from (__VISION_CACHE__, named after their contents). Older vision caches of this copy are
// removed. The saves are never touched: they live in IndexedDB, and this only checks that there is room
// before it adds anything, so a nearly full iPad keeps its space for the work.
//
// Pure parts (vision file list, room check, words) are exported for offline-unit.mjs.

export const MODELS = ['magic_touch.tflite', 'pose_landmarker_full.task', 'face_landmarker.task', 'hair_segmenter.tflite', 'selfie_multiclass_256x256.tflite'];
// The runtime MediaPipe picks on this device: the SIMD build where WebAssembly SIMD works (every iPad
// on iPadOS 16.4 and later), the plain build otherwise. The choice is MediaPipe's own
// (FilesetResolver.isSimdSupported, the test forVisionTasks runs).
export function visionFiles(simd) {
  const rt = simd ? 'vision_wasm_internal' : 'vision_wasm_nosimd_internal';
  return [rt + '.js', rt + '.wasm', ...MODELS];
}
// About how much the photo tools add, and how much room must stay free for saves afterwards.
export const VISION_MB = 50, KEEP_FREE_MB = 300;
// estimate: navigator.storage.estimate()'s answer or null. True when there is room, or when the
// browser does not say (WebKit before 17 answers nothing; the cache then simply fills as before).
export function roomFor(estimate, mb = VISION_MB) {
  if (!estimate || !(estimate.quota > 0)) return true;
  return estimate.quota - (estimate.usage || 0) > (mb + KEEP_FREE_MB) * 1e6;
}

// A phone is often on mobile data, and an iPhone never says so: it is asked first, once, before the photo
// tools come down (2026-12-24). So is any device set to save data. A tool used there still gets its own part.
export const asksFirst = (w, h, saveData) => !!saveData || Math.min(w || 9999, h || 9999) < 600;

// What the "Use with no internet" line says. s: { sw, core, got, total, phase, online }
// phase: 'idle' | 'ask' | 'getting' | 'ready' | 'noroom' | 'failed'
export function offlineWords(s) {
  if (!s.sw) return "This browser can't keep Ink It Through for use with no internet. Your saves still stay on this device.";
  if (!s.core) return s.online ? 'Getting ready to open with no internet. Keep this page open a moment.' : 'Ink It Through gets ready for no internet the next time it opens online.';
  if (s.phase === 'ready') return 'Ready. Ink It Through opens and works here with no internet, photo tools included.';
  if (s.phase === 'ask') return 'Opens with no internet. Tap to get the photo tools too, about ' + VISION_MB + ' MB. Wi-Fi is best.';
  if (s.phase === 'getting') return `Opens with no internet. Getting the photo tools ready too: ${s.got} of ${s.total}.`;
  if (s.phase === 'noroom') return 'Opens with no internet. The photo tools need about ' + VISION_MB + ' MB more free space on this device to work offline too.';
  return s.online ? 'Opens with no internet. The photo tools get ready in a moment.' : "Opens with no internet. The photo tools get ready next time you're online.";
}
// Said by a photo tool that could not load its model with no internet.
export const TOOL_OFFLINE = "This tool needs the internet once to get ready on this device. Try it again once you're online.";
export function toolError(e) { return typeof navigator !== 'undefined' && navigator.onLine === false ? new Error(TOOL_OFFLINE) : e; }

/* ---------- on the device ---------- */
const OWN = typeof __VISION_CACHE__ === 'string' ? __VISION_CACHE__ : 'ink-atlas-vision';
// every vision cache this copy ever made (the preview copy's start with ink-atlas-preview-vision)
const MINE = OWN.startsWith('ink-atlas-preview-vision') ? /^ink-atlas-preview-vision/ : /^ink-atlas-vision/;

export function startOffline({ toast, busy, onWords }) {
  const st = { sw: 'serviceWorker' in navigator && typeof caches !== 'undefined', core: false, got: 0, total: 0, phase: 'idle', online: navigator.onLine !== false };
  const YES = 'ia-offline-photo';
  const ask = () => { try { return !localStorage.getItem(YES) && asksFirst(screen.width, screen.height, navigator.connection && navigator.connection.saveData); } catch (e) { return false; } };
  const say = () => { if (onWords) onWords(offlineWords(st), st); };
  const base = (import.meta.env && import.meta.env.BASE_URL) || '/';
  const url = (f) => new URL(base + 'vision/' + f, location.href).href;
  let running = false;

  async function coreReady() {
    if (!st.sw) return false;
    try { const r = await navigator.serviceWorker.getRegistration(); st.core = !!(r && r.active); } catch (e) { st.core = false; }
    return st.core;
  }
  async function getVision() {
    if (running || !st.sw) return;
    running = true;
    try {
      const { FilesetResolver } = await import('@mediapipe/tasks-vision');
      const files = visionFiles(await FilesetResolver.isSimdSupported()); st.total = files.length;
      const cache = await caches.open(OWN);
      // once this copy's set is whole, the sets older copies read go, in this copy's own caches only
      const tidy = async () => { try { for (const k of await caches.keys()) if (MINE.test(k) && k !== OWN) await caches.delete(k); } catch (e) { /* kept */ } };
      const have = []; for (const f of files) if (await cache.match(url(f))) have.push(f);
      st.got = have.length;
      if (have.length === files.length) { st.phase = 'ready'; say(); await tidy(); return; }
      if (navigator.onLine === false) { st.phase = 'idle'; say(); return; }
      if (ask()) { st.phase = 'ask'; say(); return; }
      let est = null; try { est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; } catch (e) { est = null; }
      if (!roomFor(est)) { st.phase = 'noroom'; say(); return; }
      st.phase = 'getting'; say();
      for (const f of files) {
        if (have.includes(f)) continue;
        // wait while a finger is on the body or a big workspace is open, so nothing competes with the work
        for (let i = 0; i < 120 && busy && busy(); i++) await new Promise((r) => setTimeout(r, 2000));
        // ?offline=1 keeps the service worker's own route out of it (one write, straight to disk)
        const res = await fetch(url(f) + '?offline=1', { cache: 'no-store' });
        if (!res.ok) throw new Error('Could not get ' + f + ' (' + res.status + ')');
        await cache.put(url(f), res);
        st.got++; say();
      }
      st.phase = 'ready'; say(); await tidy();
    } catch (e) {
      st.phase = navigator.onLine === false ? 'idle' : 'failed'; say();
    } finally { running = false; }
  }
  // The scripted checks run hundreds of fresh browsers: they skip the 50 MB fetch unless a check asks
  // for it (t366), so they test the app and not the network. A person's browser is never automated.
  const quiet = () => { try { return navigator.webdriver && !localStorage.getItem('ia-offline-fetch'); } catch (e) { return false; } };
  async function check() { await coreReady(); say(); if (st.core && !quiet()) await getVision(); }

  let toldOff = false;
  addEventListener('offline', () => {
    st.online = false; say();
    if (!toldOff) { toldOff = true; toast(st.core ? "You're offline. Ink It Through keeps working and saving on this device." : "You're offline. Your work keeps saving on this device."); }
  });
  addEventListener('online', () => { st.online = true; say(); if (toldOff) toast("You're back online."); toldOff = false; if (st.phase !== 'ready') setTimeout(check, 3000); });
  if (st.sw) navigator.serviceWorker.addEventListener('controllerchange', () => setTimeout(check, 3000));
  // a quick look first (is the app kept, are the photo tools already here), so the line is right at
  // once, even when opened with no internet; the fetching waits until the app has opened and settled,
  // so the first look at the body is never slowed down
  async function look() {
    if (!(await coreReady())) { say(); return; }
    try {
      const { FilesetResolver } = await import('@mediapipe/tasks-vision');
      const files = visionFiles(await FilesetResolver.isSimdSupported()), cache = await caches.open(OWN);
      let n = 0; for (const f of files) if (await cache.match(url(f))) n++;
      st.total = files.length; st.got = n; if (n === files.length) st.phase = 'ready';
    } catch (e) { /* the full check later says */ }
    say();
  }
  setTimeout(look, 1500);
  setTimeout(check, 8000);
  say();
  return {
    state: () => ({ ...st }),
    words: () => offlineWords(st),
    check,
    // the person said yes to the photo tools on a phone: remembered on this device
    getTools() { try { localStorage.setItem(YES, '1'); } catch (e) { /* this time only */ } return check(); },
  };
}
