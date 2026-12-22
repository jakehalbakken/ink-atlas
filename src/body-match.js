// Runs the photo side of "Match a photo of me" in the browser: MediaPipe's pose landmarker
// finds the person and their joints, then the maths in body-photo.js measures and fits. The
// model loads on first use from vision/ and is cached for offline use.
import { shapePositions, COUNTS } from './mesh.js';
import { createRestRig, POSE_BONES, boneWeightSum } from './pose.js';
import { measurePhoto, measureBody, fitBody, relativeTo, searchFor, KEYS } from './body-photo.js';
import { toolError } from './offline.js';

// The landmarker puts its shoulder and hip points a little differently from the body's own
// joints, and the outline of a photo is a little wider than the 3D mesh. These factors were
// measured by photographing the 3D body itself at several shapes and reading it back
// (tools/tests/t58-body-photo.mjs prints them), so a photo of the 3D body fits back to itself.
export const CALIBRATION = { shoulders: 1.075, chest: 1.0, waist: 1.02, hips: 1.01, thigh: 1.01, torso: 0.98, legs: 1.08, chestD: 1.005, waistD: 0.99, hipsD: 0.95 };
// The depths (a photo side on) were measured the same way from the 3D body's own side outline
// (tools/tests/side-photo-unit.mjs prints them).

let ready = null, dropTimer = 0;
const base = () => (import.meta.env && import.meta.env.BASE_URL) || '/';
export function loadPoseFinder() {
  clearTimeout(dropTimer);
  if (!ready) {
    ready = (async () => {
      const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
      const files = await FilesetResolver.forVisionTasks(new URL(base() + 'vision', location.href).href);
      return PoseLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: new URL(base() + 'vision/pose_landmarker_full.task', location.href).href, delegate: 'CPU' },
        runningMode: 'IMAGE', numPoses: 1, outputSegmentationMasks: true, minPoseDetectionConfidence: 0.4,
      });
    })().catch((e) => { throw toolError(e); }); // with no internet and the model not kept yet, say so plainly
    ready.catch(() => { ready = null; });
  }
  return ready;
}

// Once the screens that read photos close, the model and the memory it works in are given back after
// a short while (sooner opened again, it is kept): an iPad holding it on top of a big project closed
// the page when a new picture was picked (2026-11-27).
export function releasePoseFinder(after = 20000) {
  clearTimeout(dropTimer);
  dropTimer = setTimeout(() => { const r = ready; ready = null; if (r) r.then((m) => { try { m.close(); } catch (e) { /* already gone */ } }, () => {}); }, after);
}

// source: an image or canvas. Returns { lm, mask, w, h, canvas, ratios, problems } or throws a
// plain sentence when no one is found.
export async function readBodyPhoto(source, opts = {}) {
  const sw = source.naturalWidth || source.videoWidth || source.width, sh = source.naturalHeight || source.videoHeight || source.height;
  if (!sw || !sh) throw new Error('That picture could not be opened.');
  const k = Math.min(1, 1280 / Math.max(sw, sh)), w = Math.round(sw * k), h = Math.round(sh * k);
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  canvas.getContext('2d', { willReadFrequently: true }).drawImage(source, 0, 0, w, h); // read back for the ink, the tone and the back (QA batch 63)
  const finder = await loadPoseFinder();
  const res = finder.detect(canvas);
  const lm = res.landmarks && res.landmarks[0];
  const m = res.segmentationMasks && res.segmentationMasks[0];
  if (!lm || !m) { if (m) m.close(); throw new Error('I could not find a person in that photo. Try one that shows at least your upper body.'); }
  let mask = m.getAsFloat32Array(); const mw = m.width, mh = m.height;
  mask = new Float32Array(mask); m.close();
  if (mw !== w || mh !== h) { const out = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = mask[Math.min(mh - 1, Math.floor(y * mh / h)) * mw + Math.min(mw - 1, Math.floor(x * mw / w))]; mask = out; }
  return { lm, mask, w, h, canvas, ...measurePhoto(lm, mask, w, h, opts) };
}

let parts = null;
export function bodyMeasure(params) {
  if (!parts) {
    const arm = POSE_BONES.map((b) => b.name).filter((n) => /^(upperarm|lowerarm|wrist|finger|metacarpal)/.test(n));
    parts = { arm: boneWeightSum(arm), legL: boneWeightSum(['upperleg01.L', 'upperleg02.L']) };
  }
  return measureBody(shapePositions(params), createRestRig(params).joints, POSE_BONES, parts, COUNTS.body);
}

// The body settings that match the photo, starting from the current ones. read: what
// measurePhoto gave ({ ratios, ref, parts }). Only the sliders of the parts the photo shows move.
export function fitToPhoto(read, start) {
  const { ratios, ref = 'height', parts = KEYS.filter((k) => Number.isFinite(ratios[k])) } = read;
  const cal = (k) => (k === 'height' ? 1 : CALIBRATION[k]);
  const target = {}; for (const k of KEYS) target[k] = ratios[k] * CALIBRATION[k] / cal(ref);
  return fitBody(target, start, (p) => relativeTo(bodyMeasure(p), ref), { search: searchFor(parts, ref) });
}
