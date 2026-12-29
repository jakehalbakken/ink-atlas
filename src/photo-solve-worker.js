// Fits the body to photos away from the screen, so the iPad stays smooth while it works.
// In: what fitPhotos takes. Out: { progress } messages, then { done } or { error }.
import { fitPhotos } from './photo-solve.js';

self.onmessage = (e) => {
  try {
    let last = 0;
    const done = fitPhotos({ ...e.data, progress: (f) => { if (f - last > 0.01) { last = f; self.postMessage({ progress: f }); } } });
    self.postMessage({ done });
  } catch (err) { self.postMessage({ error: String((err && err.message) || err) }); }
};
