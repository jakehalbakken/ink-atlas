import { PREVIEW } from './preview.js'; // first: a preview copy keeps its own storage (see preview.js)
import { visibleInkAt, rankedInkHits, cycleInkHit } from './ink-picking.js';
import * as THREE from 'three';
import { INDEX, COUNTS, EYES, MARKS, shapePositions, shapePositionsV1, legacyPositions, shapeWithJoints } from './mesh.js';
import { MEASURES, measureBody, unitsToInches, inchText, parseInches, matchMeasurements } from './body-measure.js';
import { openPad } from './num-pad.js';
import { createMeasureMe, measureSteps } from './measure-me.js';
import { FIT_GROUPS, fitVisible, fitFromV47 } from './fit.js';
import { rehomeGroinInk } from './groin-ink.js';
import { createSkin, updateSkin, setSkinFace, skinFaceOn, setSkinHair, setSkinBeard, setSkinBodyHair, setSkinIris, skinIrisHex, skinPhotoIrisHex } from './skin.js';
import { HAIR_STYLES, HAIR_COLOURS } from './hair.js';
import { BEARD_STYLES } from './beard.js';
import { createHairShell, createHairStrands } from './hair-shell.js';
import { buildStrands, buildBeard, skullMove } from './hair-strands.js';
import { FACE_MAP } from './face-map.js';
import { landmarks3D, faceMorph } from './face-fit.js';
import { FACE_DEPTH } from './face-depth.js';
import { buildAdjacency, buildDecal, UV_MARGIN, limbPrepStats, limbPrepReset } from './decal.js';
import './slider.js';
import {twoPointerDelta,twoFingerIntent,wrapAngle,planTapPlacement} from './view-gestures.js';
import {findLiveAlignment,findCentreLine} from './live-alignment.js';
import { editArtwork, edgeKind } from './cleanup.js';
import { readDraft, clearDraft, draftFits } from './cleanup-draft.js';
import { inkBounds } from './cleanup-select.js';
import { pieceMask, splitPixels, pieceName, loopArea } from './skin-piece.js';
import { applyArtworkRevision } from './cleanup-links.js';
import { fullSession, storedSession, liftSessions, hasInlineSessions } from './cleanup-store.js';
import { readPending, writePending, editFileName, artworkAsSeen, clipboardImage, normalisePicture } from './procreate-edit.js';
import { fromClipboard, fromPasteData, fetchImage, pasteProblem } from './clip-paste.js';
import * as SC from './sleeve-canvas.js';
import * as SS from './sleeve-sheet.js';
import { openShelf, openProjectShelf, stepName } from './shelf.js';
import { tatText } from './tattoo-count.js';
import { createAccount } from './account.js';
import { emailCodes } from './cloud.js';
import { openPlanning } from './planning.js';
import { openLayers, dropEmptyGroups } from './layers.js';
import { thumbImg, thumbStats, thumbsIdle, sameThumb } from './thumbs.js';
import { createLayersDock, kindShown, WIDE as LD_WIDE } from './layers-dock.js';
import { duplicateTattoo, copyName, sideCopyName, mergePlan, applyMerge, affineFor, grow, inkFromDarkening, doubled, darkBox, moveLine } from './layer-ops.js';
import { createInkLook } from './ink-look-panel.js';
import { warpOf, warpKey, warpBounds, renderWarp, warpCanvasSize, identityWarp, hasWarp, describeWarp, reframeWarp } from './ink-warp.js';
import { createWarpPanel } from './warp-panel.js';
import { reviewFile } from './share-review.js';
import { makeArtistPacket } from './artist-packet.js';
import { cleanState, imageKeysFor, REACTIONS, SUGGEST_KEYS, waitingOf } from './project.js';
import { openStore } from './store.js';
import { sampleSun, sampleSprig, sampleMoon, sampleWave } from './sample-art.js';
import { createSimple, readSimple, driven } from './simple.js';
import { followTextSize } from './text-size.js';
import { bodyWords, pieceWords } from './say.js';
import { createGuide, GUIDE_SPOTS } from './guide.js';
import { showNo3D } from './no-3d.js';
import { createYourData } from './your-data.js';
import { createReport, reportFacts, linkReportMail } from './report.js';
import { dataUrlBlob, shareOrDownload, canShareFiles, setFileNamer, lastFileName, peekFileName } from './share.js';
import { makeNamer } from './export-names.js';
import { createBeforeAfter } from './before-after.js';
import { createPoseView, posedDecalPositions } from './pose-view.js';
import { createClothes, TOPS, BOTTOMS, HAIR, coverage as clothesCoverage } from './clothes.js';
import { OUTFITS, visibilityText, sittingWear } from './visibility.js';
import { sizeLikeText } from './size-like.js';
import { planMessage } from './plan-text.js';
import { placeLabels, sizeLabel, leader } from './size-labels.js';
import { changeWords, undoToast, historyList } from './undo-words.js';
import { wearAt } from './wear.js';
import { installPenTap, controlAt } from './pen-tap.js';
import { POSE_CATALOG, POSE_GROUPS, MOTION_CATALOG, catalogRotations, selfieRotations } from './pose-catalog.js';
import { bodyParts, headLandmarks, headFrame, eyeView, lookPostures, seenMask, softMask, shareSeen, seenLine, seenWords, selfieCamera, vertexNormals, PHONE_FOV, LOOK_SIDE, LOOK_DOWN, LOOK_UP } from './self-view.js';
import { AGES, ageInk } from './aging.js';
import { DEFAULT_BLEND, blendOf, hasLook, hasAdjust, lookKey, describeLook, adjustPixels, lookRatios, encodeRatios, needsLift, psdBlendKey } from './ink-look.js';
import { skinSet, inkColours, swatchesFile } from './swatches.js';
import { GUIDE_SIZE, areaExtent, drawGuide, inkBox, clearShare } from './procreate-draw.js';
import { patchMaskTriangles } from './procreate-patch.js';
import { makePatchReference } from './patch-reference.js';
import { toneColour, nearestTone, sampleSkin, skinCheck, hexToRgb } from './skin-tone.js';
import { LIGHTS, readLight, writeLight, applyLight } from './lighting.js';
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh';
import { dayWords as backupDay } from './backups.js';
import { search as findSearch, wordsFor as findWords, fold as findFold } from './find-tools.js';
import { NEW_FEATURES as ALL_FEATURES, readTried, writeTried, untriedCount, ordered, readSeen, writeSeen, unseenCount, seedSeen } from './whats-new.js';
import { curvedArt, compose, pinch, forgetCurvedArt } from './try-on.js';
import { createOnPhoto } from './on-photo.js';
import { inkBox as photoInkBox, cropBox, fillTri, growOwners, splitInk } from './photo-layers.js';
import { SPOTS, spotAim, turnAlong, spotNote, edgeTris, girthAt, fitNote } from './spots.js';
import { POSE_BONES, vertexBones, skinPose } from './pose.js';
import { stretchUnder, stretchText } from './stretch.js';
import { posesFor } from './pose-pick.js';
import { PART_NAMES } from './body-photo.js';
import { stencilLines, stencilPixels, stencilScale, pngWithDpi, artSharpness } from './stencil.js';
import { findDesigns, inDesign } from './flash.js';
import { meshNeighbours, alongSkin, aroundAt, tapeText } from './tape.js';
import { inkCheck, inkCheckPixels, widthForLines } from './ink-check.js';
import { DISTANCES, shrinkFor, distanceText, softenRGBA } from './distance.js';
import { unrollLimb, mapTriangle, mapBounds, typicalRound } from './limb-map.js';
import { BODY_CHANGES, changedShape, skinGrowth, growthWords, changeLine } from './body-change.js';
import { makeRef, approvalHtml, parseAnswers } from './approval.js';
import { coverByArt, coverText } from './cover.js';
import { painMap, painFor, smoothLevels, painColour, painWords, painLine, vertexNeighbours, painUnder } from './pain.js';
import { OFF_LIMITS, clearance, inkSeeds, vertexAreas, halfGirth, acrossAt, roomByRegion, roomColour, roomSummary, inchWords, coveredArea, coveredByArea, coveredText } from './room.js';
import { whereItSits } from './where.js';
import { areaFor, frameFor, followAreas, dropEmptyAreas } from './body-areas.js';
import { isCodeName, plainName } from './tattoo-name.js';
import { sessionHours, sessionText, planText } from './estimate.js';
import { evenness, evennessText, limbLine, straighten, readsFor } from './symmetry.js';
import { planSittings, dayWords, sittingHours, sittingsCalendar, clearOn, tripClash, sleepLine, sittingCost, planCalendar, planCalendarText, planCalendarFile } from './sittings.js';
import { keepVersion, useVersion, versionList } from './versions.js';
import { SkinDrawing } from './skin-draw.js';
import { artSize, uvToArt, areaBox, closeGaps, softenMask, padBox } from './skin-draw-math.js';
import { matchesComment } from './comment-find.js';
import { writePrefs, readPrefs as readDevicePrefs } from './prefs.js';
import { initWrapStudio } from './wrap-studio.js';
import { scanRead, scanWrite, shapeOf } from './scan-store.js';
import { mul3, turnY, scanHeightInches } from './scan-fit.js';
import { limbAxis, limbPlace, limbPoint, LimbDrag, rotFor, rotRound, shareRound, wrapAngle as wrapA } from './wrap-drag.js';
import { scanDevice } from './device-scan.js';
import { createMultiTap } from './multi-tap.js';
import { mentionsMe, pieces as mentionPieces, typingMention, offer as mentionOffer, insertMention } from './mention.js';
import { fitText, cutText, firstLetter, fitInto } from './text-fit.js';
import { plainWhy, couldNot as couldNotText, WHY, oldBackupWhy, oldCopyWhy } from './plain-why.js';
import { startOffline } from './offline.js';
seedSeen(ALL_FEATURES); const newSeen = readSeen();
// Each instruction on screen shows until it has been followed once on this device, then gets out of the way.
const TAUGHT_KEY = 'ia-taught', taught = (() => { try { return new Set(JSON.parse(localStorage.getItem(TAUGHT_KEY) || '[]')); } catch (_) { return new Set(); } })();
// the fine print under the pain map and open skin is read once, then the bars stay slim
let painSeen = false, roomSeen = false;
function learnt(k) { taught.add(k); try { localStorage.setItem(TAUGHT_KEY, JSON.stringify([...taught])); } catch (_) { /* private mode: lasts until reload */ } }

// a feature that needs the account's email sender is listed only once that is switched on
const NEW_FEATURES = ALL_FEATURES.filter((f) => !f.needs || (f.needs === 'emailCodes' && emailCodes));
// someone whose first visit was the guided one is only shown what came after it: hundreds of updates to an app they
// have never seen mean nothing to them (2026-12-29). Kept per device in ia-first; every older device has the whole list.
const featuresHere = () => { let since = ''; try { since = localStorage.getItem('ia-first') || ''; } catch (_) { /* private mode */ } return since ? NEW_FEATURES.filter((f) => f.date > since) : NEW_FEATURES; };
// comments pinned to the body, and the tattoo whose "Ask for a change" box is open (used early by renderUI)
const pins = { on: false, pending: null, open: null, els: new Map(), ids: '', list: false, filter: 'open', forTattoo: null, find: '' };
let changeFor = null;
const $ = (s) => document.querySelector(s);
const V3 = THREE.Vector3;
const SKINS = ['#f1d3bd', '#e0b394', '#c6916c', '#9a6644', '#6a422a'];
const FOV = 30;
var selfV = { mode: null, parts: null, L: null, Lkey: '', yaw: 0, pitch: 1, fov: 80, seen: null, soft: null, seenKey: '', mesh: null, headless: null, headlessOf: null, hand: 'R', high: false, turnBody: 0, gap: 0.6, pose: null, phone: null, frameKey: '', frame: null, handKey: '', handAt: null, focus: null, best: null, bestFor: '', bestRun: 0, skip: null, unseen: null };
const STENCIL = getComputedStyle(document.documentElement).getPropertyValue('--select').trim() || '#e5352b'; // set in index.html with the other colors

/* ---------- state ---------- */
// v2: muscle and weight run 0..1 with 0.5 = average; `fit` holds the fine-tune sliders (-1..1, see fit.js).
const freshState = () => ({ app: 'ink-atlas-proto', v: 2, tattoos: [], skin: 1, heightCm: 175, figure: 'male', muscle: 0.6, weight: 0.5, fit: {}, genitals: false }); // genitals: never drawn since 2026-12-24, kept because older saves have it (fit.js) (cleanState)
let state = freshState();
// every saved file is numbered from the last export of its kind in this project (export-names.js)
setFileNamer(makeNamer(() => state.projectName));
let images = {}; // key -> data URL, or a blob: URL once the picture is on this device's disk (below)
// Pictures held as Blobs (2026-12-03, Jake: "still crashing when im trying to place and clean up a new
// tattoo"). Every picture of the project was kept in the page as its data URL text, about 3 MB each
// for real artwork and 170 MB for 50 pieces, on top of the ink. Once a picture is safely in its own
// record on this device it is held instead as a Blob behind a blob: URL, which an <img> opens just the
// same while the bytes stay outside the page's own memory. Anything that keeps or sends a picture
// (saves, earlier saves, Projects, backup files, the artist pages, Clean up's draft) reads it back
// as its data URL first through dataOf, and the store and the shelf refuse to keep a blob: URL.
const blobByUrl = new Map(); // blob: URL -> Blob
const isPicUrl = (v) => typeof v === 'string' && (v.startsWith('data:image/') || (v.startsWith('blob:') && blobByUrl.has(v)));
const blobToDataUrl = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error || new Error('A picture could not be read back')); r.readAsDataURL(b); });
async function dataOf(v) {
  if (typeof v !== 'string' || !v.startsWith('blob:')) return v;
  const b = blobByUrl.get(v); if (!b) throw new Error('A picture could not be read back');
  return blobToDataUrl(b);
}
// a map of pictures with every one as its data URL, for anything that keeps or sends them
async function asDataMap(map) { const o = {}; for (const k of Object.keys(map)) o[k] = await dataOf(map[k]); return o; }
let blobsOk = null; // each picture is checked: read back from its Blob it must be the very same text
// The Blob reads back as the very same text: a plain base64 data URL of the same type, as many bytes
// as the text holds, and the same last group of letters (the one place base64 can be written two ways),
// which says so without making a second copy of the text. Anything else is read back whole and compared.
const B64URL = /^data:(image\/[a-z0-9.+-]+);base64,[A-Za-z0-9+/]*={0,2}$/;
async function sameAsText(b, v) {
  const m = B64URL.exec(v);
  if (m && b.type === m[1]) {
    const comma = v.indexOf(',') + 1, len = v.length - comma;
    const pad = v.endsWith('==') ? 2 : v.endsWith('=') ? 1 : 0;
    if (len % 4 === 0 && b.size === len / 4 * 3 - pad) {
      if (!b.size) return true;
      const r = b.size % 3 || 3, tail = new Uint8Array(await b.slice(b.size - r).arrayBuffer());
      return btoa(String.fromCharCode(...tail)) === v.slice(-4);
    }
  }
  let back = null; try { back = await blobToDataUrl(b); } catch (e) { back = null; }
  return back === v;
}
const toBlobQueue = [], later = new Set(); let toBlobRunning = false;
function holdAsBlobs(keys) {
  for (const k of keys) if (!toBlobQueue.includes(k)) toBlobQueue.push(k);
  if (toBlobRunning) return; toBlobRunning = true;
  (async () => {
    try {
      while (toBlobQueue.length) {
        const k = toBlobQueue.shift(), v = images[k];
        if (typeof v !== 'string' || !v.startsWith('data:image/') || !store || !store.isStored || !store.isStored(k)) continue;
        if (loadingImg.has(k)) { later.add(k); continue; } // still being opened: tried again once it is
        let b = null; try { b = await (await fetch(v)).blob(); } catch (e) { b = null; }
        if (!b || !b.size) continue;
        if (!(await sameAsText(b, v))) { blobsOk = blobsOk || false; continue; } // reads back differently: this one stays as text
        blobsOk = true;
        if (images[k] !== v) continue; // given a new picture meanwhile
        const u = URL.createObjectURL(b); blobByUrl.set(u, b); sameThumb(k, v, u); images[k] = u;
        await new Promise((r) => setTimeout(r, 30)); // the page keeps answering while a big project is done
      }
    } finally {
      toBlobRunning = false;
      if (later.size) { const ks = [...later]; later.clear(); setTimeout(() => holdAsBlobs(ks), 1000); }
    }
  })();
}
// every stored picture of the project on screen, as soon as it is opened or saved
// A picture nothing will ask for again is let go whole: its text, its opened copy, and a Blob behind a
// blob: URL, which otherwise stayed until the page closed (2026-12-03 audit: a drawing saved every few
// seconds left one behind each time).
function dropImage(k) {
  const v = images[k]; delete images[k]; delete imgEls[k];
  if (typeof v === 'string' && v.startsWith('blob:') && blobByUrl.has(v) && !Object.values(images).includes(v)) { blobByUrl.delete(v); try { URL.revokeObjectURL(v); } catch (e) { /* already gone */ } }
}
const holdStored = () => holdAsBlobs(Object.keys(usedImages()).filter((k) => typeof images[k] === 'string' && images[k].startsWith('data:image/')));
const imgEls = {}; // key -> HTMLImageElement
let selectedId = null;
let tapPlaceId = null;
const tape = { on: false, mode: 'along', pts: [], result: null, key: -1, group: null, nb: null, nbOf: null }; // the tape measure (only for looking, never saved)
let soloIds = null;
// Hide planned / Hide existing in the Layers panel: what this screen shows, never saved
const kindOff = { planned: false, existing: false };
// the rail's quick hide says it in the buttons' own words, On my skin and Planned (2026-12-14 QA: it said Existing)
const kindWords = (kind, off) => `${kind === 'existing' ? 'Tattoos on your skin' : 'Planned tattoos'} ${off ? 'are hidden on this screen. Tap again to bring them back.' : 'are showing again.'}`;
function viewShows(t) { return (!soloIds || soloIds.has(t.id)) && kindShown(t, kindOff); }
let layersDock = null, simple = null, guide = null, yourData = null;
let inkLook = null, inkLookId = null, lookSnap = false, lookDraft = null; // Blend and colour (src/ink-look-panel.js)
let warpPanel = null; // Bend and warp on the body (src/warp-panel.js)
const undoStack = [];
const redoStack = [];
const uid = () => Math.random().toString(36).slice(2, 10);
// A Clean up session's two pictures go to picture records, kept by key (src/cleanup-store.js), so undo
// steps and saves never copy them whole.
const putPicture = (u) => { const k = uid(); images[k] = u; return k; };
const liftInline = (s) => (hasInlineSessions(s) ? liftSessions(s, putPicture) : 0);

/* ---------- three setup ---------- */
const stage = $('#stage');
// No multisampling on a sharp (2x) screen: the pixels are already small, and four samples a pixel on an
// iPad Pro screen held about 180 MB of graphics memory the page is closed for (2026-12-03 audit).
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: (window.devicePixelRatio || 1) < 2, alpha: false }); }
catch (e) { showNo3D(); throw e; } // nothing below can run without it, and nothing saved has been read or written yet
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
stage.appendChild(renderer.domElement);
const canvas = renderer.domElement;
canvas.style.touchAction = 'none';

const scene = new THREE.Scene();
// the studio backdrop: a soft pool of light, dark or light with the device's appearance
function paintBackdrop() {
  const css = getComputedStyle(document.documentElement), v = (k, d) => css.getPropertyValue(k).trim() || d;
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(256, 215, 20, 256, 256, 380);
  gr.addColorStop(0, v('--stage-a', '#474b59')); gr.addColorStop(0.55, v('--stage-b', '#2a2d37')); gr.addColorStop(1, v('--stage-c', '#17181d'));
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const old = scene.background; scene.background = tex; if (old && old.dispose) old.dispose();
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = v('--bg', '#17181d');
}
paintBackdrop();
try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { paintBackdrop(); needsRender = true; }); } catch (_) { /* older browsers: keeps the first look */ }
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 50);
scene.add(camera);
const hemi = new THREE.HemisphereLight(0xffffff, 0x4a4652, 1.15); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff4ea, 2.1);
key.position.set(-0.7, 0.9, 0.6); camera.add(key);
const keyTarget = new THREE.Object3D(); keyTarget.position.set(0, 1, 0); scene.add(keyTarget); key.target = keyTarget;
const rim = new THREE.DirectionalLight(0xb9c4ff, 1.0); rim.position.set(2, 2.5, -3); scene.add(rim);
const rim2 = new THREE.DirectionalLight(0xffd9c4, 0.5); rim2.position.set(-2.5, 1, -2); scene.add(rim2);

const bodyGeo = new THREE.BufferGeometry();
bodyGeo.setAttribute('position', new THREE.BufferAttribute(legacyPositions(), 3));
bodyGeo.setIndex(new THREE.BufferAttribute(INDEX, 1)); // body and eyes: the genital vertices have no triangles
bodyGeo.computeVertexNormals();
bodyGeo.computeBoundingBox(); bodyGeo.computeBoundingSphere();
const { mat: skinMat, uniforms: skinU } = createSkin(bodyGeo, SKINS[1]);
let shapeKey = 0;
let stencilSheet = null, sheetInk = null; // the stencil sheet (stencil-sheet.js), and the lines it shows on the skin: id -> { c, k }
let wrapStudio = null; // the measured wrap studio (wrap-studio.js), made once the body exists
let poseView = null; // set up once the body exists; poses are for looking and never saved
// My face (see the My face section): its state is here because the body is built before that code runs.
const face = { saved: null, busy: false, uv: null, version: 0 };
let faceMorphCache = { key: '', off: null };
// Vertices past this are the genital geometry, which is never on the body.
const VERT_END = (COUNTS.body + COUNTS.eyes) * 3;
// Put raw positions on the body and refresh everything derived from them.
let afterShape = null; // set once the hair strands exist
// A 3D scan of me (see that section): kept on this device, shown while the body has the shape
// it was fitted to, so moving a slider or undoing the scan leaves the plain body.
let scanSaved = null;
function scanOffsets(st = state) { const s = scanSaved; return s && s.on !== false && s.shape === shapeOf(st) ? s.off : null; }
function setBodyPositions(pos) {
  bodyGeo.attributes.position.array.set(pos); bodyGeo.attributes.position.needsUpdate = true;
  const so = scanOffsets(); if (so) { const P = bodyGeo.attributes.position.array, n = Math.min(P.length, so.length); for (let i = 0; i < n; i++) P[i] += so[i]; }
  bodyGeo.computeVertexNormals();
  const fm = faceShapeOffsets(); if (fm) { const P = bodyGeo.attributes.position.array; for (let i = 0; i < fm.length; i++) P[i] += fm[i]; bodyGeo.computeVertexNormals(); }
  bodyGeo.computeBoundingBox(); bodyGeo.computeBoundingSphere();
  const fem = state.figure === 'female' ? 1 : state.figure === 'male' ? 0 : 0.5;
  updateSkin(bodyGeo, skinU, (0.0155 + 0.006 * fem) * (1 + 0.35 * ((state.fit && state.fit.nippleSize) || 0)), state);
  shapeKey++; needsRender = true; if (poseView) poseView.invalidate(); if (afterShape) afterShape();
}
function applyShape() { setBodyPositions(shapePositions(state)); }
const body = new THREE.Mesh(bodyGeo, skinMat);
scene.add(body); body.updateMatrixWorld(true);
// Taps, drags and shape steps ask where a ray meets the skin dozens of times; checking all 27,000
// triangles each time was most of a body slider step in a big project (2026-11-25 audit). A
// bounding volume tree (three-mesh-bvh, MIT) finds the same hit by looking only at the few
// triangles near the ray. It is built with indirect: true so the body's own triangle order, which
// saved anchors use, is never touched; one tree per index and per geometry (the posed copy), refitted when the positions change.
const bvhOf = new WeakMap();
function bvhVer(g) { return g.attributes.position.version + '|' + shapeKey + '|' + (g === bodyGeo ? 'rest' : poseView ? 'p' + poseView.version : ''); }
body.raycast = function (rc, hits) {
  const g = this.geometry, idx = g && g.index;
  if (!idx || !g.attributes.position || noBvh) return THREE.Mesh.prototype.raycast.call(this, rc, hits);
  let m = bvhOf.get(g); if (!m) { m = new Map(); bvhOf.set(g, m); }
  let e = m.get(idx); const ver = bvhVer(g);
  if (!e || e.arr !== g.attributes.position.array || e.n !== idx.count) { e = { bvh: new MeshBVH(g, { indirect: true, maxLeafSize: 8 }), ver, arr: g.attributes.position.array, n: idx.count }; m.set(idx, e); }
  else if (e.ver !== ver) { e.bvh.refit(); e.ver = ver; }
  const was = g.boundsTree; g.boundsTree = e.bvh;
  try { acceleratedRaycast.call(this, rc, hits); } finally { g.boundsTree = was; }
};
let noBvh = false, noFollow = false; // for the checks that compare them with the plain way

let floorShadow = null;
{ // soft floor shadow
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.5, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.001; scene.add(m); floorShadow = m;
}
const decalGroup = new THREE.Group(); scene.add(decalGroup);
const areolaSize = () => { const fem = state.figure === 'female' ? 1 : state.figure === 'male' ? 0 : 0.5; return (0.0155 + 0.006 * fem) * (1 + 0.35 * ((state.fit && state.fit.nippleSize) || 0)); };
poseView = createPoseView({ THREE, bodyMesh: body, bodyGeo, skinMat, state: () => state, areola: areolaSize, onChange: () => { needsRender = true; if (typeof renderPose === 'function') renderPose(); } });
const clothes = createClothes({ THREE, bodyGeo, scene, rig: () => poseView.restRig(), posed: () => (poseView.active ? (poseView.ensure(), poseView.geometry) : null) });
const decals = {}; // id -> {mesh, outline, tex, texKey}

/* ---------- camera rig ---------- */
const cur = { theta: 0.35, phi: 1.45, roll: 0, r: 4.2, tx: 0, ty: 0.86, tz: 0 };
const goal = { ...cur };
// who else has a shared project open (account.js), and whose view this one follows
let peersHere = [], followId = null;
let glide = true; let needsRender = true;
// Lock the view (2026-11-19, Jake: "lock the view in place on the body so that it doesn't move as
// well, because if you have a view that you really like, that you don't want to screw up"): fingers,
// the wheel, double-tap and the view buttons leave the camera alone, and picking a tattoo never moves
// it, until the lock at the end of the view buttons is tapped again. Kept per device with the view
// it holds (localStorage ia-view-lock), never in the project.
const VIEW_LOCK_KEY = 'ia-view-lock';
let viewLocked = false, lockNoteAt = 0;
function lockNote() {
  const now = performance.now(); if (now - lockNoteAt < 4000) return; lockNoteAt = now;
  toast('The view is locked, so it stays put. Tap the lock by the view buttons to move it again.', 'Unlock', () => setViewLock(false), 4200);
}
function setViewLock(on, quiet) {
  viewLocked = !!on; const b = $('#viewLock');
  if (b) { b.setAttribute('aria-pressed', String(viewLocked)); b.setAttribute('aria-label', viewLocked ? 'Unlock the view' : 'Lock the view'); b.title = viewLocked ? 'Unlock the view' : 'Lock the view'; }
  document.body.classList.toggle('view-locked', viewLocked);
  if (viewLocked) { Object.assign(goal, cur); glide = false; }
  try { if (viewLocked) localStorage.setItem(VIEW_LOCK_KEY, JSON.stringify({ on: true, cam: [cur.theta, cur.phi, cur.roll || 0, cur.r, cur.tx, cur.ty, cur.tz] })); else localStorage.removeItem(VIEW_LOCK_KEY); } catch { /* private mode: for this visit only */ }
  if (!quiet) { if (viewLocked) markTried('viewLock'); toast(viewLocked ? 'View locked. Taps still pick tattoos, and nothing you do moves the camera until you unlock it.' : 'View unlocked.', viewLocked ? 'Unlock' : null, viewLocked ? () => setViewLock(false) : null, 3600); }
}
// picked or added a tattoo: go to it, unless the view is locked
function userFocus(t) { if (!viewLocked) focusTattoo(t); }
function fullBodyR() {
  const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  return Math.max(2.7 / (2 * t), 1.35 / (2 * t * camera.aspect));
}
function fullBody(theta) {
  if (theta != null) goal.theta = theta;
  goal.roll = 0; goal.phi = 1.5; goal.r = fullBodyR(); goal.tx = 0; goal.ty = 0.73; goal.tz = 0.02; glide = true; needsRender = true;
  // With Layers or the edit panel as a column at the right, the whole body is framed in the space
  // left of it rather than centred on the screen behind the column.
  try {
    const b = canvas.getBoundingClientRect(), { top, bottom, left, right } = freeArea(), w = right - left, h = bottom - top;
    const tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    if (b.width > 0 && w < b.width * 0.8 && w > 240) {
      const availW = w / b.width;
      goal.r = Math.max(goal.r, 1.6 / (2 * tn * camera.aspect * availW)); // hands out at the sides too
      const side = 2 * goal.r * tn * camera.aspect * ((left + right) / 2 - b.left - b.width / 2) / b.width;
      goal.tx = -Math.cos(goal.theta) * side; goal.tz = 0.02 + Math.sin(goal.theta) * side;
    }
    // and in portrait, above the edit panel when it is open, so the feet are not behind it
    if (b.height > 0 && h < b.height * 0.7 && h > 200) {
      goal.r = Math.max(goal.r, 2.0 / (2 * tn * (h / b.height)));
      goal.ty = 0.73 - 2 * goal.r * tn * (0.5 - ((top + bottom) / 2 - b.top) / b.height);
    }
  } catch (_) {}
}
function focusTattoo(t) {
  if (followId) stopFollow();
  const spot = shotSpot(t);
  // the tattoo fills about a third of the free space, with enough body round it to see where it sits
  // (a bent tattoo by the box it is bent into)
  aimView(spot.pos, spot.normal, spot.ext * 2.2 + 0.12);
}
// Turn and zoom the camera to look at pos along normal, with about ext of body in the free space.
function aimView(pos, normal, ext) {
  if (followId) stopFollow();
  const spot = { pos, normal };
  const n = new V3(...spot.normal);
  goal.theta = Math.atan2(n.x, n.z);
  goal.phi = THREE.MathUtils.clamp(Math.acos(THREE.MathUtils.clamp(n.y, -1, 1)), 0.75, 2.0);
  goal.tx = spot.pos[0]; goal.ty = spot.pos[1]; goal.tz = spot.pos[2];
  const tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const bounds=canvas.getBoundingClientRect(),{top,bottom,left,right}=freeArea();
  const available=THREE.MathUtils.clamp((bottom-top)/Math.max(1,bounds.height),.18,1),availableW=THREE.MathUtils.clamp((right-left)/Math.max(1,bounds.width),.18,1);
  goal.r = THREE.MathUtils.clamp(ext / (2 * tn * Math.min(available, camera.aspect * availableW)), 0.45, 3.2);
  const shiftFrac=THREE.MathUtils.clamp(.5-((top+bottom)/2-bounds.top)/Math.max(1,bounds.height),-.2,.4),shift=2*goal.r*tn*shiftFrac;
  const sideFrac=THREE.MathUtils.clamp(((left+right)/2-bounds.left)/Math.max(1,bounds.width)-.5,-.3,.3),side=2*goal.r*tn*camera.aspect*sideFrac;
  // Move the aim point in camera-screen up, including view roll, so the selected
  // artwork lands in the measured unobscured area rather than behind the dock.
  const st=Math.sin(goal.theta),ct=Math.cos(goal.theta),sp=Math.sin(goal.phi),cp=Math.cos(goal.phi),sr=Math.sin(goal.roll||0),cr=Math.cos(goal.roll||0);
  const up=new V3(-cp*st*cr-ct*sr,sp*cr,-cp*ct*cr+st*sr);
  const rt=new V3(ct*cr-cp*st*sr,sp*sr,-st*cr-cp*ct*sr);
  goal.tx=spot.pos[0]-up.x*shift-rt.x*side;goal.ty=spot.pos[1]-up.y*shift-rt.y*side;goal.tz=spot.pos[2]-up.z*shift-rt.z*side;
  glide = true; needsRender = true;
}
// The part of the screen that no panel covers: below the top bar, above (or left of) the dock.
// #viewport's place on screen and its scale (it follows iOS's visual viewport), for turning window
// coordinates into its own.
// #viewport and the page never scroll: the layout is fixed to the screen. Something wider than the
// screen (the toolbar on an iPad mini, 2026-11-21) let a focus or a jump to a button slide the whole
// app 60 px sideways and leave it there, so any such slide is put straight back.
{ const vpEl = document.getElementById('viewport'); if (vpEl) vpEl.addEventListener('scroll', () => { if (vpEl.scrollLeft || vpEl.scrollTop) vpEl.scrollTo(0, 0); }, { passive: true });
  addEventListener('scroll', () => { const d = document.scrollingElement; if (d && (d.scrollLeft || d.scrollTop)) d.scrollTo(0, 0); }, { passive: true }); }
function viewportBox() { const e = $('#viewport'), r = e.getBoundingClientRect(); return { left: r.left, top: r.top, k: (e.offsetWidth && r.width / e.offsetWidth) || 1 }; }
followTextSize();
function placeChrome() {
  if (typeof fitLookLabel === 'function') try { fitLookLabel(); } catch {}
  const body = document.body, v = $('#views'), tb = $('#top .toolbar'), br = $('#top .brand');
  body.classList.remove('views-low', 'views-tight');
  const fitsNow = () => { const vr = v.getBoundingClientRect(), tr = tb.getBoundingClientRect(), b = br.getBoundingClientRect(); return vr.right <= tr.left - 8 && tr.right <= innerWidth - 4 && vr.left >= 0 && (!b.width || vr.left >= b.right + 4) && Math.abs(vr.top - tr.top) < 30; };
  // a tight top row first shows Full body as its icon alone, so the views keep their row (an 11 inch
  // iPad on its side once Find any tool joined the toolbar, 2026-11-27)
  let fits = fitsNow();
  if (!fits) { body.classList.add('views-tight'); fits = fitsNow(); if (!fits) body.classList.remove('views-tight'); }
  // --below and --views-top are used inside #viewport, which iOS can shift and scale with its visual
  // viewport (browser bars, keyboard), so they are measured from its own top: measured from the
  // window, a shifted moment left Layers starting under the top bar (2026-11-19, Chrome on the iPad)
  const vp = viewportBox(), local = (y) => (y - vp.top) / vp.k;
  if (!fits) { body.classList.add('views-low'); document.documentElement.style.setProperty('--views-top', Math.round(local($('#top').getBoundingClientRect().bottom) - 4) + 'px'); }
  const bottom = Math.max(local($('#top').getBoundingClientRect().bottom), fits ? 0 : local(v.getBoundingClientRect().bottom) + 8);
  document.documentElement.style.setProperty('--below', Math.round(bottom) + 'px');
  // nothing sits under the panels at the right any more (the tattoo strip along the bottom went
  // on 2026-11-19: tattoos are in Layers only), so they run down to the bottom margin
  document.documentElement.style.setProperty('--tray-gap', '16px');
}
addEventListener('resize', () => { placeChrome(); requestAnimationFrame(placeChrome); setTimeout(placeChrome, 300); });
// the brand and the view switcher too: the save line beside Ink Atlas grows a moment after start
// ("Saved on this device"), which pushed the toolbar past the right edge on an 11 inch iPad on its
// side with Share cut off, and neither the toolbar's nor the top row's own size changed (2026-11-24)
{ const ro = new ResizeObserver(() => requestAnimationFrame(placeChrome)); for (const s of ['#top .toolbar', '#top', '#top .brand', '#views']) ro.observe($(s)); }
// the edit panel's height, so Layers can stand above it in the same column
{ const ro = new ResizeObserver(() => { const sh = $('#sheet'); document.documentElement.style.setProperty('--sheet-h', (sh.hidden ? 0 : Math.round(sh.getBoundingClientRect().height)) + 'px'); }); ro.observe($('#sheet')); }
if (document.fonts) document.fonts.ready.then(placeChrome);
placeChrome();
// and a quiet check now and then, for a browser bar or keyboard that came and went without a resize
setInterval(() => { if (document.hidden) return; const vp = viewportBox(), want = Math.round(($('#top').getBoundingClientRect().bottom - vp.top) / vp.k), now = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--below')) || 0; const r = $('#top .toolbar').getBoundingClientRect(), off = r.right > innerWidth - 4 || r.left < 0; if (off || (!document.body.classList.contains('views-low') ? Math.abs(want - now) > 1 : want > now)) placeChrome(); }, 1000);
addEventListener('focusout', () => setTimeout(placeChrome, 350));
function freeArea() {
  const b = canvas.getBoundingClientRect();
  const top = Math.max(b.top, $('#top').getBoundingClientRect().bottom, $('#views').getBoundingClientRect().bottom) + 12;
  // on an iPad Layers and the edit panel are one column at the right; on a phone the edit panel
  // is along the bottom and Layers folds to a rail that floats over the body
  const col = innerWidth >= LD_WIDE, sh = $('#sheet');
  let right = b.right - 12, bottom = b.bottom - 12;
  // Bend and warp puts the sheet and Layers aside and has its bar along the bottom
  if (document.body.classList.contains('warping')) { const wb = $('#warpBar').getBoundingClientRect(); return { top, left: b.left + 12, right, bottom: Math.max(top + 80, (wb.height ? wb.top : bottom) - 14) }; }
  if (guide && guide.isOpen) { const r = guide.card.getBoundingClientRect(); if (r.left > b.left + b.width * 0.4) right = Math.min(right, r.left - 8); else bottom = Math.min(bottom, r.top - 14); }
  if (!sh.hidden) { const r = sh.getBoundingClientRect(); if (r.width && r.height) { if (col) right = Math.min(right, r.left - 8); else bottom = Math.min(bottom, r.top - 14); } }
  const ld = $('#layersDock'); if (ld && parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--layers-w')) > 0) { const lr = ld.getBoundingClientRect(); if (lr.width) right = Math.min(right, lr.left - 8); }
  bottom = Math.max(top + 80, bottom);
  // a panel open at the left (Try other spots) takes that side too
  const lk = document.getElementById('inkLook'), sp = lk && !lk.hidden && innerWidth > 600 ? lk : !$('#spotPop').hidden ? $('#spotPop') : $('#bodyMatch'), spr = sp.hidden ? null : sp.getBoundingClientRect();
  const left = spr && spr.right < right - 240 ? spr.right + 12 : b.left + 12;
  const ws = [document.getElementById('stencilSheet'), document.getElementById('wrapStudio')].find((n) => n && !n.hidden);
  if (ws) { const w = ws.getBoundingClientRect(); if (w.left > b.left + b.width * 0.3) return { top, bottom, left, right: Math.min(right, w.left - 8) }; return { top, bottom: Math.max(top + 60, Math.min(bottom, w.top - 10)), left, right }; }
  return { top, bottom, left, right };
}
// Already in sight: on screen above the bottom panels, below the top bar, and facing us.
function inSight(t) {
  const spot = viewSpot(t), b = canvas.getBoundingClientRect(), p = screenOf(new V3(...spot.pos));
  const toCam = camera.position.clone().sub(new V3(...spot.pos)).normalize();
  if (new V3(...spot.normal).dot(toCam) < 0.25) return false;
  const f = freeArea();
  return p.x > f.left && p.x < f.right && p.y > f.top && p.y < f.bottom;
}
// After a tap opens the edit panel over the very tattoo you tapped, slide the picture just far
// enough to clear the panel. Same zoom, same angle: only a small shift, and only when covered.
// With panelsOnly (a tray or layers line picked a tattoo already in sight) it only moves when the
// edit panel or the layers panel at the right or bottom would sit on it.
function keepClearOfPanels(t, panelsOnly) {
  const spot = viewSpot(t), p = screenOf(new V3(...spot.pos)), f = freeArea(), m = panelsOnly ? 32 : 40;
  const toCam = camera.position.clone().sub(new V3(...spot.pos)).normalize();
  if (new V3(...spot.normal).dot(toCam) < 0.1) return;
  let dx = 0, dy = 0;
  if (p.y > f.bottom - m) dy = f.bottom - m - p.y; else if (!panelsOnly && p.y < f.top + m) dy = f.top + m - p.y;
  if (p.x > f.right - m) dx = f.right - m - p.x; else if (!panelsOnly && p.x < f.left + m) dx = f.left + m - p.x;
  if (!dx && !dy) return;
  const k = (2 * cur.r * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / canvas.getBoundingClientRect().height;
  const right = new V3().setFromMatrixColumn(camera.matrixWorld, 0), up = new V3().setFromMatrixColumn(camera.matrixWorld, 1);
  const mx = -dx * k, my = dy * k;
  goal.tx += right.x * mx + up.x * my; goal.ty += right.y * mx + up.y * my; goal.tz += right.z * mx + up.z * my;
  glide = true; needsRender = true;
}
// Tapping a tattoo keeps your view. Only when it is out of sight (picked from the tray or the
// layers list while looking elsewhere) does the camera go and find it.
function revealTattoo(t) { if (!inSight(t)) focusTattoo(t); }
function applyCam() {
  if (selfV.mode === 'eyes' || selfV.mode === 'mirror') { selfApplyCam(); return; }
  const s = Math.sin(cur.phi);
  camera.position.set(cur.tx + cur.r * s * Math.sin(cur.theta), cur.ty + cur.r * Math.cos(cur.phi), cur.tz + cur.r * s * Math.cos(cur.theta));
  camera.up.set(0,1,0);
  camera.lookAt(cur.tx, cur.ty, cur.tz);
  camera.rotateZ(cur.roll || 0);
  camera.updateMatrixWorld(true);
}
// with Reduce Motion on in the device's settings, the view goes straight to a new spot instead of gliding
const reduceMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
function stepCam(dt) {
  const k = glide && reduceMotion.matches ? 1 : 1 - Math.exp(-dt * (glide ? 5 : 18));
  let d = 0;
  for (const p of ['phi', 'r', 'tx', 'ty', 'tz']) { const dv = goal[p] - cur[p]; cur[p] += dv * k; d += Math.abs(dv); }
  let dth = goal.theta - cur.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth)); cur.theta += dth * k; d += Math.abs(dth);
  const dr=wrapAngle((goal.roll||0)-(cur.roll||0));cur.roll=wrapAngle((cur.roll||0)+dr*k);d+=Math.abs(dr);
  applyCam();
  if (d < 2e-4) { glide = false; return false; }
  return true;
}
// While the Body panel is open the picture slides over, so the body stays centred in the free space.
let curInset = 0, goalInset = 0;
function applyInset() { const w = stage.clientWidth || 800, h = stage.clientHeight || 600; if (curInset > 0.5) camera.setViewOffset(w, h, curInset / 2, 0, w, h); else camera.clearViewOffset(); }
function updateInset() { const p = $('#bodyPop'), w = stage.clientWidth || 800; document.body.classList.toggle('panel-open', !p.hidden); goalInset = !p.hidden && w - p.offsetWidth > 300 ? p.offsetWidth + 16 : 0; needsRender = true; }
function resize() {
  const w = stage.clientWidth || 800, h = stage.clientHeight || 600;
  renderer.setSize(w, h, false);
  canvas.style.width = '100%'; canvas.style.height = '100%';
  camera.aspect = w / h; camera.updateProjectionMatrix(); updateInset(); applyInset(); needsRender = true;
}
new ResizeObserver(resize).observe(stage); resize();
cur.r = fullBodyR() * 1.25; fullBody(0);
// a view locked on this device comes back where it was left
try { const v = JSON.parse(localStorage.getItem(VIEW_LOCK_KEY) || 'null'); if (v && v.on && Array.isArray(v.cam) && v.cam.length === 7 && v.cam.every(Number.isFinite)) { const [theta, phi, roll, r, tx, ty, tz] = v.cam; Object.assign(cur, { theta, phi, roll, r, tx, ty, tz }); Object.assign(goal, cur); setViewLock(true, true); } } catch { /* nothing kept */ }

/* ---------- raycast helpers ---------- */
const ray = new THREE.Raycaster();
function ndc(x, y) { const r = canvas.getBoundingClientRect(); return new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); }
function hitBody(x, y) {
  ray.setFromCamera(ndc(x, y), camera);
  if (!poseView.active) { const h = ray.intersectObject(body, false)[0]; return h || null; }
  // In a pose the finger touches the posed body; everything else works on the rest
  // body, so report the same skin there (same triangle, same barycentric weights).
  const h = poseView.withPosed(() => ray.intersectObject(body, false)[0]);
  if (!h || !h.face || !h.barycoord) return null;
  const P = bodyGeo.attributes.position.array, N = bodyGeo.attributes.normal.array, ids = [h.face.a, h.face.b, h.face.c], w = [h.barycoord.x, h.barycoord.y, h.barycoord.z];
  const point = new V3(), normal = new V3();
  for (let k = 0; k < 3; k++) { point.x += P[ids[k] * 3] * w[k]; point.y += P[ids[k] * 3 + 1] * w[k]; point.z += P[ids[k] * 3 + 2] * w[k]; normal.x += N[ids[k] * 3] * w[k]; normal.y += N[ids[k] * 3 + 1] * w[k]; normal.z += N[ids[k] * 3 + 2] * w[k]; }
  return { point, normal: normal.normalize(), face: h.face, faceIndex: h.faceIndex, barycoord: h.barycoord, distance: h.distance, posedPoint: h.point };
}
// Where a tattoo is on screen right now: its rest spot, or the same skin in the pose.
const spotCache = new Map();
function viewSpot(t) {
  if (!poseView.active) return { pos: t.pos, normal: t.normal };
  const k = t.pos.join(',') + '|' + t.normal.join(',') + '|' + shapeKey;
  let c = spotCache.get(t.id);
  if (!c || c.k !== k) {
    const tri = startTriangle(t), I = bodyGeo.index.array, P = bodyGeo.attributes.position.array;
    const [a, b, d] = [0, 1, 2].map((j) => new V3().fromArray(P, I[tri * 3 + j] * 3));
    const w = new V3(); THREE.Triangle.getBarycoord(new THREE.Triangle(a, b, d).closestPointToPoint(new V3(...t.pos), new V3()), a, b, d, w);
    c = { k, tri, w: [w.x, w.y, w.z] }; spotCache.set(t.id, c);
  }
  return poseView.pointOn(c.tri, c.w);
}
function surfaceAt(origin, dir) { ray.set(origin, dir.clone().normalize()); const h = ray.intersectObject(body, false)[0]; return h ? { pos: h.point.toArray(), normal: h.normal.clone().normalize().toArray() } : null; }
function frameOf(t) {
  const n = new V3(...t.normal).normalize();
  const ref = Math.abs(n.y) > 0.93 ? new V3(0, 0, -1) : new V3(0, 1, 0);
  const x = new V3().crossVectors(ref, n).normalize();
  const y = new V3().crossVectors(n, x).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n));
  q.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), t.rot || 0));
  return { q, n, right: new V3(1, 0, 0).applyQuaternion(q), up: new V3(0, 1, 0).applyQuaternion(q) };
}
function insideTattoo(point, t, pad = 1.12) {
  const f = frameOf(t); const d = point.clone().sub(new V3(...t.pos));
  // a bent tattoo is held by the box it fills on the skin (warpBoxOf), not the flat file's square
  const w = t.width, h = t.width / t.aspect, b = warpBoxOf(t) || [0, 0, 1, 1];
  const cx = (b[0] + b[2] - 1) / 2 * w, cy = (1 - b[1] - b[3]) / 2 * h;
  const hw = Math.max((b[2] - b[0]) * w / 2 * pad, 0.028), hh = Math.max((b[3] - b[1]) * h / 2 * pad, 0.028);
  return Math.abs(d.dot(f.right) - cx) <= hw && Math.abs(d.dot(f.up) - cy) <= hh && Math.abs(d.dot(f.n)) < 0.09;
}
let inkPixels=new WeakMap();
// what a tap reads to tell ink from bare paper: a small copy of the texture is plenty (a finger
// covers far more than one texel) and keeps a full-size copy per tattoo out of memory
function pickPixels(c){const k=Math.min(1,384/Math.max(c.width,c.height)),w=Math.max(1,Math.round(c.width*k)),h=Math.max(1,Math.round(c.height*k));if(k===1)return c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h);const m=document.createElement('canvas');m.width=w;m.height=h;const g=m.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h);const d=g.getImageData(0,0,w,h);m.width=m.height=0;return d;}
function visibleAtHit(tex, uv) {
  if (!tex || !uv) return false;
  try {
    let pixels = inkPixels.get(tex);
    if (!pixels) { pixels = pickPixels(tex.image); inkPixels.set(tex, pixels); }
    return visibleInkAt(pixels, uv.x, uv.y, tex.flipY);
  } catch { return false; }
}
function inkIdsAt(x,y,bodyHit=hitBody(x,y)) {
 if(!bodyHit)return [];
 ray.setFromCamera(ndc(x,y),camera);
 const entries=state.tattoos.map((t,order)=>({t,order,d:decals[t.id]})).filter(e=>!e.t.hidden&&e.d?.mesh.visible&&e.d.tex);
 const hits=[];for(const e of entries)for(const h of poseView.withPosed(()=>ray.intersectObject(e.d.mesh,false),[e.d.mesh]))if(h.uv)hits.push({id:e.t.id,order:e.order,distance:h.distance,uv:h.uv,tex:e.d.tex});
 return rankedInkHits(hits,bodyHit.distance,h=>visibleAtHit(h.tex,h.uv));
}
let lastInkTap=null;

function nearestIndex(p) { const P = bodyGeo.attributes.position.array, end = VERT_END; let best = 0, bd = Infinity; for (let i = 0; i < end; i += 3) { const d = (P[i] - p[0]) ** 2 + (P[i + 1] - p[1]) ** 2 + (P[i + 2] - p[2]) ** 2; if (d < bd) { bd = d; best = i / 3; } } return best; }
// The skin under a point on the body: of everything the line in from just off the skin meets, the
// spot nearest the point itself. The first thing met was used before, and with the arms hanging at the
// sides that was the hand or forearm over a piece on the outside of the thigh (2026-12-03: a thigh
// piece said how far round "your arm" it went).
function skinHit(pos, normal, far = 0.25, out = 0.06) {
  const n = new V3(...normal).normalize(), p = new V3(...pos); ray.set(p.clone().addScaledVector(n, out), n.clone().negate()); ray.far = far;
  const hits = ray.intersectObject(body, false); ray.far = Infinity;
  let best = null, bd = Infinity; for (const h of hits) { const d = h.point.distanceToSquared(p); if (d < bd) { bd = d; best = h; } }
  return best;
}
function anchorsNow() {
  return state.tattoos.map((t) => {
    const h = skinHit(t.pos, t.normal);
    if (h && h.face && h.barycoord) return { v: [h.face.a, h.face.b, h.face.c], w: [h.barycoord.x, h.barycoord.y, h.barycoord.z] };
    const i = nearestIndex(t.pos); return { v: [i, i, i], w: [1, 0, 0] };
  });
}
function applyAnchors(an) {
  const P = bodyGeo.attributes.position.array, N = bodyGeo.attributes.normal.array;
  state.tattoos.forEach((t, i) => { const A = an[i]; if (!A) return; const p = [0, 0, 0], n = [0, 0, 0];
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { p[j] += P[A.v[k] * 3 + j] * A.w[k]; n[j] += N[A.v[k] * 3 + j] * A.w[k]; }
    const l = Math.hypot(n[0], n[1], n[2]) || 1; t.pos = p; t.normal = [n[0] / l, n[1] / l, n[2] / l]; });
}
function reshape(fn) { const an = anchorsNow(); fn(); applyShape(); applyAnchors(an); }
/* ---------- decals ---------- */
const loadingImg = new Map(); // one picture opening is shared by everything asking for it
function loadImg(keyName) {
  if(!isPicUrl(images[keyName]))return Promise.resolve(null);
  if (imgEls[keyName]) return Promise.resolve(imgEls[keyName]);
  if (loadingImg.has(keyName)) return loadingImg.get(keyName);
  const p = new Promise((res) => { const im = new Image(); im.onload = () => { loadingImg.delete(keyName); if (images[keyName] === src) imgEls[keyName] = im; res(im); }; im.onerror = () => { loadingImg.delete(keyName); res(null); }; const src = images[keyName]; im.src = src; });
  loadingImg.set(keyName, p); return p;
}
// A hidden layer keeps no opened picture (2026-11-29, Jake: "randomly refreshing while I'm trying to
// place a tattoo"): 87 layers held every picture open at full size, about 7 MB each and 640 MB in all,
// with only 17 showing, and an iPad closes a page that holds that much. What is showing, the tattoo
// that is picked, a version being looked at and the paint keep theirs; the rest is let go a couple of
// seconds after it is hidden and opened again (from the saved picture, nothing lost) when it shows.
// Showing pieces in a big project keep no opened picture either, once their ink is on the body
// (2026-12-03, Jake: "still fucking having crashes", 50 layers with 49 showing): the ink picture on the
// body is made from the opened one and then holds everything the screen needs, so keeping both was
// about 7 MB a piece twice over. The picked tattoo, one whose ink still has to be made (a new look,
// an undo), a version being looked at and the paint keep theirs, and while Share, Procreate or Plan is
// open every showing picture is opened again, a few at a time, for the files made there.
const CROWD = 20; // more showing pieces than this is a big project
let crowd = 0; // how many pieces show, counted by syncDecals
const decodeWait = new Set(), decodeFailed = new Set(), decodeQueue = []; let releaseTimer = 0, decodeFreed = 0, decodeGot = false, decodeHoldUntil = 0, fileWork = 0;
// How long pictures opened for a file stay open after the tap that asked: long enough for a file made in
// steps, and kept while a file is still being made (fileWork, exporting), but no longer two minutes
// (2026-12-03 audit: every tap in Share held all 50 pictures, about 380 MB, for two minutes).
const HOLD_MS = 15000;
const holding = () => fileWork > 0 || Date.now() < decodeHoldUntil;
const FILE_PANELS = ['#share', '#pcMenu']; // Plan only opens other panels, so it opens no pictures (2026-12-03 audit: it held every one open for two minutes)
const NO_HOLD = '[data-close], #cShop'; // At the shop opens one piece's picture at a time itself
// buttons there that need no opened pictures, or must open a chooser or share sheet during the tap
const NO_WAIT = '[data-close], #cShop, #cRestore, #cPainted, #cModelOpen, #cRecover, #cAnswers, #cMessage, #cBackup, #pm3dBack, #pmSleeveBack';
const filesOpen = () => FILE_PANELS.some((id) => { const n = $(id); return !!n && !n.hidden; });
function decodedWanted() {
  const want = new Set(), all = holding() || crowd <= CROWD; // opening Share alone no longer opens every picture: a tap there that makes a file does
  for (const t of state.tattoos) {
    if (t.id === selectedId) { want.add(t.img); continue; }
    if (t.hidden) continue;
    if (all) { want.add(t.img); continue; }
    const d = decals[t.id]; if (!d || !d.tex || d.texKey !== texKeyOf(t)) want.add(t.img); // its ink still has to be made
  }
  if (peek && peek.v) want.add(peek.v.img);
  if (state.paint && state.paint.img) want.add(state.paint.img);
  if (skinDraw && skinDraw.id) { const t = state.tattoos.find((q) => q.id === skinDraw.id); if (t) want.add(t.img); }
  return want;
}
// opens what is wanted, four at a time, so showing many layers at once never opens them all together
function pumpDecode() {
  while (decodeWait.size < 4 && decodeQueue.length) {
    const k = decodeQueue.shift(); if (imgEls[k] || decodeWait.has(k) || typeof images[k] !== 'string') continue;
    decodeWait.add(k);
    loadImg(k).then((im) => {
      decodeWait.delete(k); if (im) decodeGot = true; else decodeFailed.add(k); // one that will not open is not tried again and again
      // in a big project the ink is made after every few and those pictures let go straight away, so
      // showing 49 layers never holds 49 opened pictures and 49 new ink pictures at once (2026-12-03 audit)
      // a batch is finished before the next starts there, since each one that lands would otherwise start another
      if (crowd > CROWD) { if (decodeWait.size) return; if (!decodeGot) { pumpDecode(); return; } decodeGot = false; syncDecals(); releaseDecoded(); if (!decodeWait.size && !decodeQueue.length) renderUI(); return; }
      pumpDecode();
      if (!decodeWait.size && !decodeQueue.length && decodeGot) { decodeGot = false; syncDecals(); renderUI(); }
    });
  }
}
function keepDecodedRight() {
  const want = decodedWanted();
  for (const k of want) if (!imgEls[k] && !decodeWait.has(k) && !decodeFailed.has(k) && typeof images[k] === 'string' && !decodeQueue.includes(k)) decodeQueue.push(k);
  pumpDecode();
  clearTimeout(releaseTimer); releaseTimer = setTimeout(releaseDecoded, 2000);
}
function releaseDecoded(now) {
  if (!now && (merging || exporting || skinDraw || holding())) { clearTimeout(releaseTimer); releaseTimer = setTimeout(releaseDecoded, 2000); return; }
  // any opened picture nothing on screen needs is let go, not only tattoos' own: the picture a Clean up,
  // a drawing or a merge replaced stays as a version, and each one used to stay open for good, about
  // 7 MB a cleaned photo (2026-12-03, QA batch 57). It opens again from its record when asked for.
  const want = decodedWanted();
  for (const k of Object.keys(imgEls)) if (!want.has(k) && typeof images[k] === 'string') { delete imgEls[k]; decodeFreed++; }
}
// Every showing picture opened, for something that reads them all (a file, a print, a sleeve). Keeps
// them for two minutes after, so a file made in steps never finds one let go half way.
async function decodeShown(hold = true) {
  if (hold) decodeHoldUntil = Date.now() + HOLD_MS;
  const keys = [...new Set(state.tattoos.filter((t) => !t.hidden || t.id === selectedId).map((t) => t.img))].filter((k) => !imgEls[k] && typeof images[k] === 'string');
  for (let i = 0; i < keys.length; i += 4) await Promise.all(keys.slice(i, i + 4).map((k) => loadImg(k)));
  if (hold) decodeHoldUntil = Date.now() + HOLD_MS;
}
const shownUnopened = () => state.tattoos.some((t) => !t.hidden && !imgEls[t.img] && typeof images[t.img] === 'string' && !decodeFailed.has(t.img));
function watchFilePanels() {
  for (const id of FILE_PANELS) {
    const n = $(id); if (!n) continue;
    // opening one opens every showing picture in the background
    new MutationObserver(() => { if (n.hidden) keepDecodedRight(); }).observe(n, { attributes: true, attributeFilter: ['hidden'] });
    // a tap there before they are all open waits for them, then goes through, so no file leaves a piece out
    n.addEventListener('click', (e) => {
      const b = e.target && e.target.closest && e.target.closest('button'); if (!b) return;
      // Done, and anything that opens a file chooser or a share sheet straight away, goes through at
      // once: the iPad lets those open only during the tap itself, so a wait first turned the tap
      // into nothing (2026-12-03).
      if (b.matches(NO_WAIT)) { if (!b.matches(NO_HOLD)) decodeHoldUntil = Date.now() + HOLD_MS; return; }
      decodeHoldUntil = Date.now() + HOLD_MS; // what it starts may close the panel and carry on for a while
      if (b.dataset.waited === '1' || !shownUnopened()) return;
      e.preventDefault(); e.stopImmediatePropagation();
      toast('Getting your pictures ready.', null, null, 1500);
      decodeShown().then(() => { b.dataset.waited = '1'; try { b.click(); } finally { delete b.dataset.waited; } });
    }, true);
  }
}
/* ---------- warped artwork (src/ink-warp.js) ---------- */
// A warped tattoo's picture is its artwork bent into the warp's shape, drawn upright (as it looks
// before mirroring) over the box the shape fills. The decal lays that box on the skin, so everything
// that reads the decal (the body, files, bakes, ink picking) sees the warped ink. Cached by artwork,
// shape and size; the artwork itself is never changed.
const warpSrcCache = new Map(), warpArtCache = new Map();
let warpDraft = null; // the tattoo being warped right now: its picture is drawn small until the finger lifts
function warpSource(key, im) {
  let s = warpSrcCache.get(key); if (s) return s;
  const k = Math.min(1, 1600 / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round((im.naturalWidth || im.width) * k)); c.height = Math.max(1, Math.round((im.naturalHeight || im.height) * k));
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
  s = g.getImageData(0, 0, c.width, c.height); c.width = c.height = 0;
  if (warpSrcCache.size > 2) warpSrcCache.delete(warpSrcCache.keys().next().value);
  warpSrcCache.set(key, s); return s;
}
// the box the warped picture fills, in the tattoo's frame (0..1 is the unwarped picture), as laid on
// the skin: mirrored left to right when the tattoo is mirrored. null when it is not warped.
function warpBoxOf(t) {
  const w = warpOf(t); if (!w) return null;
  const b = warpBounds(w); return t.flip ? [1 - b[2], b[1], 1 - b[0], b[3]] : b;
}
// { canvas, aspect, box } for a warped tattoo, or null. max: the longest side in pixels.
function warpArt(t, max) {
  const w = warpOf(t), im = w && imgEls[t.img]; if (!im) return null;
  const big = max || (warpDraft === t.id ? 384 : 1024), box = warpBounds(w), key = [t.img, t.imageTopDown === false ? 0 : 1, t.aspect.toFixed(4), warpKey(w), big].join('|');
  let a = warpArtCache.get(key); if (a) return a;
  const src = warpSource(t.img, im), size = warpCanvasSize(box, t.aspect, src.width, big);
  const px = renderWarp(src, w, size, box, { flipY: t.imageTopDown === false });
  const c = document.createElement('canvas'); c.width = size.width; c.height = size.height;
  c.getContext('2d').putImageData(new ImageData(px, size.width, size.height), 0, 0);
  a = { canvas: c, aspect: size.aspect, box };
  if (warpArtCache.size > 7) { const old = warpArtCache.keys().next().value; const o = warpArtCache.get(old); warpArtCache.delete(old); if (o && o.canvas) o.canvas.width = o.canvas.height = 0; }
  warpArtCache.set(key, a); return a;
}
// The artwork as it is drawn on the body, for flat files (stencil, prints, thumbnails, Ink check):
// for a warped tattoo, the warped picture with the width and shape of the box it fills, upright.
// how a flat file of the tattoo is turned to match the body, for its label
function flipNote(t) {
  const v = t.imageTopDown === false;
  return t.flip && v ? ', mirrored and flipped as on the body' : t.flip ? ', mirrored as on the body' : v ? ', flipped as on the body' : '';
}
function asDrawn(t, max = 2048) {
  const a = warpArt(t, max); if (!a) return { t, im: imgEls[t.img] || null };
  return { t: { ...t, width: t.width * (a.box[2] - a.box[0]), aspect: a.aspect, imageTopDown: true, warp: undefined }, im: a.canvas };
}
// The ink's picture for the body, multiplied over the lit skin. Plain Multiply with no colour
// changes is the artwork drawn at its strength over white, as it always was. Colour adjustments
// change the artwork's own colours first; any other blend mode is worked out against the plain
// skin colour and stored as how much darker or lighter each texel makes the skin (src/ink-look.js).
// enc: 'screen' (the body on screen), 'raw' (plain multiply of the adjusted ink, for files that
// carry their own blend mode, like the PSD), 'linear' (for skin pictures baked in linear light).
// The long side of a piece's picture on screen, in three steps so a resize remakes it at most twice.
// With more than CROWD pieces showing, the ones not picked are drawn a step smaller (1024 to 768,
// 768 to 512): still about 5 texels a millimetre on a 15 cm piece, far more than the screen shows of
// it from where the whole body or a limb is in view, and a little over half the memory. The picked
// one is drawn at full size, so a close look at what is being worked on stays sharp (2026-12-03).
function inkCap(t, aspect = t.aspect) { const mm = Math.max(1, (t.width || 0.05) * 1000 * (state.heightCm || 175) / 175), longMm = Math.max(mm, mm / (aspect || 1)), cap = longMm <= 32 ? 512 : longMm <= 48 ? 768 : 1024; if (t.id === selectedId || crowd <= CROWD) return cap; return crowd > CROWD * 1.75 ? 512 : Math.max(512, cap === 1024 ? 768 : 512); } // more than 35 showing: the ones not picked at 512 (2026-12-03, Jake still closed with about 50 showing)
function inkTexture(t, enc = 'screen') {
  // with the stencil sheet open, the same lines as on the paper: already the way up they are on the body
  const so = enc === 'screen' && sheetInk ? sheetInk.get(t.id) : null;
  if (so && so.c.width) {
    const c = document.createElement('canvas'), k = Math.min(1, 1024 / Math.max(so.c.width, so.c.height)); c.width = Math.max(8, Math.round(so.c.width * k)); c.height = Math.max(8, Math.round(so.c.height * k));
    const g = c.getContext('2d', { willReadFrequently: true }), mx = UV_MARGIN * c.width, my = UV_MARGIN * c.height; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(so.c, mx, my, c.width - 2 * mx, c.height - 2 * my);
    const tex = new THREE.CanvasTexture(c); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.userData.ratio = tex.userData.lift = false; return tex;
  }
  const wa = imgEls[t.img] ? warpArt(t) : null, im = wa ? wa.canvas : imgEls[t.img], aspect = wa ? wa.aspect : t.aspect, topDown = wa ? true : t.imageTopDown; const c = document.createElement('canvas');
  // On screen a piece gets about 16 texels a millimetre of skin (512 at least, 1024 at most) along its
  // long side, never more than its own picture has: a 4 cm piece needs 640, not 1024, and a tall one is
  // no longer 4096 high. Each picture is held twice (the canvas and the GPU copy), so with 87 layers the
  // fixed 1024 held most of a gigabyte and Chrome on the iPad closed the page (2026-11-29). Files keep 1024.
  const draft = lookDraft === t.id || warpDraft === t.id, artW = Math.max(64, im ? (im.naturalWidth || im.width) : 256);
  const cap = draft ? 384 : enc === 'screen' ? inkCap(t, aspect) : 1024;
  let W = Math.min(cap, artW); if (enc === 'screen' && aspect < 1) W = Math.min(W, Math.max(64, Math.round(cap * aspect)));
  c.width = W; c.height = Math.max(8, Math.round(W / aspect));
  let g = c.getContext('2d', { willReadFrequently: true }); const mode = blendOf(t), strength = t.opacity ?? 0.92, mx = UV_MARGIN * c.width, my = UV_MARGIN * c.height;
  const drawArt = (alpha) => { g.save(); g.globalAlpha = alpha; if (t.flip) { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(im, mx, my, c.width - 2 * mx, c.height - 2 * my); g.restore(); };
  const ratio = !!im && mode !== DEFAULT_BLEND && enc !== 'raw' && enc !== 'alpha';
  if (enc === 'alpha') { // the changed artwork itself, see-through where it is, for a file layer in any mode
    if (im) { drawArt(1); const d = g.getImageData(0, 0, c.width, c.height); adjustPixels(d.data, t.adjust); for (let o = 3; o < d.data.length; o += 4) d.data[o] *= strength; g.putImageData(d, 0, 0); }
    const tex = new THREE.CanvasTexture(c); tex.flipY = !topDown; tex.colorSpace = THREE.SRGBColorSpace; return tex;
  }
  const ageIt = (d) => { const mm = t.width * 1000 * (state.heightCm || 175) / 175; ageInk(d.data, c.width, c.height, agingYears, (c.width * (1 - 2 * UV_MARGIN)) / Math.max(1, mm)); };
  let lift = false;
  if (ratio) {
    // the artwork's own colour and transparency (white ink stays white), changed, then blended
    // against the plain skin colour
    drawArt(1); const d = g.getImageData(0, 0, c.width, c.height); adjustPixels(d.data, t.adjust);
    let px = d.data;
    if (agingYears > 0) { // ageing works on ink over white paper, so go there and back
      for (let o = 0; o < px.length; o += 4) { const a = px[o + 3] / 255; for (let k = 0; k < 3; k++) px[o + k] = 255 - (255 - px[o + k]) * a; px[o + 3] = 255; }
      ageIt(d); px = inkToAlpha(d.data);
    }
    const { ratios, max } = lookRatios(px, hexRgb(skinColor()), mode, strength);
    lift = needsLift(max); encodeRatios(ratios, lift, enc === 'linear', d.data); g.putImageData(d, 0, 0);
  } else {
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    if (im && hasAdjust(t)) {
      const art = document.createElement('canvas'); art.width = c.width; art.height = c.height; const ag = art.getContext('2d', { willReadFrequently: true });
      const gg = g; g = ag; drawArt(1); g = gg;
      const d = ag.getImageData(0, 0, c.width, c.height); adjustPixels(d.data, t.adjust); ag.putImageData(d, 0, 0);
      g.globalAlpha = strength; g.drawImage(art, 0, 0); g.globalAlpha = 1; art.width = art.height = 0;
    } else if (im) drawArt(strength);
    if (im && agingYears > 0) { const d = g.getImageData(0, 0, c.width, c.height); ageIt(d); g.putImageData(d, 0, 0); }
  }
  const tex = new THREE.CanvasTexture(c); tex.flipY = !topDown; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  tex.userData.ratio = !!ratio; tex.userData.lift = lift; return tex;
}
// How a decal's material puts its texture on: multiplied, or multiplied doubled when the blend
// comes out lighter than the skin (2 x texture x skin, see src/ink-look.js).
function setInkBlend(mat, lift) {
  if (lift) { mat.blending = THREE.CustomBlending; mat.blendEquation = THREE.AddEquation; mat.blendSrc = THREE.DstColorFactor; mat.blendDst = THREE.SrcColorFactor; mat.blendSrcAlpha = THREE.ZeroFactor; mat.blendDstAlpha = THREE.OneFactor; }
  else mat.blending = THREE.MultiplyBlending;
  mat.userData.inkLift = !!lift; mat.needsUpdate = true; return mat;
}
function inkMaterial(tex) { return setInkBlend(new THREE.MeshBasicMaterial({ map: tex, blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, toneMapped: false }), tex && tex.userData.lift); }
// The material a file or a baked picture should use for this tattoo: the one on screen, unless its
// texture holds a worked-out blend, which a file wants plain ('raw') or a linear bake re-coded.
const exportOwned = [];
function exportMaterial(t, enc) {
  const d = decals[t.id]; if (!d || !d.tex || !d.tex.userData.ratio) return d && d.mesh.material;
  const tex = inkTexture(t, enc), m = inkMaterial(tex); exportOwned.push(tex, m); return m;
}
// what a file was made from is let go whole, its canvas emptied too, not only its GPU copy (2026-12-03 audit)
function freeExportMaterials() { for (const x of exportOwned.splice(0)) { x.dispose(); const c = x.isTexture && x.image; if (c && typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement) c.width = c.height = 0; } }
function outlineTexture(aspect) {
  const c = document.createElement('canvas'); c.width = 384; c.height = Math.max(24, Math.round(384 / aspect));
  const g = c.getContext('2d'); g.strokeStyle = STENCIL; g.lineWidth = 5; g.setLineDash([14, 10]);
  const mx = UV_MARGIN * c.width + 3, my = UV_MARGIN * c.height + 3;
  g.strokeRect(mx, my, c.width - 2 * mx, c.height - 2 * my);
  g.setLineDash([]); g.fillStyle = STENCIL;
  for (const [x, y] of [[mx, my], [c.width - mx, my], [mx, c.height - my], [c.width - mx, c.height - my]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
// The index never changes, so adjacency is built once.
let bodyAdj = null;
function bodyAdjacency() { return bodyAdj || (bodyAdj = buildAdjacency(bodyGeo.index.array)); }
// The triangle the last ray found for each tattoo. While the tattoo's point still lies on it (a body
// slider carries the point along with its triangle), it is the answer again without a ray through
// every triangle of the body, which with many tattoos was most of each slider step (2026-11-24).
const startTriCache = new Map();
function onTriangle(tri, p, nrm) {
  const I = bodyGeo.index.array; if (!(tri * 3 + 2 < I.length)) return false;
  const P = bodyGeo.attributes.position.array, a = I[tri * 3] * 3, b = I[tri * 3 + 1] * 3, c = I[tri * 3 + 2] * 3;
  const e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], q = [p[0] - P[a], p[1] - P[a + 1], p[2] - P[a + 2]];
  const N = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], nl = Math.hypot(N[0], N[1], N[2]); if (!(nl > 1e-12)) return false;
  if (N[0] * nrm[0] + N[1] * nrm[1] + N[2] * nrm[2] <= 0) return false;
  if (Math.abs(q[0] * N[0] + q[1] * N[1] + q[2] * N[2]) / nl > 2e-4) return false;
  const d00 = e1[0] * e1[0] + e1[1] * e1[1] + e1[2] * e1[2], d01 = e1[0] * e2[0] + e1[1] * e2[1] + e1[2] * e2[2], d11 = e2[0] * e2[0] + e2[1] * e2[1] + e2[2] * e2[2];
  const d20 = q[0] * e1[0] + q[1] * e1[1] + q[2] * e1[2], d21 = q[0] * e2[0] + q[1] * e2[1] + q[2] * e2[2], den = d00 * d11 - d01 * d01; if (!(Math.abs(den) > 1e-20)) return false;
  const v = (d11 * d20 - d01 * d21) / den, w = (d00 * d21 - d01 * d20) / den, e = -1e-5;
  return v >= e && w >= e && 1 - v - w >= e;
}
let startTriRays = 0;
function startTriangle(t) {
  const key = t.id != null ? t.id : null, hit = key != null && startTriCache.get(key);
  if (hit && hit.idx === bodyGeo.index && onTriangle(hit.tri, t.pos, t.normal)) return hit.tri;
  const h = skinHit(t.pos, t.normal, 0.3); startTriRays++;
  if (h && h.faceIndex != null) { if (key != null) { startTriCache.set(key, { tri: h.faceIndex, idx: bodyGeo.index }); if (startTriCache.size > 2000) startTriCache.delete(startTriCache.keys().next().value); } return h.faceIndex; }
  const I = bodyGeo.index.array, P = bodyGeo.attributes.position.array; let best = 0, bd = Infinity;
  for (let tri = 0; tri < I.length / 3; tri++) { const a = I[tri * 3] * 3, b = I[tri * 3 + 1] * 3, c = I[tri * 3 + 2] * 3; const cx = (P[a] + P[b] + P[c]) / 3 - t.pos[0], cy = (P[a + 1] + P[b + 1] + P[c + 1]) / 3 - t.pos[1], cz = (P[a + 2] + P[b + 2] + P[c + 2]) / 3 - t.pos[2]; const d = cx * cx + cy * cy + cz * cz; if (d < bd) { bd = d; best = tri; } }
  return best;
}
// The arm or leg a tattoo's anchor triangle is on, for a band that wraps right round it.
const limbKeep = new Map();
function decalLimb(tri) {
  const I = bodyGeo.index.array, v = I[tri * 3];
  if (!(v < COUNTS.body)) return null;
  let bone = '', bw = -1; for (const [n, x] of vertexBones(v)) if (x > bw) { bw = x; bone = n; }
  const L = LIMBS.find((q) => q.keep.test(bone)); if (!L) return null;
  if (!limbKeep.has(L.key)) {
    const k = new Uint8Array(COUNTS.body);
    for (let i = 0; i < COUNTS.body; i++) { let b = '', w = -1; for (const [n, x] of vertexBones(i)) if (x > w) { w = x; b = n; } k[i] = L.keep.test(b) ? 1 : L.end.test(b) ? 2 : 0; }
    limbKeep.set(L.key, k);
  }
  const J = poseView.restRig().joints;
  const at = (n) => { const b = POSE_BONES.find((x) => x.name === `${n}.${L.side}`); return [0, 1, 2].map((i) => J[b.head * 3 + i]); };
  return { key: L.key, label: L.label, joints: L.bones.map(at), keep: limbKeep.get(L.key), rest: (bodyGeo.attributes.rest || bodyGeo.attributes.position).array, ver: shapeKey };
}
// A piece on an arm or leg, with the limb's line and how far round it reaches (cached per placement
// and shape). share is of about 2 pi r at its middle: rough, for deciding how to move it.
const wrapCache = new Map();
function wrapInfo(t) {
  if (!t) return null;
  const k = [t.pos, t.normal, t.width, t.aspect, t.rot || 0, shapeKey, warpKey(warpOf(t))].join('|'), c = wrapCache.get(t.id);
  if (c && c.k === k) return c.v;
  let v = null;
  const tri = startTriangle(t), L = decalLimb(tri);
  if (L && L.keep[bodyGeo.index.array[tri * 3]] === 1) {
    // a bent tattoo reaches round as far as the box it is bent into, not its flat file
    const ax = limbAxis(L.joints), at = limbPlace(ax, t.pos), f = frameOf(t), z = shownSize(t), h = z.width / z.aspect;
    const sr = shareRound(f.right.toArray(), f.up.toArray(), f.n.toArray(), z.width, h, at);
    v = { L, ax, at, tri, share: sr.share, reach: sr.reach };
    // the bone is seldom in the middle of the limb (the calf hangs behind the shin), so the real
    // loop of skin round it is the measure where it can be walked
    const g = girthHere(t, v); if (g) { v.girth = g; v.share = sr.reach / g; }
  }
  wrapCache.set(t.id, { k, v }); return v;
}
// wide enough round an arm or leg that it is moved like a ring on a rod
const isWrap = (t) => { const w = wrapInfo(t); return !!w && w.share >= 0.35; };
// The limb's own skin at a spot: looked for from outside along the way out, skipping the other leg,
// the body or a hand in between. Rest positions, like everything placed.
function limbSurface(keep, point, out) {
  const o = new V3(...out).normalize();
  ray.set(new V3(...point).addScaledVector(o, 0.12), o.clone().negate()); ray.far = 0.3;
  const hits = ray.intersectObject(body, false); ray.far = Infinity;
  const I = bodyGeo.index.array;
  for (const h of hits) { if (h.faceIndex == null || keep[I[h.faceIndex * 3]] !== 1) continue; return { pos: h.point.toArray(), normal: h.normal.clone().normalize().toArray(), tri: h.faceIndex }; }
  return null;
}
// The loop of skin round the limb at a piece's middle, square to the limb's line (metres), or null.
function girthHere(t, w = wrapInfo(t)) {
  if (!w) return null;
  if (!spotEdges) spotEdges = edgeTris(bodyGeo.index.array, bodyGeo.index.count / 3);
  try { const g = girthAt(bodyGeo.attributes.position.array, bodyGeo.index.array, w.tri, t.pos, w.at.dir, spotEdges); return g > 0.05 && g < 1.2 ? g : null; } catch { return null; }
}
// Lay a piece round its arm or leg: long side round the limb, top towards the body, sized so its
// ends meet at the back. One undo step.
function wrapRound(t) {
  const w = wrapInfo(t); if (!w || !t || t.locked || cannotMove(t)) return false;
  const girth = girthHere(t, w) || 2 * Math.PI * w.at.r;
  // a bent tattoo is laid round by the box it is bent into, so the bent piece's ends meet
  const z = shownSize(t), bw = z.width / t.width || 1; if (bw !== 1) markTried('wrapBent');
  const f0 = frameOf({ ...t, rot: 0 }), rot = rotRound(f0.right.toArray(), f0.up.toArray(), w.at.dir, z.aspect);
  snapshot();
  t.rot = rot; t.width = THREE.MathUtils.clamp((z.aspect >= 1 ? girth : girth * z.aspect) / bw, 0.012, 0.9);
  markTried('wrapGrab'); commit(); return true;
}
// how each tattoo was laid last time (sleeve or stencil), so a drag across the bar keeps it one way
const decalWasSleeve = new Map();
function decalGeometry(t) {
  const st = startTriangle(t), limb = decalLimb(st), { positions, uvs, supports, tris, sleeve } = buildDecal(bodyGeo, bodyAdjacency(), t, frameOf(t), st, limb && { ...limb, prev: decalWasSleeve.get(t.id) }, warpBoxOf(t));
  if (limb && t.id != null) decalWasSleeve.set(t.id, !!sleeve);
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  out.userData.supports = supports; out.userData.tris = tris; out.userData.sleeve = !!sleeve; out.userData.box = warpBoxOf(t) || [0, 0, 1, 1];
  return out;
}
// Whether a decal's artwork has ink at (u, v): a 256-wide copy, dark enough to show.
// Kept per picture, so moving or resizing a tattoo reads its pixels once, not on every step.
// Also kept by what the picture is (its texKey), so a duplicate, an undo that brings a tattoo back,
// or two tattoos with the same artwork share one reading instead of reading a fresh texture again
// (2026-11-24: reading a duplicate's brand-new texture could stall for seconds).
const artInkCache = new WeakMap(), artInkByKey = new Map(); let artInkReads = 0;
function artInk(d, W = 256) {
  const src = d.tex.image, hit = artInkCache.get(src), flip = d.tex.flipY ? 1 : 0;
  if (hit && hit.W === W && hit.flip === flip && hit.w === src.width && hit.h === src.height) return hit.fn;
  const key = d.texKey && !/\|draft\|/.test(d.texKey) ? d.texKey + '#' + W + ':' + flip + ':' + src.width + 'x' + src.height : null;
  const byKey = key && artInkByKey.get(key);
  if (byKey) { artInkCache.set(src, { W, flip, w: src.width, h: src.height, fn: byKey }); return byKey; }
  const fn = readArtInk(d, src, W); artInkCache.set(src, { W, flip, w: src.width, h: src.height, fn });
  // kept for about two readings a tattoo, not 300 whatever the project (2026-12-03 audit: up to 300 MB)
  if (key) { artInkByKey.set(key, fn); const cap = Math.max(40, 2 * state.tattoos.length); while (artInkByKey.size > cap) artInkByKey.delete(artInkByKey.keys().next().value); }
  return fn;
}
function readArtInk(d, src, W) {
  artInkReads++;
  const H = Math.max(8, Math.round(W * src.height / src.width));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data, flipped = d.tex.flipY;
  c.width = c.height = 0;
  // one byte a pixel kept (ink or not), not four: the readings are held for many pieces at once
  const ink = new Uint8Array(W * H); for (let i = 0, o = 0; i < ink.length; i++, o += 4) ink[i] = 255 - Math.min(px[o], px[o + 1], px[o + 2]) > 70 ? 1 : 0;
  return (u, v) => { const x = Math.min(W - 1, Math.max(0, Math.floor(u * W))), y = Math.min(H - 1, Math.max(0, Math.floor((flipped ? 1 - v : v) * H))); return ink[y * W + x] === 1; };
}
// Where a tattoo actually has ink, as points on the body: each decal triangle is sampled on a
// small grid and kept where its artwork is dark. Cached per geometry and artwork.
const inkPointCache = new WeakMap(); let inkPtBuilds = 0;
// Which picture the points were read from: the artwork and how it is drawn, but not the size of the copy
// on screen, which grows when a piece is selected in a big project (inkCap), so the first pick there
// reads no artwork again (2026-12-04: t184 found one point build on the first pick since crash fix 5).
const inkPtsKey = (t, d) => (d.texKey === 'drawing' ? 'drawing' : texKeyOf(t, false)) + ':' + d.mesh.geometry.attributes.position.version;
function inkPoints(t) {
  const d = decals[t.id]; if (!d || !d.mesh.geometry.attributes.position) return null;
  const geo = d.mesh.geometry, key = inkPtsKey(t, d), hit = inkPointCache.get(geo);
  if (hit && hit.key === key) return hit.pts; // kept while the layer is hidden and its picture freed
  if (!d.tex || !d.tex.image) return null;
  inkPtBuilds++; const ink = artInk(d);
  const P = geo.attributes.position.array, U = geo.attributes.uv.array, pts = [], N = Math.max(4, Math.min(12, Math.round(40000 / Math.max(1, P.length / 9))));
  for (let tri = 0; tri < P.length / 9; tri++) for (let i = 0; i <= N; i++) for (let j = 0; i + j <= N; j++) {
    const a = i / N, b = j / N, c0 = 1 - a - b, u = c0 * U[tri * 6] + a * U[tri * 6 + 2] + b * U[tri * 6 + 4], v = c0 * U[tri * 6 + 1] + a * U[tri * 6 + 3] + b * U[tri * 6 + 5];
    if (!ink(u, v)) continue;
    const o = tri * 9; pts.push(c0 * P[o] + a * P[o + 3] + b * P[o + 6], c0 * P[o + 1] + a * P[o + 4] + b * P[o + 7], c0 * P[o + 2] + a * P[o + 5] + b * P[o + 8]);
  }
  // keep the pairwise check quick on big, dense artwork: at most about 4000 points
  const step = Math.max(1, Math.ceil(pts.length / 3 / 4000)), keep = [];
  for (let i = 0; i < pts.length; i += 3 * step) keep.push(pts[i], pts[i + 1], pts[i + 2]);
  const out = new Float32Array(keep); inkPointCache.set(geo, { key, pts: out }); return out;
}
// The nearest other tattoo to t, by the gap between their ink: { name, inches } or null.
// The box round a set of ink points, kept with the points (a Float32Array from inkPoints).
const inkPtsBoxCache = new WeakMap(); let gapPairs = 0;
function inkPtsBox(pts) { let b = inkPtsBoxCache.get(pts); if (b) return b; b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (let i = 0; i < pts.length; i += 3) for (let k = 0; k < 3; k++) { const v = pts[i + k]; if (v < b[k]) b[k] = v; if (v > b[k + 3]) b[k + 3] = v; } inkPtsBoxCache.set(pts, b); return b; }
// The same points sorted across the body (by x), kept with the points, for the gap search.
const inkPtsXCache = new WeakMap();
function inkPtsByX(pts) { let r = inkPtsXCache.get(pts); if (r) return r; const n = pts.length / 3, ord = Array.from({ length: n }, (_, i) => i).sort((i, j) => pts[i * 3] - pts[j * 3]);
  const xs = new Float32Array(n), q = new Float32Array(n * 3); ord.forEach((i, k) => { xs[k] = pts[i * 3]; q[k * 3] = pts[i * 3]; q[k * 3 + 1] = pts[i * 3 + 1]; q[k * 3 + 2] = pts[i * 3 + 2]; }); r = { xs, pts: q }; inkPtsXCache.set(pts, r); return r; }
function boxGap2(a, b) { let s = 0; for (let k = 0; k < 3; k++) { const d = Math.max(0, a[k] - b[k + 3], b[k] - a[k + 3]); s += d * d; } return s; }
// The nearest other tattoo to t, by the gap between their ink: { name, inches } or null.
// The others are tried nearest box first, and one whose box is already further than the best gap
// so far is skipped, so a big project no longer compares every point with every point after each
// drag or pick (2026-11-24: about a second's pause on lifting a finger with 60 tattoos).
function nearestGap(t) {
  const a = inkPoints(t); if (!a || !a.length) return null;
  const ab = inkPtsBox(a), cands = [];
  for (const o of state.tattoos) {
    if (o.id === t.id || o.hidden) continue;
    const b = inkPoints(o); if (!b || !b.length) continue;
    cands.push({ o, b, g: boxGap2(ab, inkPtsBox(b)) });
  }
  cands.sort((x, y) => x.g - y.g);
  // Closer than this reads as touching, so once a pair is found that close nothing else can change
  // the line: the search stops there (2026-11-24: many overlapping pieces each compared in full).
  const touch = (TOUCH_IN * 2.54 / 100 * 175 / (state.heightCm || 175)) ** 2;
  let best = null, bestM = Infinity;
  for (const { o, b, g } of cands) {
    if (g >= bestM) break; // every box from here on is further than the best gap found
    let m = bestM; gapPairs += (a.length / 3) * (b.length / 3);
    const bb = inkPtsBox(b), sb = inkPtsByX(b), xs = sb.xs, q = sb.pts, nb = xs.length;
    // a point of this tattoo further from the other's box than the best gap so far can't do better,
    // and of the other's points, sorted across, only those closer across than that gap are tried
    outer: for (const st of [48, 3]) for (let i = 0; i < a.length; i += st) { const ax = a[i], ay = a[i + 1], az = a[i + 2];
      const ex = Math.max(0, bb[0] - ax, ax - bb[3]), ey = Math.max(0, bb[1] - ay, ay - bb[4]), ez = Math.max(0, bb[2] - az, az - bb[5]); if (ex * ex + ey * ey + ez * ez >= m) continue;
      let lo = 0, hi = nb; while (lo < hi) { const mid = (lo + hi) >> 1; if (xs[mid] < ax) lo = mid + 1; else hi = mid; }
      for (let j = lo; j < nb; j++) { const dx = xs[j] - ax; if (dx * dx >= m) break; const dy = ay - q[j * 3 + 1], dz = az - q[j * 3 + 2], dd = dx * dx + dy * dy + dz * dz; if (dd < m) { m = dd; if (m < touch) break outer; } }
      for (let j = lo - 1; j >= 0; j--) { const dx = ax - xs[j]; if (dx * dx >= m) break; const dy = ay - q[j * 3 + 1], dz = az - q[j * 3 + 2], dd = dx * dx + dy * dy + dz * dz; if (dd < m) { m = dd; if (m < touch) break outer; } } }
    if (m < bestM) { bestM = m; best = { name: o.name || 'another tattoo', inches: Math.sqrt(m) * 100 * (state.heightCm / 175) / 2.54 }; }
    if (bestM < touch) break;
  }
  return best;
}
const TOUCH_IN = 0.15;
// A planned tattoo over ones already on you: how much of the old ink its own ink lays over.
function coverOf(t) {
  if (t.status === 'existing') return null;
  const d = decals[t.id]; if (!d || !d.tex || !d.tex.image || !d.mesh.geometry.attributes.position) return null;
  let best = null, ink = null;
  for (const o of state.tattoos) {
    if (o.id === t.id || o.hidden || o.status !== 'existing') continue;
    const b = inkPoints(o); if (!b || !b.length) continue;
    if (!ink) ink = artInk(d);
    const geo = d.mesh.geometry, share = coverByArt({ tris: geo.attributes.position.array, uvs: geo.attributes.uv.array, oldPts: b, ink, reach: 0.6 / (state.heightCm || 175) });
    if (share > 0 && (!best || share > best.share)) best = { name: o.name || 'the tattoo under it', share };
  }
  return best;
}
// The line is kept for what it was worked out from: this tattoo's ink and kind, and each other
// tattoo's ink, kind, name and whether it shows. Hiding, showing or picking it again no longer
// works it all out again (2026-11-24: up to a fifth of a second a tap in a big project).
const ptsIds = new WeakMap(); let ptsSeq = 0, gapMemo = null, gapRuns = 0;
function ptsId(x) { if (!x) return 0; let i = ptsIds.get(x); if (!i) { i = ++ptsSeq; ptsIds.set(x, i); } return i; }
function gapText(t) {
  const d = decals[t.id], geo = d && d.mesh.geometry;
  let key = t.id + '|' + (t.status === 'existing' ? 'e' : 'p') + '|' + (state.heightCm || 175) + '|' + ptsId(inkPoints(t)) + '|' + (d ? texKeyOf(t) + ':' + (geo.attributes.position ? geo.attributes.position.version : '') : '');
  for (const o of state.tattoos) if (o.id !== t.id) key += ';' + (o.hidden ? 'h' : ptsId(inkPoints(o)) + (o.status === 'existing' ? 'e' : 'p') + (o.name || ''));
  if (gapMemo && gapMemo.key === key) { if (gapMemo.txt && state.tattoos.length >= 20 && gapMemo.id === t.id) markTried('hideQuick'); return gapMemo.txt; }
  gapRuns++; const txt = gapWorkOut(t); gapMemo = { key, txt, id: t.id }; return txt;
}
function gapWorkOut(t) {
  const cv = coverOf(t), ct = cv ? coverText(cv.share, cv.name) : '';
  if (ct) { if (cv.share >= 0.02) markTried('cover'); return ct; }
  const g = nearestGap(t); if (!g) return '';
  if (g.inches < TOUCH_IN) return `Touches ${g.name}`;
  return `${g.inches < 9.95 ? g.inches.toFixed(1) : Math.round(g.inches)} in from ${g.name}`;
}
let gapTimer = 0, gapReads = 0, geoBuilds = 0;
function renderGap() { clearTimeout(gapTimer); gapTimer = setTimeout(() => { gapReads++; const t = sel(), el = $('#gap'); if (!t) { el.hidden = true; return; } const txt = gapText(t); el.textContent = txt; el.hidden = !txt; if (txt && state.tattoos.length >= 20) { markTried('gapQuick'); if (inkWarmDone) markTried('pickQuick'); } }, 120); }
let peek = null; // view only: an earlier version of one tattoo shown on the body, { id, v }
// Always show my ink healed (Preview > Aging): the everyday look is Healed, kept on this device
let healedLook = (() => { try { return localStorage.getItem('ia-healed') === '1'; } catch { return false; } })();
let agingYears = healedLook ? 1 : 0; // view only: how the ink looks after this many years
// Files for Procreate and the bring-back that reads them use the ink as drawn, never aged or
// healed, so a drawing that comes back is never the softened copy.
// every 3D file and bring-back goes through here, so its pictures stay open until it is done
async function withFreshInk(fn) { fileWork++; try { return await withFreshInkNow(fn); } finally { fileWork--; if (!fileWork) decodeHoldUntil = Math.max(decodeHoldUntil, Date.now() + 2000); } }
async function withFreshInkNow(fn) { if (!agingYears) return fn(); const keep = agingYears; agingYears = 0; syncDecals(); try { return await fn(); } finally { agingYears = keep; syncDecals(); needsRender = true; } }
function texKeyOf(t, sized = true) { return [sheetInk && sheetInk.has(t.id) ? 'sheet:' + sheetInk.get(t.id).k : '', t.img, t.imageTopDown ? 1 : 0, t.flip ? 1 : 0, (t.opacity ?? 0.92).toFixed(2), t.aspect.toFixed(3), agingYears ? agingYears + ':' + Math.round(Math.log(Math.max(1e-6, t.width * (state.heightCm || 175))) * 20) : 0, lookKey(t), blendOf(t) !== DEFAULT_BLEND ? skinColor() : '', lookDraft === t.id || warpDraft === t.id ? 'draft' : '', warpKey(warpOf(t)), sized ? inkCap(t) : ''].join('|'); }
// A tattoo that is selected is always drawn: one added, duplicated, switched between On my skin and
// Planned or picked in Layers while the view shows only the other kind brings that kind back into
// view (2026-11-23: a picture added under On my skin was selected with its handles but drew nothing).
function keepSelectedInView() {
  const t = selectedId ? state.tattoos.find((q) => q.id === selectedId) : null; if (!t || kindShown(t, kindOff)) return;
  const k = t.status === 'existing' ? 'existing' : 'planned'; kindOff[k] = false; markTried('viewFollows');
  toast(kindOff.planned || kindOff.existing ? (k === 'existing' ? 'Showing the tattoos on your skin too, so you can see this one.' : 'Showing planned tattoos too, so you can see this one.') : 'Showing all tattoos, so you can see this one.');
  if (layersDock) layersDock.render();
}
// A texture this app drew is given back at once, its picture too: WebKit (Safari, and Chrome on
// the iPad) frees a canvas only when it gets round to it, and a slider that redraws a tattoo
// many times a second can pile up hundreds of megabytes of them until the iPad closes the page.
function freeTexture(tex) {
  if (!tex) return; inkPixels.delete(tex); tex.dispose();
  const c = tex.image; if (!exporting && c && typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement) c.width = c.height = 0; // a file being made may still read it
}
function syncDecals() {
  keepSelectedInView();
  crowd = state.tattoos.reduce((n, t) => n + (t.hidden ? 0 : 1), 0);
  const ids = new Set(state.tattoos.map((t) => t.id));
  for (const id of Object.keys(decals)) if (!ids.has(id)) { const d = decals[id]; decalGroup.remove(d.mesh, d.outline); d.mesh.geometry.dispose(); freeTexture(d.tex); d.mesh.material.dispose(); freeTexture(d.outline.material.map); d.outline.material.dispose(); delete decals[id]; }
  state.tattoos.forEach((t0, i) => {
    const t = peek && peek.id === t0.id && imgEls[peek.v.img] ? { ...t0, img: peek.v.img, aspect: peek.v.aspect, flip: peek.v.flip, imageTopDown: peek.v.top } : t0;
    let d = decals[t.id];
    if (!d) {
      const mat = new THREE.MeshBasicMaterial({ blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, toneMapped: false });
      const omat = new THREE.MeshBasicMaterial({ map: null, visible: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, toneMapped: false });
      d = decals[t.id] = { mesh: new THREE.Mesh(new THREE.BufferGeometry(), mat), outline: new THREE.Mesh(new THREE.BufferGeometry(), omat), tex: null, texKey: '', geoKey: '' };
      decalGroup.add(d.mesh, d.outline);
    }
    const tk = texKeyOf(t);
    if (skinDraw && skinDraw.id === t.id) { if (d.tex !== skinDraw.s.tex) { const was = d.tex; d.tex = skinDraw.s.tex; freeTexture(was); d.mesh.material.map = d.tex; setInkBlend(d.mesh.material, false); } d.texKey = 'drawing'; } // the picture being drawn on, live
    else if (t.hidden && !(peek && peek.id === t.id)) { if (d.tex) { const was = d.tex; d.tex = null; d.mesh.material.map = null; freeTexture(was); d.mesh.material.needsUpdate = true; markTried('manyLayers'); } d.texKey = ''; } // a hidden layer keeps no picture in memory (2026-11-27: 87 layers, most hidden, each held about 9 MB)
    else if (d.texKey !== tk && imgEls[t.img]) { const was = d.tex; d.tex = inkTexture(t); freeTexture(was); d.mesh.material.map = d.tex; setInkBlend(d.mesh.material, d.tex.userData.lift); d.texKey = tk; }
    const gk = [t.pos, t.normal, t.width, t.rot, t.aspect, t.wrap || 0, t.bend || 0, t.taper || 0, t.flip ? 1 : 0, warpKey(warpOf(t)), shapeKey].join('|');
    // while a body slider is being dragged, the ink rides on the skin it was laid on (each decal
    // point is tied to a body vertex), and is laid out afresh once the finger lifts: laying 60
    // stencils again on every step was most of a slider step in a big project (2026-11-27)
    const sk = [t.width, t.rot, t.aspect, t.wrap || 0, t.bend || 0, t.taper || 0, t.flip ? 1 : 0, warpKey(warpOf(t))].join('|');
    const sup = d.mesh.geometry.userData && d.mesh.geometry.userData.supports;
    if (d.geoKey !== gk && shapeSlide && !noFollow && d.sk === sk && sup && sup.length && d.mesh.geometry.attributes.position) {
      const g = d.mesh.geometry, P = bodyGeo.attributes.position.array, N = bodyGeo.attributes.normal.array;
      g.attributes.position.array.set(posedDecalPositions(P, N, sup)); g.attributes.position.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox(); d.geoKey = 'follow';
    } else if (d.geoKey !== gk) { geoBuilds++; d.mesh.geometry.dispose(); const g = decalGeometry(t); d.mesh.geometry = g; d.outline.geometry = g; d.geoKey = gk; d.sk = sk; }
    d.mesh.renderOrder = 10 + i; d.outline.renderOrder = 500;
    d.mesh.visible = !!d.tex && ((!t.hidden && viewShows(t)) || (!!skinDraw && skinDraw.id === t.id)); d.outline.visible = t.id === selectedId && d.mesh.visible && !exporting && !(warpPanel && warpPanel.isOpen()); // the warp grid is the outline then
    // The dashed outline's picture is made only for the selected tattoo and let go when it is not: one
    // for every layer held about 25 MB in a 60-layer project for a box that shows on one (2026-11-29).
    { const om = d.outline.material, want = t.id === selectedId, asp = Math.round((t.aspect || 1) * 1000);
      if (want && (!om.map || d.oAspect !== asp)) { freeTexture(om.map); om.map = outlineTexture(t.aspect || 1); d.oAspect = asp; om.needsUpdate = true; }
      else if (!want && om.map) { freeTexture(om.map); om.map = null; om.needsUpdate = true; }
      om.visible = !!om.map; }
  });
  syncPaint();
  if (stencilSheet) stencilSheet.follow();
  needsRender = true;
  warmInkSoon();
  keepDecodedRight();
}
// The first pick in a big project used to work out every tattoo's ink points at once (for the gap to
// the nearest one), about a third of a second with 60 tattoos (2026-11-24). Once the ink stops
// changing for a moment, they are worked out a few at a time in short slices, so the first pick is as
// quick as the next. A rebuild starts it again; nothing is worked out twice (inkPoints caches).
// It waits while a finger or the Pencil is on the screen, since a drag can pause between moves.
let inkWarmTimer = 0, inkWarmDone = 0; const pointersOn = new Set();
for (const [ev, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) document.addEventListener(ev, (e) => { if (on) pointersOn.add(e.pointerId); else pointersOn.delete(e.pointerId); }, { capture: true, passive: true });
window.addEventListener('blur', () => pointersOn.clear());
function warmInkSoon() {
  clearTimeout(inkWarmTimer);
  inkWarmTimer = setTimeout(function slice() {
    if (document.hidden || exporting || pointersOn.size) { inkWarmTimer = setTimeout(slice, pointersOn.size ? 700 : 1000); return; }
    const t0 = performance.now();
    for (const t of state.tattoos) {
      const d = decals[t.id]; if (!d || !d.tex || !d.tex.image) continue;
      const hit = inkPointCache.get(d.mesh.geometry); if (hit && hit.key === inkPtsKey(t, d)) continue;
      const pts = inkPoints(t); if (pts && pts.length) inkPtsByX(pts); inkWarmDone++;
      if (performance.now() - t0 > 8) { inkWarmTimer = setTimeout(slice, 40); return; }
    }
  }, 700);
}
/* ---------- paint on the body (from Procreate's 3D painting, src/paint-layer.js) ---------- */
let paintSkin = null, paintSkinLoading = null;
function syncPaint() {
  const p = state.paint, im = p && imgEls[p.img];
  if (p && !im) { loadImg(p.img).then((el) => { if (el && state.paint && state.paint.img === p.img) syncPaint(); }); }
  if (!paintSkin) {
    if (!p) return;
    if (!paintSkinLoading) paintSkinLoading = import('./paint-layer.js').then(({ createPaintOverlay }) => { paintSkin = createPaintOverlay({ THREE, body }); syncPaint(); needsRender = true; });
    return;
  }
  paintSkin.set(im || null, !!p && !p.hidden && (!soloIds || !soloIds.size)); needsRender = true;
}
const paintPicture = async () => (state.paint && !state.paint.hidden ? loadImg(state.paint.img) : null);
let exporting = false;

/* ---------- persistence ---------- */
// store.js does the writing. Here: when to save, telling the truth about whether it
// worked, and keeping copies to go back to.
// Following someone else's view on a project worked on together: the camera goes where theirs
// goes until a touch on the body or Stop. Only the view follows; selection and edits stay yours.
const myView = () => [goal.theta, goal.phi, goal.roll || 0, goal.r, goal.tx, goal.ty, goal.tz].map((x) => Math.round(x * 1000) / 1000);
function followPeer(id) { followId = id; applyFollow(); renderFollow(); markTried('followView'); }
function stopFollow(why) { if (!followId) return; followId = null; renderFollow(); if (why) toast(why); }
function applyFollow() {
  if (!followId) return;
  const o = peersHere.find((x) => x.id === followId);
  if (!o) { stopFollow('They closed the project, so you are no longer following their view.'); return; }
  renderFollow();
  if (!o.view) return;
  const [theta, phi, roll, r, tx, ty, tz] = o.view;
  Object.assign(goal, { theta, phi, roll, r, tx, ty, tz }); glide = true; needsRender = true;
}
/* Pointing at a spot for the others on a shared project: in Point mode a tap on the body puts a
   pulsing ring there on everyone's screen, with the name of who pointed, for a few seconds.
   Nothing is saved; it travels with who is here now. */
const POINT_MS = 8000;
const pointing = { on: false, mine: null, mineAt: 0, seq: 0, seen: new Map(), els: [] };
const myPoint = () => (pointing.mine && performance.now() - pointing.mineAt < 30000 ? pointing.mine : null);
function pointMode(on) {
  pointing.on = !!on && peersHere.length > 0;
  if (pointing.on) { if (tape.on) tapeOff(); if (pain.on) painOff(); if (room.on) roomDone(); if (pins.on) pinsOff(); toast(`Tap the body to show ${peerNames()} a spot.`); }
  renderPoints();
}
const peerNames = () => { const n = peersHere.map((o) => o.name || 'Someone'); return n.length < 2 ? (n[0] || 'them') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; };
function pointTap(x, y) {
  const h = hitBody(x, y);
  if (!h || h.faceIndex == null || !h.barycoord) { toast('Tap directly on the body.'); return; }
  pointing.mine = [h.faceIndex, h.barycoord.x, h.barycoord.y, h.barycoord.z, ++pointing.seq]; pointing.mineAt = performance.now();
  renderPoints(); if (account && account.nudge) account.nudge(); markTried('pointAt');
}
function turnToSurface(s, r) {
  goal.theta = Math.atan2(s.n.x, s.n.z); goal.phi = THREE.MathUtils.clamp(Math.acos(THREE.MathUtils.clamp(s.n.y, -1, 1)), 0.75, 2.0); goal.roll = 0;
  goal.tx = s.pos.x; goal.ty = s.pos.y; goal.tz = s.pos.z; goal.r = THREE.MathUtils.clamp(r ?? cur.r, 1.1, 2.2);
  glide = true; needsRender = true;
}
const pointVisible = (s) => {
  const rc = canvas.getBoundingClientRect(), sc = screenOf(s.pos), dist = camera.position.distanceTo(s.pos);
  ray.set(camera.position, s.pos.clone().sub(camera.position).normalize());
  const hit = poseView.active ? poseView.withPosed(() => ray.intersectObject(body, false)[0]) : ray.intersectObject(body, false)[0];
  return { sc, shown: !(hit && hit.distance < dist - 0.012) && sc.x > rc.left && sc.x < rc.right && sc.y > rc.top && sc.y < rc.bottom };
};
// a new spot from someone here: shown for a few seconds; if it is out of sight, a Show to turn to it
function peerPoints() {
  const now = performance.now();
  for (const o of peersHere) {
    if (!o.point) continue;
    const key = o.id + ':' + o.point[4];
    if (pointing.seen.has(key)) continue;
    pointing.seen.set(key, now);
    const s = pinSpot({ tri: o.point[0], w: o.point.slice(1, 4) });
    if (s && !followId && !pointVisible(s).shown) toast(`${o.name || 'Someone'} is pointing at a spot.`, 'Show', () => turnToSurface(s));
  }
  if (pointing.seen.size > 200) for (const k of [...pointing.seen.keys()].slice(0, 100)) pointing.seen.delete(k);
  if (!peersHere.length && pointing.on) pointing.on = false;
  renderPoints();
}
function shownPoints() {
  const now = performance.now(), out = [];
  if (pointing.mine && now - pointing.mineAt < POINT_MS) out.push({ who: 'You', p: pointing.mine, mine: true });
  for (const o of peersHere) if (o.point) { const t = pointing.seen.get(o.id + ':' + o.point[4]); if (t != null && now - t < POINT_MS) out.push({ who: o.name || 'Someone', p: o.point }); }
  return out;
}
let pointTimer = 0;
function renderPoints() {
  const btn = $('#showSpotBtn');
  btn.hidden = !peersHere.length; btn.setAttribute('aria-pressed', String(pointing.on)); btn.classList.toggle('on', pointing.on);
  const layer = $('#spotLayer'), list = shownPoints();
  pointing.els = list.map((x) => { const d = el('div', { class: 'spotMark' + (x.mine ? ' mine' : '') }); d.append(el('i'), el('span', { text: x.who })); return { d, p: x.p }; });
  layer.replaceChildren(...pointing.els.map((e) => e.d));
  placePoints();
  clearTimeout(pointTimer); if (list.length) pointTimer = setTimeout(renderPoints, 600);
}
function placePoints() {
  for (const e of pointing.els) {
    const s = pinSpot({ tri: e.p[0], w: e.p.slice(1, 4) }); if (!s) { e.d.hidden = true; continue; }
    const v = pointVisible(s); e.d.hidden = !v.shown; if (!v.shown) continue;
    e.d.style.left = v.sc.x + 'px'; e.d.style.top = v.sc.y + 'px';
  }
}
function renderFollow() {
  const bar = document.getElementById('followBar'); if (!bar) return;
  const o = followId && peersHere.find((x) => x.id === followId);
  bar.hidden = !o; if (o) $('#followText').textContent = `Following ${o.name || 'their'}${o.name ? '\u2019s' : ''} view`;
}
let account = null, store = null, saveTimer = 0, saving = false, saveAgain = false, saveWaiters = [], dirty = false, warnedSave = false, saveFails = 0, saveRetry = 0, askedPersist = false, lastAuto = Date.now();
function usedImages() { const o = {}; for (const k of imageKeysFor(state)) if (images[k]) o[k] = images[k]; return o; }
// the same, every picture as its data URL, for anything that keeps a copy or sends a file
const usedData = () => asDataMap(usedImages());
// A project with nothing of yours in it: no tattoos but the samples, no paint, wraps, references or comments.
// Such a project is never saved over an unreadable save, kept as an earlier copy, or sent over the account copy.
const isSample = (t) => /\(sample\)$/.test(String((t && t.name) || ''));
// unplaced artwork, a saved layout or checkpoint holding ink of its own, an artwork board with pieces on it and a kept v47 original are work too, so a project holding only those is never taken as blank (QA batch 97)
const realInk = (list) => Array.isArray(list) && list.some((t) => t && !isSample(t));
const keptWork = (s) => realInk(s.unplacedTattoos) || !!s.v47Source || ['layouts', 'checkpoints'].some((k) => Array.isArray(s[k]) && s[k].some((r) => r && r.state && (realInk(r.state.tattoos) || realInk(r.state.unplacedTattoos)))) || (Array.isArray(s.artworkBoards) && s.artworkBoards.some((b) => b && Array.isArray(b.entryIds) && b.entryIds.length));
function looksBlank(s) { return !!s && !(Array.isArray(s.tattoos) && s.tattoos.some((t) => !isSample(t))) && !keptWork(s) && !(Array.isArray(s.regions) && s.regions.length) && !(Array.isArray(s.refs) && s.refs.length) && !(Array.isArray(s.notes) && s.notes.length) && !s.paint; }
// Set when the save on this device could not be read and could not be set aside yet: nothing is
// written over it until it is set aside, and a blank or sample project never is.
let guardSave = false, holdBlank = false;
// onTap: the line under Ink Atlas is a button while the account copy needs fixing (account.js)
let savedTap = null;
function setSaved(text, bad, onTap) {
  // the everyday lines (Saving, Saved on this device, Saving to your account...) keep the widest
  // width they have had, so a save never narrows the line: a narrower one let the top row reflow
  // every save on an 11 inch iPad on its side, Full body flipping between its label and its icon
  // and the toolbar jumping off the right edge for a frame, which also let go of a held Undo
  // (2026-11-28); any other line lets go of the kept width
  const n = $('#saved'), routine = !bad && /^(Sav(ing|ed)|Offline)\b/.test(text) && !/Tap to/.test(text);
  n.style.minWidth = routine && n.dataset.routine ? Math.ceil(n.getBoundingClientRect().width) + 'px' : '';
  if (routine) n.dataset.routine = '1'; else delete n.dataset.routine;
  n.textContent = text; n.classList.toggle('bad', !!bad);
  savedTap = typeof onTap === 'function' ? onTap : null;
  const b = n.parentElement; if (!b) return;
  b.classList.toggle('tap', !!savedTap);
  if (savedTap) { b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', 'Ink It Through. ' + text); }
  else { b.removeAttribute('role'); b.removeAttribute('tabindex'); b.removeAttribute('aria-label'); }
}
{ const b = document.querySelector('#top .brand'); if (b) { b.addEventListener('click', () => { if (savedTap) savedTap(); }); b.addEventListener('keydown', (e) => { if (savedTap && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); savedTap(); } }); } }
function save() {
  dirty = true; clearTimeout(saveTimer);
  if (!store || !store.ok) { setSaved('Not saved: storage is off in this view', true); return; }
  setSaved('Saving'); saveTimer = setTimeout(flushSave, 350);
}
async function flushSave() {
  clearTimeout(saveTimer); saveTimer = 0;
  if (!store || !store.ok) return;
  // a flush while a save is being written waits for it (and for one more after it when there is a newer
  // change), so a flush (the app leaving the screen, a reload) is not over until the newest change is on
  // the device (QA batch 140: opening an old backup could be lost on a reload while its save was still
  // being written, with or without a change after it)
  if (saving) { if (dirty) saveAgain = true; return new Promise((r) => saveWaiters.push(r)); }
  if (!dirty) return;
  if ((guardSave || holdBlank) && looksBlank(state)) { dirty = false; setSaved('Not saved yet, so the save already on this device is kept'); return; }
  holdBlank = false;
  if (guardSave) {
    saving = true; const ok = await store.setAsideCurrent(); saving = false;
    if (!ok) { setSaved('Not saved: the save already on this device is kept. Back up to keep this work', true); if (!warnedSave) { warnedSave = true; toast('Your earlier save on this device could not be read, so nothing is written over it.', 'Back up now', backupNow); } settleWaiters(); return; }
    guardSave = false;
  }
  saving = true; dirty = false;
  try {
    const res = await store.save(state, usedImages());
    if (res && res.other && !toldOther) { toldOther = true; toast('This project was also changed in another window. That version is kept in Share > Find my saves.', null, null, 10000); }
    if (!dirty) { setSaved(saveFails ? 'Saved on this device again' : 'Saved on this device'); if (account) account.saved(); }
    holdStored();
    saveFails = 0; clearTimeout(saveRetry);
    if (!askedPersist) { askedPersist = true; store.persist(); }
    if (Date.now() - lastAuto > 5 * 60000) { lastAuto = Date.now(); keepRecovery('While you were working'); }
  } catch (err) {
    dirty = true; saveFails++;
    const full = !!err && err.name === 'QuotaExceededError';
    setSaved(full ? 'Not saved: this device is out of space' : 'Not saved yet: trying again', true);
    try { localStorage.setItem('ia-save-err', JSON.stringify({ at: Date.now(), name: String((err && err.name) || ''), msg: String((err && err.message) || '').slice(0, 200), tattoos: state.tattoos.length, fails: saveFails })); } catch (e) { /* only a note for working out what went wrong */ }
    // It tries again by itself, sooner first, so a passing failure clears without another edit. The warning
    // shows once, after the tries have failed, not on every failed save (2026-11-27, Jake: "I keep getting
    // notifications").
    clearTimeout(saveRetry); saveRetry = setTimeout(() => { if (dirty) flushSave(); }, [3000, 10000, 30000][Math.min(saveFails - 1, 2)] || 60000);
    if ((full || saveFails >= 3) && !warnedSave) { warnedSave = true; toast(full ? 'This device is out of space, so your changes are not being saved here.' : 'Your changes are not being saved on this device right now.', 'Back up now', backupNow); }
  } finally { saving = false; if (saveAgain) { saveAgain = false; const w = saveWaiters; saveWaiters = []; flushSave().finally(() => w.forEach((r) => r())); } else settleWaiters(); }
}
function settleWaiters() { const w = saveWaiters; saveWaiters = []; w.forEach((r) => r()); }
// A move, turn or resize is written while the finger is still on it, about once a second, so a page the
// iPad closes part way through a drag loses a second of it at most, never the whole placement
// (2026-11-27, Jake: placing a new tattoo the page "keeps refreshing" and is "not saving progress").
// The undo step is still one per drag. A spot someone who can only comment is trying out is never
// written: it is put back before anything is saved.
let goSaveAt = 0, goSaveTimer = 0;
function saveAsYouGo() {
  if (!store || !store.ok || suggesting) return;
  const wait = 1000 - (Date.now() - goSaveAt);
  if (wait > 0) { if (!goSaveTimer) goSaveTimer = setTimeout(() => { goSaveTimer = 0; if (dirty || inkDirty || pointersOn.size) saveAsYouGo(); }, wait); return; }
  goSaveAt = Date.now(); dirty = true; flushSave(); if (pointersOn.size && sel()) markTried('placeKept');
}
// iPadOS can drop a web page the moment it leaves the screen, so write straight away when that happens.
document.addEventListener('visibilitychange', () => { if (document.hidden) flushSave(); else takeNewerSave(); });
// Back on screen with nothing unsaved here, and the project was saved by another copy of the app in the
// meantime (another tab, or the home-screen app while this one sat in the background): open that newer
// save, so a change made here is never made on an older copy (2026-11-20).
let toldOther = false, takingNewer = false;
async function takeNewerSave() {
  if (takingNewer || !store || !store.ok || dirty || saving || saveTimer || guardSave) return;
  takingNewer = true;
  try {
    if (!(await store.changedElsewhere()) || dirty || saving) return;
    const rec = await store.load(); if (!rec || !rec.state || dirty) return;
    const sel = selectedId;
    await openProject(rec.state, rec.images);
    holdBlank = false; undoStack.length = 0; redoStack.length = 0; refreshUndo();
    if (sel && state.tattoos.some((t) => t.id === sel)) selectedId = sel;
    applyShape(); syncDecals(); renderUI(); needsRender = true;
    setSaved('Saved on this device');
    toast('Opened the newer save from another window.');
  } catch (e) { /* the project on screen stays as it was */ } finally { takingNewer = false; }
}
addEventListener('focus', () => { takeNewerSave(); }); addEventListener('pageshow', () => { takeNewerSave(); });
window.addEventListener('pagehide', () => { flushSave(); });
function keepRecovery(reason) { return store && store.ok && !looksBlank(state) ? store.addRecovery(state, usedImages(), reason).catch(() => false) : Promise.resolve(false); }
// Replace the working project with a stored one: this device's save, a backup file or a
// recovery copy. Everything is checked first; if it is not usable this throws and the
// project on screen is left exactly as it was.
async function openProject(rawState, imgs) {
  imgs = imgs && typeof imgs === 'object' ? imgs : {};
  const c = cleanState(rawState, (k) => isPicUrl(imgs[k]));
  liftInline(c.state); // a save from before batch 56 keeps its Clean up pictures inline: they move out to picture records here
  for (const k of imageKeysFor(c.state)) if (!images[k] && isPicUrl(imgs[k])) images[k] = imgs[k];
  // opened a few at a time, and a picture only hidden layers use is checked and let go straight away,
  // so a big project never holds every picture open at once (2026-11-29: 87 layers, about 640 MB)
  // In a big project the showing ones are let go too once checked (2026-12-03 audit): keeping 49 open
  // while all 49 ink pictures were made at once was about half a gigabyte at the moment of opening, and
  // an iPad that closes the page then closes it again on every reopen. Their ink is made a few at a time.
  const shownKeys = new Set(c.state.tattoos.filter((t) => !t.hidden).map((t) => t.img)), opened = new Set(), aspects = {};
  const crowdOpen = c.state.tattoos.filter((t) => !t.hidden).length > CROWD;
  const openOne = async (k) => {
    if (opened.has(k)) return; opened.add(k);
    const had = !!imgEls[k], im = await loadImg(k);
    if (im) { aspects[k] = im.naturalWidth / im.naturalHeight || 1; if (!had && (crowdOpen || !shownKeys.has(k))) delete imgEls[k]; }
  };
  const keys = [...new Set(c.state.tattoos.map((t) => t.img))];
  for (let i = 0; i < keys.length; i += 4) await Promise.all(keys.slice(i, i + 4).map(openOne));
  // a picture that is there but did not open at the first go (an iPad short of memory while it opens
  // many at once) gets one more try on its own before its piece is left out
  for (const k of keys) if (!aspects[k] && typeof images[k] === 'string') { opened.delete(k); await openOne(k); }
  const usable = c.state.tattoos.filter((t) => aspects[t.img]);
  const dropped = c.dropped + c.state.tattoos.length - usable.length;
  if (!usable.length && rawState.tattoos.length) throw new Error('No usable artwork'); // never swap a real project for an empty one
  c.state.tattoos = usable;
  for (const t of usable) if (!t.aspect) t.aspect = aspects[t.img];
  state = c.state; selectedId = null; skinMat.color.set(skinColor()); adoptState();
  for (const id of c.replace) { const t = state.tattoos.find((x) => x.id === id); if (t) { const h = nextSlot(); t.pos = h.pos; t.normal = h.normal; } }
  try { plainNames(); } catch (e) { /* a name is never a reason not to open */ }
  return { dropped, replaced: c.replace.length };
}
// A tattoo named with a file's code ("AF364765-CF99-...", what the iPad calls some shared photos) is
// named for where it sits instead ("Left thigh piece"), once, when the project opens. Only the name
// changes. Returns how many were renamed.
function plainNames() {
  let n = 0; if (commentOnly) return 0;
  for (const t of state.tattoos) {
    if (!isCodeName(t.name)) continue;
    const was = t.name; t.name = plainName(was, areaOfTattoo(t), state.tattoos.filter((q) => q !== t).map((q) => q.name)); n++;
    const a = state.artworks && t.artworkId && state.artworks[t.artworkId]; if (a && a.name === was) a.name = t.name;
  }
  return n;
}
// "Today, 3:10 PM", "Yesterday, 9:02 AM", "Mon, Dec 8, 4:15 PM", with the year when it isn't this
// year, and no "Invalid Date" or 1970 for a save that kept no time (QA batch 176)
function whenText(at) {
  const d = new Date(at), now = new Date();
  if (!(d.getTime() > 0)) return 'Time not known';
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), yest = new Date(now); yest.setDate(now.getDate() - 1);
  const day = d.toDateString() === now.toDateString() ? 'Today' : d.toDateString() === yest.toDateString() ? 'Yesterday'
    : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
  return `${day}, ${time}`;
}

/* ---------- history ---------- */
function snapshot() { liftInline(state); undoStack.push(JSON.stringify(state)); if (undoStack.length > 40) undoStack.shift(); redoStack.length = 0; refreshUndo(); }
// A slider drag starts its undo step on the first move. When the drag comes to nothing (the iPad took it back
// for a scroll, or it ended where it began), the step is dropped, everything is put back exactly and Redo returns (QA batch 82).
let slideRedo = null;
function slideStart() { slideRedo = redoStack.slice(); snapshot(); }
function slideEnd(r) { const keep = slideRedo; if (!keep || !r || !r.reverted || !undoStack.length) return false; slideRedo = null; restore(undoStack.pop()); redoStack.length = 0; redoStack.push(...keep); refreshUndo(); return true; }
// after the drag's change is kept: a step that changed nothing (it came back to where it was) is dropped, Redo back (QA batch 83)
function slideSettle() { const keep = slideRedo; slideRedo = null; if (!keep || !undoStack.length) return false; liftInline(state); if (undoStack[undoStack.length - 1] !== JSON.stringify(state)) return false; undoStack.pop(); redoStack.length = 0; redoStack.push(...keep); refreshUndo(); return true; }
// A change from a panel (Layers and groups, Layers, Artist notes) that leaves the project as it was, such as Show on
// lines that already show or Save on a note not edited, is no undo step and keeps Redo (QA batch 84).
function changeStep(fn) { const keep = redoStack.slice(); snapshot(); const r = fn(state); commit(); liftInline(state); if (undoStack.length && undoStack[undoStack.length - 1] === JSON.stringify(state)) { undoStack.pop(); redoStack.length = 0; redoStack.push(...keep); refreshUndo(); } return r; }
// The record of approval pages sent is not undone, so replies still match.
// What the body's shape depends on: an undo that leaves these alone (a name, a folder, a move) skips the shape refresh, which would rebuild every tattoo's ink.
// Its last part is always the save's own genitals setting: nothing draws it now, but sleeve canvases sent
// before 2026-12-24 kept this string and still have to match.
const shapeSig = (s) => JSON.stringify([s.figure || 'male', +(s.muscle ?? 0.5), +(s.weight ?? 0.5), s.fit || {}, s.figure === 'male' && s.genitals !== false]);
function restore(json) { const asks = state.asks, was = shapeSig(state); state = JSON.parse(json); liftInline(state); if (asks) state.asks = asks; else delete state.asks; if (!state.tattoos.find((t) => t.id === selectedId)) selectedId = null; skinMat.color.set(skinColor()); if (shapeSig(state) !== was) applyShape(); else if (state.tattoos.length >= 20) markTried('undoQuick'); syncDecals(); renderUI(); save(); if (wrapStudio) wrapStudio.refresh(); notePlaces(); }
// each undo and redo says in a toast what it put back, so a tap never changes something unseen
function stepWords(a, b) { try { return changeWords(a, b); } catch { return ''; } }
function undo() { if (skinDraw) { drawUndo(); return; } if (!undoStack.length) return; const now = JSON.stringify(state), back = undoStack.pop(), words = stepWords(JSON.parse(back), state); redoStack.push(now); restore(back); refreshUndo(); toast(undoToast(words)); markTried('undoWords'); if (words === 'the folders' || /^(putting|taking) /.test(words)) markTried('undoFolders'); }
function redo() { if (skinDraw) { drawRedo(); return; } if (!redoStack.length) return; const now = JSON.stringify(state), next = redoStack.pop(), words = stepWords(state, JSON.parse(next)); undoStack.push(now); restore(next); refreshUndo(); toast(undoToast(words, true)); }
// Go back several steps at once (the history list): every step passed goes onto Redo, in order.
function undoSteps(n) {
  n = Math.min(n, undoStack.length); if (n < 1) return;
  if (n === 1) { undo(); return; }
  let now = JSON.stringify(state), words = '';
  for (let i = 0; i < n; i++) { const back = undoStack.pop(); if (i === n - 1) words = stepWords(JSON.parse(back), JSON.parse(now)); redoStack.push(now); now = back; }
  restore(now); refreshUndo(); markTried('history');
  toast(words ? `Went back ${n} steps, to before ${words}.` : `Went back ${n} steps.`);
}
function renderHistory() {
  const list = $('#historyList'), rows = historyList(undoStack, state);
  list.replaceChildren(...rows.map((r) => el('button', { class: 'btn', type: 'button', 'data-steps': String(r.steps) }, el('span', { text: r.words }), el('span', { class: 'spotsub', text: r.steps === 1 ? 'Last step' : `${r.steps} steps back` }))));
  $('#historyEmpty').hidden = rows.length > 0;
}
function openHistory() { if (skinDraw) return; cancelGesture(); renderHistory(); toggle('#historyPop', true); markTried('history'); }
function refreshUndo() { if (skinDraw) { $('#undo').disabled = !skinDraw.s.history.canUndo; $('#redo').disabled = !skinDraw.s.history.canRedo; return; } $('#undo').disabled = !undoStack.length; $('#redo').disabled = !redoStack.length; }
// Area folders keep up with the body: a tattoo filed by where it sits follows itself into the folder
// for its new area when it moves (dragged, Try other spots, Copy to other side), and an area folder
// left empty goes. Positions are noted at each commit of the same project and body shape; anything
// else (a project opened, an undo, a shape change) just notes them again.
let placeNote = null;
function notePlaces() { placeNote = { st: state, key: shapeKey, m: new Map(state.tattoos.map((t) => [t.id, Array.isArray(t.pos) ? t.pos.slice() : null])) }; }
function tidyAreas() {
  if (!Array.isArray(state.groups) || !state.groups.some((g) => g && g.area)) { notePlaces(); return; }
  if (placeNote && placeNote.st === state && placeNote.key === shapeKey) {
    const byId = new Map(state.groups.filter((g) => g && g.id).map((g) => [g.id, g])), moves = [];
    for (const t of state.tattoos) {
      const g = t.group && byId.get(t.group); if (!g || !g.area || !Array.isArray(t.pos)) continue;
      const old = placeNote.m.get(t.id);
      if (old === undefined) moves.push({ id: t.id, was: g.area }); // a new copy carries its folder: file it by where it is
      else if (old && old.some((v, i) => Math.abs(v - t.pos[i]) > 1e-6)) moves.push({ id: t.id, was: areaOfTattoo({ pos: old }) });
    }
    const moved = moves.length ? followAreas(state, moves, areaOfTattoo) : [];
    if (moved.length) markTried('areaFollows');
    if (moved.includes(selectedId) && layersDock) layersDock.unfoldFor(selectedId);
  }
  dropEmptyAreas(state); notePlaces();
}
function commit() { if (spotPeek) peekSpot(false); tidyAreas(); syncDecals(); renderUI(); if (!$('#clothesPop').hidden) renderClothes(); save(); if (wrapStudio) wrapStudio.refresh(); if (stencilSheet) stencilSheet.refresh(); }

/* ---------- tattoo ops ---------- */
const skinColor = () => state.skinHex || SKINS[state.skin] || SKINS[1];
let tried = readTried(); // features from New to try that were tried on this device
let skinOwnOpen = false, skinSlide = false; // the own-tone sliders: open, and mid-drag
const sel = () => state.tattoos.find((t) => t.id === selectedId) || null;
// For someone who can't see the body (2026-12-28): the 3D view carries what is on it in words, and a change
// to the picked tattoo (picked, moved, sized, turned, by any button or key) is said once it settles
let sayTimer = 0, saidKey = '';
function saySoon() { clearTimeout(sayTimer); sayTimer = setTimeout(sayNow, 700); }
function sayNow() {
  if (!document.body.classList.contains('booted') || document.hidden) return;
  const place = (t) => { try { return areaOfTattoo(t) || ''; } catch { return ''; } };
  const on = state.tattoos.filter((t) => !t.hidden && viewShows(t)); $('#stage').setAttribute('aria-label', bodyWords(on.map((t, i) => ({ name: t.name, place: i < 8 ? place(t) : '' }))));
  const t = sel(), key = t ? [t.id, ...t.pos.map((x) => x.toFixed(4)), t.width.toFixed(4), (t.rot || 0).toFixed(3)].join() : ''; if (key === saidKey) return;
  const was = saidKey.split(',')[0]; saidKey = key; if (!t) return;
  let at = null; try { at = whereOf(t); } catch { /* no place there */ }
  $('#say').textContent = pieceWords({ name: t.name, line: at ? at.line : place(t), size: sizeText(t), turn: Math.round((t.rot || 0) * 180 / Math.PI), picked: was !== t.id });
}
function select(id, focus) { if (id && selfV.mode === 'seen') { selfV.focus = id; selfText(); return; } if (id && selfV.mode) selfOff(); if (id && tape.on) tapeOff(); if (id && pain.on) painOff(); if (id && room.on) roomDone(); if(selectedId!==id)$('#editorAdvanced').open=false;if(tapPlaceId!==id)tapPlaceId=null; const was = selectedId; selectedId = id; const t = sel(); syncDecals(); renderUI(); if (t && was !== id && layersDock) layersDock.reveal(t.id); if (was !== id && account && account.nudge) account.nudge(); if (t && focus && !viewLocked) requestAnimationFrame(() => { if (sel() !== t || gest) return; if (inSight(t)) keepClearOfPanels(t, true); else focusTattoo(t); }); }
// the size said as an everyday thing: about the size of a credit card
function likeOf(t0) { if (!t0) return ''; const t = shownSize(t0), k = (state.heightCm || 175) / 175, w = t.width * 100 * k / 2.54; return sizeLikeText(w, w / t.aspect); }
function likeRender(t) { const lk = likeOf(t); $('#likeLine').textContent = lk; $('#likeLine').hidden = !lk; }
function sizeText(t0) {
  const t = shownSize(t0), k = state.heightCm / 175; const w = t.width * 100 * k, h = w / t.aspect;
  return `≈ ${(w / 2.54).toFixed(1)} × ${(h / 2.54).toFixed(1)} in  ·  ${w.toFixed(0)} × ${h.toFixed(0)} cm`;
}
const SLOTS = [
  [[0.06, 1.36, 2], [0, 0, -1]], [[2, 1.04, 0.0], [-1, 0, 0]], [[-2, 1.22, 0.0], [1, 0, 0]], [[0, 1.32, -2], [0, 0, 1]],
  [[0.1, 0.72, 2], [0, 0, -1]], [[-0.1, 1.08, 2], [0, 0, -1]], [[-0.1, 0.36, -2], [0, 0, 1]], [[0.12, 1.1, -2], [0, 0, 1]],
];
let slotI = 0;
function nextSlot() { for (let i = 0; i < SLOTS.length; i++) { const s = SLOTS[(slotI++) % SLOTS.length]; const h = surfaceAt(new V3(...s[0]), new V3(...s[1])); if (h) return h; } return { pos: [0, 1.3, 0.12], normal: [0, 0, 1] }; }
// a tattoo's name is kept to 60 letters, the same as a reopened save keeps it (QA batch 96)
function tattooName(name) { return cutText(String(name || '').trim(), 60).trim() || 'Tattoo'; }
async function addImage(dataUrl, name, place) {
  if (commentOnly) { toast('You can comment and answer on this project, not add tattoos. Add it as a reference picture instead.'); return null; }
  const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = dataUrl; });
  if (!im) {toast('That picture could not be opened.');return null;}
  const ratio=im.naturalWidth/im.naturalHeight;
  if(im.naturalWidth*im.naturalHeight>24000000 || !Number.isFinite(ratio) || ratio<.05 || ratio>20){toast('Use artwork under 24 megapixels with an aspect ratio between 1:20 and 20:1.');return null;}
  let src = dataUrl;
  const max = 1600;
  if (im.naturalWidth > max || im.naturalHeight > max || dataUrl.length > 900000) {
    const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    src = c.toDataURL('image/png'); // Preserve transparency and line detail.
  }
  const k = uid(); images[k] = src; await loadImg(k);
  const p = place || nextSlot();
  if (isCodeName(name)) { let area = null; try { area = areaOfTattoo({ pos: p.pos }); } catch (e) { /* named plainly */ } name = plainName(name, area, state.tattoos.map((q) => q.name)); } // never a file's code as its name
  const t = { id: uid(), name: tattooName(name), img: k, imageTopDown:true, aspect: im.naturalWidth / im.naturalHeight, pos: p.pos, normal: p.normal, width: p.width || 0.11, rot: p.rot || 0, opacity: p.opacity ?? 0.92, flip: false, locked: false, hidden: false };
  for (const k of ['wrap', 'bend', 'taper']) if (p[k]) t[k] = p[k];
  if (p.warp) t.warp = structuredClone(p.warp);
  state.artworks ||= {}; t.artworkId = uid(); const sourceKey = src === dataUrl ? k : uid(); if (sourceKey !== k) images[sourceKey] = dataUrl; state.artworks[t.artworkId] = { source: sourceKey, output: k, name: t.name };
  state.tattoos.push(t); return t;
}
function viewCenterSpot() { const r = canvas.getBoundingClientRect(), f = freeArea(); const h = hitBody((f.left + f.right) / 2, r.top + r.height * 0.42) || hitBody(r.left + r.width / 2, r.top + r.height * 0.42); /* the middle of the part of the screen the body is framed in, beside Layers */ return h ? { pos: h.point.toArray(), normal: h.normal.clone().normalize().toArray() } : null; }

/* ---------- sample art (original, drawn in code → src/sample-art.js) ---------- */
async function seedSamples() {
  const a = surfaceAt(new V3(0.075, 1.34, 2), new V3(0, 0, -1));
  if (a) await addImage(sampleSun(), 'Sunburst (sample)', { ...a, width: 0.115 });
  const b = surfaceAt(new V3(2, 1.02, 0.01), new V3(-1, 0, 0)) || surfaceAt(new V3(0.11, 0.7, 2), new V3(0, 0, -1));
  if (b) await addImage(sampleSprig(), 'Sprig (sample)', { ...b, width: 0.05 });
}

/* ---------- gestures ---------- */
let liveGuidePlan=null,guideSnapApplied=false;
function clearLiveGuides(){liveGuidePlan=null;guideSnapApplied=false;$('#alignmentGuides').setAttribute('hidden','');$('#alignmentGuides').replaceChildren();}
function drawLiveGuides(){const svg=$('#alignmentGuides');if(!liveGuidePlan){svg.setAttribute('hidden','');return;}svg.removeAttribute('hidden');const box=svg.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${box.width||innerWidth} ${box.height||innerHeight}`);svg.replaceChildren();const ns='http://www.w3.org/2000/svg';
 for(const guide of liveGuidePlan.lines){const a=screenOf(new V3(...guide.from)),b=screenOf(new V3(...guide.to)),line=document.createElementNS(ns,'line');for(const [k,v]of Object.entries({x1:a.x-box.left,y1:a.y-box.top,x2:b.x-box.left,y2:b.y-box.top,stroke:guideSnapApplied?'#8ae2c0':'#f3c776','stroke-width':1.5,'stroke-dasharray':guideSnapApplied?'none':'5 4'}))line.setAttribute(k,String(v));svg.append(line);const label=document.createElementNS(ns,'text');label.setAttribute('x',String(Math.max(6,Math.min(box.width-100,b.x-box.left+6))));label.setAttribute('y',String(Math.max(18,Math.min(box.height-10,b.y-box.top-6))));label.setAttribute('fill',guideSnapApplied?'#8ae2c0':'#f3c776');label.setAttribute('font-size','12');label.setAttribute('paint-order','stroke');label.setAttribute('stroke','#20232c');label.setAttribute('stroke-width','3');label.textContent=`${guideSnapApplied?'Snap: ':''}${guide.kind}${liveGuidePlan.referenceName?' · '+liveGuidePlan.referenceName:''}`;svg.append(label);}
}
// the middle of the body: a guide down the centre line, snapped to when snapping is on
function centreGuide(t){const plan=findCentreLine(t);if(!plan)return;liveGuidePlan=plan;markTried('centre');if(!$('#snapGuides').checked)return;const n=new V3(...t.normal),hit=surfaceAt(new V3(...plan.candidate).addScaledVector(n,.03),n.clone().negate());if(hit&&Math.abs(hit.pos[0])<.001&&Math.hypot(...hit.pos.map((v,i)=>v-plan.candidate[i]))<.012&&new V3(...hit.normal).dot(n)>.85){t.pos=hit.pos;t.normal=hit.normal;guideSnapApplied=true;}}
function updateLiveGuides(t){clearLiveGuides();if(!$('#liveGuides').checked||poseView.active)return;const refs=state.tattoos.filter(r=>viewShows(r)),plan=findLiveAlignment(t,refs);if(!plan){centreGuide(t);return;}const ref=state.tattoos.find(r=>r.id===plan.referenceId);
 // A close normal match alone is not sufficient across adjacent body parts.
 const connected=projectGroupSurface(ref.pos,ref.normal,t);if(!connected||Math.hypot(...connected.pos.map((v,i)=>v-ref.pos[i]))>.012)return;
 liveGuidePlan=plan;if($('#snapGuides').checked){const hit=projectGroupSurface(plan.candidate,t.normal,t);if(hit&&Math.hypot(...hit.pos.map((v,i)=>v-plan.candidate[i]))<.012&&new V3(...hit.normal).dot(new V3(...t.normal))>.85){t.pos=hit.pos;t.normal=hit.normal;guideSnapApplied=true;}}
 drawLiveGuides();
}
const pts = new Map();
// While a finger is moving the body or a tattoo, the panels and buttons fade almost away so
// they never hide what you are looking at, and come back when the finger lifts.
let handsOnTimer = 0;
// a stroke on the skin (Liquify, a Select loop, drawing) holds the view where it is: any glide still
// under way stops at once, so the ink under the Pencil never slides away mid stroke
// A Liquify stroke or a Select loop on the skin never moves the view (QA batch on the pro tools): the
// camera is held exactly where it was from the touch until the user next touches, scrolls or types,
// so nothing that runs as the stroke is kept (the ink laid again, the save, the panels) can shift it.
// While a Liquify stroke or a Select loop is under way, and after it until the next touch, wheel or
// key, the view stays exactly where it was: nothing the stroke sets off (a rebuild, a save, the sheet
// changing) may slide the picture under the Pencil
let heldCam = null, heldSoft = false;
function holdView() { for (const k of ['phi', 'theta', 'r', 'tx', 'ty', 'tz']) goal[k] = cur[k]; goal.roll = cur.roll || 0; glide = false; heldCam = { ...cur, roll: cur.roll || 0 }; heldSoft = false; }
function letViewGo(now) { if (!heldCam) return; if (now) heldSoft = true; else heldCam = null; }
for (const ev of ['pointerdown', 'wheel', 'keydown']) addEventListener(ev, () => { if (heldCam && heldSoft) heldCam = null; }, { capture: true, passive: true });
// picking Liquify or Select finishes any glide at once, so the view is still before the first stroke
function settleView() { if (heldCam) return; Object.assign(cur, goal); glide = false; applyCam(); needsRender = true; }
function handsOn(on) { clearTimeout(handsOnTimer); if (on) document.body.classList.add('hands-on'); else handsOnTimer = setTimeout(() => { document.body.classList.remove("hands-on"); needsRender = true; }, 120); }
let gest = null; let lastTap = { t: 0, x: 0, y: 0, empty: false };
// Double-tap empty space for the full body (2026-11-25, Jake: "I want to be able to turn off the double tap to full screen
// feature... I just get pissed every time I accidentally use it"): off unless turned on in Plan > On this device, kept per
// device in localStorage ia-dbl-full, never in the project. Full body at the top always works.
let dblFull = (() => { try { return localStorage.getItem('ia-dbl-full') === 'on'; } catch { return false; } })();
function showDblFull() {
  const b = $('#dblFull'); if (b) { b.setAttribute('aria-checked', String(dblFull)); $('#dblFullWord').textContent = dblFull ? 'On. Double-tap empty space to see the whole body again.' : 'Off. A double tap on empty space leaves the view alone. Full body at the top still works.'; }
  const h = $('#hint'); if (h) h.textContent = dblFull ? 'Tap a tattoo to work on it. Double-tap empty space for the full body.' : 'Tap a tattoo to work on it.';
}
// joined a shared project with a comment-only invite (src/account.js): tattoos can be looked at,
// answered, commented on and given reference pictures, but not moved, resized, added or removed
let commentOnly = false, suggesting = null; // suggesting: { id, before, undoLen, redo } while someone who can only comment tries a new spot
const cannotMove = (t) => commentOnly && !(suggesting && t && suggesting.id === t.id);
function setCommentOnly(on) {
  if (!on && suggesting) suggestEnd(false);
  commentOnly = !!on; document.body.classList.toggle('comment-only', commentOnly);
  if (commentOnly) { cancelGesture(); tapPlaceId = null; if (room.on && room.fitId) roomDone(); }
  renderUI();
}
function screenOf(v) { const p = v.clone().project(camera); const r = canvas.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; }
// Only the decal on this side of the limb counts. Bend and warp also checks the pixel.
function onSelectedDecal(x, y, h, inkOnly = false) {
  const t = sel(), d = t && decals[t.id]; if (!d || !d.mesh.visible || !h) return false;
  ray.setFromCamera(ndc(x, y), camera);
  const hits = poseView.withPosed(() => ray.intersectObject(d.mesh, false), [d.mesh]);
  return hits.some((q) => Math.abs(q.distance - h.distance) < 0.012 && (!inkOnly || visibleAtHit(d.tex, q.uv)));
}
function onSelectedInk(x, y, slop = 0, inkOnly = false) {
  const t = sel(); if (cannotMove(t) || tapPlaceId || !t || t.locked || t.status === 'existing' || t.hidden) return false;
  const h = hitBody(x, y);
  // In the warp grid bare skin inside the picture must still turn the view.
  if (inkOnly) return onSelectedDecal(x, y, h, true);
  const wrap = isWrap(t);
  // a piece that goes round an arm or leg is grabbed anywhere on it, front, side or back; the flat
  // box round its middle would reach onto the body beside the limb, so it is only for other pieces
  if (!wrap && h && h.normal.dot(new V3(...t.normal)) > 0 && insideTattoo(h.point, t)) { if (warpOf(t)) markTried('grabBent'); return true; }
  if (onSelectedDecal(x, y, h)) return true;
  // a fingertip is wide: a near miss on a thin band still takes hold of it
  if (slop) for (const [dx, dy] of [[slop, 0], [-slop, 0], [0, slop], [0, -slop]]) if (onSelectedDecal(x + dx, y + dy, hitBody(x + dx, y + dy))) return true;
  return false;
}
// Start moving a wrap like a ring on a rod: from where the finger first touched its skin.
function limbGrab(t, x, y, slop = 0) {
  const w = isWrap(t) ? wrapInfo(t) : null; if (!w) return null;
  // a fingertip that took hold just past the band's edge (off the limb, on the background or the
  // other leg) still turns the band like a ring: it starts from the first skin of this limb the
  // finger reaches, so it neither jumps nor falls back to the flat drag that sticks
  const I = bodyGeo.index.array, onLimb = (h) => h && h.faceIndex != null && w.L.keep[I[h.faceIndex * 3]] > 0;
  let h = hitBody(x, y);
  if (!onLimb(h)) h = [[slop, 0], [-slop, 0], [0, slop], [0, -slop]].map(([dx, dy]) => slop && hitBody(x + dx, y + dy)).find(onLimb) || null;
  const drag = new LimbDrag(w.ax, w.at, h ? limbPlace(w.ax, h.point.toArray()) : w.at, frameOf(t).up.toArray());
  if (!h) drag.lost = true;
  return { drag, keep: w.L.keep };
}
function limbMove(G, x, y) {
  const h = hitBody(x, y), I = bodyGeo.index.array;
  // off the limb (the background, the other leg, the body) the band holds still, and goes on from
  // wherever the finger comes back onto the limb, with no jump
  const on = h && h.faceIndex != null && G.keep[I[h.faceIndex * 3]] > 0;
  const sp = G.drag.step(on ? limbPlace(G.drag.ax, h.point.toArray()) : null); if (!sp) return null;
  const hit = limbSurface(G.keep, sp.point, sp.out); if (!hit) return null;
  const f = frameOf({ normal: hit.normal, rot: 0 });
  return { pos: hit.pos, normal: hit.normal, rot: rotFor(f.right.toArray(), f.up.toArray(), sp.up) };
}
// A tattoo's middle moved by a step over the skin, kept on the skin (rest positions, like everything
// placed), or null where there is no skin there.
function followSkin(t, delta) {
  const p = new V3(...t.pos).add(delta), h = skinHit(p.toArray(), t.normal, 0.1, 0.04);
  return h ? { pos: h.point.toArray(), normal: h.normal.clone().normalize().toArray() } : null;
}
function two() { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, ang: Math.atan2(b.y - a.y, b.x - a.x), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; }
function startPointer(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const shaping = warpPanel?.isOpen();
  if (shaping && e.pointerType === 'touch') {
    if (gest?.type === 'pen' || warpPanel.dotType() === 'pen') return;
    // A pinch can start on a dot. Transfer that finger to the canvas too.
    const dot = warpPanel.takeFinger();
    if (dot) {
      try { canvas.setPointerCapture(dot.id); } catch { /* already lifted */ }
      pts.set(dot.id, { x: dot.x, y: dot.y });
      gest = { mode: 'cam', type: 'touch', moved: true, t0: performance.now() };
      fingerTaps.down({ pointerId: dot.id, pointerType: 'touch', clientX: dot.x, clientY: dot.y });
      if (dot.moved) fingerTaps.spoil();
    }
  }
  try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  clearLiveGuides(); if (!$('#lookMenu').hidden) showLook(false);
  if (followId) stopFollow();
  if (gest && (gest.mode === 'draw' || gest.mode === 'liq' || gest.mode === 'pick') && gest.type === 'pen' && e.pointerType === 'touch') return; // a palm on the glass while the Pencil draws
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 1) {
    if (selfV.mode === 'eyes' || selfV.mode === 'mirror') { gest = { mode: 'self', sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, t0: performance.now(), moved: false, snap: false, type: e.pointerType }; return; }
    const t = sel();
    const onInk = onSelectedInk(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 10, shaping);
    const sc = t ? screenOf(new V3(...viewSpot(t).pos)) : { x: 0, y: 0 };
    if (onInk && poseView.motion.playing) poseView.pause(); // hold the pose still while the ink moves
    // Bend and warp > Select: the Pencil or a finger on the body draws a loop round a part to lift
    if (warpPanel && warpPanel.pickOn() && hitBody(e.clientX, e.clientY) && pickDown(e)) { if (poseView.motion.playing) poseView.pause(); holdView(); gest = { mode: 'pick', sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, t0: performance.now(), moved: true, snap: false, type: e.pointerType }; return; }
    // Bend and warp > Liquify: the Pencil or a finger on the tattoo pushes its lines about
    if (warpPanel && warpPanel.liqOn() && onSelectedInk(e.clientX, e.clientY, Math.min(60, warpPanel.liqReach())) && warpPanel.liqDown(e)) { if (poseView.motion.playing) poseView.pause(); holdView(); gest = { mode: 'liq', sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, t0: performance.now(), moved: true, snap: false, type: e.pointerType }; return; }
    if (skinDraw && drawDown(e)) { gest = { mode: 'draw', sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, t0: performance.now(), moved: true, snap: false, type: e.pointerType }; return; }
    if (paint && hitBody(e.clientX, e.clientY)) { gest = { mode: 'paint', sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, t0: performance.now(), moved: true, snap: false, type: e.pointerType, dab: new Set(), take: paintTake }; paintAt(e.clientX, e.clientY, gest.dab); return; }
    gest = { mode: onInk ? 'ink' : 'cam', sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, t0: performance.now(), moved: false, snap: false, ox: e.clientX - sc.x, oy: e.clientY - sc.y, type: e.pointerType };
    if (onInk) gest.limb = limbGrab(t, e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 10);
    // a big piece seen close up can have its middle off the screen, off the body's outline or behind
    // the camera: then it follows the skin under the finger instead of its middle following the finger
    if (onInk && !gest.limb) { const r = canvas.getBoundingClientRect(); gest.free = !inFront(new V3(...viewSpot(t).pos)) || sc.x < r.left || sc.x > r.right || sc.y < r.top || sc.y > r.bottom || !hitBody(sc.x, sc.y); }
  } else if (pts.size === 2 && gest) {
    const s = two();
    // two fingers that land together are a pan or zoom, not paint: take back the first finger's dab
    if (gest.mode === 'liq') { warpPanel.liqEnd(true, performance.now() - gest.t0 < 450); gest.mode = 'cam'; letViewGo(); } // two fingers: the view, and a liquify stroke just begun is taken back
    if (gest.mode === 'pick') { pickEnd(false); gest.mode = 'cam'; letViewGo(); } // two fingers: the view, and the loop is let go
    if (gest.mode === 'draw') { drawUp(performance.now() - gest.t0 < 450); gest.mode = 'cam'; } // two fingers: the view, and a stroke just begun is taken back
    if (gest.mode === 'paint') { if (paint && gest.dab && !gest.stroked && performance.now() - gest.t0 < 400) { for (const t of gest.dab) { if (gest.take) paint.tris.add(t); else paint.tris.delete(t); } showPaint(); } gest.mode = 'cam'; }
    // Fingers that land together arrive in no fixed order, so "two fingers starting on it"
    // must not depend on which one the browser reports first: if the first finger has not
    // moved yet and the second one lands on the selected tattoo, it is a resize/turn of it.
    if (shaping && gest.mode === 'ink') gest.mode = 'cam';
    if (!shaping && gest.mode === 'cam' && !gest.moved && performance.now() - gest.t0 < 350 && onSelectedInk(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 10)) gest.mode = 'ink';
    gest.moved = true; gest.hadTwo = true; handsOn(true); gest.intent = null; gest.pd = s.d; gest.pa = s.ang; gest.pcx = s.cx; gest.pcy = s.cy;
    // the undo step waits for the fingers to move, so a two-finger tap (undo) leaves nothing behind
    const t = sel(); if (gest.mode === 'ink' && t) { gest.w0 = t.width; gest.r0 = t.rot; gest.d0 = s.d; gest.a0 = s.ang; }
  }
}
canvas.addEventListener('pointerdown', startPointer);
canvas.addEventListener('pointermove', (e) => {
  const p = pts.get(e.pointerId); if (!p || !gest) return;
  p.x = e.clientX; p.y = e.clientY;
  if (pts.size === 1) {
    const dx = e.clientX - gest.px, dy = e.clientY - gest.py; gest.px = e.clientX; gest.py = e.clientY;
    if (gest.hadTwo) return; // the finger left behind after a pinch or pan must not jerk the view or the ink
    if (gest.mode === 'draw') { drawMove(e); return; }
    if (gest.mode === 'liq') { warpPanel.liqMove(e); return; }
    if (gest.mode === 'pick') { pickMove(e); return; }
    if (gest.mode === 'paint') { gest.stroked = gest.stroked || Math.hypot(e.clientX - gest.sx, e.clientY - gest.sy) > 12; paintAt(e.clientX, e.clientY, gest.stroked ? null : gest.dab); return; }
    if (!gest.moved && Math.hypot(e.clientX - gest.sx, e.clientY - gest.sy) < (gest.type === 'mouse' ? 4 : 9)) return;
    if (!gest.moved && !(viewLocked && gest.mode === 'cam')) handsOn(true);
    if (!gest.moved && gest.mode === 'cam' && warpPanel?.isOpen() && !viewLocked) markTried('warpTouch');
    gest.moved = true;
    if (gest.mode === 'self') { selfDrag(dx, dy); return; }
    if (gest.mode === 'cam' && viewLocked) lockNote();
    else if (gest.mode === 'cam') {
      glide = false; goal.theta -= dx * 0.0085; goal.phi = THREE.MathUtils.clamp(goal.phi - dy * 0.0065, 0.2, Math.PI - 0.35); needsRender = true;
    } else {
      const t = sel(); if (!t) return;
      if (gest.limb) { const to = limbMove(gest.limb, e.clientX, e.clientY); if (to) { if (!gest.snap) { snapshot(); gest.snap = true; } Object.assign(t, to); inkDirty = true; markTried('wrapGrab'); } return; }
      let h = gest.free ? null : hitBody(e.clientX - gest.ox, e.clientY - gest.oy);
      if (!h && !gest.free) gest.free = true; // its middle went off the body: from here it follows the skin under the finger
      if (gest.free) { const a = hitBody(e.clientX - dx, e.clientY - dy), b = hitBody(e.clientX, e.clientY), to = a && b && followSkin(t, b.point.clone().sub(a.point)); if (to) h = { point: new V3(...to.pos), normal: new V3(...to.normal) }; }
      if (h) { if (!gest.snap) { snapshot(); gest.snap = true; } t.pos = h.point.toArray(); t.normal = h.normal.clone().normalize().toArray(); updateLiveGuides(t); inkDirty = true; if (decalWasSleeve.has(t.id)) markTried('forearmSmooth'); }
    }
  } else if (pts.size === 2) {
    clearLiveGuides();
    const s = two();
    const raw=twoPointerDelta({distance:gest.pd,angle:gest.pa,cx:gest.pcx,cy:gest.pcy},{distance:s.d,angle:s.ang,cx:s.cx,cy:s.cy});
    const delta=(gest.intent||=twoFingerIntent()).step(raw);
    if (gest.mode === 'self') selfPinch(delta.zoomRatio);
    else if (gest.mode === 'ink' && sel()) {
      const t = sel(); if (!gest.snap) { if (Math.abs(s.d - gest.d0) < 4 && Math.abs(s.ang - gest.a0) < 0.03) { gest.pd = s.d; gest.pa = s.ang; gest.pcx = s.cx; gest.pcy = s.cy; return; } snapshot(); gest.snap = true; fingerTaps.spoil(); }
      t.width = THREE.MathUtils.clamp(gest.w0 * (s.d / gest.d0), 0.012, 0.9);
      let da = s.ang - gest.a0; da = Math.atan2(Math.sin(da), Math.cos(da)); t.rot = gest.r0 - da; inkDirty = true;
    } else if (viewLocked) lockNote();
    else {
      glide = false; if (!tried.has('pan')) markTried('pan'); goal.r = THREE.MathUtils.clamp(goal.r * delta.zoomRatio, 0.22, 7);
      goal.roll=wrapAngle((goal.roll||0)+delta.rollDelta);
      const k = (2 * cur.r * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / canvas.getBoundingClientRect().height;
      const right = new V3().setFromMatrixColumn(camera.matrixWorld, 0), up = new V3().setFromMatrixColumn(camera.matrixWorld, 1);
      const mx = -(s.cx - gest.pcx) * k, my = (s.cy - gest.pcy) * k;
      goal.tx = THREE.MathUtils.clamp(goal.tx + right.x * mx + up.x * my, -0.7, 0.7);
      goal.ty = THREE.MathUtils.clamp(goal.ty + right.y * mx + up.y * my, -0.1, 1.9);
      goal.tz = THREE.MathUtils.clamp(goal.tz + right.z * mx + up.z * my, -0.5, 0.5);
      needsRender = true;
    }
    gest.pd = s.d; gest.pa = s.ang; gest.pcx = s.cx; gest.pcy = s.cy;
  }
});
function cancelGesture() {
  clearLiveGuides();
  const g = gest; gest = null; handsOn(false);
  if (g && g.mode === 'draw') drawUp(false);
  if (g && g.mode === 'liq') { warpPanel.liqEnd(); letViewGo(true); }
  if (g && g.mode === 'pick') { pickEnd(false); letViewGo(true); }
  const ids = [...pts.keys()]; pts.clear();
  for (const id of ids) { try { canvas.releasePointerCapture(id); } catch (_) { /* already released */ } }
  if (g?.snap) commit();
  if(tapPlaceId){tapPlaceId=null;renderSheet();}
}
function endPointer(e) {
  clearLiveGuides();
  if (e.type === 'pointercancel') { cancelGesture(); return; }
  if (!pts.has(e.pointerId)) return;
  pts.delete(e.pointerId);
  if (pts.size === 1 && gest) { const p = [...pts.values()][0]; gest.px = p.x; gest.py = p.y; const t = sel(); if (t) { const sc = screenOf(new V3(...viewSpot(t).pos)); gest.ox = p.x - sc.x; gest.oy = p.y - sc.y; if (gest.limb) gest.limb = limbGrab(t, p.x, p.y, 10); } return; }
  if (pts.size > 0 || !gest) return;
  const g = gest; gest = null; handsOn(false);
  if (g.mode === 'draw') { drawUp(false); return; }
  if (g.mode === 'liq') { warpPanel.liqEnd(); letViewGo(true); return; }
  if (g.mode === 'pick') { pickEnd(true); letViewGo(true); return; }
  if (g.mode === 'ink' && g.moved && !taught.has('move')) { learnt('move'); renderSheet(); }
  if (g.limb && g.moved && !taught.has('wrapMove')) { learnt('wrapMove'); renderSheet(); }
  if (g.snap) { commit(); }
  if (!g.moved && performance.now() - g.t0 < 450 && e.type === 'pointerup' && !fingerTaps.many()) tap(e.clientX, e.clientY);
}
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);
// Procreate's quick undo: two fingers tapped together undo, three redo, two held still keep undoing.
// It reads the same touches as the gestures above without changing them; a pinch or pan never counts.
const fingerTaps = createMultiTap({
  onUndo: (held) => { if (skinDraw) { undo(); markTried('tapUndo'); return; } if (held) cancelGesture(); if (!undoStack.length) { if (!held) toast('Nothing to undo.'); return; } if (handleDrag) markTried('tapOnHandle'); undo(); markTried('tapUndo'); },
  onRedo: () => { if (skinDraw) { redo(); markTried('tapUndo'); return; } if (!redoStack.length) { toast('Nothing to redo.'); return; } redo(); markTried('tapUndo'); },
});
canvas.addEventListener('pointerdown', (e) => fingerTaps.down(e));
canvas.addEventListener('pointermove', (e) => fingerTaps.move(e));
canvas.addEventListener('pointerup', (e) => fingerTaps.up(e));
canvas.addEventListener('pointercancel', (e) => fingerTaps.up(e, true));
// a finger that lands on a size or turn handle is one of the fingers of the tap too
for (const b of [$('#hSize'), $('#hTurn')]) { b.addEventListener('pointerdown', (e) => fingerTaps.down(e)); b.addEventListener('pointermove', (e) => fingerTaps.move(e)); b.addEventListener('pointerup', (e) => fingerTaps.up(e)); b.addEventListener('pointercancel', (e) => fingerTaps.up(e, true)); }
canvas.addEventListener('lostpointercapture', (e) => { if (pts.has(e.pointerId)) cancelGesture(); });
window.addEventListener('blur', cancelGesture);
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelGesture(); });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (selfV.mode === 'eyes' || selfV.mode === 'mirror') { selfPinch(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))); return; } if (viewLocked) { lockNote(); return; } glide = false; goal.r = THREE.MathUtils.clamp(goal.r * Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), 0.22, 7); needsRender = true; }, { passive: false });
function tap(x, y) {
  if (skinDraw) return; // while drawing, a tap neither picks a tattoo nor leaves the drawing
  if (warpPanel?.isOpen()) return; // a stray tap must not swap or drop the piece being shaped
  if (selfV.mode) { selfTap(x, y); return; }
  if (wrapStudio && wrapStudio.isOpen() && wrapStudio.tapBody(hitBody(x, y))) return;
  if (pointing.on) { pointTap(x, y); return; }
  if (tape.on) { tapeTap(x, y); return; }
  if (pain.on) { painTap(x, y); return; }
  if (room.on) { roomTap(x, y); return; }
  if (pins.on) { pinTap(x, y); return; }
  if(tapPlaceId){const t=sel(),h=hitBody(x,y);if(!t||t.id!==tapPlaceId||t.locked||t.hidden||t.status==='existing'){tapPlaceId=null;renderSheet();return;}if(!h){toast('Tap directly on the body, or cancel tap-to-place.');return;}try{const placed=planTapPlacement(t,{pos:h.point.toArray(),normal:h.normal.toArray()});snapshot();Object.assign(t,placed);tapPlaceId=null;commit();toast('Tattoo placed.', 'Undo', undo);}catch(e){toast(plainWhy(e,'That spot could not take it. Try another spot.'));}return;}
  const h = hitBody(x, y),ids=inkIdsAt(x,y,h),now=performance.now();const id=cycleInkHit(ids,lastInkTap,{x,y,time:now});
  if(id){lastInkTap={ids,id,x,y,time:now};select(id,false);lastInkTap.time=performance.now(); // a repeat tap counts from when the selection has shown, so a slow panel never eats it
    const tapNow=lastInkTap,fresh=()=>{if(lastInkTap===tapNow)tapNow.time=Math.max(tapNow.time,performance.now());};requestAnimationFrame(()=>{fresh();const t=sel();if(t&&t.id===id&&!gest&&!viewLocked)keepClearOfPanels(t);requestAnimationFrame(fresh);});setTimeout(fresh,0);lastTap={t:0,x,y,empty:false};return;}
  lastInkTap=null;
  // a fingertip just off the selected tattoo, where a drag would take hold of it, keeps it selected
  if (selectedId && onSelectedInk(x, y, 10)) { lastTap = { t: 0, x, y, empty: false }; return; }
  const dbl = lastTap.empty && now - lastTap.t < 380 && Math.hypot(x - lastTap.x, y - lastTap.y) < 40;
  lastTap = { t: now, x, y, empty: true };
  if (dbl && dblFull) { if (viewLocked) lockNote(); else fullBody(); lastTap.t = 0; }
  if (selectedId) select(null);
}
let inkDirty = false;
/* ---------- on-canvas handles ---------- */
// Two small handles on the selected tattoo, for one finger or the Apple Pencil: the corner
// one resizes, the round one above turns it. They sit on the tattoo's own corners, so they
// turn with it. Everything else keeps the usual gestures; the handles are just one more way.
const handleBox = $('#handles'), hSize = $('#hSize'), hTurn = $('#hTurn');
let handleDrag = null;
// A band round an arm or leg: its middle is often round the back, so the handles go on the part
// facing you, on its bottom and top edges (cached until the view or the band moves).
let wrapHandleCache = null;
function wrapFront(t) {
  const w = wrapInfo(t); if (!w || w.share < 0.35 || poseView.active) return null;
  const k = [t.id, t.pos, t.normal, t.width, t.rot || 0, shapeKey, camera.position.toArray().map((v) => v.toFixed(3))].join('|');
  if (wrapHandleCache && wrapHandleCache.k === k) return wrapHandleCache.v;
  const cam = limbPlace(w.ax, camera.position.toArray());
  let dA = wrapA(cam.angle - w.at.angle);
  // a piece part way round: the nearest of its own skin to you
  if (w.share < 0.95) { const half = Math.max(0, Math.PI * w.share - 0.4); dA = Math.max(-half, Math.min(half, dA)); }
  const p = limbPoint(w.ax, w.at.s, w.at.angle + dA, w.at.r), hit = limbSurface(w.L.keep, p.point, p.out);
  let v = null;
  if (hit) {
    const up0 = frameOf(t).up.toArray(), n = new V3(...hit.normal), c0 = Math.cos(dA), s0 = Math.sin(dA), k3 = new V3(...w.at.dir), u = new V3(...up0);
    const up = u.clone().multiplyScalar(c0).add(new V3().crossVectors(k3, u).multiplyScalar(s0)).add(k3.clone().multiplyScalar(k3.dot(u) * (1 - c0)));
    up.addScaledVector(n, -up.dot(n)).normalize();
    v = { pos: hit.pos, normal: hit.normal, up: up.toArray() };
  }
  wrapHandleCache = { k, v }; return v;
}
// A spot of a tattoo's own stencil, by where it is in the artwork (rx 0..1 from the left, ry 0..1
// from the top), on the skin it really lies on: the true corner of a big piece that curves round
// the chest or an arm, not the corner of a flat square at its middle, which sits in the air or even
// behind the camera when you are close (2026-11-19, Jake: "I try to extend it and it makes it
// smaller"). Where the stencil stops short of that spot, the nearest bit of it. The candidates are
// worked out once per stencil; which one faces you is picked each time.
const stencilSpotCache = new WeakMap();
function stencilSpot(t, rx, ry) {
  const d = decals[t.id], geo = d && d.mesh.geometry, U = geo && geo.attributes.uv && geo.attributes.uv.array, F = geo && geo.userData.tris;
  if (!U || !F || !F.length) return null;
  let per = stencilSpotCache.get(geo); if (!per) stencilSpotCache.set(geo, per = new Map());
  const key = rx + ',' + ry; let cands = per.get(key);
  if (!cands) {
    const m = UV_MARGIN, span = 1 - 2 * m, u = m + rx * span, v = m + ry * span;
    cands = [];
    for (let k = 0; k < F.length; k++) {
      const o = k * 6, x0 = U[o], y0 = U[o + 1], x1 = U[o + 2], y1 = U[o + 3], x2 = U[o + 4], y2 = U[o + 5];
      const den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (Math.abs(den) < 1e-12) continue;
      const a = ((y1 - y2) * (u - x2) + (x2 - x1) * (v - y2)) / den, b = ((y2 - y0) * (u - x2) + (x0 - x2) * (v - y2)) / den, c = 1 - a - b;
      if (a >= -1e-6 && b >= -1e-6 && c >= -1e-6) cands.push({ k, w: [a, b, c], gap: 0 });
    }
    if (!cands.length) { // the stencil stops short: its nearest corners
      const near = [];
      for (let i = 0; i < U.length / 2; i++) near.push([Math.hypot(U[i * 2] - u, U[i * 2 + 1] - v), i]);
      near.sort((p, q) => p[0] - q[0]);
      for (const [gap, i] of near.slice(0, 12)) { if (gap > 0.35) break; const w = [0, 0, 0]; w[i % 3] = 1; cands.push({ k: (i / 3) | 0, w, gap }); }
    }
    per.set(key, cands);
  }
  let best = null;
  for (const c of cands) {
    const p = poseView.pointOn(F[c.k], c.w), pos = new V3(...p.pos), face = new V3(...p.normal).dot(camera.position.clone().sub(pos).normalize());
    const score = face - c.gap * 4;
    if (!best || score > best.score) best = { pos, normal: p.normal, face, gap: c.gap, score };
  }
  return best;
}
// A point of the tattoo's warp frame (x 0..1 from the left of the artwork, y 0..1 from the top, as
// drawn, before any mirror) on screen, on the skin it lies on: ok when that skin faces you and the
// stencil really reaches there. The decal's picture covers the warp's box (warpBoxOf), so the frame
// point is first put in that box.
function warpSpot(t, px, py) {
  const geo = decals[t.id] && decals[t.id].mesh.geometry, box = (geo && geo.userData.box) || warpBoxOf(t) || [0, 0, 1, 1];
  const X = t.flip ? 1 - px : px, q = stencilSpot(t, (X - box[0]) / (box[2] - box[0]), (py - box[1]) / (box[3] - box[1]));
  if (!q) return null;
  const s = screenOf(q.pos); return { x: s.x, y: s.y, ok: q.face > 0.1 && q.gap < 0.02 && inFront(q.pos) };
}
// How the screen point moves as the frame point does there: measured on the stencil itself, a little
// inside its edge when the point is past it; flat from the tattoo's frame when nothing is on screen.
function warpJac(t, px, py) {
  const geo = decals[t.id] && decals[t.id].mesh.geometry, b0 = (geo && geo.userData.box) || warpBoxOf(t) || [0, 0, 1, 1];
  const fb = t.flip ? [1 - b0[2], b0[1], 1 - b0[0], b0[3]] : b0, bw = fb[2] - fb[0], bh = fb[3] - fb[1];
  const cx = THREE.MathUtils.clamp(px, fb[0] + bw * 0.04, fb[2] - bw * 0.04), cy = THREE.MathUtils.clamp(py, fb[1] + bh * 0.04, fb[3] - bh * 0.04);
  const dx = (cx + bw * 0.03 <= fb[2] ? 1 : -1) * bw * 0.03, dy = (cy + bh * 0.03 <= fb[3] ? 1 : -1) * bh * 0.03;
  const a = warpSpot(t, cx, cy), b = warpSpot(t, cx + dx, cy), c = warpSpot(t, cx, cy + dy);
  if (a && b && c && a.ok) {
    const J = [[(b.x - a.x) / dx, (c.x - a.x) / dy], [(b.y - a.y) / dx, (c.y - a.y) / dy]];
    if (Math.abs(J[0][0] * J[1][1] - J[0][1] * J[1][0]) > 1e-3) return J;
  }
  const spot = viewSpot(t), f = frameOf({ ...t, normal: spot.normal }), o = new V3(...spot.pos), h = t.width / t.aspect;
  const s0 = screenOf(o), sx = screenOf(o.clone().addScaledVector(f.right, (t.flip ? -1 : 1) * t.width * 0.05)), sy = screenOf(o.clone().addScaledVector(f.up, -h * 0.05));
  return [[(sx.x - s0.x) / 0.05, (sy.x - s0.x) / 0.05], [(sx.y - s0.y) / 0.05, (sy.y - s0.y) / 0.05]];
}
// Whether a point is in front of the camera (one behind it projects back to front on the screen).
const inFront = (v) => v.clone().applyMatrix4(camera.matrixWorldInverse).z < -camera.near;
function handleSpots(t) {
  const wf = wrapFront(t);
  if (wf) {
    const c = new V3(...wf.pos), up = new V3(...wf.up), hh = t.width / t.aspect / 2;
    if (new V3(...wf.normal).dot(camera.position.clone().sub(c).normalize()) < 0.15) return null;
    const cs = screenOf(c), bot = screenOf(c.clone().addScaledVector(up, -hh)), top = screenOf(c.clone().addScaledVector(up, hh));
    const bx = bot.x - cs.x, by = bot.y - cs.y, bl = Math.hypot(bx, by) || 1, ux = top.x - cs.x, uy = top.y - cs.y, ul = Math.hypot(ux, uy) || 1;
    return { c: cs, size: { x: bot.x + bx / bl * 30, y: bot.y + by / bl * 30 }, turn: { x: top.x + ux / ul * 34, y: top.y + uy / ul * 34 } };
  }
  const spot = viewSpot(t), f = frameOf({ ...t, normal: spot.normal }), c = new V3(...spot.pos);
  const toCam = camera.position.clone().sub(c).normalize();
  if (f.n.dot(toCam) < 0.15 || !inFront(c)) return null; // facing away: nothing sensible to grab
  const cs = screenOf(c), r = canvas.getBoundingClientRect();
  const shown = (q) => q && q.face > 0.15 && inFront(q.pos);
  const onScreen = (p) => p.x > r.left + 8 && p.x < r.right - 8 && p.y > r.top + 8 && p.y < r.bottom - 8;
  // the size handle on a real corner of the stencil that faces you, the lowest at the right first
  let size = null, turnAt = null;
  if (decals[t.id] && decals[t.id].mesh.geometry.userData.tris) {
    for (const [rx, ry] of [[1, 1], [0, 1], [1, 0], [0, 0]]) {
      const q = stencilSpot(t, rx, ry); if (!shown(q)) continue;
      const p = screenOf(q.pos), sc = (onScreen(p) ? 1e4 : 0) + p.x + p.y;
      if (!size || sc > size.sc) size = { x: p.x, y: p.y, sc };
    }
    // the turn handle beyond the middle of an edge that faces you, the top first
    for (const [rx, ry] of [[0.5, 0], [1, 0.5], [0, 0.5], [0.5, 1]]) {
      const q = stencilSpot(t, rx, ry); if (!shown(q)) continue;
      const p = screenOf(q.pos); if (!onScreen(p) && turnAt) continue;
      turnAt = p; if (onScreen(p)) break;
    }
    // a big piece seen up close: no corner or edge on screen, so the handle sits on the ink part
    // way out along the same line (the drag works from the middle, so it sizes the same)
    for (let k = 0.9; (!size || !onScreen(size)) && k > 0.15; k -= 0.1) {
      const q = stencilSpot(t, 0.5 + 0.5 * k, 0.5 + 0.5 * k); if (!shown(q)) continue;
      const p = screenOf(q.pos); if (onScreen(p)) size = { x: p.x, y: p.y };
    }
    for (let k = 0.9; (!turnAt || !onScreen(turnAt)) && k > 0.15; k -= 0.1) {
      const q = stencilSpot(t, 0.5, 0.5 - 0.5 * k); if (!shown(q)) continue;
      const p = screenOf(q.pos); if (onScreen(p)) turnAt = p;
    }
  } else {
    const hw = t.width / 2, hh = t.width / t.aspect / 2, corner = c.clone().addScaledVector(f.right, hw).addScaledVector(f.up, -hh), top = c.clone().addScaledVector(f.up, hh);
    if (inFront(corner)) size = screenOf(corner);
    if (inFront(top)) turnAt = screenOf(top);
  }
  if (!size) return null;
  // keep the corner handle clear of the middle on tiny tattoos, so a drag on the ink still moves it
  const cx = size.x - cs.x, cy = size.y - cs.y, cl = Math.hypot(cx, cy) || 1, cmin = 34;
  const sizeP = cl < cmin ? { x: cs.x + cx / cl * cmin, y: cs.y + cy / cl * cmin } : { x: size.x, y: size.y };
  let turn = null;
  if (turnAt) { const ux = turnAt.x - cs.x, uy = turnAt.y - cs.y, ul = Math.hypot(ux, uy) || 1; turn = { x: turnAt.x + ux / ul * 34, y: turnAt.y + uy / ul * 34 }; }
  return { c: cs, size: sizeP, turn };
}
function placeHandles() {
  const t = sel();
  const show = !!t && !cannotMove(t) && !t.locked && !t.hidden && t.status !== 'existing' && !tapPlaceId && !beforeAfter.on && !(gest && gest.mode === 'cam' && gest.moved);
  const s = show ? handleSpots(t) : null;
  if (!s) { if (!handleDrag) handleBox.hidden = true; return; }
  const r = canvas.getBoundingClientRect(), inView = (p) => p.x > r.left + 8 && p.x < r.right - 8 && p.y > r.top + 8 && p.y < r.bottom - 8;
  handleBox.hidden = false;
  // the handle being dragged stays under the finger: a piece that starts to wrap moves its handles to
  // the part facing you, and the one in hand jumping away from the finger reads as lost
  const g = handleDrag, vp = viewportBox();
  for (const [b, p] of [[hSize, s.size], [hTurn, s.turn]]) {
    const q = g && b === (g.kind === 'size' ? hSize : hTurn) ? { x: g.x, y: g.y } : p;
    if (!q) { b.hidden = true; continue; }
    b.style.left = (q.x - vp.left) / vp.k + 'px'; b.style.top = (q.y - vp.top) / vp.k + 'px'; b.hidden = !inView(q);
  }
}
for (const [b, kind] of [[hSize, 'size'], [hTurn, 'turn']]) {
  b.addEventListener('pointerdown', (e) => {
    const t = sel(); if (!t || t.locked || cannotMove(t) || handleDrag) return;
    e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    const s = handleSpots(t); if (!s) return; markTried('handles'); markTried('handlesTrue');
    if (poseView.motion.playing) poseView.pause();
    handleDrag = { id: e.pointerId, kind, c: s.c, d0: Math.hypot(e.clientX - s.c.x, e.clientY - s.c.y) || 1, a0: Math.atan2(e.clientY - s.c.y, e.clientX - s.c.x), w0: t.width, r0: t.rot || 0, snap: false, x: e.clientX, y: e.clientY };
    b.classList.add('on');
  });
  b.addEventListener('pointermove', (e) => {
    const g = handleDrag, t = sel(); if (!g || g.id !== e.pointerId || !t) return;
    if (!g.snap) { snapshot(); g.snap = true; }
    g.x = e.clientX; g.y = e.clientY;
    if (g.kind === 'size') t.width = THREE.MathUtils.clamp(g.w0 * Math.hypot(e.clientX - g.c.x, e.clientY - g.c.y) / g.d0, 0.012, 0.9);
    else {
      let da = Math.atan2(e.clientY - g.c.y, e.clientX - g.c.x) - g.a0; da = Math.atan2(Math.sin(da), Math.cos(da));
      let r = wrapAngle(g.r0 - da); const q = Math.round(r / (Math.PI / 2)) * (Math.PI / 2); if (Math.abs(r - q) < 0.05) r = wrapAngle(q); // settle on straight
      t.rot = r; $('#rTurn').value = Math.round(r * 180 / Math.PI);
    }
    inkDirty = true; needsRender = true;
  });
  const end = (e) => { const g = handleDrag; if (!g || g.id !== e.pointerId) return; handleDrag = null; b.classList.remove('on'); if (g.snap) commit(); needsRender = true; };
  b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', end);
}

/* ---------- UI ---------- */
function el(tag, props = {}, ...kids) { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v); } for (const c of kids) if (c) n.append(c); return n; }
// The marks a tattoo's line in Layers carries: a review answer, who else is looking at it, and
// its open comments (with a dot when one has something new from someone else).
function tatBadges(t) {
  const out = {};
  if (t.status !== 'existing' && !t.locked && t.review) out.tag = t.review.verdict === 'approved' ? { text: 'Approved', cls: 'rv-ok' } : { text: 'Change asked', cls: 'rv-chg' };
  const watching = peersHere.filter((o) => o.look === t.id);
  if (watching.length) out.peer = { letter: firstLetter(watching[0].name) + (watching.length > 1 ? '+' : ''), names: watching.map((o) => o.name || 'Someone').join(' and ') };
  const cs = pinNotes().filter((x) => x.tattooId === t.id && !x.done);
  if (cs.length) { let fresh = false; try { fresh = cs.some(pinUnread); } catch { /* before comments are set up */ } out.cmts = { n: cs.length, fresh }; }
  return out.tag || out.peer || out.cmts ? out : null;
}
// Tattoos are listed in the Layers panel only (2026-11-19, Jake: "there's two places now to access
// the existing tattoos, and it just needs to be in the layer panel"). The name is kept for its callers.
function renderTray() {
  if (layersDock) layersDock.render();
}
function renderSheet() {
  const t = sel(); const sh = $('#sheet'); const wasHidden = sh.hidden; sh.hidden = !t; if (wasHidden !== sh.hidden) { document.documentElement.style.setProperty('--sheet-h', (sh.hidden ? 0 : Math.round(sh.getBoundingClientRect().height)) + 'px'); if (layersDock) layersDock.layout(); } renderReview(t); if (t && !taught.has('select')) learnt('select'); $('#hint').hidden = !!t || state.tattoos.length === 0 || taught.has('select');
  $('#empty').hidden = state.tattoos.length > 0;
  if(tapPlaceId&&(!t||t.id!==tapPlaceId||t.locked||t.hidden||t.status==='existing'))tapPlaceId=null;
  $('#tapPlaceBar').hidden=!tapPlaceId;$('#bTapPlace').setAttribute('aria-pressed',String(!!tapPlaceId));$('#bTapPlace').textContent=tapPlaceId?'Cancel tap to place':'Tap to place';$('#bTapPlace').disabled=!t||t.locked||t.hidden||t.status==='existing';canvas.style.cursor=tapPlaceId?'crosshair':'';
  if (!t) { if (peek) { peek = null; syncDecals(); } return; }
  if (document.activeElement !== $('#name')) $('#name').value = t.name;
  $('#name').readOnly = commentOnly; renderRefCount(t); renderSheetLook();
  for (const id of ['#tNote', '#madeArtist', '#madeStudio', '#madeWhen']) $(id).readOnly = commentOnly;
  if (document.activeElement !== $('#tNote')) $('#tNote').value = t.note || '';
  $('#madeBox').hidden = t.status !== 'existing';
  renderVersions(t);
  for (const [id, k] of [['#madeArtist', 'artist'], ['#madeStudio', 'studio'], ['#madeWhen', 'when']]) if (document.activeElement !== $(id)) $(id).value = (t.made && t.made[k]) || '';
  $('#size').textContent = sizeText(t); renderGap(); if ($('#editorAdvanced').open) renderInfo();
  const linkedCount=t.artworkId?state.tattoos.filter(x=>x.artworkId===t.artworkId).length:1;
  $('#bCleanupLinked').hidden=linkedCount<2; $('#bCleanupLinked').disabled=false; $('#bCleanupLinked').textContent=`Clean up ${linkedCount} linked copies`;
  $('#exactWidth').value = (shownSize(t).width * state.heightCm / 175 * 100 / 2.54).toFixed(2); // a bent tattoo: the width it fills
  // Lock in place only stops fingers on the body moving it (2026-11-19, Jake: "tapping around doesn't
  // move it, you know, that's what lock in place should do"): everything in this panel still works
  for (const id of ['rSize','rTurn','rFade','rWrap','rBend','rTaper','bFlip','bFlipVertical','bDraft','bCleanup','bProcreate','exactWidth','resetTransform']) $('#'+id).toggleAttribute('disabled', false);
  document.querySelectorAll('[data-inch],[data-nudge]').forEach(b => b.disabled = false);
  $('#rSize').value = sliderOfSize(t);
  $('#rTurn').value = Math.round(((((t.rot * 180 / Math.PI) + 180) % 360 + 360) % 360) - 180);
  $('#rFade').value = Math.round((t.opacity ?? 0.92) * 100);
  $('#rWrap').value = Math.round((t.wrap || 0) * 100); $('#rBend').value = Math.round((t.bend || 0) * 100); $('#rTaper').value = Math.round((t.taper || 0) * 100);
  const shaped = (t.bend || 0) || (t.taper || 0); $('#wrapMark').textContent = shaped ? 'on' : ''; if (!shaped && !$('#wrapBox').open) { /* leave closed */ }
  $('#bLock').textContent = t.locked ? 'Unlock' : 'Lock in place'; $('#bLock').setAttribute('aria-pressed', t.locked ? 'true' : 'false');
  $('#bHide').textContent = t.hidden ? 'Show' : 'Hide'; $('#bHide').setAttribute('aria-pressed', t.hidden ? 'true' : 'false'); $('#bHide').classList.toggle('i-eye', !t.hidden); $('#bHide').classList.toggle('i-eye-off', !!t.hidden);
  for (const b of document.querySelectorAll('#statusSeg .btn')) b.setAttribute('aria-pressed', String((t.status === 'existing' ? 'existing' : 'planned') === b.dataset.status));
  $('#bFlip').setAttribute('aria-pressed', t.flip ? 'true' : 'false');
  // a piece on an arm or leg that is long or reaches far round it: how far round, and one tap to
  // lay it right round with its ends meeting at the back
  const wi = t.status !== 'existing' && !commentOnly ? wrapInfo(t) : null, longArt = Math.max(t.aspect, 1 / t.aspect) >= 2;
  const showWrap = !!wi && (longArt || wi.share >= 0.35);
  $('#wrapRow').hidden = !showWrap;
  if (showWrap) {
    const limb = /leg/.test(wi.L.key) ? 'leg' : 'arm', full = wi.share >= 0.95 && wi.share <= 1.08;
    $('#wrapText').textContent = full ? `Goes all the way around your ${limb}.` : wi.share > 1.08 ? `Longer than the way around your ${limb} here, so its ends overlap.` : `Goes about ${Math.max(5, Math.round(wi.share * 20) * 5)}% of the way around your ${limb}.`;
    $('#wrapFit').hidden = full; $('#wrapFit').textContent = wi.share > 1.08 ? 'Fit it around' : 'Wrap it around';
  }
  // a picture with empty space round its ink reads bigger than the tattoo is: say so and offer to trim it
  // a picture lost from this device shows a stand-in: say so, with one tap to replace it or look again
  const lost = isLost(t); $('#lostRow').hidden = !lost || commentOnly;
  if (lost) { const n = state.tattoos.filter(isLost).length; $('#lostText').textContent = n > 1 ? `This picture was lost (${n} are). Its place and size are kept.` : 'This picture was lost. Its place and size are kept.'; }
  const ink = !commentOnly && !t.locked && !lost ? inkShareOf(t) : null, padded = !!ink && (ink.w < 0.96 || ink.h < 0.96);
  $('#trimRow').hidden = !padded;
  if (padded) { const s = inchesOf(t); $('#trimText').textContent = `The ink is ${(s.w * ink.w).toFixed(1)} × ${(s.h * ink.h).toFixed(1)} in; empty space around it makes it read ${s.w.toFixed(1)} × ${s.h.toFixed(1)}.`; }
  $('#moveTip').textContent = commentOnly?'You can say yes or ask for a change, pin a comment under Preview, Comments, and add reference pictures. Only people who can edit can move tattoos.':tapPlaceId?'Tap a spot on the body to place this tattoo. Drag or pinch to adjust the view first.':t.status==='existing'?'Already on you, so fingers on the body won\'t move it. The size, turn and nudge controls here still fine-tune it.':t.locked?'Locked in place: fingers on the body won\'t move it, and everything in this panel still works.':isWrap(t)&&!taught.has('wrapMove')?`Drag it sideways to turn it around your ${/leg/.test(wrapInfo(t).L.key)?'leg':'arm'}, or along to slide it.`:taught.has('move')?'':'Drag it to move it. The square resizes, the dot turns. Two fingers do both.';
}
function renderBody() {
  if (typeof scanButtons === 'function') scanButtons();
  const sw = $('#skins'); sw.replaceChildren();
  SKINS.forEach((c, i) => sw.append(el('button', { class: 'sw' + (i === state.skin && !state.skinHex ? ' on' : ''), type: 'button', style: `background:${c}`, 'aria-label': 'Skin tone ' + (i + 1), onclick: () => { if (i === state.skin && !state.skinHex) return; /* already this tone: no step, Redo kept (QA batch 81) */ snapshot(); state.skin = i; state.skinHex = null; skinOwnOpen = false; skinMat.color.set(c); needsRender = true; renderBody(); save(); refreshUndo(); } })));
  // your own tone: any shade in between, warmer or cooler, or matched from a photo
  const own = el('button', { id: 'skinOwnBtn', class: 'sw own' + (state.skinHex ? ' on set' : ''), type: 'button', text: '+', style: state.skinHex ? `background:${state.skinHex}` : '', 'aria-label': 'Your own skin tone', 'aria-expanded': String(skinOwnOpen), onclick: () => {
    if (!state.skinHex) { snapshot(); state.skinHex = skinColor(); save(); refreshUndo(); skinOwnOpen = true; } else skinOwnOpen = !skinOwnOpen;
    renderBody();
  } });
  sw.append(own);
  $('#skinOwn').hidden = !skinOwnOpen;
  if (state.skinHex && !skinSlide) { const n = nearestTone(state.skinHex); $('#rSkinDepth').value = Math.round(n.depth * 100); $('#rSkinWarm').value = Math.round(n.warmth * 100); }
  document.querySelectorAll('[data-fig]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.fig === state.figure ? 'true' : 'false'));
  $('#rMuscle').value = Math.round((state.muscle ?? 0.5) * 100); $('#rWeight').value = Math.round((state.weight ?? 0.5) * 100);
  syncFitUI();
  $('#rHeight').value = Math.round(state.heightCm); { const inch = state.heightCm / 2.54, ft = Math.floor((inch + 0.05) / 12), ins = Math.max(0, inch - ft * 12); $('#hText').textContent = `${ft} ft ${ins.toFixed(1).replace(/\.0$/, '')} in  ·  ${(+state.heightCm.toFixed(1))} cm`; }
}
function renderUI() { needsRender = true; saySoon(); if (simple) simple.refresh(state, kindOff.planned || kindOff.existing, selectedId); tuckHair(); renderProcreateBar(); $('#cV47Source').hidden=!state.v47Source; $('#openUnplaced').hidden=!(state.unplacedTattoos||[]).length; renderTray(); renderSheet(); renderBody(); refreshUndo(); if (room && room.on) roomRefresh(); renderPins(); followInkLook(); if (warpPanel) warpPanel.refresh(); renderSheetWarp(); spotsFollow(); }
// how long a message needs to be read: about 200 words a minute plus a moment to notice it, and
// longer with a button to press (2026-12-01 QA: an 18-word message such as Ask for approval's went in
// 5 seconds, before it could be read). Never shorter than the caller asked, at most 16 seconds.
function toastTime(msg, action, ms = 5200) {
  const read = 1500 + 60 * String(msg || '').length + (action ? 1500 : 0);
  return Math.max(ms, Math.min(16000, read));
}
// What could not be done and why, in everyday words. A part of the app that would not load just
// now after an update says so, and its message offers Reload (QA batch 136: it used to read
// "Cannot destructure property ... as it is undefined").
let preloadFailAt = 0;
function couldNot(what, e) { return couldNotText(what, Date.now() - preloadFailAt < 4000 ? Object.assign(new Error(WHY.update), { plain: true }) : e); }
// a message about the last thing is put away the moment another tool is opened, so it never sits over the new one; one
// with a button of its own (Undo, Find my saves) stays its time
document.addEventListener('click', (e) => { const t = $('#toast'); if (t && !t.hidden && !t.querySelector('button') && e.target.closest('.sm-menu .btn,#lookMenu .btn,#top .toolbar .btn,#views .btn')) t.hidden = true; }, true);
function toast(msg, action, fn, ms = 5200) {
  if (typeof workDone === 'function') workDone();
  if (!action && typeof msg === 'string' && (msg.endsWith(WHY.update) || msg.endsWith(WHY.load))) { action = 'Reload'; fn = () => { updateReady = true; reloadForUpdate(); }; ms = Math.max(ms, 12000); }
  // a note that says to add a tattoo first carries the Add tattoo button itself, so it is not a dead end (2026-12-14 QA)
  if (!action && typeof msg === 'string' && msg.startsWith('Add a tattoo first') && !document.body.classList.contains('comment-only')) { action = 'Add tattoo'; fn = () => { closePanels(); setTimeout(() => openAdd($('#add')), 0); }; }
  ms = toastTime(msg, action, ms);
  const t = $('#toast'); t.replaceChildren(el('span', { text: msg })); if (action) t.append(el('button', { type: 'button', text: action, onclick: () => { fn(); t.hidden = true; } }));
  // below a bar that is showing at the top, never behind it
  const bar = ['#procreateBar', '#paintBar'].map((q) => $(q)).find((b) => b && !b.hidden);
  const br = bar && bar.getBoundingClientRect();
  t.style.top = br && br.top < innerHeight / 2 ? `${Math.round(br.bottom + 8)}px` : '';
  t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, ms);
}
let slideSnap = false;
function slider(id, fn) { const r = typeof id === 'string' ? $(id) : id; r.addEventListener('input', () => { const t = sel(); if (!t) return; if (!slideSnap) { slideStart(); slideSnap = true; } fn(t, +r.value); syncDecals(); $('#size').textContent = sizeText(t); likeRender(t); renderGap(); }); r.addEventListener('change', () => { slideSnap = false; if (!slideEnd(r)) { commit(); slideSettle(); } }); }
const sizeBySlider = (t, v) => { t.width = 0.012 * Math.pow(0.9 / 0.012, v / 1000); }, sliderOfSize = (t) => Math.round(Math.log(t.width / 0.012) / Math.log(0.9 / 0.012) * 1000);
slider('#rSize', sizeBySlider);
slider('#rTurn', (t, v) => { t.rot = v * Math.PI / 180; });
slider('#rFade', (t, v) => { t.opacity = v / 100; });
slider('#rWrap', (t, v) => { t.wrap = v / 100; });
slider('#rBend', (t, v) => { t.bend = v / 100; });
slider('#rTaper', (t, v) => { t.taper = v / 100; });
$('#name').addEventListener('change', () => { const t = sel(); if (!t || commentOnly) return; const v = $('#name').value.trim(); if (!v || v === t.name) { $('#name').value = t.name || ''; return; } snapshot(); t.name = v; commit(); }); // same name or cleared: no step, Redo kept (QA batch 75)
// a note for the artist, and who did ink that is already on and when: each change is one undo step
$('#tNote').addEventListener('change', () => { const t = sel(); if (!t || commentOnly) return; const v = cutText($('#tNote').value.trim(), 500); if (v === (t.note || '')) { $('#tNote').value = v; return; } snapshot(); if (v) t.note = v; else delete t.note; commit(); markTried('note'); });
for (const [id, k] of [['#madeArtist', 'artist'], ['#madeStudio', 'studio'], ['#madeWhen', 'when']]) $(id).addEventListener('change', () => {
  const t = sel(); if (!t || commentOnly) return; let v = cutText($(id).value.trim(), 60); if (k === 'when' && !/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) v = '';
  if (v === ((t.made && t.made[k]) || '')) { $(id).value = v; return; } // spaces, a bad month or no change: the box shows what is kept (QA batch 106)
  snapshot(); const m = { ...(t.made || {}) }; if (v) m[k] = v; else delete m[k]; if (Object.keys(m).length) t.made = m; else delete t.made; commit(); markTried('made');
});
// Versions: every earlier artwork of the selected tattoo. Tapping one shows it on the body (view
// only); Use this one brings it back as one undo step; Side by side is a picture of the two.
function renderVersions(t) {
  if (peek && (!t || peek.id !== t.id)) { peek = null; syncDecals(); }
  const list = t ? versionList(t) : [];
  $('#verBox').hidden = list.length < 2; if (list.length < 2) return;
  const on = peek ? peek.v.name : list.find((v) => v.now).name;
  $('#verList').replaceChildren(...list.map((v) => el('button', { type: 'button', 'aria-pressed': String(v.name === on), 'aria-label': v.name + (v.now ? ', in use' : ''), onclick: () => peekVersion(v) },
    thumbImg(v.img, images[v.img]), el('span', { text: v.now ? v.name + ' now' : v.name }))));
  $('#verActs').hidden = !peek;
  $('#verText').textContent = peek ? `Showing ${peek.v.name} on the body. Nothing changes until you tap Use this one.` : `${list.length} versions. The one in use is marked now.`;
}
async function peekVersion(v) {
  const t = sel(); if (!t) return;
  if (v.now) { peek = null; syncDecals(); renderVersions(t); return; }
  if (!await loadImg(v.img)) { toast('That version could not be opened.'); return; }
  peek = { id: t.id, v }; syncDecals(); renderVersions(t); markTried('versions');
}
function useThisVersion() {
  const t = sel(); if (!t || !peek || peek.id !== t.id) return;
  const i = (t.versions || []).findIndex((v) => v.name === peek.v.name && v.img === peek.v.img); if (i < 0) return;
  const name = peek.v.name; snapshot(); useVersion(t, i); peek = null; commit(); markTried('versions');
  toast(`${t.name || 'Tattoo'} is back to ${name}. The other versions are kept.`, 'Undo', undo);
}
$('#verUse').addEventListener('click', useThisVersion);
$('#verSide').addEventListener('click', () => { const url = versionsShot(); if (url) showPreview(url, 'ink-atlas-versions.png', 'Versions side by side'); });
$('#editorAdvanced').addEventListener('toggle', () => { if (!$('#editorAdvanced').open && peek) { peek = null; syncDecals(); renderVersions(sel()); } });
// the version being shown next to the one in use, same view, side by side
function versionsShot() {
  const t = sel(); if (!t || !peek || peek.id !== t.id) return null;
  const shown = peek, inset = curInset; curInset = 0; applyInset();
  exporting = true;
  const H = canvas.height, pad = Math.round(H * 0.02), head = Math.round(H * 0.075), W = canvas.width;
  const out = document.createElement('canvas'); out.width = W * 2 + pad * 3; out.height = H + head + pad;
  const g = out.getContext('2d'); g.fillStyle = '#16171c'; g.fillRect(0, 0, out.width, out.height);
  try {
    peek = null; syncDecals(); poseView.withPosed(() => renderer.render(scene, camera), posedInk()); g.drawImage(canvas, 0, 0, W, H, pad, head, W, H);
    peek = shown; syncDecals(); poseView.withPosed(() => renderer.render(scene, camera), posedInk()); g.drawImage(canvas, 0, 0, W, H, W + pad * 2, head, W, H);
  } finally { peek = shown; exporting = false; syncDecals(); curInset = inset; applyInset(); needsRender = true; }
  g.fillStyle = '#f2f2f5'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `600 ${Math.round(head * 0.42)}px -apple-system, system-ui, sans-serif`;
  g.fillText(`${currentNameOf(t)} (in use)`, pad + W / 2, head / 2 + pad / 2); g.fillText(shown.v.name, W + pad * 2 + W / 2, head / 2 + pad / 2);
  return out.toDataURL('image/png');
}
const currentNameOf = (t) => versionList(t).find((v) => v.now).name;
// "By Mia Lopez at Black Rose, March 2023"
function madeText(m) {
  if (!m) return '';
  const when = m.when ? new Date(+m.when.slice(0, 4), +m.when.slice(5) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '';
  const who = [m.artist && 'By ' + m.artist, m.studio && (m.artist ? 'at ' : 'At ') + m.studio].filter(Boolean).join(' ');
  return [who, when].filter(Boolean).join(', ');
}
$('#bFlip').addEventListener('click', () => { const t = sel(); if (!t) return; snapshot(); t.flip = !t.flip; commit(); });
$('#bLock').addEventListener('click', () => { const t = sel(); if (!t) return; snapshot(); t.locked = !t.locked; commit(); if (t.locked) { markTried('lockEdit'); toast('Locked in place. Taps and drags on the body won\'t move it. The controls here still fine-tune it.', 'Undo', undo, 3600); } });
// On my skin or Planned: a two-way switch, the filled side is what it is now. Marking it on my skin
// also locks it in place, as before; one undo step
function setStatus(t, want) { if (!t || (t.status === 'existing' ? 'existing' : 'planned') === want) return false; snapshot(); t.status = want; t.locked = want === 'existing'; markTried('statusSwitch'); commit(); return true; }
for (const b of document.querySelectorAll('#statusSeg .btn')) b.addEventListener('click', () => setStatus(sel(), b.dataset.status));
$('#bHide').addEventListener('click', () => { const t = sel(); if (!t) return; snapshot(); t.hidden = !t.hidden; commit(); if (t.hidden) { markTried('hideTile'); markTried('hideFirst'); } });
$('#bFlipVertical').addEventListener('click',()=>{const t=sel();if(!t)return;snapshot();t.imageTopDown=!t.imageTopDown;commit();});
// Copy to other side: the same artwork, mirrored, at the matching spot on the other side of the
// body (the body is symmetric left to right). It shares the artwork, so cleaning one up offers
// to clean both.
function otherSide(t) {
  const p = new V3(-t.pos[0], t.pos[1], t.pos[2]), n = new V3(-t.normal[0], t.normal[1], t.normal[2]).normalize();
  const h = surfaceAt(p.clone().addScaledVector(n, 0.2), n.clone().negate());
  if (!h || Math.hypot(...h.pos.map((v, i) => v - p.getComponent(i))) > 0.03) return null;
  return { pos: h.pos, normal: h.normal, rot: wrapAngle(-(t.rot || 0)), flip: !t.flip };
}
$('#bOtherSide').addEventListener('click', () => {
  markTried('other-side');
  const t = sel(); if (!t) return;
  if (Math.abs(t.pos[0]) < Math.max(0.02, t.width * 0.3)) { toast('This tattoo sits in the middle of the body, so there is no other side.'); return; }
  const m = otherSide(t); if (!m) { toast('Could not find the matching spot on the other side.'); return; }
  snapshot();
  const base = t.name.replace(/ \((left|right)\)$/i, '');
  const sideName = (x) => (x > 0 ? 'left' : 'right'); // the body's own left is +x
  const c = { ...structuredClone(t), id: uid(), name: sideCopyName(state, base, sideName(m.pos[0]), t.id), locked: false, ...m };
  // the twin is a new piece: a plan even when copied from ink already on you (so it can be moved,
  // and who did the original is not its history), its own layer for Procreate's bring back (so a
  // changed layer never takes it away), and it needs its own approval
  delete c.fromLayer; delete c.review;
  if (c.status === 'existing') { c.status = 'planned'; delete c.made; markTried('otherSidePlan'); }
  if (!/\((left|right)\)$/i.test(t.name)) t.name = sideCopyName({ tattoos: [...state.tattoos, c] }, base, sideName(t.pos[0]), t.id);
  underIt(t, c); selectedId = c.id; commit(); showCopyLine(c);
  toast('Copied to the other side.', 'Undo', undo);
});
// Real size on screen: the artwork at its true size, to hold the iPad against your skin. The
// screen's pixels per inch is a guess per device that a bank card can correct; it is kept on
// this device only, outside the project.
const PPI_KEY = 'ia-screen-ppi';
function guessPpi() {
  try { const v = +localStorage.getItem(PPI_KEY); if (v > 40 && v < 400) return v; } catch (_) { /* private mode */ }
  const ua = navigator.userAgent || '', touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPad/.test(ua) || touchMac) return Math.min(screen.width, screen.height) <= 744 ? 163 : 132; // iPad mini is denser
  if (/iPhone/.test(ua)) return 160;
  return 96;
}
let rsPpi = 0, rsId = null; const rsUrls = new WeakMap();
function inchesOf(t) { const w = t.width * state.heightCm / 175 * 100 / 2.54; return { w, h: w / t.aspect }; }
// The width and shape a tattoo fills on the skin: a warped one fills the box of its warped picture.
// Where to aim a close picture of a tattoo, and how much of it to fit: a bent tattoo by the box it is
// bent into, centred on that box rather than on the flat file it was cut from.
function shotSpot(t) {
  const s = viewSpot(t), z = shownSize(t), b = warpBoxOf(t);
  let pos = s.pos;
  if (b) {
    const f = frameOf({ ...t, pos: s.pos, normal: s.normal }), w = t.width, h = t.width / t.aspect;
    pos = new V3(...s.pos).addScaledVector(f.right, (b[0] + b[2] - 1) / 2 * w).addScaledVector(f.up, (1 - b[1] - b[3]) / 2 * h).toArray();
    markTried('shotsBent');
  }
  return { pos, normal: s.normal, ext: Math.max(z.width, z.width / z.aspect) };
}
function shownSize(t) { const w = warpOf(t); if (!w) return t; const b = warpBounds(w), bw = b[2] - b[0], bh = b[3] - b[1]; return { ...t, width: t.width * bw, aspect: t.aspect * bw / bh }; }
function renderRealSize() {
  const t = state.tattoos.find((x) => x.id === rsId); if (!t) { $('#realSize').hidden = true; return; }
  // a bent tattoo shows its bent picture at the size of the box it fills on the skin
  const d = asDrawn(t, 1024), dt = d.t, { w, h } = inchesOf(dt), box = $('#rsArt'), img = $('#rsImg');
  box.style.width = w * rsPpi + 'px'; box.style.height = h * rsPpi + 'px';
  let src = images[t.img]; if (d.im && d.im !== imgEls[t.img]) { markTried('realSizeBent'); src = rsUrls.get(d.im); if (!src) { src = d.im.toDataURL(); rsUrls.set(d.im, src); } }
  if (img.getAttribute('src') !== src) img.src = src;
  img.style.transform = `scale(${dt.flip ? -1 : 1},${dt.imageTopDown === false ? -1 : 1})`;
  $('#realSize').style.setProperty('--rs-skin', skinColor());
  const big = w * rsPpi > innerWidth || h * rsPpi > innerHeight;
  $('#rsText').textContent = `${t.name}: ${w.toFixed(1)} × ${h.toFixed(1)} in (${(w * 2.54).toFixed(0)} × ${(h * 2.54).toFixed(0)} cm) at real size.` + (big ? ' Bigger than the screen, so the middle shows.' : ' Hold the screen against your skin.');
  const card = $('#rsCard'); card.style.width = 3.370 * rsPpi + 'px'; card.style.height = 2.125 * rsPpi + 'px';
}
function showRealSize(on, id = selectedId) {
  $('#realSize').hidden = !on; if (!on) { $('#rsCal').hidden = true; $('#rsCard').hidden = true; $('#rsCheck').hidden = false; return; }
  markTried('real-size'); rsPpi = guessPpi(); rsId = id; renderRealSize();
}
$('#bRealSize').addEventListener('click', () => showRealSize(true));
$('#rsClose').addEventListener('click', () => showRealSize(false));
$('#rsCheck').addEventListener('click', () => { $('#rsCal').hidden = false; $('#rsCard').hidden = false; $('#rsCheck').hidden = true; });
$('#rsSmaller').addEventListener('click', () => { rsPpi *= 0.99; renderRealSize(); });
$('#rsBigger').addEventListener('click', () => { rsPpi *= 1.01; renderRealSize(); });
$('#rsCalDone').addEventListener('click', () => { try { localStorage.setItem(PPI_KEY, String(Math.round(rsPpi * 10) / 10)); } catch (_) { /* kept until closed */ } $('#rsCal').hidden = true; $('#rsCard').hidden = true; $('#rsCheck').hidden = false; toast('Scale saved for this device.'); });
// Stencil for your artist: the selected tattoo's artwork as clean black lines on white, at its
// real size on the body and turned the way it sits there. Fills become outlines, thin lines stay
// whole. The files are made as the sheet opens, so a tap hands them straight to the share sheet.
// View only: the project never changes.
const st = { id: null, detail: 0.5, timer: 0, run: 0, png: null, pdf: null, base: '' };
const stReady = (on) => { $('#stShare').disabled = $('#stPrint').disabled = !on; };
// one tattoo's stencil on a white canvas at print resolution: { S, c, r }
function stencilCanvas(im, t, size, detail) {
  const S = stencilScale(size.wCm / 2.54, size.hCm / 2.54), c = document.createElement('canvas'); c.width = S.w; c.height = S.h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, S.w, S.h);
  g.save(); g.translate(t.flip ? S.w : 0, t.imageTopDown === false ? S.h : 0); g.scale(t.flip ? -1 : 1, t.imageTopDown === false ? -1 : 1); g.drawImage(im, 0, 0, S.w, S.h); g.restore();
  const r = stencilLines(g.getImageData(0, 0, S.w, S.h).data, S.w, S.h, { detail, line: S.line, solid: S.solid });
  g.putImageData(new ImageData(stencilPixels(r.lines, S.w, S.h), S.w, S.h), 0, 0);
  return { S, c, r };
}
// every planned piece's stencil in one PDF at real size, at the Detail now set
const planStencilList = () => state.tattoos.filter((q) => q.status !== 'existing' && !q.hidden);
async function planStencils() {
  const list = planStencilList(); if (list.length < 2) return null;
  const P = await import('./print-size.js'), pieces = [], art = {};
  for (const t0 of list) {
    if (!(imgEls[t0.img] || await loadImg(t0.img))) continue;
    const { t, im } = asDrawn(t0), size = P.pieceSize(t, state.heightCm); if (!im) continue;
    const { S, c, r } = stencilCanvas(im, t, size, st.detail); if (!r.linePixels) continue;
    const jpg = new Uint8Array(await (await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.95))).arrayBuffer());
    const name = t.name || 'Tattoo', note = P.sizeNote(size) + ', stencil' + flipNote(t);
    pieces.push({ id: t.id, w: size.w, h: size.h, labelW: (name.length + note.length + 2) * 4.6 });
    art[t.id] = { name, note, jpeg: { width: S.w, height: S.h, data: jpg } };
    await new Promise((res) => setTimeout(res, 0));
  }
  if (!pieces.length) return { count: 0 };
  const pages = P.layoutPrint(pieces), pdf = P.buildPrintPdf(pages, art, { title: 'Stencils for the whole plan' });
  return { count: pieces.length, of: list.length, pages: pages.length, pdf: new Blob([pdf], { type: 'application/pdf' }), bytes: pdf.length };
}
$('#stAll').addEventListener('click', async () => {
  const b = $('#stAll'); if (b.disabled) return; b.disabled = true;
  try {
    const out = await planStencils();
    window.__lastPlanStencils = out ? { count: out.count, of: out.of, pages: out.pages, bytes: out.bytes } : null;
    if (!out) return;
    if (!out.count) { toast('Nothing to trace at this detail. Slide Detail up and try again.'); return; }
    saveFile('tattoo-plan-stencils.pdf', out.pdf); markTried('planStencils');
    if (out.count < out.of) toast(`${out.count} of ${out.of} pieces had lines to trace at this detail.`);
  } finally { b.disabled = false; }
});
async function makeStencil() {
  let t = state.tattoos.find((x) => x.id === st.id); if (!t) { showStencil(false); return; }
  const run = ++st.run; st.png = st.pdf = null; stReady(false);
  // a warped tattoo's stencil is its warped picture, at the size of the box it fills on the skin
  const im0 = imgEls[t.img] || await loadImg(t.img), drawn = asDrawn(t); t = drawn.t;
  const P = await import('./print-size.js'), size = P.pieceSize(t, state.heightCm);
  $('#stText').textContent = `${t.name || 'Tattoo'}: ${P.sizeNote(size)} at real size.` + (t.flip ? ' Mirrored as on your body.' : '') + ' Getting it ready.';
  const im = im0 && drawn.im;
  await new Promise((r) => setTimeout(r, 20)); // let the sheet show before the work
  if (run !== st.run) return;
  if (!im) { $('#stText').textContent = 'This artwork could not be read.'; return; }
  const { S, c, r } = stencilCanvas(im, t, size, st.detail);
  if (run !== st.run) return;
  const k = Math.min(1, 1600 / Math.max(S.w, S.h)), view = $('#stCanvas');
  view.width = Math.round(S.w * k); view.height = Math.round(S.h * k); view.getContext('2d').drawImage(c, 0, 0, view.width, view.height);
  const blob = (type, q) => new Promise((res) => c.toBlob(res, type, q));
  const png = pngWithDpi(new Uint8Array(await (await blob('image/png')).arrayBuffer()), S.dpi);
  const jpg = new Uint8Array(await (await blob('image/jpeg', 0.95)).arrayBuffer());
  c.width = c.height = 0; // the print-size canvas, up to about 100 MB, is not kept once its files are made (2026-12-03 audit)
  if (run !== st.run) return;
  const name = t.name || 'Tattoo', note = P.sizeNote(size) + ', stencil' + flipNote(t);
  const pdf = P.buildPrintPdf(P.layoutPrint([{ id: t.id, w: size.w, h: size.h, labelW: (name.length + note.length + 2) * 4.6 }]), { [t.id]: { name, note, jpeg: { width: S.w, height: S.h, data: jpg } } }, { title: name + ': stencil at real size' });
  st.png = new Blob([png], { type: 'image/png' }); st.pdf = new Blob([pdf], { type: 'application/pdf' });
  st.base = name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'tattoo';
  window.__lastStencil = { w: S.w, h: S.h, dpi: S.dpi, line: S.line, inkPixels: r.inkPixels, linePixels: r.linePixels, png: png.length, pdf: pdf.length, wCm: size.wCm, hCm: size.hCm, detail: st.detail };
  const soft = artSharpness(im.naturalWidth, im.naturalHeight, size.wCm / 2.54);
  $('#stText').textContent = `${name}: ${P.sizeNote(size)} at real size.` + (t.flip ? ' Mirrored as on your body.' : '') + (r.linePixels ? '' : ' Nothing to trace at this detail, so slide Detail up.') + (soft ? ` The artwork file is small for this size (about ${soft.dpi} dots per inch), so the lines may print soft.` : '');
  if (soft) markTried('sharp');
  stReady(r.linePixels > 0);
}
function showStencil(on, id = null) {
  $('#stencil').hidden = !on; st.run++; clearTimeout(st.timer);
  if (!on) { const v = $('#stCanvas'); if (v) v.width = v.height = 0; st.png = st.pdf = null; return; } // nothing kept once it closes (2026-12-03 audit)
  const t = id ? state.tattoos.find((x) => x.id === id) : sel(); if (!t) { $('#stencil').hidden = true; toast('Select a tattoo first.'); return; }
  markTried('stencil'); st.id = t.id; makeStencil();
  const n = planStencilList().length; $('#stAll').hidden = n < 2; $('#stAll').textContent = n === 2 ? 'Both planned pieces' : `All ${n} planned pieces`; // two read as Both (QA batch 154)
}
$('#bStencil').addEventListener('click', () => showStencil(true));
$('#stClose').addEventListener('click', () => showStencil(false));
$('#rStDetail').addEventListener('input', () => { st.detail = +$('#rStDetail').value / 100; stReady(false); clearTimeout(st.timer); st.timer = setTimeout(makeStencil, 220); });
$('#stShare').addEventListener('click', () => { if (st.png) saveFile(st.base + '-stencil.png', st.png); });
$('#stPrint').addEventListener('click', () => { if (st.pdf) saveFile(st.base + '-stencil.pdf', st.pdf); });
// The stencil sheet (stencil-sheet.js): that same stencil on the printer's own paper, beside the live body.
async function stencilFor(id, detail) {
  const t0 = state.tattoos.find((x) => x.id === id); if (!t0 || !(imgEls[t0.img] || await loadImg(t0.img))) return null;
  const { t, im } = asDrawn(t0); if (!im) return null;
  const P = await import('./print-size.js'), size = P.pieceSize(t, state.heightCm), { S, c, r } = stencilCanvas(im, t, size, detail); c.width = c.height = 0;
  return { lines: r.lines, w: S.w, h: S.h, dpi: S.dpi, soft: artSharpness(im.naturalWidth, im.naturalHeight, size.wCm / 2.54) };
}
async function openStencilSheet(id = null) {
  const pool = state.tattoos.filter((t) => !t.hidden), t = (id && state.tattoos.find((x) => x.id === id)) || sel() || pool.find((x) => x.status !== 'existing') || pool[0];
  if (!t) { toast(hiddenWhy() || 'Add a tattoo first, then try this.'); return false; }
  if (!stencilSheet) {
    let m; try { m = await import('./stencil-sheet.js'); } catch (e) { toast(couldNot('open the stencil sheet', e)); return false; }
    if (!stencilSheet) stencilSheet = m.createStencilSheet({
      el, host: $('#viewport'), toast, markTried, saveFile, openPad, onLayout: () => { placeChrome(); needsRender = true; },
      tattoo: (q) => state.tattoos.find((x) => x.id === q) || null, planned: () => state.tattoos.filter((x) => x.status !== 'existing' && !x.hidden), commentOnly: () => document.body.classList.contains('comment-only'),
      sizeOf: (q) => { const y0 = state.tattoos.find((y) => y.id === q); if (!y0) return { w: 1, h: 1 }; const x = shownSize(y0), w = x.width * 1000 * state.heightCm / 175; return { w, h: w / x.aspect }; },
      artKey: (q) => { const x = state.tattoos.find((y) => y.id === q); return [x.img, x.imageTopDown === false ? 0 : 1, x.flip ? 1 : 0, x.aspect.toFixed(4), warpKey(warpOf(x))].join('|'); },
      stencil: stencilFor, bindSize: (s) => slider(s, sizeBySlider), sizeToSlider: sliderOfSize, sliding: () => slideSnap,
      closePanels: () => { closePanels(); toggle('#planMenu', false); toggle('#pcMenu', false); toggle('#spotPop', false); toggle('#preview', false); if (tapPlaceId) tapPlaceId = null; if (tape.on) tapeOff(); if (pain.on) painOff(); if (room && room.on) roomDone(); if (selfV.mode) selfOff(); if (beforeAfter.on) beforeAfter.set(false); showStencil(false); },
      select: (q) => { if (selectedId !== q) { select(q); const x = sel(); if (x && !viewLocked && !inSight(x)) focusTattoo(x); } }, focus: (q) => { const x = state.tattoos.find((y) => y.id === q); if (x && !viewLocked) { if (followId) stopFollow(); const v = shotSpot(x); aimView(v.pos, v.normal, v.ext * 2.4 + 0.3); } }, // enough of the body to see where it sits
      setLook: (m2) => { sheetInk = m2; syncDecals(); }, thumb: (q) => { const x = state.tattoos.find((y) => y.id === q); return x ? thumbImg(x.img, images[x.img]) : ''; },
      where: (q) => { const x = state.tattoos.find((y) => y.id === q); try { const w = x && whereOf(x); return w ? w.line.replace(/ \([\d.]+ cm\)/g, '') : ''; } catch { return ''; } },
      height: () => { const inch = Math.round(state.heightCm / 2.54); return `${Math.floor(inch / 12)} ft ${inch % 12} in`; }, ppi: () => guessPpi(),
    });
  }
  return stencilSheet.open(t.id);
}
$('#stSheet').addEventListener('click', () => openStencilSheet(st.id));
$('#cStencilSheet').addEventListener('click', () => openStencilSheet());
// anything else opened from the top bar takes the sheet's place
$('#top').addEventListener('click', (e) => { if (stencilSheet && stencilSheet.isOpen && e.target.closest('.toolbar .btn') && !e.target.closest('#undo,#redo')) stencilSheet.close(); }, true);
// Ink check: how the selected design reads on this skin at this size. Colours that barely show
// on the skin tone, lines too fine for the size and gaps so tight they fill in, marked on the
// artwork, with the width that would make the lines wide enough. Only a look: Make it bigger is
// the one change, and it is one undo step.
const ic = { id: null, run: 0, wantIn: null, last: null };
const hexRgb = (h) => { const n = parseInt(String(h).replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
async function runInkCheck() {
  let t = state.tattoos.find((x) => x.id === ic.id); if (!t) { showInkCheck(false); return; }
  let drawnIm = null; if (warpOf(t)) { if (!imgEls[t.img]) await loadImg(t.img); const d = asDrawn(t); t = d.t; drawnIm = d.im; }
  const run = ++ic.run, k = state.heightCm / 175, wMm = t.width * 1000 * k, hMm = wMm / t.aspect, wIn = wMm / 25.4;
  const inTxt = (v) => (v < 10 ? (Math.round(v * 10) / 10).toString() : Math.round(v).toString());
  const name = t.name || 'This tattoo';
  $('#icText').textContent = `${name} at ${inTxt(wIn)} in wide, on your skin. Checking.`; $('#icList').replaceChildren(); $('#icResize').hidden = true;
  const im = drawnIm || imgEls[t.img] || await loadImg(t.img);
  await new Promise((r) => setTimeout(r, 20));
  if (run !== ic.run) return;
  if (!im) { $('#icText').textContent = 'This artwork could not be read.'; return; }
  const pxMm = Math.max(wMm, hMm) / 1400, w = Math.max(8, Math.round(wMm / pxMm)), h = Math.max(8, Math.round(hMm / pxMm));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.save(); g.translate(t.flip ? w : 0, t.imageTopDown === false ? h : 0); g.scale(t.flip ? -1 : 1, t.imageTopDown === false ? -1 : 1); g.drawImage(im, 0, 0, w, h); g.restore();
  const px = g.getImageData(0, 0, w, h).data, skin = hexRgb(skinColor()), op = t.opacity ?? 0.92; c.width = c.height = 0;
  const r = inkCheck(px, w, h, { pxMm, skin, opacity: op });
  if (run !== ic.run) return;
  const view = $('#icCanvas'); view.width = w; view.height = h;
  view.getContext('2d').putImageData(new ImageData(inkCheckPixels(px, w, h, r, skin, op), w, h), 0, 0);
  const items = [], weak = r.colours.filter((x) => x.level !== 'ok');
  if (!r.inkPixels) items.push(['', 'No ink to check in this artwork.']);
  else {
    if (weak.length) for (const x of weak) items.push(['#d628a0', `The ${x.name} ${x.level === 'barely' ? 'barely shows' : 'shows only faintly'} on your skin (striped pink). A deeper shade, or a dark outline around it, would stand out more.`]);
    else items.push(['#5fd39a', r.colours.length > 1 ? 'Every color shows well on your skin.' : 'The ink shows well on your skin.']);
    const fine = r.thinShare > 0.02;
    if (fine) items.push(['#ff6a00', `Some lines are under 0.5 mm at this size (orange). Fine lines soften as the ink spreads over the years.`]);
    else items.push(['#5fd39a', 'Every line is at least 0.5 mm wide at this size.']);
    if (r.tightMm2 > 1) items.push(['#0096ff', 'Some gaps between lines are under 0.7 mm (blue) and may fill in over time.']);
    ic.wantIn = null;
    const need = fine ? widthForLines(wIn, r.lineP10Mm) : null;
    if (need && need <= wIn * 4 && need * 2.54 / 100 / k <= 0.9) {
      ic.wantIn = Math.ceil(need * 2) / 2;
      items.push(['', `At about ${inTxt(ic.wantIn)} in wide, nearly every line is 0.5 mm or more.`]);
    } else if (need) {
      // ink already on the skin has its artist, so only the softening is worth saying (QA batch 183)
      const done = state.tattoos.find((x) => x.id === ic.id)?.status === 'existing';
      items.push(['', done ? 'This is fine line work, so expect it to soften with time.' : 'This is fine line work: pick an artist who does fine line, and expect it to soften with time.']);
    }
    const far = distanceText(r.lineP10Mm, r.gapP10Mm); if (far) items.push(['', far.text]);
    const soft = artSharpness(im.naturalWidth, im.naturalHeight, wIn);
    if (soft) { items.push(['', `The artwork file is ${im.naturalWidth} px wide, about ${soft.dpi} dots per inch at this size, so a print or stencil will look soft. A file at least ${soft.wantPx} px wide prints sharp.`]); markTried('sharp'); }
  }
  const list = $('#icList');
  for (const [col, text] of items) { const li = document.createElement('li'), key = document.createElement('span'); key.className = 'key'; if (col) key.style.background = col; else key.style.visibility = 'hidden'; const tx = document.createElement('span'); tx.textContent = text; li.append(key, tx); list.append(li); }
  // ink already on the skin can't be resized, so no button that only says no (2026-12-14 QA)
  const onSkin = state.tattoos.find((x) => x.id === ic.id)?.status === 'existing';
  $('#icResize').hidden = !ic.wantIn || onSkin; if (ic.wantIn) $('#icResize').textContent = `Make it ${inTxt(ic.wantIn)} in wide`;
  $('#icText').textContent = `${name} at ${inTxt(wIn)} in wide, on your skin.`;
  ic.last = { id: t.id, w, h, pxMm, thinShare: r.thinShare, tightMm2: r.tightMm2, lineP10Mm: r.lineP10Mm, gapP10Mm: r.gapP10Mm, colours: r.colours, wantIn: ic.wantIn, items: items.map((i) => i[1]) };
}
function showInkCheck(on) {
  $('#inkCheck').hidden = !on; ic.run++;
  if (!on) { const v = $('#icCanvas'); if (v) v.width = v.height = 0; return; } // nothing kept once it closes (2026-12-03 audit)
  const t = sel(); if (!t) { $('#inkCheck').hidden = true; toast('Select a tattoo first.'); return; }
  markTried('ink-check'); ic.id = t.id; runInkCheck();
}
$('#bInkCheck').addEventListener('click', () => showInkCheck(true));
$('#icClose').addEventListener('click', () => showInkCheck(false));
$('#icResize').addEventListener('click', () => {
  const t = state.tattoos.find((x) => x.id === ic.id); if (!t || !ic.wantIn) return;
  if (t.status === 'existing') { toast('This one is on your skin, so it keeps its size.'); return; }
  snapshot(); t.width = Math.max(0.012, Math.min(0.9, ic.wantIn * 2.54 / 100 * 175 / state.heightCm)); commit();
  toast('Made bigger.', 'Undo', () => { undo(); if (!$('#inkCheck').hidden) runInkCheck(); });
  runInkCheck();
});
// Try it on with the camera: the selected artwork over a live camera view or a photo of your
// own skin. One finger moves it, two size and turn it, Curve wraps it round an arm or a leg,
// and Take photo freezes the picture to save or share. View only: the project never changes.
const tryOn = { id: null, stream: null, facing: 'environment', t: { x: 0, y: 0, s: 1, r: 0 }, baseW: 300, img: null, art: null, curve: 0, frozen: null, frozenMirror: false, pts: new Map(), start: null };
function toView() { return { w: innerWidth, h: innerHeight }; }
function toRenderArt() {
  const t = state.tattoos.find((x) => x.id === tryOn.id); if (!t || !tryOn.img) return;
  const dt = tryOn.dt || t; // a bent tattoo shows bent, as it is drawn on the body
  tryOn.art = curvedArt(tryOn.img, { flipX: !!dt.flip, flipY: !dt.imageTopDown, curve: tryOn.curve, into: tryOn.art }); // the same canvas redrawn, not a new one each slider step (2026-12-03 audit)
  const c = $('#toArt'); c.width = tryOn.art.width; c.height = tryOn.art.height; c.getContext('2d').drawImage(tryOn.art, 0, 0);
  c.style.opacity = String(t.opacity ?? 0.92); toPlace();
}
function toPlace() {
  const c = $('#toArt'), a = tryOn.art; if (!a) return;
  const w = tryOn.baseW * tryOn.t.s, h = w * a.height / a.width;
  c.style.width = w + 'px'; c.style.height = h + 'px';
  c.style.transform = `translate(${tryOn.t.x - w / 2}px,${tryOn.t.y - h / 2}px) rotate(${tryOn.t.r}rad)`;
}
function toStopCamera() { if (tryOn.stream) { for (const tr of tryOn.stream.getTracks()) tr.stop(); tryOn.stream = null; } $('#toVideo').srcObject = null; }
async function toStartCamera() {
  toStopCamera(); const v = $('#toVideo');
  if (!navigator.mediaDevices?.getUserMedia) { toNoCamera(); return; }
  try {
    tryOn.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: tryOn.facing, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    if ($('#tryOn').hidden) { toStopCamera(); return; }
    v.srcObject = tryOn.stream; v.classList.toggle('mirror', tryOn.facing === 'user'); v.hidden = false; await v.play().catch(() => {});
    $('#toText').textContent = toLabel();
  } catch (_) { toNoCamera(); }
}
function toNoCamera() { $('#toVideo').hidden = true; $('#toSnap').disabled = true; $('#toSwitch').disabled = true; $('#toText').textContent = 'The camera is not available here. Use a photo of your skin instead.'; }
function toLabel() { const t0 = state.tattoos.find((x) => x.id === tryOn.id); if (!t0) return ''; const t = tryOn.dt || t0, { w, h } = inchesOf(t); return `${t.name}: ${w.toFixed(1)} × ${h.toFixed(1)} in on the body. Move it with one finger, size and turn it with two.`; }
async function openTryOn() {
  const t = sel(); if (!t) return; markTried('try-on');
  tryOn.id = t.id; tryOn.dt = null; tryOn.img = await loadImg(t.img); if (!tryOn.img) { toast('This artwork could not be opened.'); return; }
  if (warpOf(t)) { const d = asDrawn(t, 1024); if (d.im) { tryOn.img = d.im; tryOn.dt = d.t; markTried('tryOnBent'); } }
  const v = toView(); tryOn.baseW = Math.min(v.w, v.h) * 0.42; tryOn.t = { x: v.w / 2, y: v.h * 0.45, s: 1, r: 0 }; tryOn.view = v;
  tryOn.curve = 0; $('#rToCurve').value = 0; tryOn.frozen = null; tryOn.pts.clear();
  $('#tryOn').hidden = false; $('#toPhoto').hidden = true; $('#toLive').hidden = false; $('#toDone').hidden = true; $('#toSnap').disabled = false; $('#toSwitch').disabled = false;
  $('#toText').textContent = toLabel(); toRenderArt(); toStartCamera();
}
function closeTryOn() {
  toStopCamera(); $('#tryOn').hidden = true; tryOn.pts.clear();
  // its pictures are let go when it closes (2026-12-03 audit)
  if (tryOn.art) { if (tryOn.img) forgetCurvedArt(tryOn.img); tryOn.art.width = tryOn.art.height = 0; tryOn.art = null; }
  tryOn.frozen = null;
}
function toFreeze(src, w, h, mirror) {
  tryOn.frozen = { src, w, h }; tryOn.frozenMirror = mirror;
  toStopCamera(); $('#toVideo').hidden = true;
  const p = $('#toPhoto'); p.hidden = false; p.style.transform = mirror ? 'scaleX(-1)' : '';
  $('#toLive').hidden = true; $('#toDone').hidden = false;
  $('#toText').textContent = 'Adjust it on the photo, then save or share the picture.';
}
$('#bTryOn').addEventListener('click', openTryOn);
$('#toClose').addEventListener('click', closeTryOn);
$('#toSwitch').addEventListener('click', () => { tryOn.facing = tryOn.facing === 'user' ? 'environment' : 'user'; toStartCamera(); });
$('#toSnap').addEventListener('click', () => {
  const v = $('#toVideo'); if (!v.videoWidth) return;
  const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
  $('#toPhoto').src = c.toDataURL('image/jpeg', 0.92); toFreeze(c, c.width, c.height, tryOn.facing === 'user');
});
$('#toPhotoBtn').addEventListener('click', () => $('#toFile').click());
$('#toFile').addEventListener('change', async (e) => {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
  const url = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(f); });
  if (!url) { toast('That photo could not be opened.'); return; }
  const im = new Image(); im.onload = () => { $('#toPhoto').src = url; toFreeze(im, im.naturalWidth, im.naturalHeight, false); }; im.onerror = () => toast('That photo could not be opened.'); im.src = url;
});
$('#toRetake').addEventListener('click', () => { tryOn.frozen = null; $('#toPhoto').hidden = true; $('#toLive').hidden = false; $('#toDone').hidden = true; $('#toSnap').disabled = false; $('#toSwitch').disabled = false; $('#toText').textContent = toLabel(); toStartCamera(); });
$('#toShare').addEventListener('click', async () => {
  const f = tryOn.frozen, t = state.tattoos.find((x) => x.id === tryOn.id); if (!f || !tryOn.art || !t) return;
  const v = toView(), c = compose(f.src, f.w, f.h, { mirror: tryOn.frozenMirror, art: tryOn.art, t: tryOn.t, baseW: tryOn.baseW, alpha: t.opacity ?? 0.92, viewW: v.w, viewH: v.h });
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.92)); c.width = c.height = 0;
  if (!blob) { toast('The picture could not be made.'); return; }
  const r = await shareOrDownload(`${(t.name || 'tattoo').replace(/[^\w -]+/g, '').trim() || 'tattoo'} try-on.jpg`, blob);
  if (r === 'downloaded') toast('Picture saved.');
});
$('#rToCurve').addEventListener('input', () => { tryOn.curve = +$('#rToCurve').value / 100; toRenderArt(); });
{
  const surf = $('#tryOn'), pt = (e) => ({ x: e.clientX, y: e.clientY });
  const begin = () => { const p = [...tryOn.pts.values()]; tryOn.start = { t: { ...tryOn.t }, a: { ...p[0] }, b: p[1] ? { ...p[1] } : null }; };
  surf.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#toTop,#toBar') || tryOn.pts.size >= 2) return;
    tryOn.pts.set(e.pointerId, pt(e)); try { surf.setPointerCapture(e.pointerId); } catch (_) { /* synthetic */ } begin();
  });
  surf.addEventListener('pointermove', (e) => {
    if (!tryOn.pts.has(e.pointerId) || !tryOn.start) return; tryOn.pts.set(e.pointerId, pt(e));
    const p = [...tryOn.pts.values()], s = tryOn.start;
    if (p.length >= 2 && s.b) tryOn.t = pinch(s.t, s.a, s.b, p[0], p[1]);
    else tryOn.t = { ...s.t, x: s.t.x + p[0].x - s.a.x, y: s.t.y + p[0].y - s.a.y };
    tryOn.t.s = Math.max(0.15, Math.min(6, tryOn.t.s)); toPlace();
  });
  const end = (e) => { if (!tryOn.pts.delete(e.pointerId)) return; if (tryOn.pts.size) begin(); else tryOn.start = null; };
  surf.addEventListener('pointerup', end); surf.addEventListener('pointercancel', end);
}
// The iPad turning: on a photo (or the frozen frame) the artwork stays on the same skin, since the
// picture fills the screen the same way at any size; over the live camera it keeps its place on the
// screen in proportion. Either way its middle stays on screen.
function toReflow() {
  if ($('#tryOn').hidden) return;
  const nv = toView(), ov = tryOn.view || nv, ph = $('#toPhoto');
  if (ov.w !== nv.w || ov.h !== nv.h) {
    // from where it truly was, not where it was held on screen, so a second turn puts it back
    const t = tryOn.tFree && tryOn.tShown === tryOn.t ? tryOn.tFree : tryOn.t; let x, y, k;
    if (!ph.hidden && ph.naturalWidth) {
      const bw = ph.naturalWidth, bh = ph.naturalHeight, so = Math.max(ov.w / bw, ov.h / bh), sn = Math.max(nv.w / bw, nv.h / bh);
      x = (nv.w - bw * sn) / 2 + (t.x - (ov.w - bw * so) / 2) / so * sn; y = (nv.h - bh * sn) / 2 + (t.y - (ov.h - bh * so) / 2) / so * sn; k = sn / so;
    } else { x = t.x * nv.w / ov.w; y = t.y * nv.h / ov.h; k = Math.min(nv.w, nv.h) / Math.min(ov.w, ov.h); }
    tryOn.tFree = { ...t, x, y }; tryOn.t = tryOn.tShown = { ...t, x: Math.min(nv.w - 24, Math.max(24, x)), y: Math.min(nv.h - 24, Math.max(24, y)) }; tryOn.baseW *= k;
  }
  tryOn.view = nv; toPlace();
}
addEventListener('resize', () => requestAnimationFrame(toReflow));
document.addEventListener('visibilitychange', () => { if (document.hidden && tryOn.stream) toStopCamera(); else if (!document.hidden && !$('#tryOn').hidden && !tryOn.frozen) toStartCamera(); });
// Where Duplicate puts the copy: beside the original on the same skin, to its right, then left,
// above or below, nearer if need be. A straight ray from just past the side of an arm or leg used to
// miss the limb, so the copy landed exactly on top of the original and nothing seemed to happen.
// A copy goes into the list right under the tattoo it came from, as Layers' own Duplicate does,
// not to the bottom of the list where it is hard to find among many layers.
// and its line is brought into view when Layers is open (it is not opened for this)
function showCopyLine(c) { if (layersDock && layersDock.isOpen()) layersDock.reveal(c.id); }
function underIt(t, c) { const i = state.tattoos.indexOf(t); state.tattoos.splice(i < 0 ? state.tattoos.length : i + 1, 0, c); markTried('copyUnder'); if (state.tattoos.length >= 20) markTried('dupQuick'); }
function besideOnSkin(t) {
  const f = frameOf(t), o = new V3(...t.pos), w = t.width, hgt = t.width / (t.aspect || 1);
  for (const k of [0.6, 0.4, 0.25]) for (const [d, size] of [[f.right, w], [f.right.clone().negate(), w], [f.up, hgt], [f.up.clone().negate(), hgt]]) {
    const target = o.clone().addScaledVector(d, size * k), hit = surfaceAt(target.clone().addScaledVector(f.n, 0.05), f.n.clone().negate());
    if (hit && new V3(...hit.normal).dot(f.n) > 0.5 && new V3(...hit.pos).distanceTo(target) < size * k * 0.5 + 0.01 && new V3(...hit.pos).distanceTo(o) > size * k * 0.5) return hit;
  }
  return null;
}
$('#bDup').addEventListener('click', () => { const t = sel(); if (!t) return; snapshot(); const h = besideOnSkin(t); const c = { ...structuredClone(t), id: uid(), name: copyName(state, t.name || 'Tattoo'), locked: false, pos: h ? h.pos : [...t.pos], normal: h ? h.normal : [...t.normal] };
  // a new piece beside the original: its own approval and its own layer for Procreate's bring back
  // (so a changed layer never takes it away), and a copy of ink already on you is a plan you can move
  delete c.review; delete c.fromLayer; if (c.status === 'existing') { c.status = 'planned'; delete c.made; markTried('dupPlan'); }
  underIt(t, c); selectedId = c.id; commit(); showCopyLine(c); });
// Remove always works, locked or already on me too: it is one undo step, and nothing on the body should be stuck
$('#bDelTop').addEventListener('click', () => $('#bDel').click());
$('#bDel').addEventListener('click', () => { const t = sel(); if (!t) return; snapshot(); state.tattoos = state.tattoos.filter((x) => x.id !== t.id); if (t.group) dropEmptyGroups(state, new Set([t.group])); selectedId = null; commit(); toast(`Removed ${t.name}`, 'Undo', undo); });
function setWidthInches(value) {
 const t = sel(); if (!t || !Number.isFinite(value) || value <= 0) return;
 // a bent tattoo is sized so the box it fills on the skin is that wide, matching the size under its name
 const bw = shownSize(t).width / t.width || 1; if (bw !== 1) markTried('sizesBent');
 const nw = Math.max(.012, Math.min(.9, value / bw * 2.54 / 100 * 175 / state.heightCm));
 if (Math.abs(nw - t.width) < 1e-9) { $('#exactWidth').value = (shownSize(t).width * state.heightCm / 175 * 100 / 2.54).toFixed(2); return; } // already that wide (a second tap on 2 in, the same width typed): no step, Redo kept (QA batch 78)
 snapshot(); t.width = nw; commit();
}
$('#exactWidth').addEventListener('change', () => setWidthInches(+$('#exactWidth').value));
document.querySelectorAll('[data-inch]').forEach(b => b.addEventListener('click',()=>setWidthInches(+b.dataset.inch)));
// 2 mm to line a piece up, 1 cm to get it somewhere (someone placing it by buttons alone)
let nudgeMm = 2;
$('#nudgeStep').addEventListener('click', () => {
  nudgeMm = nudgeMm === 2 ? 10 : 2; const w = nudgeMm === 2 ? '2 mm' : '1 cm'; $('#nudgeStep').textContent = 'Step: ' + w; markTried('nudgeStep');
  document.querySelectorAll('[data-nudge]').forEach((b) => b.setAttribute('aria-label', `Nudge ${b.textContent.toLowerCase()} ${w}`));
});
document.querySelectorAll('[data-nudge]').forEach(b => b.addEventListener('click',()=>{
 const t=sel(); if(!t) return; const [x,y]=b.dataset.nudge.split(',').map((n)=>n*nudgeMm/2), f=frameOf(t);
 const p=new V3(...t.pos).addScaledVector(f.right,x*.002*175/state.heightCm).addScaledVector(f.up,y*.002*175/state.heightCm).addScaledVector(f.n,.03);
 const h=surfaceAt(p,f.n.clone().negate()); if(!h) { toast('It can\'t go further that way.'); return; } snapshot();t.pos=h.pos;t.normal=h.normal;commit();
}));
// With a keyboard (an iPad keyboard case): the arrows move the selected tattoo along the skin the
// way they point on screen (Shift for bigger steps), [ and ] turn it, - and = size it, Cmd+D
// duplicates and Delete removes it. Presses of one kind close together are one undo step, and
// nothing happens while typing in a field.
let keyAt = 0, keyKind = '';
function keyStep(kind) { const now = performance.now(); if (now - keyAt > 800 || keyKind !== kind) snapshot(); keyAt = now; keyKind = kind; }
function keyMove(t, dx, dy) {
  const n = new V3(...t.normal).normalize(), e = camera.matrixWorld.elements;
  const right = new V3(e[0], e[1], e[2]), up = new V3(e[4], e[5], e[6]);
  const dir = right.multiplyScalar(dx).add(up.multiplyScalar(dy)); dir.addScaledVector(n, -dir.dot(n));
  if (dir.lengthSq() < 1e-12) return false;
  dir.normalize().multiplyScalar(Math.hypot(dx, dy) * 0.002 * 175 / state.heightCm);
  const h = surfaceAt(new V3(...t.pos).add(dir).addScaledVector(n, 0.03), n.clone().negate()); if (!h) return false;
  keyStep('move'); t.pos = h.pos; t.normal = h.normal; commit(); return true;
}
// the ? key's list (2026-12-01 QA: it left out / and Cmd+K for Find any tool, said only the arrows take
// Shift, and was gone in 5 seconds, too soon to read)
const KEYS_HELP = 'Keys: / or Cmd+K finds any tool, Cmd+Z undoes, Shift+Cmd+Z redoes, and Escape puts the tool in use away, then lets the tattoo go. With a tattoo selected, the arrows move it, [ and ] turn it, - and = size it (hold Shift for bigger steps), Cmd+D duplicates it and Delete removes it.';
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.defaultPrevented || modalUp()) return;
  const tgt = e.target; if (tgt && tgt.closest && tgt.closest('input,textarea,select,[contenteditable],ink-slider')) return;
  // a held Cmd+V or Cmd+D repeats about 30 times a second once held past half a second, and each repeat
  // pasted or duplicated again: a press a little long gave two or three copies stacked on one spot.
  // Only the first press counts (QA batch 74). Cmd+Z still repeats, Procreate's way of undoing a run.
  if (e.repeat && (e.metaKey || e.ctrlKey) && /^[vd]$/i.test(e.key)) { e.preventDefault(); return; }
  // ? lists the keys
  if (e.key === '?' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); toast(KEYS_HELP, null, null, 12000); markTried('keys'); return; }
  const t = sel(); if (!t || commentOnly) return;
  const k = e.key, mod = e.metaKey || e.ctrlKey, big = e.shiftKey ? 5 : 1;
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  let used = true;
  if (mod && k.toLowerCase() === 'd') $('#bDup').click();
  else if (mod) used = false;
  else if (k === 'Delete' || k === 'Backspace') $('#bDel').click();
  else if (arrows[k] || k === '[' || k === ']' || k === '{' || k === '}' || k === '-' || k === '_' || k === '=' || k === '+') {
    if (arrows[k]) keyMove(t, arrows[k][0] * big, arrows[k][1] * big);
    else if ('[]{}'.includes(k) && warpPanel && warpPanel.liqOn && warpPanel.liqOn()) warpPanel.liqSizeStep(']}'.includes(k)); // with Liquify up, [ and ] size the brush, Clean up's way (QA batch 190)
    else if ('[]{}'.includes(k)) { keyStep('turn'); t.rot = wrapAngle((t.rot || 0) + ('[{'.includes(k) ? -1 : 1) * (e.shiftKey ? 15 : 5) * Math.PI / 180); commit(); }
    else { const f = '-_'.includes(k) ? 1 / (e.shiftKey ? 1.2 : 1.05) : (e.shiftKey ? 1.2 : 1.05), nw = Math.min(0.9, Math.max(0.012, t.width * f)); if (Math.abs(nw - t.width) > 1e-9) { keyStep('size'); t.width = nw; commit(); } } // already at the smallest or biggest size: no step, Redo kept (QA batch 79)
  } else used = false;
  if (used) { e.preventDefault(); markTried('keys'); }
});
$('#resetTransform').addEventListener('click',()=>{const t=sel();if(!t)return;if(!t.rot&&!t.wrap&&!t.bend&&!t.taper)return;/* nothing to reset: no step, Redo kept (QA batch 79) */snapshot();t.rot=0;t.wrap=0;t.bend=0;t.taper=0;commit();});
// what the edge of a tattoo's picture looks like (see edgeKind): read from a small copy of it
function backgroundOf(t) {
  const im = imgEls[t.img]; if (!im || !im.naturalWidth) return 'clear';
  const k = Math.min(1, 200 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
  try { return edgeKind(g.getImageData(0, 0, w, h).data, w, h); } catch { return 'clear'; }
}
// A screen that opens after a moment (Clean up, Projects, Planning...) opens once: a second tap while the
// first is still opening, or while it is open, does nothing (2026-11-21 QA: two quick taps opened two
// Clean up workspaces one over the other).
function runOnce(key, fn) { const m = runOnce.busy || (runOnce.busy = new Map()); if (m.has(key)) return m.get(key); const pr = Promise.resolve().then(fn).finally(() => m.delete(key)); m.set(key, pr); return pr; }
function oneAtATime(fn) { return (...a) => runOnce(fn, () => fn(...a)); }
// After the page was closed in the middle of a Clean up (the iPad does that to save memory), say the
// edits are kept and open them again with one tap. Only for a tattoo whose picture is still the one
// it was opened on; a draft whose tattoo has a newer picture is out of date and goes.
async function offerKeptCleanup(tries = 0) {
  if (!$('#toast').hidden && tries < 12) { setTimeout(() => offerKeptCleanup(tries + 1), 5000); return; } // after a note already showing, never over it
  const d = await readDraft(); if (!d) return;
  const t = state.tattoos.find((q) => q.id === d.tattooId);
  if (!t) { if (Date.now() - d.at > 14 * 24 * 3600 * 1000) clearDraft(); return; } // perhaps in another project: kept for when that one opens
  if (!draftFits(d, t)) { clearDraft(); return; }
  const name = (t.name || '').trim();
  toast(`Your Clean up of ${name || 'this tattoo'} was closed part way. Your edits are kept.`, 'Open it', () => { select(t.id, true); cleanupSelected(); }, 15000);
}
function cleanupSelected(linked = false) { return runOnce('cleanup', () => cleanupSelectedNow(linked)); }
async function cleanupSelectedNow(linked=false) {
  const t = sel(); if (!t) return;
  cancelGesture();
  const id = t.id, prior = t.img;
  const art = state.artworks?.[t.artworkId];
  const source = art?.source || prior;
  const linkedCount = t.artworkId ? state.tattoos.filter(x => x.artworkId === t.artworkId).length : 1;
  markTried('cleanupStudio'); if (crowd > CROWD) markTried('cleanupLight');
  // Clean up takes the whole screen and its own pictures: the caches made for the body view go first, so
  // its memory comes on top of less (2026-12-03, Jake: still closing while cleaning up a new tattoo)
  warpSrcCache.clear(); for (const a of warpArtCache.values()) if (a && a.canvas) a.canvas.width = a.canvas.height = 0; warpArtCache.clear(); inkPixels = new WeakMap(); try { releaseDecoded(true); } catch (e) { /* only a tidy-up */ }
  // a Clean up of this picture that the iPad closed part way comes back as it was (src/cleanup-draft.js)
  const kept = await readDraft(), draft = draftFits(kept, t) ? kept : null;
  if (draft) markTried('cleanupKept');
  // Clean up keeps its own draft on the device, so it is given the pictures as data URLs, never blob: URLs
  let srcData, priorData; try { priorData = await dataOf(images[prior]); srcData = images[source] ? await dataOf(images[source]) : priorData; } catch (e) { toast('That picture could not be read back. Nothing changed.'); return; }
  const result = await editArtwork(srcData, priorData, await fullSession(art?.cleanupSession, (k) => dataOf(images[k]).catch(() => null)), { linkedCount, linked, widthInches: inchesOf(t).w, draft, keep: { tattooId: id, img: prior, name: t.name || '' } });
  if (!result) return;
  if (result.used?.includes('select')) markTried('cleanupSelect');
  if (result.used?.includes('move')) markTried('cleanupMove');
  // the Photoshop-style tools tick themselves in New to try when they are used
  for (const [use, id] of [['wand', 'cleanupWand'], ['refine', 'cleanupWand'], ['background', 'cleanupBackground'], ['adjust', 'cleanupAdjust'], ['clone', 'cleanupClone'], ['history', 'cleanupHistory'], ['erase', 'cleanupBrushes'], ['restore', 'cleanupBrushes'], ['image', 'cleanupImage'], ['liquify', 'liquifyCleanup'], ['reshape', 'cleanupReshape'], ['oval', 'cleanupOval']]) if (result.used?.includes(use)) markTried(id);
  if (typeof result.linked === 'boolean') linked = result.linked;
  const current = state.tattoos.find(x => x.id === id);
  if (!current || current.img !== prior) { clearDraft(); toast('The artwork changed while cleanup was open. Nothing was replaced.'); return; }
  const key = uid(); images[key] = result.dataUrl;
  if(!await loadImg(key)){delete images[key];toast('The cleaned image could not be opened. Nothing changed.');return;}
  snapshot();
  const was=new Map(state.tattoos.map(q=>[q.id,q]));
  const revision=applyArtworkRevision(state,id,key,result.aspect,{linked,session:result.session?storedSession(result.session,putPicture):null,settings:result.settings});
  state=revision.nextState;
  for(const cid of revision.changedIds){const q=state.tattoos.find(x=>x.id===cid);keepVersion(was.get(cid),q);
    // the picture grew, was cropped or was trimmed to its ink: the tattoo's box changes with it, so every piece
    // keeps its real size and its place on the skin
    if(q)keepInkInPlace(q,was.get(cid),result);}
  if(revision.artworkId)state.artworks[revision.artworkId].cleanup=result.settings || {};
  commit(); flushSave().finally(() => { if (!dirty) clearDraft(); }); // the kept draft goes once the cleaned picture is safely saved
  toast(`${revision.changedIds.length>1?`Artwork cleaned up on ${revision.changedIds.length} copies.`:'Artwork cleaned up.'} Original kept.${revision.skippedIds.length?' Locked copies unchanged.':''}`, 'Undo', undo);
}
// After a cleanup the picture may be bigger or smaller than before and its middle elsewhere (shares of the old
// width and height, right and down in the picture). Resize the tattoo by the same share and slide it along
// the skin by the same amount, so the ink stays exactly where and how big it was.
function keepInkInPlace(q, before, result) {
  if (!before) return;
  const k = result.widthScale > 0 && Number.isFinite(result.widthScale) ? result.widthScale : 1;
  const sx = Number(result.shift?.x) || 0, sy = Number(result.shift?.y) || 0;
  q.width = Math.min(0.9, Math.max(0.004, before.width * k));
  // a bent or warped piece keeps its shape: the warp is moved into the new picture's frame
  if (q.warp && (k !== 1 || sx || sy) && before.aspect > 0 && q.aspect > 0) {
    const hk = k * before.aspect / q.aspect, cy = before.imageTopDown === false ? 0.5 - sy : 0.5 + sy;
    q.warp = reframeWarp(q.warp, [0.5 + sx - k / 2, cy - hk / 2, k, hk]);
    markTried('warpTrim');
  }
  if (!sx && !sy) return;
  // right and up on the skin, in metres-like body units, from the old picture's size and how it is shown
  const right = sx * before.width * (before.flip ? -1 : 1), up = -sy * (before.width / before.aspect) * (before.imageTopDown ? 1 : -1);
  slideOnSkin(q, right, up);
}
// Move a tattoo along the skin in its own directions, a few millimetres at a time so it follows the curve.
function slideOnSkin(t, right, up) {
  const dist = Math.hypot(right, up); if (!(dist > 1e-6)) return;
  const steps = Math.min(200, Math.max(1, Math.ceil(dist / 0.004)));
  for (let i = 0; i < steps; i++) {
    const f = frameOf(t), d = f.right.multiplyScalar(right / steps).add(f.up.multiplyScalar(up / steps));
    const h = surfaceAt(new V3(...t.pos).add(d).addScaledVector(f.n, 0.03), f.n.clone().negate()); if (!h) return;
    t.pos = h.pos; t.normal = h.normal;
  }
}
// Where the ink sits in a tattoo's picture, as shares of its width and height, read from a small copy.
const inkBoxCache = new Map();
function inkShareOf(t) {
  if (inkBoxCache.has(t.img)) return inkBoxCache.get(t.img);
  const im = imgEls[t.img]; if (!im || !im.naturalWidth) return null;
  const k = Math.min(1, 320 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
  let b = null; try { b = inkBounds(g.getImageData(0, 0, w, h).data, w, h); } catch { /* unreadable */ }
  c.width = c.height = 0; // let the iPad have the memory back now, not when it next tidies up
  // a box within a pixel of the edge on the small copy counts as the edge
  const share = b ? { x: b.x / w, y: b.y / h, w: Math.min(1, (b.w + 1) / w), h: Math.min(1, (b.h + 1) / h) } : null;
  inkBoxCache.set(t.img, share); return share;
}
// Trim a tattoo's picture to its ink, keeping the ink exactly where and how big it is on the skin (and on
// linked copies), one undo step. The earlier picture is kept as a version.
async function trimSelectedToInk() {
  const t = sel(); if (!t || t.locked || commentOnly) return;
  const im = imgEls[t.img]; if (!im || !im.naturalWidth) { toast('Getting the artwork ready. Tap Trim to the ink again.'); loadImg(t.img); return; }
  const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const b = inkBounds(g.getImageData(0, 0, W, H).data, W, H);
  if (!b) { toast('There is no ink in this picture to trim to.'); return; }
  if (b.x === 0 && b.y === 0 && b.w === W && b.h === H) { $('#trimRow').hidden = true; toast('Already trimmed to the ink.'); return; }
  const out = document.createElement('canvas'); out.width = b.w; out.height = b.h; out.getContext('2d').drawImage(c, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
  const id = t.id, prior = t.img, key = uid(); images[key] = out.toDataURL('image/png');
  if (!await loadImg(key)) { delete images[key]; toast('The trimmed picture could not be opened. Nothing changed.'); return; }
  const current = state.tattoos.find((x) => x.id === id); if (!current || current.img !== prior) { delete images[key]; return; }
  snapshot();
  const was = new Map(state.tattoos.map((q) => [q.id, q]));
  const revision = applyArtworkRevision(state, id, key, b.w / b.h, { linked: true });
  state = revision.nextState;
  const how = { widthScale: b.w / W, shift: { x: (b.x + b.w / 2 - W / 2) / W, y: (b.y + b.h / 2 - H / 2) / H } };
  for (const cid of revision.changedIds) { const q = state.tattoos.find((x) => x.id === cid); keepVersion(was.get(cid), q); if (q) keepInkInPlace(q, was.get(cid), how); }
  commit(); markTried('trimInk');
  const s = inchesOf(state.tattoos.find((x) => x.id === id) || t);
  toast(`Trimmed to the ink: ${s.w.toFixed(1)} × ${s.h.toFixed(1)} in. Original kept.${revision.skippedIds.length ? ' Locked copies unchanged.' : ''}`, 'Undo', undo);
}
$('#bTrimInk').addEventListener('click', () => trimSelectedToInk().catch((e) => toast(couldNot('trim the picture', e))));

/* ---------- Select a piece on the skin (Bend and warp > Select, src/skin-piece.js) ---------- */
// A loop drawn on the body round part of the selected tattoo lifts that part of its artwork onto its own
// layer, exactly where it was, so it moves, bends and liquifies on its own; Cut it out takes it out of
// the tattoo, Copy it leaves the tattoo whole. One undo step. Nothing new is stored.
let pick = null; // the loop under way: { pts: screen points, id }
// A screen point as a point of the tattoo's warp frame (warpSpot the other way): read off the ink's own
// surface where the finger is over it, else carried on from the nearest point that was, flat.
function frameOfScreen(t, x, y) {
  const d = decals[t.id], h = hitBody(x, y); if (!d || !h) return null;
  ray.setFromCamera(ndc(x, y), camera);
  const q = poseView.withPosed(() => ray.intersectObject(d.mesh, false), [d.mesh]).find((q) => Math.abs(q.distance - h.distance) < 0.012);
  if (!q || !q.uv) return null;
  const box = d.mesh.geometry.userData.box || warpBoxOf(t) || [0, 0, 1, 1], span = 1 - 2 * UV_MARGIN;
  const X = box[0] + (q.uv.x - UV_MARGIN) / span * (box[2] - box[0]), Y = box[1] + (q.uv.y - UV_MARGIN) / span * (box[3] - box[1]);
  return [t.flip ? 1 - X : X, Y];
}
function loopToFrame(t, pts) {
  const got = pts.map(([x, y]) => frameOfScreen(t, x, y)), n = pts.length;
  // with nothing of the loop on the ink itself, it is read flat from the middle of the tattoo
  let anchor = null;
  if (!got.some(Boolean)) { const c = warpSpot(t, 0.5, 0.5); if (!c) return null; anchor = { s: [c.x, c.y], f: [0.5, 0.5] }; }
  const jac = new Map(), out = [];
  for (let i = 0; i < n; i++) {
    if (got[i]) { out.push(got[i]); continue; }
    let a = anchor;
    if (!a) { let k = -1; for (let r = 1; r < n && k < 0; r++) { if (got[(i - r + n) % n]) k = (i - r + n) % n; else if (got[(i + r) % n]) k = (i + r) % n; } if (k < 0) return null; a = { s: pts[k], f: got[k] }; }
    const key = a.f.join(','); let J = jac.get(key); if (!J) jac.set(key, J = warpJac(t, a.f[0], a.f[1]));
    const det = J[0][0] * J[1][1] - J[0][1] * J[1][0]; if (!(Math.abs(det) > 1e-6)) return null;
    const dx = pts[i][0] - a.s[0], dy = pts[i][1] - a.s[1];
    out.push([a.f[0] + (J[1][1] * dx - J[0][1] * dy) / det, a.f[1] + (-J[1][0] * dx + J[0][0] * dy) / det]);
  }
  return out;
}
function drawPickLoop(closed = false) {
  const svg = $('#pickLoop'); if (!pick) { svg.setAttribute('hidden', ''); return; } // an svg has no .hidden
  const vp = viewportBox(), d = pick.pts.map(([x, y], i) => (i ? 'L' : 'M') + ((x - vp.left) / vp.k).toFixed(1) + ' ' + ((y - vp.top) / vp.k).toFixed(1)).join('') + (closed ? 'Z' : '');
  for (const p of svg.querySelectorAll('path')) p.setAttribute('d', d);
  svg.classList.toggle('closed', closed); svg.removeAttribute('hidden');
}
function pickDown(e) { const t = sel(); if (!t) return false; pick = { id: t.id, pts: [[e.clientX, e.clientY]] }; drawPickLoop(); return true; }
function pickMove(e) {
  if (!pick) return; const l = pick.pts[pick.pts.length - 1];
  if (Math.hypot(e.clientX - l[0], e.clientY - l[1]) < 3) return;
  if (pick.pts.length < 4000) pick.pts.push([e.clientX, e.clientY]); drawPickLoop();
}
function pickEnd(keep) {
  const p = pick; pick = null; if (!p) return;
  if (!keep) { drawPickLoop(); return; }
  if (p.pts.length < 6 || loopArea(p.pts) < 400) { drawPickLoop(); toast('Draw a loop all the way around the part you want on its own layer.'); return; }
  pick = p; drawPickLoop(true); pick = null;
  const t = state.tattoos.find((q) => q.id === p.id);
  const frame = t && loopToFrame(t, p.pts);
  setTimeout(() => { if (!pick) $('#pickLoop').setAttribute('hidden', ''); }, 500);
  if (!frame) { toast('That loop missed the tattoo. Draw it around part of the tattoo on the skin.'); return; }
  liftPiece(p.id, frame, warpPanel.pickHow() === 'copy').catch((e) => toast(couldNot('lift the piece', e)));
}
async function liftPiece(id, loop, copy = false) {
  const t = state.tattoos.find((q) => q.id === id); if (!t || commentOnly) return false;
  if (t.status === 'existing') { toast('Ink already on your skin stays whole. Mark it Planned to lift a piece of it.'); return false; }
  if (t.locked || cannotMove(t)) { toast(`${t.name || 'This tattoo'} is locked. Unlock it to lift a piece of it.`); return false; }
  const im = imgEls[t.img] || await loadImg(t.img); if (!im || !im.naturalWidth) { toast('Getting the artwork ready. Draw the loop again.'); return false; }
  const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const prior = t.img, data = g.getImageData(0, 0, W, H).data;
  const mask = pieceMask(loop, { W, H, warp: warpOf(t), flipY: t.imageTopDown === false });
  const sp = splitPixels(data, mask, copy);
  if (sp.inkIn < 12) { c.width = c.height = 0; toast('There is no ink inside that loop. Draw it around part of the tattoo.'); return false; }
  if (!copy && sp.inkOut < 12) { c.width = c.height = 0; toast('That loop takes in the whole tattoo. Draw round just the part you want on its own, or pick Copy it.'); return false; }
  const b = inkBounds(sp.piece, W, H);
  const pc = document.createElement('canvas'); pc.width = b.w; pc.height = b.h;
  const full = new ImageData(sp.piece, W, H); g.putImageData(full, 0, 0); pc.getContext('2d').drawImage(c, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
  const kp = uid(); images[kp] = pc.toDataURL('image/png'); pc.width = pc.height = 0;
  let kr = null; if (!copy) { g.putImageData(new ImageData(sp.rest, W, H), 0, 0); kr = uid(); images[kr] = c.toDataURL('image/png'); }
  c.width = c.height = 0;
  const okP = await loadImg(kp), okR = !kr || await loadImg(kr);
  const now = state.tattoos.find((q) => q.id === id);
  if (!okP || !okR || !now || now.img !== prior) { delete images[kp]; if (kr) delete images[kr]; if (!okP || !okR) toast('The piece could not be made. Nothing changed.'); return false; }
  snapshot();
  if (kr) { const was = now, rev = applyArtworkRevision(state, id, kr, now.aspect, { linked: false }); state = rev.nextState; keepVersion(was, state.tattoos.find((q) => q.id === id)); }
  const names = state.tattoos.map((q) => q.name), d = duplicateTattoo(state, id, uid()); if (!d) { commit(); return false; }
  d.name = pieceName(names, now.name || 'Tattoo'); delete d.versions; delete d.vName;
  const before = structuredClone(d), rev = applyArtworkRevision(state, d.id, kp, b.w / b.h, { linked: false }); state = rev.nextState;
  const q = state.tattoos.find((x) => x.id === d.id);
  if (q) keepInkInPlace(q, before, { widthScale: b.w / W, shift: { x: (b.x + b.w / 2 - W / 2) / W, y: (b.y + b.h / 2 - H / 2) / H } });
  selectedId = d.id; commit(); markTried('liftPiece');
  if (warpPanel.isOpen()) warpPanel.setMode('warp');
  toast(copy ? `Copied that part as ${d.name}, on its own layer in the same place. Drag it, bend it or liquify it.` : `Lifted that part out as ${d.name}, on its own layer in the same place. Drag it, bend it or liquify it.`, 'Undo', undo);
  return true;
}
/* ---------- Layers like Procreate's: duplicate, delete and merge from the Layers panel (src/layer-ops.js) ---------- */
// Duplicate one tattoo or several picked ones: exact copies in the same places, one undo step
function duplicateLayer(id) {
  const ids = (Array.isArray(id) ? id : [id]).filter((x) => state.tattoos.some((t) => t.id === x)); if (!ids.length || commentOnly) return null;
  const first = state.tattoos.find((x) => x.id === ids[0]);
  snapshot(); let c = null; const made = [];
  for (const x of ids) { const d = duplicateTattoo(state, x, uid()); if (!d) continue; made.push(d); if (decalWasSleeve.has(x)) decalWasSleeve.set(d.id, decalWasSleeve.get(x)); }
  c = made[0]; if (made.length === 1) selectedId = c.id; commit(); markTried(ids.length > 1 ? 'layerSelect' : 'layerSwipe');
  toast(made.length === 1 ? `Duplicated ${first.name || 'the tattoo'} in the same place.` : `Duplicated ${made.length} tattoos in the same places.`, 'Undo', undo); return c;
}
function removeLayers(ids) {
  if (commentOnly) return; const gone = new Set(ids), list = state.tattoos.filter((t) => gone.has(t.id)); if (!list.length) return;
  snapshot(); state.tattoos = state.tattoos.filter((t) => !gone.has(t.id)); dropEmptyGroups(state, new Set(list.map((t) => t.group).filter(Boolean))); if (gone.has(selectedId)) selectedId = null; commit();
  toast(list.length === 1 ? `Removed ${list[0].name || 'the tattoo'}` : `Removed ${list.length} tattoos`, 'Undo', undo);
}
// Merge: every picked tattoo is flattened into one picture laid on the skin where the lowest of them is,
// exactly as they look now (bends, warps, blend modes, colour changes, strength, mirror), one undo step.
let merging = false;
async function mergeLayers(ids) {
  if (commentOnly || merging) return false;
  const plan = mergePlan(state, ids); if (!plan.ok) { toast(plan.why); return false; }
  const list = plan.ids.map((id) => state.tattoos.find((t) => t.id === id));
  for (const t of list) if (!imgEls[t.img] && !await loadImg(t.img)) { toast(`The picture for ${t.name || 'a tattoo'} is not on this device, so nothing was merged.`); return false; }
  merging = true;
  try {
    const sig = () => JSON.stringify(plan.ids.map((id) => { const t = state.tattoos.find((x) => x.id === id); return t ? [t.img, t.pos, t.width, t.rot, t.warp || 0, t.blend || 0, t.adjust || 0] : 0; }));
    const was = sig(), target = state.tattoos.find((t) => t.id === plan.target);
    const out = flattenOnSkin(plan.ids.map((id) => state.tattoos.find((t) => t.id === id)), target);
    if (!out) { toast('There is no ink in those tattoos to merge.'); return false; }
    if (out.missed) { toast('Those tattoos are too far apart on the body to become one piece. Nothing was merged.'); return false; }
    const key = uid(); images[key] = out.url;
    if (!await loadImg(key)) { delete images[key]; toast('The merged picture could not be made. Nothing changed.'); return false; }
    if (sig() !== was) { delete images[key]; toast('Something changed while merging. Nothing was merged, try again.'); return false; }
    snapshot();
    const t0 = state.tattoos.find((t) => t.id === plan.target), r = structuredClone(t0);
    Object.assign(r, { img: key, aspect: out.aspect, imageTopDown: true, flip: false, opacity: 1, pos: out.pos, normal: out.normal, rot: out.rot, width: out.width });
    for (const k of ['blend', 'adjust', 'warp', 'bend', 'taper', 'wrap', 'fromLayer', 'review']) delete r[k];
    r.hidden = list.every((t) => t.hidden);
    if (plan.existing) { r.status = 'existing'; r.locked = true; }
    state.artworks ||= {}; r.artworkId = uid(); state.artworks[r.artworkId] = { source: key, output: key, name: r.name || 'Tattoo' };
    keepVersion(t0, r); applyMerge(state, plan.ids, plan.target, r); decalWasSleeve.delete(r.id);
    selectedId = r.id; commit(); markTried('layerMerge');
    toast(`Merged ${list.length} tattoos into ${r.name || 'one'}.`, 'Undo', undo); return true;
  } catch (e) { toast(couldNot('merge them', e)); return false; } finally { merging = false; }
}
// The picked tattoos drawn onto one new picture on the skin, through each body triangle they cover:
// a first small pass finds where the ink is, a second lays a picture just round it at the sources' detail.
function flattenOnSkin(list, target) {
  const saveAge = agingYears, savePeek = peek, own = [], cans = []; peek = null;
  const m = UV_MARGIN, span = 1 - 2 * m;
  try {
    // the ink on screen is not remade fresh and then healed again around a merge, only the merged pieces' own
    // pictures are made fresh (2026-12-03 audit: with the healed look on, every layer's ink was made twice)
    syncDecals(); agingYears = 0;
    const srcs = list.map((t) => {
      const tex = inkTexture(t); own.push(tex); const d = decals[t.id], geo = d && d.mesh.geometry.attributes.position ? d.mesh.geometry : decalGeometry(t); if (geo !== (d && d.mesh.geometry)) own.push(geo);
      let cv = tex.image; if (tex.userData.lift) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0); const px = g.getImageData(0, 0, c.width, c.height); doubled(px.data); g.putImageData(px, 0, 0); cv = c; }
      const sw = 96, sh = Math.max(8, Math.round(sw * cv.height / cv.width)), sc = document.createElement('canvas'); sc.width = sw; sc.height = sh; const sg = sc.getContext('2d', { willReadFrequently: true }); sg.drawImage(cv, 0, 0, sw, sh);
      const sp = sg.getImageData(0, 0, sw, sh).data, flipY = tex.flipY;
      const inkAt = (u, v) => { const x = Math.min(sw - 1, Math.max(0, Math.floor(u * sw))), y = Math.min(sh - 1, Math.max(0, Math.floor((flipY ? 1 - v : v) * sh))), o = (y * sw + x) * 4; return 255 - Math.min(sp[o], sp[o + 1], sp[o + 2]) > 12; };
      cans.push(cv, sc);
      return { t, tex, geo, canvas: cv, inkAt, ppu: cv.width * span / Math.max(1e-4, t.width) };
    });
    let R = 0; const O = target.pos;
    for (const s of srcs) { const P = s.geo.attributes.position.array, U = s.geo.attributes.uv.array; for (let i = 0; i < P.length / 3; i++) { const u = U[i * 2], v = U[i * 2 + 1]; if (u < m || u > 1 - m || v < m || v > 1 - m) continue; R = Math.max(R, Math.hypot(P[i * 3] - O[0], P[i * 3 + 1] - O[1], P[i * 3 + 2] - O[2])); } }
    const rot = target.rot || 0, probe = { pos: target.pos, normal: target.normal, rot, width: Math.min(0.9, 2.3 * R + 0.02), aspect: 1 };
    let res = rasterInto(srcs, probe, 384, 384), box = darkBox(res.px, 384, 384); cans.push(res.canvas); if (!box) return null;
    const flatAt = (c, px, py, W, H) => [((px / W - m) / span - 0.5) * c.width, (0.5 - (py / H - m) / span) * c.width / c.aspect];
    const [x0, y0] = flatAt(probe, box.x, box.y, 384, 384), [x1, y1] = flatAt(probe, box.x + box.w, box.y + box.h, 384, 384);
    const mid = { pos: target.pos, normal: target.normal, rot }; slideOnSkin(mid, (x0 + x1) / 2, (y0 + y1) / 2);
    let wC = Math.abs(x1 - x0) * 1.12 + 0.008, hC = Math.abs(y0 - y1) * 1.12 + 0.008, c = null, W = 0, H = 0;
    const ppu = Math.max(...srcs.map((s) => s.ppu));
    for (let tries = 0; tries < 3; tries++) {
      c = { pos: mid.pos, normal: mid.normal, rot, width: Math.min(0.9, wC), aspect: wC / hC };
      let aw = c.width * ppu, ah = aw / c.aspect; const k = Math.min(1, 1600 / Math.max(aw, ah)); aw *= k; ah *= k;
      W = Math.max(64, Math.round(aw / span)); H = Math.max(64, Math.round(ah / span));
      res = rasterInto(srcs, c, W, H); cans.push(res.canvas); box = darkBox(res.px, W, H); if (!box) return null;
      const mx = m * W + 2, my = m * H + 2, edge = box.x <= mx || box.y <= my || box.x + box.w >= W - mx || box.y + box.h >= H - my;
      if ((!edge && !res.missed) || tries === 2 || c.width >= 0.9) break;
      wC *= 1.35; hC *= 1.35;
    }
    // the art is the part of the picture inside the margin, turned back from darkening into ink
    const ix = Math.round(m * W), iy = Math.round(m * H), iw = W - 2 * ix, ih = H - 2 * iy;
    const art = document.createElement('canvas'); art.width = iw; art.height = ih; const ag = art.getContext('2d', { willReadFrequently: true });
    ag.drawImage(res.canvas, ix, iy, iw, ih, 0, 0, iw, ih); const px = ag.getImageData(0, 0, iw, ih); inkFromDarkening(px.data); ag.putImageData(px, 0, 0);
    const b = inkBounds(px.data, iw, ih); if (!b) return null;
    const out = document.createElement('canvas'); out.width = b.w; out.height = b.h; out.getContext('2d').drawImage(art, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
    const before = { ...c, aspect: iw / ih, flip: false, imageTopDown: true }, q = { ...before, aspect: b.w / b.h };
    keepInkInPlace(q, before, { widthScale: b.w / iw, shift: { x: (b.x + b.w / 2 - iw / 2) / iw, y: (b.y + b.h / 2 - ih / 2) / ih } });
    const url = out.toDataURL('image/png'); res.canvas.width = res.canvas.height = art.width = art.height = out.width = out.height = 0;
    return { url, aspect: b.w / b.h, pos: q.pos, normal: q.normal, rot: q.rot, width: q.width, missed: res.missed };
  } finally {
    // every picture made on the way is emptied, not left for the page to hold (2026-12-03 audit: a merge of
    // several big pieces left a few hundred MB of canvases behind)
    agingYears = saveAge; peek = savePeek;
    for (const x of own) { x.dispose(); const cv = x.isTexture && x.image; if (cv && cv.width !== undefined) cans.push(cv); }
    for (const cv of cans) if (cv) cv.width = cv.height = 0;
    syncDecals();
  }
}
// Every source triangle copied, through the body triangle it sits on, into a new decal's picture:
// each source on white by itself, then multiplied on, the way the body itself darkens the skin.
function rasterInto(srcs, c, W, H) {
  const geo = decalGeometry({ id: null, pos: c.pos, normal: c.normal, rot: c.rot, width: c.width, aspect: c.aspect });
  const CU = geo.attributes.uv.array, CS = geo.userData.supports, CT = geo.userData.tris, at = new Map();
  for (let k = 0; k < CT.length; k++) { const a = at.get(CT[k]); if (a) a.push(k); else at.set(CT[k], [k]); }
  const acc = document.createElement('canvas'); acc.width = W; acc.height = H; const g = acc.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const tg = tmp.getContext('2d');
  let missed = 0;
  for (const s of srcs) {
    tg.setTransform(1, 0, 0, 1, 0, 0); tg.fillStyle = '#fff'; tg.fillRect(0, 0, W, H);
    const SU = s.geo.attributes.uv.array, SS = s.geo.userData.supports, ST = s.geo.userData.tris, img = s.canvas, iw = img.width, ih = img.height, fy = s.tex.flipY;
    for (let k = 0; k < ST.length; k++) {
      const mine = at.get(ST[k]), uvs = [0, 1, 2].map((i) => [SU[k * 6 + i * 2], SU[k * 6 + i * 2 + 1]]);
      if (!mine) { if (uvs.some(([u, v]) => u > UV_MARGIN && u < 1 - UV_MARGIN && v > UV_MARGIN && v < 1 - UV_MARGIN && s.inkAt(u, v))) missed++; continue; }
      const sp = uvs.map(([u, v]) => [u * iw, (fy ? 1 - v : v) * ih]);
      for (const j of mine) {
        const dp = [0, 1, 2].map((i) => { const vi = SS[k * 3 + i]; let r = i; for (let q = 0; q < 3; q++) if (CS[j * 3 + q] === vi) r = q; return [CU[j * 6 + r * 2] * W, CU[j * 6 + r * 2 + 1] * H]; });
        if (Math.max(...dp.map((p) => p[0])) < 0 || Math.min(...dp.map((p) => p[0])) > W || Math.max(...dp.map((p) => p[1])) < 0 || Math.min(...dp.map((p) => p[1])) > H) continue;
        const A = affineFor(sp, dp); if (!A) continue; const gp = grow(dp, 0.75);
        tg.save(); tg.beginPath(); tg.moveTo(gp[0][0], gp[0][1]); tg.lineTo(gp[1][0], gp[1][1]); tg.lineTo(gp[2][0], gp[2][1]); tg.closePath(); tg.clip();
        tg.setTransform(A[0], A[1], A[2], A[3], A[4], A[5]); tg.drawImage(img, 0, 0); tg.restore();
      }
    }
    g.globalCompositeOperation = 'multiply'; g.drawImage(tmp, 0, 0); g.globalCompositeOperation = 'source-over';
  }
  geo.dispose(); tmp.width = tmp.height = 0;
  return { canvas: acc, px: g.getImageData(0, 0, W, H).data, missed };
}
/* ---------- edit in Procreate and bring it back to the same tattoo ---------- */
function editInProcreate() {
  markTried('edit-procreate');
  const t = sel(); if (!t) return;
  cancelGesture();
  const im = imgEls[t.img];
  if (!im) { loadImg(t.img); toast('Getting the artwork ready. Tap Edit in Procreate again.'); return; }
  // made right here in the tap, so the share sheet is allowed to open
  const url = artworkAsSeen(im, { mirror: !!t.flip, upsideDown: !t.imageTopDown });
  writePending({ tattooId: t.id, name: t.name || 'Tattoo', at: Date.now(), width: im.naturalWidth, height: im.naturalHeight });
  renderProcreateBar();
  shareOrDownload(editFileName(t.name), dataUrlBlob(url)).then((how) => {
    if (how === 'busy') return; // a second tap while the share sheet is up: the first one carries on
    if (how === 'cancelled') { writePending(null); renderProcreateBar(); return; }
    toast(how === 'shared' ? 'Choose Procreate. When you finish, use Copy All in Procreate and tap Paste here.' : 'Picture saved. Open it in Procreate, then Copy All and tap Paste here.');
  }).catch((e) => toast(couldNot('send the picture', e)));
}
function procreatePending() { const p = readPending(); if (p?.kind === 'new') return { p, t: null }; const t = p && state.tattoos.find((x) => x.id === p.tattooId); return t ? { p, t } : null; }
function renderProcreateBar() {
  const bar = $('#procreateBar'); if (!bar) return; const now = procreatePending();
  bar.hidden = !now || !!paint; if (!now) return;
  const fresh = now.p.kind === 'new';
  $('#pcHead').textContent = fresh ? 'Draw your new tattoo in Procreate.' : `Bring back ${now.t.name || 'your tattoo'} from Procreate.`;
  $('#pcHow').textContent = fresh ? 'Draw on a new layer, hide the guide layer, then swipe down with three fingers, tap Copy All and tap Paste here.' : 'When you finish, swipe down with three fingers in Procreate and tap Copy All, then tap Paste here.';
  $('#pcSend').hidden = !fresh;
}
/* ---------- draw a new tattoo in Procreate on a painted area ---------- */
// One finger (or the Pencil) that starts on the body paints the area; one that starts off the
// body still turns the view, and two fingers still zoom and pan. Nothing is saved until the
// drawing comes back as a new tattoo.
let paint = null, drawGuideUrl = null, paintTake = false, paintK = 1, paintSoft = true;
const paintMat = new THREE.MeshBasicMaterial({ color: STENCIL, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
function startPaint(forIdeas = false) {
  if (paint) { paint.forIdeas = forIdeas; renderPaint(); return; }
  markTried('draw-new'); openFind(false);
  if (poseView.active) { poseFirst('Turn off the pose first, then paint the area.'); return; }
  cancelGesture(); select(null); showLook(false); tapPlaceId = null;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', bodyGeo.attributes.position); geo.setIndex([]);
  const mesh = new THREE.Mesh(geo, paintMat); mesh.renderOrder = 3; mesh.frustumCulled = false; scene.add(mesh);
  paint = { tris: new Set(), mesh, forIdeas }; paintTake = false; renderPaint(); renderProcreateBar();
}
function endPaint() { if (!paint) return; scene.remove(paint.mesh); paint.mesh.geometry.dispose(); paint = null; renderPaint(); renderProcreateBar(); needsRender = true; }
function renderPaint() {
  $('#paintBar').hidden = !paint; document.body.classList.toggle('painting', !!paint);
  const ideas = !!paint?.forIdeas;
  $('#paintIdeas').hidden = !ideas; $('#paintIdeas').disabled = !paint?.tris.size;
  $('#paintHere').hidden = $('#paintGo').hidden = ideas;
  $('#paintBar p b').textContent = ideas ? 'Paint the spot to try designs.' : 'Paint the area you want to draw on.';
  if (!paint) return; $('#paintGo').disabled = !paint.tris.size; $('#paintClear').disabled = !paint.tris.size; $('#paintHere').disabled = !paint.tris.size;
  for (const b of document.querySelectorAll('#paintMode [data-pmode]')) b.setAttribute('aria-pressed', String((b.dataset.pmode === 'take') === paintTake));
  for (const b of document.querySelectorAll('#paintSize [data-psize]')) b.setAttribute('aria-pressed', String(+b.dataset.psize === paintK));
  $('#paintSoft').setAttribute('aria-pressed', String(paintSoft));
}
function triCentre(tri, I = bodyGeo.index.array, P = bodyGeo.attributes.position.array) { const c = [0, 0, 0]; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) c[j] += P[I[tri * 3 + k] * 3 + j] / 3; return c; }
// added: the triangles this dab changed (painted, or rubbed out with Rub out on), so a dab that
// turns out to be the start of a pinch can be taken back
function paintAt(x, y, added = null) {
  const h = hitBody(x, y); if (!h || h.faceIndex == null || !paint) return;
  const k = (2 * cur.r * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / canvas.getBoundingClientRect().height, R = Math.max(0.006 * paintK, 26 * k * paintK);
  if (paintTake) {
    const A = bodyAdjacency(), seen = new Set([h.faceIndex]), queue = [h.faceIndex], p = h.point;
    while (queue.length) {
      const t = queue.pop(), c = triCentre(t); if (Math.hypot(c[0] - p.x, c[1] - p.y, c[2] - p.z) > R && t !== h.faceIndex) continue;
      if (paint.tris.delete(t)) added?.add(t);
      for (let j = 0; j < 3; j++) { const nx = A[t * 3 + j]; if (nx >= 0 && !seen.has(nx)) { seen.add(nx); queue.push(nx); } }
    }
    showPaint(); return;
  }
  const A = bodyAdjacency(), seen = new Set([h.faceIndex]), queue = [h.faceIndex], p = h.point;
  while (queue.length) {
    const t = queue.pop(), c = triCentre(t); if (Math.hypot(c[0] - p.x, c[1] - p.y, c[2] - p.z) > R && t !== h.faceIndex) continue;
    if (!paint.tris.has(t)) { paint.tris.add(t); added?.add(t); }
    for (let j = 0; j < 3; j++) { const nx = A[t * 3 + j]; if (nx >= 0 && !seen.has(nx)) { seen.add(nx); queue.push(nx); } }
  }
  showPaint();
}
function showPaint() {
  const I = bodyGeo.index.array, idx = new Uint32Array(paint.tris.size * 3); let i = 0;
  for (const t of paint.tris) { idx[i++] = I[t * 3]; idx[i++] = I[t * 3 + 1]; idx[i++] = I[t * 3 + 2]; }
  paint.mesh.geometry.setIndex(new THREE.BufferAttribute(idx, 1)); needsRender = true; renderPaint();
}
// The guide square that covers the painted area, and the picture that goes to Procreate.
function paintedPatch() {
  const I = bodyGeo.index.array, P = bodyGeo.attributes.position.array, pts = [], n = new V3();
  for (const t of paint.tris) {
    const c = triCentre(t, I, P); pts.push(c);
    const a = new V3().fromArray(P, I[t * 3] * 3), b = new V3().fromArray(P, I[t * 3 + 1] * 3), d = new V3().fromArray(P, I[t * 3 + 2] * 3);
    n.add(b.sub(a).cross(d.sub(a))); // area-weighted
  }
  const mid = pts.reduce((s, p) => s.map((v, j) => v + p[j] / pts.length), [0, 0, 0]);
  if (n.lengthSq() < 1e-12) n.set(0, 0, 1); n.normalize();
  const f = frameOf({ normal: n.toArray(), rot: 0 });
  const ext = areaExtent(pts, mid, { right: f.right.toArray(), up: f.up.toArray() });
  const centre = new V3(...mid).addScaledVector(f.right, ext.mx).addScaledVector(f.up, ext.my);
  const hit = surfaceAt(centre.clone().addScaledVector(n, 0.3), n.clone().negate()) || { pos: centre.toArray() };
  const width = THREE.MathUtils.clamp(Math.max(ext.w, ext.h) * 1.25 + 0.012, 0.03, 0.6);
  const patch = { pos: hit.pos, normal: n.toArray(), width, aspect: 1, rot: 0, wrap: 0, bend: 0, taper: 0 };
  // which way the picture's x and y run on the body, read off the patch itself
  const geo = decalGeometry(patch), PP = geo.attributes.position.array, UV = geo.attributes.uv.array, c0 = new V3(...patch.pos);
  let sx = 0, sy = 0; const q = new V3();
  for (let i = 0; i < UV.length / 2; i++) { q.fromArray(PP, i * 3).sub(c0); sx += (UV[i * 2] - 0.5) * q.dot(f.right); sy += (UV[i * 2 + 1] - 0.5) * q.dot(f.up); }
  patch.sx = sx >= 0 ? 1 : -1; patch.sy = sy >= 0 ? 1 : -1;
  return { patch, geo, frame: f };
}
function makeDrawGuide(forIdeas = false) {
  const { patch, geo, frame } = paintedPatch();
  try {
    const uvs = Float32Array.from(geo.attributes.uv.array, (v) => (v - UV_MARGIN) / (1 - 2 * UV_MARGIN));
    const mask = patchMaskTriangles(geo.attributes.position.array, uvs);
    // the painted area in the guide's own coordinates
    const I = bodyGeo.index.array, P = bodyGeo.attributes.position.array, c0 = new V3(...patch.pos), q = new V3(), hl = [];
    const toUv = (v) => { q.fromArray(P, v * 3).sub(c0); return [0.5 + patch.sx * q.dot(frame.right) / patch.width, 0.5 + patch.sy * q.dot(frame.up) / patch.width]; };
    for (const t of paint.tris) hl.push([...toUv(I[t * 3]), ...toUv(I[t * 3 + 1]), ...toUv(I[t * 3 + 2])]);
    const near = state.tattoos.filter((t) => !t.hidden && (!forIdeas || viewShows(t))).map((t) => decals[t.id]).filter((d) => d && d.tex).map((d) => ({ geometry: d.mesh.geometry, texture: d.tex }));
    const size = forIdeas ? 1024 : GUIDE_SIZE;
    const ink = makePatchReference(geo, near, UV_MARGIN, size, true);
    if (forIdeas) {
      const widthCm = patch.width * 100 * (state.heightCm || 175) / 175;
      const flipX = patch.sx < 0, flipY = patch.sy > 0;
      const allowed = areaMask(null, paint.tris, size, size, size / (widthCm * 10), geo, ink);
      if (!allowed) throw new Error('Paint more open skin and try again.');
      // Turn the alpha mask, and the ink already there, exactly as drawGuide turns the patch, including on the back.
      const turned = (from, n) => {
        const out = document.createElement('canvas'), ctx = out.getContext('2d', { willReadFrequently: true }); out.width = out.height = n;
        ctx.translate(flipX ? n : 0, flipY ? n : 0); ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1); if (from) ctx.drawImage(from, 0, 0, n, n); return out;
      };
      const upright = turned(allowed, size), there = turned(ink, 256); allowed.width = allowed.height = 0;
      const guide = drawGuide({ size, mask, skin: skinColor(), ink, label: null, flipX, flipY });
      if (ink) ink.width = ink.height = 0;
      return { patch, guide, mask: upright, there, widthCm };
    }
    // the patch's own picture runs u along sx·right and v along sy·up; show it upright
    const guide = drawGuide({ mask, highlight: hl, skin: skinColor(), ink, label: 'New tattoo', widthCm: patch.width * 100 * state.heightCm / 175, flipX: patch.sx < 0, flipY: patch.sy > 0 });
    return { patch, url: guide.toDataURL('image/png') };
  } finally { geo.dispose(); }
}
function sendDrawGuide() {
  if (!drawGuideUrl) { toast('The guide is gone after a reload. Paint the area again to get a new one.'); return; }
  shareOrDownload('New tattoo guide.png', dataUrlBlob(drawGuideUrl)).then((how) => {
    if (how === 'shared') toast('Choose Procreate. Draw on a new layer, hide the guide, Copy All, then tap Paste here.');
    else if (how === 'downloaded') toast('Guide saved. Open it in Procreate, draw on a new layer, hide the guide, Copy All, then tap Paste here.');
  }).catch((e) => toast(couldNot('send the guide', e)));
}
$('#drawNew').addEventListener('click', () => { renderPcMenu(); toggle('#pcMenu', true); });
function renderPcMenu() {
  const p = state.paint; $('#pmPaint').hidden = !p;
  if (!$('#pmLimbs').hidden) fillLimbs();
  if (p) $('#pmPaintHide').textContent = p.hidden ? 'Show paint' : 'Hide paint';
}
$('#pmSpot').addEventListener('click', () => { toggle('#pcMenu', false); startPaint(); });
$('#pm3dSend').addEventListener('click', () => { toggle('#pcMenu', false); exportPainted('usdz'); });
$('#pm3dLayers').addEventListener('click', () => exportLayered());
// Plan a whole sleeve: pick the limb, the selected tattoo's limb first
$('#pmSleeveSend').addEventListener('click', () => {
  const box = $('#pmLimbs'), open = box.hidden; box.hidden = !open; $('#pmSleeveSend').setAttribute('aria-expanded', String(open)); if (open) fillLimbs();
});
// The list of limbs, counted afresh each time the menu shows it (QA batch 60: left open, it kept the
// counts and the order from when it was first opened, so a tattoo added or picked since was not in them)
function fillLimbs() {
  const box = $('#pmLimbs'), limbs = sleeveLimbs(), t = sel(), mine = t ? limbs.find((x) => sleeveShare(t, x.m) > 0.5) : null;
  const order = mine ? [mine, ...limbs.filter((x) => x !== mine)] : limbs, row = box.querySelector('.row'); row.textContent = '';
  for (const x of order) row.append(el('button', { class: 'btn' + (x === mine ? ' primary' : ''), type: 'button', 'data-limb': x.L.key, text: x.n ? `${x.L.label} (${x.n})` : x.L.label, onclick: () => { box.hidden = true; $('#pmSleeveSend').setAttribute('aria-expanded', 'false'); sendSleeve(x.L.key).catch((e) => toast(couldNot('make the sleeve', e))); } }));
}
$('#pmSleeveBack').addEventListener('click', () => { toggle('#pcMenu', false); $('#paintedFile').click(); });
$('#pm3dBack').addEventListener('click', () => { toggle('#pcMenu', false); $('#paintedFile').click(); });
$('#pmPaintHide').addEventListener('click', () => { if (!state.paint) return; snapshot(); state.paint.hidden = !state.paint.hidden; commit(); renderPcMenu(); });
$('#pmPaintSplit').addEventListener('click', () => paintToTattoos());
// Body > Reset to plain body: takes off everything painted onto the skin from Procreate, keeps every tattoo
function resetPlainBody() {
  const n = state.tattoos.length, tats = n === 1 ? 'Your tattoo stays in Layers' : n ? `Your ${n} tattoos stay in Layers` : 'No tattoos are placed';
  if (!state.paint) { toast(`The body is already plain: there is no paint from Procreate on it. ${tats}${n ? ': select one and tap the bin to remove it.' : '.'}`); return false; }
  snapshot(); delete state.paint; toggle('#paintPop', false); commit(); renderPcMenu();
  toast(`Plain body back. ${tats}.`, 'Undo', undo); return true;
}
$('#plainBody').addEventListener('click', resetPlainBody);
function renderPaintPop() { const p = state.paint; if (!p) { toggle('#paintPop', false); return; } $('#ppHide').firstChild.textContent = p.hidden ? 'Show paint' : 'Hide paint'; $('#ppHide small').textContent = p.hidden ? 'Put the paint back on the body.' : 'See the plain body with your tattoos, keep the paint for later.'; }
function openPaintPop() { cancelGesture(); for (const id of ['#bodyPop', '#lightPop', '#posePop', '#clothesPop', '#agePop', '#newPop']) toggle(id, false); toggle('#paintPop'); renderPaintPop(); renderTray(); }
$('#ppHide').addEventListener('click', () => { if (!state.paint) return; snapshot(); state.paint.hidden = !state.paint.hidden; commit(); renderPaintPop(); renderPcMenu(); });
$('#ppSplit').addEventListener('click', () => { toggle('#paintPop', false); paintToTattoos(); });
$('#ppRemove').addEventListener('click', () => { if (!state.paint) return; snapshot(); delete state.paint; toggle('#paintPop', false); commit(); renderPcMenu(); toast('Paint removed: the plain body is back with your tattoos. Undo brings the paint back.'); });
$('#pmPaintRemove').addEventListener('click', () => { if (!state.paint) return; snapshot(); delete state.paint; commit(); renderPcMenu(); toast('Paint removed. Undo brings it back.'); });
$('#paintCancel').addEventListener('click', endPaint);
// Paint bar > Try designs (idea-studio.js): designs tried on the painted spot, compared and remixed. The project
// changes only when one is added, as one new planned tattoo and one undo step. Leaving comes back to the paint.
$('#paintIdeas').addEventListener('click', oneAtATime(async () => {
  const session = paint, project = state, shape = shapeKey;
  const valid = () => paint === session && !!session && session.tris.size > 0 && state === project && shapeKey === shape && !skinDraw && !poseView.active && !commentOnly;
  if (!valid()) return;
  let made = null, added = false;
  try {
    const [{ openIdeaStudio }, { ideaProvider }] = await Promise.all([import('./idea-studio.js'), import('./idea-provider.js')]);
    if (!valid() || !session.forIdeas) return;
    made = makeDrawGuide(true);
    let area = null, mm = false; try { area = areaOfTattoo({ pos: made.patch.pos }); mm = localStorage.getItem('ia-units') === 'mm'; } catch { /* named without it */ }
    markTried('tryDesigns');
    await openIdeaStudio({
      guide: made.guide, mask: made.mask, widthCm: made.widthCm, mm, provider: ideaProvider(), there: made.there, spot: area ? area.toLowerCase() : '',
      onCommit: async ({ canvas, name }) => { if (added || !valid()) return false; added = !!(await bringBackNewDrawing(await canvasPng(canvas), made.patch, { name, valid })); return added; },
      onBody: async (c) => (valid() ? ideaOnBody(c, made.patch, valid) : null),
      save: async (c, name) => shareOrDownload(name, await canvasPng(c)),
    });
  } catch (e) { toast(couldNot('open Try designs', e)); }
  finally {
    if (made) for (const c of [made.guide, made.mask, made.there]) c.width = c.height = 0;
    if (session === paint && (added || project !== state || shapeKey !== shape)) endPaint(); else if (session && session === paint) $('#paintIdeas').focus();
  }
}));
const canvasPng = (c) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('The picture could not be made.'))), 'image/png'));
// Where a drawing on the square guide goes on the body: its middle on the same plane, then onto the skin.
function drawingSpot(box, p) {
  const f = frameOf({ normal: p.normal, rot: 0 }), n = new V3(...p.normal).normalize(), ox = (box.x + box.w / 2 - 0.5) * p.width, oy = -(box.y + box.h / 2 - 0.5) * p.width;
  const at = new V3(...p.pos).addScaledVector(f.right, ox).addScaledVector(f.up, oy), hit = surfaceAt(at.clone().addScaledVector(n, 0.3), n.clone().negate());
  return { pos: hit ? hit.pos : at.toArray(), normal: p.normal, width: p.width * box.w };
}
// A close look at a design on the body before it is added: laid there for one picture and taken off again
// in the same turn, so nothing is saved, undone or listed.
async function ideaOnBody(c, p, valid) {
  const box = inkBox(c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (!box) return null;
  const cut = document.createElement('canvas'); [cut.width, cut.height] = [box.px[2], box.px[3]]; cut.getContext('2d').drawImage(c, -box.px[0], -box.px[1]);
  const im = new Image(); im.src = cut.toDataURL('image/png'); const aspect = cut.width / cut.height; cut.width = cut.height = 0; await im.decode(); if (!valid()) return null;
  const t = { id: 'idea-look', name: '', img: 'idea-look', imageTopDown: true, aspect, ...drawingSpot(box, p), rot: 0, opacity: 0.92, flip: false, locked: false, hidden: false, status: 'planned' };
  const tint = paint && paint.mesh; imgEls[t.img] = im; state.tattoos.push(t); if (tint) tint.visible = false;
  try { return shopShots(t).near; } finally { state.tattoos.splice(state.tattoos.indexOf(t), 1); syncDecals(); delete imgEls[t.img]; decalWasSleeve.delete(t.id); if (tint) tint.visible = true; needsRender = true; }
}
$('#paintMode').addEventListener('click', (e) => { const b = e.target.closest('[data-pmode]'); if (!b) return; paintTake = b.dataset.pmode === 'take'; renderPaint(); });
$('#paintSize').addEventListener('click', (e) => { const b = e.target.closest('[data-psize]'); if (!b) return; paintK = +b.dataset.psize || 1; renderPaint(); });
$('#paintSoft').addEventListener('click', () => { paintSoft = !paintSoft; renderPaint(); });
$('#paintHere').addEventListener('click', () => drawOnPainted().catch((e) => { toast(couldNot('start drawing', e)); }));
$('#paintClear').addEventListener('click', () => { if (!paint) return; paint.tris.clear(); showPaint(); });
$('#paintGo').addEventListener('click', () => {
  if (!paint || !paint.tris.size) return;
  let made; try { made = makeDrawGuide(); } catch (e) { toast(couldNot('make the guide', e)); return; }
  drawGuideUrl = made.url;
  writePending({ kind: 'new', tattooId: '', name: 'New tattoo', at: Date.now(), patch: { pos: made.patch.pos, normal: made.patch.normal, width: made.patch.width, sx: made.patch.sx, sy: made.patch.sy } });
  endPaint(); sendDrawGuide(); // straight from the tap, so the share sheet may open
});
$('#pcSend').addEventListener('click', sendDrawGuide);
/* ---------- draw right on the skin, in a layer (src/skin-draw.js, src/skin-draw-math.js) ---------- */
// 2026-11-25, Jake: "select an area of skin like with a brush and then have that part be something I can
// edit and draw on in a layer if I want to like add to a tattoo or like sketch something in shape without
// having to like do it in Procreate". Paint the area with the same brush as Draw in Procreate and tap Draw
// here: a new planned layer is laid on that skin with a blank picture and the area as its edge. Or Draw on
// it in a tattoo's sheet: a new layer above it, or on the tattoo itself. Pencil, Brush, Eraser and Area
// (grow or shrink the area), colour, size, opacity and the Pencil's pressure. While drawing, Undo and Redo
// (and the two and three finger taps) step through strokes; Done makes the whole drawing one undo step,
// cut to what was drawn. A drawing is saved on the device as it goes, so a closed page loses nothing.
let skinDraw = null;
let drawFingers = (() => { try { return localStorage.getItem('ia-draw-fingers') !== 'off'; } catch { return true; } })();
const drawPrefs = { tool: 'pencil', color: '#1d1b22', size: 35, opacity: 100 }; // kept while the page is open
const drawMm = (v) => +(0.2 * Math.pow(150, Math.max(0, Math.min(100, v)) / 100)).toFixed(2); // 0.2 to 30 mm
const tattooMm = (t) => t.width * 1000 * (state.heightCm || 175) / 175;
const fmtMm = (mm) => (mm < 9.95 ? mm.toFixed(1) : Math.round(mm)) + ' mm';
function freeSketchName() { const names = new Set(state.tattoos.map((t) => t.name)); if (!names.has('Sketch')) return 'Sketch'; let i = 2; while (names.has('Sketch ' + i)) i++; return 'Sketch ' + i; }
function blankArt(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const url = c.toDataURL('image/png'); c.width = c.height = 0; return url; }
// The chosen skin in the new layer's own pixels: its decal triangles over the chosen body triangles,
// filled, small gaps between them closed, and the edge softened.
function areaMask(t, keep, W, H, pxPerMm, patchGeo = null, nearbyInk = null) {
  const geo = patchGeo || decals[t.id]?.mesh.geometry; if (!geo || !geo.userData.tris || !geo.attributes.uv) return null;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  const UV = geo.attributes.uv.array, tris = geo.userData.tris, span = 1 - 2 * UV_MARGIN; let n = 0;
  g.fillStyle = STENCIL; g.strokeStyle = STENCIL; g.lineWidth = 1.5; g.lineJoin = 'round';
  for (let i = 0; i < tris.length; i++) {
    if (!keep.has(tris[i])) continue;
    g.beginPath();
    for (let k = 0; k < 3; k++) { const j = (i * 3 + k) * 2, x = (UV[j] - UV_MARGIN) / span * W, y = (UV[j + 1] - UV_MARGIN) / span * H; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
    g.closePath(); g.fill(); g.stroke(); n++;
  }
  if (!n) { c.width = c.height = 0; return null; }
  const img = g.getImageData(0, 0, W, H), A = new Uint8ClampedArray(W * H);
  for (let i = 0; i < A.length; i++) A[i] = img.data[i * 4 + 3];
  const shut = closeGaps(A, W, H, Math.max(1, Math.round(0.5 * pxPerMm))), soft = softenMask(shut, W, H, Math.min(16, Math.max(1, Math.round((paintSoft ? 0.9 : 0.15) * pxPerMm))));
  for (let i = 0; i < A.length; i++) { const o = i * 4; img.data[o] = 0x84; img.data[o + 1] = 0x74; img.data[o + 2] = 0xff; img.data[o + 3] = soft[i]; }
  if (patchGeo) {
    // makePatchReference removes white paper. Only ink with visible coverage is protected.
    // Keep the feather inside the painted triangles, even when a gap closes.
    const rgba = nearbyInk?.getContext('2d').getImageData(0, 0, W, H).data;
    let any = false;
    for (let i = 0, o = 3; i < A.length; i++, o += 4) {
      const a = rgba && rgba[o] >= 8 ? 0 : Math.min(A[i], soft[i]);
      img.data[o] = a; if (a >= 8) any = true;
    }
    if (!any) { c.width = c.height = 0; return null; }
  }
  g.putImageData(img, 0, 0); return c;
}
// Paint bar > Draw here: a new layer on the painted skin.
async function drawOnPainted() {
  if (!paint || !paint.tris.size || skinDraw) return;
  if (commentOnly) { toast('You can comment on this project, not add tattoos.'); return; }
  const keep = new Set(paint.tris), { patch, geo } = paintedPatch();
  let box; try { box = areaBox(geo.attributes.uv.array, geo.userData.tris || [], keep, UV_MARGIN); } finally { geo.dispose(); }
  if (!box) { toast('That area could not be laid out. Paint a little more of it and try again.'); return; }
  // the layer reaches past the area (a fifth of its size, at least 8 mm), so with Stay inside off a line
  // can run well past its edge; Done cuts the layer back to what was drawn
  const aw = 2 * box.hx * patch.width, ah = 2 * box.hy * patch.width, mm = 175 / (state.heightCm || 175) / 1000;
  const pad = Math.max(8 * mm, 0.2 * Math.max(aw, ah));
  const w = THREE.MathUtils.clamp(aw + 2 * pad, 0.015, 0.9), h = THREE.MathUtils.clamp(ah + 2 * pad, 0.015, 0.9);
  const sz = artSize(w * 1000 * (state.heightCm || 175) / 175, h * 1000 * (state.heightCm || 175) / 175);
  endPaint(); cancelGesture(); snapshot();
  const t = await addImage(blankArt(sz.w, sz.h), freeSketchName(), { pos: patch.pos, normal: patch.normal, width: w });
  if (!t) { undoStack.pop(); refreshUndo(); return; }
  t.status = 'planned'; selectedId = null; syncDecals();
  const mask = areaMask(t, keep, sz.w, sz.h, sz.pxPerMm);
  return startSkinDraw(t, { fresh: true, mask });
}
// Draw on it, from a tattoo's sheet: a new layer above it laid the same way (default, so the tattoo
// is never touched), or on the tattoo itself when it can be changed.
const canDrawOn = (t) => !!t && !t.locked && t.status !== 'existing' && !warpOf(t) && !commentOnly;
async function drawOnTattoo(t, where = 'new') {
  if (!t || skinDraw) return;
  if (commentOnly) { toast('You can comment on this project, not change tattoos.'); return; }
  if (where === 'on' && !canDrawOn(t)) where = 'new';
  if (where === 'on') {
    const im = imgEls[t.img] || await loadImg(t.img); if (!im) { toast('Getting the artwork ready. Tap Draw on it again.'); return; }
    cancelGesture(); snapshot(); return startSkinDraw(t, { fresh: false, from: t.id });
  }
  const sz = artSize(tattooMm(t), tattooMm(t) / t.aspect);
  cancelGesture(); snapshot();
  const nt = await addImage(blankArt(sz.w, sz.h), freeSketchName(), { pos: [...t.pos], normal: [...t.normal], width: t.width, rot: t.rot || 0, wrap: t.wrap, bend: t.bend, taper: t.taper });
  if (!nt) { undoStack.pop(); refreshUndo(); return; }
  nt.status = 'planned'; if (t.group) nt.group = t.group;
  state.tattoos.splice(state.tattoos.indexOf(nt), 1); state.tattoos.splice(state.tattoos.indexOf(t) + 1, 0, nt); // just above it
  selectedId = null; syncDecals();
  return startSkinDraw(nt, { fresh: true, from: t.id });
}
function startSkinDraw(t, o) {
  const im = imgEls[t.img]; if (!im) { toast('That layer is not ready yet. Try again.'); return false; }
  const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
  cancelGesture(); showLook(false); tapPlaceId = null; for (const id of ['#pcMenu', '#bodyPop', '#lightPop', '#posePop', '#clothesPop', '#agePop', '#newPop', '#planMenu', '#share', '#findPop']) toggle(id, false);
  if (selectedId) select(null);
  if (t.hidden) t.hidden = false;
  const s = new SkinDrawing({ THREE, art: o.fresh ? null : im, W, H, mask: o.mask || null, margin: UV_MARGIN, view: 1024, flip: !!t.flip, upsideDown: !o.fresh && t.imageTopDown === false });
  s.pxPerMm = W / Math.max(1, tattooMm(t));
  s.tool = drawPrefs.tool === 'area' && !s.hasArea ? 'pencil' : drawPrefs.tool; s.color = drawPrefs.color; s.sizeMm = drawMm(drawPrefs.size); s.opacity = drawPrefs.opacity / 100;
  skinDraw = { id: t.id, s, fresh: !!o.fresh, from: o.from || null, orig: structuredClone(t), snap: undoStack[undoStack.length - 1], autoKey: null, timer: 0, busy: false, ask: false };
  document.body.classList.add('drawing'); s.redraw(); syncDecals(); renderDrawBar(); refreshUndo(); markTried('drawSkin');
  if (!taught.has('drawSkin')) { learnt('drawSkin'); toast(s.hasArea ? 'Draw on the red area with the Pencil or a finger. Two fingers move the view.' : 'Draw on the layer with the Pencil or a finger. Two fingers move the view.'); }
  return true;
}
// Leaves drawing; the layer shows its saved picture again.
function closeSkinDraw() {
  const D = skinDraw; if (!D) return null;
  clearTimeout(D.timer); skinDraw = null; document.body.classList.remove('drawing');
  // the drawing's own view and texture are let go here, so the layer shows nothing until its saved
  // picture is back on it (in a big project that can wait for the picture to open)
  const d = decals[D.id]; if (d) { d.texKey = ''; if (d.tex === D.s.tex) { d.tex = null; d.mesh.material.map = null; d.mesh.material.needsUpdate = true; d.mesh.visible = false; } }
  D.s.dispose(); renderDrawBar(); refreshUndo(); needsRender = true; return D;
}
// A picture saved on the way that nothing points at any more
function dropAutoKey(D, keepKey) { if (D.autoKey && D.autoKey !== keepKey && !state.tattoos.some((q) => q.img === D.autoKey)) dropImage(D.autoKey); D.autoKey = null; }
// Cancel: back to exactly how it was before the drawing started.
function cancelSkinDraw() {
  const D = closeSkinDraw(); if (!D) return;
  if (D.snap && undoStack[undoStack.length - 1] === D.snap) { undoStack.pop(); restore(D.snap); }
  dropAutoKey(D); refreshUndo(); commit();
}
async function finishSkinDraw() {
  const D = skinDraw; if (!D || D.busy) return; D.busy = true;
  const s = D.s; s.end();
  const t = state.tattoos.find((q) => q.id === D.id);
  if (!t) { closeSkinDraw(); dropAutoKey(D); toast('That layer is no longer in this project.'); return; }
  if (D.fresh) {
    const box = s.inkBox();
    if (!box) { cancelSkinDraw(); toast('Nothing was drawn, so no layer was added.'); return; }
    // cut to what was drawn, with a little room, so its size reads true; the ink stays where it is
    const b = padBox(box, Math.round(1.5 * s.pxPerMm), s.W, s.H), key = uid(); images[key] = s.encode(b);
    if (!await loadImg(key)) { delete images[key]; D.busy = false; toast('The drawing could not be kept. Tap Done again.'); return; }
    closeSkinDraw();
    t.img = key; t.aspect = b.w / b.h; t.imageTopDown = true;
    const rec = t.artworkId && state.artworks && state.artworks[t.artworkId]; if (rec) { rec.source = key; rec.output = key; }
    keepInkInPlace(t, D.orig, { widthScale: b.w / s.W, shift: { x: (b.x + b.w / 2 - s.W / 2) / s.W, y: (b.y + b.h / 2 - s.H / 2) / s.H } });
    dropAutoKey(D, key); selectedId = t.id; commit(); renderNew();
    toast(`${t.name} is a new layer on your skin. Draw on it again any time from its sheet.`, 'Undo', undo);
    return;
  }
  if (!s.changed) { cancelSkinDraw(); return; }
  const key = uid(); images[key] = s.encode();
  if (!await loadImg(key)) { delete images[key]; D.busy = false; toast('The drawing could not be kept. Tap Done again.'); return; }
  closeSkinDraw();
  // back to how it was before drawing, so its versions and linked copies see one change
  t.img = D.orig.img; t.imageTopDown = D.orig.imageTopDown; if (D.orig.versions) t.versions = D.orig.versions; else delete t.versions;
  const was = new Map(state.tattoos.map((q) => [q.id, q]));
  const rev = applyArtworkRevision(state, t.id, key, s.W / s.H, { linked: true });
  state = rev.nextState;
  for (const cid of rev.changedIds) { const q = state.tattoos.find((x) => x.id === cid); if (q) q.imageTopDown = true; keepVersion(was.get(cid), q); } // the drawing is kept top row first
  dropAutoKey(D, key); selectedId = t.id; commit();
  toast(`Drawing added to ${t.name || 'the tattoo'}. Its earlier artwork is kept.${rev.skippedIds.length ? ' Locked copies unchanged.' : ''}`, 'Undo', undo);
}
// Saved on the device as it goes: a few seconds after the last stroke and when the app leaves the screen.
function autosaveDrawing() {
  const D = skinDraw; if (!D || D.busy || !D.s.changed || D.s.stroke) return;
  const t = state.tattoos.find((q) => q.id === D.id); if (!t) return;
  const key = uid(); try { images[key] = D.s.encode(); } catch { return; }
  const old = D.autoKey; t.img = key; t.imageTopDown = true; D.autoKey = key;
  if (!D.fresh) keepVersion(D.orig, t); // a page closed now still has the artwork from before as a version
  if (old && old !== key && !state.tattoos.some((q) => q.img === old)) dropImage(old);
  D.s.changed = false; save();
}
function afterStroke() { const D = skinDraw; if (!D) return; clearTimeout(D.timer); D.timer = setTimeout(autosaveDrawing, 4000); refreshUndo(); renderDrawBar(); needsRender = true; }
window.addEventListener('visibilitychange', () => { if (document.hidden && skinDraw) { skinDraw.s.end(); autosaveDrawing(); } }, true);
window.addEventListener('pagehide', () => { if (skinDraw) { skinDraw.s.end(); autosaveDrawing(); } }, true);
function drawUndo() {
  const D = skinDraw; if (!D) return; const st = D.s.undo();
  if (!st) { toast('Nothing more to undo in this drawing. Cancel takes all of it away.', null, null, 2400); return; }
  D.s.changed = true; afterStroke(); toast(`Undid ${st.word}.`, null, null, 1200);
}
function drawRedo() {
  const D = skinDraw; if (!D) return; const st = D.s.redo();
  if (!st) { toast('Nothing to redo.', null, null, 1200); return; }
  D.s.changed = true; afterStroke(); toast(`Redid ${st.word}.`, null, null, 1200);
}
// Where a touch lands on the layer being drawn, in its picture's pixels, or null off it. check: also
// make sure no other skin is in front of it (the other arm), for the first touch of a stroke.
function drawPoint(x, y, check) {
  const D = skinDraw, d = D && decals[D.id]; if (!d || !d.mesh.visible) return null;
  ray.setFromCamera(ndc(x, y), camera);
  const h = (poseView.active ? poseView.withPosed(() => ray.intersectObject(d.mesh, false), [d.mesh]) : ray.intersectObject(d.mesh, false))[0];
  if (!h || !h.uv) return null;
  if (check) { const b = hitBody(x, y); if (b && b.distance < h.distance - 0.012) return null; }
  return uvToArt(h.uv.x, h.uv.y, D.s.W, D.s.H, UV_MARGIN, D.s.flip);
}
const penPressure = (e) => (e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : NaN);
// A one-finger or Pencil touch that starts drawing; false leaves it to the view.
function drawDown(e) {
  const D = skinDraw; if (!D) return false;
  const pen = e.pointerType === 'pen';
  if (pen && drawFingers && !D.penNote) { D.penNote = true; drawFingers = false; try { localStorage.setItem('ia-draw-fingers', 'off'); } catch { /* private mode */ } toast('The Pencil draws, so fingers now move the view. Fingers draw turns it back.', null, null, 4200); renderDrawBar(); }
  if (!pen && !drawFingers && e.pointerType !== 'mouse') return false;
  const a = drawPoint(e.clientX, e.clientY, true);
  if (!a) return pen; // the Pencil never turns the view: a stroke started off the layer draws once it reaches it
  D.s.begin(a[0], a[1], penPressure(e)); needsRender = true; return true;
}
function drawMove(e) {
  const S = skinDraw && skinDraw.s; if (!S) return;
  const evs = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [], list = evs.length ? evs.slice(-8) : [e];
  for (const q of list) {
    if (!S.stroke) { const b = drawPoint(q.clientX, q.clientY, true); if (b) S.begin(b[0], b[1], penPressure(q)); continue; }
    const a = drawPoint(q.clientX, q.clientY, false);
    if (!a) { if (S.end()) afterStroke(); continue; } // off the layer: this part of the stroke ends, and goes on when it comes back
    S.extend(a[0], a[1], penPressure(q));
  }
  needsRender = true;
}
function drawUp(young) { const S = skinDraw && skinDraw.s; if (!S) return; if (young) S.drop(); else if (S.end()) afterStroke(); needsRender = true; renderDrawBar(); }
function renderDrawBar() {
  const D = skinDraw; $('#drawBar').hidden = !D; if (!D) return;
  const s = D.s, t = state.tattoos.find((q) => q.id === D.id);
  for (const b of document.querySelectorAll('#dbTools [data-tool]')) { b.setAttribute('aria-pressed', String(b.dataset.tool === s.tool)); if (b.dataset.tool === 'area') b.hidden = !s.hasArea; }
  $('#dbAreaRow').hidden = s.tool !== 'area';
  for (const b of document.querySelectorAll('#dbAreaMode [data-amode]')) b.setAttribute('aria-pressed', String((b.dataset.amode === 'add') === s.areaAdd));
  const inkTool = s.tool === 'pencil' || s.tool === 'brush';
  $('#dbColorRow').hidden = !inkTool; $('#dbOpBox').hidden = !inkTool;
  if ($('#dbColor').value !== s.color) $('#dbColor').value = s.color;
  for (const b of document.querySelectorAll('#dbSwatches [data-c]')) b.setAttribute('aria-pressed', String(b.dataset.c === s.color));
  $('#dbSizeWord').textContent = s.tool === 'area' ? `Size ${fmtMm(s.sizeMm * 4)}` : `Size ${fmtMm(s.sizeMm)}`;
  $('#dbOpWord').textContent = `Opacity ${Math.round(s.opacity * 100)}%`;
  $('#dbClip').hidden = !s.hasArea; $('#dbClip').setAttribute('aria-pressed', String(s.clip));
  $('#dbFingers').setAttribute('aria-pressed', String(drawFingers));
  const from = D.from && state.tattoos.find((q) => q.id === D.from);
  $('#dbWhereRow').hidden = !(from && canDrawOn(from) && !s.history.count && !s.changed && !D.autoKey);
  for (const b of document.querySelectorAll('#dbWhere [data-where]')) b.setAttribute('aria-pressed', String((b.dataset.where === 'new') === D.fresh));
  $('#dbAsk').hidden = !D.ask; $('#dbMain').hidden = D.ask;
  $('#dbState').textContent = t ? (D.fresh ? t.name : `On ${t.name || 'the tattoo'}`) : '';
}
$('#dbTools').addEventListener('click', (e) => { const b = e.target.closest('[data-tool]'); if (!b || !skinDraw) return; skinDraw.s.setTool(b.dataset.tool); drawPrefs.tool = b.dataset.tool; needsRender = true; renderDrawBar(); });
$('#dbAreaMode').addEventListener('click', (e) => { const b = e.target.closest('[data-amode]'); if (!b || !skinDraw) return; skinDraw.s.areaAdd = b.dataset.amode === 'add'; renderDrawBar(); });
function drawColor(c) { if (!skinDraw || !/^#[0-9a-f]{6}$/i.test(c)) return; skinDraw.s.color = drawPrefs.color = c.toLowerCase(); renderDrawBar(); }
$('#dbColor').addEventListener('input', (e) => drawColor(e.target.value));
$('#dbSwatches').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) drawColor(b.dataset.c); });
$('#dbSize').addEventListener('input', (e) => { drawPrefs.size = +e.target.value; if (skinDraw) skinDraw.s.sizeMm = drawMm(drawPrefs.size); renderDrawBar(); });
$('#dbOpacity').addEventListener('input', (e) => { drawPrefs.opacity = +e.target.value; if (skinDraw) skinDraw.s.opacity = drawPrefs.opacity / 100; renderDrawBar(); });
$('#dbClip').addEventListener('click', () => { if (!skinDraw) return; skinDraw.s.setClip(!skinDraw.s.clip); needsRender = true; renderDrawBar(); });
$('#dbFingers').addEventListener('click', () => { drawFingers = !drawFingers; try { localStorage.setItem('ia-draw-fingers', drawFingers ? 'on' : 'off'); } catch { /* private mode */ } if (skinDraw) skinDraw.penNote = true; renderDrawBar(); toast(drawFingers ? 'Fingers draw. Two fingers still move the view.' : 'Fingers move the view. The Pencil draws.', null, null, 2400); });
$('#dbWhere').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-where]'), D = skinDraw; if (!b || !D || D.busy) return;
  const want = b.dataset.where; if ((want === 'new') === D.fresh) return;
  const from = state.tattoos.find((q) => q.id === D.from); cancelSkinDraw();
  if (from) await drawOnTattoo(state.tattoos.find((q) => q.id === from.id), want);
});
$('#dbDone').addEventListener('click', () => finishSkinDraw().catch((e) => { if (skinDraw) skinDraw.busy = false; toast(couldNot('keep the drawing', e)); }));
$('#dbCancel').addEventListener('click', () => { const D = skinDraw; if (!D) return; if (D.s.history.count || D.autoKey) { D.ask = true; renderDrawBar(); } else cancelSkinDraw(); });
$('#dbKeep').addEventListener('click', () => { if (skinDraw) { skinDraw.ask = false; renderDrawBar(); } });
$('#dbDiscard').addEventListener('click', () => { cancelSkinDraw(); toast('Drawing thrown away.'); });
$('#drawSkin').addEventListener('click', () => { if (skinDraw) return; startPaint(); });
$('#pmHere').addEventListener('click', () => { toggle('#pcMenu', false); startPaint(); });
$('#bDrawOn').addEventListener('click', () => drawOnTattoo(sel(), 'new').catch((e) => toast(couldNot('start drawing', e))));
// keys while drawing: P B E A pick the tool, [ and ] change the size, Enter keeps it
document.addEventListener('keydown', (e) => {
  if (!skinDraw || e.altKey || e.metaKey || e.ctrlKey || modalUp()) return;
  const tgt = e.target; if (tgt && tgt.closest && tgt.closest('input,textarea,select,[contenteditable]')) return;
  const tools = { p: 'pencil', b: 'brush', e: 'eraser', a: 'area' }, k = e.key.toLowerCase(), s = skinDraw.s;
  if (tools[k] && (k !== 'a' || s.hasArea)) { s.setTool(tools[k]); drawPrefs.tool = tools[k]; needsRender = true; }
  else if (k === '[' || k === ']') { drawPrefs.size = Math.max(0, Math.min(100, drawPrefs.size + (k === ']' ? 5 : -5))); s.sizeMm = drawMm(drawPrefs.size); $('#dbSize').value = drawPrefs.size; }
  else if (e.key === 'Enter') { finishSkinDraw(); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { /* never removes the layer while drawing */ }
  else return;
  e.preventDefault(); e.stopImmediatePropagation(); renderDrawBar();
}, true);
async function bringBackNewDrawing(blob, p, idea = null) {
  const url = URL.createObjectURL(blob);
  let im; try { im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That picture could not be opened.')); i.src = url; }); } finally { URL.revokeObjectURL(url); }
  const w = im.naturalWidth, h = im.naturalHeight;
  if (Math.abs(w - h) > Math.max(w, h) * 0.02) { toast('That picture is not the square guide. Copy All from the canvas the guide opened in.'); return; }
  const s = Math.min(1, 2048 / w), c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
  const px = g.getImageData(0, 0, c.width, c.height).data;
  if (clearShare(px) < 0.02) { toast('The guide came back too. In Procreate, hide the guide layer, then Copy All again and tap Paste.'); return; }
  const box = inkBox(px, c.width, c.height); if (!box) { toast('Nothing drawn came back. Show your drawing layer in Procreate and Copy All again.'); return; }
  const cut = document.createElement('canvas'); cut.width = box.px[2]; cut.height = box.px[3]; cut.getContext('2d').drawImage(c, box.px[0], box.px[1], box.px[2], box.px[3], 0, 0, box.px[2], box.px[3]);
  // The guide shows the body upright (x to the right, y down), like any picture you upload, so
  // the drawing goes on like an upload: its middle on the same plane, then onto the skin.
  const spot = drawingSpot(box, p);
  if (idea && !idea.valid()) return false;
  const src = cut.toDataURL('image/png');
  const beforeUndo = undoStack.slice(), beforeRedo = redoStack.slice();
  cancelGesture(); snapshot();
  let t;
  try {
    t = await addImage(src, idea?.name || 'New tattoo', spot);
  } finally {
    if (!t) {
      undoStack.splice(0, undoStack.length, ...beforeUndo);
      redoStack.splice(0, redoStack.length, ...beforeRedo); refreshUndo();
    }
  }
  if (!t) { toast('That drawing could not be added. Nothing changed.'); return false; }
  t.status = 'planned';
  if (!idea) { writePending(null); drawGuideUrl = null; }
  selectedId = t.id; commit();
  toast(idea ? `${t.name} is on your body as a planned tattoo.` : 'Your drawing is on the body as a new tattoo, where you painted.', 'Undo', undo);
  return true;
}
async function bringBackFromProcreate(blob) {
  const now = procreatePending();
  if (now?.p.kind === 'new') return bringBackNewDrawing(blob, now.p.patch);
  if (!now) { toast('That tattoo is no longer in this project.'); writePending(null); renderProcreateBar(); return; }
  const pic = await normalisePicture(blob), key = uid(); images[key] = pic.dataUrl;
  if (!await loadImg(key)) { delete images[key]; toast('That picture could not be opened. Nothing changed.'); return; }
  const id = now.t.id; cancelGesture(); snapshot();
  const was = new Map(state.tattoos.map((q) => [q.id, q]));
  const rev = applyArtworkRevision(state, id, key, pic.aspect, { linked: false });
  state = rev.nextState;
  for (const cid of rev.changedIds) keepVersion(was.get(cid), state.tattoos.find((x) => x.id === cid));
  const t = state.tattoos.find((x) => x.id === id);
  // the picture came back as it looks on the body, mirror and flip already in it
  t.flip = false; t.imageTopDown = true;
  if (rev.artworkId) { const r = state.artworks[rev.artworkId]; delete r.cleanup; r.editedIn = 'Procreate'; }
  writePending(null); selectedId = id; commit();
  toast(`${t.name || 'Tattoo'} updated from Procreate, same place and size. Your earlier artwork is kept.`, 'Undo', undo);
}
$('#bProcreate').addEventListener('click', editInProcreate);
// a second tap while the first paste is still coming in does nothing: it ran a second bring back,
// which said the tattoo was no longer in this project (QA batch 72)
$('#pcPaste').addEventListener('click', oneAtATime(async () => {
  let blob = null;
  try { blob = await clipboardImage(); } catch (_) { /* refused or nothing there */ }
  if (!blob) { toast('No picture copied yet. In Procreate, swipe down with three fingers, tap Copy All, then come back and tap Paste.'); return; }
  await bringBackFromProcreate(blob).catch((e) => toast(couldNot('bring it back', e)));
}));
$('#pcFile').addEventListener('click', () => $('#procreateFile').click());
$('#procreateFile').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) bringBackFromProcreate(f).catch((err) => toast(couldNot('bring it back', err))); });
$('#pcCancel').addEventListener('click', () => { writePending(null); renderProcreateBar(); });
// a keyboard paste works too while a tattoo is out in Procreate
document.addEventListener('paste', (e) => {
  if (paint?.forIdeas && modalUp()) return;
  if (e.defaultPrevented || e.target.closest?.('input,textarea,[contenteditable]')) return;
  if (procreatePending()) {
    const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/'));
    if (f) { e.preventDefault(); bringBackFromProcreate(f).catch((err) => toast(couldNot('bring it back', err))); }
    return;
  }
  // a keyboard paste on the body view: a copied picture comes in as a new tattoo (a full-screen
  // workspace, the drawing bar and dialogs keep their own paste)
  if (skinDraw || paint || modalUp() || ['#tryOn', '#wrapStudio', '#stencilSheet', '#measurePad', '#inkLook'].some((q) => shown(document.querySelector(q)))) return;
  const got = fromPasteData(e.clipboardData);
  if (!got.blob && !got.url) return; // text on the clipboard: nothing to do here
  e.preventDefault(); pasteArt(got, 'keys');
});
$('#bCleanup').addEventListener('click',()=>cleanupSelected(false).catch(e=>toast(couldNot('open Clean up',e))));
$('#bCleanupLinked').addEventListener('click',()=>cleanupSelected(true).catch(e=>toast(couldNot('open Clean up',e))));
$('#liveGuides').addEventListener('change',()=>{$('#snapGuides').disabled=!$('#liveGuides').checked;if(!$('#liveGuides').checked)$('#snapGuides').checked=false;clearLiveGuides();});
$('#snapGuides').addEventListener('change',clearLiveGuides);
$('#bTapPlace').addEventListener('click',()=>{if(tapPlaceId){tapPlaceId=null;renderSheet();return;}cancelGesture();const t=sel();if(!t||t.locked||t.hidden||t.status==='existing')return;tapPlaceId=t.id;renderSheet();toast('Tap the body to place it. Drag to adjust the view first.');});
$('#cancelTapPlace').addEventListener('click',()=>{tapPlaceId=null;renderSheet();});
$('#bDone').addEventListener('click', () => select(null));
// press and hold Undo (or right-click it) for the list of steps to go back through
let undoHold = 0, undoHeld = false;
$('#undo').addEventListener('pointerdown', () => { undoHeld = false; clearTimeout(undoHold); undoHold = setTimeout(() => { undoHeld = true; openHistory(); }, 500); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('#undo').addEventListener(ev, () => clearTimeout(undoHold));
$('#undo').addEventListener('contextmenu', (e) => { e.preventDefault(); clearTimeout(undoHold); undoHeld = true; openHistory(); });
$('#historyList').addEventListener('click', (e) => { const b = e.target.closest('[data-steps]'); if (!b) return; toggle('#historyPop', false); undoSteps(+b.dataset.steps); });
$('#undo').addEventListener('click', (e) => { if (undoHeld) { undoHeld = false; e.preventDefault(); return; } undo(); });
$('#redo').addEventListener('click', redo);
$('#viewLock').addEventListener('click', () => { cancelGesture(); setViewLock(!viewLocked); });
// Fold the edit panel down to its name line, to see more of the body while it stays selected
{ let min = false; try { min = localStorage.getItem('ia-sheet-min') === '1'; } catch { /* private mode */ }
  const setMin = (v) => { min = !!v; $('#sheet').classList.toggle('min', min); const b = $('#bSheetMin'); b.setAttribute('aria-expanded', String(!min)); b.setAttribute('aria-label', min ? 'Open the panel' : 'Fold the panel down'); b.title = b.getAttribute('aria-label'); try { localStorage.setItem('ia-sheet-min', min ? '1' : '0'); } catch { /* private mode */ } };
  setMin(min); $('#bSheetMin').addEventListener('click', () => { if (document.body.classList.contains('ld-opts') && layersDock) { layersDock.closeOptions(); return; } setMin(!min); if (min) markTried('sheetMin'); }); }
$('#emptyAdd').addEventListener('click', () => openAdd($('#emptyAdd')));
$('#emptyDraw').addEventListener('click', () => $('#drawNew').click());
$('#full').addEventListener('click', () => { cancelGesture(); toggle('#bodyPop', false); select(null); if (viewLocked) lockNote(); else fullBody(); });
// Before / after: left of the line shows only ink already on the body, right shows the plans too.
const beforeAfter = createBeforeAfter({ after: $('#stage'), onChange: () => { needsRender = true; $('#baBtn').setAttribute('aria-pressed', String(beforeAfter.on)); } });
function plannedShown() { return state.tattoos.filter((t) => t.status !== 'existing' && decals[t.id] && decals[t.id].mesh.visible); }
function hidePlanned() {
  const off = [];
  for (const t of state.tattoos) { const d = decals[t.id]; if (!d || t.status === 'existing') continue; off.push([d.mesh, d.mesh.visible], [d.outline, d.outline.visible]); d.mesh.visible = false; d.outline.visible = false; }
  return () => { for (const [m, v] of off) m.visible = v; };
}
function posedInk() { return poseView.active ? Object.values(decals).flatMap((d) => [d.mesh, d.outline]) : []; }
function drawFrame() {
  clothes.sync(shapeKey, poseView.version); if (selfV.mode === 'seen') selfSeenSync();
  const eyes = selfV.mode === 'eyes', put = eyes ? selfHideHead() : null;
  try { poseView.withPosed(() => { const g = body.geometry, idx = g.index; if (eyes) g.setIndex(selfHeadless()); try { if (beforeAfter.on) beforeAfter.render(renderer, scene, camera, hidePlanned); else renderer.render(scene, camera); } finally { if (eyes) g.setIndex(idx); } }, posedInk()); } finally { if (put) put(); }
}
/* ---------- poses ---------- */
const POSE_FIRST = ['relaxedSides', 'raisedBoth', 'doubleBiceps', 'reachForward', 'twist', 'seated', 'squat'];
// The body poses in the main view; ink follows and can still be placed. Nothing is saved.
{
  const list = $('#poseList');
  for (const group of POSE_GROUPS) {
    const keys = Object.keys(POSE_CATALOG).filter((k) => POSE_CATALOG[k].group === group); if (!keys.length) continue;
    if (group !== 'Standing') { const h = document.createElement('h4'); h.textContent = group; list.append(h); }
    const grid = document.createElement('div'); grid.className = 'posegrid'; list.append(grid);
    for (const k of keys) { const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.dataset.pose = k; b.textContent = POSE_CATALOG[k].label; grid.append(b); }
    // the simple screen starts with the handful people ask for (POSE_FIRST); every other one is a tap away
    if (group === 'Standing') for (const k of POSE_FIRST) { const b = document.createElement('button'); b.className = 'btn pose-first'; b.type = 'button'; b.dataset.poseFirst = k; b.textContent = POSE_CATALOG[k].label; grid.append(b); }
    else { grid.classList.add('pose-more'); grid.previousElementSibling.classList.add('pose-more'); }
  }
  for (const [k, m] of Object.entries(MOTION_CATALOG)) { const o = document.createElement('option'); o.value = k; o.textContent = m.label; $('#motionKind').append(o); }
}
function poseLabel() { const k = poseView.key; return k === 'motion' ? MOTION_CATALOG[poseView.motion.kind].label : k === 'custom' ? (selfV.mode === 'mirror' ? 'Mirror selfie' : 'Custom') : POSE_CATALOG[k] ? POSE_CATALOG[k].label : 'Standing'; }
function renderPose() {
  const k = poseView.key, m = poseView.motion;
  $('#poseBtn').textContent = poseView.active || m.playing ? 'Pose: ' + poseLabel() : 'Pose';
  $('#poseBtn').setAttribute('aria-expanded', String(!$('#posePop').hidden));
  document.querySelectorAll('#poseList [data-pose]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pose === k)));
  document.querySelectorAll('#poseList [data-pose-first]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.poseFirst === k)));
  $('#motionKind').value = m.kind; $('#motionPlay').textContent = m.playing ? 'Pause' : 'Play'; $('#motionPlay').setAttribute('aria-pressed', String(m.playing));
  document.querySelectorAll('#posePop [data-speed]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.speed === m.speed)));
  if (!scrubbing) $('#motionScrub').value = k === 'motion' ? Math.round(m.phase * 100) : 0;
}
let scrubbing = false;
// a step that needs the standing body offers to stand it up right there, not only says so (2026-12-14 QA)
function poseFirst(msg) { toast(msg, 'Stand up', () => { cancelGesture(); poseView.choose('neutral'); renderPose(); setTimeout(afterPoseChange, 320); }, 7000); }
function afterPoseChange() { spotCache.clear(); const t = sel(); if (t && !gest) requestAnimationFrame(() => { if (sel() === t && poseView.settled()) revealTattoo(t); }); }
$('#poseBtn').addEventListener('click', () => { cancelGesture(); toggle('#bodyPop', false); toggle('#lightPop', false); toggle('#clothesPop', false); toggle('#agePop', false); toggle('#posePop'); renderPose(); });
// poses that bend an elbow or a knee well past straight, for New to try
const BENT_JOINT = new Set(['guard', 'elbow', 'rightElbow', 'leftBiceps', 'rightBiceps', 'doubleBiceps', 'squat', 'seated', 'kneeLeft', 'kneeRight']);
$('#poseList').addEventListener('click', (e) => { const q = e.target.closest('[data-pose-first]'); if (q) { $(`#poseList [data-pose="${q.dataset.poseFirst}"]`).click(); return; } const b = e.target.closest('[data-pose]'); if (!b) return; cancelGesture(); if (b.dataset.pose === 'relaxedSides') markTried('relaxedArms'); else if (POSE_CATALOG[b.dataset.pose] && POSE_CATALOG[b.dataset.pose].group === 'Straight arms') markTried('straightArms'); if (b.dataset.pose === 'seated') markTried('seatedHands'); if (BENT_JOINT.has(b.dataset.pose)) markTried('bentJoint'); poseView.choose(b.dataset.pose); renderPose(); setTimeout(afterPoseChange, 320); });
$('#motionKind').addEventListener('change', () => {
  const kind = $('#motionKind').value;
  if (['jacks', 'press', 'stretch'].includes(kind)) markTried('armLift');
  poseView.scrub(0, kind);
  if ($('#motionPlay').getAttribute('aria-pressed') === 'true') poseView.play();
  renderPose();
});
$('#motionPlay').addEventListener('click', () => { if (poseView.motion.playing) poseView.pause(); else poseView.play($('#motionKind').value); renderPose(); });
document.querySelectorAll('#posePop [data-speed]').forEach((b) => b.addEventListener('click', () => { poseView.speed = +b.dataset.speed; renderPose(); }));
$('#motionScrub').addEventListener('input', () => { scrubbing = true; poseView.scrub($('#motionScrub').value / 100, $('#motionKind').value); scrubbing = false; renderPose(); });
$('#motionScrub').addEventListener('change', afterPoseChange);
renderPose();
/* ---------- clothes ---------- */
// Everyday clothes drawn over the body, to see which tattoos show. Only for looking: not saved.
{
  const fill = (host, list, part) => { for (const [k, label] of Object.entries(list)) { const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.dataset[part] = k; b.textContent = label; $(host).append(b); } };
  fill('#clothesTop', TOPS, 'top'); fill('#clothesBottom', BOTTOMS, 'bottom'); fill('#clothesHair', HAIR, 'hair');
}
function clothesLabel() { const c = clothes.choice, parts = []; if (c.top !== 'none') parts.push(TOPS[c.top]); if (c.bottom !== 'none') parts.push(BOTTOMS[c.bottom]); if (c.hair !== 'none') parts.push('hair'); return parts.join(' + '); }
// Which visible tattoos the clothes hide, partly hide or leave showing.
function clothesReport() {
  const c = clothes.choice; if (c.top === 'none' && c.bottom === 'none' && c.hair === 'none') return null;
  const out = { covered: [], partly: [], showing: [] };
  for (const t of state.tattoos) {
    if (t.hidden) continue; const d = decals[t.id]; const sup = d && d.mesh.geometry.userData.supports;
    const share = clothes.coveredShare(sup); (share >= 0.9 ? out.covered : share > 0.1 ? out.partly : out.showing).push(t.name || 'Untitled');
  }
  return out;
}
function renderClothes() {
  const c = clothes.choice, label = clothesLabel();
  $('#clothesBtn').textContent = label ? 'Clothes: ' + label : 'Clothes';
  $('#clothesBtn').setAttribute('aria-expanded', String(!$('#clothesPop').hidden));
  document.querySelectorAll('#clothesTop [data-top]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.top === c.top)));
  document.querySelectorAll('#clothesBottom [data-bottom]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.bottom === c.bottom)));
  document.querySelectorAll('#clothesHair [data-hair]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hair === c.hair)));
  const r = clothesReport(), list = (a) => a.join(', ');
  $('#clothesShow').textContent = !r ? '' : !state.tattoos.some((t) => !t.hidden) ? 'Add a tattoo to see whether it shows.' :
    [r.covered.length ? 'Covered: ' + list(r.covered) + '.' : 'Nothing fully covered.', r.partly.length ? 'Partly showing: ' + list(r.partly) + '.' : '', r.showing.length ? 'Showing: ' + list(r.showing) + '.' : ''].filter(Boolean).join(' ');
}
function setClothes(next) { clothes.set(next); clothes.sync(shapeKey, poseView.version); needsRender = true; renderClothes(); }
$('#clothesBtn').addEventListener('click', () => { cancelGesture(); toggle('#posePop', false); toggle('#lightPop', false); toggle('#bodyPop', false); toggle('#agePop', false); toggle('#clothesPop'); renderClothes(); });
$('#clothesTop').addEventListener('click', (e) => { const b = e.target.closest('[data-top]'); if (b) setClothes({ top: b.dataset.top }); });
$('#clothesBottom').addEventListener('click', (e) => { const b = e.target.closest('[data-bottom]'); if (b) setClothes({ bottom: b.dataset.bottom }); });
$('#clothesHair').addEventListener('click', (e) => { const b = e.target.closest('[data-hair]'); if (b) setClothes({ hair: b.dataset.hair }); });
renderClothes();

/* ---------- aging: how the ink looks after some years (view only, not saved) ---------- */
function renderAging() {
  const a = AGES.find((x) => x.years === agingYears);
  // with Always show my ink healed on, Healed is the everyday look, so only another age is a preview
  $('#ageBtn').textContent = agingYears !== (healedLook ? 1 : 0) ? 'Aging: ' + a.label : 'Aging';
  $('#healedLook').checked = healedLook;
  $('#ageBtn').setAttribute('aria-expanded', String(!$('#agePop').hidden));
  document.querySelectorAll('#ageChoices [data-years]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.years === agingYears)));
}
function setAging(years) { agingYears = AGES.some((a) => a.years === years) ? years : 0; syncDecals(); renderAging(); }
$('#ageChoices').innerHTML = AGES.map((a) => `<button class="btn" type="button" data-years="${a.years}">${a.label}</button>`).join('');
$('#ageBtn').addEventListener('click', () => { cancelGesture(); toggle('#posePop', false); toggle('#lightPop', false); toggle('#bodyPop', false); toggle('#clothesPop', false); toggle('#agePop'); renderAging(); });
$('#ageChoices').addEventListener('click', (e) => { const b = e.target.closest('[data-years]'); if (b) setAging(+b.dataset.years); });
$('#healedLook').addEventListener('change', (e) => { healedLook = e.target.checked; try { localStorage.setItem('ia-healed', healedLook ? '1' : '0'); } catch { /* no storage */ } setAging(healedLook ? 1 : 0); if (healedLook) markTried('healedLook'); });
renderAging();
/* ---------- light: studio, daylight, warm room or midday sun (view only, kept on this device) ---------- */
let lightId = applyLight(readLight(), { hemi, key, rim, rim2 });
function renderLight() {
  const L = LIGHTS.find((l) => l.id === lightId);
  $('#lightBtn').textContent = lightId === 'studio' ? 'Light' : 'Light: ' + L.label;
  $('#lightBtn').setAttribute('aria-expanded', String(!$('#lightPop').hidden));
  document.querySelectorAll('#lightChoices [data-light]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.light === lightId)));
}
function setLight(id) { if (id !== 'studio') markTried('light'); lightId = applyLight(id, { hemi, key, rim, rim2 }); writeLight(lightId); needsRender = true; renderLight(); }
$('#lightChoices').innerHTML = LIGHTS.map((l) => `<button class="btn" type="button" data-light="${l.id}">${l.label}</button>`).join('');
$('#lightBtn').addEventListener('click', () => { cancelGesture(); toggle('#newPop', false); toggle('#posePop', false); toggle('#bodyPop', false); toggle('#clothesPop', false); toggle('#agePop', false); toggle('#lightPop'); renderLight(); });
$('#lightChoices').addEventListener('click', (e) => { const b = e.target.closest('[data-light]'); if (b) setLight(b.dataset.light); });
renderLight();
/* ---------- Quick spots: try the selected tattoo on the usual placements ---------- */
let spotSide = 'L', spotId = null;
function renderSpots() {
  const t = sel(); $('#spotTitle').textContent = t ? `Try ${t.name} on` : 'Try it on';
  document.querySelectorAll('#spotSide [data-side]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === spotSide)));
  document.querySelectorAll('#spotChoices [data-spot]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.spot === spotId)));
  spotNotes(t);
}
// while Try other spots is open it follows the tattoo: its title at once, the notes once a size change settles
let spotsFollowTimer = 0;
function spotsFollow() {
  if (!$('#spotPop') || $('#spotPop').hidden) return;
  const t = sel(); $('#spotTitle').textContent = t ? `Try ${t.name} on` : 'Try it on';
  // at most every quarter second, and never put off for good by a run of redraws;
  // the notes take a moment to work out (about 50 ms), so not while a finger is still moving the tattoo
  const later = () => { spotsFollowTimer = setTimeout(() => { spotsFollowTimer = 0; if ($('#spotPop').hidden) return; if (gest) { later(); return; } const k0 = spotNotesKey; renderSpots(); if (k0 && spotNotesKey && spotNotesKey !== k0) markTried('spotsFollow'); }, 250); };
  if (!spotsFollowTimer) later();
}
// where a spot meets the skin on the standing body: { point, normal, aim }, or null
function spotHit(spot, side) {
  const aim = spotAim(spot, side, POSE_BONES, poseView.restRig().joints); if (!aim) return null;
  const p = new V3(...aim.point), d = new V3(...aim.dir), from = p.clone().addScaledVector(d, 1.5);
  ray.set(from, d.clone().negate());
  // the last skin the ray meets before the bone is this limb's own skin, not an arm in the way
  const hits = ray.intersectObject(body, false).filter((h) => h.distance < 1.5 + 1e-6);
  const h = hits[hits.length - 1]; if (!h) return null;
  return { point: h.point, normal: h.normal.clone().transformDirection(body.matrixWorld).normalize(), aim, tri: h.faceIndex };
}
// Does a piece this size fit a limb spot: round the limb (the loop of skin through the spot, square
// to the limb) and up it (the share of the limb between its joints that a piece can use).
const LIMB_ROOM = {
  'forearm-front': ['lowerarm01', 'wrist', 0.8], 'forearm-back': ['lowerarm01', 'wrist', 0.8],
  'upperarm-out': ['upperarm01', 'lowerarm01', 0.75], 'upperarm-front': ['upperarm01', 'lowerarm01', 0.75],
  'thigh-front': ['upperleg01', 'lowerleg01', 0.75], 'thigh-out': ['upperleg01', 'lowerleg01', 0.75],
  calf: ['lowerleg01', 'foot', 0.75], shin: ['lowerleg01', 'foot', 0.75], wrist: [null, null, 0], ankle: [null, null, 0],
};
let spotEdges = null;
const LIMB_PAIR = { 'forearm-front': 'forearm-back', 'forearm-back': 'forearm-front', 'upperarm-out': 'upperarm-front', 'upperarm-front': 'upperarm-out', 'thigh-front': 'thigh-out', 'thigh-out': 'thigh-front', calf: 'shin', shin: 'calf' };
function spotFit(spot, side, h, t) {
  const lim = LIMB_ROOM[spot.id]; if (!lim || !h || h.tri == null) return '';
  if (!spotEdges) spotEdges = edgeTris(bodyGeo.index.array, bodyGeo.index.count / 3);
  const loop = (hh) => (hh && hh.tri != null ? girthAt(bodyGeo.attributes.position.array, bodyGeo.index.array, hh.tri, hh.point.toArray(), hh.aim.along, spotEdges) : null);
  // the same limb measured from the paired spot too (front and back), so both say the same
  const pair = SPOTS.find((x) => x.id === LIMB_PAIR[spot.id]), both = [loop(h), pair ? loop(spotHit(pair, side)) : null].filter((v) => v > 0);
  const girth = both.length ? both.reduce((a, b) => a + b, 0) / both.length : 0;
  let room = 0;
  if (lim[0]) {
    const J = poseView.restRig().joints, at = (n) => { const b = POSE_BONES.find((x) => x.name === `${n}.${side}`); return b ? [0, 1, 2].map((i) => J[b.head * 3 + i]) : null; };
    const a = at(lim[0]), b = at(lim[1]); if (a && b) room = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * lim[2];
  }
  // the piece's width goes round the limb and its height runs up it (Try other spots turns it so)
  spotFitLast[spot.id] = { girth, room };
  return fitNote(t.width, t.width / t.aspect, girth || 0, room);
}
const spotFitLast = {};
// compare spots: under each spot, how much it usually hurts there and what hides a piece this size
let spotNotesKey = '', spotNotesShown = null;
function spotNotes(t0) {
  const t = t0 && shownSize(t0); // a bent tattoo is compared at the size it fills on the skin
  const off = !t || poseView.active, key = off ? '' : `${shapeKey}|${spotSide}|${t.width.toFixed(4)}|${t.aspect.toFixed(3)}`;
  if (key && key === spotNotesKey) return;
  spotNotesKey = key; spotNotesShown = off ? null : {};
  const d = off ? null : painData(), P = bodyGeo.attributes.position.array, list = off ? null : outfitList();
  const r = t ? Math.max(0.01, Math.min(t.width, t.width / t.aspect) / 2) : 0, r2 = r * r;
  document.querySelectorAll('#spotChoices [data-spot]').forEach((b) => {
    const spot = SPOTS.find((x) => x.id === b.dataset.spot), sub = b.querySelector('.spotsub');
    let note = '';
    const h = !off && spot && spotHit(spot, spotSide);
    if (h) {
      const c = h.point.toArray(), u = painUnder({ pos: P, count: PAIN_N, level: d.smooth, place: d.place, centre: c, radius: r });
      const near = []; for (let v = 0; v < PAIN_N; v++) { if (!d.place[v]) continue; const o = v * 3, x = P[o] - c[0], y = P[o + 1] - c[1], z = P[o + 2] - c[2]; if (x * x + y * y + z * z <= r2) near.push(v); }
      const shares = near.length ? list.map((f) => { let n = 0; for (const v of near) if (f(v)) n++; return n / near.length; }) : null;
      note = spotNote(u ? u.level : null, shares, /leg/.test(spot.bone));
      const fit = spotFit(spot, spotSide, h, t);
      if (fit) note = note ? `${note}, ${fit}` : fit[0].toUpperCase() + fit.slice(1);
    }
    if (sub) { sub.textContent = note; sub.hidden = !note; }
    if (spotNotesShown) spotNotesShown[b.dataset.spot] = note;
  });
}
function spotPlace(id) {
  const t = sel(), spot = SPOTS.find((s) => s.id === id); if (!t || !spot) return false;
  if (poseView.active) { poseFirst('Turn off the pose first, then try spots.'); return false; }
  const hit = spotHit(spot, spotSide); if (!hit) { toast('That spot could not be found on this body.'); return false; }
  const h = hit, aim = hit.aim, n = hit.normal;
  const next = { ...t, pos: h.point.toArray(), normal: n.toArray(), rot: 0 };
  next.rot = turnAlong(frameOf(next).up.toArray(), aim.along, next.normal);
  // the spot it is already on tapped again, or its side tapped again: no step, Redo kept (QA batch 95)
  if (sameSpot({ ...t, rot: 0 }, { ...next, rot: 0 }) && Math.abs(wrapAngle((t.rot || 0) - next.rot)) < 1e-4) { spotId = id; markTried('spots'); userFocus(t); renderSpots(); return true; }
  snapshot();
  t.pos = next.pos; t.normal = next.normal; t.rot = next.rot;
  spotId = id; markTried('spots'); if (spotNotesShown && spotNotesShown[id]) markTried('spotCompare'); commit(); userFocus(t); renderSpots();
  return true;
}
$('#spotChoices').innerHTML = SPOTS.map((s) => `<button class="btn" type="button" data-spot="${s.id}"><span>${s.label}</span><span class="spotsub" hidden></span></button>`).join('');
$('#spotChoices').addEventListener('click', (e) => { const b = e.target.closest('[data-spot]'); if (b) spotPlace(b.dataset.spot); });
$('#spotSide').addEventListener('click', (e) => { const b = e.target.closest('[data-side]'); if (!b) return; spotSide = b.dataset.side; renderSpots(); const s = SPOTS.find((x) => x.id === spotId); if (s && !s.mid) spotPlace(spotId); });
$('#bSpots').addEventListener('click', () => { cancelGesture(); toggle('#newPop', false); toggle('#lightPop', false); toggle('#agePop', false); toggle('#posePop', false); toggle('#bodyPop', false); toggle('#clothesPop', false); const t = sel(); if (t) spotSide = t.pos[0] >= 0 ? 'L' : 'R'; spotId = null; toggle('#spotPop'); renderSpots(); });
/* ---------- Match a photo of me: fit the body sliders to a full-length photo ---------- */
// The photo is read on this device and dropped when the panel closes; only the body settings
// it leads to are kept, and only when Keep this body is tapped. Undo puts the old body back.
const bm = { before: null, busy: false, token: 0, batch: 0, result: null, ink: null, files: [], faceFile: null, faceSize: 0, last: null, lastBase: null, frontShape: null };
function bmShape() { return { figure: state.figure, muscle: state.muscle ?? 0.5, weight: state.weight ?? 0.5, fit: { ...(state.fit || {}) } }; }
function bmSetShape(p) {
  const a = anchorsNow();
  state.weight = p.weight; state.fit = { ...p.fit };
  for (const k of Object.keys(state.fit)) if (!state.fit[k]) delete state.fit[k];
  applyShape(); applyAnchors(a); syncDecals(); renderBody(); needsRender = true;
}
function bmText(msg) { $('#bmText').textContent = msg; }
function bmButtons(fitted) {
  $('#bmKeep').hidden = !fitted; $('#bmBack').hidden = !fitted;
  // the same photos can show the tattoos on you, and a close one can give the body your face
  $('#bmOnPhoto').hidden = !bm.files.length || !state.tattoos.some((t) => !t.hidden && decals[t.id] && decals[t.id].tex);
  $('#bmOnPhoto').textContent = bm.files.length > 1 ? 'See my tattoos on these photos' : 'See my tattoos on this photo';
  $('#bmFace').hidden = !bm.faceFile || face.busy;
  // which way the last photo faces, as read, with a tap to read it the other way
  $('#bmView').hidden = !bm.last || bm.busy;
  const v = bm.last && bm.last.view;
  $('#bmView').querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
}
// move the body into the space beside the panel, seen from the front
function bmFrame() {
  fullBody(0);
  const b = canvas.getBoundingClientRect(), r = $('#bodyMatch').getBoundingClientRect();
  if (r.right < b.right - 200) { const wpp = 2 * goal.r * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / b.height; goal.tx = -((r.right + 12 - b.left) / 2) * wpp; }
}
function bmDraw(res) {
  const c = $('#bmPic'); c.width = res.w; c.height = res.h; const g = c.getContext('2d', { willReadFrequently: true }); // read back for each photo shown (QA batch 63)
  g.drawImage(res.canvas, 0, 0);
  // what was read: the outline lightly, then the joints and the widths measured
  const img = g.getImageData(0, 0, res.w, res.h), d = img.data;
  for (let i = 0; i < res.w * res.h; i++) if (res.mask[i] < 0.5) { d[i * 4] *= 0.45; d[i * 4 + 1] *= 0.45; d[i * 4 + 2] *= 0.45; }
  g.putImageData(img, 0, 0);
  const P = (i) => [res.lm[i].x * res.w, res.lm[i].y * res.h], lw = Math.max(2, res.w / 220);
  g.strokeStyle = '#ffd36b'; g.fillStyle = '#ffd36b'; g.lineWidth = lw;
  // only the joints the photo really shows
  const seen = (i) => { const p = res.lm[i]; return p && (p.visibility ?? 1) >= 0.5 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1; };
  for (const [a, b] of [[11, 12], [11, 23], [12, 24], [23, 24], [23, 25], [24, 26], [25, 27], [26, 28], [11, 13], [13, 15], [12, 14], [14, 16]]) { if (!seen(a) || !seen(b)) continue; g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P(b)); g.stroke(); }
  for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) { if (!seen(i)) continue; g.beginPath(); g.arc(...P(i), lw * 2, 0, Math.PI * 2); g.fill(); }
  if (bm.ink) { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); bm.ink.drawn = k; }
  bmDrawInk();
}
// The tattoos found in the photo: a numbered box round each, solid when it will be added
function bmDrawInk() {
  const ink = bm.ink; if (!ink) return;
  const c = $('#bmPic'), g = c.getContext('2d'), lw = Math.max(2, c.width / 200);
  g.font = `700 ${Math.round(lw * 9)}px system-ui, sans-serif`; g.textBaseline = 'top';
  ink.pieces.forEach((p, i) => {
    const on = ink.on.has(i), m = lw * 3;
    g.setLineDash(on ? [] : [lw * 3, lw * 3]); g.lineWidth = lw * 1.5; g.strokeStyle = on ? '#7ee0b0' : '#ffffff99';
    g.strokeRect(p.x0 - m, p.y0 - m, p.x1 - p.x0 + 2 * m, p.y1 - p.y0 + 2 * m);
    g.setLineDash([]); g.fillStyle = on ? '#7ee0b0' : '#ffffffaa';
    g.fillText(String(i + 1), p.x0 - m, Math.max(0, p.y0 - m - lw * 10));
  });
}
function bmInkRender() {
  const ink = bm.ink; $('#bmInk').hidden = !ink;
  if (!ink) return;
  const n = ink.on.size, all = ink.pieces.length;
  $('#bmInkText').textContent = (all === 1 ? 'I see a tattoo in this photo.' : `I see ${all} tattoos in this photo.`) + (all > 1 ? ' Tap one in the picture to leave it out.' : ' Tap it in the picture to leave it out.');
  $('#bmMirror').hidden = ink.view === 'back'; $('#bmMirror').setAttribute('aria-pressed', String(!!ink.mirror));
  $('#bmInkAdd').disabled = !n || bm.busy;
  $('#bmInkAdd').textContent = n ? `Add ${n === 1 ? 'it' : n} to the body as on my skin` : 'Nothing picked';
}
function bmClearInk() {
  if (bm.ink?.drawn) bm.ink.drawn.width = bm.ink.drawn.height = 0;
  bm.ink = null;
}
// Keep the boxes and picks for this photo when its direction changes. A side
// view measures depth only. The mirror switch belongs to a front view.
async function bmFindInk(res) {
  if (res.view === 'side') return null;
  if (!res.detectedInk) {
    const { findInk } = await import('./photo-ink.js');
    const s = res.lm[11], t = res.lm[12];
    if (!s || !t || (s.visibility ?? 1) < 0.5 || (t.visibility ?? 1) < 0.5) return null;
    const px = res.canvas.getContext('2d').getImageData(0, 0, res.w, res.h).data;
    const found = findInk(px, res.mask, res.w, res.h, res.lm);
    if (!found.pieces.length) return null;
    res.detectedInk = { ...found, px, lm: res.lm, w: res.w, h: res.h, on: new Set(found.pieces.map((_, i) => i)) };
  }
  return { ...res.detectedInk, view: res.view, mirror: false };
}
// The 3D body's joints, flat, for the photo's landmark numbers
function bmJoints() {
  const J = poseView.restRig().joints, at = (name, end = 'head') => { const b = POSE_BONES.find((x) => x.name === name); return [J[b[end] * 3], J[b[end] * 3 + 1]]; };
  return { 11: at('upperarm01.L'), 12: at('upperarm01.R'), 13: at('lowerarm01.L'), 14: at('lowerarm01.R'), 15: at('wrist.L'), 16: at('wrist.R'), 23: at('upperleg01.L'), 24: at('upperleg01.R'), 25: at('lowerleg01.L'), 26: at('lowerleg01.R'), 27: at('lowerleg02.L', 'tail'), 28: at('lowerleg02.R', 'tail') };
}
// Put the picked tattoos on the body where the photo shows them, as already on me. Keeps the
// body the photo made too, all as one undo step.
async function bmInkAdd() {
  const ink = bm.ink; if (!ink || !ink.on.size || bm.busy) return;
  bm.busy = true; bmInkRender();
  try {
    const { cutPiece, inkMapper, mirrorLandmarks, mirrorArt, MIRROR_PAIRS } = await import('./photo-ink.js');
    if (bm.result) { bmSetShape(bm.before); snapshot(); bmSetShape(bm.result); } else snapshot();
    const back = ink.view === 'back', added = [];
    const lm = ink.mirror ? mirrorLandmarks(ink.lm) : ink.lm.slice();
    // If the detector labelled the shoulders the other way round, swap the
    // joint names for this direction without flipping the artwork or photo.
    if ((lm[11].x < lm[12].x) !== back) {
      for (const [a, b] of MIRROR_PAIRS) [lm[a], lm[b]] = [lm[b], lm[a]];
    }
    const map = inkMapper(lm, ink.w, ink.h, bmJoints(), ink.view);
    let n = state.tattoos.filter((t) => /^From photo \d+$/.test(t.name || '')).length;
    for (const i of [...ink.on].sort((a, b) => a - b)) {
      let art = cutPiece(ink.px, ink.w, ink.h, ink.pieces[i], ink.ref, ink.sw);
      let cx = art.x0 + art.w / 2; const cy = art.y0 + art.h / 2;
      if (ink.mirror) { art = mirrorArt(art); cx = ink.w - cx; }
      const m = map && map(cx, cy); if (!m) continue;
      const k = body.scale.x || 1;
      const o = body.localToWorld(new V3(m.x, m.y, back ? -3 : 3)), hit = surfaceAt(o, new V3(0, 0, back ? 1 : -1));
      if (!hit) continue;
      const c = document.createElement('canvas'); c.width = art.w; c.height = art.h; c.getContext('2d').putImageData(new ImageData(art.pixels, art.w, art.h), 0, 0);
      const rot = back ? Math.atan2(m.up[0], m.up[1]) : Math.atan2(-m.up[0], m.up[1]);
      const t = await addImage(c.toDataURL('image/png'), `From photo ${++n}`, { ...hit, width: art.w * m.k * k, rot, opacity: 1 });
      if (!t) continue;
      t.status = 'existing'; t.locked = true; added.push(t);
    }
    if (!added.length) { undoStack.pop(); refreshUndo(); bmInkRender(); bmText('Those tattoos are off the edge of the body. Try a photo that shows more of you.'); return; }
    commit(); markTried('photo-ink');
    bm.result = null; bm.before = null;
    closeBodyMatch(true);
    Object.assign(goal, { theta: back ? Math.PI : 0 }); glide = true; needsRender = true;
    toast(added.length === 1 ? 'Added the tattoo from your photo, marked On my skin. Undo takes it off.' : `Added ${added.length} tattoos from your photo, marked On my skin. Undo takes them off.`, 'Undo', undo);
  } catch (e) { console.error('photo ink', e); bmText('Those tattoos could not be added. Try another photo.'); } finally { bm.busy = false; if (bm.ink) bmInkRender(); }
}
async function bmRun(file) {
  const token = ++bm.token; bm.busy = true; bm.tone = null; bmClearInk(); bmInkRender(); bmButtons(false); bmText('Finding you in the photo...');
  let url = null;
  try {
    url = URL.createObjectURL(file);
    const img = new Image(); img.src = url; await img.decode();
    const res = await readBodyPhotoLazy(img, { frontShape: bm.frontShape ?? undefined }); if (token !== bm.token) return;
    bm.last = res; bm.lastBase = bm.result || bm.before;
    if (!bm.files.includes(file)) bm.files.push(file);
    // a face big enough in the photo to put on the body (straight on, both ears seen)
    const eL = res.lm[7], eR = res.lm[8], fs = eL && eR && (eL.visibility ?? 1) > 0.5 && (eR.visibility ?? 1) > 0.5 && res.view === 'front' ? Math.abs(eL.x - eR.x) * res.w / Math.max(res.w, res.h) : 0;
    if (fs > 0.06 && fs > bm.faceSize) { bm.faceFile = file; bm.faceSize = fs; }
    const ink = await bmFindInk(res).catch(() => null); if (token !== bm.token) return;
    bm.ink = ink;
    bmDraw(res); bmInkRender();
    bm.ratios = res.ratios; bm.read = { ref: res.ref, parts: res.parts, view: res.view, why: res.why }; bm.lm = res.lm;
    if (res.view !== 'side' && Number.isFinite(res.shape) && bm.frontShape == null) bm.frontShape = res.shape;
    if (res.problems.length) { bmText(res.problems.join(' ')); return; }
    bmText('Shaping the body to match...');
    await new Promise((r) => setTimeout(r, 30));
    const { fitToPhoto } = await import('./body-match.js');
    // a second photo builds on the first: it starts from the body the first one made
    const fit = fitToPhoto(res, bm.result || bm.before); if (token !== bm.token) return;
    bmSetShape(fit.params); bm.result = fit.params; bmButtons(true); markTried('body-photo'); if (res.view === 'side' || bm.files.length > 1) markTried('bodyPhotos');
    if (res.ref !== 'height') markTried('body-photo-part');
    bmText(bmSaid(res));
    // a bare back also shows the skin tone: offer it when it differs a lot from the body's
    if (res.view === 'back' && res.canvas) {
      const { backTone } = await import('./body-photo.js');
      const raw = backTone(res.canvas.getContext('2d').getImageData(0, 0, res.w, res.h).data, res.mask, res.w, res.h, res.lm);
      if (raw && !skinCheck(raw)) {
        const n = nearestTone(raw), tone = toneColour(n.depth, n.warmth), [a, b] = [hexToRgb(tone), hexToRgb(skinColor())];
        bm.tone = tone;
        if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 30) toast('Your back shows your skin tone too. Use it on the body?', 'Use tone', () => { snapshot(); state.skinHex = tone; skinOwnOpen = true; skinMat.color.set(state.skinHex); needsRender = true; renderBody(); save(); refreshUndo(); markTried('body-photo-part'); });
      }
    }
  } catch (e) {
    if (token === bm.token) bmText(plainWhy(e, 'That photo could not be read. Try another one.'));
  } finally { if (url) URL.revokeObjectURL(url); if (token === bm.token) { bm.busy = false; bmInkRender(); bmButtons(!!bm.result); } }
}
// What a photo matched, in plain words: "Matched your shoulders, chest and waist from your back."
function bmSaid(res) {
  const names = res.parts.map((k) => PART_NAMES[k]);
  const list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  const whole = res.ref === 'height' && res.view !== 'side';
  if (res.view === 'side') return `Matched how deep your body is from the side: your ${list}.` + (res.notes.length ? ' ' + res.notes.join(' ') : '') + ' Keep it, or add a photo straight on for your widths.';
  let msg = whole ? `Matched your whole body${res.view === 'back' ? ', from the back' : ''}.` : `Matched your ${list}${res.view === 'back' ? ', from your back' : ''}. The rest is as it was.`;
  if (res.notes.length) msg += ' ' + res.notes.join(' ');
  return msg + (whole ? ' Keep it, or put the old one back.' : ' Add another photo to fill in more, or keep this.');
}
async function readBodyPhotoLazy(img, opts) { const { readBodyPhoto } = await import('./body-match.js'); return readBodyPhoto(img, opts); }
// the person says which way the last photo faces: it is read again that way, from the body the
// photos before it made
async function bmSetView(v) {
  const was = bm.last; if (!was || bm.busy || was.view === v) return;
  const token = bm.token;
  const { measurePhoto } = await import('./body-photo.js'), { fitToPhoto } = await import('./body-match.js');
  const res = { ...was, ...measurePhoto(was.lm, was.mask, was.w, was.h, { view: v }) };
  const ink = await bmFindInk(res).catch(() => null);
  if (bm.token !== token || bm.last !== was || bm.busy) return;
  if (ink || bm.ink) markTried('photoDirection');
  bmClearInk();
  bm.ink = ink;
  bm.last = res; bm.read = { ref: res.ref, parts: res.parts, view: res.view, why: res.why }; bm.ratios = res.ratios;
  bmDraw(res); bmInkRender();
  if (res.problems.length) { bmSetShape(bm.lastBase); bm.result = bm.lastBase === bm.before ? null : bm.lastBase; bmButtons(!!bm.result); bmText(res.problems.join(' ')); return; }
  const fit = fitToPhoto(res, bm.lastBase);
  bmSetShape(fit.params); bm.result = fit.params; bmButtons(true); if (v === 'side') markTried('bodyPhotos');
  bmText(bmSaid(res));
}
function openBodyMatch(file) {
  cancelGesture(); closePanels(); toggle('#spotPop', false);
  bm.before = bmShape(); bm.result = null; bm.files = []; bm.faceFile = null; bm.faceSize = 0; bm.last = null; bm.lastBase = null; bm.frontShape = null;
  toggle('#bodyMatch', true); bmFrame();
  const c = $('#bmPic'); c.width = 1; c.height = 1; bmButtons(false); bmText('');
  return bmRun(file);
}
// several photos picked at once: each builds on the ones before it, front, side or back
async function bmFiles(list) {
  const files = [...list].filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|heic|heif|webp)$/i.test(f.name || ''));
  if (!files.length) return;
  const batch = ++bm.batch;
  if ($('#bodyMatch').hidden) await openBodyMatch(files[0]); else await bmRun(files[0]);
  for (const f of files.slice(1)) { if ($('#bodyMatch').hidden || bm.batch !== batch) return; await bmRun(f); }
  if (files.length > 1 && !$('#bodyMatch').hidden && bm.batch === batch && bm.result) bmText(`Read ${files.length} photos. ` + $('#bmText').textContent);
}
function closeBodyMatch(keep) {
  if ($('#bodyMatch').hidden) return;
  bm.token++;
  if (bm.result && !keep) bmSetShape(bm.before);
  if (bm.result && keep) { bmSetShape(bm.before); snapshot(); bmSetShape(bm.result); commit(); toast('Body matched to your photo. Undo puts the old one back.'); }
  bmClearInk();
  bm.result = null; bm.before = null; bm.files = []; bm.faceFile = null; bm.faceSize = 0; bm.last = null; bm.lastBase = null; bm.frontShape = null; bm.batch++;
  const c = $('#bmPic'); c.width = 1; c.height = 1; $('#bodyPhotoFile').value = ''; // drop the photo
  toggle('#bodyMatch', false); fullBody(0);
  import('./body-match.js').then((m) => m.releasePoseFinder()).catch(() => {}); // its model goes a little later
}
$('#bodyPhotoBtn').addEventListener('click', () => { const f = $('#bodyPhotoFile'); f.value = ''; f.click(); });
$('#bodyPhotoFile').addEventListener('change', (e) => { const f = e.target.files; if (f && f.length) bmFiles([...f]); });
$('#bmAgain').addEventListener('click', () => { const f = $('#bodyPhotoFile'); f.value = ''; f.click(); }); // adds to what the earlier photos matched
$('#bmKeep').addEventListener('click', () => closeBodyMatch(true));
$('#bmBack').addEventListener('click', () => { if (bm.result) { bmSetShape(bm.before); bm.result = null; } bmButtons(false); bmText('Put back. Try another photo, or tap Done.'); });
$('#bmClose').addEventListener('click', () => closeBodyMatch(true)); // Done keeps what is showing
// keep the body these photos made, then show the tattoos on the same photos
$('#bmOnPhoto').addEventListener('click', () => { if (bm.busy) return; const files = bm.files.slice(); closeBodyMatch(true); if (files.length) onPhoto.openWith(files); });
$('#bmFace').addEventListener('click', () => { const f = bm.faceFile; if (!f || bm.busy) return; bm.faceFile = null; bmButtons(!!bm.result); faceFromFile(f); });
$('#bmInkAdd').addEventListener('click', () => bmInkAdd());
$('#bmView').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) bmSetView(b.dataset.v); });
$('#bmMirror').addEventListener('click', () => { if (!bm.ink) return; bm.ink.mirror = !bm.ink.mirror; bmInkRender(); });
// tap a found tattoo in the picture to leave it out or put it back
$('#bmPic').addEventListener('click', (e) => {
  const ink = bm.ink; if (!ink || bm.busy) return;
  const c = $('#bmPic'), r = c.getBoundingClientRect(), x = (e.clientX - r.left) * c.width / r.width, y = (e.clientY - r.top) * c.height / r.height;
  const slack = 22 * c.width / r.width; // a finger's worth round each box
  let best = -1, bd = Infinity;
  ink.pieces.forEach((p, i) => { const d = Math.hypot(Math.max(0, p.x0 - x, x - p.x1), Math.max(0, p.y0 - y, y - p.y1)); if (d <= slack && d < bd) { bd = d; best = i; } });
  if (best < 0) return;
  if (ink.on.has(best)) ink.on.delete(best); else ink.on.add(best);
  const g = c.getContext('2d'); g.drawImage(ink.drawn, 0, 0); bmDrawInk(); bmInkRender();
});

/* ---------- My face: a selfie on the 3D head, kept on this device only ---------- */
// The photo (cut to the face, 512px) and its face points live in localStorage 'ia-face', never in
// the project, backups or the shared files' data. Shared pictures show it only while it is on.
const FACE_KEY = 'ia-face';
function faceRead() { try { const f = JSON.parse(localStorage.getItem(FACE_KEY) || 'null'); return f && typeof f.photo === 'string' && Array.isArray(f.lm) && f.lm.length === 478 ? f : null; } catch { return null; } }
function faceWrite(f) { try { if (f) localStorage.setItem(FACE_KEY, JSON.stringify(f)); else localStorage.removeItem(FACE_KEY); return true; } catch { return false; } }
function faceRefresh() { applyShape(); if (typeof syncDecals === 'function') syncDecals(); }
// The head's shape from the photo, on top of the body shape (cached: slider drags call this often)
function faceShapeOffsets() {
  if (!face || !face.saved || face.saved.on === false || !face.uv) return null;
  const P = bodyGeo.attributes.position.array; let h = 0; for (let i = 0; i < P.length; i += 97) h = (h * 31 + Math.round(P[i] * 1e5)) | 0;
  const key = face.version + ':' + h;
  if (faceMorphCache.key !== key) {
    const lm3 = landmarks3D(P, bodyGeo.index.array, FACE_MAP);
    faceMorphCache = { key, off: faceMorph(P, bodyGeo.attributes.normal.array, COUNTS.body + COUNTS.eyes, lm3, face.uv, [EYES.l, EYES.r], 0.85, FACE_DEPTH) };
  }
  return faceMorphCache.off;
}
function faceButtons() {
  const has = !!face.saved, on = has && face.saved.on !== false;
  $('#faceBtn').textContent = face.busy ? 'Finding your face...' : has ? 'Use another face photo' : 'Add my face';
  $('#faceBtn').disabled = face.busy;
  $('#faceRow').hidden = !has; $('#faceShow').textContent = on ? 'Hide my face' : 'Show my face'; $('#faceShow').setAttribute('aria-pressed', String(on));
}
// Front view of the head
function viewFace() {
  const P = bodyGeo.attributes.position.array, c = new V3();
  for (let v = COUNTS.body; v < COUNTS.body + COUNTS.eyes; v++) c.add(new V3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]));
  c.multiplyScalar(1 / COUNTS.eyes); body.localToWorld(c);
  const k = body.scale.y || 1;
  Object.assign(goal, { theta: 0, phi: Math.PI / 2, roll: 0, tx: c.x, ty: c.y - 0.035 * k, tz: c.z, r: 0.75 * k }); glide = true; needsRender = true;
}
async function faceUse(saved, texture) {
  face.uv = texture.uv; face.version++;
  setSkinFace(texture); skinFaceOn(saved.on !== false); faceRefresh(); faceButtons(); if (typeof renderEyes === 'function') renderEyes();
}
async function faceRestore() {
  const f = faceRead(); if (!f) return;
  try {
    const { makeFaceTexture } = await import('./face.js');
    const img = new Image(); img.src = f.photo; await img.decode();
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0);
    const t = makeFaceTexture(c, f.lm.map(([x, y, z]) => ({ x, y, z })), { x: 0, y: 0, s: c.width });
    c.width = c.height = 0;
    face.saved = f; await faceUse(f, { canvas: t.texture, uv: t.uv, iris: t.iris });
  } catch { /* a face that can't be rebuilt just stays off; the photo is kept */ }
}
async function faceFromFile(file) {
  face.busy = true; faceButtons();
  let url = null;
  try {
    url = URL.createObjectURL(file);
    const img = new Image(); img.src = url; await img.decode();
    const { readFacePhoto } = await import('./face.js');
    const r = await readFacePhoto(img);
    const saved = { v: 1, photo: r.photo.toDataURL('image/jpeg', 0.9), lm: r.lm.map((q) => q.map((c) => +c.toFixed(5))), on: true };
    face.saved = saved; const kept = faceWrite(saved);
    face.busy = false; await faceUse(saved, { canvas: r.texture, uv: r.uv, iris: r.iris });
    viewFace(); markTried('face');
    const msg = r.problems[0] || (kept ? 'Your face is on. The photo stays on this device.' : 'Your face is on for now, but this device is out of room to keep it.');
    // the face takes the body's skin tone; offer the photo's tone when they differ a lot
    face.tone = r.tone; const [a, b] = [hexToRgb(r.tone || '#000000'), hexToRgb(skinColor())];
    if (r.tone && !skinCheck(r.tone) && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 40) {
      toast(msg + ' Use the skin tone from this photo too?', 'Use tone', () => { snapshot(); state.skinHex = r.tone; skinOwnOpen = true; skinMat.color.set(state.skinHex); needsRender = true; renderBody(); save(); refreshUndo(); });
    } else toast(msg);
  } catch (e) { toast(plainWhy(e, 'That photo could not be read.')); }
  finally { if (url) URL.revokeObjectURL(url); face.busy = false; faceButtons(); $('#faceFile').value = ''; import('./face.js').then((m) => m.releaseFaceFinder()).catch(() => {}); } // the face model goes a little later (2026-12-03 audit)
}
$('#faceBtn').addEventListener('click', () => { const f = $('#faceFile'); f.value = ''; f.click(); });
$('#faceFile').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) faceFromFile(f); });
$('#faceShow').addEventListener('click', () => { if (!face.saved) return; face.saved.on = face.saved.on === false; faceWrite(face.saved); skinFaceOn(face.saved.on); faceRefresh(); faceButtons(); if (face.saved.on) viewFace(); });
$('#faceRemove').addEventListener('click', () => { face.saved = null; face.uv = null; face.version++; faceWrite(null); setSkinFace(null); faceRefresh(); faceButtons(); renderEyes(); toast('Your face photo is removed from this device.'); });
faceButtons(); faceRestore();

// ---------- Hair ----------
// Very short hair painted on the scalp: bald, shaved or a buzz cut, in a few colours. Kept on this
// device like the Light (not in the project), so a shared project looks the same for everyone.
const HAIR_KEY = 'ia-hair';
const HAIR_NAMES = { black: 'Black', brown: 'Dark brown', chestnut: 'Brown', blond: 'Blond', grey: 'Gray' };
let hair = (() => {
  try {
    const v = JSON.parse(localStorage.getItem(HAIR_KEY) || 'null');
    const hex = v && typeof v.hex === 'string' && /^#[0-9a-f]{6}$/i.test(v.hex) ? v.hex : null;
    if (v && HAIR_STYLES.includes(v.style) && (HAIR_COLOURS[v.colour] || (v.colour === 'photo' && hex))) return { style: v.style, colour: v.colour, hex };
  } catch (_) { /* no storage */ }
  return { style: 'none', colour: 'brown' };
})();
function renderHair() {
  document.querySelectorAll('#hairRow [data-hair]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hair === hair.style)));
  document.querySelectorAll('#beardRow [data-beard]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.beard === beard)));
  document.querySelectorAll('#bodyHairRow [data-bhair]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.bhair === bodyHair)));
  const row = $('#hairCols'); row.hidden = hair.style === 'none' && beard === 'none' && bodyHair === 'none';
  row.replaceChildren();
  for (const [k, c] of Object.entries(HAIR_COLOURS)) row.append(el('button', { class: 'sw', type: 'button', 'data-hair-colour': k, style: `background:${c}`, 'aria-label': 'Hair: ' + HAIR_NAMES[k], onclick: () => setHair(hair.style, k) }));
  // the colour read from a photo of their hair, while there is one
  if (hair.hex) row.append(el('button', { class: 'sw photo', type: 'button', 'data-hair-colour': 'photo', style: `background:${hair.hex}`, 'aria-label': 'Hair: from your photo', onclick: () => setHair(hair.style, 'photo') }));
  for (const b of row.children) { const on = b.dataset.hairColour === hair.colour; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
}
const hairHex = (h) => (h.colour === 'photo' && h.hex) || HAIR_COLOURS[h.colour] || HAIR_COLOURS.brown;
function setHair(style, colour = hair.colour, hex = hair.hex) {
  hair = { style, colour, hex: hex || null }; try { localStorage.setItem(HAIR_KEY, JSON.stringify(hair)); } catch (_) { /* private mode: lasts until reload */ }
  if (style !== 'none') markTried('hair');
  if (style === 'medium') markTried('hair-medium');
  if (style === 'long') markTried('hair-long');
  setSkinHair(style, hairHex(hair)); hairShell.set(style, hairHex(hair)); hairStrands.set(style, hairHex(hair)); setSkinBeard(beard, hairHex(hair)); beardStrands.set(beard, hairHex(hair)); needsRender = true; renderHair(); tuckHair();
}
// A beard (Body > Hair): in the hair's colour, kept on this device like the hair.
const BEARD_KEY = 'ia-beard';
var beard = (() => { try { const v = localStorage.getItem(BEARD_KEY); if (BEARD_STYLES.includes(v)) return v; } catch (_) { /* no storage */ } return 'none'; })();
function setBeard(style) {
  beard = BEARD_STYLES.includes(style) ? style : 'none';
  try { localStorage.setItem(BEARD_KEY, beard); } catch (_) { /* private mode: lasts until reload */ }
  if (beard !== 'none') markTried('beard');
  setSkinBeard(beard, hairHex(hair)); beardStrands.set(beard, hairHex(hair)); needsRender = true; renderHair(); tuckHair();
}
// Body hair (Body > Hair): on the forearms, legs, chest and stomach, in the hair colour. Kept on
// this device like the hair, never in the project.
const BODY_HAIR_KEY = 'ia-body-hair', BODY_HAIR_LEVELS = ['none', 'light', 'full'];
var bodyHair = (() => { try { const v = localStorage.getItem(BODY_HAIR_KEY); if (BODY_HAIR_LEVELS.includes(v)) return v; } catch (_) { /* no storage */ } return 'none'; })();
function setBodyHair(level) {
  bodyHair = BODY_HAIR_LEVELS.includes(level) ? level : 'none';
  try { localStorage.setItem(BODY_HAIR_KEY, bodyHair); } catch (_) { /* private mode: lasts until reload */ }
  if (bodyHair !== 'none') markTried('bodyHair');
  setSkinBodyHair(bodyHair); needsRender = true; renderHair();
}
document.querySelectorAll('#bodyHairRow [data-bhair]').forEach((b) => b.addEventListener('click', () => setBodyHair(b.dataset.bhair)));
setSkinBodyHair(bodyHair);
// Match my hair: read the colour and length from a photo, and put on the nearest style this app
// can show. Undo isn't needed: it changes only how this device shows the body, and the old style
// and colour are a tap away.
const HAIR_STYLE_NAMES = { none: 'Bald', buzz: 'Shaved', short: 'Buzz cut', crop: 'Short', medium: 'Medium', long: 'Long' };
function applyHairReading(r) {
  hairLast = r;
  if (!r.found || r.style === 'none') { setHair('none'); toast('I could not see hair in that photo, so the head is bald. If that is wrong, try a photo with your whole head in it.'); }
  else {
    const style = r.style;
    setHair(style, r.colour ? 'photo' : hair.colour, r.colour || hair.hex);
    toast(style === 'long' ? 'Matched your hair: long, in your color. It shows to just below the shoulders. The photo is not kept.' : `Matched your hair: ${HAIR_STYLE_NAMES[style].toLowerCase()}, in your color. The photo is not kept.`);
  }
  markTried('hair-photo'); viewFace();
}
let hairLast = null;
async function hairFromFile(file) {
  const btn = $('#hairPhotoBtn'); btn.disabled = true; btn.textContent = 'Reading your hair...';
  let url = null;
  try {
    url = URL.createObjectURL(file);
    const img = new Image(); img.src = url; await img.decode();
    const { readHairPhoto } = await import('./face.js');
    applyHairReading(await readHairPhoto(img));
  } catch (e) { toast(plainWhy(e, 'That photo could not be read.')); }
  finally { if (url) URL.revokeObjectURL(url); btn.disabled = false; btn.textContent = 'Match my hair from a photo'; $('#hairPhotoFile').value = ''; import('./face.js').then((m) => { m.releaseHairFinder(); m.releaseFaceFinder(); }).catch(() => {}); }
}
$('#hairPhotoBtn').addEventListener('click', () => { const f = $('#hairPhotoFile'); f.value = ''; f.click(); });
$('#hairPhotoFile').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) hairFromFile(f); });
// Long hair, Medium and a full beard take a moment to grow the first time. The pressed button says so
// for that moment (it is drawn before the work starts). A tap on the row meanwhile waits its turn, and
// only the last one counts.
const growing = new Map();
function growTap(b, slow, run) {
  const row = b.parentElement;
  if (growing.has(row)) { growing.set(row, () => growTap(b, slow, run)); return; }
  if (!slow()) { run(); return; }
  b.classList.add('working'); b.setAttribute('aria-busy', 'true'); markTried('hairWorking');
  growing.set(row, null);
  requestAnimationFrame(() => setTimeout(() => {
    try { run(); } finally {
      b.classList.remove('working'); b.removeAttribute('aria-busy');
      const next = growing.get(row); growing.delete(row); if (next) next();
    }
  }, 0));
}
document.querySelectorAll('#beardRow [data-beard]').forEach((b) => b.addEventListener('click', () => growTap(b, () => beardStrands.slow(b.dataset.beard), () => {
  const was = beard; setBeard(b.dataset.beard);
  if (was === 'none' && beard !== 'none') viewFace();
})));
document.querySelectorAll('#hairRow [data-hair]').forEach((b) => b.addEventListener('click', () => growTap(b, () => hairStrands.slow(b.dataset.hair), () => {
  const was = hair.style; setHair(b.dataset.hair);
  if (was === 'none' && hair.style !== 'none') viewFace();
})));
const hairShell = createHairShell({ THREE, body });
const hairStrands = createHairStrands({ THREE, body, skullMove, moving: () => poseView.motion.playing, build: (R, N, I, H, style) => buildStrands(R, N, I, H, COUNTS.body, style), onChange: () => { needsRender = true; } });
const beardStrands = createHairStrands({ THREE, body, skullMove, field: 'beard', styles: ['full'], build: (R, N, I, B) => buildBeard(R, N, I, B, COUNTS.body), onChange: () => { needsRender = true; } });
setSkinHair(hair.style, hairHex(hair)); hairShell.set(hair.style, hairHex(hair)); hairStrands.set(hair.style, hairHex(hair)); setSkinBeard(beard, hairHex(hair)); beardStrands.set(beard, hairHex(hair)); renderHair();
afterShape = () => { hairStrands.update(); beardStrands.update(); };
// Hair that hangs over the selected tattoo is moved aside while it is selected, so it can be seen
// and placed. Said once the first time.
// (var, not let: renderUI can run before this part of the module has)
var tuckSaid = false, hairReady = true;
function tuckHair() {
  if (!hairReady) return;
  const t = sel(), live = !!(t && !t.hidden), on = live && hairStrands.covers(t.pos), onB = live && beardStrands.covers(t.pos);
  const moved = hairStrands.tuck(on), movedB = beardStrands.tuck(onB);
  if ((moved && on) || (movedB && onB)) {
    if (!tuckSaid) { tuckSaid = true; toast(on ? 'Your hair is moved aside while this tattoo is selected.' : 'Your beard is trimmed back while this tattoo is selected.'); }
  }
}

/* ---------- Eye colour (Body > Eyes): kept on this device, like hair ---------- */
const EYES_KEY = 'ia-eyes';
const EYE_COLOURS = { dark: '#2a1c14', brown: '#4a3524', hazel: '#7a5a2c', green: '#4f6b3a', blue: '#4a6f96', grey: '#7d8790' };
const EYE_NAMES = { photo: 'From my photo', dark: 'Dark brown', brown: 'Brown', hazel: 'Hazel', green: 'Green', blue: 'Blue', grey: 'Gray' };
let eyes = (() => { try { const v = localStorage.getItem(EYES_KEY); if (EYE_COLOURS[v]) return v; } catch (_) { /* no storage */ } return null; })();
function renderEyes() {
  const row = $('#eyeCols'), photo = skinPhotoIrisHex();
  const keys = [...(photo ? ['photo'] : []), ...Object.keys(EYE_COLOURS)];
  if (row.dataset.keys !== keys.join()) {
    row.replaceChildren(...keys.map((k) => el('button', { class: 'sw' + (k === 'photo' ? ' photo' : ''), type: 'button', 'data-eye': k, style: `background:${k === 'photo' ? photo : EYE_COLOURS[k]}`, 'aria-label': 'Eyes: ' + EYE_NAMES[k], title: EYE_NAMES[k], onclick: () => setEyes(k === 'photo' ? null : k) })));
    row.dataset.keys = keys.join();
  }
  // with no pick: the photo's colour if there is a face photo, else brown
  const current = eyes || (photo ? 'photo' : 'brown');
  for (const b of row.children) { const on = b.dataset.eye === current; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
}
function setEyes(k) {
  eyes = k; try { if (k) localStorage.setItem(EYES_KEY, k); else localStorage.removeItem(EYES_KEY); } catch (_) { /* private mode: lasts until reload */ }
  setSkinIris(k ? EYE_COLOURS[k] : null); markTried('eyes'); needsRender = true; renderEyes();
}
$('#eyeCols').addEventListener('click', () => viewFace(), true);
setSkinIris(eyes ? EYE_COLOURS[eyes] : null); renderEyes();

/* ---------- New to try: the newest features, how to try them, and Show me ---------- */
let quietTry = false; // settings arriving from the account tick nothing in New to try
function markTried(id) { if (quietTry || tried.has(id)) return; tried.add(id); writeTried(tried); renderNew(); }
function renderNew() {
  const here = featuresHere(), n = untriedCount(tried, here); $('#newBtn').hidden = n === 0;
  if (!$('#newPop').hidden) { let more = false; for (const f of NEW_FEATURES) if (!newSeen.has(f.id)) { newSeen.add(f.id); more = true; } if (more) writeSeen(newSeen); }
  const u = unseenCount(tried, newSeen, here); $('#newCount').textContent = String(u); $('#newCount').hidden = u === 0;
  $('#newBtn').setAttribute('aria-label', `New to try, ${n} not tried yet` + (u ? `, ${u} new` : '')); $('#newBtn').setAttribute('aria-expanded', String(!$('#newPop').hidden));
  if ($('#newPop').hidden) return;
  $('#newList').replaceChildren(...ordered(tried, here).map((f) => {
    const done = tried.has(f.id);
    const tick = el('button', { class: 'tick', type: 'button', role: 'checkbox', 'aria-checked': String(done), 'aria-label': (done ? 'Tried: ' : 'Not tried yet: ') + f.title, onclick: () => { if (tried.has(f.id)) tried.delete(f.id); else tried.add(f.id); writeTried(tried); renderNew(); } });
    const text = el('div', {}, el('b', { text: f.title }), el('small', { text: f.how }));
    return el('div', { class: 'newrow' + (done ? ' done' : ''), 'data-feature': f.id }, tick, text, el('button', { class: 'btn', type: 'button', text: 'Show me', onclick: () => showMe(f) }));
  }));
}
function openNew(on = true) { closePanels(); toggle('#planMenu', false); $('#newPop').hidden = !on; renderNew(); }
function closePanels() { cancelGesture(); closeAdd(); showLook(false); if (stencilSheet) stencilSheet.close(); if (simple) { simple.close(); simple.tidy(); } if (inkLook) inkLook.close(); if (warpPanel) warpPanel.close(); for (const id of ['#posePop', '#clothesPop', '#agePop', '#lightPop', '#bodyPop', '#share', '#pcMenu', '#newPop', '#findPop']) toggle(id, false); }
// when every tattoo (or every planned one) is only hidden, say so rather than asking for a new one
function hiddenWhy(planned = false) {
  const pool = planned ? state.tattoos.filter((t) => t.status !== 'existing') : state.tattoos;
  if (!pool.length) return null;
  const out = pool.filter((t) => !t.hidden);
  if (!out.length) return planned ? 'Your planned tattoos are hidden. Show one, then try this.' : 'No tattoos are showing. Show one, then try this.';
  // only this screen hides them (2026-12-14 QA): On my skin or Planned at the top of Layers, or a Hide button on its rail
  if (!out.some((t) => viewShows(t))) return `${planned ? 'Your planned tattoos are' : 'Your tattoos are'} hidden on this screen. Tap All at the top of Layers, then try this.`;
  return null;
}
function needTattoo() {
  const t = sel() || state.tattoos.find((x) => !x.hidden) || state.tattoos[0];
  if (!t) { toast('Add a tattoo first, then try this.'); return null; }
  if (sel() !== t) select(t.id, true); else revealTattoo(t);
  return t;
}
var infoQuietUntil = 0, infoByShow = false; // More controls opened by a Show me: pointed at, not tried
const SHOW = {
  fileNames: () => { toggle('#share', true); return ['#cView', 'Tap Picture of this view, then Save or share. The file is named for this project and what it is, with a number that goes up by one each time, like View 1, View 2. Every file you save from Ink It Through is named this way.']; },
  bodyPhotos: () => { toggle('#bodyPop', true); return ['#bodyPhotoBtn', 'Tap Match photos of me and pick a few photos of you at once: straight on, side on and your back.']; },
  onPhoto: () => { showLook(true); return ['#onPhotoBtn', 'Tap On a photo of me and pick a photo of you where your shoulders and hips show. Your planned tattoos land on your skin in it.']; },
  wrapGrab: () => { const t = sel() || state.tattoos.find((x) => !x.hidden && isWrap(x)) || state.tattoos.find((x) => !x.hidden && wrapInfo(x)); if (!t) return [null, 'Put a long piece on an arm or leg, tap Wrap it around under its name, then drag it anywhere on it: sideways turns it around, up or down slides it along.']; if (sel() !== t) select(t.id, true); else revealTattoo(t); renderSheet(); return $('#wrapRow').hidden ? [null, 'Move the tattoo onto an arm or leg: Wrap it around shows under its name. Then drag it anywhere on it, even around the back.'] : [$('#wrapFit').hidden ? '#wrapRow' : '#wrapFit', $('#wrapFit').hidden ? 'It goes all the way around. Drag it anywhere on it: sideways turns it around the limb, up or down slides it along.' : 'Tap Wrap it around: the long side goes around the limb with the ends meeting at the back. Then drag it anywhere on it, sideways to turn it, up or down to slide it.']; },
  layersOnly: () => { layersDock.setOpen(true, true); return ['#ldAdds', 'Every tattoo is in Layers now, and the strip along the bottom is gone. The + adds a tattoo and the pencil opens Procreate. Fold the panel to its slim rail with the arrow and both stay at the top of it.']; },
  nameRoom: () => { const t = needTattoo(); if (!t) return null; layersDock.setOpen(true, true); return ['#name', 'The name box has more room now, and a name too long for it ends in … instead of being cut off. Tap it to see the whole name and type a new one.']; },
  sheetColumn: () => { const t = needTattoo(); if (!t) return null; layersDock.setOpen(true, true); return ['#sheet', 'The panel for a selected tattoo now sits under Layers in the same column at the right, so the body keeps the rest of the screen. The arrow next to the bin folds it down to its name line.']; },
  sheetMin: () => { const t = needTattoo(); if (!t) return null; return ['#bSheetMin', 'Tap this arrow to fold the panel down to its name line and see more of the body. Tap it again to open it.']; },
  statusSwitch: () => { const t = needTattoo(); if (!t) return null; return ['#statusSeg', 'The filled side is what this tattoo is: On my skin for ink you already have, Planned for one you are thinking about. Tap the other side to switch it.']; },
  sittingWords: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; renderInfo(); return ['#estRow', 'Time to tattoo now counts sittings, the same word as the planner under it, and two planned pieces read as Both.']; },
  oneSittingWords: () => { const t = state.tattoos.find((q) => q.status !== 'existing' && !q.hidden); if (!t) { if (!needTattoo()) return null; return ['#bPlanned', 'Tap Planned at the top of the panel to mark this tattoo as planned. Then More controls plans its sittings.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; sitRender(t); return ['#sitBox', 'A piece done in one sitting now reads Sitting and Date, and says when it is healed, with no words about each sitting.']; },
  cropTyped: () => { if (!needTattoo()) return null; return ['#bCleanup', 'Open Clean up, pick Crop and open Exact size in pixels. The box shows on the picture as you type.']; },
  cropKeys: () => { if (!needTattoo()) return null; return ['#bCleanup', 'Open Clean up and pick Crop. Draw a box, then press Return to crop or Escape to clear the box.']; },
  cropHold: () => { if (!needTattoo()) return null; return ['#bCleanup', 'Open Clean up and pick Crop. Start a box anywhere, then drag inside it to move it or a corner or edge to resize it.']; },
  sharedNotSent: () => { toggle('#share', true); return ['#cApprove', 'The page for approval now says Shared, not Sent, once their answers leave the share sheet.']; },
  stillSkin: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; renderInfo(); return ['#stretchRow', 'How it stretches as you move now names squeezing too when the skin barely moves.']; },
  steadySpot: () => { if (!needTattoo()) return null; toggle('#share', true); return ['#cBodyChange', 'If your body changes now says plainly when a spot stays about the same size.']; },
  fineOnSkin: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bInkCheck', 'Ink check on very fine ink already on your skin now just says it will soften with time, not to pick a fine line artist.']; },
  kneeWhere: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; renderInfo(); return ['#whereLine', 'Where it sits now measures from the middle of the knee for a tattoo behind the knee, not just which side.']; },
  finestNamed: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bInkCheck', 'Ink check says how far the finest part stays clear, and names it: lines, gaps, or both when they are about the same width.']; },
  smallPlanSittings: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; renderInfo(); return ['#estRow', 'With two or more planned pieces, the line under this adds up the whole plan, and each piece counts as its own sitting.']; },
  coveredRound: () => { if (!room.on || room.fitId) roomOn(); return [$('#roomCover').hidden ? '#roomText' : '#roomCover', 'This line says how much of each area is covered. A plan too small to change the number now says a little more with your plans.']; },
  deleteOne: () => { showLayersFoot(); return ['#ldSelect', 'Tap Select, pick one tattoo that is on your skin and tap Delete. The question now says Undo brings it back.']; },
  painWord: () => { showLook(true); return ['#painBtn', 'Tap Pain map, then a spot that reads about 8 out of 10. It now says very high, like every other 8.']; },
  saveTimes: () => { toggle('#share', true); return ['#cRecover', 'Tap Find my saves. A save from yesterday now says Yesterday, and one from another year shows its year.']; },
  changesSize: () => (account && account.configured ? (account.showTogether(), ['#acctChanges', 'On a project you work on together, a small size change now reads like 3.05 to 3.15 in, not 3.1 to 3.1 in.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  tryDesigns: () => { layersDock.setOpen(true, true); setTimeout(() => { if ($('#addMenu').hidden) openAdd($('#add')); }, 0); return ['#add', 'Tap the plus, then Try designs here, and paint the spot you are thinking about.']; },
  stencilSheet: () => { toggle('#share', true); return ['#cStencilSheet', 'Stencil sheet lays a tattoo on your printer\'s paper at real size, beside your body. It is on the Stencil for your artist screen too.']; },
  onePlant: () => { toggle('#planMenu', true); return ['#openWrap', 'Tap Measured wrap and save a design with one plant. It now says 1 plant, not 1 plants.']; },
  tenInches: () => { showLook(true); return ['#tapeBtn', 'Measure about ten inches with Tape measure. Just under ten now reads 10 in, not 10.0 in.']; },
  distanceWords: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bInkCheck', 'Ink check says how far its finest lines stay clear. A distance near a meter now reads 1 m, not 100 cm.']; },
  whereNeck: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; renderInfo(); return ['#whereLine', 'Where it sits, the way an artist measures it. High on the back or chest it now says level with the base of the neck, or how far above it.']; },
  messageMarks: () => { toggle('#share', true); return ['#cMessage', 'Every planned tattoo in a few lines of text. A note that ends in a question or an exclamation now keeps its own mark, with no full stop after it.']; },
  undoMany: () => ['#undo', 'Mark a few tattoos on your skin at once, or tap Looks good on all, then tap Undo. It now says what you did to all of them.'],
  undoArt: () => ['#undo', 'Trim a tattoo to its ink or clean it up, then tap Undo. It now says Undid the artwork of and the name, not Undid moving.'],
  changesPlan: () => (account && account.configured ? (account.showTogether(), ['#acctChanges', 'On a project you work on together, this now also shows a note your artist or client wrote about the whole plan when their answers were brought in.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  changesGone: () => (account && account.configured ? (account.showTogether(), ['#acctChanges', 'On a project you work on together, this now also lists a deleted comment, a reference picture taken off the board and a tattoo going back to an earlier design.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  changesFolders: () => (account && account.configured ? (account.showTogether(), ['#acctChanges', 'On a project you work on together, this now also lists a tattoo put in or taken out of a folder, a renamed folder and a change in the order of the layers.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  changesWraps: () => (account && account.configured ? (account.showTogether(), ['#acctChanges', 'On a project you work on together, this now also lists a tattoo locked or unlocked, and a measured wrap added, removed or changed.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  changesNotes: () => (account && account.configured ? (account.showTogether(), ['#acctChanges', 'On a project you work on together, this now also lists a changed note for the artist, new sitting dates, who did a tattoo and paint on the body.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  changesLook: () => (account && account.configured ? (account.showTogether(), ['#acctChanges', 'On a project you work on together, this now also lists a bend, a blend or color change and ink made stronger or fainter.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  findTwins: () => { openFind(true); return ['#findQ', 'Type a tattoo’s name. Two tattoos with the same name each get a line, with where it sits.']; },
  answersByName: () => { $('#ansNote').textContent = ''; toggle('#answers', true); return ['#ansText', 'Paste a reply that answers tattoos by name, like Rose copy: yes. Each name goes to the tattoo it names, and a name two tattoos share asks for their numbers instead.']; },
  planTwins: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; planSitsRender(t); if (!$('#planSits').hidden) return ['#planSits', 'Every planned piece’s sittings in date order. Two pieces with the same name now still warn when one lands while the other is fresh.']; return [null, 'Give two or more planned tattoos a first sitting date in More controls. The plan then warns when one lands while another is still fresh, even when they share a name.']; },
  messageOneSitting: () => { toggle('#share', true); return ['#cMessage', 'For a planned piece done in one sitting with its date picked, the message now says Sitting on and the date, not First sitting.']; },
  oneComment: () => { const n = pinNotes()[0]; if (n) { pinsOn(); if (pins.open !== n.id) openPin(n.id); return ['#pinText', 'With one comment on the project, its heading says Comment, not Comment 1 of 1. With more, it counts them.']; } showLook(true); return ['#pinsBtn', 'Tap Comments and pin one on the body. With one comment its heading says Comment, not Comment 1 of 1.']; },
  calOneSitting: () => { const t = state.tattoos.find((q) => q.status !== 'existing' && !q.hidden); if (!t) { if (!needTattoo()) return null; return ['#bPlanned', 'Tap Planned at the top of the panel to mark this tattoo as planned. Then More controls can add its sitting to your calendar.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; sitRender(t); return ['#sitStart', 'Pick the date, then Add to calendar. For a piece done in one sitting, the calendar now says tattoo sitting, not sitting 1 of 1.']; },
  tripOneSitting: () => { const t = state.tattoos.find((q) => q.status !== 'existing' && !q.hidden); if (!t) { if (!needTattoo()) return null; return ['#bPlanned', 'Tap Planned at the top of the panel to mark this tattoo as planned. Then More controls checks its sitting against a trip.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; sitRender(t); return ['#sitAway', 'Add a trip or beach day. For a piece done in one sitting, the warning now says to move the sitting, not the first sitting.']; },
  oneSitting: () => { const t = state.tattoos.find((q) => q.status !== 'existing' && !q.hidden); if (!t) { if (!needTattoo()) return null; return ['#bPlanned', 'Tap Planned at the top of the panel to mark this tattoo as planned. Then More controls splits it into sittings.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; sitRender(t); return ['#sitBox', 'A piece done in one sitting no longer shows a grayed Weeks between box. It appears once the piece needs two or more sittings.']; },
  addFirst: () => { toggle('#share', true); return ['#cLabels', 'With no tattoos yet, a picture or tool that needs one now says so with an Add tattoo button right in the note, so you can bring one in from there.']; },
  unlockRoom: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; return ['#bRoom', 'Find room for a locked tattoo now offers Unlock in its note: one tap unlocks it and shows where it fits.']; },
  lockEdit: () => { const t = needTattoo(); if (!t) return null; return ['#bLock', 'Lock in place stops taps and drags on the body from moving it. Size, turn, nudge, blend and color here still work, so you can fine-tune it without knocking it.']; },
  lineUp: () => { toggle('#planMenu', true); return ['#openPlacement', 'Tap Line up tattoos, pick the one to move and what to line it up with, then Preview and Apply. One Apply lands it on the line; trying it again says it is already lined up and leaves Undo alone.']; },
  sketchTheme: () => { toggle('#share', true); return ['#cSketch', 'Tap Sketch on a body patch. Its screens match the app now, light or dark.']; },
  plainLibrary: () => { toggle('#planMenu', true); return ['#openArtworkLibrary', 'Tap Artwork library. Its buttons and messages are in everyday words now.']; },
  plainPhotos: () => { toggle('#planMenu', true); return ['#openPhotoFit', 'Tap Line up with your photos and add a photo. Its messages are in everyday words now.']; },
  reviewShare: () => { toggle('#share', true); return ['#cPacket', 'Choose Full artist packet or Ask for approval. Check what goes into your file.']; },
  plainPacket: () => { toggle('#share', true); return ['#cPacket', 'Tap Full artist packet. The page it makes is in everyday words now.']; },
  plainSketch: () => { toggle('#share', true); return ['#cSketch', 'Tap Sketch on a body patch. Its steps, buttons and messages are in everyday words now.']; },
  plainPins: () => { toggle('#planMenu', true); return ['#openBodyTools', 'Tap Pins and drawing on the body. Its tips and the measure line are in everyday words now.']; },
  plainLineUp: () => { toggle('#planMenu', true); return ['#openPlacement', 'Tap Line up tattoos. It asks which tattoo to move, what to do and what to line it up with.']; },
  plainCancel: () => { toggle('#planMenu', true); return ['#openPhotoFit', 'Tap Line up with your photos. The button that leaves without saving reads Cancel, and the weight slider reads Weight.']; },
  fittedName: () => { toggle('#planMenu', true); return ['#openPhotoFit', 'Tap Line up with your photos, change the height and tap Save as a new project. Do it again on that copy: its name keeps one fitted copy ending.']; },
  bodyPins: () => { toggle('#planMenu', true); return ['#openBodyTools', 'Tap Pins and drawing on the body. Tap Save notes and drawing without changing anything: Undo stays as it was.']; },
  artLibrary: () => { toggle('#planMenu', true); return ['#openArtworkLibrary', 'Tap Artwork library. Every picture in the project shows on its card, and Show original sources shows what you first added.']; },
  newName: () => ['#views', 'Ink Atlas is called Ink It Through now. Everything you made is where you left it.'],
  simpleScreen: () => { toggle('#planMenu', true); return ['#simpleCard', 'On, the screen shows only what you need to add a tattoo, place it, compare and share, and More holds the rest. Off, every tool is on the screen.']; },
  guide: () => { toggle('#planMenu', true); return ['#openGuide', 'Tap this for the four-tap start that new people see. Your tattoos stay where they are.']; },
  report: () => { toggle('#planMenu', true); return ['#openReport', 'Say what you think, then Open the email. It shows every line that goes with it, and none of your tattoos or photos do.']; },
  inkColors: () => ['#shareBtn', 'One main button, in ink. Red is kept for the sliders and the outline on the skin.'],
  hideFirst: () => { if (!needTattoo()) return null; return ['#bHide', 'Hide takes this tattoo off the body for now. Show, in the same place, brings it back.']; },
  cleanPanel: () => { if (!needTattoo()) return null; return ['#rSize', 'Size is right here now. Drag it, or drag the square on the tattoo.']; },
  compareLine: () => { showLook(true); return ['#baBtn', 'Before / after starts with the line through your planned tattoo. Drag it either way, and Done at the bottom puts it away.']; },
  sentLink: () => { if (!(account && account.configured)) return [null, 'Accounts are not switched on in this copy of Ink It Through yet.']; toggle('#share', true); return ['#cLink', 'Send to someone makes a link. On a new device it opens straight on the body, with no account needed to look.']; },
  yourData: () => { toggle('#planMenu', true); return ['#openData', 'What is kept and where, with a way to delete your face photo, your body scan, links you sent and your account.']; },
  offline: () => { toggle('#planMenu', true); return ['#offlineCard', 'This line says whether Ink It Through is ready to open and work here with no internet. Tap it for what works offline.']; },
  whichVersion: () => { toggle('#planMenu', true); return ['#checkVersion', 'This line says when the copy you have open was made. Tap it to look for a newer one.']; },
  dblFull: () => { toggle('#planMenu', true); return ['#dblFull', dblFull ? 'Double-tap for the full body is on. Tap it here to turn it off, so a stray double tap never moves the view. Full body at the top always works.' : 'Double-tap for the full body is off, so a stray double tap never moves the view. Tap it here to turn it back on. Full body at the top always works.']; },
  viewLock: () => ['#viewLock', 'Tap the lock to keep this view. Dragging, pinching, double-tap and the view buttons leave the camera where it is until you tap the lock again. Taps still pick tattoos.'],
  trimInk: () => { const t = needTattoo(); if (!t) return null; return !$('#trimRow').hidden ? ['#bTrimInk', 'This picture has empty space around its ink, so its size reads bigger than the tattoo. Trim to the ink cuts the picture to the ink and keeps the ink where it is.'] : ['#bCleanup', 'Clean up trims the empty space around the ink when you tap Done, so the size you see is the size of the ink.']; },
  layersReveal: () => { layersDock.setOpen(true, true); return ['#ldList', 'Tap a tattoo on the body and Layers opens at its line, with its group unfolded.']; },
  layersDock: () => { layersDock.setOpen(true, true); return ['#layersDock', 'This is the Layers panel. Tap a line to work on that tattoo, the eye to hide it, and the arrow at the top to fold the panel to a slim rail.']; },
  layerSwipe: () => { layersDock.setOpen(true, true); return ['#ldList', 'Swipe a line left for Lock, Duplicate and Delete. Swipe it right to pick it, and pick more to merge or group them. Tap the selected line for its options.']; },
  layerMerge: () => { layersDock.setOpen(true, true); return ['#ldList', state.tattoos.length < 2 ? 'Add a second tattoo first. Then pinch two lines together here to merge them into one.' : 'Put two fingers on two lines and pinch them together to merge them into one tattoo.']; },
  layerReorder: () => { layersDock.setOpen(true, true); return ['#ldList', 'Press and hold a line until it lifts, then drag it to a new place.']; },
  hideKinds: () => { layersDock.setOpen(true, true); return ['#ldView', 'Tap On my skin to see only the ink already on you, Planned to see only your plans, or All for everything. Nothing in the project changes.']; },
  layerViews: () => { layersDock.setOpen(true, true); return ['#ldView', 'All shows every tattoo, On my skin only the ink already on you, Planned only your plans. Only this screen changes.']; },
  areaFolders: () => { showLayersFoot(); const b = $('#ldAreas'); return b && !b.hidden ? ['#ldAreas', 'Tap Sort by area. Every tattoo goes into a folder for where it sits, like Left thigh or Chest, and the folders start folded. Undo puts them back.'] : ['#ldList', 'Add a second tattoo, then Sort by area at the foot of Layers puts each one in a folder for where it sits.']; },
  folderOpen: () => { layersDock.setOpen(true, true); return [$('#ldList .ld-gname') ? '#ldList .ld-gname' : '#ldList', 'Tap a folder\u2019s name to open it and turn the view to everything in it. The eye hides or shows the whole folder, and the dots give Show only this folder, its name and more.']; },
  layerSelect: () => { showLayersFoot(); return ['#ldSelect', 'Tap Select, then tap lines to pick them. The bar at the top hides, duplicates, groups, locks, merges or deletes them all at once.']; },
  tapUndo: () => ['#undo', 'Tap the body with two fingers to undo, or three fingers to redo. Hold two fingers still to keep undoing.'],
  layersSheet: () => { toggle('#planMenu', true); return ['#openLayers', 'Tap Layers and groups. Each tattoo is one line with an eye to hide it and dots to move or lock it; tick several and the actions for them show below.']; },
  shelfCounts: () => { toggle('#planMenu', true); return ['#openProjects', 'Tap Projects. Each saved project says how many of your tattoos it holds, leaving out the samples, and how many are waiting to be placed.']; },
  layouts: () => { toggle('#planMenu', true); return ['#openPlanning', 'Tap Layouts and views. Name the layout on the body and tap Save; each saved one has Open, and the dots beside it hold Rename, What’s different and Archive.']; },
  measuredWrap: () => { toggle('#planMenu', true); return ['#openWrap', 'Tap Measured wrap. Your ankle numbers are filled in to start; change any of them there.']; },
  together: () => (account && account.configured ? (account.showTogether(), ['#acctInvite', 'Tap Invite someone and send the link to a friend or your artist. Once they join, you both see the same tattoos and each other\'s changes as they happen.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  answer: () => {
    if (workingTogether()) { const t = needTattoo(); if (!t) return null; return ['#approveRow', 'On a project you work on together, tap Looks good or Ask for a change. Everyone on it sees your answer.']; }
    return account && account.configured ? ['#accountBtn', 'Open a project you work on together, then select a tattoo: Looks good and Ask for a change are under its name.'] : [null, 'Accounts are not switched on in this copy of Ink It Through yet.'];
  },
  commentInvite: () => (account && account.configured ? (account.showTogether(), ['#acctInvite', 'Tap Invite someone, then Comments only. They can comment, answer and add reference pictures, but your tattoos stay where you put them.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  changes: () => (account && account.configured ? (account.showTogether(), ['#acctChanges', 'On a project you work on together, this lists what the others changed since you last looked. Tap Show on a line to see it.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  ownCopy: () => { const b = account && account.configured && account.status() && account.status().bind; return account && account.configured ? (account.showTogether(), b && b.shared ? ['#acctCopy', 'Make my own copy puts this project in your own account as a separate project. Change it freely there; the shared one stays as it is for everyone on it.'] : ['#acctTogether', 'On a project someone shared with you, Make my own copy shows here. It gives you your own project to change freely, and the shared one stays as it is.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']; },
  pointAt: () => (peersHere.length ? ['#showSpotBtn', 'Tap Point, then the spot on the body you want to show them.'] : account && account.configured ? (account.showTogether(), ['#acctTogether', 'When someone else has this project open, a Point button shows at the top. Tap it, then the body, to show them a spot.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  followView: () => (account && account.configured ? (account.showTogether(), ['#acctTogether', 'When someone else has this project open, Follow their view is on their row here. Your screen then turns with theirs until you touch the body.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  hereNow: () => (account && account.configured ? (account.showTogether(), ['#acctTogether', 'When someone else on a project you work on together has it open, they are listed here, with the tattoo they are looking at. Their initial also shows by your account button.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  prefsSync: () => (account && account.configured ? (account.status().signedIn ? account.showPrefs() : account.showTogether(), account.status().signedIn ? ['#acctPrefs', 'Hair, beard, body hair, eye color, light and your hourly rate come with you to every device you sign in on. Turn Same on every device off here to keep this device its own.'] : ['#acctTogether', 'Sign in here. Your hair, light and the other body settings then follow you to every device you sign in on.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  glance: () => (account && account.configured ? (account.showTogether(), ['#acctGlance', 'Every project you own or were invited to, with whose turn it is. Your turn shows only the ones waiting on you.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  refs: () => {
    toggle('#planMenu', true); return ['#openRefs', sel() ? 'Tap Reference board to add pictures for the selected tattoo or the whole project. Everyone on a shared project sees them.' : 'Tap Reference board, then Add pictures. Select a tattoo first to pin pictures to it.'];
  },
  pins: () => { showLook(true); return ['#pinsBtn', 'Tap Comments, then the spot on the body the comment is about.']; },
  pinFind: () => { if (pinNotes().length >= 4) { pinsOn(); pins.open = null; pins.forTattoo = null; pins.list = true; renderPins(); return ['#pinListFind', 'Type a word, a name or a tattoo to find the comments about it.']; } showLook(true); return ['#pinsBtn', 'Once there are a few comments, tap Comments, then List, and type in Find a comment.']; },
  pinReplies: () => { const n = pinNotes()[0]; if (n) { pinsOn(); openPin(n.id); return ['#pinResolve', 'Reply under the comment, or tap Resolve when it is sorted.']; } showLook(true); return ['#pinsBtn', 'Tap Comments and pin one first. Tap its pin to reply or resolve it.']; },
  forgot: () => (account && account.configured ? (account.showForgot(), ['#acctForgot', 'Type your email, then tap here. We email you a code to sign in and set a new password.']) : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  room: () => { showLook(true); return ['#roomBtn', 'Tap Open skin to see where you still have room, and how big a piece fits there.']; },
  roomFit: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bRoom', 'Find room for it shows in green everywhere this tattoo fits. Tap a green spot to move it there.']; },
  versions: () => { const t = state.tattoos.find((q) => (q.versions || []).length && !q.hidden); if (!t) { if (!needTattoo()) return null; return ['#bProcreate', 'Edit this tattoo in Procreate and bring it back: the earlier artwork is kept as a version you can compare and go back to.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; renderVersions(t); return ['#verBox', 'Tap a version to see it on the body, then Use this one or Side by side.']; },
  straight: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; lineRender(t); return [$('#lineRow').hidden ? '#estRow' : '#lineRow', 'This line says how far the tattoo is turned off the line of the limb, or off upright on the body. Straighten lines it up in one step you can undo.']; },
  wear: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; const wr = wearOf(t); $('#wearLine').textContent = wr ? wr.text : ''; $('#wearLine').hidden = !wr; return [wr ? '#wearLine' : '#estRow', 'This line says how the spot treats a tattoo over the years, like sun, rubbing or creases.']; },
  shows: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; const sv = showsOf(t); $('#showsLine').textContent = sv; $('#showsLine').hidden = !sv; return [sv ? '#showsLine' : '#estRow', 'Under where it sits, a line says which everyday clothes hide this tattoo and which show it.']; },
  even: () => { const t = state.tattoos.find((q) => !q.hidden && evenOf(q)); if (!t) { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bOtherSide', 'Copy to other side makes a mirrored twin. Then More controls says how closely the two match, and Match the other side lines them up.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; evenRender(t); return ['#evenRow', 'This line says how far it is off the center line, or how closely it matches its twin. The button lines it up in one step you can undo.']; },
  covered: () => { if (!room.on || room.fitId) roomOn(); return [$('#roomCover').hidden ? '#roomText' : '#roomCover', 'This line says how much of each area is covered so far, and how much with your planned pieces: handy for planning a sleeve or a back piece.']; },
  message: () => { toggle('#share', true); return ['#cMessage', 'Every planned tattoo in a few lines of text, with its size, where it sits, the time it takes and your note, ready to paste into a message to your artist.']; },
  planCal: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; planSitsRender(t); if (!$('#planSits').hidden) return ['#planCal', 'Every planned piece’s sittings in date order, with a warning when one lands while another is still fresh. Add every sitting to calendar saves them all at once.']; return [null, 'Give two or more planned tattoos a first sitting date in More controls. Then the plan lists every sitting in date order and can add them all to your calendar.']; },
  lostPics: () => { const t = state.tattoos.find(isLost); if (!t) { toggle('#share', true); return ['#cRecover', 'When a tattoo\'s picture is lost, it shows as Artwork missing in its place. Tap it for Replace picture and Look again.']; } select(t.id, true); return ['#bReplacePic', 'Replace picture puts a picture from Photos or Files on this tattoo in the same place and width. Look again searches this device and your account.']; },
  panelTidy: () => { const t = needTattoo(); if (!t) return null; layersDock.setOpen(true, true); if ($('#sheet').classList.contains('min')) $('#bSheetMin').click(); $('#editorAdvanced').open = true; return ['#sheet .sliders', 'In More controls, Size, Turn and Ink strength each get the whole width of this panel now, so they are easier to set with a finger.']; },
  tapsThrough: () => { toggle('#share', true); const m = $('#shMore'); if (m) m.open = true; return ['#cObjBaked', 'This card sits at the bottom of Share. A message showing over it no longer takes the tap.']; },
  findSaves: () => { toggle('#share', true); return ['#cRecover', 'Every copy of your work kept on this device, including a save that could not be opened, with one tap to open it. Undo brings back what was on screen.']; },
  bodyScan: () => { toggle('#bodyPop', true); return ['#scanBtn', 'Pick a 3D scan of yourself from Files, a GLB, OBJ or USDZ from Scaniverse or Polycam, and the body moves onto it. How to scan yourself is just under it.']; },
  measureMe: () => { toggle('#bodyPop', true); return ['#measureMeBtn', 'Measure me takes you through each tape measurement with a drawing of where it goes, then fits the body to all of them.']; },
  numberPad: () => { toggle('#bodyPop', true); const G = fitGroupEls.find((x) => x.g.title === 'Arms'); if (G) G.d.open = true; refreshMeasures(true); return ['.mval[data-m=upperArmSize]', 'Tap a number: a number pad opens instead of the keyboard, so the screen stays put.']; },
  bodyInches: () => { toggle('#bodyPop', true); const G = fitGroupEls.find((x) => x.g.title === 'Arms'); if (G) G.d.open = true; refreshMeasures(true); return ['.mval[data-m=upperArmSize]', 'Your upper arm measured around the biceps. Slide and the number follows. Tap it to type your own.']; },
  bodyTypeIn: () => { toggle('#bodyPop', true); const G = fitGroupEls.find((x) => x.g.title === 'Arms'); if (G) G.d.open = true; refreshMeasures(true); return ['.mval[data-m=upperArmSize]', 'Tap the number and type what your tape says, in inches or cm. The slider moves until the body measures the same.']; },
  collarbones: () => { toggle('#bodyPop', true); const G = fitGroupEls.find((x) => x.g.title === 'Torso'); if (G) G.d.open = true; return ['#fitGroups ink-slider[aria-label=Collarbones]', 'Slide Collarbones up for bones that show, with the hollow above them.']; },
  bodyGirth: () => { toggle('#bodyPop', true); const G = fitGroupEls.find((x) => x.g.title === 'Arms'); if (G) G.d.open = true; refreshMeasures(true); return ['.mval[data-m=foreArmSize]', 'Forearm and wrist size are new under Arms, ankle size under Legs.']; },
  heightExact: () => { toggle('#bodyPop', true); return ['#hText', 'Tap your height to type it exactly, like 5 ft 10.5 in or 179 cm. Your tattoos keep their real size.']; },
  bodySections: () => { toggle('#bodyPop', true); return ['#bodyPop .sec', 'Body in short sections: shape, your photos, skin, hair, eyes and each part.']; },
  plainBody: () => { toggle('#bodyPop', true); return ['#plainBody', 'Takes off anything painted on the skin from Procreate and keeps every tattoo in Layers as its own item. Undo puts it back.']; },
  paintChip: () => { if (layersDock && !layersDock.isOpen()) layersDock.setOpen(true, true); return [state.paint ? '#ldPaint' : null, state.paint ? 'Paint you brought back from Procreate shows here in Layers. Tap it to make it movable tattoos, hide it, or remove it.' : 'Paint you bring back from Procreate now shows in Layers as Paint on skin. Tap it to make it movable tattoos, hide it, or remove it for the plain body.']; },
  layout: () => ['#top .toolbar', 'Everything starts here: Body, Preview, Plan and Share, with Undo and Redo as the arrows. Select a tattoo for its own controls.'],
  history: () => { if (!$('#undo').disabled) openHistory(); return ['#undo', 'Press and hold Undo for a list of your last steps. Tap one to go back to just before it. Redo brings them back.']; },
  undoWords: () => [null, 'Undo and Redo now say what they put back, like Undid moving Rose, so a tap never changes something you cannot see.'],
  sizesBent: () => { toggle('#share', true); return ['#cLabels', 'Picture with sizes, Three sizes, the plan as a message, the page for approval, the time to tattoo and the everyday size now all read a bent tattoo at the size it fills on your skin.']; },
  tryOnBent: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bTryOn', 'Try on with camera now shows a bent tattoo bent, at the size it fills on your skin.']; },
  atShop: () => { toggle('#share', true); return ['#cShop', 'At the shop goes through each planned piece full screen: on the body, its size, where it sits, your note and references, with Real size on screen and the stencil. Swipe to the next one.']; },
  labels: () => { toggle('#share', true); return ['#cLabels', 'A picture of this view with each tattoo’s name and size written beside it, to send to your artist.']; },
  standUp: () => { if (!needTattoo()) return null; if (!poseView.active) { poseView.choose('armsLifted'); renderPose(); } $('#editorAdvanced').open = true; return ['#bSpots', 'The body is posed now. Open Try other spots and tap a spot: the note that says to turn off the pose has a Stand up button that does it for you.']; },
  onSkinWords: () => { const t = state.tattoos.find((x) => x.status === 'existing') || sel(); if (!t && !needTattoo()) return null; if (t && selectedId !== t.id) select(t.id); $('#editorAdvanced').open = true; return ['#bInkCheck', 'Open Ink check on a tattoo on your skin. It no longer offers to make it wider, since ink already there keeps its size, and the notes say On my skin like the switch.']; },
  railWords: () => { if (selectedId) select(null); layersDock.setOpen(false, true); return ['#ldExisting', 'On the slim Layers rail, tap Hide on my skin or Hide planned. The note that comes up now uses the same words as the buttons, and says how to bring them back.']; },
  viewHiddenWhy: () => { layersDock.setOpen(true, true); return ['#ldView', 'With only On my skin or only Planned showing, a picture or file that has nothing to show now says the tattoos are hidden on this screen and to tap All here.']; },
  noInk3d: () => { toggle('#share', true); return ['#cUsdz', 'Tap 3D body for Procreate with every tattoo hidden and it says the file is the plain body, or the body with your paint.']; },
  objReadme: () => { toggle('#share', true); const m = $('#shMore'); if (m) m.open = true; return ['#cObj', 'Tap OBJ with separate ink. The read-me inside the zip says how to open it and what looks different in other 3D apps.']; },
  oldCopyFits: () => { toggle('#share', true); const m = $('#shMore'); if (m) m.open = true; return ['#cV47', 'Tap Copy for the old Ink Atlas. If part of the project does not fit the old app\u2019s file, it says to save the full backup instead, in plain words.']; },
  planFullWords: () => { toggle('#planMenu', true); return ['#openPlanning', 'Tap Layouts and views. A full list says how many a project keeps, and the wipe between two layouts says when they were made on different bodies.']; },
  saveWaits: () => ['#saved', 'This line says Saving until your newest change is on this device. Leaving the app or reloading waits for it, so nothing is cut off.'],
  oldBackupWords: () => { toggle('#share', true); return ['#cRestore', 'Tap Open a backup file and pick one from the old Ink Atlas. It says how many tattoos landed on the body, and if it cannot open, why in plain words.']; },
  oldAppCopyWords: () => { toggle('#share', true); const m = $('#shMore'); if (m) m.open = true; return ['#cV47', 'Tap Copy for the old Ink Atlas. The panel now says in plain words what the file is, what stays only in the full backup, and why a copy could not be made.']; },
  plainPhotoWhy: () => { showLook(true); return ['#onPhotoBtn', 'Tap On a photo of me and pick a file that is not a photo. The message now says in plain words that the file looks damaged or is not the right kind, and what to do.']; },
  plainWrapWhy: () => { toggle('#planMenu', true); return ['#openWrap', 'Tap Measured wrap, then Bring back from Procreate. If the file can\'t be used, the message now says why in plain words and what to do.']; },
  plainWhy: () => { toggle('#planMenu', true); return ['#openNotes', 'Tap any tool here. If it can\'t open, for example after the internet drops, the message now says what happened and what to do, never a code error.']; },
  plainModel: () => { toggle('#share', true); return ['#cModelOpen', 'Tap Look at a 3D file. If a file can\'t open, it now says why in everyday words.']; },
  exactTheme: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; $('#preciseBox').open = true; return ['#bDraft', 'Tap Try exact numbers. Its screen matches the app now, light or dark.']; },
  exactNumbers: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; $('#preciseBox').open = true; return ['#bDraft', 'Type a size, angle, bend or taper here and Save it when it looks right. Save with nothing changed leaves Undo alone.']; },
  centre: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; $('#preciseBox').open = true; return ['#snapLabel', 'Drag a tattoo on your chest, stomach or back across the middle and a line shows down the center of the body. Turn on snapping here and it sits right on it.']; },
  keys: () => { if (!needTattoo()) return null; return [null, 'With a keyboard: the arrows move the selected tattoo (Shift for bigger steps), [ and ] turn it, - and = size it, Cmd+D duplicates, Delete removes, and Escape puts the tool in use away, then lets the tattoo go. Undo puts any of it back.']; },
  like: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; renderInfo(); return ['#likeLine', 'This line says the size as an everyday thing, like about the size of a credit card, so the numbers are easy to picture.']; },
  sitWear: () => { const t = state.tattoos.find((q) => q.status !== 'existing' && !q.hidden); if (!t) { if (!needTattoo()) return null; return ['#bPlanned', 'Tap Planned at the top of the panel to mark this tattoo as planned. Then More controls says what to wear to the sitting.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; sitRender(t); return [$('#sitWear').hidden ? '#sitBox' : '#sitWear', 'Under the sittings, a line says what to wear so the spot is open without undressing more than you need to.']; },
  reads: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; readRender(t); return [$('#readRow').hidden ? '#estRow' : '#readRow', 'This line says who the tattoo reads the right way up for: others, or you looking down at it. The button turns it around in one step you can undo.']; },
  trip: () => { const t = state.tattoos.find((q) => q.status !== 'existing' && !q.hidden); if (!t) { if (!needTattoo()) return null; return ['#bPlanned', 'Tap Planned at the top of the panel to mark this tattoo as planned. Then More controls splits it into sittings and checks them against a trip.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; sitRender(t); return ['#sitAway', 'Pick the first sitting, then add a trip or beach day. If it lands while the ink is still fresh, it says so and moves the sittings in one tap.']; },
  sittings: () => { const t = state.tattoos.find((q) => q.status !== 'existing' && !q.hidden); if (!t) { if (!needTattoo()) return null; return ['#bPlanned', 'Tap Planned at the top of the panel to mark this tattoo as planned. Then More controls splits it into sittings.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; sitRender(t); return ['#sitBox', 'Pick the date of the first sitting and the weeks between. Each sitting gets its date, and the last line says when it is healed.']; },
  note: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#noteBox', 'Type what your artist should know about this one. It goes on the artist sheet and the artist packet.']; },
  made: () => { const t = state.tattoos.find((q) => q.status === 'existing' && !q.hidden); if (!t) { if (!needTattoo()) return null; return ['#bOnSkin', 'Tap On my skin at the top of the panel to mark this tattoo as already on you. Then More controls has who did it and when.']; } if (sel() !== t) select(t.id, true); $('#editorAdvanced').open = true; return ['#madeBox', 'Add who did this tattoo, the studio and the month. It goes on the artist sheet.']; },
  where: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; renderInfo(); return ['#whereLine', 'This line says where the tattoo sits the way your artist measures it, like 3 in below the elbow.']; },
  estimate: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; renderInfo(); return ['#estRow', 'A rough guess at how long this tattoo takes. Type your artist\'s hourly rate for a price.']; },
  pain: () => { showLook(true); return ['#painBtn', 'Tap Pain map, then any spot or tattoo to see how much it usually hurts there.']; },
  tape: () => { showLook(true); return ['#tapeBtn', 'Tap Tape measure, then two points on the body. Around wraps it around an arm, a leg or the waist.']; },
  posesSheet: () => { toggle('#share', true); return ['#cPoses', 'Tap for your tattoo in four poses that move it, in one picture.']; },
  sizesSheet: () => { toggle('#share', true); return ['#cSizes', 'Tap for your tattoo a size smaller, as it is and a size bigger, side by side on the body.']; },
  sleeve: () => { toggle('#share', true); return ['#cSleeve', 'Tap for each arm and leg’s skin laid flat with your tattoos on it, the way artists plan a sleeve.']; },
  mirror: () => { toggle('#share', true); return ['#cMirror', 'Tap for this view beside how it looks in a mirror, where lettering reads backwards.']; },
  bodyChange: () => { toggle('#share', true); return ['#cBodyChange', 'Tap for your tattoo on a slimmer, a heavier and a more muscular body, grown or shrunk with the skin under it.']; },
  sheetNames: () => { toggle('#share', true); return ['#cSheet', 'The artist sheet now shows each tattoo\'s whole name, or as many words as fit and then …, never cut off part way through a word.']; },
  flatFiles: () => { toggle('#share', true); return ['#cSheet', 'The artist sheet and Print at real size now show each tattoo mirrored, flipped and bent the way it sits on you.']; },
  distance: () => { toggle('#share', true); return ['#cDistance', 'Tap for your tattoo close up, across a table, a room and a street, with the detail an eye can’t make out at each distance run together.']; },
  agingSheet: () => { toggle('#share', true); return ['#cAging', 'Tap for your tattoo fresh, healed, at 10 and 20 years, in one picture.']; },
  eyes: () => { toggle('#bodyPop', true); viewFace(); return ['#eyeCols', 'Tap a color for the eyes. The view moves to the face.']; },
  hair: () => { toggle('#bodyPop', true); viewFace(); return ['#hairRow', 'Pick Shaved, Buzz cut, Short, Medium or Long, then a color.']; },
  hairMedium: () => { toggle('#bodyPop', true); viewFace(); return ['#hairRow [data-hair="medium"]', 'Tap Medium, then pick a color.']; },
  bodyHair: () => { toggle('#bodyPop', true); return ['#bodyHairRow', 'Pick Light or Full. It grows on the forearms, legs, chest and stomach, in the hair color. Zoom in on a forearm to see the hairs.']; },
  beard: () => { toggle('#bodyPop', true); viewFace(); return ['#beardRow', 'Under Beard, pick Stubble, Short or Full. It takes the hair color above.']; },
  hairLong: () => { toggle('#bodyPop', true); viewFace(); return ['#hairRow [data-hair="long"]', 'Tap Long, then pick a color.']; },
  hairPhoto: () => { toggle('#bodyPop', true); viewFace(); return ['#hairPhotoBtn', 'Pick a photo with your whole head in it, looking at the camera.']; },
  compareShot: () => { toggle('#share', true); return ['#cCompare', 'Tap for this view now and with your planned tattoos, side by side, to save or send.']; },
  cover: () => { const t = needTattoo(); if (!t) return null; renderGap(); return ['#gap', 'Put a planned tattoo over one marked On my skin, and this line says how much of the old ink it covers.']; },
  gap: () => { const t = needTattoo(); if (!t) return null; renderGap(); return ['#gap', state.tattoos.filter((x) => !x.hidden).length > 1 ? 'This line says how far the tattoo is from the nearest other one.' : 'Add a second tattoo and this line says how far apart they are.']; },
  skinDetail: () => { toggle('#bodyPop', true); viewFace(); return ['#faceBtn', 'Eyebrows and fine skin texture now show on every body. Zoom in close to see them. Add my face puts your own face on.']; },
  face: () => { toggle('#bodyPop', true); return ['#faceBtn', 'Pick a clear photo of your face, looking straight at the camera.']; },
  bodyPhoto: () => { toggle('#bodyPop', true); return ['#bodyPhotoBtn', 'Pick a full-length photo of yourself, taken straight on. The body takes your shape.']; },
  photoInk: () => { toggle('#bodyPop', true); return ['#bodyPhotoBtn', 'Pick a photo that shows one of your tattoos on bare skin. I find it and put it on the body.']; },
  definition: () => { toggle('#bodyPop', true); return ['#rMuscle', 'Slide Muscle up, or Weight down, to see more muscle definition.']; },
  skinTone: () => { toggle('#bodyPop', true); return ['#skinOwnBtn', 'Tap + to make your own skin tone, or match a photo of your skin.']; },
  light: () => { showLook(true); return ['#lightBtn', 'Tap Light, then pick the light you will see it in most.']; },
  selfEyes: () => { showLook(true); return ['#selfBtn', 'Tap How I see it. My eyes puts you behind your own eyes: drag to turn your head and eyes as far as they really go.']; },
  selfSeen: () => { showLook(true); return ['#selfBtn', 'Tap How I see it, then What I can’t see. The darker skin is what you need a mirror for.']; },
  selfMirror: () => { showLook(true); return ['#selfBtn', 'Tap How I see it, then Mirror selfie. Drag to turn, pinch to step closer, then Save picture.']; },
  liqInches: () => { const t = needTattoo(); if (!t) return null; if (!openWarp('liquify')) return ['#bWarp', 'Bend and warp shapes a tattoo right on the skin.']; return ['#warpLiqSize', 'Size now says how wide the brush is on the skin in inches, and Strength says its percent. Zoom in and the same brush covers less.']; },
  liqKept: () => { const t = needTattoo(); if (!t) return null; if (!openWarp('liquify')) return ['#bWarp', 'Bend and warp shapes a tattoo right on the skin.']; return ['#warpLiqTools', 'Pick a brush and set its Size and Strength once. They stay as you left them on this device.']; },
  liqRing: () => { const t = needTattoo(); if (!t) return null; if (!openWarp('liquify')) return ['#bWarp', 'Bend and warp shapes a tattoo right on the skin.']; return ['#warpLiqSize', 'Slide Size, or press [ and ] with a keyboard. A ring on the tattoo shows how big the brush is.']; },
  liqKeys: () => { const t = needTattoo(); if (!t) return null; if (!openWarp('liquify')) return ['#bWarp', 'Bend and warp shapes a tattoo right on the skin.']; return ['#warpLiqSize', 'With a keyboard, press ] for a bigger brush and [ for a smaller one.']; },
  liftPiece: () => { const t = needTattoo(); if (!t) return null; if (!openWarp('select')) return ['#bWarp', 'Bend and warp shapes a tattoo right on the skin.']; return ['#warpPickHow', 'Draw a loop round part of the tattoo with the Pencil or a finger.']; },
  liquifySkin: () => { const t = needTattoo(); if (!t) return null; if (!openWarp('liquify')) return ['#bWarp', 'Bend and warp shapes a tattoo right on the skin.']; return ['#warpLiqTools', 'Pick Push, Twirl, Pinch, Expand or Put back, then paint over the tattoo with the Pencil or a finger.']; },
  warpFine: () => { const t = needTattoo(); if (!t) return null; if (!openWarp('warp')) return ['#bWarp', 'Bend and warp shapes a tattoo right on the skin.']; return ['#warpGridRow', 'Pick 6 × 6 or 8 × 8 for a finer grid of dots.']; },
  warpInk: () => { const t = needTattoo(); if (!t) return null; if (!openWarp('warp')) return ['#bWarp', 'Bend and warp shapes a tattoo right on the skin.']; return ['#warpMode', 'Drag a dot on the grid to bend that part of the tattoo. Distort moves the corners in perspective, and Arc curves the whole piece.']; },
  blendModes: () => { const t = needTattoo(); if (!t) return null; openInkLook(t.id); return ['#lkModes .lk-modes[aria-label=Darker]', 'Pick how the ink mixes with your skin, like a layer in Procreate or Photoshop. Multiply is the usual, Color burn and Linear burn go deeper, Screen and Overlay lighten or punch it up. Done keeps it, and Undo puts it back.']; },
  inkColours: () => { const t = needTattoo(); if (!t) return null; openInkLook(t.id); return ['#lkSliders', 'Slide Hue, Saturation, Brightness or Contrast and the ink changes on the body as you go. Recolor and Invert are just under. Your artwork file stays as it is.']; },
  relaxedArms: () => { toggle('#posePop', true); renderPose(); return ['#poseList [data-pose=relaxedSides]', 'Tap Arms relaxed at sides. The upper arms hang straight down with a small natural bend at the elbow, palms to your thighs, and your tattoos go with the skin. Standing puts you back.']; },
  elbowDetail: () => { toggle('#posePop', true); renderPose(); return ['#poseList [data-pose=relaxedSides]', 'Tap Arms relaxed at sides, then Back or Left in the view buttons and zoom in on an elbow: the point of the elbow, the bumps either side and the crease in front are on the skin now.']; },
  barFits: () => ['#shareBtn', 'Share and every button up here stay on screen, even on an iPad mini upright or with Ink It Through beside another app.'],
  posedShape: () => { toggle('#bodyPop', true); return ['#rWeight', 'Pick a pose under Preview > Pose first, then slide Weight or Muscle here. The posed body follows the slider without stalling between frames.']; },
  bentJoint: () => { toggle('#posePop', true); renderPose(); return ['#poseList [data-pose=guard]', 'Tap Boxing guard, or Squat under Legs. The skin over the point of the elbow and the knee cap now stretches evenly across the joint, so ink there bends with it instead of one line turning into a thick smeared bar.']; },
  seatedHands: () => { toggle('#posePop', true); renderPose(); return ['#poseList [data-pose=seated]', 'Tap Seated to see how the hands sit over the thighs.']; },
  armLift: () => { toggle('#posePop', true); renderPose(); return ['#motionKind', 'Choose Jumping jack arms, Overhead press or Slow stretch, then tap Play.']; },
  straightArms: () => { toggle('#posePop', true); renderPose(); return ['#poseList [data-pose=straightDown]', 'Tap Arms straight down, Arms straight out or Palms forward. The elbows go fully straight and your arm tattoos go with the skin. Standing puts you back.']; },
  drawNew: () => ['#drawNew', 'Tap Procreate, then Draw on a spot you paint.'],
  drawSkin: () => { layersDock.setOpen(true, true); return ['#drawSkin', 'Tap the brush, paint a spot of skin, then tap Draw here.']; },
  sleeveCanvas: () => { renderPcMenu(); toggle('#pcMenu', true); return ['#pmSleeveSend', 'Tap this and pick an arm or leg. The file opens in Procreate with that limb flat at real size and each tattoo on its own layer. Draw on Draw new pieces here or on a tattoo\'s layer, share it back as PSD and tap Bring the sleeve back.']; },
  bigLight: () => { layersDock.setOpen(true, true); return ['#ldList', 'Leave lots of tattoos showing here and edit one. The others hold a lighter copy of their picture while you work, so the page has room to stay open.']; },
  plainNames: () => { layersDock.setOpen(true, true); return ['#ldList', 'A tattoo whose file name was only a code now shows here by where it sits, like Left thigh piece. Tap a selected line to rename it.']; },
  picsLight: () => [null, 'Nothing to tap: once a picture is saved on this device, the page keeps it outside its own memory, so a big project has more room for placing and Clean up.'],
  legReach: () => [null, 'Select a tattoo on the outside of a thigh. With the arms hanging, the line under its name now talks about your leg, not your arm.'],
  nudgeStep: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; $('#preciseBox').open = true; return ['#nudgeStep', 'Tap this to switch between 2 mm and 1 cm, then use Left, Right, Up or Down.']; },
  plusMenu: () => { layersDock.setOpen(true, true); setTimeout(() => { if ($('#addMenu').hidden) openAdd($('#add')); }, 0); return ['#add', 'Tap the plus, then Paste a picture for something you copied in another app, or Photo or file for Photos, the camera and Files.']; },
  paste: () => { layersDock.setOpen(true, true); return ['#pasteArt', 'In another app, press and hold the picture and tap Copy. Come back and tap this. A sheet of several designs offers Split them.']; },
  accountFix: () => (account && account.configured ? ['#accountBtn', 'When your project could not go to your account, the line under Ink It Through turns red and this button carries a !. Tap either one to see why and put it there.'] : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  account: () => (account && account.configured ? ['#accountBtn', 'Tap here to make your account or sign in. Share, then Send to someone, makes a link to a copy.'] : [null, 'Accounts are not switched on in this copy of Ink It Through yet.']),
  paint3d: () => { renderPcMenu(); toggle('#pcMenu', true); return ['#pm3dSend', 'Send the 3D body, paint it in Procreate, then bring back your drawing.']; },
  layers3d: () => { renderPcMenu(); toggle('#pcMenu', true); return ['#pm3dLayers', 'Send the 3D body with each tattoo separate. In Procreate, open Layers: Skin and each tattoo are their own groups to paint on.']; },
  layersBack: () => { renderPcMenu(); toggle('#pcMenu', true); return ['#pm3dBack', 'Paint on a tattoo\'s own texture set in the separate-tattoo body, export it from Procreate as USDZ, then pick it here. That tattoo gets the new artwork in place.']; },
  healedLook: () => { showLook(false); toggle('#agePop', true); return ['#healedRow', 'Tick this to see every tattoo the way it looks once healed, every time you open Ink It Through.']; },
  paintLayers: () => { renderPcMenu(); toggle('#pcMenu', true); return ['#pm3dBack', 'Paint each tattoo on its own layer in Procreate, share it as Procreate, then pick it here.']; },
  otherSide: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bOtherSide', 'Copy to other side puts a mirrored twin on the other side.']; },
  duplicate: () => { if (!needTattoo()) return null; return ['#bDup', 'Duplicate puts a copy beside it to move and size.']; },
  quickArrange: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = false; return ['#sheet .editor-arrange', 'Mirror, Flip vertical, Duplicate, Hide and Draw on it are right here under the quick actions, one tap each.']; },
  spotCompare: () => { const t = needTattoo(); if (!t) return null; if ($('#spotPop').hidden) $('#bSpots').click(); return ['#spotChoices [data-spot="forearm-front"]', 'Each spot says how much it usually hurts, the lightest clothes that hide this tattoo there, and on an arm or leg whether it fits at this size. Tap one to move it.']; },
  spots: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bSpots', 'Try other spots moves this tattoo to the forearm, calf, ribs and more, one tap each.']; },
  tryOn: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bTryOn', 'Try on with camera puts this tattoo over your camera. Point it at your skin.']; },
  approval: () => { toggle('#share', true); return ['#cApprove', 'Tap to make a page for your artist or client. They tap Yes or Change for each tattoo and send it back.']; },
  inkCheck: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bInkCheck', 'Ink check shows colors that barely show on your skin, and lines too fine for this size.']; },
  stretch: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; renderInfo(); return ['#stretchRow', 'This line says how much the skin under the tattoo stretches and squeezes in the poses that move it most. Show that pose puts the body in the one that moves it most.']; },
  flash: () => { const t = sel(); if (t && !$('#bSplit').hidden) { $('#editorAdvanced').open = true; return ['#bSplit', 'Split this picture into one tattoo per design. The first stays where the picture was, the rest go to free spots. Undo puts it back.']; } return ['#add', 'Upload a flash sheet or a page of sketches. When the picture holds several separate designs, Split them gives each its own tattoo.']; },
  sharp: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bInkCheck', 'Ink check and Stencil for your artist now say when the artwork file is too small to print sharp at its size, and how big a file would.']; },
  planStencils: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bStencil', 'Open Stencil for your artist. With two or more planned pieces, All planned pieces makes one PDF with every stencil at real size, at the Detail you set.']; },
  stencil: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bStencil', 'Stencil for your artist turns this tattoo into clean lines at its real size, to print or share.']; },
  realSize: () => { if (!needTattoo()) return null; $('#editorAdvanced').open = true; return ['#bRealSize', 'Real size on screen shows it at its true size. Hold the screen to your skin.']; },
  handles: () => { if (!needTattoo()) return null; return ['#hSize', 'Drag this corner to resize. Drag the dot above the tattoo to turn it.']; },
  palette: () => { toggle('#share', true); paletteReady = buildPalette(); return ['#cSwatches', 'Saves your skin and ink colors as a palette Procreate opens.']; },
  cleanupLight: () => { if (!needTattoo()) return null; return ['#bCleanup', 'With lots of tattoos showing, open Clean up on a new one. The body view lets go of what it was holding first, and the cutout tool lets go when you close it.']; },
  cleanup: () => { if (!needTattoo()) return null; return ['#bCleanup', 'Opens the cleanup. Pick a tool on the left, pinch to zoom, and tap Done when it looks right.']; },
  editProcreate: () => { if (!needTattoo()) return null; return ['#bProcreate', 'Sends this tattoo to Procreate. Copy All there, then tap Paste here.']; },
  moreFolds: () => { const t = needTattoo(); if (!t) return null; $('#editorAdvanced').open = true; return ['#editorAdvanced details.fold[data-fold=check] > summary', 'More controls opens to short headings now. Tap one to open it, and it stays open next time.']; },
  dailyBackups: () => { toggle('#share', false); toggle('#recover', true); renderRecovery(); return ['#rcList', account && account.configured ? (account.status().signedIn ? 'Each day\'s copy from your account is listed here. Tap one to open it; Undo puts back what was on screen.' : 'Sign in and each project in your account keeps a copy a day there, listed here.') : 'Every copy kept on this device is listed here. Daily account copies show here once accounts are on.']; },
  findTool: () => { openFind(true); return ['#findQ', 'Type what you want to do, like stencil, erase or hair, and tap the line that comes up. Press / or Cmd+K on a keyboard.']; },
  pan: () => [null, 'Put two fingers on the screen away from a tattoo and slide them to move the view. Twist clearly to turn it.'],
};
// Sort by area, Fold all and Select sit at the foot of Layers, which steps aside while the edit
// sheet is up: Show me lets the selected tattoo go so the button it rings is there to tap
function showLayersFoot() { if (selectedId) select(null); layersDock.setOpen(true, true); }
let coachTimer = 0, coachArmed = 0, coachRun = 0;
function showMe(f) {
  closePanels();
  infoQuietUntil = performance.now() + 1000; const r = SHOW[f.show]?.(); if ($('#editorAdvanced').open) infoByShow = true; if (!r) return;
  coach(r[0], r[1]);
}
// a control inside a folded section (More controls, Precise placement, a heading's fold) is shown
// by opening every fold round it first
function unfoldTo(n) { for (let d = n && n.parentElement && n.parentElement.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) if (!d.open) d.open = true; }
// after scrolling a control into view, move its panel on so a sticky heading or foot does not sit
// over it (2026-11-28: Show me and Find any tool ringed Body's heading, not Skin tone)
function clearOfSticky(n) {
  let sc = n.parentElement;
  for (; sc && sc !== document.body; sc = sc.parentElement) { const o = getComputedStyle(sc).overflowY; if ((o === 'auto' || o === 'scroll') && sc.scrollHeight > sc.clientHeight + 1) break; }
  if (!sc || sc === document.body) return;
  const r = n.getBoundingClientRect(), sr = sc.getBoundingClientRect();
  let top = 0, bot = 0; // where a sticky heading ends and a sticky foot starts, if there is one
  for (const c of sc.querySelectorAll(':scope > *, :scope > * > .np-foot')) {
    if (c === n || c.contains(n) || getComputedStyle(c).position !== 'sticky' || !c.getClientRects().length) continue;
    const cr = c.getBoundingClientRect(); if (cr.top <= sr.top + cr.height / 2) top = Math.max(top || -Infinity, cr.bottom); else bot = Math.min(bot || Infinity, cr.top);
  }
  // a box taller than the room left (Sittings in a short edit sheet) shows from its top
  const room = (bot || sr.bottom) - (top || sr.top);
  if (r.height > room - 12 && Math.abs(r.top - (top || sr.top) - 6) > 1) sc.scrollTop += r.top - (top || sr.top) - 6;
  else if (top && r.top < top + 6) sc.scrollTop -= top + 6 - r.top;
  else if (bot && r.bottom > bot - 6 && r.height < bot - (top || sr.top) - 12) sc.scrollTop += r.bottom - (bot - 6);
}
// the part of a control its scrolling panels and the screen show, so a ring round a box taller than
// its panel stays on screen
function shownPart(n) {
  const r = n.getBoundingClientRect(); let l = r.left, t = r.top, rt = r.right, bt = r.bottom;
  for (let p = n.parentElement; p && p !== document.body; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY; if (o !== 'auto' && o !== 'scroll' && o !== 'hidden') continue;
    const q = p.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); rt = Math.min(rt, q.right); bt = Math.min(bt, q.bottom);
  }
  l = Math.max(l, 0); t = Math.max(t, 0); rt = Math.min(rt, innerWidth); bt = Math.min(bt, innerHeight);
  return rt - l > 8 && bt - t > 8 ? { left: l, top: t, right: rt, bottom: bt, width: rt - l, height: bt - t } : r;
}
function coach(target, text) {
  { const n0 = typeof target === 'string' ? document.querySelector(target) : target; if (n0 && n0.isConnected && n0.closest('#sheet, #bodyPop, #lookMenu, #planMenu, #share, #pcMenu')) unfoldTo(n0); if (simple) simple.reveal(n0); }
  const ring = $('#pointRing'), tip = $('#pointTip');
  tip.textContent = text; tip.hidden = false; ring.hidden = !target; coachArmed = performance.now() + 350;
  cancelAnimationFrame(coachTimer);
  // the tip stays about 8 seconds on screen: time the page spent busy (opening a panel, a first
  // measurement) does not count, so on a slow device it is never gone before it is seen
  let scrolled = 0, shown = 0, last = 0; const run = ++coachRun;
  const place = () => {
    if (run !== coachRun) return; // put away, or another tip took over, before the first frame came
    const now = performance.now(); if (last) shown += Math.min(now - last, 100); last = now;
    if (shown > 8000) return endCoach();
    const n = target && (typeof target === 'string' ? document.querySelector(target) : target), vis = n && n.isConnected && n.getClientRects().length && !n.hidden;
    // scrolled into view, and again if lines filling in above it push it off screen
    if (vis && scrolled < 6) { const r = n.getBoundingClientRect(); if (!scrolled || r.top < 0 || r.bottom > innerHeight) { n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); clearOfSticky(n); scrolled++; } }
    if (vis) {
      const b = shownPart(n), pad = 6; ring.hidden = false;
      Object.assign(ring.style, { left: b.left - pad + 'px', top: b.top - pad + 'px', width: b.width + pad * 2 + 'px', height: b.height + pad * 2 + 'px' });
      const tw = tip.offsetWidth, th = tip.offsetHeight, below = b.bottom + pad + 12 + th < innerHeight - 8;
      tip.style.left = Math.max(16, Math.min(innerWidth - tw - 16, b.left + b.width / 2 - tw / 2)) + 'px';
      tip.style.top = (below ? b.bottom + pad + 12 : Math.max(16, b.top - pad - 12 - th)) + 'px';
    } else {
      ring.hidden = true;
      tip.style.left = Math.max(16, innerWidth / 2 - tip.offsetWidth / 2) + 'px'; tip.style.top = Math.round(innerHeight * 0.42) + 'px';
    }
    coachTimer = requestAnimationFrame(place);
  };
  coachTimer = requestAnimationFrame(() => requestAnimationFrame(place));
}
function endCoach() { coachRun++; cancelAnimationFrame(coachTimer); $('#pointRing').hidden = true; $('#pointTip').hidden = true; }
document.addEventListener('pointerdown', () => { if (!$('#pointTip').hidden && performance.now() > coachArmed) endCoach(); }, true);
/* ---------- Find a tool: type what you want and be taken to it ---------- */
// The list is read from the panels themselves at the moment of the search (every button, slider
// and card with a name), so a tool added later is found with nothing to keep up to date here.
// Picking one opens its panel the way its own button would and rings the control, as Show me does.
const FIND_AREAS = [
  { root: '#sheet', skip: '#editorAdvanced', where: 'Selected tattoo', needT: true, open: () => !!needTattoo() },
  { root: '#editorAdvanced', where: 'More controls', needT: true, open: () => { if (!needTattoo()) return false; $('#editorAdvanced').open = true; return true; } },
  { root: '#bodyPop', where: 'Body', open: () => { $('#bodyBtn').click(); return true; } },
  { root: '#lookMenu', where: 'Preview', open: () => { showLook(true); return true; } },
  { root: '#planMenu', where: 'Plan', open: () => { toggle('#planMenu', true); return true; } },
  { root: '#share', where: 'Share', open: () => { $('#shareBtn').click(); return true; } },
  { root: '#pcMenu', where: 'Procreate', open: () => { renderPcMenu(); toggle('#pcMenu', true); return true; } },
  { root: '#layersDock', where: 'Layers', skip: '#ldList, #ldKinds', open: () => { if (selectedId) select(null); layersDock.setOpen(true, true); return true; } },
  // Hide planned and Hide on my skin live on the folded rail only, so Find folds Layers to show them (QA batch 64)
  { root: '#ldKinds', where: 'Layers', open: () => { if (selectedId) select(null); layersDock.setOpen(false, true); return true; } },
  { root: '#top', where: 'Top bar', skip: '#findBtn', open: () => true },
  // Aging's own panel holds Always show my ink healed, which Find missed (QA batch 86)
  { root: '#agePop', where: 'Preview › Aging', open: () => { showLook(false); toggle('#agePop', true); renderAging(); return true; } },
];
const findLabel = (n) => {
  if (n.matches('.card')) { const b = n.querySelector('b'); return (b ? b.textContent : n.textContent).trim(); }
  // a fold's heading line holds its name and a summary of what is inside; the name is the label
  if (n.matches('summary')) { const h = n.querySelector('h3,h4,h5,b'); return (h ? h.textContent : [...n.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(' ')).replace(/\s+/g, ' ').trim(); }
  let t = (n.getAttribute('aria-label') || '').trim();
  // a button's words, piece by piece: a count beside the name (Planned 2) is left out, and a button
  // that holds two wordings for two layouts (Hide planned, Planned) goes by its title
  const parts = [...n.childNodes].map((c) => c.textContent.replace(/\s+/g, ' ').trim()).filter((x) => x && !/^\d+$/.test(x));
  const byTitle = parts.length > 1 && n.title && n.title.length < 48, words = byTitle ? n.title.trim() : parts.join(' ');
  // a button that shows only a number (a measurement box reading 9 in) goes by its name, not the number (QA batch 64)
  // and a one-word button whose name holds that word (Nudge left 2 mm for Left) goes by the fuller name
  if (!t || n.matches('button') && words && words.length < 48 && /[a-z]{3}/i.test(words) && !(!byTitle && !/\s/.test(words) && t.length < 48 && !/,\s*\d+$/.test(t) && t.toLowerCase().includes(words.toLowerCase()))) t = words || t;
  else if (n.matches('button') && !words && n.title && n.title.length < 48 && /\d/.test(t)) t = n.title.trim(); // a badge alone (New to try's count) goes by its title
  t = t.replace(/\s+/g, ' ');
  const g = n.closest('.seg,[role=group]'); const gl = g && g !== n && g.getAttribute('aria-label');
  if (gl && n.matches('.seg .btn') && !t.toLowerCase().includes(gl.toLowerCase())) t = gl + ': ' + t;
  return t;
};
function findItems() {
  const out = [];
  for (const a of FIND_AREAS) {
    const root = $(a.root); if (!root) continue;
    for (const n of root.querySelectorAll('button, ink-slider, .card, summary, label:has(> input[type=checkbox])')) { // a tick box goes by its label's words (QA batch 86)
      if (a.skip && n.closest(a.skip)) continue;
      let hid = false; for (let p = n; p && p !== root; p = p.parentElement) if (p.hidden) { hid = true; break; }
      // Undo and Redo are found even before there is anything to undo
      if (hid || n.disabled && !a.needT && a.root !== '#top') continue;
      const label = findLabel(n); if (!label || label.length < 2 || /^(done|cancel|close|ok)$/i.test(label)) continue;
      const sec = n.closest('section.sec,.sec'); const h = sec && sec.querySelector('h5,h4,.menu-head');
      const head = h ? h.textContent.trim() : (n.closest('[class*=cards]') && n.closest('section,div')?.querySelector('h3,h4,h5')?.textContent.trim()) || '';
      // a card's line under its name, and a fold's summary of what is inside, are searched too
      const desc = n.matches('.card, summary') ? (n.querySelector(':scope > span')?.textContent || '').trim() : (n.getAttribute('title') || '');
      out.push({ label, where: a.where + (head && head !== a.where ? ' › ' + head : ''), desc, words: findWords(label + ' ' + head + (n.matches('summary') ? ' ' + desc : '')), area: a, node: n });
    }
  }
  // tattoos by name, so typing Rose goes to it
  // two with one name each get a row, told apart by where they sit (QA batch 161)
  const named = new Map(); for (const t of state.tattoos) if (t.name) { const k = t.name.trim().toLowerCase(); named.set(k, (named.get(k) || 0) + 1); }
  for (const t of state.tattoos) if (t.name) { let desc = ''; if (named.get(t.name.trim().toLowerCase()) > 1) { try { const w = whereOf(t); desc = w ? w.where : ''; } catch { desc = ''; } } out.push({ label: t.name, where: t.status === 'existing' ? 'Tattoo on your skin' : 'Planned tattoo', desc, words: 'tattoo layer', tattoo: t.id }); }
  return out;
}
let findRes = [], findOn = 0;
function renderFind() {
  const q = $('#findQ').value, list = $('#findList');
  findRes = q.trim() ? findSearch(findItems(), q, 30) : [];
  findOn = 0;
  $('#findNone').hidden = !q.trim() || findRes.length > 0;
  list.replaceChildren(...findRes.map((r, i) => el('button', { class: 'btn quiet find-row' + (i === 0 ? ' on' : ''), type: 'button', role: 'listitem', onclick: () => findGo(r) }, el('b', { text: r.label }), el('small', { text: r.where + (r.desc ? ' · ' + r.desc : '') }))));
  if (!q.trim()) list.append(el('h6', { text: 'Try' }), ...['stencil', 'erase', 'pose', 'hair', 'print', 'backup'].map((w) => el('button', { class: 'btn quiet find-row', type: 'button', onclick: () => { $('#findQ').value = w; renderFind(); $('#findQ').focus(); } }, el('b', { text: w }))));
}
function openFind(on = true) {
  if (on && (skinDraw || paint)) return; // nothing opens over a drawing or a painted area in progress (QA batch 67)
  if (on) { closePanels(); toggle('#planMenu', false); toggle('#pcMenu', false); }
  toggle('#findPop', on); $('#findBtn').setAttribute('aria-expanded', String(on));
  if (on) { $('#findQ').value = ''; renderFind(); requestAnimationFrame(() => $('#findQ').focus({ preventScroll: true })); }
  else $('#findQ').blur();
}
function findGo(r) {
  openFind(false); markTried('findTool'); markTried('findLands');
  if (r.tattoo) { const t = state.tattoos.find((x) => x.id === r.tattoo); if (t) { if (t.hidden) toast(`${t.name} is hidden. Tap its eye in Layers to show it.`); select(t.id, true); layersDock.setOpen(true, true); } return; }
  closePanels(); toggle('#planMenu', false); toggle('#pcMenu', false);
  infoQuietUntil = performance.now() + 1000;
  if (!r.area.open()) return;
  if (r.area.needT) infoByShow = r.area.where === 'More controls';
  // the control may be built again when its panel opens, so find it again by the same name
  requestAnimationFrame(() => {
    let n = r.node; if (!n.isConnected || !n.getClientRects().length) { const again = findItems().find((x) => x.area === r.area && findFold(x.label) === findFold(r.label)); if (again) n = again.node; }
    coach(n, n.matches('ink-slider') ? `${r.label}: drag it left or right.` : `Here it is: ${r.label}.`);
  });
}
$('#findBtn').addEventListener('click', () => openFind($('#findPop').hidden));
$('#top').addEventListener('click', (e) => { if (!$('#findPop').hidden && e.target.closest('button') && !e.target.closest('#findBtn')) openFind(false); }, true);
$('#findQ').addEventListener('input', renderFind);
$('#findQ').addEventListener('keydown', (e) => {
  e.stopPropagation();
  const rows = $('#findList').querySelectorAll('.find-row');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!findRes.length) return; findOn = (findOn + (e.key === 'ArrowDown' ? 1 : findRes.length - 1)) % findRes.length; rows.forEach((x, i) => x.classList.toggle('on', i === findOn)); rows[findOn]?.scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'Enter') { e.preventDefault(); if (findRes[findOn]) findGo(findRes[findOn]); }
  else if (e.key === 'Escape') { e.preventDefault(); openFind(false); }
});
document.addEventListener('keydown', (e) => {
  if (modalUp && modalUp()) return;
  if (skinDraw || paint) return; // drawing or painting an area on the skin keeps the keys; Find steps aside with the rest of the toolbar (QA batch 67)
  const typing = e.target && (e.target.isContentEditable || /^(input|textarea|select)$/i.test(e.target.tagName));
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key === '/')) { e.preventDefault(); openFind($('#findPop').hidden); }
});
$('#newBtn').addEventListener('click', () => openNew($('#newPop').hidden));
$('#openNew').addEventListener('click', () => openNew(true));
renderNew();
$('#baBtn').addEventListener('click', () => {
  if (beforeAfter.on) { beforeAfter.set(false); return; }
  if (!plannedShown().length) { toast(hiddenWhy(true) || 'Nothing planned to compare yet. Mark a tattoo as Planned to see it here.'); return; }
  // the line starts down the middle of a planned tattoo, so both halves show the difference at once: at
  // the middle of the screen the tattoo could sit wholly on the Now side and simply vanish (2026-12-29)
  const t = sel() && plannedShown().includes(sel()) ? sel() : plannedShown()[0], q = t && screenOf(new V3(...t.pos)), r = $('#stage').getBoundingClientRect();
  beforeAfter.set(true, q && q.x > r.left + 60 && q.x < r.right - 60 ? (q.x - r.left) / r.width : 0.5);
});
/* ---------- ask for approval ---------- */
// A page for your artist or client: each planned tattoo on the body, its artwork and real size,
// Yes or Change and a note. Their reply comes back as plain text you paste into Bring in answers,
// and each tattoo then shows who said yes or what they would change. No server: the page is one
// file, and its answers travel in whatever app they reply with.
function fmtDay(iso) { if (!iso) return ''; const d = new Date(iso + 'T12:00:00'); return isNaN(d) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); }
function renderReview(t) {
  const el = $('#review'); if (!el) return;
  renderAnswer(t);
  const r = t && t.review; el.hidden = !r; if (!r) return;
  const who = r.by || 'They', day = r.at ? ' on ' + fmtDay(r.at) : '';
  el.className = r.verdict === 'approved' ? 'ok' : 'chg';
  el.textContent = r.verdict === 'approved' ? `${who} said yes${day}.` + (r.note ? ` "${r.note}"` : '') : `${who} asked for a change${day}` + (r.note ? `: "${r.note}"` : '.');
}
/* ---------- answering in the app, on a project worked on together ---------- */
// Looks good / Ask for a change save straight into the tattoo's review (the same field the
// approval page's answers fill), with who said it and when, so everyone on the project sees it.
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const myName = () => cutText((account && account.displayName && account.displayName()) || '', 60);
const workingTogether = () => { const st = account && account.status && account.status(); return !!(st && st.bind && st.bind.shared); };
function renderAnswer(t) {
  const row = $('#approveRow'), box = $('#changeBox'); if (!row) return;
  row.hidden = !t || !workingTogether();
  if (!t || changeFor !== t.id) changeFor = null;
  box.hidden = row.hidden || !changeFor; $('#bAskChange').setAttribute('aria-expanded', String(!box.hidden));
  if (row.hidden) return;
  const r = t.review, mine = !!(r && (r.by || '') === myName());
  $('#bApprove').setAttribute('aria-pressed', String(!!(r && r.verdict === 'approved' && mine)));
  $('#bUnreview').hidden = !(r && mine);
  $('#bSuggest').hidden = !commentOnly || t.status === 'existing' || t.locked || !!suggesting;
  const left = unansweredPlanned(); $('#bApproveAll').hidden = left.length < 2;
  $('#bApproveAll').textContent = `Looks good on all ${left.length}`;
}
// Planned tattoos on show that nobody has answered yet, so a yes to all never covers up
// someone's ask for a change or their name on an answer.
function unansweredPlanned() { return state.tattoos.filter((x) => x.status !== 'existing' && !x.hidden && !x.review); }
function approveAll() {
  const left = unansweredPlanned(); if (left.length < 2) return;
  snapshot(); const at = todayIso(), by = myName(); changeFor = null;
  for (const x of left) x.review = { verdict: 'approved', note: '', by, at };
  markTried('approveAll'); commit();
  toast(`You said yes to ${left.length} tattoos.`, 'Undo', undo);
}
function setReview(verdict, note) {
  const t = sel(); if (!t) return;
  const next = verdict ? { verdict, note: cutText(String(note || '').trim(), 300), by: myName(), at: todayIso() } : undefined;
  // Looks good tapped again on a yes already given today, or the same change asked again: no undo step, Redo kept (QA batch 85)
  if (JSON.stringify(next) === JSON.stringify(t.review)) { changeFor = null; renderAnswer(t); return; }
  snapshot();
  if (next) t.review = next; else delete t.review;
  changeFor = null; markTried('answer'); commit();
  toast(verdict === 'approved' ? `You said yes to ${t.name || 'this tattoo'}.` : verdict ? `Change asked on ${t.name || 'this tattoo'}.` : 'Answer taken back.', 'Undo', undo);
}
$('#bApprove').addEventListener('click', () => setReview('approved', ''));
$('#bAskChange').addEventListener('click', () => { const t = sel(); if (!t) return; changeFor = changeFor ? null : t.id; renderAnswer(t); if (changeFor) { const n = $('#changeNote'); n.value = t.review && t.review.verdict === 'changes' ? t.review.note : ''; n.focus(); } });
$('#bSendChange').addEventListener('click', () => { const v = $('#changeNote').value.trim(); if (!v) { toast('Say what should change, like: move it up an inch.'); $('#changeNote').focus(); return; } setReview('changes', v); });
$('#bCancelChange').addEventListener('click', () => { changeFor = null; renderAnswer(sel()); });
$('#bUnreview').addEventListener('click', () => setReview(null));
$('#bApproveAll').addEventListener('click', approveAll);

/* ---------- suggest a new spot ---------- */
// Someone who can only comment moves, sizes or turns a tattoo to show where they think it should
// go. Nothing changes for anyone else: Send puts the tattoo back and pins a comment there that
// carries the spot (note.suggest), and someone who can edit taps Use this spot.
function suggestStart() {
  const t = sel(); if (!t || !commentOnly || suggesting) return;
  suggesting = { id: t.id, before: JSON.stringify(t), undoLen: undoStack.length, redo: redoStack.slice() };
  document.body.classList.add('suggesting'); closePanels && closePanels();
  $('#suggestText').textContent = `Move, size or turn ${t.name || 'it'} to where you think it should go.`;
  $('#suggestNote').value = ''; $('#suggestBar').hidden = false;
  renderUI(); placeHandles(); needsRender = true;
}
function suggestEnd(send) {
  const s = suggesting; if (!s) return;
  const i = state.tattoos.findIndex((x) => x.id === s.id), t = state.tattoos[i], was = JSON.parse(s.before);
  const after = t ? Object.fromEntries(SUGGEST_KEYS.filter((k) => t[k] !== undefined).map((k) => [k, JSON.parse(JSON.stringify(t[k]))])) : null;
  if (i >= 0) state.tattoos[i] = was;
  undoStack.length = Math.min(undoStack.length, s.undoLen); redoStack.length = 0; redoStack.push(...s.redo);
  suggesting = null; document.body.classList.remove('suggesting'); $('#suggestBar').hidden = true;
  const moved = after && SUGGEST_KEYS.some((k) => JSON.stringify(after[k]) !== JSON.stringify(was[k]));
  if (!send || !moved) { commit(); refreshUndo(); if (send) toast('Move, size or turn it first, then send.'); return; }
  const h = skinHit(after.pos, after.normal);
  const note = { id: uid(), text: cutText($('#suggestNote').value.trim(), 500) || `Suggested a new spot for ${was.name || 'this tattoo'}`, by: myName(), at: todayIso(), tattooId: was.id, suggest: { tattooId: was.id, ...after } };
  if (h && h.faceIndex != null && h.barycoord) note.pin = { tri: h.faceIndex, w: [h.barycoord.x, h.barycoord.y, h.barycoord.z] };
  else { const k = nearestIndex(after.pos), I = bodyGeo.index.array; let tri = 0; for (let q = 0; q < I.length; q++) if (I[q] === k) { tri = Math.floor(q / 3); break; } const w = [0, 0, 0]; w[[I[tri * 3], I[tri * 3 + 1], I[tri * 3 + 2]].indexOf(k)] = 1; note.pin = { tri, w }; }
  snapshot(); state.notes = [...(Array.isArray(state.notes) ? state.notes : []), note]; commit(); refreshUndo();
  markTried('suggestSpot');
  toast('Suggestion sent. The others see it as a comment and can use that spot.', 'Undo', undo);
}
function suggestUse(n) {
  const g = n && n.suggest, t = g && state.tattoos.find((x) => x.id === g.tattooId);
  if (!t) { toast('That tattoo is not on the body any more.'); return; }
  if (commentOnly) return;
  snapshot();
  for (const k of SUGGEST_KEYS) { if (g[k] !== undefined) t[k] = JSON.parse(JSON.stringify(g[k])); else if (k === 'wrap' || k === 'bend' || k === 'taper') delete t[k]; }
  state.notes = state.notes.map((x) => (x.id === n.id ? { ...x, done: { by: myName(), at: todayIso() } } : x));
  commit(); markTried('suggestSpot');
  toast(`Moved ${t.name || 'it'} to ${n.by || 'their'}${n.by ? "'s" : ''} spot.`, 'Undo', undo);
}
$('#bSuggest').addEventListener('click', suggestStart);
// Hold to see it there: while the finger is down the tattoo shows at the suggested spot, and it
// goes back the moment it lifts. Nothing is saved, so there is nothing to undo.
let spotPeek = null;
function peekSpot(on) {
  if (on && !spotPeek) {
    const n = pins.open && pinNotes().find((x) => x.id === pins.open), g = n && n.suggest, t = g && state.tattoos.find((x) => x.id === g.tattooId);
    if (!t) return;
    spotPeek = { id: t.id, before: JSON.stringify(t) };
    for (const k of SUGGEST_KEYS) { if (g[k] !== undefined) t[k] = JSON.parse(JSON.stringify(g[k])); else if (k === 'wrap' || k === 'bend' || k === 'taper') delete t[k]; }
    syncDecals(); needsRender = true; $('#pinSuggestPeek').setAttribute('aria-pressed', 'true'); markTried('suggestSpot');
  } else if (!on && spotPeek) {
    const i = state.tattoos.findIndex((x) => x.id === spotPeek.id); if (i >= 0) state.tattoos[i] = JSON.parse(spotPeek.before);
    spotPeek = null; syncDecals(); needsRender = true; $('#pinSuggestPeek').setAttribute('aria-pressed', 'false');
  }
}
{
  const b = $('#pinSuggestPeek');
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch { /* fine */ } peekSpot(true); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => peekSpot(false));
  b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); peekSpot(true); } });
  b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') peekSpot(false); });
  b.addEventListener('blur', () => peekSpot(false));
}
$('#pinSuggestUse').addEventListener('click', () => { const n = pins.open && pinNotes().find((x) => x.id === pins.open); if (n) suggestUse(n); });
$('#suggestSend').addEventListener('click', () => suggestEnd(true));
$('#suggestCancel').addEventListener('click', () => suggestEnd(false));
$('#suggestNote').addEventListener('keydown', (e) => e.stopPropagation());
$('#changeNote').addEventListener('keydown', (e) => e.stopPropagation());

/* ---------- comments pinned to the body ---------- */
// A comment on one spot of the skin ("move this up an inch"), kept with the artist notes in
// state.notes as { id, text, pin: { tri, w }, by, at, tattooId? }. The spot is a body triangle and
// weights in it, like tattoo anchors, so it stays on the same skin through every shape and pose.
function pinNotes() { return (Array.isArray(state.notes) ? state.notes : []).filter((n) => n && typeof n === 'object' && n.pin && typeof n.id === 'string'); } // a declaration: the edit sheet counts them before this line runs
function pinSpot(p) {
  const geo = poseView.active ? (poseView.ensure(), poseView.geometry || bodyGeo) : bodyGeo;
  const P = geo.attributes.position.array, I = bodyGeo.index.array, Nn = (geo.attributes.normal || bodyGeo.attributes.normal).array, pos = new V3(), n = new V3();
  if (p.tri * 3 + 2 >= I.length) return null;
  for (let k = 0; k < 3; k++) { const v = I[p.tri * 3 + k]; pos.x += P[v * 3] * p.w[k]; pos.y += P[v * 3 + 1] * p.w[k]; pos.z += P[v * 3 + 2] * p.w[k]; n.x += Nn[v * 3] * p.w[k]; n.y += Nn[v * 3 + 1] * p.w[k]; n.z += Nn[v * 3 + 2] * p.w[k]; }
  return { pos, n: n.normalize() };
}
// Which comments this person has not read yet, on a project worked on together: kept on this
// device only (localStorage ia-pins-seen), as how many things by others each comment had when opened.
const pinSeen = (() => { try { const o = JSON.parse(localStorage.getItem('ia-pins-seen') || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } })();
function othersIn(n) { const me = myName() || 'You'; return (n.by && n.by !== me ? 1 : 0) + (Array.isArray(n.replies) ? n.replies.filter((r) => r.by && r.by !== me).length : 0); }
function pinUnread(n) { return workingTogether() && !!myName() && othersIn(n) > (+pinSeen[n.id] || 0); }
function markPinRead(n) {
  if (!n || !workingTogether()) return;
  const c = othersIn(n); if ((+pinSeen[n.id] || 0) >= c) return;
  pinSeen[n.id] = c; markTried('pinNew'); renderTray();
  const keys = Object.keys(pinSeen); if (keys.length > 500) for (const k of keys.slice(0, keys.length - 500)) delete pinSeen[k];
  try { localStorage.setItem('ia-pins-seen', JSON.stringify(pinSeen)); } catch { /* no storage: it shows as new again next time */ }
}
function pinMarker(id, label, text) {
  const b = el('button', { type: 'button', 'aria-label': text }); b.append(el('i', { text: label }));
  b.addEventListener('pointerdown', (e) => e.stopPropagation());
  b.addEventListener('click', (e) => { e.stopPropagation(); if (id === 'new') return; openPin(id); });
  return b;
}
function renderPins() {
  const list = pinNotes(), layer = $('#pinLayer');
  const openCount = list.filter((n) => !n.done).length;
  $('#pinsBtn').textContent = 'Comments' + (openCount ? ` (${openCount})` : '');
  $('#pinsBtn').setAttribute('aria-pressed', String(pins.on));
  $('#pinBar').hidden = !pins.on;
  if (pins.open && !list.find((n) => n.id === pins.open)) pins.open = null;
  const open = pins.open && list.find((n) => n.id === pins.open);
  $('#pinEdit').hidden = !pins.pending; $('#pinRead').hidden = !open || !!pins.pending; renderTyping();
  if (!list.length || pins.pending || open) pins.list = false;
  if (!pins.list) pins.forTattoo = null;
  const forT = pins.forTattoo && state.tattoos.find((x) => x.id === pins.forTattoo);
  $('#pinListBtn').hidden = !list.length || !!pins.pending || !!open;
  $('#pinListBtn').textContent = pins.list ? 'Hide list' : 'List'; $('#pinListBtn').setAttribute('aria-expanded', String(pins.list));
  $('#pinList').hidden = !pins.list;
  if (pins.list) {
    const anyMine = list.some(mentionsMeIn); if (!anyMine && pins.filter === 'me') pins.filter = 'open';
    $('#pinListMe').hidden = !anyMine;
    for (const [b, f] of [['#pinListOpen', 'open'], ['#pinListAll', 'all'], ['#pinListMe', 'me']]) $(b).setAttribute('aria-pressed', String((pins.filter || 'all') === f));
    const findOn = list.length >= 4 && !forT; $('#pinListFind').hidden = !findOn; if (!findOn) pins.find = '';
    if ($('#pinListFind').value !== (pins.find || '')) $('#pinListFind').value = pins.find || '';
    const tName = (n) => { const t = n.tattooId && state.tattoos.find((x) => x.id === n.tattooId); return t ? t.name || '' : ''; };
    const shown = list.map((n, i) => [n, i]).filter(([n]) => (pins.filter !== 'open' || !n.done) && (pins.filter !== 'me' || mentionsMeIn(n)) && (!forT || n.tattooId === forT.id) && matchesComment(n, pins.find, tName(n)));
    $('#pinListEmpty').hidden = shown.length > 0;
    $('#pinListEmpty').textContent = (pins.find || '').trim() ? `No ${pins.filter === 'open' ? 'open ' : ''}comments mention "${pins.find.trim()}".${pins.filter === 'open' ? ' Tap All to look in resolved ones too.' : ''}` : 'No open comments. Tap All to see the resolved ones.';
    $('#pinListItems').replaceChildren(...shown.map(([n, i]) => {
      const t = n.tattooId && state.tattoos.find((x) => x.id === n.tattooId), r = Array.isArray(n.replies) ? n.replies.length : 0;
      const b = el('button', { type: 'button' }); b.append(el('b', { text: `${i + 1}. ${n.text || ''}` }), el('small', { text: [n.by || 'You', t ? 'on ' + (t.name || 'a tattoo') : '', r ? `${r} ${r === 1 ? 'reply' : 'replies'}` : '', mentionsMeIn(n) ? 'mentions you' : '', pinUnread(n) ? 'new' : '', n.done ? 'resolved' : ''].filter(Boolean).join(' · ') }));
      b.addEventListener('click', () => { pins.list = false; openPin(n.id); turnToPin(n.id); });
      const li = el('li'); li.classList.toggle('done', !!n.done); li.append(b); return li;
    }));
  }
  $('#pinText').textContent = pins.list && forT ? `Comments on ${forT.name || 'this tattoo'}` : pins.pending ? 'Type your comment for this spot.' : open ? (list.length > 1 ? `Comment ${list.indexOf(open) + 1} of ${list.length}` : 'Comment') + (open.done ? ' · resolved' : '') /* one comment is not comment 1 of 1 (QA batch 157) */ : list.length ? 'Tap the body to pin a comment there. Tap a pin to read it.' : 'Tap the body to pin a comment there, like: move this up an inch.';
  if (open) {
    $('#pinBody').replaceChildren(...mentionNodes(open.text || ''));
    const t = open.tattooId && state.tattoos.find((x) => x.id === open.tattooId);
    $('#pinWho').textContent = [open.by || 'You', open.at ? fmtDay(open.at) : '', t ? 'on ' + (t.name || 'a tattoo') : ''].filter(Boolean).join(' · ') + (open.done ? `. Resolved by ${open.done.by || 'someone'}${open.done.at ? ' ' + fmtDay(open.done.at) : ''}.` : '');
    $('#pinReplies').replaceChildren(...(Array.isArray(open.replies) ? open.replies : []).map((r) => { const li = el('li'); li.append(...mentionNodes(r.text), el('small', { text: [r.by || 'Someone', r.at ? fmtDay(r.at) : ''].filter(Boolean).join(' · ') })); return li; }));
    renderReacts(open);
    const g = open.suggest, gt = g && state.tattoos.find((x) => x.id === g.tattooId);
    $('#pinSuggest').hidden = !g;
    if (g) {
      const inch = (w) => (w * state.heightCm / 175 * 100 / 2.54).toFixed(1);
      $('#pinSuggestText').textContent = !gt ? 'A suggested spot for a tattoo that is no longer on the body.' : `${open.by || 'Someone'} suggests this spot for ${gt.name || 'a tattoo'}: ${inch(g.width)} in wide${Math.abs(g.width - gt.width) > 0.002 ? ` (it is ${inch(gt.width)} in now)` : ''}. The pin shows where.`;
      $('#pinSuggestUse').hidden = !gt || commentOnly || !!open.done;
      $('#pinSuggestPeek').hidden = !gt;
    }
    $('#pinRead').classList.toggle('done', !!open.done);
    $('#pinResolve').textContent = open.done ? 'Reopen' : 'Resolve';
    $('#pinDelete').hidden = commentOnly && !(open.by && open.by === myName());
  }
  const key = pins.on ? list.map((n) => n.id + ':' + (n.text || '').length + (n.done ? 'd' : '')).join(',') + (pins.pending ? '+new' : '') : '';
  if (key !== pins.ids) {
    pins.ids = key; layer.replaceChildren(); pins.els.clear();
    if (pins.on) {
      list.forEach((n, i) => { const b = pinMarker(n.id, n.done ? '✓' : String(i + 1), `Comment ${i + 1}${n.done ? ', resolved' : ''}: ${n.text || ''}`); b.classList.toggle('done', !!n.done); pins.els.set(n.id, { b, p: n.pin }); layer.append(b); });
      if (pins.pending) { const b = pinMarker('new', '+', 'New comment here'); pins.els.set('new', { b, p: pins.pending }); layer.append(b); }
    }
  }
  if (open) markPinRead(open);
  const unread = new Set(list.filter(pinUnread).map((n) => n.id));
  for (const [id, e] of pins.els) { e.b.classList.toggle('on', id === pins.open || id === 'new'); e.b.classList.toggle('unread', unread.has(id)); }
  $('#pinsBtn').classList.toggle('has-new', unread.size > 0); $('#lookBtn').classList.toggle('has-new', unread.size > 0 && !pins.on);
  $('#pinsBtn').setAttribute('aria-label', 'Comments' + (openCount ? `, ${openCount} open` : '') + (unread.size ? `, ${unread.size} new` : ''));
  canvas.style.cursor = tape.on || pain.on || pins.on ? 'crosshair' : (tapPlaceId ? 'crosshair' : '');
  needsRender = true; placePins();
}
function placePins() {
  if (!pins.on) return;
  const rc = canvas.getBoundingClientRect();
  for (const [, e] of pins.els) {
    const s = pinSpot(e.p); if (!s) { e.b.hidden = true; continue; }
    const sc = screenOf(s.pos), dist = camera.position.distanceTo(s.pos);
    ray.set(camera.position, s.pos.clone().sub(camera.position).normalize());
    const hit = poseView.active ? poseView.withPosed(() => ray.intersectObject(body, false)[0]) : ray.intersectObject(body, false)[0];
    const behind = hit && hit.distance < dist - 0.012;
    const inView = sc.x > rc.left && sc.x < rc.right && sc.y > rc.top && sc.y < rc.bottom;
    e.b.hidden = !!behind || !inView; if (e.b.hidden) continue;
    e.b.style.left = sc.x + 'px'; e.b.style.top = sc.y + 'px';
  }
}
function pinsOn() {
  if (selfV.mode) selfOff();
  if (tape.on) tapeOff(); if (pain.on) painOff(); if (room.on) roomDone();
  cancelGesture(); closePanels(); tapPlaceId = null;
  if (selectedId) select(null);
  pins.on = true; pins.pending = null; pins.open = null; renderPins();
}
function pinsOff() { pins.on = false; pins.pending = null; pins.open = null; pins.list = false; renderPins(); }
function pinTap(x, y) {
  const h = hitBody(x, y);
  if (!h || h.faceIndex == null || !h.barycoord) { toast('Tap directly on the body to pin a comment.'); return; }
  const ink = inkIdsAt(x, y, h)[0];
  pins.pending = { tri: h.faceIndex, w: [h.barycoord.x, h.barycoord.y, h.barycoord.z], tattooId: ink || null }; pins.open = null;
  renderPins(); $('#pinNote').value = ''; setTimeout(() => $('#pinNote').focus(), 30);
}
function openPin(id) { pins.open = pins.open === id ? null : id; pins.pending = null; renderPins(); }
// Turn the view to a comment, but only when its pin is out of sight (the view never jumps for nothing).
function turnToPin(id) {
  const n = pinNotes().find((x) => x.id === id), s = n && pinSpot(n.pin); if (!s) return false;
  placePins(); const e = pins.els.get(id); if (e && !e.b.hidden) return false;
  goal.theta = Math.atan2(s.n.x, s.n.z); goal.phi = THREE.MathUtils.clamp(Math.acos(THREE.MathUtils.clamp(s.n.y, -1, 1)), 0.75, 2.0); goal.roll = 0;
  goal.tx = s.pos.x; goal.ty = s.pos.y; goal.tz = s.pos.z; goal.r = THREE.MathUtils.clamp(cur.r, 1.1, 2.2);
  glide = true; needsRender = true; return true;
}
$('#pinListBtn').addEventListener('click', () => { pins.list = !pins.list; renderPins(); });
$('#pinListOpen').addEventListener('click', () => { pins.filter = 'open'; renderPins(); });
$('#pinListAll').addEventListener('click', () => { pins.filter = 'all'; renderPins(); });
$('#pinListMe').addEventListener('click', () => { pins.filter = 'me'; renderPins(); markTried('mention'); });
$('#pinListFind').addEventListener('input', (e) => { pins.find = cutText(e.target.value, 80); renderPins(); if (pins.find.trim()) markTried('findComment'); });
$('#pinsBtn').addEventListener('click', () => { showLook(false); if (pins.on) pinsOff(); else pinsOn(); });
$('#pinsDone').addEventListener('click', pinsOff);
$('#pinCancel').addEventListener('click', () => { pins.pending = null; renderPins(); });
$('#pinClose').addEventListener('click', () => { pins.open = null; renderPins(); });
$('#pinNote').addEventListener('keydown', (e) => e.stopPropagation());
$('#pinSave').addEventListener('click', () => {
  const text = $('#pinNote').value.trim(), p = pins.pending; if (!p) return;
  if (!text) { toast('Type the comment first.'); $('#pinNote').focus(); return; }
  snapshot();
  const note = { id: 'c' + Math.random().toString(36).slice(2, 10), text, pin: { tri: p.tri, w: p.w.map((v) => +v.toFixed(5)) }, by: myName(), at: todayIso() };
  if (p.tattooId) note.tattooId = p.tattooId;
  state.notes = [...(Array.isArray(state.notes) ? state.notes : []), note];
  pins.pending = null; pins.open = null; markTried('pins'); commit();
  toast('Comment pinned. It is also in your artist notes.', 'Undo', undo);
});
// Replies and resolving: anyone on the project, comment-only people included, since both are comments.
function changePin(id, fn) {
  if (!Array.isArray(state.notes)) return false;
  const i = state.notes.findIndex((n) => n && n.id === id); if (i < 0) return false;
  snapshot(); const n = { ...state.notes[i] }; fn(n);
  state.notes = state.notes.map((x, k) => (k === i ? n : x)); commit(); return true;
}
$('#pinReply').addEventListener('keydown', (e) => e.stopPropagation());
// typing a reply: the others here see "Sam is typing" under that comment for a few seconds
let typingOn = null, typingAt = 0, typingTimer = 0;
const myTyping = () => (typingOn && performance.now() - typingAt < 6000 ? typingOn : null);
$('#pinReply').addEventListener('input', () => {
  if (!peersHere.length) return;
  const was = myTyping(); typingOn = $('#pinReply').value.trim() ? pins.open : null; typingAt = performance.now();
  if (was !== myTyping() && account && account.nudge) account.nudge();
  clearTimeout(typingTimer); typingTimer = setTimeout(() => { if (account && account.nudge) account.nudge(); }, 6100);
});
function renderTyping() {
  const who = pins.open ? peersHere.filter((o) => o.typing === pins.open).map((o) => o.name || 'Someone') : [];
  $('#pinTyping').hidden = !who.length;
  if (who.length) markTried('typing');
  $('#pinTyping').textContent = who.length ? `${who.join(' and ')} ${who.length === 1 ? 'is' : 'are'} typing a reply…` : '';
}
// quick reactions to the open comment, on a project worked on together: one tap, no typing
function renderReacts(n) {
  const list = Array.isArray(n.reacts) ? n.reacts : [], me = myName() || 'You';
  $('#pinReacts').hidden = !workingTogether() && !list.length;
  $('#pinReacts').replaceChildren(...REACTIONS.map(([e, label]) => {
    const who = list.filter((r) => r.e === e).map((r) => r.by), mine = who.includes(me);
    const b = el('button', { class: 'btn react', type: 'button', 'aria-pressed': String(mine), 'data-e': e,
      'aria-label': `${label}${who.length ? ': ' + who.map((w) => (w === me ? 'you' : w)).join(', ') : ''}`, title: who.join(', ') || label,
      onclick: () => { if (changePin(n.id, (x) => { const rs = Array.isArray(x.reacts) ? x.reacts.filter((r) => r.id !== e + '|' + me) : []; if (!mine) rs.push({ id: e + '|' + me, e, by: me }); if (rs.length) x.reacts = rs; else delete x.reacts; })) markTried('reacts'); } });
    b.append(el('span', { text: e, 'aria-hidden': 'true' })); if (who.length) b.append(el('small', { text: String(who.length) }));
    return b;
  }));
}
// @mentions: a mention of this person stands out, and typing @ offers the names on the project
function mentionNodes(text) { return mentionPieces(text, myName()).map((p) => (p.me ? el('mark', { class: 'at-me', text: p.text }) : document.createTextNode(p.text))); }
function mentionsMeIn(n) { return !!myName() && (mentionsMe(n.text, myName()) || (Array.isArray(n.replies) && n.replies.some((r) => mentionsMe(r.text, myName())))); }
function mentionNames() {
  const out = [...((account && account.people && account.people()) || []), ...peersHere.map((o) => o.name)];
  for (const n of state.notes || []) { out.push(n.by); for (const r of Array.isArray(n.replies) ? n.replies : []) out.push(r.by); }
  for (const r of state.refs || []) out.push(r.by);
  for (const t of state.tattoos) if (t.review) out.push(t.review.by);
  return out.filter((x) => typeof x === 'string' && x.trim());
}
function mentionChips(input, box) {
  const at = typingMention(input.value, input.selectionStart);
  const names = at ? mentionOffer(at.partial, mentionNames(), myName()) : [];
  box.hidden = !names.length;
  box.replaceChildren(...names.map((n) => el('button', { class: 'btn', type: 'button', text: '@' + n, 'aria-label': 'Mention ' + n, onpointerdown: (e) => e.preventDefault(), onclick: () => {
    const now = typingMention(input.value, input.selectionStart) || at, r = insertMention(input.value, now, n);
    input.value = r.value; input.focus(); input.setSelectionRange(r.caret, r.caret); box.hidden = true; markTried('mention');
    input.dispatchEvent(new Event('input'));
  } })));
}
for (const [i, b] of [['#pinNote', '#pinNoteAt'], ['#pinReply', '#pinReplyAt']]) {
  const input = $(i), box = $(b);
  for (const ev of ['input', 'click', 'keyup']) input.addEventListener(ev, () => mentionChips(input, box));
  input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input) box.hidden = true; }, 200));
}
$('#pinReplySend').addEventListener('click', () => {
  const id = pins.open, text = $('#pinReply').value.trim(); if (!id) return;
  if (!text) { toast('Type the reply first.'); $('#pinReply').focus(); return; }
  if ((pinNotes().find((n) => n.id === id)?.replies || []).length >= 50) { toast('This comment has 50 replies. Start a new comment for more.'); return; }
  if (changePin(id, (n) => { n.replies = [...(Array.isArray(n.replies) ? n.replies : []), { id: 'r' + Math.random().toString(36).slice(2, 10), text, by: myName(), at: todayIso() }]; })) { $('#pinReply').value = ''; $('#pinReplyAt').hidden = true; markTried('pinReplies'); if (typingOn) { typingOn = null; if (account && account.nudge) account.nudge(); } }
});
$('#pinResolve').addEventListener('click', () => {
  const id = pins.open, n = id && pinNotes().find((x) => x.id === id); if (!n) return;
  const was = !!n.done;
  if (changePin(id, (x) => { if (was) delete x.done; else x.done = { by: myName(), at: todayIso() }; })) { markTried('pinReplies'); toast(was ? 'Comment reopened.' : 'Comment resolved.', 'Undo', undo); }
});
$('#pinDelete').addEventListener('click', () => {
  const id = pins.open; if (!id || !Array.isArray(state.notes)) return;
  const n = pinNotes().find((x) => x.id === id);
  if (commentOnly && !(n && n.by && n.by === myName())) { toast('Only the person who wrote it, or someone who can edit, can delete a comment.'); return; }
  snapshot(); state.notes = state.notes.filter((n) => !(n && n.id === id)); pins.open = null; commit();
  toast('Comment deleted.', 'Undo', undo);
});
/* ---------- reference board: inspiration pictures for the project or one tattoo ---------- */
// Kept in state.refs ({ id, img, tattooId?, note?, by?, at?, aspect? }, cleaned in project.js);
// each picture is an ordinary artwork record, so it saves, backs up and syncs like the rest.
// Anyone on a shared project can add pictures, comment-only people included.
var refsUi = { filter: 'all', open: null }; // var: renderSheet may run before this line
function refList() { return Array.isArray(state.refs) ? state.refs : []; }
function canChangeRef(r) { return !commentOnly || (!!r.by && r.by === myName()); }
function renderRefCount(t) {
  const n = t ? refList().filter((r) => r.tattooId === t.id).length : 0;
  $('#bRefs').textContent = n ? `References (${n})` : 'References';
  // the comments pinned on this tattoo, from anyone
  const c = t ? pinNotes().filter((x) => x.tattooId === t.id) : [], open = c.filter((x) => !x.done).length;
  $('#bPinsFor').hidden = !c.length;
  $('#bPinsFor').textContent = open ? `Comments (${open} open)` : `Comments (${c.length})`;
}
$('#bPinsFor').addEventListener('click', () => {
  const t = sel(); if (!t) return;
  const c = pinNotes().filter((x) => x.tattooId === t.id); if (!c.length) return;
  markTried('chipComments'); pinsOn();
  if (c.length === 1) { openPin(c[0].id); turnToPin(c[0].id); return; }
  pins.forTattoo = t.id; pins.list = true; pins.filter = c.some((x) => !x.done) ? 'open' : 'all'; renderPins();
});
function openRefs(filter, refId) {
  toggle('#planMenu', false);
  refsUi.filter = filter && filter !== 'all' && state.tattoos.some((t) => t.id === filter) ? filter : 'all';
  refsUi.open = refId && refList().some((r) => r.id === refId) ? refId : null;
  toggle('#refs', true); renderRefs();
}
function renderRefs() {
  const all = refList(), t = refsUi.filter === 'all' ? null : state.tattoos.find((x) => x.id === refsUi.filter);
  if (!t) refsUi.filter = 'all';
  const open = refsUi.open && all.find((r) => r.id === refsUi.open);
  $('#refsList').hidden = !!open; $('#refView').hidden = !open;
  if (open) {
    $('#refImg').src = images[open.img] || '';
    const on = open.tattooId && state.tattoos.find((x) => x.id === open.tattooId);
    $('#refWho').textContent = [open.by ? 'Added by ' + open.by : '', open.at ? fmtDay(open.at) : '', on ? 'for ' + on.name : 'for the whole project'].filter(Boolean).join(' · ');
    const can = canChangeRef(open);
    if (document.activeElement !== $('#refText')) $('#refText').value = open.note || '';
    $('#refText').readOnly = !can; $('#refText').hidden = !can && !open.note;
    const selBox = $('#refTattoo'); selBox.replaceChildren(el('option', { value: '', text: 'The whole project' }), ...state.tattoos.map((x) => el('option', { value: x.id, text: x.name || 'Tattoo' })));
    selBox.value = open.tattooId || ''; selBox.disabled = !can;
    $('#refRemove').hidden = !can;
    $('#refTry').hidden = commentOnly || !images[open.img];
    return;
  }
  const seg = $('#refsFor'); seg.replaceChildren();
  const pick = (f, label) => el('button', { class: 'btn', type: 'button', 'aria-pressed': String(refsUi.filter === f), text: label, onclick: () => { refsUi.filter = f; renderRefs(); } });
  const s = sel();
  seg.append(pick('all', `Everything (${all.length})`));
  const forT = t || s; if (forT) { const n = all.filter((r) => r.tattooId === forT.id).length, b = pick(forT.id, ''); b.setAttribute('aria-label', `${forT.name || 'Tattoo'} (${n})`); seg.append(b); fitInto(b, forT.name || 'Tattoo', ` (${n})`); }
  const list = t ? all.filter((r) => r.tattooId === t.id) : all;
  const grid = $('#refsGrid'); grid.replaceChildren();
  for (const r of list) {
    const on = r.tattooId && state.tattoos.find((x) => x.id === r.tattooId);
    grid.append(el('button', { class: 'refTile', type: 'button', 'aria-label': 'Open picture' + (r.note ? ': ' + r.note : ''), onclick: () => { refsUi.open = r.id; renderRefs(); } },
      thumbImg(r.img, images[r.img]), el('span', { text: r.note || (on ? on.name : 'Whole project') })));
  }
  $('#refsNote').textContent = list.length ? '' : t ? `No pictures for ${t.name || 'this tattoo'} yet. Add photos of styles, linework or placement you like.` : 'No reference pictures yet. Add photos of styles, linework or placement you like.';
  $('#refsAdd').textContent = t ? `Add pictures for ${t.name || 'this tattoo'}` : 'Add pictures';
}
// a reference picture is kept at most 1400 px on its long side, as a JPEG unless it has see-through parts
async function refPicture(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That picture could not be opened.')); i.src = url; });
    const w0 = im.naturalWidth, h0 = im.naturalHeight; if (!w0 || !h0) throw new Error('That picture could not be opened.');
    const k = Math.min(1, 1400 / Math.max(w0, h0)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
    let clear = false;
    if (/png|webp|gif/.test(blob.type || '')) { const d = g.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 250) { clear = true; break; } }
    if (!clear) { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const og = o.getContext('2d'); og.fillStyle = '#fff'; og.fillRect(0, 0, o.width, o.height); og.drawImage(c, 0, 0); return { src: o.toDataURL('image/jpeg', 0.85), aspect: w0 / h0 }; }
    return { src: c.toDataURL('image/png'), aspect: w0 / h0 };
  } finally { URL.revokeObjectURL(url); }
}
async function addRefPictures(blobs) {
  const pics = blobs.filter((b) => b && /^image\//.test(b.type || 'image/'));
  if (!pics.length) { toast('Choose a picture to add.'); return 0; }
  const room = 60 - refList().length;
  if (room <= 0) { toast('This project already has 60 reference pictures. Remove some first.'); return 0; }
  const made = [];
  for (const b of pics.slice(0, room)) { try { made.push(await refPicture(b)); } catch (e) { toast(plainWhy(e, 'That picture could not be opened.')); } }
  if (!made.length) return 0;
  snapshot();
  const forId = refsUi.filter !== 'all' ? refsUi.filter : null;
  for (const m of made) {
    const k = uid(); images[k] = m.src;
    const r = { id: uid(), img: k, by: myName() || undefined, at: todayIso(), aspect: +m.aspect.toFixed(4) };
    if (forId) r.tattooId = forId;
    if (!r.by) delete r.by;
    state.refs = [...refList(), r];
  }
  markTried('refs'); commit(); renderRefs();
  toast(made.length === 1 ? 'Reference picture added.' : `${made.length} reference pictures added.`, 'Undo', undo);
  return made.length;
}
$('#bRefs').addEventListener('click', () => { const t = sel(); openRefs(t ? t.id : 'all'); });
$('#openRefs').addEventListener('click', () => openRefs(sel() ? sel().id : 'all'));
$('#refsAdd').addEventListener('click', () => $('#refsFile').click());
$('#refsFile').addEventListener('change', (e) => { const fs = [...(e.target.files || [])]; e.target.value = ''; addRefPictures(fs); });
// a double tap adds the copied picture to the board once, not twice (QA batch 72)
$('#refsPaste').addEventListener('click', oneAtATime(async () => {
  let blob = null; try { blob = await clipboardImage(); } catch (_) { /* refused or nothing there */ }
  if (!blob) { toast('No picture copied yet. Copy one in Photos or Safari, then tap Paste.'); return; }
  await addRefPictures([blob]);
}));
$('#refBack').addEventListener('click', () => { refsUi.open = null; renderRefs(); });
$('#refText').addEventListener('change', () => { const r = refList().find((x) => x.id === refsUi.open); if (!r || !canChangeRef(r)) return; const v = cutText($('#refText').value.trim(), 300); if (v === (r.note || '')) { $('#refText').value = r.note || ''; return; } snapshot(); if (v) r.note = v; else delete r.note; commit(); }); // unchanged note: no step, Redo kept (QA batch 76)
$('#refTattoo').addEventListener('change', () => { const r = refList().find((x) => x.id === refsUi.open); if (!r || !canChangeRef(r)) return; snapshot(); const v = $('#refTattoo').value; if (v) r.tattooId = v; else delete r.tattooId; commit(); renderRefs(); });
// Try a reference picture on the body as a planned tattoo (its own artwork copy, so the board keeps its picture)
$('#refTry').addEventListener('click', async () => {
  const r = refList().find((x) => x.id === refsUi.open); if (!r || commentOnly || !images[r.img]) return;
  toggle('#refs', false); snapshot();
  const t = await addImage(images[r.img], cutText(r.note || 'From the reference board', 40), viewCenterSpot());
  if (!t) return;
  t.status = 'planned'; selectedId = t.id; markTried('refTry'); commit(); userFocus(t);
  toast('On the body as a planned tattoo. Clean up takes away its background.', 'Undo', undo);
});
$('#refRemove').addEventListener('click', () => {
  const r = refList().find((x) => x.id === refsUi.open); if (!r || !canChangeRef(r)) return;
  snapshot(); state.refs = refList().filter((x) => x.id !== r.id); if (!state.refs.length) delete state.refs; refsUi.open = null; commit(); renderRefs();
  toast('Reference picture removed.', 'Undo', undo);
});
// a change in the list "What changed since you last looked", shown where it happened
function showChange(it) {
  if (it.tattooId && state.tattoos.some((t) => t.id === it.tattooId)) { select(it.tattooId, true); return; }
  if (it.noteId) { const n = pinNotes().find((x) => x.id === it.noteId); if (n) { pinsOn(); openPin(n.id); turnToPin(n.id); return; } toast(it.text); return; }
  if (it.refId) { openRefs('all', it.refId); return; }
  toast(it.text);
}

// what someone else just added, said when their changes come in
function newFromOthers(before) {
  const fresh = pinNotes().filter((n) => !before.pins.has(n.id) && (n.by || '') !== myName());
  if (fresh.length) { const n = fresh[fresh.length - 1]; toast(`${n.by || 'Someone'} pinned a comment: "${cutText(n.text || '', 60)}${(n.text || '').length > 60 ? '…' : ''}"`, 'Show', () => { pinsOn(); openPin(n.id); turnToPin(n.id); }); return true; }
  for (const t of state.tattoos) {
    const r = t.review, was = before.reviews.get(t.id);
    if (r && JSON.stringify(r) !== was && (r.by || '') !== myName()) { toast(r.verdict === 'approved' ? `${r.by || 'Someone'} said yes to ${t.name || 'a tattoo'}.` : `${r.by || 'Someone'} asked for a change on ${t.name || 'a tattoo'}: "${cutText(r.note || '', 60)}"`, 'Show', () => select(t.id, true)); return true; }
  }
  return false;
}
const othersBefore = () => ({ pins: new Set(pinNotes().map((n) => n.id)), reviews: new Map(state.tattoos.map((t) => [t.id, t.review ? JSON.stringify(t.review) : ''])) });

// The tattoo close up on the body, as a square JPEG for the page.
function closeUpShot(t, size = 720) {
  const oldCur = { ...cur }, oldGoal = { ...goal }, oldGlide = glide, inset = curInset;
  const W = canvas.width, H = canvas.height, side = Math.min(W, H), sx = Math.round((W - side) / 2), sy = Math.round((H - side) / 2);
  const out = document.createElement('canvas'); out.width = out.height = size;
  try {
    curInset = 0; applyInset();
    focusTattoo(t); const spot = shotSpot(t), tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    goal.tx = spot.pos[0]; goal.ty = spot.pos[1]; goal.tz = spot.pos[2]; goal.roll = 0;
    goal.r = THREE.MathUtils.clamp((spot.ext * 3 + 0.12) / (2 * tn * Math.min(1, camera.aspect)), 0.35, 3.4);
    Object.assign(cur, goal); glide = false; applyCam();
    exporting = true; syncDecals();
    poseView.withPosed(() => renderer.render(scene, camera), posedInk());
    out.getContext('2d').drawImage(canvas, sx, sy, side, side, 0, 0, size, size);
  } finally {
    exporting = false; syncDecals();
    Object.assign(cur, oldCur); Object.assign(goal, oldGoal); glide = oldGlide; curInset = inset; applyInset(); applyCam(); needsRender = true;
  }
  return out.toDataURL('image/jpeg', 0.82);
}
function artThumb(t0, size = 360, transparent = false) {
  const { t, im } = asDrawn(t0, transparent ? size : 1024); if (!im) return null;
  const k = Math.min(1, size / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height)), w = Math.max(1, Math.round((im.naturalWidth || im.width) * k)), h = Math.max(1, Math.round((im.naturalHeight || im.height) * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  if (!transparent) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); } // a file's own paper, whatever the app's look
  g.save(); g.translate(t.flip ? w : 0, t.imageTopDown === false ? h : 0); g.scale(t.flip ? -1 : 1, t.imageTopDown === false ? -1 : 1); g.drawImage(im, 0, 0, w, h); g.restore();
  const url = transparent ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.86);
  c.width = c.height = 0;
  return url;
}
let approvalLast = null;
// a small JPEG of a reference picture for a page that is sent on
async function refThumb(key, size = 480) {
  const src = images[key]; if (typeof src !== 'string') return null;
  const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); if (!im) return null;
  const k = Math.min(1, size / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}
// Only checked tattoos may appear, including in the background of a close-up. A solo
// view also keeps the separate body paint out. Restore the scene before any async work.
function withReviewedInk(pieces, render) {
  const oldSolo = soloIds, oldPeek = peek;
  const showFace = face.saved && face.saved.on !== false;
  try {
    soloIds = new Set(pieces.map(t => t.id));
    peek = null;
    if (showFace) skinFaceOn(false);
    return render();
  } finally {
    soloIds = oldSolo;
    peek = oldPeek;
    if (showFace) skinFaceOn(true);
    syncDecals();
  }
}
function reviewShare(approval) {
  const eligible = () => state.tattoos.filter(t => !approval || t.status !== 'existing');
  const visible = () => eligible().filter(t => !t.hidden && viewShows(t));
  const pieces = visible(), project = state;
  if (!pieces.length) {
    toast(hiddenWhy(approval) || (approval ? 'Mark a tattoo as planned first, then ask about it.' : 'Add a tattoo first, then try this.'));
    return;
  }
  // A second device can change the project during review or while reading a picture.
  const signature = () => JSON.stringify([state.projectName, state.heightCm, visible(), state.notes,
    approval ? state.refs : [state.drawings, state.artworks]]);
  const opened = signature();
  const unchanged = () => state === project && signature() === opened;
  const title = state.projectName || 'My tattoo plan';
  toggle('#share', false);
  const general = item => !item?.tattooId && !item?.suggest?.tattooId;
  reviewFile({
    planItems: {
      Comments: pinNotes().some(n => !n.done && general(n)),
      Refs: refList().some(general),
      Notes: Array.isArray(state.notes) ? state.notes.some(general) : !!state.notes
    },
    approval, title, pieces, omitted: eligible().length - pieces.length, sizeText,
    thumbnail: t => artThumb(t, 88),
    cancel: () => { toggle('#share', true); $(approval ? '#cApprove' : '#cPacket').focus(); },
    async create(selected, extras) {
      const ids = new Set(selected.map(t => t.id));
      const allowed = (item, wholePlan = extras.Plan) => general(item) ? wholePlan :
        (!item.tattooId || ids.has(item.tattooId)) && (!item.suggest?.tattooId || ids.has(item.suggest.tattooId));
      const changed = () => toast('The plan changed. Open Share and review it again.');
      if (!unchanged()) return changed();
      fileWork++;
      try {
        for (const t of selected) if (!imgEls[t.img] && !await loadImg(t.img)) throw new Error('Missing artwork');
        if (!unchanged()) return changed();
        const page = approval
          ? await approvalPage(title, selected, extras, allowed)
          : await artistPacket(title, selected, extras, allowed);
        if (!unchanged()) return changed();
        const result = await saveFile(page.filename, new Blob([page.html], { type: 'text/html' }));
        if (result !== 'shared' && result !== 'downloaded') return;
        markTried('reviewShare');
        if (!approval || project !== state) return;
        state.asks = [...(Array.isArray(state.asks) ? state.asks : []), { ref: page.ref, ids: [...ids], at: Date.now() }].slice(-10);
        save(); markTried('approval');
        approvalLast = { ref: page.ref, ids: [...ids], bytes: page.html.length, html: page.html };
        toast('Send it to your artist or client. When they reply, copy it and tap Bring in answers in Share.');
      } catch {
        toast('A picture could not be read. Check the artwork and try again.');
      } finally {
        fileWork--;
        keepDecodedRight();
      }
    }
  });
}
async function approvalPage(title, shown, extras, allowed) {
  const ref = makeRef(), k = state.heightCm / 175;
  // Ink already on the skin that shows in Layers stays in the close-ups, so the artist sees what a
  // planned piece sits beside. Hidden or filtered ink and unchecked planned pieces stay out.
  const context = state.tattoos.filter((t) => t.status === 'existing' && !t.hidden && viewShows(t));
  const items = withReviewedInk([...shown, ...context], () => shown.map((t, i) => {
    const st = shownSize(t), wIn = st.width * 100 * k / 2.54, hIn = wIn / st.aspect, f = (v) => (v < 10 ? (Math.round(v * 10) / 10).toString() : Math.round(v).toString());
    return { n: i + 1, name: t.name || 'Tattoo', size: `${f(wIn)} x ${f(hIn)} in (${Math.round(wIn * 2.54 * 10) / 10} x ${Math.round(hIn * 2.54 * 10) / 10} cm)`, status: 'planned', closeUp: extras.CloseUps ? closeUpShot(t) : null, art: artThumb(t) };
  }));
  const comments = extras.Comments ? pinNotes().filter(n => !n.done && allowed(n)) : [];
  const refs = extras.Refs ? refList().filter(r => allowed(r)) : [];
  async function discussion(id) {
    const linked = entry => (entry.tattooId || entry.suggest?.tattooId || undefined) === id;
    const pictures = [];
    for (const r of refs.filter(linked).slice(0, id ? 6 : 8)) {
      const src = await refThumb(r.img);
      if (src) pictures.push({ src, note: r.note });
    }
    return { refs: pictures, comments: comments.filter(linked).map(n => ({
      text: n.text, by: n.by, replies: (n.replies || []).filter(r => allowed(r, true)).map(r => ({ text: r.text, by: r.by }))
    })) };
  }
  for (const it of items) Object.assign(it, await discussion(shown[it.n - 1].id));
  const html = approvalHtml({ title, ref, items, ...await discussion(), date: new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) });
  const base = title.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'tattoo-plan';
  return { html, ref, filename: base + '-approval.html' };
}
let answersLast = null;
function bringInAnswers(text) {
  const r = parseAnswers(text, state.asks || [], state.tattoos);
  answersLast = r;
  const hits = r.answers.filter((a) => state.tattoos.some((t) => t.id === a.id));
  const twins = r.shared.length ? ` More than one tattoo is called ${r.shared.join(' and ')}, so a line that starts with that name was left out. Answer those by their number.` : ''; // QA batch 160
  if (!hits.length) { $('#ansNote').textContent = (r.shared.length ? '' : 'No answers found in that. A reply looks like: 1 yes, 2 change: a little smaller.') + twins.trim(); return false; }
  snapshot();
  const day = new Date(), at = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
  for (const a of hits) { const t = state.tattoos.find((x) => x.id === a.id); t.review = { verdict: a.verdict, note: a.note, by: r.by, at }; }
  const ask = (state.asks || []).find((x) => x.ref === r.ask); if (ask && (r.by || r.note)) ask.reply = { by: r.by, note: r.note, at };
  commit(); markTried('approval');
  const yes = hits.filter((a) => a.verdict === 'approved').length, chg = hits.length - yes, who = r.by || 'They';
  const parts = []; if (yes) parts.push(`said yes to ${yes}`); if (chg) parts.push(`asked for changes to ${chg}`);
  toggle('#answers', false); $('#ansText').value = ''; $('#ansNote').textContent = '';
  const first = hits.find((a) => a.verdict === 'changes') || hits[0];
  toast(`${who} ${parts.join(' and ')}.${r.note ? ` "${r.note}"` : ''}${twins}`, 'Show', () => { const t = state.tattoos.find((x) => x.id === first.id); if (t) { select(t.id, true); userFocus(t); } });
  return true;
}
$('#cApprove').addEventListener('click', () => reviewShare(true));
$('#cAnswers').addEventListener('click', () => { toggle('#share', false); $('#ansNote').textContent = ''; toggle('#answers', true); });
$('#ansPaste').addEventListener('click', async () => { try { const t = await navigator.clipboard.readText(); if (t) $('#ansText').value = t; else $('#ansNote').textContent = 'Nothing to paste. Copy their reply first.'; } catch (e) { $('#ansNote').textContent = 'Press and hold in the box, then Paste.'; } });
$('#ansRead').addEventListener('click', () => bringInAnswers($('#ansText').value));
/* ---------- tape measure ---------- */
// Measure the body like a tailor's tape: tap two points for the length along the skin between
// them, or one point for the way round an arm, leg, neck or the body there. Works on the
// rest body (a pose does not change your size) and drawn on the skin as it is shown, standing
// or posed; the points stay on the same skin when the shape changes. Only for looking.
tape.group = new THREE.Group(); tape.group.renderOrder = 5; scene.add(tape.group);
const tapeMat = new THREE.MeshBasicMaterial({ color: 0xffc83d }), tapeEnd = new THREE.MeshBasicMaterial({ color: 0x1b1b1f });
function tapeNb() { const I = bodyGeo.index.array; if (tape.nbOf !== I) { tape.nb = meshNeighbours(I); tape.nbOf = I; } return tape.nb; }
// a stored point (triangle + barycentric weights) on the body as it is now
function tapeSpot(p) {
  const P = bodyGeo.attributes.position.array, N = bodyGeo.attributes.normal.array, I = bodyGeo.index.array, pos = [0, 0, 0], n = [0, 0, 0];
  for (let k = 0; k < 3; k++) { const v = I[p.tri * 3 + k]; for (let d = 0; d < 3; d++) { pos[d] += P[v * 3 + d] * p.w[k]; n[d] += N[v * 3 + d] * p.w[k]; } }
  const l = Math.hypot(...n) || 1; return { pos, n: n.map((x) => x / l) };
}
function tapeClear() { for (const c of [...tape.group.children]) { tape.group.remove(c); c.geometry.dispose(); } needsRender = true; }
// Where each piece of the tape sits on the rest skin (triangle + weights), so in a pose it can
// be laid on the same skin as shown: nearest vertex, then the closest of its triangles.
function tapeTris() {
  const I = bodyGeo.index.array;
  if (tape.trisOf !== I) { const n = bodyGeo.attributes.position.count, of = Array.from({ length: n }, () => []); for (let t = 0; t * 3 < I.length; t++) for (let k = 0; k < 3; k++) of[I[t * 3 + k]].push(t); tape.trisOf = I; tape.vTris = of; }
  if (tape.gridKey !== shapeKey) {
    const P = bodyGeo.attributes.position.array, g = new Map(), c = 0.03;
    for (let v = 0; v < PAIN_N; v++) { const k = `${Math.floor(P[v * 3] / c)},${Math.floor(P[v * 3 + 1] / c)},${Math.floor(P[v * 3 + 2] / c)}`; let a = g.get(k); if (!a) g.set(k, (a = [])); a.push(v); }
    tape.grid = g; tape.gridKey = shapeKey;
  }
  return tape;
}
const tapeTri = new THREE.Triangle(), tapeQ = new V3(), tapeW = new V3();
function tapeAnchor(p) {
  const { grid, vTris } = tapeTris(), P = bodyGeo.attributes.position.array, I = bodyGeo.index.array, c = 0.03;
  const cx = Math.floor(p[0] / c), cy = Math.floor(p[1] / c), cz = Math.floor(p[2] / c);
  let best = -1, bd = Infinity;
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (const v of grid.get(`${cx + dx},${cy + dy},${cz + dz}`) || []) { const d = (P[v * 3] - p[0]) ** 2 + (P[v * 3 + 1] - p[1]) ** 2 + (P[v * 3 + 2] - p[2]) ** 2; if (d < bd) { bd = d; best = v; } }
  if (best < 0) return null;
  const at = new V3(...p); let tri = -1, td = Infinity, w = null;
  for (const t of vTris[best]) {
    tapeTri.set(new V3().fromArray(P, I[t * 3] * 3), new V3().fromArray(P, I[t * 3 + 1] * 3), new V3().fromArray(P, I[t * 3 + 2] * 3));
    tapeTri.closestPointToPoint(at, tapeQ); const d = tapeQ.distanceToSquared(at);
    if (d < td) { td = d; tri = t; tapeTri.getBarycoord(tapeQ, tapeW); w = [tapeW.x, tapeW.y, tapeW.z]; }
  }
  return tri < 0 ? null : { tri, w };
}
function pointAt(P, I, tri, w) { const out = [0, 0, 0]; for (let k = 0; k < 3; k++) for (let d = 0; d < 3; d++) out[d] += P[I[tri * 3 + k] * 3 + d] * w[k]; return out; }
// Before each draw, move the tape's vertices with the skin under them: the same offset from
// the same point on the shown skin (standing or posed).
function tapeFollow(mesh, centreOf) {
  const pa = mesh.geometry.attributes.position, rest = Float32Array.from(pa.array), anchors = [];
  const n = pa.count, own = new Int32Array(n);
  const byKey = new Map();
  for (let i = 0; i < n; i++) { const c = centreOf(i); let k = byKey.get(c.key); if (k === undefined) { k = anchors.length; byKey.set(c.key, k); anchors.push({ a: tapeAnchor(c.p) }); } own[i] = k; }
  let shownOf = '';
  mesh.onBeforeRender = () => {
    const geo = body.geometry, now = (geo === bodyGeo ? 'rest' : 'pose' + poseView.version) + '|' + shapeKey; if (now === shownOf) return;
    const P = geo.attributes.position.array, I = bodyGeo.index.array, RP = bodyGeo.attributes.position.array;
    const shift = anchors.map(({ a }) => { if (!a || geo === bodyGeo) return [0, 0, 0]; const q = pointAt(P, I, a.tri, a.w), r = pointAt(RP, I, a.tri, a.w); return [q[0] - r[0], q[1] - r[1], q[2] - r[2]]; });
    for (let i = 0; i < n; i++) { const d = shift[own[i]]; pa.array[i * 3] = rest[i * 3] + d[0]; pa.array[i * 3 + 1] = rest[i * 3 + 1] + d[1]; pa.array[i * 3 + 2] = rest[i * 3 + 2] + d[2]; }
    pa.needsUpdate = true; shownOf = now;
  };
  mesh.frustumCulled = false;
}
function tapeDraw(pts, closed, ends) {
  tapeClear();
  const v = []; for (const p of pts) { const q = new V3(...p); if (!v.length || q.distanceTo(v[v.length - 1]) > 1e-4) v.push(q); }
  if (closed && v.length > 2 && v[0].distanceTo(v[v.length - 1]) < 1e-3) v.pop();
  if (v.length > 1) {
    const curve = new THREE.CatmullRomCurve3(v, closed, 'centripetal');
    const segs = Math.min(1200, v.length * 3), tube = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.0028, 6, closed), tapeMat); tube.renderOrder = 5; tape.group.add(tube);
    const centres = []; for (let i = 0; i <= segs; i++) centres.push(curve.getPointAt(closed ? (i % segs) / segs : i / segs).toArray());
    tapeFollow(tube, (k) => { const i = Math.floor(k / 7); return { key: i, p: centres[i] }; });
  }
  for (const e of ends) { const g = new THREE.SphereGeometry(0.0065, 16, 12); g.translate(...e); const m = new THREE.Mesh(g, tapeEnd); tape.group.add(m); tapeFollow(m, () => ({ key: 0, p: e })); }
}
function tapeMeasure() {
  tape.key = shapeKey; tape.result = null; tapeClear();
  const P = bodyGeo.attributes.position.array, I = bodyGeo.index.array, s = tape.pts.map(tapeSpot);
  if (tape.mode === 'along') {
    if (s.length < 2) { if (s.length) tapeDraw([], false, [s[0].pos]); return; }
    const r = alongSkin(P, I, tapeNb(), s[0].pos, tape.pts[0].tri, s[0].n, s[1].pos, tape.pts[1].tri, s[1].n);
    if (!r) { tapeDraw([], false, [s[0].pos, s[1].pos]); tape.result = { fail: true }; return; }
    const straight = Math.hypot(s[0].pos[0] - s[1].pos[0], s[0].pos[1] - s[1].pos[1], s[0].pos[2] - s[1].pos[2]);
    tape.result = { len: r.len, straight, mid: r.pts[Math.floor(r.pts.length / 2)] };
    tapeDraw(r.pts, false, [s[0].pos, s[1].pos]);
  } else {
    if (!s.length) return;
    const r = aroundAt(P, I, tapeNb(), s[0].pos, tape.pts[0].tri, s[0].n);
    if (!r) { tapeDraw([], false, [s[0].pos]); tape.result = { fail: true }; return; }
    // the tattoo here, if any: how much of the way round it takes
    let ink = null, bd = Infinity;
    for (const t of state.tattoos) { if (t.hidden) continue; const d = Math.hypot(t.pos[0] - s[0].pos[0], t.pos[1] - s[0].pos[1], t.pos[2] - s[0].pos[2]); if (d < Math.max(t.width / 2, 0.02) && d < bd) { bd = d; ink = t; } }
    tape.result = { len: r.len, around: true, ink: ink && { name: ink.name || 'This tattoo', share: ink.width / r.len, width: ink.width }, mid: s[0].pos };
    tapeDraw(r.pts, true, [s[0].pos]);
  }
}
function tapeRender() {
  const along = tape.mode === 'along';
  $('#tapeAlong').setAttribute('aria-pressed', String(along)); $('#tapeAround').setAttribute('aria-pressed', String(!along));
  $('#tapeBtn').setAttribute('aria-pressed', String(tape.on)); $('#tapeBar').hidden = !tape.on;
  const r = tape.result, h = state.heightCm || 175;
  let text;
  if (r && r.fail) text = along ? 'Can’t lay the tape between those two points. Try two points closer together.' : 'Can’t wrap the tape round here. Try an arm, a leg, the neck or the waist.';
  else if (r && r.around) {
    text = 'Around: ' + tapeText(r.len, h).text;
    if (r.ink) { const pc = Math.round(r.ink.share * 100), w = tapeText(r.ink.width, h); text += `. ${r.ink.name} is ${w.inch < 9.95 ? w.inch.toFixed(1) : Math.round(w.inch)} in wide, ${pc >= 100 ? 'all' : 'about ' + pc + '%'} of the way around.`; }
  } else if (r) {
    text = 'Along the skin: ' + tapeText(r.len, h).text;
    if (r.len > r.straight * 1.05) text += `. Straight across: ${tapeText(r.straight, h).text.replace(/ \(.*/, '')}.`;
  } else text = along ? (tape.pts.length ? 'Now tap the second point.' : 'Tap two points on the body.') : 'Tap a spot on an arm, a leg, the neck or the body to measure around it.';
  $('#tapeText').textContent = text;
  canvas.style.cursor = tape.on || pain.on ? 'crosshair' : (tapPlaceId ? 'crosshair' : '');
  placeTape();
}
function tapeTap(x, y) {
  const h = hitBody(x, y);
  if (!h || h.faceIndex == null || !h.barycoord) { toast('Tap directly on the body to measure.'); return; }
  if (h.faceIndex * 3 >= bodyGeo.index.count) return;
  const p = { tri: h.faceIndex, w: [h.barycoord.x, h.barycoord.y, h.barycoord.z] };
  if (tape.mode === 'around' || tape.pts.length >= 2) tape.pts = [p]; else tape.pts.push(p);
  tapeMeasure(); tapeRender();
  if (tape.result && !tape.result.fail) { markTried('tape'); if (poseView.active) markTried('tapePose'); }
}
function placeTape() {
  const lab = $('#tapeLabel'), r = tape.result;
  if (tape.on && tape.key !== shapeKey && tape.pts.length) { tapeMeasure(); requestAnimationFrame(tapeRender); }
  tape.group.visible = tape.on;
  if (!tape.on || !r || r.fail) { lab.hidden = true; return; }
  // the middle of the tape on the skin as it is shown (standing or posed)
  if (!r.midAt || r.midKey !== shapeKey) { r.midAt = tapeAnchor(r.mid); r.midKey = shapeKey; }
  const m = new V3(...(poseView.active && r.midAt ? poseView.pointOn(r.midAt.tri, r.midAt.w).pos : r.mid)), sc = screenOf(m), rc = canvas.getBoundingClientRect();
  // hide the label when that bit of the tape is behind the body
  ray.set(camera.position, m.clone().sub(camera.position).normalize());
  const hit = poseView.withPosed(() => ray.intersectObject(body, false)[0]), hidden = hit && hit.distance < camera.position.distanceTo(m) - 0.012;
  const inView = sc.x > rc.left + 30 && sc.x < rc.right - 30 && sc.y > rc.top + 40 && sc.y < rc.bottom - 10;
  lab.hidden = !!hidden || !inView; if (lab.hidden) return;
  lab.textContent = tapeText(r.len, state.heightCm || 175).text;
  lab.style.left = sc.x + 'px'; lab.style.top = sc.y + 'px';
}
function tapeOn(mode) {
  if (selfV.mode) selfOff();
  if (pain.on) painOff(); if (room.on) roomDone();
  if (pins.on) pinsOff();
  cancelGesture(); closePanels(); tapPlaceId = null;
  if (selectedId) select(null);
  tape.on = true; tape.pts = []; tape.result = null; if (mode) tape.mode = mode; tapeClear(); tapeRender();
}
function tapeOff() { tape.on = false; tape.pts = []; tape.result = null; tapeClear(); tapeRender(); }
$('#tapeBtn').addEventListener('click', () => { if (tape.on) tapeOff(); else tapeOn(); });
$('#tapeDone').addEventListener('click', tapeOff);
for (const [id, mode] of [['#tapeAlong', 'along'], ['#tapeAround', 'around']]) $(id).addEventListener('click', () => { if (tape.mode === mode) return; tape.mode = mode; tape.pts = mode === 'around' && tape.pts.length ? [tape.pts[tape.pts.length - 1]] : []; tapeMeasure(); tapeRender(); if (tape.result && !tape.result.fail) markTried('tape'); });
/* ---------- pain map ---------- */
// How much a tattoo usually hurts on each part of the body (src/pain.js), shown as a soft
// green to red wash over the skin. Follows every shape and pose. Only for looking.
const pain = { on: false, key: null, level: null, smooth: null, place: null, nb: null, mesh: null, text: '' };
const PAIN_N = COUNTS.body + COUNTS.eyes + COUNTS.genital, isEye = (v) => v >= COUNTS.body; // eyes, and the genital vertices nothing draws
function painData() {
  if (pain.key === shapeKey && pain.level) return pain;
  const P = bodyGeo.attributes.position.array, N = bodyGeo.attributes.normal.array, J = poseView.restRig().joints;
  const at = (name) => { const b = POSE_BONES.find((x) => x.name === name); return b ? [J[b.head * 3], J[b.head * 3 + 1], J[b.head * 3 + 2]] : [0, -9, 0]; };
  const both = (name) => [at(name + '.L'), at(name + '.R')];
  const [hl, hr] = both('upperleg01'), groin = [[(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 - 0.065, (hl[2] + hr[2]) / 2 + 0.09]];
  const joints = { groin, knee: both('lowerleg01'), elbow: both('lowerarm01'), wrist: both('wrist'), ankle: both('foot'), shoulder: both('upperarm01') };
  const boneOf = (v) => { let best = 'root', w = -1; for (const [n, x] of vertexBones(v)) if (x > w) { w = x; best = n; } return best; };
  const r = painMap({ pos: P, nor: N, count: PAIN_N, boneOf, joints, skip: isEye });
  if (!pain.nb) pain.nb = vertexNeighbours(INDEX, PAIN_N);
  pain.level = r.level; pain.place = r.place; pain.smooth = smoothLevels(r.level, pain.nb, 4, isEye); pain.key = shapeKey;
  if (pain.mesh) painColours();
  return pain;
}
function painColours() {
  const c = pain.mesh.geometry.attributes.color.array, col = new THREE.Color();
  for (let v = 0; v < PAIN_N; v++) { const [r, g, b] = painColour(pain.smooth[v]); col.setRGB(r, g, b, THREE.SRGBColorSpace); c[v * 3] = col.r; c[v * 3 + 1] = col.g; c[v * 3 + 2] = col.b; }
  pain.mesh.geometry.attributes.color.needsUpdate = true;
}
// A soft see-through wash over the body's skin, coloured per vertex: the pain map and open skin.
function makeWash(name, skip = isEye, alpha = false) {
  const g = new THREE.BufferGeometry(), cs = alpha ? 4 : 3;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PAIN_N * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(PAIN_N * cs), cs));
  let idxOf = null, keyOf = null;
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: alpha ? 1 : 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const m = new THREE.Mesh(g, mat); m.name = name; m.visible = false; m.frustumCulled = false; m.renderOrder = 4; m.raycast = () => {}; m.userData.notBody = true;
  // before each draw: the body's current skin (standing, reshaped or posed) and triangles
  const copy = () => {
    const geo = body.geometry, I = geo.index.array;
    if (idxOf !== I || keyOf !== shapeKey) { const keep = []; for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (a < PAIN_N && b < PAIN_N && c < PAIN_N && !skip(a) && !skip(b) && !skip(c) && !isEye(a) && !isEye(b) && !isEye(c)) keep.push(a, b, c); } g.setIndex(keep); idxOf = I; keyOf = shapeKey; }
    g.attributes.position.array.set(geo.attributes.position.array.subarray(0, PAIN_N * 3)); g.attributes.position.needsUpdate = true;
  };
  m.onBeforeRender = copy;
  body.add(m); copy();
  return m;
}
function painMesh() {
  if (pain.mesh) return pain.mesh;
  pain.mesh = makeWash('pain'); painColours();
  return pain.mesh;
}
// one tattoo: the usual pain over its ink
function painOfTattoo(t0) {
  const t = shownSize(t0); // a bent tattoo covers the box it fills on the skin
  const d = painData(), r = painUnder({ pos: bodyGeo.attributes.position.array, count: PAIN_N, level: d.smooth, place: d.place, centre: t.pos, radius: Math.max(0.01, Math.min(t.width, t.width / t.aspect) / 2) });
  if (!r) return '';
  let line = `${t.name || 'This tattoo'} on the ${r.place.toLowerCase()}: ${painWords(r.level)}, about ${Math.round(r.level)} out of 10.`;
  if (r.max >= r.level + 1.5 && painWords(r.max) !== painWords(r.level)) line += ` Part of it reaches ${painWords(r.max)} on the ${r.maxPlace.toLowerCase()}.`;
  return line;
}
function painRender() {
  $('#painBtn').setAttribute('aria-pressed', String(pain.on)); $('#painBar').hidden = !pain.on; $('#painNote').hidden = taught.has('painNote'); if (!pain.on && !$('#painNote').hidden && painSeen) learnt('painNote'); if (pain.on) painSeen = true;
  document.body.classList.toggle('wash-on', pain.on || room.on);
  $('#painText').textContent = pain.text;
  if (pain.mesh) pain.mesh.visible = pain.on;
  canvas.style.cursor = pain.on ? 'crosshair' : (tape.on || tapPlaceId ? 'crosshair' : '');
  needsRender = true;
}
function painTap(x, y) {
  const h = hitBody(x, y), ids = inkIdsAt(x, y, h);
  const t = ids && ids.length && state.tattoos.find((q) => q.id === ids[0]);
  if (t) { pain.text = painOfTattoo(t); painRender(); markTried('pain'); return; }
  if (!h || !h.face || !h.barycoord) { pain.text = 'Tap on the body to read a spot.'; painRender(); return; }
  const d = painData(), vs = [h.face.a, h.face.b, h.face.c], w = [h.barycoord.x, h.barycoord.y, h.barycoord.z];
  let lv = 0, best = 0; for (let k = 0; k < 3; k++) { lv += d.smooth[vs[k]] * w[k]; if (w[k] > w[best]) best = k; }
  pain.text = painLine(lv, d.place[vs[best]] || 'Here'); painRender(); markTried('pain');
}
function painOn() {
  if (selfV.mode) selfOff();
  if (tape.on) tapeOff(); if (room.on) roomDone();
  if (pins.on) pinsOff();
  cancelGesture(); closePanels(); tapPlaceId = null;
  painData(); painMesh(); pain.on = true;
  const t = sel(); pain.text = t ? painOfTattoo(t) : 'Tap a spot or a tattoo to read it.';
  if (selectedId) select(null);
  painRender();
}
function painOff() { pain.on = false; painRender(); }
/* ---------- how I see it ---------- */
// Three looks from your own side (src/self-view.js). My eyes: the view from the body's own eyes,
// held to how far a head and eyes really turn. What I can't see: the skin you can't see yourself
// without a mirror is darker, with how much of each tattoo you can see and the pose that shows
// it best. Mirror selfie: a phone held at the chest or face, seen in a mirror and flipped like
// the photo. Only for looking: nothing is saved, and Done puts back the pose and the view.
const selfShown = () => (poseView.active ? (poseView.ensure(), poseView.geometry) : bodyGeo);
function selfParts() {
  if (!selfV.parts) selfV.parts = bodyParts(PAIN_N, vertexBones);
  if (!selfV.L || selfV.Lkey !== shapeKey) { selfV.L = headLandmarks(bodyGeo.attributes.position.array, selfV.parts.head, [COUNTS.body, COUNTS.eyes]); selfV.Lkey = shapeKey; }
  if (!selfV.skip) { selfV.skip = new Uint8Array(PAIN_N); selfV.unseen = new Uint8Array(PAIN_N); for (let v = 0; v < PAIN_N; v++) { selfV.skip[v] = isEye(v) ? 1 : 0; selfV.unseen[v] = selfV.parts.head[v] || selfV.parts.neck[v]; } }
  return selfV.parts;
}
const selfShapeKey = () => shapeKey + '|' + (poseView.active ? 'p' + poseView.version : 'rest');
function selfFrame() { const k = selfShapeKey(); if (selfV.frameKey !== k) { selfParts(); selfV.frame = headFrame(selfShown().attributes.position.array, selfV.L); selfV.frameKey = k; } return selfV.frame; }
// the body's own triangles without the head, so the eyes look out past the face and hair
function selfHeadless() {
  const I = bodyGeo.index.array; if (selfV.headless && selfV.headlessOf === I) return selfV.headless;
  const h = selfParts().head, keep = [];
  for (let i = 0; i < I.length; i += 3) if (!h[I[i]] && !h[I[i + 1]] && !h[I[i + 2]]) keep.push(I[i], I[i + 1], I[i + 2]);
  selfV.headless = new THREE.BufferAttribute(new Uint32Array(keep), 1); selfV.headlessOf = I;
  return selfV.headless;
}
function selfHideHead() {
  const ms = [hairShell && hairShell.mesh, hairStrands && hairStrands.mesh, beardStrands && beardStrands.mesh].filter((m) => m && m.visible);
  for (const m of ms) m.visible = false;
  return () => { for (const m of ms) m.visible = true; };
}
function selfHand() {
  const k = selfShapeKey() + selfV.hand; if (selfV.handKey === k) return selfV.handAt;
  const P = selfShown().attributes.position.array, vs = selfV.hand === 'L' ? selfParts().handL : selfParts().handR, c = [0, 0, 0];
  for (const v of vs) for (let a = 0; a < 3; a++) c[a] += P[v * 3 + a];
  selfV.handAt = c.map((x) => x / (vs.length || 1)); selfV.handKey = k; return selfV.handAt;
}
function selfPhone() {
  if (selfV.phone) return selfV.phone;
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x1c1d22, roughness: 0.35, metalness: 0.4 }));
  m.name = 'selfiePhone'; m.visible = false; m.raycast = () => {}; m.userData.notBody = true; scene.add(m);
  return (selfV.phone = m);
}
function selfApplyCam() {
  if (selfV.mode === 'eyes') {
    const v = eyeView(selfFrame(), selfV.yaw, selfV.pitch); selfV.yaw = v.yaw; selfV.pitch = v.pitch;
    camera.position.set(...v.pos); camera.up.set(...v.up); camera.lookAt(v.pos[0] + v.dir[0], v.pos[1] + v.dir[1], v.pos[2] + v.dir[2]);
  } else {
    const hand = selfHand(), c = selfieCamera(hand, { turnBody: selfV.turnBody, gap: selfV.gap }), cm = 1 / cmPerUnit(), ph = selfPhone();
    // the phone in the hand, its back to the mirror
    ph.scale.set(7.5 * cm, 15.5 * cm, 0.85 * cm); ph.position.set(hand[0] + c.normal[0] * 2.2 * cm, hand[1] + 3 * cm, hand[2] + c.normal[2] * 2.2 * cm);
    ph.lookAt(ph.position.x + c.normal[0], ph.position.y, ph.position.z + c.normal[2]); ph.visible = true;
    camera.position.set(...c.pos); camera.up.set(0, 1, 0); camera.lookAt(c.pos[0] + c.dir[0], c.pos[1] + c.dir[1], c.pos[2] + c.dir[2]);
  }
  camera.updateMatrixWorld(true);
}
function selfLens() {
  camera.fov = selfV.mode === 'eyes' ? selfV.fov : selfV.mode === 'mirror' ? PHONE_FOV : FOV;
  camera.near = selfV.mode === 'eyes' ? 0.06 : 0.05; camera.updateProjectionMatrix();
}
function selfDrag(dx, dy) {
  if (selfV.mode === 'eyes') { const k = THREE.MathUtils.degToRad(camera.fov) / (canvas.getBoundingClientRect().height || 600); selfV.yaw = THREE.MathUtils.clamp(selfV.yaw + dx * k, -LOOK_SIDE, LOOK_SIDE); selfV.pitch = THREE.MathUtils.clamp(selfV.pitch - dy * k, -LOOK_UP, LOOK_DOWN); markTried('selfEyes'); }
  else if (selfV.mode === 'mirror') selfV.turnBody = THREE.MathUtils.clamp(selfV.turnBody - dx * 0.008, -1.3, 1.3);
  needsRender = true;
}
function selfPinch(ratio) {
  if (!isFinite(ratio) || ratio <= 0) return;
  if (selfV.mode === 'eyes') { selfV.fov = THREE.MathUtils.clamp(selfV.fov * ratio, 40, 100); selfLens(); }
  else if (selfV.mode === 'mirror') selfV.gap = THREE.MathUtils.clamp(selfV.gap * ratio, 0.3, 1.5);
  needsRender = true;
}
// what you can see: worked out for the body as it shows (standing or posed), once it has settled
function selfSeen() {
  const k = selfShapeKey(); if (selfV.seen && selfV.seenKey === k) return selfV.seen;
  const g = selfShown(), P = g.attributes.position.array, N = g.attributes.normal.array, parts = selfParts();
  selfV.seen = seenMask(P, N, bodyGeo.index.array, PAIN_N, { postures: lookPostures(headFrame(P, selfV.L)), skip: selfV.skip, unseen: selfV.unseen, clear: parts.head });
  if (!pain.nb) pain.nb = vertexNeighbours(INDEX, PAIN_N);
  selfV.soft = softMask(selfV.seen, pain.nb, 2); selfV.seenKey = k;
  return selfV.seen;
}
function selfSeenSync() {
  if (!poseView.settled()) return;
  const k = selfShapeKey(); if (selfV.seenKey === k && selfV.mesh && selfV.mesh.userData.for === k) return;
  selfSeen();
  if (!selfV.mesh) selfV.mesh = makeWash('cantSee', isEye, true);
  const c = selfV.mesh.geometry.attributes.color.array, soft = selfV.soft;
  for (let v = 0; v < PAIN_N; v++) { const o = v * 4, a = 0.78 * (1 - soft[v]); c[o] = 0.04; c[o + 1] = 0.05; c[o + 2] = 0.12; c[o + 3] = a; }
  selfV.mesh.geometry.attributes.color.needsUpdate = true; selfV.mesh.userData.for = k; selfV.mesh.visible = true;
  selfText();
}
function selfInkVerts(t) { const d = decals[t.id], s = d && d.mesh && d.mesh.geometry.userData.supports; return s ? [...new Set(s)] : null; }
function selfShare(t) { const vs = selfInkVerts(t); return vs ? shareSeen(selfSeen(), vs) : null; }
function selfText() {
  const shown = state.tattoos.filter((t) => !t.hidden && decals[t.id] && decals[t.id].mesh && decals[t.id].mesh.visible);
  let text = '', tip = '';
  if (selfV.mode === 'eyes') { text = ''; tip = 'Drag to turn your head and eyes, as far as they really go. Pinch to see more or less.'; }
  else if (selfV.mode === 'mirror') { text = `Phone at your ${selfV.high ? 'face' : 'chest'} in your ${selfV.hand === 'L' ? 'left' : 'right'} hand, flipped like the photo.`; tip = 'Drag to turn, pinch to step closer or back.'; }
  else if (selfV.mode === 'seen') {
    const t = selfV.focus && shown.find((x) => x.id === selfV.focus);
    if (t) text = seenLine(t.name || 'this tattoo', selfShare(t), poseView.active);
    else if (shown.length) {
      const all = shown.map((x) => [x, selfShare(x)]).filter(([, v]) => v != null);
      if (all.length === 1) { text = seenLine(all[0][0].name || 'your tattoo', all[0][1], poseView.active); selfV.focus = all[0][0].id; }
      else if (all.length) {
        const say = (v) => (v >= 0.97 ? 'all of it' : v <= 0.03 ? 'only in a mirror' : seenWords(v));
        text = `What you can see yourself${poseView.active ? ' in this pose' : ''}: ` + all.slice(0, 4).map(([x, v]) => `${x.name || 'a tattoo'} ${say(v)}`).join(', ') + (all.length > 4 ? `, and ${all.length - 4} more` : '') + '.';
      }
    }
    tip = 'The darker skin is what you can’t see without a mirror. Tap a tattoo to check it.';
  }
  $('#selfText').textContent = text; $('#selfTip').textContent = tip;
  selfBestRender();
}
// the pose that shows the chosen tattoo best, worked out a pose at a time so the screen stays smooth
function selfBestRender() {
  const t = selfV.mode === 'seen' && selfV.focus && state.tattoos.find((x) => x.id === selfV.focus), row = $('#selfBestRow');
  const b = t && selfV.best && selfV.bestFor === t.id + '|' + shapeKey ? selfV.best : null;
  row.hidden = !(b && b.key && b.key !== poseView.key && b.share >= (selfV.bestBase ?? 0) + 0.1);
  if (!row.hidden) $('#selfBestText').textContent = `${POSE_CATALOG[b.key].label} shows ${seenWords(b.share)} of it.`;
  if (t && selfV.bestFor !== t.id + '|' + shapeKey) selfBestFind(t);
}
function selfBestFind(t) {
  const run = ++selfV.bestRun, vs = selfInkVerts(t); if (!vs) return;
  selfV.bestFor = t.id + '|' + shapeKey; selfV.best = null; selfV.bestBase = null;
  const only = new Uint8Array(PAIN_N); for (const v of vs) only[v] = 1;
  const keys = Object.keys(POSE_CATALOG).filter((k) => k !== 'neutral'), parts = selfParts(), I = bodyGeo.index.array;
  const rest = poseView.restRig(), P0 = bodyGeo.attributes.position.array;
  const one = (P) => shareSeen(seenMask(P, vertexNormals(P, I), I, PAIN_N, { postures: lookPostures(headFrame(P, selfV.L)), skip: selfV.skip, unseen: selfV.unseen, clear: parts.head, only: vs }), vs);
  let i = -1, best = null;
  const step = () => {
    if (run !== selfV.bestRun || selfV.mode !== 'seen') return;
    try {
      if (i < 0) selfV.bestBase = one(P0);
      else { const k = keys[i], P = skinPose(rest, catalogRotations(k, rest), { muscle: state.muscle ?? 0.5 }).positions, s = one(P); if (s != null && (!best || s > best.share + 0.02)) best = { key: k, share: s }; }
    } catch (_) { /* a pose that cannot be worked out is skipped */ }
    i++;
    if (i < keys.length && (selfV.bestBase ?? 0) < 0.97) { setTimeout(step, 0); return; }
    selfV.best = best; selfBestRender();
  };
  setTimeout(step, 30);
}
function selfTap(x, y) {
  if (selfV.mode === 'mirror') return;
  const h = hitBody(x, y), ids = inkIdsAt(x, y, h), t = ids && ids.length && state.tattoos.find((q) => q.id === ids[0]);
  if (selfV.mode === 'eyes') { if (t) toast(seenLine(t.name || 'This tattoo', selfShare(t), poseView.active).replace(/^You can/, 'You can')); return; }
  selfV.focus = t ? t.id : null; selfText();
}
function selfRender() {
  const m = selfV.mode, cam = m === 'eyes' || m === 'mirror';
  $('#selfBtn').setAttribute('aria-pressed', String(!!m)); $('#selfBar').hidden = !m;
  document.querySelectorAll('#selfModes [data-self]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.self === m)));
  document.querySelectorAll('#selfHand [data-hand]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hand === selfV.hand)));
  document.querySelectorAll('#selfHigh [data-high]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.high === '1') === selfV.high)));
  $('#selfMirrorRow').hidden = $('#selfSaveRow').hidden = m !== 'mirror'; $('#selfieFrame').hidden = m !== 'mirror';
  document.body.classList.toggle('self-cam', cam); document.body.classList.toggle('self-mirror', m === 'mirror');
  canvas.style.transform = m === 'mirror' ? 'scaleX(-1)' : '';
  if (selfV.mesh && m !== 'seen') selfV.mesh.visible = false;
  if (selfV.phone && m !== 'mirror') selfV.phone.visible = false;
  selfLens(); selfText(); renderPose(); needsRender = true;
}
function selfPose() {
  poseView.setCustom(selfieRotations(selfV.hand, selfV.high, poseView.restRig()), { animate: false }); selfV.handKey = '';
}
function selfSet(mode) {
  if (!selfV.mode) {
    if (tape.on) tapeOff(); if (room.on) roomDone(); if (pins.on) pinsOff(); if (pain.on) painOff();
    cancelGesture(); closePanels(); tapPlaceId = null;
    selfV.focus = selectedId; if (selectedId) select(null);
  }
  if (selfV.mode === 'mirror' && mode !== 'mirror' && selfV.pose) { poseView.restore(selfV.pose); selfV.pose = null; }
  if (mode === 'mirror' && selfV.mode !== 'mirror') { selfV.pose = poseView.snapshot(); selfV.turnBody = 0; selfPose(); }
  if (mode === 'eyes' && selfV.mode !== 'eyes') { selfV.yaw = 0; selfV.pitch = 1; }
  selfV.mode = mode; selfV.bestRun++;
  markTried(mode === 'eyes' ? 'selfEyes' : mode === 'seen' ? 'selfSeen' : 'selfMirror');
  selfRender();
}
function selfOff() {
  if (!selfV.mode) return;
  if (selfV.pose) { poseView.restore(selfV.pose); selfV.pose = null; }
  selfV.mode = null; selfV.bestRun++; cancelGesture();
  selfRender(); applyCam(); renderPose();
}
function selfiePicture() {
  const inset = curInset; curInset = 0; applyInset();
  exporting = true; syncDecals();
  try {
    drawFrame();
    let W = canvas.width, H = canvas.height; if (W / H > 0.75) W = Math.round(H * 0.75); else H = Math.round(W / 0.75);
    const x0 = Math.round((canvas.width - W) / 2), y0 = Math.round((canvas.height - H) / 2), out = document.createElement('canvas'); out.width = W; out.height = H;
    const g = out.getContext('2d'); g.translate(W, 0); g.scale(-1, 1); g.drawImage(canvas, x0, y0, W, H, 0, 0, W, H);
    return out.toDataURL('image/png');
  } finally { exporting = false; syncDecals(); curInset = inset; applyInset(); needsRender = true; }
}
$('#selfBtn').addEventListener('click', () => { showLook(false); if (selfV.mode) selfOff(); else selfSet('eyes'); });
$('#selfDone').addEventListener('click', selfOff);
$('#selfModes').addEventListener('click', (e) => { const b = e.target.closest('[data-self]'); if (b) selfSet(b.dataset.self); });
$('#selfHand').addEventListener('click', (e) => { const b = e.target.closest('[data-hand]'); if (!b || selfV.mode !== 'mirror') return; selfV.hand = b.dataset.hand; selfPose(); selfRender(); });
$('#selfHigh').addEventListener('click', (e) => { const b = e.target.closest('[data-high]'); if (!b || selfV.mode !== 'mirror') return; selfV.high = b.dataset.high === '1'; selfPose(); selfRender(); });
$('#selfBest').addEventListener('click', () => { const b = selfV.best; if (!b || !POSE_CATALOG[b.key]) return; poseView.choose(b.key); renderPose(); selfV.seenKey = ''; needsRender = true; setTimeout(() => { needsRender = true; }, 400); });
/* ---------- On a photo of me: your tattoos on your own photo (on-photo.js, photo-pose.js) ---------- */
// The 3D body takes up the pose read from the photo and is seen from where the camera stood; only
// its ink is drawn (over plain white skin, so the ink is a layer to multiply onto the photo), then
// the pose and the view go back. The photos stay in memory on this device until the panel closes.
const opWhite = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
function photoHead() {
  const P = bodyGeo.attributes.position.array, lm = landmarks3D(P, bodyGeo.index.array, FACE_MAP), rig = poseView.restRig();
  const b = POSE_BONES.find((x) => x.name === 'upperarm01.L'), left = Math.sign(rig.joints[b.head * 3]) || 1;
  const a = lm[454], c = lm[234]; if (!a || !c || !lm[1]) return null;
  const [earL, earR] = Math.sign(a[0]) === left ? [a, c] : [c, a];
  return { nose: lm[1], earL, earR };
}
// Which tattoo owns each pixel of a photo render: each tattoo's own (posed) triangles projected
// by the camera and filled with a depth test, so the nearer ink wins where two overlap, then grown
// a few pixels so the soft edge of the ink goes with it. Int16 per pixel, -1 for none.
function inkOwners(list, cam, W, H, mirror, top) {
  const ids = new Int16Array(W * H).fill(-1), depth = new Float32Array(W * H).fill(Infinity), v = new V3();
  list.forEach((L, k) => {
    const g = L.mesh.geometry, P = g.attributes.position; if (!P) return;
    L.mesh.updateMatrixWorld(true);
    const n = P.count, sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(L.mesh.matrixWorld).project(cam);
      const x = (v.x + 1) / 2 * W; sx[i] = mirror ? W - x : x; sy[i] = (1 - v.y) / 2 * H; sz[i] = v.z;
    }
    const I = g.index ? g.index.array : null, tris = I ? I.length / 3 : n / 3;
    for (let t = 0; t < tris; t++) {
      const a = I ? I[t * 3] : t * 3, b = I ? I[t * 3 + 1] : t * 3 + 1, c = I ? I[t * 3 + 2] : t * 3 + 2;
      if (sz[a] > 1 || sz[b] > 1 || sz[c] > 1 || sz[a] < -1 || sz[b] < -1 || sz[c] < -1) continue;
      fillTri(sx[a], sy[a], sz[a], sx[b], sy[b], sz[b], sx[c], sy[c], sz[c], k, ids, depth, W, H);
    }
  });
  growOwners(ids, top, W, H);
  return ids;
}
// One layer per tattoo: every tattoo is drawn in one picture over plain white skin (the same picture
// the single-layer version drew, so nothing lands anywhere new), then split by which tattoo's own
// triangles cover each pixel, each cut to the box round its own ink; the body's outline comes once. Returns { layers: [{ id, name, status, x, y, w, h, px }], body } or null.
function photoInk(fit, W, H, mirror) {
  const snap = poseView.snapshot(), was = { bg: scene.background, fog: scene.fog }, hidden = [];
  const target = new THREE.WebGLRenderTarget(W, H, { colorSpace: THREE.SRGBColorSpace, samples: 4 });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  const prevTarget = renderer.getRenderTarget(), prevColor = new THREE.Color(), prevAlpha = renderer.getClearAlpha(), prevScissor = renderer.getScissorTest();
  renderer.getClearColor(prevColor);
  const raw = new Uint8Array(W * H * 4), top = new Uint8ClampedArray(W * H * 4), a = new Uint8Array(W * H), row = W * 4, layers = [];
  // rows from the top, flipped left to right for a mirror selfie
  const flip = (src, dst, alpha) => {
    for (let y = 0; y < H; y++) {
      const s0 = (H - 1 - y) * row;
      for (let x = 0; x < W; x++) { const i = s0 + (mirror ? W - 1 - x : x) * 4; if (alpha) { dst[y * W + x] = src[i + 3]; continue; } const o = y * row + x * 4; dst[o] = src[i]; dst[o + 1] = src[i + 1]; dst[o + 2] = src[i + 2]; dst[o + 3] = 255; }
    }
  };
  const shown = [];
  try {
    poseView.setCustom(fit.rotations, { animate: false });
    const drop = poseView.drop;
    exporting = true; syncDecals();
    body.updateMatrixWorld(true);
    const cam = new THREE.PerspectiveCamera(fit.camera.fov, W / H, 0.02 * (body.scale.y || 1), 200);
    cam.position.copy(body.localToWorld(new V3(fit.camera.position[0], fit.camera.position[1] + drop, fit.camera.position[2])));
    cam.quaternion.copy(body.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion(...fit.camera.quaternion)));
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    // only the body and its ink: no backdrop, floor, hair, clothes, outlines or tools
    const keep = new Set([body, decalGroup]);
    for (const o of scene.children) if (!keep.has(o) && o.visible) { hidden.push(o); o.visible = false; }
    const paintMesh = paintSkin && paintSkin.mesh, paintOn = !!(paintMesh && paintMesh.visible && state.paint && !state.paint.hidden);
    for (const o of body.children) if (o.visible) { hidden.push(o); o.visible = false; }
    const list = [];
    for (const t of state.tattoos) {
      const d = decals[t.id]; if (!d) continue;
      const want = !t.hidden && !!d.tex;
      shown.push([d.mesh, d.mesh.visible], [d.outline, d.outline.visible]); d.mesh.visible = want; d.outline.visible = false;
      if (want) list.push({ id: t.id, name: t.name || 'Tattoo', status: t.status === 'existing' ? 'existing' : 'planned', mesh: d.mesh });
    }
    scene.background = null; scene.fog = null;
    renderer.setScissorTest(false); renderer.setRenderTarget(target);
    let ids = null, paintPx = null;
    poseView.withPosed(() => {
      const m = body.material; body.material = opWhite;
      try {
        // every tattoo in one picture, exactly as the single-picture version drew it
        renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(target, 0, 0, W, H, raw);
        flip(raw, top, false);
        // which tattoo each pixel belongs to: their own triangles, as the camera sees them
        ids = inkOwners(list, cam, W, H, mirror, top);
        decalGroup.visible = false;
        if (paintOn) {
          paintMesh.visible = true;
          renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(target, 0, 0, W, H, raw);
          paintPx = new Uint8ClampedArray(W * H * 4); flip(raw, paintPx, false); paintMesh.visible = false;
        }
        renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(target, 0, 0, W, H, raw);
        flip(raw, a, true);
      } finally { body.material = m; decalGroup.visible = true; }
    }, posedInk());
    // each tattoo's layer is the shared picture's ink where that tattoo lies, white everywhere else
    list.forEach((L, k) => {
      const px = splitInk(top, ids, k, W, H); if (!px) return; // out of sight in this photo
      layers.push({ id: L.id, name: L.name, status: L.status, ...px });
    });
    if (paintPx) { const box = photoInkBox(paintPx, W, H, 2); if (box) layers.push({ id: 'paint', name: 'Paint on skin', status: 'existing', ...box, px: cropBox(paintPx, W, box) }); }
  } catch (e) { console.warn('On my photo could not draw the ink', e); return null; }
  finally {
    for (const [m, v] of shown) m.visible = v;
    renderer.setRenderTarget(prevTarget); renderer.setClearColor(prevColor, prevAlpha); renderer.setScissorTest(prevScissor); target.dispose();
    for (const o of hidden) o.visible = true;
    scene.background = was.bg; scene.fog = was.fog;
    poseView.restore(snap); exporting = false; syncDecals(); needsRender = true;
  }
  return { layers, body: a };
}
const onPhoto = createOnPhoto({
  renderInk: photoInk,
  rest: () => poseView.restRig(),
  head: photoHead,
  counts: () => { const v = state.tattoos.filter((t) => !t.hidden && decals[t.id] && decals[t.id].tex); return { planned: v.filter((t) => t.status !== 'existing').length, existing: v.filter((t) => t.status === 'existing').length }; },
  save: (name, blob) => saveFile(name, blob),
  toast: (t) => toast(t),
  tried: (k) => markTried(k),
  closeOthers: () => { selfOff(); closePanels(); toggle('#share', false); toggle('#preview', false); tapPlaceId = null; },
});
$('#onPhotoBtn').addEventListener('click', () => { showLook(false); onPhoto.open(); });
$('#cOnPhoto').addEventListener('click', () => { toggle('#share', false); onPhoto.open(); });
$('#selfSave').addEventListener('click', () => { const url = selfiePicture(); if (url) showPreview(url, 'mirror-selfie.png', 'Mirror selfie'); });
$('#painBtn').addEventListener('click', () => { showLook(false); if (pain.on) painOff(); else painOn(); });
$('#painDone').addEventListener('click', painOff);
/* ---------- open skin ---------- */
// How much room is left (src/room.js): a wash from grey (no room) to deep teal (lots), and with a
// planned tattoo picked, green where it fits with half an inch to spare. A tap on a green spot
// moves it there, one undo step. Distances are along the skin of the standing body.
var room = { on: false, fitId: null, inks: null, key: '', clear: null, across: null, cap: null, areaKey: null, areas: null, total: 0, mesh: null, text: '', need: 0, width: 0 };
const cmPerUnit = () => (state.heightCm || 175) / 1.75, toInches = (u) => u * cmPerUnit() / 2.54, fromInches = (i) => i * 2.54 / cmPerUnit();
const ROOM_MARGIN_IN = 0.5;
function roomOff(v) { return isEye(v) || OFF_LIMITS.has(painData().place[v]); }
// the tattoo's own reach from its centre to its furthest ink
function inkReach(t) {
  const pts = inkPoints(t); if (!pts || !pts.length) return Math.hypot(t.width, t.width / t.aspect) / 2;
  let m = 0; for (let i = 0; i < pts.length; i += 3) m = Math.max(m, Math.hypot(pts[i] - t.pos[0], pts[i + 1] - t.pos[1], pts[i + 2] - t.pos[2]));
  return m;
}
// how much of the artwork is ink, and how much of that ink is coloured (cached per artwork)
const artStatCache = new Map();
function artStats(t) {
  const d = decals[t.id]; if (!d || !d.tex || !d.tex.image) return null;
  const hit = artStatCache.get(d.texKey); if (hit) return hit;
  const src = d.tex.image, W = 128, H = Math.max(8, Math.round(W * src.height / src.width));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data; let ink = 0, col = 0;
  for (let o = 0; o < px.length; o += 4) { const mx = Math.max(px[o], px[o + 1], px[o + 2]), mn = Math.min(px[o], px[o + 1], px[o + 2]); if (255 - mn <= 70) continue; ink++; if (mx - mn > 60 && (mx - mn) / Math.max(1, mx) > 0.35) col++; }
  const out = { fill: ink / (W * H), colour: ink ? col / ink : 0 }; artStatCache.set(d.texKey, out); return out;
}
function roomData() {
  const d = painData(), list = state.tattoos.filter((t) => !t.hidden && t.id !== room.fitId), inks = list.map(inkPoints);
  const key = shapeKey + '|' + room.fitId;
  if (room.clear && room.key === key && room.inks && room.inks.length === inks.length && room.inks.every((p, i) => p === inks[i])) return room;
  const P = bodyGeo.attributes.position.array;
  room.clear = clearance(P, d.nb || pain.nb, inkSeeds(P, PAIN_N, inks, roomOff));
  room.inks = inks; room.key = key;
  if (room.areaKey !== shapeKey) { room.areas = vertexAreas(P, INDEX, COUNTS.body + COUNTS.eyes, isEye); room.total = room.areas.reduce((a, b) => a + b, 0); room.cap = roomCaps(P, d.nb || pain.nb); room.areaKey = shapeKey; }
  room.across = acrossAt(room.clear, room.cap);
  const t = room.fitId && state.tattoos.find((q) => q.id === room.fitId);
  room.need = t ? inkReach(t) + fromInches(ROOM_MARGIN_IN) : 0;
  const sh = t && shownSize(t); room.width = sh ? Math.min(sh.width, sh.width / sh.aspect) : 0;
  if (room.mesh) roomColours();
  return room;
}
const roomFits = (v) => !roomOff(v) && room.clear[v] >= room.need && room.width <= room.cap[v];
// half the way round at each vertex: limbs wrap round their own bone, in rings along it; the
// torso, neck and head in rings by height round each ring's own middle
const TORSO_BONE = /^(root|spine0[1-5]|breast|clavicle|pelvis|shoulder01|neck0[1-3]|head|jaw)/;
let roomBones = null;
function roomCaps(P, nb) {
  const J = poseView.restRig().joints, jt = (i) => [J[i * 3], J[i * 3 + 1], J[i * 3 + 2]], byName = new Map(POSE_BONES.map((b) => [b.name, b]));
  if (!roomBones) { roomBones = new Array(PAIN_N); for (let v = 0; v < COUNTS.body; v++) { let best = 'root', w = -1; for (const [n, x] of vertexBones(v)) if (x > w) { w = x; best = n; } roomBones[v] = best; } }
  const torso = (v) => TORSO_BONE.test(roomBones[v]), RING = 0.02;
  // the middle of each torso ring
  const mid = new Map();
  for (let v = 0; v < PAIN_N; v++) { if (isEye(v) || !torso(v)) continue; const k = Math.floor(P[v * 3 + 1] / RING), e = mid.get(k) || [0, 0, 0]; e[0] += P[v * 3]; e[1] += P[v * 3 + 2]; e[2]++; mid.set(k, e); }
  const limbAxes = new Map();
  const limbAxis = (name) => {
    if (limbAxes.has(name)) return limbAxes.get(name);
    const b0 = name.replace(/\.[LR]$/, ''), side = name.slice(b0.length), use = /^toe/.test(b0) ? 'foot' + side : /^(finger|metacarpal)/.test(b0) ? 'wrist' + side : name, b = byName.get(use);
    let a = null; if (b) { const h = jt(b.head), t = jt(b.tail), d = [t[0] - h[0], t[1] - h[1], t[2] - h[2]], L = Math.hypot(...d) || 1; a = { name: use, p: h, d: d.map((x) => x / L) }; }
    limbAxes.set(name, a); return a;
  };
  const axis = (v) => {
    if (isEye(v)) return null;
    if (torso(v)) { const k = Math.floor(P[v * 3 + 1] / RING), e = mid.get(k); return { p: [e[0] / e[2], P[v * 3 + 1], e[1] / e[2]], d: [0, 1, 0], ring: 'T' + k, k: 0.8 }; }
    const a = limbAxis(roomBones[v]); if (!a) return null;
    const t = (P[v * 3] - a.p[0]) * a.d[0] + (P[v * 3 + 1] - a.p[1]) * a.d[1] + (P[v * 3 + 2] - a.p[2]) * a.d[2];
    return { p: a.p, d: a.d, ring: a.name + ':' + Math.floor(t / RING) };
  };
  return halfGirth({ pos: P, count: PAIN_N, nb, axis });
}
function roomColours() {
  const c = room.mesh.geometry.attributes.color.array, col = new THREE.Color();
  for (let v = 0; v < PAIN_N; v++) {
    let rgb;
    if (roomOff(v)) rgb = [0.62, 0.6, 0.62];
    else if (room.fitId) rgb = roomFits(v) ? [0.16, 0.74, 0.44] : [0.6, 0.58, 0.6];
    else rgb = roomColour(toInches(room.across[v]));
    col.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace); c[v * 3] = col.r; c[v * 3 + 1] = col.g; c[v * 3 + 2] = col.b;
  }
  room.mesh.geometry.attributes.color.needsUpdate = true;
}
// the share of the skin under ink: each tattoo's box times how much of its artwork is ink
function inkShares() {
  const r = roomData(); let ink = 0, plan = 0;
  for (const t of state.tattoos) { if (t.hidden) continue; const st = artStats(t); if (!st) continue; const sh = shownSize(t), a = sh.width * (sh.width / sh.aspect) * st.fill; if (t.status === 'existing') ink += a; else plan += a; }
  return { inkShare: Math.min(1, ink / r.total), planShare: Math.min(1, plan / r.total) };
}
function roomSummaryText() {
  const r = roomData(), d = painData();
  return roomSummary({ ...inkShares(), regions: roomByRegion(r.across, d.place, (v) => !roomOff(v)), toInches });
}
// how much of each area (left arm, chest, back...) is covered so far, and with the plans
function coverList() {
  const r = roomData(), d = painData(), P = bodyGeo.attributes.position.array, n = r.areas.length;
  if (r.coverAreaKey !== shapeKey) { r.coverAreaOf = new Array(n); for (let v = 0; v < n; v++) r.coverAreaOf[v] = isEye(v) || !d.place[v] ? null : coveredArea(d.place[v], P[v * 3]); r.coverAreaKey = shapeKey; }
  const tattoos = [];
  for (const t of state.tattoos) {
    if (t.hidden) continue; const st = artStats(t); if (!st) continue;
    const sh = shownSize(t); if (sh !== t) markTried('coverBent');
    tattoos.push({ pts: inkPoints(t), inkArea: sh.width * (sh.width / sh.aspect) * st.fill, planned: t.status !== 'existing' });
  }
  return coveredByArea(P, n, (v) => r.coverAreaOf[v], r.areas, tattoos);
}
function coverRender() {
  const el = $('#roomCover'); if (!room.on || room.fitId) { el.hidden = true; return; }
  const key = room.key + '|' + (room.inks || []).length + '|' + state.tattoos.map((t) => t.id + (t.hidden ? 'h' : '') + t.status + t.width + warpKey(warpOf(t))).join(',');
  if (room.coverKey !== key) { room.coverKey = key; room.coverWords = coveredText(coverList()); }
  el.textContent = room.coverWords; el.hidden = !room.coverWords;
}
function roomFitText(t) { return `Green is where ${t.name || 'it'} fits with half an inch to spare. Tap a green spot to move it there.`; }
function roomRender() {
  $('#roomBtn').setAttribute('aria-pressed', String(room.on)); $('#roomBar').hidden = !room.on; $('#roomNote').hidden = taught.has('roomNote'); if (!room.on && !$('#roomNote').hidden && roomSeen) learnt('roomNote'); if (room.on) roomSeen = true;
  document.body.classList.toggle('wash-on', pain.on || room.on);
  $('#roomText').textContent = room.text;
  $('#roomKeyAll').hidden = !!room.fitId; $('#roomKeyFit').hidden = !room.fitId; $('#roomAll').hidden = !room.fitId;
  coverRender();
  if (room.mesh) room.mesh.visible = room.on;
  canvas.style.cursor = room.on || pain.on || tape.on || tapPlaceId ? 'crosshair' : '';
  needsRender = true;
}
function roomPick(t) {
  if (commentOnly) { toast('You can comment and answer on this project, not move tattoos.'); return; }
  if (t.status === 'existing') { room.text = `${t.name || 'That tattoo'} is already on you, so it stays where it is.`; roomRender(); return; }
  if (t.locked) { room.text = `${t.name || 'That tattoo'} is locked. Unlock it to move it.`; roomRender(); return; }
  room.fitId = t.id; roomData(); room.text = roomFitText(t); roomRender();
}
function roomTap(x, y) {
  const h = hitBody(x, y), ids = inkIdsAt(x, y, h), hitT = ids && ids.length && state.tattoos.find((q) => q.id === ids[0]);
  const fit = room.fitId && state.tattoos.find((q) => q.id === room.fitId);
  if (hitT && hitT.id !== room.fitId) { roomPick(hitT); markTried('room'); return; }
  if (!h || !h.face || !h.barycoord) { room.text = 'Tap on the body to read a spot.'; roomRender(); return; }
  const r = roomData(), vs = [h.face.a, h.face.b, h.face.c], w = [h.barycoord.x, h.barycoord.y, h.barycoord.z];
  let best = 0; for (let k = 1; k < 3; k++) if (w[k] > w[best]) best = k;
  const v = vs[best], place = painData().place[v] || 'Here';
  if (!fit) {
    room.text = roomOff(v) ? `${place}: left out of the room count.` : `${place}: room for a piece about ${inchWords(toInches(r.across[v]))} across.`;
    roomRender(); markTried('room'); return;
  }
  if (poseView.active) { room.text = 'Turn off the pose first, then tap to move it.'; roomRender(); return; }
  if (!roomFits(v)) {
    room.text = roomOff(v) ? `${place} is left out of the room count. Pick a green spot.` : `Too tight here: room for about ${inchWords(toInches(r.across[v]))} across, and ${fit.name || 'it'} needs about ${inchWords(toInches(Math.max(r.need * 2, r.width)))}.`;
    roomRender(); return;
  }
  try {
    const placed = planTapPlacement(fit, { pos: h.point.toArray(), normal: h.normal.toArray() });
    snapshot(); Object.assign(fit, placed); commit();
    room.text = `Moved ${fit.name || 'it'} to the ${place.toLowerCase()}.`; roomRender(); markTried('roomFit');
    toast(`Moved ${fit.name || 'it'}.`, 'Undo', undo);
  } catch (e) { room.text = plainWhy(e, 'That spot could not take it. Try another spot.'); roomRender(); }
}
const ROOM_ASK = ' Tap a planned tattoo to see where it fits.';
let roomTimer = 0;
function roomRefresh() { if (!room.on) return; clearTimeout(roomTimer); roomTimer = setTimeout(() => { if (!room.on) return; const fit = room.fitId && state.tattoos.find((q) => q.id === room.fitId); if (room.fitId && !fit) room.fitId = null; roomData(); if (!room.fitId && room.text.endsWith(ROOM_ASK)) room.text = roomSummaryText() + ROOM_ASK; roomRender(); }, 60); }
function roomOn(fitId = null) {
  if (selfV.mode) selfOff();
  if (tape.on) tapeOff(); if (pain.on) painOff(); if (pins.on) pinsOff();
  cancelGesture(); closePanels(); tapPlaceId = null;
  if (selectedId) select(null);
  room.fitId = fitId; room.on = true;
  if (!room.mesh) room.mesh = makeWash('room', roomOff);
  roomData(); roomColours();
  const t = fitId && state.tattoos.find((q) => q.id === fitId);
  room.text = t ? roomFitText(t) : roomSummaryText() + ROOM_ASK;
  if (t) markTried('roomFit');
  roomRender();
}
function roomDone() { room.on = false; room.fitId = null; roomRender(); }
$('#roomBtn').addEventListener('click', () => { showLook(false); if (room.on) roomDone(); else { roomOn(); if (room.coverWords) markTried('covered'); } });
$('#roomDone').addEventListener('click', roomDone);
$('#roomAll').addEventListener('click', () => { room.fitId = null; roomData(); room.text = roomSummaryText() + ROOM_ASK; roomRender(); });
$('#bRoom').addEventListener('click', () => { const t = sel(); if (!t) return; if (t.status === 'existing') { toast('This one is on your skin, so it stays where it is.'); return; } if (t.locked) { toast('This one is locked in place, so it won\'t move.', 'Unlock', () => { const u = state.tattoos.find((q) => q.id === t.id); if (!u || !u.locked) return; snapshot(); u.locked = false; commit(); roomOn(u.id); }, 7000); return; } roomOn(t.id); });
// a locked tattoo's Find room offers to unlock it and carry on, not only says no (2026-12-14 QA)
/* ---------- where it sits and time to tattoo, in More controls ---------- */
function whereOf(t) {
  const d = painData(), P = bodyGeo.attributes.position.array, J = poseView.restRig().joints;
  let nv = -1, nd = Infinity;
  for (let v = 0; v < PAIN_N; v++) { if (!d.place[v]) continue; const o = v * 3, dd = (P[o] - t.pos[0]) ** 2 + (P[o + 1] - t.pos[1]) ** 2 + (P[o + 2] - t.pos[2]) ** 2; if (dd < nd) { nd = dd; nv = v; } }
  if (nv < 0) return null;
  const side = t.pos[0] >= 0 ? 'left' : 'right', S = side === 'left' ? '.L' : '.R';
  const at = (name) => { const b = POSE_BONES.find((x) => x.name === name); return b ? [J[b.head * 3], J[b.head * 3 + 1], J[b.head * 3 + 2]] : null; };
  const j = { shoulder: at('upperarm01' + S), elbow: at('lowerarm01' + S), wrist: at('wrist' + S), hip: at('upperleg01' + S), knee: at('lowerleg01' + S), ankle: at('foot' + S), neck: at('neck01'), navel: [P[MARKS.navel * 3], P[MARKS.navel * 3 + 1], P[MARKS.navel * 3 + 2]] };
  return whereItSits({ p: t.pos, place: d.place[nv], side, j, toCm: cmPerUnit() });
}
// The body area a tattoo sits in, for Sort into areas in Layers ("Left thigh", "Chest"...), from the
// pain map's place under its middle on the standing body; cached by where it sits and the shape
const areaCache = new Map();
function areaOfTattoo(t) {
  if (!t || !Array.isArray(t.pos)) return null;
  const k = `${shapeKey}|${t.pos.map((x) => x.toFixed(4)).join(',')}`; if (areaCache.has(k)) return areaCache.get(k);
  const d = painData(), P = bodyGeo.attributes.position.array;
  let nv = -1, nd = Infinity;
  for (let v = 0; v < PAIN_N; v++) { if (!d.place[v]) continue; const o = v * 3, dd = (P[o] - t.pos[0]) ** 2 + (P[o + 1] - t.pos[1]) ** 2 + (P[o + 2] - t.pos[2]) ** 2; if (dd < nd) { nd = dd; nv = v; } }
  const a = nv < 0 ? null : areaFor(d.place[nv], t.pos[0] >= 0 ? 'left' : 'right');
  if (areaCache.size > 600) areaCache.clear(); areaCache.set(k, a); return a;
}
// Turn the view to everything in a folder at once (what shows in this view, or all of it), unless
// the view is locked
function frameFolder(gid) {
  if (viewLocked) return;
  const members = state.tattoos.filter((t) => t.group === gid); if (!members.length) return;
  const seen = members.filter((t) => !t.hidden && viewShows(t)), f = frameFor((seen.length ? seen : members).map((t) => shotSpot(t)));
  if (!f) return; cancelGesture(); aimView(f.pos, f.normal, f.ext * 1.25 + 0.12);
}
function hoursOf(t) {
  const st = artStats(t); if (!st) return null;
  const sh = shownSize(t), w = toInches(sh.width), h = w / sh.aspect;
  return sessionHours({ widthIn: w, heightIn: h, fill: st.fill, colour: st.colour });
}
// the whole plan, under a planned tattoo's own guess: every planned piece that shows
function planRender(t) {
  const list = t && t.status !== 'existing' ? state.tattoos.filter((q) => q.status !== 'existing' && !q.hidden).map(hoursOf).filter(Boolean) : [];
  const line = planText(list, readRate()); $('#planLine').textContent = line; $('#planLine').hidden = !line;
  if (line && $('#editorAdvanced').open && !infoByShow && performance.now() > infoQuietUntil) markTried('plan');
  planSitsRender(t);
}
// every planned piece's sittings together: what is coming up, and any sitting while another is fresh
function planPieces() {
  return state.tattoos.filter((q) => q.status !== 'existing' && !q.hidden && q.sittings && q.sittings.start).map((q) => ({ t: q, id: q.id, name: (q.name || 'Tattoo').trim() || 'Tattoo', plan: sitPlan(q) })).filter((x) => x.plan);
}
function localToday() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
let planSitsShown = null;
function planSitsRender(t) {
  const pieces = t && t.status !== 'existing' ? planPieces() : [];
  const words = pieces.length >= 2 ? planCalendarText(planCalendar(pieces), localToday()) : { next: '', clash: [] };
  $('#planSits').hidden = !words.next; $('#planNext').textContent = words.next;
  $('#planClash').textContent = words.clash.join(' '); $('#planClash').hidden = !words.clash.length;
  planSitsShown = words.next ? words : null;
}
$('#planCal').addEventListener('click', () => {
  const pieces = planPieces(); if (pieces.length < 2) return;
  const file = planCalendarFile(pieces.map((x) => ({ name: x.name, plan: x.plan, id: x.t.id, wear: [sitWearOf(x.t), sleepLine(x.t.pos, x.t.normal, x.plan.sittings.length < 2)].filter(Boolean).join(' ') })), new Date());
  saveFile('tattoo-plan-sittings.ics', new Blob([file], { type: 'text/calendar' })); markTried('planCal');
});
// what it shows in: the share of the tattoo's skin each everyday outfit covers, cut the same
// way as Preview > Clothes, on the rest body (worked out once per body shape)
let outfitCover = null;
function outfitList() {
  if (!outfitCover || outfitCover.key !== shapeKey) {
    const P = bodyGeo.attributes.position.array, J = poseView.restRig().joints;
    outfitCover = { key: shapeKey, list: OUTFITS.map((o) => { const c = clothesCoverage(P, J, o.top, o.bottom, 'none'); return (v) => (c.top[v] > 0) || (c.bottom[v] > 0); }) };
  }
  return outfitCover.list;
}
function showsShares(t) {
  const d = decals[t.id], sup = d && d.mesh.geometry.userData.supports; if (!sup || !sup.length) return null;
  return outfitList().map((f) => { let n = 0; for (const v of sup) if (f(v)) n++; return n / sup.length; });
}
// what to wear to the sitting: each top alone and each bottom alone, on the rest body
let wearCover = null;
function sitWearOf(t) {
  const d = t && !t.hidden && decals[t.id], sup = d && d.mesh.geometry.userData.supports; if (!sup || !sup.length) return '';
  if (!wearCover || wearCover.key !== shapeKey) {
    const P = bodyGeo.attributes.position.array, J = poseView.restRig().joints, top = {}, bottom = {};
    for (const k of ['tank', 'tee', 'long']) { const c = clothesCoverage(P, J, k, 'none', 'none').top; top[k] = (v) => c[v] > 0; }
    for (const k of ['swim', 'shorts', 'pants']) { const c = clothesCoverage(P, J, 'none', k, 'none').bottom; bottom[k] = (v) => c[v] > 0; }
    wearCover = { key: shapeKey, top, bottom };
  }
  const share = (f) => { let n = 0; for (const v of sup) if (f(v)) n++; return n / sup.length; };
  const each = (o) => Object.fromEntries(Object.entries(o).map(([k, f]) => [k, share(f)]));
  return sittingWear(each(wearCover.top), each(wearCover.bottom));
}
// how it holds up here, from the place under most of the tattoo
function wearOf(t) {
  if (!t || t.hidden) return null;
  const sh = shownSize(t), d = painData(), r = painUnder({ pos: bodyGeo.attributes.position.array, count: PAIN_N, level: d.smooth, place: d.place, centre: t.pos, radius: Math.max(0.01, Math.min(sh.width, sh.width / sh.aspect) / 2) });
  return r ? { ...wearAt(r.place), place: r.place } : null;
}
function showsOf(t) { return t && !t.hidden ? visibilityText(showsShares(t)) : ''; }
// even placement: off the centre line, or not quite matching its twin on the other side
function evenOf(t) { return evenness(t, state.tattoos, cmPerUnit()); }
function evenRender(t) {
  const e = t && evenOf(t); $('#evenRow').hidden = !e; if (!e) return;
  $('#evenLine').textContent = evennessText(e);
  $('#evenFix').hidden = e.even; $('#evenFix').textContent = e.kind === 'twin' ? 'Match the other side' : 'Center it';
}
function evenFix() {
  const t = sel(), e = t && evenOf(t); if (!e || e.even) return;
  if (poseView.active) { poseFirst('Turn off the pose first, then line it up.'); return; }
  let m = null;
  if (e.kind === 'centre') {
    const n = new V3(0, t.normal[1], t.normal[2]); if (n.lengthSq() < 1e-6) n.set(0, 0, Math.sign(t.pos[2]) || 1); n.normalize();
    const at = new V3(0, t.pos[1], t.pos[2]), h = surfaceAt(at.clone().addScaledVector(n, 0.3), n.clone().negate());
    if (h && Math.abs(h.pos[0]) < 0.004) m = { pos: [0, h.pos[1], h.pos[2]], normal: h.normal };
  } else {
    const twin = state.tattoos.find((q) => q.id === e.twinId), o = twin && otherSide(twin);
    if (o) m = { ...o, width: twin.width };
  }
  if (!m) { toast('Could not find that spot on this body.'); return; }
  snapshot(); Object.assign(t, m); commit(); markTried('even');
  toast(e.kind === 'twin' ? `${t.name} now mirrors ${e.twinName}.` : `${t.name} is on the center line.`, 'Undo', undo);
}
$('#evenFix').addEventListener('click', evenFix);
// straight along the limb (or upright on the torso): how far it is turned off that line
function lineOf(t) {
  if (!t || t.hidden) return null;
  const L = limbLine(t.pos, POSE_BONES, poseView.restRig().joints); if (!L) return null;
  const up0 = frameOf({ ...t, rot: 0 }).up.toArray(), target = turnAlong(up0, L.along, t.normal);
  return { ...straighten(t.rot || 0, target), name: L.name };
}
function lineRender(t) {
  const l = lineOf(t); $('#lineRow').hidden = !l; if (!l) return;
  const on = l.name === 'body' ? 'upright on the body' : `along the ${l.name}`;
  $('#lineText').textContent = l.offDeg < 1.5 ? `Straight ${on}.` : `Turned ${Math.round(l.offDeg)}° off straight ${on}.`;
  $('#lineFix').hidden = l.offDeg < 1.5;
}
$('#wrapFit').addEventListener('click', () => {
  const t = sel(); if (!t) return; const limb = /leg/.test(wrapInfo(t)?.L.key || '') ? 'leg' : 'arm';
  if (wrapRound(t)) toast(`Wrapped around your ${limb}, ends meeting at the back. Drag it sideways to turn it, up or down to slide it.`, 'Undo', undo);
});
$('#lineFix').addEventListener('click', () => {
  const t = sel(), l = lineOf(t); if (!l || l.offDeg < 1.5) return;
  snapshot(); t.rot = l.rot; commit(); markTried('straight');
  toast(`${t.name} is straight ${l.name === 'body' ? 'up' : 'along the ' + l.name}.`, 'Undo', undo);
});
// who it reads the right way up for: others, or you looking down at it
function readOf(t) {
  if (!t || t.hidden) return null;
  return readsFor(frameOf(t).up.toArray(), t.normal, limbLine(t.pos, POSE_BONES, poseView.restRig().joints));
}
function readRender(t) {
  const r = readOf(t); $('#readRow').hidden = !r; if (!r) return;
  $('#readText').textContent = r.text; $('#readFix').textContent = r.turn; $('#readFix').hidden = !r.turn;
}
$('#readFix').addEventListener('click', () => {
  const t = sel(), r = readOf(t); if (!r || !r.turn) return;
  snapshot(); t.rot = Math.atan2(Math.sin((t.rot || 0) + Math.PI), Math.cos((t.rot || 0) + Math.PI)); commit(); markTried('reads');
  const now = readOf(t); toast(now && now.who === 'you' ? `${t.name} now reads for you.` : `${t.name} now reads for others.`, 'Undo', undo);
});
// the session planner: a planned piece in sittings, with dates once a first one is picked
function sitPlan(t) {
  const hrs = t && t.status !== 'existing' && hoursOf(t); if (!hrs) return null;
  const st = artStats(t), s = t.sittings || {};
  return planSittings(hrs, { colour: st ? st.colour : 0, start: s.start || '', gapWeeks: s.gap || 3 });
}
function sitRender(t) {
  const plan = sitPlan(t); $('#sitBox').hidden = !plan; if (!plan) return;
  const list = $('#sitList'); list.replaceChildren();
  for (const x of plan.sittings) {
    const li = document.createElement('li'), b = document.createElement('b');
    const cost = sittingCost(x, readRate());
    b.textContent = x.what; li.append(b, `, ${sittingHours(x).toLowerCase()}${cost ? ', ' + cost : ''}${x.date ? ', ' + dayWords(x.date) : ''}`); list.append(li);
  }
  const s = t.sittings || {};
  if (document.activeElement !== $('#sitStart')) $('#sitStart').value = s.start || '';
  $('#sitGap').value = String(s.gap || 3); $('#sitGap').disabled = plan.sittings.length < 2;
  $('#sitGap').closest('label').hidden = plan.sittings.length < 2; // one sitting has no weeks between, so the greyed box goes (2026-12-14 QA)
  const one = plan.sittings.length < 2; // one sitting: say the sitting, not each sitting or the first (2026-12-15 QA)
  $('#sitHead').replaceChildren(one ? 'Sitting ' : 'Sittings ', Object.assign(document.createElement('small'), { textContent: one ? 'and when it is healed' : 'with time to heal between them' }));
  $('#sitStart').closest('label').firstChild.nodeValue = one ? 'Date' : 'First sitting';
  $('#sitHealed').textContent = plan.healed ? `Healed by about ${dayWords(plan.healed)}.` : one ? 'Pick the date to see when it is healed.' : 'Pick the first date to see when each sitting falls and when it is healed.';
  $('#sitHealed').hidden = false; $('#sitCal').hidden = !plan.healed;
  if (document.activeElement !== $('#sitAway')) $('#sitAway').value = s.away || '';
  const last = plan.sittings.at(-1);
  $('#sitDry').textContent = last.date ? `Keep it out of pools, the sea, baths and strong sun for two weeks after ${one ? 'the' : 'each'} sitting${plan.sittings.length > 1 ? `: after the last one, until ${dayWords(clearOn(last.date))}` : `, until ${dayWords(clearOn(last.date))}`}.` : '';
  $('#sitDry').hidden = !last.date;
  const wear = sitWearOf(t); $('#sitWear').textContent = wear; $('#sitWear').hidden = !wear;
  const sleep = sleepLine(t.pos, t.normal, one); $('#sitSleep').textContent = sleep; $('#sitSleep').hidden = !sleep;
  if (wear && $('#editorAdvanced').open && !infoByShow && performance.now() > infoQuietUntil) markTried('sitWear');
  const c = tripClash(plan, s.away, todayIso()); $('#sitClash').hidden = !c;
  if (c) {
    $('#sitClashText').textContent = `Your trip on ${dayWords(s.away)} is ${c.days === 0 ? 'the same day as' : c.days === 1 ? 'the day after' : c.days + ' days after'} ${plan.sittings.length > 1 ? 'sitting ' + c.n : 'the sitting'}, while the ink is still fresh. Move the ${plan.sittings.length > 1 ? 'first sitting' : 'sitting'} so it heals first.`; // one sitting has no first (QA batch 155)
    $('#sitLater').dataset.to = c.later; $('#sitEarlier').dataset.to = c.earlier; $('#sitEarlier').hidden = !c.earlier;
  }
}
function setSittings(k, v) {
  const t = sel(); if (!t) return; const now = { ...(t.sittings || {}) };
  if (v) now[k] = v; else delete now[k];
  if (now.gap === 3) delete now.gap;
  if (JSON.stringify(now) === JSON.stringify(t.sittings || {})) return;
  snapshot(); if (Object.keys(now).length) t.sittings = now; else delete t.sittings; commit(); sitRender(t); markTried('sittings');
}
$('#sitStart').addEventListener('change', () => { const v = $('#sitStart').value; setSittings('start', /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''); });
$('#sitGap').addEventListener('change', () => setSittings('gap', +$('#sitGap').value));
$('#sitAway').addEventListener('change', () => { const v = $('#sitAway').value; setSittings('away', /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''); markTried('trip'); });
for (const id of ['#sitLater', '#sitEarlier']) $(id).addEventListener('click', () => { const v = $(id).dataset.to; if (v) { setSittings('start', v); markTried('trip'); } });
$('#sitCal').addEventListener('click', () => {
  const t = sel(), plan = sitPlan(t); if (!plan || !plan.healed) return;
  const name = (t.name || 'Tattoo').trim() || 'Tattoo';
  saveFile((name.replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'tattoo') + '-sittings.ics', new Blob([sittingsCalendar(name, plan, new Date(), [sitWearOf(t), sleepLine(t.pos, t.normal, plan.sittings.length < 2)].filter(Boolean).join(' '), t.id)], { type: 'text/calendar' }));
  markTried('sittings');
});
const readRate = () => { try { const n = +localStorage.getItem('ia-rate'); return n > 0 && n < 5000 ? n : 0; } catch { return 0; } };
const writeRate = (n) => { try { if (n > 0) localStorage.setItem('ia-rate', String(n)); else localStorage.removeItem('ia-rate'); } catch {} };
let infoTimer = 0;
/* ---------- Flash sheet: a picture of several designs split into one tattoo each ---------- */
const flashCache = new Map(); // artwork key -> the designs found on it, or null for one design
async function flashOf(t) {
  if (!t || !t.img) return null;
  if (flashCache.has(t.img)) return flashCache.get(t.img);
  const im = imgEls[t.img] || await loadImg(t.img); if (!im) return null;
  const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const f = findDesigns(g.getImageData(0, 0, w, h).data, w, h), out = f.boxes.length >= 2 ? { ...f, w, h } : null;
  flashCache.set(t.img, out); return out;
}
let flashShown = 0;
function flashRender(t) {
  const b = $('#bSplit'); b.hidden = true; flashShown = 0;
  if (!t || t.status === 'existing' || commentOnly) return;
  flashOf(t).then((f) => { if (sel() !== t || !f) return; b.hidden = false; b.textContent = `Split into ${f.boxes.length} designs`; flashShown = f.boxes.length; });
}
// a second tap while a split is still adding its designs (a double tap, or the toast's Split them and More
// controls' button one after the other) does nothing: it split the sheet twice and left one undo step half way (QA batch 70)
function splitFlash(id) { return runOnce('split', () => splitFlashNow(id)); }
async function splitFlashNow(id) {
  const t = state.tattoos.find((q) => q.id === id); if (!t || commentOnly) return false;
  const f = await flashOf(t), im = imgEls[t.img]; if (!f || !im) { toast('This picture holds one design.'); return false; }
  if (!state.tattoos.includes(t)) return false;
  snapshot();
  // each keeps its size next to the others; a small sheet is scaled up so the biggest piece is
  // at least about 8 cm across, a usable size to start from
  const base = (t.name || 'Design').replace(/\s*\(sample\)$/, ''), widest = Math.max(...f.boxes.map((b) => b.w)), made = [];
  const scale = t.width / f.w * Math.max(1, 0.08 / (widest * t.width / f.w));
  for (let i = 0; i < f.boxes.length; i++) {
    const b = f.boxes[i], c = document.createElement('canvas'); c.width = b.w; c.height = b.h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
    // only this design: the next one's strokes inside its box are left out
    const d = g.getImageData(0, 0, b.w, b.h), px = d.data;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!inDesign(f, b.id, b.x + x, b.y + y)) px[(y * b.w + x) * 4 + 3] = 0;
    g.putImageData(d, 0, 0);
    let out = c;
    if (t.imageTopDown === false) { out = document.createElement('canvas'); out.width = b.w; out.height = b.h; const o = out.getContext('2d'); o.translate(0, b.h); o.scale(1, -1); o.drawImage(c, 0, 0); }
    const width = Math.min(0.3, Math.max(0.015, b.w * scale)), spot = i === 0 ? { pos: t.pos, normal: t.normal, rot: t.rot } : nextSlot();
    const n = await addImage(out.toDataURL('image/png'), `${base} ${i + 1}`, { ...spot, width, opacity: t.opacity ?? 0.92 });
    if (!n) continue;
    if (t.status) n.status = t.status; if (t.flip) n.flip = true; for (const k of ['wrap', 'bend', 'taper']) if (i === 0 && t[k]) n[k] = t[k];
    made.push(n);
  }
  if (!made.length) { undo(); toast('The designs could not be split.'); return false; }
  if (t.group) for (const n of made) n.group = t.group; // the designs stay in the sheet's folder (QA batch 104)
  state.tattoos = state.tattoos.filter((q) => q !== t);
  selectedId = made[0].id; commit(); userFocus(made[0]); markTried('flash');
  toast(`Split into ${made.length} tattoos. The first is where the sheet was. Undo puts the sheet back.`);
  return made.length;
}
$('#bSplit').addEventListener('click', () => { const t = sel(); if (t) splitFlash(t.id); });
/* ---------- How it stretches: the skin under a tattoo in the poses that move it most ---------- */
const stretchCache = new Map(); // tattoo id -> { k, res }
const STRETCH_SKIP = new Set(['neutral']);
const stretchKey = (t) => [t.pos.join(','), t.width, t.aspect, t.rot || 0, t.wrap || 0, t.bend || 0, t.taper || 0, shapeKey].join('|');
function stretchOf(t) {
  const d = decals[t.id], tris = d && d.mesh.geometry.userData.tris; if (!tris || !tris.length) return null;
  const k = stretchKey(t), c = stretchCache.get(t.id); if (c && c.k === k) return c.res;
  let res = null;
  try {
    const pick = posesPicked(t), rest = poseView.restRig(), I = bodyGeo.index.array, A = bodyGeo.attributes.position.array, under = [...new Set(tris)];
    const out = [];
    for (const key of pick.keys) {
      if (STRETCH_SKIP.has(key) || !POSE_CATALOG[key]) continue;
      const B = skinPose(rest, catalogRotations(key), { muscle: state.muscle ?? 0.5 }).positions;
      out.push({ key, label: POSE_CATALOG[key].label, ...stretchUnder(A, B, I, under) });
    }
    res = stretchText(out);
  } catch (e) { res = null; }
  stretchCache.set(t.id, { k, res }); return res;
}
let stretchShown = null, stretchTimer = 0;
function stretchRender(t) {
  clearTimeout(stretchTimer);
  const row = $('#stretchRow'), c = t && stretchCache.get(t.id), fresh = c && c.k === stretchKey(t);
  if (!t || t.hidden || !$('#editorAdvanced').open) { if (!t) { row.hidden = true; stretchShown = null; } return; }
  const show = (res) => { if (sel() !== t) return; stretchShown = res; row.hidden = !res; $('#stretchText').textContent = res ? res.text : ''; $('#stretchShow').hidden = !res || res.top < 0.06; };
  if (fresh) { show(c.res); return; }
  // worked out a moment later, so opening the panel stays quick
  row.hidden = true; stretchShown = null;
  stretchTimer = setTimeout(() => { if (sel() === t) show(stretchOf(t)); }, 60);
}
$('#stretchShow').addEventListener('click', () => {
  const t = sel(), r = stretchShown; if (!t || !r || !POSE_CATALOG[r.key]) return;
  poseView.choose(r.key); renderPose(); markTried('stretch'); needsRender = true;
  requestAnimationFrame(() => { if (sel() === t) userFocus(t); });
  toast(`${POSE_CATALOG[r.key].label}. Preview, then Pose, then Standing puts you back.`);
});
function renderInfo() {
  clearTimeout(infoTimer);
  infoTimer = setTimeout(() => {
    const t = sel(); if (!t) return;
    likeRender(t);
    const w = whereOf(t); $('#whereLine').textContent = w ? w.line : ''; $('#whereLine').hidden = !w;
    const hrs = hoursOf(t); $('#estLine').textContent = hrs ? sessionText(hrs, readRate()) : '';
    planRender(t);
    sitRender(t);
    evenRender(t);
    lineRender(t);
    readRender(t);
    flashRender(t);
    stretchRender(t);
    const sv = showsOf(t); $('#showsLine').textContent = sv; $('#showsLine').hidden = !sv;
    const wr = wearOf(t); $('#wearLine').textContent = wr ? wr.text : ''; $('#wearLine').hidden = !wr;
    if (document.activeElement !== $('#estRate')) $('#estRate').value = readRate() || '';
  }, 150);
}
$('#estRate').addEventListener('input', () => { const n = Math.round(+$('#estRate').value); writeRate(n > 0 ? n : 0); const t = sel(), hrs = t && hoursOf(t); if (hrs) $('#estLine').textContent = sessionText(hrs, readRate()); planRender(t); if (t) sitRender(t); markTried('estimate'); });
// opened by a Show me, it is only being pointed at, not tried yet
// More controls opens to short headed sections; which are open is kept on this device
{
  const KEY = 'ia-more-open';
  let open = ['size']; try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) open = v.filter((x) => typeof x === 'string'); } catch (e) { /* the first time */ }
  for (const d of document.querySelectorAll('#editorAdvanced details.fold')) {
    d.open = open.includes(d.dataset.fold);
    d.addEventListener('toggle', () => { const now = [...document.querySelectorAll('#editorAdvanced details.fold')].filter((x) => x.open).map((x) => x.dataset.fold); try { localStorage.setItem(KEY, JSON.stringify(now)); } catch (e) { /* not kept */ } if (d.open && d.dataset.fold === 'spot' && sel()) renderInfo(); });
  }
}
$('#editorAdvanced').addEventListener('toggle', () => { if (!$('#editorAdvanced').open) infoByShow = false; else if (sel()) { renderInfo(); if (!infoByShow && performance.now() > infoQuietUntil) { markTried('where'); markTried('estimate'); markTried('like'); } } });
/* ---------- Preview menu: before/after, pose, clothes and aging behind one button ---------- */
function showLook(open) {
  const m = $('#lookMenu'); m.hidden = open == null ? !m.hidden : !open; $('#lookBtn').setAttribute('aria-expanded', String(!m.hidden));
  // it drops from its button in the toolbar
  if (!m.hidden) { const r = (simple ? simple.anchor() : $('#lookBtn')).getBoundingClientRect(); const w = m.offsetWidth; m.style.right = Math.max(8, Math.min(Math.round(innerWidth - r.right - 4), innerWidth - w - 8)) + 'px'; }
}
function renderLook() {
  const on = [];
  if ($('#baBtn').getAttribute('aria-pressed') === 'true') on.push('Before / after');
  for (const id of ['#poseBtn', '#clothesBtn', '#ageBtn', '#lightBtn']) { const t = $(id).textContent, i = t.indexOf(': '); $(id).classList.toggle('on', i > 0); if (i > 0) on.push(t.slice(i + 2)); }
  lookLabel = on.length ? 'Preview: ' + on.join(', ') : 'Preview';
  $('#lookBtn').classList.toggle('active', on.length > 0);
  if (simple) simple.refresh(state, kindOff.planned || kindOff.existing, selectedId);
  fitLookLabel();
}
// The toolbar always fits the screen. Between a phone and a full iPad (an iPad mini upright, a
// big iPad split in half, a Stage Manager window) the labelled buttons ran past the right edge and
// Share and the account button could not be reached (2026-11-21), worse with a preview on
// ("Preview: Before / after"). So, one step at a time until it fits: the Preview button says just
// Preview (filled in, and its spoken name still says what is on), then Body, Preview and Plan show
// their icons only, then Share too. The save line next to Ink Atlas always stays.
let lookLabel = 'Preview';
function fitLookLabel() {
  const b = $('#lookBtn'), tb = $('#top .toolbar'), cl = document.body.classList;
  const over = () => tb.getBoundingClientRect().right > innerWidth - 4 || tb.getBoundingClientRect().left < 0;
  cl.remove('tb-short', 'tb-icons');
  if (b.textContent !== lookLabel) b.textContent = lookLabel;
  if (lookLabel === 'Preview') b.removeAttribute('aria-label'); else b.setAttribute('aria-label', lookLabel);
  if (innerWidth <= 620) return; // the phone layout has its own icon-only toolbar
  // measured with the view switcher on its own row, as placeChrome puts it when the top row is full
  const low = cl.contains('views-low'); cl.add('views-low');
  if (over() && lookLabel !== 'Preview') b.textContent = 'Preview';
  if (over()) cl.add('tb-short');
  if (over()) cl.add('tb-icons');
  if (!low) cl.remove('views-low');
}
$('#shareBtn').addEventListener('click', () => { const cl = document.body.classList; markTried('barAlwaysFits'); if (cl.contains('tb-short') || cl.contains('tb-icons') || ($('#lookBtn').textContent === 'Preview' && lookLabel !== 'Preview')) markTried('barFits'); });
$('#lookBtn').addEventListener('click', () => { cancelGesture(); toggle('#newPop', false); toggle('#posePop', false); toggle('#clothesPop', false); toggle('#agePop', false); toggle('#lightPop', false); showLook(); });
// picking one of them closes the little menu: its own panel (or the wipe) takes over
for (const id of ['#baBtn', '#poseBtn', '#clothesBtn', '#ageBtn', '#lightBtn', '#tapeBtn', '#pinsBtn']) $(id).addEventListener('click', () => showLook(false));
new MutationObserver(renderLook).observe($('#lookMenu'), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-pressed'] });
renderLook();
document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { if (viewLocked) lockNote(); else fullBody(+b.dataset.view * Math.PI / 2); }));
// The plus asks where the picture comes from (2026-12-24, Jake: "when you click the plus, the paste the picture
// option is not even there, and it should be"): the iPad's own list of Photos, camera and Files cannot hold a
// Paste, so this little menu comes first. It hangs off whichever plus was tapped and closes like the others.
function closeAdd() { const m = $('#addMenu'); if (m.hidden) return false; m.hidden = true; for (const b of ['#add', '#emptyAdd']) $(b).setAttribute('aria-expanded', 'false'); return true; }
function openAdd(btn) {
  if (closeAdd() || commentOnly) return;
  closePanels(); const at = shown(btn) ? btn : $('#add'), m = $('#addMenu'), box = $('#viewport').getBoundingClientRect(), r = at.getBoundingClientRect(), k = box.width / $('#viewport').offsetWidth || 1;
  m.hidden = false; at.setAttribute('aria-expanded', 'true');
  const W = $('#viewport').offsetWidth, H = $('#viewport').offsetHeight, w = m.offsetWidth, h = m.offsetHeight, seen = shown(at);
  const x = seen ? (r.left + r.width / 2 - box.left) / k - w / 2 : W - w - 8, top = seen ? (r.top - box.top) / k : 80, bottom = seen ? (r.bottom - box.top) / k : 80;
  m.style.left = Math.max(8, Math.min(W - w - 8, x)) + 'px';
  m.style.top = Math.max(8, bottom + 8 + h <= H - 8 ? bottom + 8 : top - h - 8) + 'px';
}
$('#add').addEventListener('click', () => openAdd($('#add')));
$('#addFile').addEventListener('click', () => { closeAdd(); $('#file').click(); });
$('#addIdeas').addEventListener('click', () => {
  closePanels();
  if (!commentOnly && !skinDraw) startPaint(true);
});
$('#addPaste').addEventListener('click', () => { closeAdd(); $('#pasteArt').click(); markTried('plusMenu'); });
for (const kind of ['pointerdown', 'click']) document.addEventListener(kind, (e) => { if (!$('#addMenu').hidden && !e.target.closest('#addMenu,#add,#emptyAdd')) closeAdd(); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#addMenu').hidden) { e.stopImmediatePropagation(); e.preventDefault(); const b = document.querySelector('[aria-controls=addMenu][aria-expanded=true]'); closeAdd(); if (b) b.focus(); } }, true);
$('#file').addEventListener('change', async (e) => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
  // one undo step for the pictures; a file brought back from Procreate makes its own
  let last = null, first = true, snapped = false; const snap = () => { if (!snapped) { snapshot(); snapped = true; } };
  for (const f of files) {
    if (/\.(usdz|zip|procreate|psd)$/i.test(f.name) || /usdz|zip|photoshop/.test(f.type)) { await bringBack(f); continue; }
    if (/json$/i.test(f.name) || f.type === 'application/json') { if (f.size > 300e6) { toast('That file is too large to open here.'); continue; } snap(); await importBackup(await f.text()); continue; }
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) {toast('Choose a PNG, JPEG or WebP picture.');continue;}
    if (f.size > 10*1024*1024) { toast('Use a picture smaller than 10 MiB.'); continue; }
    const url = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(f); });
    if (typeof url !== 'string') continue;
    snap(); const t = await addImage(url, cutText(f.name.replace(/\.[^.]+$/, ''), 100), first ? viewCenterSpot() : null); if (t) {first = false;last = t;}
  }
  if (last) {
    // written straight away, not after the usual short wait: a new picture is the work most at risk
    selectedId = last.id; commit(); flushSave(); userFocus(last);
    if (files.length === 1) offerAfterAdd(last);
  } else commit();
});
// One new picture: a flash sheet with several designs is offered Split them; a photo, or art on
// tinted paper, shows its background on the skin, so it is offered the cleanup straight away.
function offerAfterAdd(last) {
  return flashOf(last).then((f) => {
    if (sel() !== last) return;
    if (f) { toast(`This picture has ${f.boxes.length} separate designs.`, 'Split them', () => splitFlash(last.id)); return; }
    const edge = backgroundOf(last); if (edge === 'paper' || edge === 'opaque') toast(edge === 'paper' ? 'This picture is on paper, which shows on the skin.' : 'This picture has a background, which shows on the skin.', 'Clean it up', () => { if (sel() === last) cleanupSelected(false).catch((e) => toast(couldNot('open Clean up', e))); });
  });
}
/* ---------- paste a picture (2026-11-29, Jake: pictures made in ChatGPT, often a flash sheet) ----------
   Copy it in ChatGPT (press and hold, Copy), then the Paste button at the top of Layers, or Command V
   with a keyboard. It comes in as a planned tattoo where the view is looking, like Add tattoo, and a
   sheet of several designs is offered Split them. */
async function pasteArt(got, how = 'button') {
  if (got && got.url && !got.blob) { const b = await fetchImage(got.url); got = b ? { blob: b } : { reason: 'link' }; }
  const blob = got && got.blob;
  if (!blob) { toast(pasteProblem(got && got.reason)); return null; }
  if (blob.size > 40 * 1024 * 1024) { toast('That picture is too big to paste. Save it to Photos, then use Add tattoo.'); return null; }
  let url;
  try { url = (await normalisePicture(blob)).dataUrl; } catch (e) { toast(plainWhy(e, 'That picture could not be opened.')); return null; }
  if (commentOnly) return addImage(url); // says why, adds nothing
  snapshot();
  const t = await addImage(url, 'Pasted picture', viewCenterSpot());
  if (!t) { undoStack.pop(); refreshUndo(); return null; }
  selectedId = t.id; commit(); flushSave(); userFocus(t); markTried('paste');
  if (how === 'keys') toast('Pasted as a planned tattoo.');
  offerAfterAdd(t);
  return t;
}
// a second tap while the first paste is still coming in (a double tap) does nothing: it pasted the picture twice,
// one copy hidden exactly under the other (QA batch 71)
$('#pasteArt').addEventListener('click', oneAtATime(async () => {
  if (procreatePending()) { $('#pcPaste')?.click(); return; } // a drawing on its way back from Procreate takes the paste, as before
  const got = await fromClipboard(navigator.clipboard?.read ? () => navigator.clipboard.read() : null);
  await pasteArt(got);
}));
function toggle(id, show) { const n = $(id); n.hidden = show == null ? !n.hidden : !show; if (id === '#agePop' && typeof renderAging === 'function') renderAging(); if (id === '#lightPop' && typeof renderLight === 'function') renderLight(); if (id === '#newPop' && typeof renderNew === 'function') renderNew(); if (id === '#bodyPop') { updateInset(); if (!n.hidden && typeof refreshMeasures === 'function') refreshMeasures(true); if (n.hidden && typeof closePad === 'function') closePad(); } if (simple && (id === '#bodyPop' || id === '#share')) simple.panelClosed(id); if (id === '#posePop') renderPose(); if (id === '#clothesPop' && typeof renderClothes === 'function') renderClothes(); }
$('#bodyBtn').addEventListener('click', () => { const kept = measuredFor && measuredFor.key === shapeSig(state) + '|' + (state.heightCm || 175) && measuredFor.so === scanOffsets(state); showLook(false); toggle('#bodyPop'); if (kept && !$('#bodyPop').hidden) markTried('bodyQuick'); });
// Height sets the real-world size of everything. Tattoos keep their real size (a 3 in piece stays
// 3 in), so they take up a little less of a taller body. One undo step a drag.
let heightSlide = null;
function setHeightCm(cm) {
  cm = Math.max(150, Math.min(205, Math.round(cm * 10) / 10));
  const h0 = heightSlide ? heightSlide.h0 : state.heightCm || 175, w0 = heightSlide ? heightSlide.w : new Map(state.tattoos.map((t) => [t.id, t.width]));
  state.heightCm = cm;
  for (const t of state.tattoos) if (w0.has(t.id)) t.width = Math.max(0.012, Math.min(0.9, w0.get(t.id) * h0 / cm));
  syncDecals(); renderBody(); renderSheet(); needsRender = true;
}
$('#rHeight').addEventListener('input', () => { if (!heightSlide) { slideStart(); heightSlide = { h0: state.heightCm || 175, w: new Map(state.tattoos.map((t) => [t.id, t.width])) }; } setHeightCm(+$('#rHeight').value); });
$('#rHeight').addEventListener('change', () => { heightSlide = null; if (!slideEnd($('#rHeight'))) { commit(); slideSettle(); } });
document.querySelectorAll('[data-fig]').forEach((b) => b.addEventListener('click', () => { if (state.figure === b.dataset.fig) return; snapshot(); reshape(() => { state.figure = b.dataset.fig; }); commit(); }));
/* ---------- body shape sliders ---------- */
// Every shape slider works the same way: pin the ink to its triangles when the drag
// starts, reshape live, and record one undo step when the finger lifts.
let shapeSlide = null;
function bindShape(r, set) {
  r.addEventListener('input', () => { if (!shapeSlide) { slideStart(); shapeSlide = anchorsNow(); } set(+r.value / 100); applyShape(); applyAnchors(shapeSlide); syncDecals(); if (state.tattoos.length >= 20) markTried('sliderQuick'); });
  r.addEventListener('change', () => { shapeSlide = null; if (!slideEnd(r)) { commit(); slideSettle(); } });
}
bindShape($('#rMuscle'), (v) => { state.muscle = v; markTried('definition'); if (poseView.active) markTried('posedShape'); refreshMeasures(); });
bindShape($('#rWeight'), (v) => { state.weight = v; if (poseView.active) markTried('posedShape'); refreshMeasures(); });
/* ---------- your own skin tone ---------- */
function skinFromSliders() {
  markTried('skin-tone');
  if (!skinSlide) { slideStart(); skinSlide = true; }
  state.skinHex = toneColour(+$('#rSkinDepth').value / 100, +$('#rSkinWarm').value / 100);
  skinMat.color.set(state.skinHex); needsRender = true;
  const b = $('#skinOwnBtn'); if (b) { b.style.background = state.skinHex; b.classList.add('on', 'set'); }
  document.querySelectorAll('#skins .sw:not(.own)').forEach((x) => x.classList.remove('on'));
}
for (const id of ['#rSkinDepth', '#rSkinWarm']) {
  $(id).addEventListener('input', skinFromSliders);
  $(id).addEventListener('change', () => { skinSlide = false; if (!slideEnd($(id))) { save(); refreshUndo(); slideSettle(); } });
}
// Match a photo: open it full screen, tap the skin, keep the middle colour of a small disc.
let skinPhoto = null;
$('#skinPhotoBtn').addEventListener('click', () => $('#skinPhotoFile').click());
$('#skinPhotoFile').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const url = URL.createObjectURL(f);
  try {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That photo could not be opened.')); i.src = url; });
    const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
    skinPhoto = { url, w: c.width, h: c.height, px: g.getImageData(0, 0, c.width, c.height).data, hex: null };
    $('#spImg').src = url; $('#spRing').hidden = true; $('#spSwatch').style.background = 'transparent';
    $('#spMsg').textContent = 'No spot picked yet.'; $('#spUse').disabled = true; $('#skinPick').hidden = false;
  } catch (err) { URL.revokeObjectURL(url); toast(plainWhy(err, 'That picture could not be opened.')); }
});
function closeSkinPick() { $('#skinPick').hidden = true; if (skinPhoto) URL.revokeObjectURL(skinPhoto.url); skinPhoto = null; $('#spImg').removeAttribute('src'); }
$('#skinPick').addEventListener('pointerdown', (e) => {
  if (!skinPhoto || e.target.closest('#spBar,#spTop')) return;
  const r = $('#spImg').getBoundingClientRect(), k = Math.min(r.width / skinPhoto.w, r.height / skinPhoto.h);
  const ox = r.left + (r.width - skinPhoto.w * k) / 2, oy = r.top + (r.height - skinPhoto.h * k) / 2;
  const x = (e.clientX - ox) / k, y = (e.clientY - oy) / k;
  if (x < 0 || y < 0 || x >= skinPhoto.w || y >= skinPhoto.h) return;
  const hex = sampleSkin(skinPhoto.px, skinPhoto.w, skinPhoto.h, x, y, Math.max(4, 0.012 * Math.max(skinPhoto.w, skinPhoto.h)));
  const ring = $('#spRing'); ring.hidden = false; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px';
  const why = hex ? skinCheck(hex) : 'Tap on the photo.';
  skinPhoto.hex = why ? null : hex; ring.style.background = hex || 'transparent'; $('#spSwatch').style.background = hex || 'transparent';
  $('#spMsg').textContent = why || 'This is the tone you tapped. Tap another spot to try again.'; $('#spUse').disabled = !!why;
});
$('#spCancel').addEventListener('click', closeSkinPick);
$('#spUse').addEventListener('click', () => {
  if (!skinPhoto?.hex) return;
  markTried('skin-tone'); snapshot(); state.skinHex = skinPhoto.hex; skinOwnOpen = true; skinMat.color.set(state.skinHex); needsRender = true;
  closeSkinPick(); renderBody(); save(); refreshUndo();
  toast('Your skin tone now matches the photo.', 'Undo', undo);
});
const fitEls = {}; const fitGroupEls = [];
/* ---------- real measurements beside the body sliders ---------- */
// Each slider that changes something a tape can measure shows it in inches, live as it moves.
// Tap the number to type your own (inches, or cm): the slider is searched until the body measures
// that, and every number typed before is matched again, since a longer shin makes the rest of the
// body a little smaller to keep the height. Typed numbers are kept in state.measured.
const MEASURE_OF = Object.fromEntries(MEASURES.map((m) => [m.key, m]));
const measureEls = {}; let measured = {}, measureTimer = 0, liveKey = null, liveRaf = 0, measureBusy = false;
function measureNow(keys, st = state) {
  const { positions, joints } = shapeWithJoints(st), so = scanOffsets(st);
  if (so) for (let i = 0; i < COUNTS.body * 3; i++) positions[i] += so[i]; // the tape goes round the scan
  const r = measureBody(positions, joints, INDEX, COUNTS.body, keys), out = {};
  for (const k of Object.keys(r)) out[k] = unitsToInches(r[k], st.heightCm || 175);
  return out;
}
const typedText = (v) => `${Math.abs(v * 10 - Math.round(v * 10)) > 0.01 ? +v.toFixed(2) : v.toFixed(1)} in`;
function showMeasures() {
  const want = state.measured || {}; let off = 0;
  for (const [k, e] of Object.entries(measureEls)) {
    if (e.editing || (measureBusy && e.val.dataset.busy)) continue;
    const v = measured[k], set = want[k] != null, drift = set && v != null && Math.abs(v - want[k]) > 0.15;
    // a number you typed reads as you typed it (13.75 in) while the body measures within a tenth of it
    e.val.textContent = set && !drift && Math.abs(v - want[k]) <= 0.1 ? typedText(want[k]) : v != null ? inchText(v) : '—';
    e.val.classList.toggle('set', set && !drift); e.val.classList.toggle('drift', drift);
    e.val.title = set ? `You measured ${inchText(want[k])}` : '';
    if (drift && fitEls[k] && !fitEls[k].row.hidden) off++;
  }
  const again = $('#measureAgain'); if (again) { again.hidden = !off || measureBusy; again.textContent = off === 1 ? 'Match my measurement again' : `Match my ${off} measurements again`; }
}
// Every tape on the body, kept for the shape it was measured on: opening Body measured them all again
// each time, about a tenth of a second (2026-11-24), though the body had not changed. A change of
// shape, height or a scan measures again. A copy is handed out, since a live slider writes into it.
let measuredFor = null; let measureAllRuns = 0;
function measureAll() {
  const so = scanOffsets(state), key = shapeSig(state) + '|' + (state.heightCm || 175);
  if (!measuredFor || measuredFor.key !== key || measuredFor.so !== so) { measureAllRuns++; measuredFor = { key, so, val: measureNow(null) }; }
  return { ...measuredFor.val };
}
function refreshMeasures(now) {
  clearTimeout(measureTimer);
  const run = () => { if ($('#bodyPop').hidden) return; try { measured = measureAll(); } catch (_) { measured = {}; } showMeasures(); };
  if (now) run(); else measureTimer = setTimeout(run, 140);
}
function liveMeasure(key) {
  liveKey = key; if (liveRaf) return;
  liveRaf = requestAnimationFrame(() => { liveRaf = 0; try { Object.assign(measured, measureNow([liveKey])); } catch (_) {} showMeasures(); });
}
// Typing a measurement: our own number pad (num-pad.js), never the iPad keyboard, which pushed the
// fixed layout off the screen (2026-11-19). The box being typed is ringed and kept in view;
// Next moves to the next measurement in the panel, and every typed number is matched together.
let padOpen = null;
function closePad() { if (!padOpen) return; const p = padOpen; padOpen = null; p.close(); for (const x of Object.values(measureEls)) { x.val.classList.remove('typing'); x.hint.hidden = true; x.editing = false; } $('#hText').classList.remove('typing'); showMeasures(); }
function placePad(n) {
  const f = freeArea(), w = Math.min(340, Math.max(260, f.right - f.left - 24));
  n.style.width = `${w}px`; n.style.left = `${Math.round(Math.max(8, (f.left + f.right) / 2 - w / 2))}px`;
  n.style.bottom = `${Math.max(12, innerHeight - f.bottom + 4)}px`;
}
function measureOrder() { return Object.keys(measureEls).filter((k) => fitEls[k] && !fitEls[k].row.hidden && fitGroupEls.some((G) => !G.d.hidden && G.g.items.some((i) => i.key === k))); }
function editMeasure(key, typed = null) {
  const e = measureEls[key]; if (!e || measureBusy) return;
  closePad();
  const G = fitGroupEls.find((x) => x.g.items.some((i) => i.key === key)); if (G) G.d.open = true;
  const order = measureOrder(), at = order.indexOf(key), nextKey = at >= 0 && at < order.length - 1 ? order[at + 1] : null;
  const pending = typed || {}, cur = pending[key] ?? (state.measured && state.measured[key]) ?? measured[key];
  for (const x of Object.values(measureEls)) x.val.classList.remove('typing');
  e.val.classList.add('typing'); e.hint.hidden = false; e.editing = true;
  requestAnimationFrame(() => e.val.closest('.lbl').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  const stop = () => { e.val.classList.remove('typing'); e.hint.hidden = true; e.editing = false; padOpen = null; };
  const take = (v) => {
    if (v == null) return true;
    if (!(v > 0.5 && v < 120)) { toast('Type a number of inches, like 14.5, or switch to cm.'); return false; }
    pending[key] = Math.round(v * 100) / 100; return true;
  };
  const apply = () => { if (Object.keys(pending).length) applyMeasures({ ...(state.measured || {}), ...pending }, Object.keys(pending).pop()); else showMeasures(); };
  padOpen = openPad({
    title: e.m.label, hint: `Tape ${e.m.how}.`, inches: cur, host: $('#viewport'), place: placePad,
    onDone: (v) => { stop(); if (!take(v)) { editMeasure(key, pending); return; } apply(); },
    onNext: nextKey ? (v) => { stop(); if (!take(v)) { editMeasure(key, pending); return; } editMeasure(nextKey, pending); } : null,
    onCancel: () => { stop(); apply(); }, // numbers already confirmed with Next still count
  });
  padOpen.el.id = 'measurePad'; markTried('numberPad');
}
// Search the sliders for the typed numbers (all of them, the one just typed first).
function applyMeasures(targets, first) {
  const vis = new Set(FIT_GROUPS.filter((g) => fitVisible(g.when, state.figure)).flatMap((g) => g.items).filter((i) => fitVisible(i.when, state.figure)).map((i) => i.key));
  const use = {}; for (const k of Object.keys(targets)) if (vis.has(k) && MEASURE_OF[k]) use[k] = targets[k];
  if (!Object.keys(use).length) return;
  measureBusy = true; const e = first && measureEls[first]; if (e) { e.val.textContent = 'Matching…'; e.val.dataset.busy = '1'; } showMeasures();
  setTimeout(() => {
    let res;
    try { res = matchMeasurements(state.fit || {}, use, (fit, k) => { const r = measureNow([k], { ...state, fit }); return r[k] ?? null; }, { first }); }
    catch (_) { res = null; } finally { if (e) delete e.val.dataset.busy; }
    if (!res) { measureBusy = false; refreshMeasures(true); toast('That measurement could not be matched.'); return; }
    measureBusy = false; snapshot();
    reshape(() => { state.fit = res.fit; state.measured = use; });
    markTried('bodyTypeIn'); commit(); refreshMeasures(true);
    const miss = res.misses.find((x) => x.key === first) || res.misses[0];
    if (miss) {
      const m = MEASURE_OF[miss.key], more = miss.target > miss.got;
      const why = m.kind === 'round' ? (more ? 'More Muscle or Weight makes it bigger.' : 'Less Muscle or Weight makes it smaller.') : 'Height changes every length.';
      toast(`${m.label} goes ${more ? 'up to' : 'down to'} ${inchText(more ? miss.hi : miss.lo)} on this body. ${why}`, 'Undo', undo, 8000);
    } else if (first) toast(`${MEASURE_OF[first].label} now measures ${typedText(use[first])}.`, 'Undo', undo);
  }, 30);
}
function editHeight() {
  const b = $('#hText'); closePad();
  b.classList.add('typing');
  padOpen = openPad({
    title: 'Height', hint: 'Bare feet, against a wall.', inches: (state.heightCm || 175) / 2.54, units: ['ft', 'cm'], host: $('#viewport'), place: placePad,
    onDone: (inches) => {
      b.classList.remove('typing'); padOpen = null; if (inches == null) return;
      const cm = inches * 2.54;
      if (!(cm >= 120 && cm <= 230)) { toast(`Type your height like 5' 10" or 178 cm.`); return; }
      if (cm < 150 || cm > 205) toast('Height goes from 4 ft 11 in to 6 ft 9 in, so it is set to the nearest end.');
      snapshot(); heightSlide = null; setHeightCm(cm); markTried('heightExact'); commit();
      if (state.measured && Object.keys(state.measured).length) applyMeasures(state.measured, null);
    },
    onCancel: () => { b.classList.remove('typing'); padOpen = null; },
  });
  padOpen.el.id = 'measurePad';
}
(function buildFitUI() {
  const host = $('#fitGroups');
  for (const g of FIT_GROUPS) {
    const grp = el('div', { class: 'grp' }), mark = el('i');
    for (const it of g.items) {
      const s = el('ink-slider', { min: -100, max: 100, 'aria-label': it.label });
      const m = MEASURE_OF[it.key];
      let row;
      if (m) {
        const val = el('button', { class: 'mval', type: 'button', 'data-m': it.key, 'aria-label': `${m.label}: type your own measurement`, onclick: () => editMeasure(it.key) });
        const hint = el('span', { class: 'mhint', hidden: true, text: `Tape ${m.how}. Inches, or add cm.` });
        row = el('div', { class: 'lbl' }, it.label, el('div', { class: 'mrow' }, s, val), hint);
        measureEls[it.key] = { val, hint, m };
      } else row = el('div', { class: 'lbl' }, it.label, s);
      bindShape(s, (v) => {
        state.fit = state.fit || {}; if (v) state.fit[it.key] = v; else delete state.fit[it.key];
        if (state.measured && state.measured[it.key] != null) { delete state.measured[it.key]; if (!Object.keys(state.measured).length) delete state.measured; }
        if (m) { liveMeasure(it.key); markTried(['foreArmSize', 'wristSize', 'ankleSize'].includes(it.key) ? 'bodyGirth' : 'bodyInches'); }
        if (it.key === 'collarbones') markTried('collarbones');
      });
      grp.append(row); fitEls[it.key] = { s, row, when: it.when };
    }
    const d = el('details', {}, el('summary', {}, el('span', { text: g.title }), mark), grp);
    fitGroupEls.push({ g, d, mark }); host.append(d);
  }
})();
function syncFitUI() {
  const fit = state.fit || {};
  for (const G of fitGroupEls) {
    let changed = 0, shown = 0;
    for (const it of G.g.items) {
      const e = fitEls[it.key], vis = fitVisible(it.when, state.figure);
      e.row.hidden = !vis; e.s.value = Math.round((fit[it.key] || 0) * 100);
      if (vis) { shown++; if (fit[it.key]) changed++; }
    }
    G.d.hidden = !shown || !fitVisible(G.g.when, state.figure);
    G.mark.textContent = changed ? `${changed} changed` : '';
  }
  if (!shapeSlide) refreshMeasures();
}
$('#fitReset').addEventListener('click', () => { if (!Object.values(state.fit || {}).some((v) => v) && (state.muscle ?? 0.5) === 0.5 && (state.weight ?? 0.5) === 0.5 && !state.measured) { toast('The body shape is already standard.'); return; } /* nothing to reset: no step, Redo kept (QA batch 81) */ snapshot(); reshape(() => { state.fit = {}; state.muscle = 0.5; state.weight = 0.5; delete state.measured; }); commit(); toast('Body shape back to standard', 'Undo', undo); });
$('#measureAgain').addEventListener('click', () => { if (state.measured) applyMeasures(state.measured, null); });
$('#hText').addEventListener('click', editHeight);
// Measure me: a tape measurement a screen (measure-me.js), then the body fitted to all of them in one
// undo step, with what you measured beside what the model now measures.
let measureMe = null;
function fitVisibleKey(k) { return FIT_GROUPS.some((g) => fitVisible(g.when, state.figure) && g.items.some((i) => i.key === k && fitVisible(i.when, state.figure))); }
function openMeasureMe() {
  closePad(); toggle('#bodyPop', false);
  const host = $('#mmHost'); host.replaceChildren();
  const values = { ...(state.measured || {}) }; if (state.heightCm) values.height = state.heightCm / 2.54;
  measureMe = createMeasureMe(host, {
    steps: measureSteps(fitVisibleKey), values, toast,
    read: (k) => { try { return k === 'height' ? (state.heightCm || 175) / 2.54 : measureNow([k])[k] ?? null; } catch (_) { return null; } },
    fit: async (v) => {
      snapshot();
      if (v.height) { const cm = Math.max(150, Math.min(205, v.height * 2.54)); heightSlide = null; setHeightCm(cm); }
      const targets = { ...v }; delete targets.height;
      const use = {}; for (const k of Object.keys(targets)) if (MEASURE_OF[k] && fitVisibleKey(k)) use[k] = targets[k];
      let res = { fit: state.fit || {}, misses: [] };
      if (Object.keys(use).length) res = matchMeasurements(state.fit || {}, use, (fit, k) => { const r = measureNow([k], { ...state, fit }); return r[k] ?? null; });
      reshape(() => { state.fit = res.fit; if (Object.keys(use).length) state.measured = use; else delete state.measured; });
      commit(); markTried('measureMe'); syncFitUI();
      const now = Object.keys(use).length ? measureNow(Object.keys(use)) : {}, rows = [];
      if (v.height) { const got = (state.heightCm || 175) / 2.54; rows.push({ key: 'height', label: 'Height', target: v.height, got, reached: Math.abs(got - v.height) < 0.2, lo: 150 / 2.54, hi: 205 / 2.54 }); }
      for (const k of Object.keys(use)) { const miss = res.misses.find((x) => x.key === k), got = now[k]; rows.push({ key: k, label: MEASURE_OF[k].label, target: use[k], got, reached: got != null && Math.abs(got - use[k]) <= 0.15, lo: miss && miss.lo, hi: miss && miss.hi }); }
      return rows;
    },
    onClose: () => closeMeasureMe(),
    quiet: () => shown($('#findPop')), // Find opened over Measure me keeps the keys (QA batch 66)
  });
  toggle('#measureMe', true);
}
function closeMeasureMe() { if (measureMe) { measureMe.close(); measureMe = null; } toggle('#measureMe', false); }
$('#measureMeBtn').addEventListener('click', openMeasureMe);
/* ---------- a 3D scan of me ---------- */
// Body > Bring in a 3D scan of me: a GLB, OBJ or USDZ from Scaniverse, Polycam or the like
// (scan-load.js). The body keeps its own mesh and is moved onto the scan's surface (scan-fit.js,
// in a worker so the screen stays smooth), with the sliders moved as near as they go too, so
// tattoos, poses, wraps, measurements and every export work on it. One undo step. The fitted
// shape is kept on this device only (scan-store.js); the file itself is never kept.
const SCAN_SHOW = ['chest', 'waist', 'hips', 'upperArmSize', 'thighSize', 'calfSize'];
let scanJob = null, scanLast = null, scanUndoAt = null;
function scanButtons() {
  const has = !!scanSaved, active = !!scanOffsets(), off = has && scanSaved.on === false;
  $('#scanBtn').textContent = scanJob ? 'Fitting your scan…' : has ? 'Bring in another scan' : 'Bring in a 3D scan of me';
  $('#scanBtn').disabled = !!scanJob;
  $('#scanRow').hidden = !has; $('#scanShow').textContent = off ? 'Show my scan' : 'Hide my scan'; $('#scanShow').setAttribute('aria-pressed', String(!off));
  $('#scanPaused').hidden = $('#scanBack').hidden = !has || off || active;
}
function scanSheet(msg, f = null, err = false) {
  toggle('#scanSheet', true); $('#scanMsg').textContent = msg;
  $('.scan-busy').classList.toggle('err', err); $('#scanSub').hidden = err;
  $('#scanCancel').textContent = err ? 'Close' : 'Cancel';
  if (f != null) { $('#scanProg').style.width = `${Math.round(f * 100)}%`; $('.scan-prog').setAttribute('aria-valuenow', String(Math.round(f * 100))); }
}
function fitInWorker(scan, st, turn) {
  return new Promise((res, rej) => {
    const w = new Worker(new URL('./scan-worker.js', import.meta.url), { type: 'module' });
    scanJob = { stop: () => { w.terminate(); rej(new Error('stopped')); } };
    w.onmessage = (e) => { const d = e.data; if (d.progress != null) scanSheet('Fitting the body to your scan…', 0.08 + d.progress * 0.92); else { w.terminate(); if (d.error) rej(new Error(d.error)); else res(d.done); } };
    w.onerror = (e) => { w.terminate(); rej(new Error(e.message || 'The fit stopped')); };
    w.postMessage({ pts: scan.pts, nrm: scan.nrm, state: st, turn });
  });
}
async function bringScan(file, { turn = null, scan = null } = {}) {
  if (scanJob) return;
  toggle('#bodyPop', false); toggle('#scanHow', false); toggle('#scanBar', false); closePad();
  scanJob = { stop: () => {} }; scanButtons(); scanSheet('Reading your scan…', 0.02);
  try {
    if (!scan) { const { readScan } = await import('./scan-load.js'); scan = await readScan(file); }
    if (!scanJob) return; // cancelled while reading
    scanLast = { name: file.name, scan };
    scanSheet('Fitting the body to your scan…', 0.08);
    const st = { figure: state.figure, muscle: state.muscle ?? 0.5, weight: state.weight ?? 0.5, fit: { ...(state.fit || {}) } };
    const res = await fitInWorker(scan, st, turn);
    scanJob = null; toggle('#scanSheet', false);
    if (!(res.coverage > 0.5)) { scanSheet('That scan does not look like a whole body standing up. Scan from head to feet, standing, and try again.', null, true); scanButtons(); return; }
    useScan(res, st, file.name, !!turn);
  } catch (err) {
    const stopped = err && err.message === 'stopped'; scanJob = null; scanButtons();
    if (stopped) { toggle('#scanSheet', false); return; }
    scanSheet(plainWhy(err, 'That scan could not be fitted. Try exporting it again as GLB.'), null, true);
  }
}
function useScan(res, st, name, turned) {
  const shape = { figure: st.figure, muscle: st.muscle, weight: st.weight, fit: res.fit };
  const tape = state.measured ? { ...state.measured } : (scanSaved && scanSaved.tape) || null;
  scanSaved = { v: 1, name, at: Date.now(), shape: shapeOf(shape), state: shape, off: res.off, align: res.align, stance: res.stance, measures: res.measures, quality: res.quality, coverage: res.coverage, tape, on: true };
  snapshot(); scanUndoAt = undoStack.length - 1;
  reshape(() => { state.fit = res.fit; delete state.measured; });
  // the file's own height when it is a person's (most apps save metres)
  const inches = scanHeightInches(res.align.tall), cm = inches && inches * 2.54;
  if (cm >= 150 && cm <= 205 && Math.abs(cm - (state.heightCm || 175)) > 0.5) { heightSlide = null; setHeightCm(cm); }
  commit(); markTried('bodyScan'); scanButtons(); syncFitUI();
  scanWrite(scanSaved).then((ok) => { if (!ok) toast('Your scan is on the body, but this device could not keep it for next time.'); });
  if (!viewLocked) fullBody(0);
  openScanBar(turned);
}
function scanMeasureText() {
  const s = scanSaved; if (!s) return [];
  const k = (state.heightCm || 175) / 175;
  return SCAN_SHOW.filter((key) => s.measures[key] != null && fitVisibleKey(key)).map((key) => ({ key, label: MEASURE_OF[key].label, v: s.measures[key] * k, tape: s.tape && s.tape[key] }));
}
function openScanBar(turned) {
  const s = scanSaved; if (!s) return;
  const mm = Math.max(1, Math.round(s.quality.median * ((state.heightCm || 175) / 175) * 1000));
  $('#scanText').textContent = `${turned ? 'Turned round. ' : ''}Your scan is on the body, within about ${mm} mm over most of the skin.`;
  $('#scanMeas').replaceChildren(...scanMeasureText().map((r) => el('span', { 'data-key': r.key }, `${r.label} `, el('b', { text: inchText(r.v) }), r.tape ? `, tape ${typedText(r.tape)}` : '')));
  const hIn = (state.heightCm || 175) / 2.54, ft = Math.floor(Math.round(hIn) / 12);
  $('#scanHeight').textContent = `Height ${ft}′ ${Math.round(hIn) - ft * 12}″`;
  toggle('#scanBar', true);
}
function scanHeightEdit() {
  closePad();
  padOpen = openPad({
    title: 'Height', hint: 'Your real height sets the scan’s real size.', inches: (state.heightCm || 175) / 2.54, units: ['ft', 'cm'], host: $('#viewport'), place: placePad,
    onDone: (inches) => {
      padOpen = null; if (inches == null) return;
      const cm = inches * 2.54; if (!(cm >= 120 && cm <= 230)) { toast(`Type your height like 5' 10" or 178 cm.`); return; }
      snapshot(); heightSlide = null; setHeightCm(cm); markTried('heightExact'); commit(); openScanBar(false);
    },
    onCancel: () => { padOpen = null; },
  });
  padOpen.el.id = 'measurePad';
}
$('#scanBtn').addEventListener('click', () => $('#scanFile').click());
$('#scanHowBtn').addEventListener('click', () => { toggle('#bodyPop', false); toggle('#scanHow', true); });
$('#scanHowPick').addEventListener('click', () => $('#scanFile').click());
$('#scanFile').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) bringScan(f); });
$('#scanCancel').addEventListener('click', () => { const j = scanJob; scanJob = null; if (j) j.stop(); toggle('#scanSheet', false); scanButtons(); });
$('#scanDone').addEventListener('click', () => { closePad(); toggle('#scanBar', false); });
$('#scanHeight').addEventListener('click', scanHeightEdit);
$('#scanTurn').addEventListener('click', () => {
  if (!scanSaved || !scanLast) { toast('Bring the scan in again to turn it.'); return; }
  const R = mul3(turnY(Math.PI), scanSaved.align.R), back = scanUndoAt != null ? undoStack[scanUndoAt] : null;
  if (back) { undoStack.length = scanUndoAt; restore(back); refreshUndo(); }
  bringScan({ name: scanLast.name }, { turn: R, scan: scanLast.scan });
});
$('#scanShow').addEventListener('click', () => {
  if (!scanSaved) return; scanSaved.on = scanSaved.on === false; scanWrite(scanSaved);
  reshape(() => {}); commit(); scanButtons();
});
$('#scanBack').addEventListener('click', () => {
  if (!scanSaved) return; const sh = scanSaved.state;
  snapshot(); reshape(() => { state.figure = sh.figure; state.muscle = sh.muscle; state.weight = sh.weight; state.fit = { ...sh.fit }; delete state.measured; }); commit(); scanButtons(); syncFitUI();
  toast('Your scan is back on the body.', 'Undo', undo);
});
$('#scanRemove').addEventListener('click', () => {
  if (!scanSaved) return; scanSaved = null; scanLast = null; scanWrite(null);
  reshape(() => {}); commit(); scanButtons(); toggle('#scanBar', false);
  toast('Your scan is off this device. The body keeps the sliders it gave.');
});
$('#mmClose').addEventListener('click', closeMeasureMe);
// Keep browser/page zoom separate from the 3D camera. Single-finger panel
// scrolling is allowed; pinching panels must not zoom the entire app off-screen.
// A panel of its own marks its scrolling parts with data-scroll (the measured wrap does).
// A one-finger (or Pencil) touch that starts on a button is left alone, so the jitter of
// a tap never turns into a cancelled click; the page itself cannot scroll anyway.
document.addEventListener('touchmove', (e) => {
  if (e.touches.length === 1 && controlAt(e.target)) return;
  if (e.touches.length > 1 || !(e.target instanceof Element) || !e.target.closest('.pop,.modal,#sheet,[aria-modal=true],[data-scroll],textarea')) e.preventDefault();
}, { passive: false });
installPenTap();
for (const name of ['gesturestart', 'gesturechange']) document.addEventListener(name, (e) => e.preventDefault(), { passive: false });
// iOS can still change its visual viewport (keyboard, accessibility/page zoom,
// browser chrome). Fit the whole studio to that visible rectangle rather than
// assuming fixed controls at layout-viewport corners are still reachable.
if (window.visualViewport) {
  const vv = window.visualViewport, viewport = $('#viewport');
  const onVV = () => {
    const scale = vv.scale || 1;
    viewport.style.width = `${vv.width * scale}px`;
    viewport.style.height = `${vv.height * scale}px`;
    viewport.style.transform = `translate(${vv.offsetLeft}px, ${vv.offsetTop}px) scale(${1 / scale})`;
    document.documentElement.style.setProperty('--kb', '0px');
  };
  const onVVLater = () => { onVV(); requestAnimationFrame(placeChrome); };
  vv.addEventListener('resize', onVVLater); vv.addEventListener('scroll', onVVLater); onVV();
}
// An installed copy picks up a new build as soon as its service worker takes over.
// A new version arrives in the background (service worker autoUpdate). Never reload
// under Jake's hands: before he has touched anything it reloads straight away, after
// that it waits until the app leaves the screen or he taps Reload, and it always
// finishes writing the save first.
// Nor while a workspace is open whose work is not in the project yet (Clean up keeps its edits
// to itself until Done, and so do the other full-screen tools), while a finger is on the body,
// or while the iPad's photo or file chooser is up: picking a picture sends the app to the
// background, and a reload then would lose the picture and everything round it (2026-11-25,
// Jake: "the whole entire web page will like suddenly reload ... in the cleanup mode").
let touchedSinceBoot = false, updateReady = false, pickingFileAt = 0;
window.addEventListener('pointerdown', () => { touchedSinceBoot = true; }, { capture: true, passive: true });
// The photo chooser is where an iPad short of memory most often closes the page (it reads and shows the
// photos in it while the page waits behind), so the save is written before it opens and what is only
// kept to be quick is given back.
document.addEventListener('click', (e) => { if (e.target instanceof Element && e.target.closest('input[type=file]')) { pickingFileAt = Date.now(); if (dirty || saveTimer) flushSave(); warpSrcCache.clear(); inkPixels = new WeakMap(); } }, true);
for (const ev of ['change', 'cancel']) document.addEventListener(ev, (e) => { if (e.target instanceof Element && e.target.matches('input[type=file]')) pickingFileAt = 0; }, true);
const shown = (n) => !!n && n.isConnected && !n.hidden && n.getClientRects().length > 0;
// a dialog left in the page but hidden must not swallow the keys
function modalUp() { return [...document.querySelectorAll('[aria-modal=true]')].some(shown); }
function busyEditing() {
  if (gest || skinDraw || paint || Date.now() - pickingFileAt < 3 * 60 * 1000) return true;
  if ([...document.querySelectorAll('[aria-modal=true]')].some(shown)) return true;
  return ['#tryOn', '#wrapStudio', '#stencilSheet', '#measurePad', '#inkLook'].some((s) => shown(document.querySelector(s)));
}
async function reloadForUpdate() {
  if (busyEditing()) return; // asked again when he taps Reload or comes back after a long time away
  for (let i = 0; i < 100 && (saving || dirty); i++) { if (!saving) await flushSave(); else await new Promise((r) => setTimeout(r, 50)); }
  if (dirty || saving) return; // the save is failing: keep the page (and the work) rather than reload
  if (busyEditing()) return;
  noteHere('update');
  location.reload();
}
// Where he was in this tab (sessionStorage, never the project): the tattoo picked and the view. A page
// the iPad closed for memory opens again on the same tattoo and view, and says what happened, instead of
// looking like it refreshed at random and threw him back to the full body (2026-11-29). The save itself
// is already written about once a second while a finger moves a tattoo (saveAsYouGo).
const HERE_KEY = 'ia-here', CRASH_KEY = 'ia-crashes';
let leavingFor = '';
function noteHere(why) {
  if (why) leavingFor = why;
  try { sessionStorage.setItem(HERE_KEY, JSON.stringify({ at: Date.now(), sel: selectedId || null, cam: [cur.theta, cur.phi, cur.roll || 0, cur.r, cur.tx, cur.ty, cur.tz], why: leavingFor })); } catch { /* private mode: nothing to pick up */ }
}
addEventListener('pagehide', () => noteHere(leavingFor || 'closed'));
addEventListener('pageshow', () => { leavingFor = ''; });
setInterval(() => { if (booted && !document.hidden && !leavingFor) noteHere(''); }, 2000);
function pickUpWhereYouWere() {
  let h = null; try { h = JSON.parse(sessionStorage.getItem(HERE_KEY) || 'null'); } catch { h = null; }
  leavingFor = '';
  if (!h || !Number.isFinite(h.at) || Date.now() - h.at > 6 * 3600 * 1000 || (h.why && h.why !== 'update')) return; // a reload he made himself opens as it always has
  const t = h.sel ? state.tattoos.find((q) => q.id === h.sel) : null;
  if (!viewLocked && Array.isArray(h.cam) && h.cam.length === 7 && h.cam.every(Number.isFinite)) { const [theta, phi, roll, r, tx, ty, tz] = h.cam; Object.assign(goal, { theta, phi, roll, r, tx, ty, tz }); Object.assign(cur, goal); needsRender = true; }
  if (t) select(t.id, false);
  if (h.why === 'update') { toast('Ink It Through is on the newest version now. Everything is as you left it.'); return; }
  // closed without saying goodbye: the iPad ran it out of memory (or the browser itself was closed)
  try { const list = JSON.parse(localStorage.getItem(CRASH_KEY) || '[]'); list.push({ at: h.at, build: typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : '', layers: state.tattoos.length, showing: state.tattoos.filter((q) => !q.hidden).length }); localStorage.setItem(CRASH_KEY, JSON.stringify(list.slice(-20))); } catch { /* only a note */ }
  toast('Your browser closed the page, most likely to free memory. Your work is saved up to the last second' + (t ? `, and ${t.name || 'your tattoo'} is still picked.` : '.'), null, null, 8000);
}
let updateToastShown = false;
function offerUpdate() {
  if (updateToastShown || !updateReady) return;
  if (busyEditing()) { setTimeout(offerUpdate, 20000); return; } // ask once the workspace is closed
  updateToastShown = true;
  toast('A new version of Ink It Through is ready.', 'Reload', reloadForUpdate, 15000); // long enough to read and reach; leaving the screen applies it anyway
}
// Once he has started working, a new version never reloads the page by itself while he is in it, nor
// the moment it leaves the screen: on an iPad a swipe to the Dock, Control Centre, a notification or
// a Slide Over app hides the page for a second, and reloading then looked like the page refreshing at
// random (2026-11-29, Jake: "still just randomly refreshing while I'm trying to place a tattoo").
// It is put in place only after the app has been away for a quarter of an hour, when he comes back,
// before he touches anything; or at once on his tap of Reload; or in the first seconds after opening.
let awayForUpdate = 15 * 60 * 1000;
let hiddenAt = 0;
function onUpdateReady() {
  if (updateReady) return; updateReady = true;
  if (!touchedSinceBoot && !gest && performance.now() < 20000 && !document.hidden) { reloadForUpdate(); return; }
  offerUpdate();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  const away = hiddenAt ? Date.now() - hiddenAt : 0; hiddenAt = 0;
  if (updateReady && away >= awayForUpdate && !busyEditing()) reloadForUpdate();
});
// Behind Procreate or Photos the iPad closes the apps that hold the most memory first, so give
// back what is only kept to be quick and is made again when needed.
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; warpSrcCache.clear(); inkPixels = new WeakMap(); });
// The iPad can take the 3D view's graphics memory back when it runs short. Write the save at
// once, and when the view comes back draw it again and say why it blinked.
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); flushSave(); });
canvas.addEventListener('webglcontextrestored', () => { needsRender = true; toast('This device reset the 3D view to free memory. Nothing was lost.'); });
// After a new version is in place, a part of the app that loads only when first used may be
// gone from the server. Say so plainly instead of failing quietly, and reload only on a tap.
addEventListener('vite:preloadError', (e) => {
  e.preventDefault(); preloadFailAt = Date.now();
  toast('Ink It Through was updated while it was open. Reload to use this.', 'Reload', () => { updateReady = true; reloadForUpdate(); }, 12000);
});
if ('serviceWorker' in navigator) { const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) onUpdateReady(); }); }
const builtAt = (() => { try { return new Date(__BUILD_TIME__).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch { return ''; } })();
try { $('#buildStamp').textContent = 'This copy is from ' + builtAt + '. A newer one loads on its own.'; } catch {}
// Plan > Help says which copy is open and looks for a newer one on a tap, so a crash can be told
// apart from an old copy still being used (2026-11-29).
function versionWord(extra) { const w = $('#versionWord'); if (w) w.textContent = (builtAt ? 'This copy is from ' + builtAt + '. ' : '') + (extra || 'Tap to look for a newer one.'); }
versionWord();
$('#checkVersion').addEventListener('click', async () => {
  markTried('whichVersion');
  if (updateReady) { versionWord('A newer one is ready.'); toast('A newer version is ready.', 'Reload', reloadForUpdate, 15000); return; }
  if (!('serviceWorker' in navigator)) { versionWord('This is the version on the site.'); return; }
  versionWord('Looking for a newer one...');
  let r = null; try { r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (e) { r = null; }
  if (!r) { versionWord('Could not look just now. Try again in a moment.'); return; }
  await new Promise((res) => setTimeout(res, 1500));
  if (updateReady || r.installing || r.waiting) { versionWord('A newer one is loading.'); toast('A newer version is loading. It opens next time you leave the app, or tap Reload.', 'Reload', () => { updateReady = true; reloadForUpdate(); }, 15000); }
  else versionWord('This is the newest version.');
});
// Look for a new version whenever the app comes back to the screen and every 15 minutes while
// it is open. A home-screen app on the iPad is often only resumed, never loaded again, so the
// browser's own check (on loading the page) can leave it on an old version for days.
if ('serviceWorker' in navigator) {
  let lastCheck = 0;
  const checkForUpdate = () => { if (document.hidden || performance.now() - lastCheck < 60000) return; lastCheck = performance.now(); navigator.serviceWorker.getRegistration().then((r) => r && r.update()).catch(() => {}); };
  document.addEventListener('visibilitychange', checkForUpdate); addEventListener('focus', checkForUpdate); addEventListener('pageshow', checkForUpdate);
  setInterval(checkForUpdate, 15 * 60 * 1000);
}
$('#projectsBtn').addEventListener('click', () => {cancelGesture();toggle('#planMenu',true);});
// Report a problem (report.js): a mail the person reads and sends themselves, never sent by the app
let report = null;
function openReport() {
  if (!report) report = createReport({ el, toast, go: (href) => { markTried('report'); location.href = href; },
    facts: () => reportFacts({ built: builtAt, host: location.host + (PREVIEW ? ' (preview)' : ''), ua: navigator.userAgent, touch: navigator.maxTouchPoints, w: innerWidth, h: innerHeight, dpr: devicePixelRatio, home: navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, online: navigator.onLine }) });
  report.open();
}
$('#openReport').addEventListener('click', () => { toggle('#planMenu', false); openReport(); });
// Offline mode (2026-12-22, Jake: "I need an offline mode"; offline.js): the app is kept on the device by
// the service worker, the photo tools are fetched in the background, and Plan > On this device says
// how ready it is. Going offline says once that everything keeps working and saving here.
const offline = startOffline({ toast: (t) => toast(t), busy: () => busyEditing(), onWords: (w, s) => { const e = $('#offlineWord'); if (e) e.textContent = w; if (!s.online) markTried('offline'); } });
$('#offlineCard').addEventListener('click', () => {
  markTried('offline'); const s = offline.state();
  if (s.phase === 'ask' && s.online) { offline.getTools(); toast('Getting the photo tools ready. You can keep working.'); return; }
  if (s.core && s.phase !== 'ready' && s.phase !== 'getting' && s.online) offline.check();
  toast(!s.sw ? offline.words() : s.online
    ? 'With no internet, Ink It Through still opens here, and every tattoo, edit and save works and stays on this device. Your account, sending links and invites wait until you are back online.'
    : "You're offline now. Everything you do keeps saving on this device. Your account, sending links and invites wait until you're back online.", null, null, 9000);
});
$('#dblFull').addEventListener('click', () => { dblFull = !dblFull; try { localStorage.setItem('ia-dbl-full', dblFull ? 'on' : 'off'); } catch {} lastTap.t = 0; showDblFull(); markTried('dblFull'); toast(dblFull ? 'Double-tap empty space for the full body is on.' : 'Double-tap for the full body is off. Full body at the top still works.'); });
showDblFull();
function previewInput() {return {THREE,state:JSON.parse(JSON.stringify(state)),bodyGeometry:bodyGeo,bodyMaterial:skinMat,decals:state.tattoos.filter(t=>!t.hidden&&decals[t.id]&&decals[t.id].tex).map(t=>({geometry:decals[t.id].mesh.geometry,material:exportMaterial(t,'raw')}))};}
$('#openBodyTools').addEventListener('click',oneAtATime(async()=>{
  cancelGesture();toggle('#planMenu',false);let originalNotes=JSON.stringify({notes:state.notes,drawings:state.drawings});
  try {const {openBodyTools}=await import('./body-tools.js');await openBodyTools({...previewInput(),onSaveState:({notes,drawings})=>{
    if(JSON.stringify({notes:state.notes,drawings:state.drawings})!==originalNotes)throw new Error('Notes changed while this window was open. Close and reopen to keep both versions safe.');
    // Save with nothing changed (an empty list where the project has none counts as the same) takes no undo step (QA batch 90)
    const same=(a,b)=>JSON.stringify(a||[])===JSON.stringify(b||[]);
    if(same(notes,state.notes)&&same(drawings,state.drawings))return;
    snapshot();state.notes=notes;state.drawings=drawings;commit();originalNotes=JSON.stringify({notes:state.notes,drawings:state.drawings});
  }});}catch(e){toast(couldNot('open Pins and drawing',e));}
}));
$('#openPhotoFit').addEventListener('click',oneAtATime(async()=>{
 cancelGesture();toggle('#planMenu',false);const before=JSON.stringify(state);
 try{const {openPhotoFit}=await import('./photo-fit.js');await openPhotoFit({THREE,state:JSON.parse(before),bodyMaterial:skinMat,onApplyCopy:async params=>{
  if(JSON.stringify(state)!==before)throw new Error('The project changed. Reopen the fitting preview.');
  const proposed=cleanState({...state,figure:params.figure,muscle:params.muscle,weight:params.weight,heightCm:params.heightCm,fit:params.fit},k=>!!images[k]).state;
  const shelf=await openProjectShelf();try{await shelf.create(stepName(state.projectName||'My tattoos',' · before fitting'),{state,images:await usedData()});}finally{shelf.close();}
  if(JSON.stringify(state)!==before)throw new Error('The project changed. Its earlier copy is safely kept, but fitting was not applied.');
  snapshot();reshape(()=>{for(const k of ['figure','muscle','weight','heightCm','fit'])state[k]=proposed[k];});state.projectName=stepName(state.projectName||'My tattoos',' · fitted copy');if(account)account.unbind();commit();fullBody();toast('Fitted copy opened. The original is kept in Projects.');
 }});}catch(e){toast(couldNot('open Line up with your photos',e));}
}));
$('#openNotes').addEventListener('click',oneAtATime(async()=>{
  toggle('#planMenu',false);
  try {const {openBodyNotes}=await import('./body-notes.js');await openBodyNotes({getState:()=>state,change:changeStep});}
  catch(e){toast(couldNot('open Artist notes',e));}
}));
function projectGroupSurface(position,normal,tattoo) {
  const hit=skinHit(position,normal,.24,.12);if(!hit || hit.faceIndex==null)return null;
  const start=startTriangle(tattoo),target=hit.faceIndex,I=bodyGeo.index.array,P=bodyGeo.attributes.position.array,A=bodyAdjacency();
  const centre=tri=>{const p=[0,0,0];for(let k=0;k<3;k++)for(let j=0;j<3;j++)p[j]+=P[I[tri*3+k]*3+j]/3;return p;};
  const limit=Math.min(.3,Math.hypot(...position.map((v,i)=>v-tattoo.pos[i]))*3+.045);
  const best=new Float64Array(I.length/3);best.fill(Infinity);best[start]=0;const queue=[[start,0]];let found=false,guard=0;
  while(queue.length && guard++<8000){queue.sort((a,b)=>b[1]-a[1]);const [tri,cost]=queue.pop();if(cost!==best[tri])continue;if(tri===target){found=true;break;}const c=centre(tri);
    for(let k=0;k<3;k++){const next=A[tri*3+k];if(next<0)continue;const d=centre(next),value=cost+Math.hypot(...d.map((v,i)=>v-c[i]));if(value<=limit&&value<best[next]){best[next]=value;queue.push([next,value]);}}
  }
  return found?{pos:hit.point.toArray(),normal:hit.normal.clone().normalize().toArray()}:null;
}
async function transformSelection(options) {
  const {planGroupTransform}=await import('./group-transform.js');
  const result=planGroupTransform(state.tattoos,options.ids,options,projectGroupSurface);
  const stay=result.skippedIds.length?' Locked tattoos and ink already on you stay put.':'';
  if(!result.updates.length)return {message:'Tick a planned tattoo that is not locked. Locked tattoos and ink already on you stay put.'};
  // a press that leaves every piece where it was (already as small or as large as a tattoo goes) adds no Undo step (QA batch 102)
  const same=(a,b,e)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<e); // under a tenth of a millimetre: only the skin found again under it
  const moved=result.updates.filter((u)=>{const t=state.tattoos.find(x=>x.id===u.id);return t&&!(same(t.pos,u.pos,1e-4)&&same(t.normal,u.normal,1e-3)&&Math.abs(t.width-u.width)<1e-9&&Math.abs((t.rot||0)-(u.rot||0))<1e-9);});
  const one=result.updates.length===1?(state.tattoos.find(x=>x.id===result.updates[0].id)?.name||'The tattoo'):'';
  if(!moved.length){const how=options.scale<1?'as small':options.scale>1?'as large':'';return {message:(how?`${one||'They'} ${one?'is':'are'} already ${how} as a tattoo goes here.`:`${one||'They'} stayed where ${one?'it was':'they were'}.`)+stay};}
  snapshot();for(const update of result.updates){const t=state.tattoos.find(x=>x.id===update.id);if(t)Object.assign(t,update);}
  commit();const who=one||`${result.updates.length} tattoos`,verb=options.scale<1?'Made $ smaller':options.scale>1?'Made $ larger':options.rotation?'Turned $':'Moved $';
  return {message:verb.replace('$',who)+'.'+stay};
}
function placementProjection(position,normal,tattoo,{operation}={}) {
 if(operation!=='bodySymmetry')return projectGroupSurface(position,normal,tattoo);
 const n=new V3(...normal).normalize();ray.set(new V3(...position).addScaledVector(n,.04),n.clone().negate());ray.far=.08;
 try{const hit=ray.intersectObject(body,false)[0];if(!hit||hit.faceIndex==null)return null;return {pos:hit.point.toArray(),normal:hit.normal.clone().normalize().toArray()};}finally{ray.far=Infinity;}
}
function previewPlacement(plan){
 if(!plan)return null;
 const oldCur={...cur},oldGoal={...goal},oldGlide=glide,visibility=[],temporary=[];
 try{
  for(const t of plan.updates){const d=decals[t.id];if(d){visibility.push([d.mesh,d.mesh.visible],[d.outline,d.outline.visible]);d.mesh.visible=false;d.outline.visible=false;}}
  for(const t of [...plan.updates,...plan.additions]){
   const tex=inkTexture(t),geo=decalGeometry(t),mat=inkMaterial(tex);
   const mesh=new THREE.Mesh(geo,mat);mesh.renderOrder=200;scene.add(mesh);temporary.push({mesh,geo,mat,tex});
  }
  const target=[...plan.updates,...plan.additions][0];fullBody(Math.atan2(target.normal[0],target.normal[2]));Object.assign(cur,goal);applyCam();renderer.render(scene,camera);return {dataUrl:canvas.toDataURL('image/png')};
 }finally{for(const x of temporary){scene.remove(x.mesh);x.geo.dispose();x.mat.dispose();x.tex.dispose();}for(const [mesh,visible]of visibility)mesh.visible=visible;Object.assign(cur,oldCur);Object.assign(goal,oldGoal);glide=oldGlide;applyCam();needsRender=true;}
}
$('#openArtworkLibrary').addEventListener('click',oneAtATime(async()=>{
 toggle('#planMenu',false);cancelGesture();
 try{const {openArtworkLibrary}=await import('./artwork-library.js');await openArtworkLibrary({getState:()=>state,getImages:()=>images,onBoardsChange:async nextBoards=>{
  const {validateArtworkBoards}=await import('./artwork-boards.js');const boards=validateArtworkBoards(nextBoards),baseline=JSON.stringify(state);
  if(JSON.stringify(boards)===JSON.stringify(state.artworkBoards||[]))return false;// the same boards (a rename to its own name, artwork already on it): no save, no undo step, Redo kept (QA batch 91)
  await flushSave();while(saving)await new Promise(r=>setTimeout(r,20));
  if(JSON.stringify(state)!==baseline)throw new Error('Project changed while saving the board. Try again.');
  if(!store?.ok)throw new Error('Could not save on this device. Boards were not changed.');
  const next=structuredClone(state);next.artworkBoards=boards;const assets={};for(const k of imageKeysFor(next))if(images[k])assets[k]=images[k];
  await store.save(next,assets);snapshot();state=next;commit();
 },onPlace:async plan=>{
  if(!await loadImg(plan.outputKey))throw new Error('The picture could not be found. Nothing was placed.');
  if(state.tattoos.some(t=>t.id===plan.tattoo.id))throw new Error('That picture is already placed. Nothing was added.');
  const place=viewCenterSpot()||nextSlot();snapshot();state.artworks||={};if(plan.artwork)state.artworks[plan.artworkId]=plan.artwork;
  const tattoo={...plan.tattoo,pos:place.pos,normal:place.normal};state.tattoos.push(tattoo);selectedId=tattoo.id;commit();userFocus(tattoo);toast('Artwork placed as a new planned tattoo.','Undo',undo);
 }});}catch(e){toast(couldNot('open the Artwork library',e));}
}));
async function openDraftEditor(){
 toggle('#planMenu',false);cancelGesture();
 try{await flushSave();while(saving)await new Promise(r=>setTimeout(r,20));const {openPlacementDraft}=await import('./placement-draft.js');await openPlacementDraft({getState:()=>state,selectedId,preview:previewPlacement,onApply:async next=>{
  if(!store?.ok)throw new Error('Could not save on this device. Your changes are still here, and nothing was placed.');
  if(JSON.stringify(next)===JSON.stringify(state)){toast('Nothing changed. The tattoo is already like that.');return false;}// Save with nothing changed: no save, no undo step, Redo kept (QA batch 92)
  await flushSave();while(saving)await new Promise(r=>setTimeout(r,20));await store.save(next,usedImages());snapshot();state=next;commit();
 }});}catch(e){toast(couldNot('open Try exact numbers',e));}
}
$('#bDraft').addEventListener('click',oneAtATime(openDraftEditor));
// the same tattoo, give or take what the eye can't see: under 0.2 mm in place and 0.1 degree in facing, every other field equal
function sameSpot(a,b){if(!a||!b)return false;for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if((k==='pos'||k==='normal')&&Array.isArray(a[k])&&Array.isArray(b[k])&&a[k].length===3&&b[k].length===3){if(Math.hypot(a[k][0]-b[k][0],a[k][1]-b[k][1],a[k][2]-b[k][2])>(k==='pos'?2e-4:2e-3))return false;}else if(JSON.stringify(a[k])!==JSON.stringify(b[k]))return false;}return true;}
$('#openPlacement').addEventListener('click',oneAtATime(async()=>{
 toggle('#planMenu',false);cancelGesture();const baseline=JSON.stringify(state);
 try{const {openPlacementTools}=await import('./placement-tools.js');await openPlacementTools({getState:()=>state,selectedId,projectToSurface:placementProjection,onPreview:previewPlacement,onApply:plan=>{
  if(JSON.stringify(state)!==baseline)throw new Error('Project changed while tools were open. Reopen tools.');
  for(const t of plan.updates){const old=state.tattoos.find(x=>x.id===t.id);if(!old||old.locked||old.status==='existing')throw new Error('Selected piece is no longer editable.');}
  if(plan.additions.some(t=>state.tattoos.some(x=>x.id===t.id)))throw new Error('That copy is already on the body. Nothing was added.');
  if(!plan.additions.length&&plan.updates.every(u=>sameSpot(u,state.tattoos.find(x=>x.id===u.id)))){toast('Already lined up. Nothing changed.');return;}// a line-up that moves it under 0.2 mm: no undo step, Redo kept (QA batch 93)
  snapshot();for(const t of plan.updates)Object.assign(state.tattoos.find(x=>x.id===t.id),t);state.tattoos.push(...plan.additions);commit();toast('Placement applied.','Undo',undo);
 }});}catch(e){toast(couldNot('open Line up tattoos',e));}
}));
function openLayersSheet(ticked){toggle('#planMenu',false);markTried('layersSheet');openLayers({ticked:Array.isArray(ticked)?ticked:[],getState:()=>state,onTransform:transformSelection,getImages:()=>images,onSolo:ids=>{soloIds=ids?new Set(ids):null;syncDecals();},select:id=>select(id,true),change:changeStep});}
$('#openLayers').addEventListener('click',openLayersSheet);
// The Layers panel at the right: folded to a slim rail or open the full height of the screen
layersDock=createLayersDock({getState:()=>state,getImages:()=>images,selectedId:()=>selectedId,kinds:kindOff,
  pick:id=>{const t=state.tattoos.find(x=>x.id===id);if(!t)return;if(innerWidth>=700)markTried('layersRoom');if(t.id===selectedId){if(!viewLocked)focusTattoo(t);}else select(t.id,true);},
  adds:[$('#add'),$('#pasteArt'),$('#drawSkin'),$('#drawNew')],badges:t=>tatBadges(t),sheetShown:()=>!$('#sheet').hidden,
  change:changeStep,openSheet:openLayersSheet,onPaint:()=>openPaintPop(),openLook:id=>openInkLook(id),
  onStatus:()=>markTried('statusSwitch'),
  duplicate:id=>duplicateLayer(id),remove:ids=>removeLayers(ids),merge:ids=>mergeLayers(ids),
  rename:(id,name)=>{const t=state.tattoos.find(x=>x.id===id);if(!t||commentOnly)return;const v=tattooName(name);if(v===t.name){if(layersDock)layersDock.render();return;}snapshot();t.name=v;commit();}, // the same name once cut to 60 letters: no step (QA batch 96)
  move:(id,where)=>{if(commentOnly)return;const probe={groups:state.groups,tattoos:state.tattoos.map(t=>({id:t.id,group:t.group}))};if(!moveLine(structuredClone(probe),id,where))return;snapshot();moveLine(state,id,where);commit();markTried('layerReorder');},
  zoom:id=>{const t=state.tattoos.find(x=>x.id===id);if(!t)return;if(t.id!==selectedId)select(t.id,true);else if(!viewLocked)focusTattoo(t);},
  areaOf:t=>areaOfTattoo(t),frameFolder:gid=>frameFolder(gid),
  onSorted:r=>{if(!r||!r.moved){toast(r&&r.folders?'Every tattoo is already in the folder for where it sits.':'Nothing to sort yet.');return;}markTried('areaFolders');toast(`Sorted ${r.moved} ${r.moved===1?'tattoo':'tattoos'} into ${r.folders} ${r.folders===1?'folder':'folders'} by where ${r.moved===1?'it sits':'they sit'}. Tap a folder to see it on the body.`,'Undo',undo,5200);},
  onFolder:opened=>{if(opened)markTried('folderOpen');},onFolderSolo:()=>{markTried('folderOpen');{const t=sel();if(t&&t.hidden)select(null);}toast('Only this folder shows now. Show everything, or Undo, brings the rest back.','Undo',undo);},
  onSwipe:()=>markTried('layerSwipe'),onSwipeClosed:()=>markTried('swipeTapClose'),onPick:(n,mode)=>{if(mode)markTried('layerSelect');else if(n)markTried('layerSwipe');},onGroup:on=>{markTried('layerSelect');toast(on===false?'Taken out of the group.':'Grouped. The group shows as a folder at the top of Layers.');},
  onView:v=>{markTried('layerViews');const t=sel();if(t&&!viewShows(t))select(null);else{syncDecals();renderUI();}},
  onKinds:kind=>{markTried('hideKinds');const t=sel();if(t&&!viewShows(t))select(null);else{syncDecals();renderUI();}const n=state.tattoos.filter(x=>(x.status==='existing'?'existing':'planned')===kind).length;if(n)toast(kindWords(kind,kindOff[kind]),null,null,3200);},
  onOpen:open=>{if(open)markTried('layersDock');},
  onLayout:()=>{placeChrome();needsRender=true;}});
// the body is first framed before Layers takes its column, so frame it again in the room left of it
if(!viewLocked){fullBody(0);Object.assign(cur,goal);}
// Blend and colour for one tattoo: blend mode and colour changes, live on the body, one undo step a change
let lookRedo=null;
inkLook=createInkLook({get:()=>state.tattoos.find(x=>x.id===inkLookId)||null,
  live:fn=>{const t=state.tattoos.find(x=>x.id===inkLookId);if(!t)return;if(!lookSnap){lookRedo=redoStack.slice();snapshot();lookSnap=true;}lookDraft=t.id;fn(t);syncDecals();if(layersDock)layersDock.render();},
  done:()=>{const was=lookDraft;lookDraft=null;if(lookSnap){lookSnap=false;liftInline(state);/* the mode in use tapped again, or a drag taken back: no step, Redo kept (QA batch 83) */if(undoStack.length&&undoStack[undoStack.length-1]===JSON.stringify(state)){undoStack.pop();redoStack.length=0;if(lookRedo)redoStack.push(...lookRedo);lookRedo=null;refreshUndo();syncDecals();if(layersDock)layersDock.render();return;}lookRedo=null;commit();}else if(was)syncDecals();},
  onClose:()=>{inkLookId=null;renderSheetLook();needsRender=true;},
  onUse:k=>markTried(k==='blend'?'blendModes':k==='colour'?'inkColours':'blendModes')});
function openInkLook(id){const t=state.tattoos.find(x=>x.id===id);if(!t)return;closePanels();if(selectedId!==id)select(id,true);inkLookId=id;inkLook.open();renderSheetLook();}
// the panel follows the selected tattoo, like Procreate's layer settings, and closes with nothing selected
function followInkLook(){if(!inkLook||!inkLook.isOpen())return;const t=sel();if(!t){inkLook.close();return;}if(t.id!==inkLookId)inkLookId=t.id;inkLook.render();}
function renderSheetLook(){const b=$('#bLook'),t=sel();if(!b||!t)return;b.setAttribute('aria-expanded',String(!!(inkLook&&inkLook.isOpen())));b.title=describeLook(t);$('#bLookMode').textContent=hasLook(t)?describeLook(t):'';}
$('#bLook').addEventListener('click',()=>{const t=sel();if(!t)return;if(inkLook.isOpen())inkLook.close();else openInkLook(t.id);});
// Bend and warp: a grid on the tattoo on the skin, Distort for the corners, Arc to curve it; the shape
// is t.warp, live while a finger moves (small pictures), one undo step a drag or slider pull
let warpRedo=null;
warpPanel=createWarpPanel({get:()=>sel(),spot:warpSpot,jac:warpJac,vp:viewportBox,inches:inchesOf,
  joinView: (e) => {
    if (!pts.size && !warpPanel.dotType()) return false;
    if (gest?.type === 'pen' || warpPanel.dotType() === 'pen') return true;
    startPointer(e);
    fingerTaps.down(e);
    return true;
  },
  canChange:t=>!!t&&!cannotMove(t)&&!t.hidden,
  begin:()=>{warpRedo=redoStack.slice();snapshot();},end:()=>{liftInline(state);/* a pull that came to nothing (taken back for a scroll): no step, Redo kept (QA batch 83) */if(undoStack.length&&undoStack[undoStack.length-1]===JSON.stringify(state)){undoStack.pop();redoStack.length=0;if(warpRedo)redoStack.push(...warpRedo);warpRedo=null;refreshUndo();syncDecals();return;}warpRedo=null;commit();inkDirty=true;needsRender=true;/* and laid once more on the next frame, at full size, once every finger is off (QA batch on the pro tools: a read straight after a drag found the old ink) */},
  change:fn=>{const t=sel();if(!t)return;fn(t);inkDirty=true;needsRender=true;},
  draft:on=>{const t=sel();warpDraft=on&&t?t.id:null;if(!on)inkDirty=true;},
  used:(m,held)=>{markTried('warpInk');if(held)markTried('warpHeld');if(m==='liquify')markTried('liquifySkin');},
  onMode:m=>{if(m==='liquify'||m==='select')settleView();},
  onClose:()=>{warpDraft=null;heldCam=null;renderSheetWarp();syncDecals();}});
function openWarp(mode){const t=sel();if(!t||cannotMove(t)||t.hidden)return false;closePanels();cancelGesture();if(tapPlaceId){tapPlaceId=null;renderSheet();}const ok=warpPanel.open(mode);renderSheetWarp();syncDecals();if(ok&&!viewLocked){const a=warpSpot(t,0,0),b=warpSpot(t,1,1);if(!a||!b||Math.hypot(a.x-b.x,a.y-b.y)<260||!inSight(t)){const sp=viewSpot(t),z=shownSize(t);aimView(sp.pos,sp.normal,Math.max(z.width,z.width/z.aspect)*1.5+0.04);}}return ok;}
function renderSheetWarp(){const b=$('#bWarp'),t=sel();if(!b||!t)return;const w=warpOf(t);b.setAttribute('aria-pressed',String(!!(warpPanel&&warpPanel.isOpen())));b.classList.toggle('has-warp',!!w);b.disabled=!!t.hidden;b.title=w?describeWarp(w):'Bend and warp';}
$('#bWarp').addEventListener('click',()=>{if(warpPanel.isOpen())warpPanel.close();else openWarp();});
$('#openUnplaced').addEventListener('click',()=>{
 toggle('#planMenu',false);const host=el('section',{class:'scrim',role:'dialog','aria-modal':'true','aria-label':'Saved artwork to place'});host.style.zIndex=10000;const panel=el('div',{class:'modal glass'},el('h2',{text:'Saved artwork to place'}),el('p',{text:'These pieces had no spot on the body in the old Ink Atlas. Tap one to put it in the middle of the view, then move it where you want it.'}));
 for(const record of state.unplacedTattoos||[])panel.append(el('button',{class:'card',text:'Place '+record.name+' on body',onclick:async()=>{
  const image=await loadImg(record.img);if(!image){toast('That saved image could not be opened.');return;}const spot=viewCenterSpot()||nextSlot();snapshot();state.unplacedTattoos=state.unplacedTattoos.filter(t=>t.id!==record.id);const t={...record,pos:spot.pos,normal:spot.normal,locked:false};state.tattoos.push(t);selectedId=t.id;commit();userFocus(t);host.remove();toast('Placed in the middle of the view. Move and size it where you want it.');
 }}));panel.append(el('button',{class:'btn',text:'Done',onclick:()=>host.remove()}));host.append(panel);$('#viewport').append(host);host.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')host.remove();};
});
async function compareSavedLayouts({a,b}){
 const {openLayoutCompare,compareBodyIdentity}=await import('./layout-compare.js');
 const baseline=JSON.stringify(state),identity=compareBodyIdentity(state),owned=[];
 try{
  const bundles=[];
  for(const record of [a,b]){
   const checked=cleanState(record.state,k=>typeof images[k]==='string');
   if(checked.dropped||checked.replace.length)throw new Error('One of them is missing a tattoo picture or spot, so the wipe can\u2019t show it. Try Pictures side by side.');
   const saved=checked.state;
   if(compareBodyIdentity(saved)!==identity)throw new Error('The wipe works only when both and the body on screen have the same body shape, skin and height. Try Pictures side by side.');
   const entries=[];
   for(const t of saved.tattoos.filter(t=>!t.hidden)){
    if(!await loadImg(t.img))throw new Error('A tattoo picture in one of them could not be opened. Try again.');
    const texture=inkTexture(t);owned.push(texture);const geometry=decalGeometry(t);owned.push(geometry);
    const material=inkMaterial(texture);owned.push(material);entries.push({geometry,material});
   }
   bundles.push({name:record.name||'Saved plan',state:saved,bodyGeometry:bodyGeo,bodyMaterial:skinMat,decals:entries});
  }
  if(JSON.stringify(state)!==baseline)throw new Error('The project changed while the wipe was getting ready. Try again.');
  await openLayoutCompare({THREE,a:bundles[0],b:bundles[1]});
 }finally{owned.forEach(x=>x.dispose());}
}
$('#openPlanning').addEventListener('click',oneAtATime(async()=>{
 toggle('#planMenu',false);
 try { await openPlanning({getState:()=>state,getPreview:()=>planningPreview(),onCompare3D:compareSavedLayouts,applyState:async next=>{if(JSON.stringify(next)===JSON.stringify(state))return false;snapshot();await openProject(next,images);commit();return true;},getView:()=>({...goal}),setView:v=>{goal.roll=Number.isFinite(v.roll)?v.roll:0;for(const k of Object.keys(goal))if(Number.isFinite(v[k]))goal[k]=v[k];needsRender=true;}}); }
 catch(e){toast(couldNot('open Layouts and saved views',e));}
}));
$('#openProjects').addEventListener('click', oneAtATime(async () => {
 cancelGesture();toggle('#planMenu',false);
 try {
  const result = await openShelf({ current: async () => ({state,images:await usedData()}), currentName:state.projectName || 'My tattoos' });
  if (!result) return;
  snapshot();
  if (result.action === 'new') { state = freshState(); state.projectName='New project'; selectedId=null; }
  else { await openProject(result.project.state,result.project.images); state.projectName=result.project.name; }
  if (account) account.unbind();
  commit();fullBody();toast('Project opened. Your previous work is saved in Projects.','Undo',undo);
 } catch(e) { toast(couldNot('open Projects',e)); }
}));
$('#shareBtn').addEventListener('click', () => {
  // An earlier prompt such as Clean it up can otherwise take the tap on a Share card.
  if (!$('#toast').hidden && $('#toast button')) { $('#toast').hidden = true; markTried('shareTap'); }
  toggle('#share', true); paletteReady = buildPalette();
});
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { toggle('#' + b.dataset.close, false); }));
// Escape with a keyboard, the way Done works (QA batch 38): with a menu or popover open it closes that
// as before; with none open it closes the tool bar in use (a comment being read, Bend and warp, Tape
// measure, Pain map, Open skin, How I see it, Comments), one a press, and then lets go of the selected
// tattoo. Never while typing in a field or drawing on the skin, whose Cancel asks first.
const ESC_POPS = ['#skinPick', '#tryOn', '#posePop', '#clothesPop', '#agePop', '#lightPop', '#spotPop', '#newPop', '#findPop', '#planMenu', '#pcMenu', '#share', '#preview', '#recover', '#bodyPop', '#lookMenu', '#inkLook', '#realSize', '#refs', '#answers', '#scanHow', '#measureMe'];
// the References board, Bring in answers, How to scan and Measure me close with Escape too, the way their Done does (QA batch 65)
const ESC_BARS = [['#pinRead', '#pinClose'], ['#warpBar', '#warpDone'], ['#tapeBar', '#tapeDone'], ['#painBar', '#painDone'], ['#roomBar', '#roomDone'], ['#selfBar', '#selfDone'], ['#pinBar', '#pinsDone'], ['#stencilSheet', '#ssDone']];
// A full-screen view (Real size, Stencil, Ink check, Try on, a photo of your skin) owns the keyboard while
// it is up (QA batch 68). Before, the arrows, [ ], - and =, Delete and Cmd+Z still moved, sized, removed
// or undid the tattoo hidden behind it, / opened Find out of sight under it, and Escape over the stencil
// or Ink check let go of the tattoo behind instead of closing them. Now Escape closes the view on top,
// its own buttons and sliders keep their keys, and nothing else reaches the body behind.
const COVERS = [['#shareReview', () => $('#reviewCancel').click()], ['#skinPick', () => closeSkinPick()], ['#tryOn', () => closeTryOn()], ['#realSize', () => showRealSize(false)], ['#stencil', () => showStencil(false)], ['#inkCheck', () => showInkCheck(false)]];
function coverUp() { for (let i = COVERS.length - 1; i >= 0; i--) if (!$(COVERS[i][0]).hidden) return COVERS[i]; return null; }
window.addEventListener('keydown', (e) => {
  const c = coverUp(); if (!c) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); c[1](); markTried('escSteps'); return; }
  const f = e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable],ink-slider');
  if (f && f.closest(c[0]) && !((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z')) return; // its own fields and sliders keep their keys
  e.stopImmediatePropagation(); // nothing reaches the tattoo, Find or undo behind it; the browser's own keys still work
}, true);
function escapeStepsDown(e) {
  if (ESC_POPS.some((s) => { const n = $(s); return n && shown(n); }) || !$('#pointTip').hidden) return false;
  const tgt = e.target; if (tgt && tgt.closest && tgt.closest('input,textarea,select,[contenteditable]')) return false;
  if (shown($('#drawBar')) || shown($('#scanBar'))) return false;
  for (const [bar, done] of ESC_BARS) { const b = $(bar), d = $(done); if (b && d && shown(b) && shown(d)) { e.preventDefault(); d.click(); markTried('escSteps'); return true; } }
  if (sel() && shown($('#bDone'))) { e.preventDefault(); $('#bDone').click(); markTried('escSteps'); return true; }
  return false;
}
document.addEventListener('keydown', (e) => { if (modalUp()) return; if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } if (e.key === 'Escape') { if (shown($('#findPop'))) { openFind(false); return; } /* Find is a quick look over any panel: Escape closes only it (QA batch 66) */ if (escapeStepsDown(e)) return; if (!$('#skinPick').hidden) closeSkinPick(); if (!$('#tryOn').hidden) closeTryOn(); showRealSize(false); cancelGesture(); showLook(false); toggle('#posePop', false); renderPose(); toggle('#clothesPop', false); toggle('#agePop', false); toggle('#lightPop', false); toggle('#spotPop', false); closeBodyMatch(false); toggle('#newPop', false); toggle('#findPop', false); endCoach(); toggle('#planMenu', false); toggle('#pcMenu', false); toggle('#share', false); toggle('#preview', false); toggle('#recover', false); toggle('#bodyPop', false); toggle('#refs', false); toggle('#scanHow', false); if (shown($('#measureMe'))) closeMeasureMe(); if (!(e.target && e.target.closest && e.target.closest('#answers textarea'))) toggle('#answers', false); } });

/* ---------- export (share sheet / download → src/share.js) ---------- */
function shot(hideInk) {
  const inset = curInset; curInset = 0; applyInset(); // exports are always centred, panel open or not
  exporting = true; decalGroup.visible = !hideInk;
  try {
    syncDecals(); poseView.withPosed(() => renderer.render(scene, camera), posedInk());
    return canvas.toDataURL('image/png');
  } finally {
    exporting = false; decalGroup.visible = true; curInset = inset; applyInset(); syncDecals(); needsRender = true;
  }
}
// Before and after as one picture: this view without the planned tattoos, then with them,
// side by side with a plain label over each. Tattoos already on you show in both.
function compareShot() {
  const planned = state.tattoos.filter((t) => t.status !== 'existing' && !t.hidden);
  if (!planned.length) return null;
  const inset = curInset; curInset = 0; applyInset();
  exporting = true; syncDecals();
  const H = canvas.height, pad = Math.round(H * 0.02), head = Math.round(H * 0.075);
  // trim the empty sides: keep the width the body takes on screen, with a margin
  const geo = (poseView.active && poseView.geometry) || bodyGeo, P = geo.attributes.position.array, v = new THREE.Vector3();
  let lo = 1, hi = -1;
  camera.updateMatrixWorld(); for (let i = 0; i < P.length; i += 21) { v.set(P[i], P[i + 1], P[i + 2]).project(camera); if (v.z < 1 && v.y > -1.1 && v.y < 1.1) { lo = Math.min(lo, v.x); hi = Math.max(hi, v.x); } }
  let x0 = 0, W = canvas.width;
  if (hi > lo) { const m = (hi - lo) * 0.12 + 0.04; const a = Math.max(-1, lo - m), b = Math.min(1, hi + m); x0 = Math.round((a + 1) / 2 * canvas.width); W = Math.max(Math.round(H * 0.45), Math.round((b - a) / 2 * canvas.width)); x0 = Math.max(0, Math.min(canvas.width - W, x0 - Math.max(0, W - Math.round((b - a) / 2 * canvas.width)) / 2 | 0)); W = Math.min(W, canvas.width); }
  const out = document.createElement('canvas'); out.width = W * 2 + pad * 3; out.height = H + head + pad;
  const g = out.getContext('2d');
  g.fillStyle = '#16171c'; g.fillRect(0, 0, out.width, out.height);
  try {
    const restore = hidePlanned();
    try { poseView.withPosed(() => renderer.render(scene, camera), posedInk()); g.drawImage(canvas, x0, 0, W, H, pad, head, W, H); } finally { restore(); }
    poseView.withPosed(() => renderer.render(scene, camera), posedInk()); g.drawImage(canvas, x0, 0, W, H, W + pad * 2, head, W, H);
  } finally { exporting = false; syncDecals(); curInset = inset; applyInset(); needsRender = true; }
  g.fillStyle = '#f2f2f5'; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.font = `600 ${Math.round(head * 0.42)}px -apple-system, system-ui, sans-serif`;
  g.fillText('Now', pad + W / 2, head / 2 + pad / 2);
  g.fillText(planned.length === 1 ? 'With the planned tattoo' : `With ${planned.length} planned tattoos`, W + pad * 2 + W / 2, head / 2 + pad / 2);
  compareLast = { W, H, x0 };
  return out.toDataURL('image/png');
}
let compareLast = null;
// In the mirror: this view as others see it beside the same view flipped, the way it looks when
// you check it in a mirror (lettering reads backwards there). Nothing changes on the body.
function mirrorShot() {
  if (!state.tattoos.some((t) => !t.hidden)) return null;
  const inset = curInset; curInset = 0; applyInset();
  exporting = true; syncDecals();
  const H = canvas.height, pad = Math.round(H * 0.02), head = Math.round(H * 0.075);
  const geo = (poseView.active && poseView.geometry) || bodyGeo, P = geo.attributes.position.array, v = new THREE.Vector3();
  let lo = 1, hi = -1;
  camera.updateMatrixWorld(); for (let i = 0; i < P.length; i += 21) { v.set(P[i], P[i + 1], P[i + 2]).project(camera); if (v.z < 1 && v.y > -1.1 && v.y < 1.1) { lo = Math.min(lo, v.x); hi = Math.max(hi, v.x); } }
  let x0 = 0, W = canvas.width;
  if (hi > lo) { const m = (hi - lo) * 0.12 + 0.04; const a = Math.max(-1, lo - m), b = Math.min(1, hi + m); x0 = Math.round((a + 1) / 2 * canvas.width); W = Math.max(Math.round(H * 0.45), Math.round((b - a) / 2 * canvas.width)); x0 = Math.max(0, Math.min(canvas.width - W, x0)); }
  const out = document.createElement('canvas'); out.width = W * 2 + pad * 3; out.height = H + head + pad;
  const g = out.getContext('2d');
  g.fillStyle = '#16171c'; g.fillRect(0, 0, out.width, out.height);
  try {
    poseView.withPosed(() => renderer.render(scene, camera), posedInk());
    g.drawImage(canvas, x0, 0, W, H, pad, head, W, H);
    g.save(); g.translate(W * 2 + pad * 2, 0); g.scale(-1, 1); g.drawImage(canvas, x0, 0, W, H, 0, head, W, H); g.restore();
  } finally { exporting = false; syncDecals(); curInset = inset; applyInset(); needsRender = true; }
  g.fillStyle = '#f2f2f5'; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.font = `600 ${Math.round(head * 0.42)}px -apple-system, system-ui, sans-serif`;
  g.fillText('As others see it', pad + W / 2, head / 2 + pad / 2);
  g.fillText('In a mirror', W + pad * 2 + W / 2, head / 2 + pad / 2);
  mirrorLast = { W, H, pad, head };
  return out.toDataURL('image/png');
}
let mirrorLast = null;
// Picture with sizes: this view, with each tattoo that faces the camera labelled with its name
// and size just under it (or over it), the labels kept apart. Returns null with no tattoo shown,
// and '' when none faces the camera.
function labelsShot() {
  const list = state.tattoos.filter((t) => !t.hidden); if (!list.length) return null;
  const inset = curInset; curInset = 0; applyInset();
  exporting = true; syncDecals();
  const W = canvas.width, H = canvas.height, out = document.createElement('canvas'); out.width = W; out.height = H;
  const g = out.getContext('2d'), found = []; let span = null;
  try {
    poseView.withPosed(() => renderer.render(scene, camera), posedInk()); g.drawImage(canvas, 0, 0);
    camera.updateMatrixWorld(); const eye = camera.position.clone();
    const toPx = (p) => { const v = p.clone().project(camera); return v.z < 1 ? [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H] : null; };
    for (const t of list) {
      const s = viewSpot(t), c = new V3(...s.pos), n = new V3(...s.normal).normalize(), to = c.clone().sub(eye), dist = to.length();
      if (n.dot(to) >= 0) continue; // facing away
      ray.set(eye, to.clone().normalize());
      const h = poseView.active ? poseView.withPosed(() => ray.intersectObject(body, false)[0]) : ray.intersectObject(body, false)[0];
      if (h && h.distance < dist - 0.02) continue; // behind another part of the body
      // the dashed box goes round what is drawn on the skin: for a bent tattoo, the box the bent piece fills
      const f = frameOf({ ...t, pos: s.pos, normal: s.normal }), tw = t.width, th = t.width / t.aspect, wb = warpBoxOf(t) || [0, 0, 1, 1];
      const xs = [(wb[0] - 0.5) * tw, (wb[2] - 0.5) * tw], ys = [(0.5 - wb[3]) * th, (0.5 - wb[1]) * th];
      const pts = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => toPx(c.clone().addScaledVector(f.right, xs[a]).addScaledVector(f.up, ys[b])));
      if (pts.some((q) => !q)) continue;
      const box = [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1]))];
      if (box[2] < 0 || box[0] > W || box[3] < 0 || box[1] > H) continue;
      found.push({ t, box });
    }
    // the body's span across the picture, so the labels can sit beside it
    const geo = (poseView.active && poseView.geometry) || bodyGeo, P = geo.attributes.position.array, v = new V3();
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < P.length; i += 21) { v.set(P[i], P[i + 1], P[i + 2]).project(camera); if (v.z < 1 && v.y > -1 && v.y < 1) { const x = (v.x + 1) / 2 * W; lo = Math.min(lo, x); hi = Math.max(hi, x); } }
    span = hi > lo ? [Math.max(0, lo), Math.min(W, hi)] : null;
  } finally { exporting = false; syncDecals(); curInset = inset; applyInset(); needsRender = true; }
  if (!found.length) return '';
  const fs = Math.max(12, Math.round(Math.min(W, H) * 0.024)), pad = Math.round(fs * 0.55), lh = Math.round(fs * 1.25);
  const bold = `600 ${fs}px -apple-system, system-ui, sans-serif`, plain = `${fs}px -apple-system, system-ui, sans-serif`;
  const sfs = Math.round(fs * 0.82), small = `${sfs}px -apple-system, system-ui, sans-serif`, sh = Math.round(sfs * 1.25);
  const items = found.map(({ t, box }) => {
    // the name, the size, then where it sits the way an artist measures it
    let at = ''; try { const wh = whereOf(t); at = wh && wh.line ? wh.line.slice(wh.line.indexOf(':') + 1).trim().replace(/\.$/, '') : ''; } catch { at = ''; }
    const st = shownSize(t); if (st !== t) markTried('sizesBent'); const w = toInches(st.width), lines = [t.name || 'Tattoo', sizeLabel(w, w / st.aspect), ...(at ? at.split(/, /).map((l) => l.charAt(0).toUpperCase() + l.slice(1)) : [])];
    const widths = lines.map((l, k) => { g.font = k > 1 ? small : k ? plain : bold; return g.measureText(l).width; });
    return { t, box, lines, w: Math.ceil(Math.max(...widths) + pad * 2), h: lh * 2 + sh * (lines.length - 2) + pad * 2 };
  });
  const spots = placeLabels(items, W, H, Math.round(fs * 0.4), span);
  // every line first, then the labels over them, so no line crosses a label's words
  g.strokeStyle = 'rgba(242,242,245,0.9)'; g.lineWidth = Math.max(1.5, fs * 0.09); g.fillStyle = 'rgba(242,242,245,0.95)';
  items.forEach((it, i) => {
    const [a, b] = leader(it.box, spots[i], it.w, it.h);
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    g.beginPath(); g.arc(b[0], b[1], Math.max(2.5, fs * 0.16), 0, Math.PI * 2); g.fill();
    // a thin box round the tattoo so it is clear which one the label means
    g.save(); g.setLineDash([fs * 0.3, fs * 0.25]); g.strokeRect(it.box[0], it.box[1], it.box[2] - it.box[0], it.box[3] - it.box[1]); g.restore();
  });
  items.forEach((it, i) => {
    const { x, y } = spots[i];
    g.fillStyle = 'rgba(22,23,28,0.86)'; const r = Math.round(fs * 0.5);
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + it.w, y, x + it.w, y + it.h, r); g.arcTo(x + it.w, y + it.h, x, y + it.h, r); g.arcTo(x, y + it.h, x, y, r); g.arcTo(x, y, x + it.w, y, r); g.closePath(); g.fill();
    g.fillStyle = '#f2f2f5'; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.font = bold; g.fillText(it.lines[0], x + pad, y + pad + lh / 2);
    g.font = plain; g.fillStyle = '#c9cad3'; g.fillText(it.lines[1], x + pad, y + pad + lh * 1.5);
    g.font = small; g.fillStyle = '#a9abb6'; it.lines.slice(2).forEach((l, k) => g.fillText(l, x + pad, y + pad + lh * 2 + sh * (k + 0.5)));
  });
  labelsLast = items.map((it, i) => ({ id: it.t.id, box: it.box.map(Math.round), ...spots[i], w: it.w, h: it.h, lines: it.lines, span }));
  return out.toDataURL('image/png');
}
let labelsLast = null;
// How it ages, as one picture: the selected tattoo (or the first one showing) close up, fresh,
// healed, at 10 and at 20 years, in a two by two grid with a label on each.
function agingSheet() {
  const t = sel() && !sel().hidden ? sel() : state.tattoos.find((x) => !x.hidden);
  if (!t) return null;
  const oldCur = { ...cur }, oldGoal = { ...goal }, oldGlide = glide, oldYears = agingYears, inset = curInset;
  const W = canvas.width, H = canvas.height, side = Math.min(W, H), sx = Math.round((W - side) / 2), sy = Math.round((H - side) / 2);
  const tile = Math.min(side, 1100), pad = Math.round(tile * 0.03), lab = Math.round(tile * 0.085), head = Math.round(tile * 0.12);
  const out = document.createElement('canvas'); out.width = tile * 2 + pad * 3; out.height = head + (tile + lab) * 2 + pad * 2;
  const g = out.getContext('2d'); g.fillStyle = '#16171c'; g.fillRect(0, 0, out.width, out.height);
  g.fillStyle = '#f2f2f5'; g.textBaseline = 'middle'; g.textAlign = 'center';
  try {
    curInset = 0; applyInset();
    // straight at the tattoo, centred in the square, filling about half of it
    focusTattoo(t); const spot = shotSpot(t), tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    goal.tx = spot.pos[0]; goal.ty = spot.pos[1]; goal.tz = spot.pos[2]; goal.roll = 0;
    goal.r = THREE.MathUtils.clamp((spot.ext * 2 + 0.06) / (2 * tn * Math.min(1, camera.aspect)), 0.3, 3.2);
    Object.assign(cur, goal); glide = false; applyCam();
    exporting = true;
    AGES.forEach((a, i) => {
      agingYears = a.years; syncDecals();
      poseView.withPosed(() => renderer.render(scene, camera), posedInk());
      const x = pad + (i % 2) * (tile + pad), y = head + Math.floor(i / 2) * (tile + lab + pad);
      g.drawImage(canvas, sx, sy, side, side, x, y, tile, tile);
      g.font = `600 ${Math.round(lab * 0.42)}px -apple-system, system-ui, sans-serif`;
      g.fillText(a.years === 1 ? 'Healed, about a year' : a.label, x + tile / 2, y + tile + lab / 2);
    });
  } finally {
    exporting = false; agingYears = oldYears; syncDecals();
    Object.assign(cur, oldCur); Object.assign(goal, oldGoal); glide = oldGlide; curInset = inset; applyInset(); applyCam(); needsRender = true;
  }
  g.font = `600 ${Math.round(head * 0.3)}px -apple-system, system-ui, sans-serif`;
  g.fillText(`How ${t.name || 'this tattoo'} may age`, out.width / 2, head * 0.42);
  g.fillStyle = '#9a9cab'; g.font = `${Math.round(head * 0.19)}px -apple-system, system-ui, sans-serif`;
  g.fillText('A rough guide, not a promise. Fine lines soften first, and light colors fade sooner than black.', out.width / 2, head * 0.78);
  agingLast = { tile, pad, head, lab, id: t.id };
  return out.toDataURL('image/png');
}
let agingLast = null;
// The finest lines and gaps of a tattoo's artwork at its real size, in mm (ink check's measure).
async function finestOf(t0) {
  // a bent tattoo is measured as it is drawn on the body, as Ink check does
  const im0 = imgEls[t0.img] || await loadImg(t0.img); if (!im0) return null;
  const { t, im } = asDrawn(t0);
  const k = state.heightCm / 175, wMm = t.width * 1000 * k, hMm = wMm / t.aspect;
  const pxMm = Math.max(wMm, hMm) / 900, w = Math.max(8, Math.round(wMm / pxMm)), h = Math.max(8, Math.round(hMm / pxMm));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
  const r = inkCheck(g.getImageData(0, 0, w, h).data, w, h, { pxMm, skin: hexRgb(skinColor()) });
  return { lineMm: r.lineP10Mm, gapMm: r.gapP10Mm };
}
// What an eye sees of a picture from further off: detail smaller than 1/f of a pixel runs together.
function softenTo(src, f) {
  if (f >= 0.999) return src;
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height); softenRGBA(im.data, c.width, c.height, 1 / f); g.putImageData(im, 0, 0);
  return c;
}
// The selected tattoo as an eye sees it close up, across a table, a room and a street: the same
// view each time, with the detail an eye can't make out at that distance run together. The
// project never changes.
async function distanceSheet() {
  const t = sel() && !sel().hidden ? sel() : state.tattoos.find((x) => !x.hidden);
  if (!t) return null;
  const finest = await finestOf(t).catch(() => null), line = finest && distanceText(finest.lineMm, finest.gapMm);
  const oldCur = { ...cur }, oldGoal = { ...goal }, oldGlide = glide, inset = curInset;
  const W = canvas.width, H = canvas.height, side = Math.min(W, H), sx = Math.round((W - side) / 2), sy = Math.round((H - side) / 2);
  const tile = Math.min(side, 1100), pad = Math.round(tile * 0.03), lab = Math.round(tile * 0.085), head = Math.round(tile * 0.14);
  const out = document.createElement('canvas'); out.width = tile * 2 + pad * 3; out.height = head + (tile + lab) * 2 + pad * 2;
  const g = out.getContext('2d'); g.fillStyle = '#16171c'; g.fillRect(0, 0, out.width, out.height);
  g.fillStyle = '#f2f2f5'; g.textBaseline = 'middle'; g.textAlign = 'center';
  const shot = document.createElement('canvas'); shot.width = shot.height = tile;
  const shrinks = [];
  try {
    curInset = 0; applyInset();
    // straight at the tattoo, a little wider than for aging so the limb round it shows
    focusTattoo(t); const spot = shotSpot(t), tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    goal.tx = spot.pos[0]; goal.ty = spot.pos[1]; goal.tz = spot.pos[2]; goal.roll = 0;
    goal.r = THREE.MathUtils.clamp((spot.ext * 2.6 + 0.08) / (2 * tn * Math.min(1, camera.aspect)), 0.3, 3.2);
    Object.assign(cur, goal); glide = false; applyCam();
    exporting = true; syncDecals();
    poseView.withPosed(() => renderer.render(scene, camera), posedInk());
    shot.getContext('2d').drawImage(canvas, sx, sy, side, side, 0, 0, tile, tile);
    // the real size of one pixel of the tile, on the skin at the tattoo
    const pxMm = (2 * tn * goal.r * Math.min(1, camera.aspect)) * (state.heightCm / 175) * 1000 / tile;
    DISTANCES.forEach((d, i) => {
      const f = shrinkFor(pxMm, d.m); shrinks.push(f);
      const x = pad + (i % 2) * (tile + pad), y = head + Math.floor(i / 2) * (tile + lab + pad);
      g.drawImage(softenTo(shot, f), x, y, tile, tile);
      g.fillStyle = '#f2f2f5'; g.font = `600 ${Math.round(lab * 0.42)}px -apple-system, system-ui, sans-serif`;
      g.fillText(`${d.label}, ${d.ft} (${d.m < 1 ? Math.round(d.m * 100) + ' cm' : d.m + ' m'})`, x + tile / 2, y + tile + lab / 2);
    });
  } finally {
    exporting = false; syncDecals();
    Object.assign(cur, oldCur); Object.assign(goal, oldGoal); glide = oldGlide; curInset = inset; applyInset(); applyCam(); needsRender = true;
  }
  g.fillStyle = '#f2f2f5'; g.font = `600 ${Math.round(head * 0.26)}px -apple-system, system-ui, sans-serif`;
  g.fillText(`How ${t.name || 'this tattoo'} reads from a distance`, out.width / 2, head * 0.32);
  g.fillStyle = '#9a9cab'; g.font = `${Math.round(head * 0.16)}px -apple-system, system-ui, sans-serif`;
  const sub = line ? line.text : 'Detail an eye can’t make out at each distance is run together.';
  wrapCentre(g, sub, out.width / 2, head * 0.66, out.width - pad * 4, head * 0.2);
  distanceLast = { id: t.id, tile, head, lab, pad, shrinks, line: line ? line.text : null, upTo: line ? line.upTo : null };
  return out.toDataURL('image/png');
}
// centred text on at most two lines
function wrapCentre(g, text, x, y, maxW, lh) {
  if (g.measureText(text).width <= maxW) { g.fillText(text, x, y); return; }
  const words = text.split(' '); let a = '';
  for (let i = 0; i < words.length; i++) { const tryA = a ? a + ' ' + words[i] : words[i]; if (g.measureText(tryA).width > maxW && a) { g.fillText(a, x, y - lh / 2); g.fillText(words.slice(i).join(' '), x, y + lh / 2); return; } a = tryA; }
  g.fillText(a, x, y);
}
let distanceLast = null;
/* ---------- If your body changes: the tattoo on a slimmer, heavier and more muscular body ---------- */
// Each tattoo grows and shrinks with the skin under it (its body triangles' area), so the picture
// shows the real thing, not the same sticker on a different body. The body and the tattoos are put
// back exactly as they were afterwards; nothing is stored.
let bodyChangeLast = null;
async function bodyChangeSheet() {
  const t = sel() && !sel().hidden ? sel() : state.tattoos.find((x) => !x.hidden);
  if (!t) return null;
  if (poseView.active) return 'pose';
  const I = bodyGeo.index.array, base = { muscle: state.muscle ?? 0.5, weight: state.weight ?? 0.5 };
  const rawM = state.muscle, rawW = state.weight;
  const A = shapePositions(state);
  const under = (x) => { const d = decals[x.id]; return (d && d.mesh.geometry.userData.tris) || []; };
  syncDecals();
  const tris = Object.fromEntries(state.tattoos.map((x) => [x.id, under(x)]));
  const results = BODY_CHANGES.map((c) => {
    const sh = changedShape(base, c), B = c.key === 'now' ? A : shapePositions({ ...state, ...sh });
    return { ...c, shape: sh, B, growth: skinGrowth(A, B, I, tris[t.id]) };
  });
  const oldCur = { ...cur }, oldGoal = { ...goal }, oldGlide = glide, inset = curInset;
  const saved = state.tattoos.map((x) => ({ pos: [...x.pos], normal: [...x.normal], width: x.width })), an = anchorsNow();
  const W = canvas.width, H = canvas.height, side = Math.min(W, H), sx = Math.round((W - side) / 2), sy = Math.round((H - side) / 2);
  const tile = Math.min(side, 1100), pad = Math.round(tile * 0.03), lab = Math.round(tile * 0.085), head = Math.round(tile * 0.14);
  const out = document.createElement('canvas'); out.width = tile * 2 + pad * 3; out.height = head + (tile + lab) * 2 + pad * 2;
  const g = out.getContext('2d'); g.fillStyle = '#16171c'; g.fillRect(0, 0, out.width, out.height);
  g.textBaseline = 'middle'; g.textAlign = 'center';
  const k = state.heightCm / 175, tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  let r0 = 0;
  try {
    curInset = 0; applyInset(); exporting = true;
    results.forEach((res, i) => {
      // the body changed, every tattoo pinned to the same skin and grown with it
      state.muscle = res.shape.muscle; state.weight = res.shape.weight;
      applyShape(); applyAnchors(an);
      state.tattoos.forEach((x, j) => { x.width = saved[j].width * (x.id === t.id ? res.growth : skinGrowth(A, res.B, I, tris[x.id])); });
      syncDecals();
      // the same distance for every tile, so the size change shows; aimed straight at it each time
      focusTattoo(t); const spot = shotSpot(t);
      goal.tx = spot.pos[0]; goal.ty = spot.pos[1]; goal.tz = spot.pos[2]; goal.roll = 0;
      if (!r0) r0 = THREE.MathUtils.clamp((spot.ext * 2.4 + 0.1) / (2 * tn * Math.min(1, camera.aspect)), 0.3, 3.2);
      goal.r = r0; Object.assign(cur, goal); glide = false; applyCam();
      renderer.render(scene, camera);
      const x = pad + (i % 2) * (tile + pad), y = head + Math.floor(i / 2) * (tile + lab + pad);
      g.drawImage(canvas, sx, sy, side, side, x, y, tile, tile);
      const sh = shownSize(t); if (sh !== t) markTried('picsBent'); const wcm = sh.width * 100 * k, hcm = wcm / sh.aspect;
      res.size = [wcm, hcm];
      g.fillStyle = '#f2f2f5'; g.font = `600 ${Math.round(lab * 0.42)}px -apple-system, system-ui, sans-serif`;
      g.fillText(`${res.label}: ${wcm.toFixed(1)} × ${hcm.toFixed(1)} cm${res.key === 'now' ? '' : ', ' + growthWords(res.growth)}`, x + tile / 2, y + tile + lab / 2);
    });
  } finally {
    state.muscle = rawM; state.weight = rawW; applyShape();
    state.tattoos.forEach((x, j) => { x.pos = saved[j].pos; x.normal = saved[j].normal; x.width = saved[j].width; });
    exporting = false; syncDecals(); renderBody();
    Object.assign(cur, oldCur); Object.assign(goal, oldGoal); glide = oldGlide; curInset = inset; applyInset(); applyCam(); needsRender = true;
  }
  const line = changeLine(results.filter((r) => r.key !== 'now'));
  g.fillStyle = '#f2f2f5'; g.font = `600 ${Math.round(head * 0.26)}px -apple-system, system-ui, sans-serif`;
  g.fillText(`${t.name || 'This tattoo'} if your body changes`, out.width / 2, head * 0.32);
  g.fillStyle = '#9a9cab'; g.font = `${Math.round(head * 0.16)}px -apple-system, system-ui, sans-serif`;
  wrapCentre(g, line, out.width / 2, head * 0.66, out.width - pad * 4, head * 0.2);
  bodyChangeLast = { id: t.id, tile, head, lab, pad, line, results: results.map((r) => ({ key: r.key, growth: r.growth, size: r.size })) };
  return out.toDataURL('image/png');
}
/* ---------- Sleeve map: each arm and leg's skin laid flat, with the tattoos on it ---------- */
const LIMBS = [
  { key: 'armL', label: 'Left arm', side: 'L', bones: ['upperarm01', 'lowerarm01', 'wrist'], keep: /^(upperarm|lowerarm)0[12]\.L$/, end: /^(wrist|metacarpal|finger|thumb)[^.]*\.L$/, joint: 'Elbow', ends: 'shoulder to wrist' },
  { key: 'armR', label: 'Right arm', side: 'R', bones: ['upperarm01', 'lowerarm01', 'wrist'], keep: /^(upperarm|lowerarm)0[12]\.R$/, end: /^(wrist|metacarpal|finger|thumb)[^.]*\.R$/, joint: 'Elbow', ends: 'shoulder to wrist' },
  { key: 'legL', label: 'Left leg', side: 'L', bones: ['upperleg01', 'lowerleg01', 'foot'], keep: /^(upperleg|lowerleg)0[12]\.L$/, end: /^(foot|toe)[^.]*\.L$/, joint: 'Knee', ends: 'hip to ankle' },
  { key: 'legR', label: 'Right leg', side: 'R', bones: ['upperleg01', 'lowerleg01', 'foot'], keep: /^(upperleg|lowerleg)0[12]\.R$/, end: /^(foot|toe)[^.]*\.R$/, joint: 'Knee', ends: 'hip to ankle' },
];
function limbUnrolled(L) {
  const geo = bodyGeo, P = (geo.attributes.rest || geo.attributes.position).array, J = poseView.restRig().joints;
  const at = (n) => { const b = POSE_BONES.find((x) => x.name === `${n}.${L.side}`); return [0, 1, 2].map((i) => J[b.head * 3 + i]); };
  const top = (v) => { let best = '', w = -1; for (const [n, x] of vertexBones(v)) if (x > w) { w = x; best = n; } return best; };
  return unrollLimb({ pos: P, count: COUNTS.body, joints: L.bones.map(at), keep: (v) => L.keep.test(top(v)), outward: [L.side === 'L' ? 1 : -1, 0, 0], trim: true });
}
// Draw one limb's map: skin, then each visible tattoo's triangles multiplied over it, the same way
// the skin picture for Procreate is made. Returns a canvas with the background left clear.
function limbPicture(m, pxPerUnit) {
  const b = mapBounds(m), W = Math.ceil(b.half * 2 * pxPerUnit) + 4, H = Math.ceil(b.length * pxPerUnit) + 4;
  const scene = new THREE.Scene(), owned = [];
  const camera = new THREE.OrthographicCamera(-W / 2 / pxPerUnit, W / 2 / pxPerUnit, 2 / pxPerUnit, -(H - 2) / pxPerUnit, -1, 1);
  const add = (pos, material, order, uvs) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uvs) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    const mesh = new THREE.Mesh(g, material); mesh.renderOrder = order; mesh.frustumCulled = false; scene.add(mesh); owned.push(g, material);
  };
  // across the map is mirrored so the map reads as seen from the outside of the limb
  const put = (out, tri) => { for (const [x, y] of tri) out.push(-x, -y, 0); };
  const I = bodyGeo.index.array, triN = I.length / 3, skin = [];
  for (let t = 0; t < triN; t++) for (const tri of mapTriangle(m, I[t * 3], I[t * 3 + 1], I[t * 3 + 2])) put(skin, tri);
  add(skin, new THREE.MeshBasicMaterial({ color: new THREE.Color(skinColor()), side: THREE.DoubleSide, toneMapped: false }), 0);
  let inked = 0; const labels = [];
  state.tattoos.forEach((t, order) => {
    const d = decals[t.id]; if (t.hidden || !d || !d.tex) return;
    const tris = d.mesh.geometry.userData.tris, uv = d.mesh.geometry.getAttribute('uv'); if (!tris || !uv) return;
    const pos = [], tex = [];
    for (let k = 0; k < tris.length; k++) {
      const tt = tris[k]; if (tt >= triN) continue;
      for (const tri of mapTriangle(m, I[tt * 3], I[tt * 3 + 1], I[tt * 3 + 2])) { put(pos, tri); for (let j = 0; j < 3; j++) tex.push(uv.getX(k * 3 + j), uv.getY(k * 3 + j)); }
    }
    if (!pos.length) return;
    const mat = exportMaterial(t, 'linear').clone(); mat.side = THREE.DoubleSide; mat.depthTest = false; mat.polygonOffset = false;
    mat.blending = THREE.CustomBlending; mat.blendEquation = THREE.AddEquation; mat.blendSrc = mat.userData.inkLift ? THREE.DstColorFactor : THREE.ZeroFactor; mat.blendDst = THREE.SrcColorFactor; mat.blendSrcAlpha = THREE.ZeroFactor; mat.blendDstAlpha = THREE.OneFactor;
    add(pos, mat, 10 + order, tex); inked++;
    // where to write its name: under the middle of its ink (median across, lowest point down)
    const xs = [], ys = []; for (let i = 0; i < pos.length; i += 3) { xs.push(pos[i] * pxPerUnit + W / 2); ys.push(2 - pos[i + 1] * pxPerUnit); }
    xs.sort((a, b) => a - b);
    labels.push({ id: t.id, name: t.name || 'Tattoo', x: xs[xs.length >> 1], y: Math.max(...ys), w: t.width });
  });
  const target = new THREE.WebGLRenderTarget(W, H, { colorSpace: THREE.SRGBColorSpace, depthBuffer: false, samples: 4 });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  const prevTarget = renderer.getRenderTarget(), prevColor = new THREE.Color(), prevAlpha = renderer.getClearAlpha(), prevScissor = renderer.getScissorTest();
  renderer.getClearColor(prevColor);
  const raw = new Uint8Array(W * H * 4);
  try {
    renderer.setScissorTest(false); renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, W, H, raw);
  } finally {
    renderer.setRenderTarget(prevTarget); renderer.setClearColor(prevColor, prevAlpha); renderer.setScissorTest(prevScissor);
    target.dispose(); for (const o of owned) o.dispose(); freeExportMaterials(); // its ink pictures too (2026-12-03 audit)
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const im = new ImageData(W, H), row = W * 4;
  for (let y = 0; y < H; y++) im.data.set(raw.subarray((H - 1 - y) * row, (H - y) * row), y * row);
  c.getContext('2d').putImageData(im, 0, 0);
  return { canvas: c, W, H, inked, labels, half: b.half, length: b.length };
}
function sleeveMap() {
  if (!bodyGeo.index) return null;
  syncDecals();
  const k = state.heightCm / 175, unitsPerCm = 1 / (k * 100), px = 1400;
  const maps = LIMBS.map((L) => { const m = limbUnrolled(L); const pic = limbPicture(m, px); return { L, m, ...pic }; });
  const pad = 60, head = 260, foot = 70, gap = 80;
  const out = document.createElement('canvas');
  out.width = pad * 2 + maps.reduce((a, x) => a + x.W, 0) + gap * (maps.length - 1); out.height = head + Math.max(...maps.map((x) => x.H)) + foot + pad;
  const g = out.getContext('2d'); g.fillStyle = '#16171c'; g.fillRect(0, 0, out.width, out.height);
  const step = 5 * unitsPerCm * px; // grid every 5 cm
  let x0 = pad;
  for (const mp of maps) {
    const { canvas: c, W, H } = mp;
    // a 5 cm grid on the skin only
    const grid = document.createElement('canvas'); grid.width = W; grid.height = H; const gg = grid.getContext('2d');
    gg.strokeStyle = 'rgba(40,40,60,0.18)'; gg.lineWidth = 1.5;
    for (let x = W / 2 % step; x < W; x += step) { gg.beginPath(); gg.moveTo(x, 0); gg.lineTo(x, H); gg.stroke(); }
    for (let y = 2; y < H; y += step) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(W, y); gg.stroke(); }
    gg.globalCompositeOperation = 'destination-in'; gg.drawImage(c, 0, 0);
    g.drawImage(c, x0, head); g.drawImage(grid, x0, head);
    // the elbow or knee
    const jy = head + 2 + jointDown(mp.L) * px;
    g.setLineDash([8, 8]); g.strokeStyle = 'rgba(242,242,245,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 - 10, jy); g.lineTo(x0 + W + 10, jy); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#9a9cab'; g.font = '22px -apple-system, system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(mp.L.joint, x0, jy - 6);
    // names and which way round
    g.fillStyle = '#f2f2f5'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 30px -apple-system, system-ui, sans-serif';
    g.fillText(mp.L.label, x0 + W / 2, head - 70);
    g.fillStyle = '#9a9cab'; g.font = '20px -apple-system, system-ui, sans-serif';
    const [l, r] = mp.L.side === 'L' ? ['Front', 'Back'] : ['Back', 'Front'];
    g.textAlign = 'left'; g.fillText(l, x0, head - 28); g.textAlign = 'center'; g.fillText('Outside', x0 + W / 2, head - 28); g.textAlign = 'right'; g.fillText(r, x0 + W, head - 28);
    g.textAlign = 'center'; g.fillText('Inside edges meet', x0 + W / 2, head + H + 26);
    // each tattoo's name and size under it, kept inside this limb's column
    for (const lb of mp.labels) {
      const t0 = state.tattoos.find((x) => x.id === lb.id), t = shownSize(t0), wcm = t.width * 100 * k, hcm = wcm / t.aspect; if (t !== t0) markTried('picsBent');
      const text = `${lb.name}  ${wcm.toFixed(0)} × ${hcm.toFixed(0)} cm`; (mp.texts || (mp.texts = [])).push(text);
      g.font = '600 20px -apple-system, system-ui, sans-serif'; const tw = g.measureText(text).width + 20;
      const cx = Math.min(x0 + W - tw / 2, Math.max(x0 + tw / 2, x0 + lb.x)), cy = Math.min(head + H - 18, head + lb.y + 24);
      g.fillStyle = 'rgba(22,23,28,0.82)'; g.beginPath(); g.roundRect(cx - tw / 2, cy - 16, tw, 32, 16); g.fill();
      g.fillStyle = '#f2f2f5'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cx, cy);
    }
    x0 += W + gap;
  }
  g.fillStyle = '#f2f2f5'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 40px -apple-system, system-ui, sans-serif';
  g.fillText('Arms and legs, unrolled', out.width / 2, 56);
  g.fillStyle = '#9a9cab'; g.font = '22px -apple-system, system-ui, sans-serif';
  g.fillText('Each limb’s skin laid flat, cut along the inside, as seen from the outside. Grid squares are 5 cm (about 2 in).', out.width / 2, 104);
  sleeveLast = { maps: maps.map((x) => ({ key: x.L.key, W: x.W, H: x.H, inked: x.inked, labels: x.labels.map((l) => l.name), texts: x.texts || [], lengthCm: x.length / unitsPerCm, roundCm: typicalRound(x.m) / unitsPerCm })), head, pad, gap, w: out.width, h: out.height };
  return out.toDataURL('image/png');
}
function jointDown(L) {
  const J = poseView.restRig().joints, at = (n) => { const b = POSE_BONES.find((x) => x.name === `${n}.${L.side}`); return [0, 1, 2].map((i) => J[b.head * 3 + i]); };
  const a = at(L.bones[0]), b = at(L.bones[1]); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}
let sleeveLast = null;
/* ---------- Sleeve canvas: one arm or leg to Procreate as a flat canvas, every piece its own layer ----------
   (2026-11-29, Jake: building a sleeve from several pieces is "hard to keep it all connected").
   The limb is laid out like the Sleeve map at real size; each tattoo on it is a layer in place,
   locked when it is on the skin already or only partly on this limb. Bringing the file back gives
   each painted tattoo its new artwork on the same skin and turns ink on any other layer into new
   planned tattoos where it was drawn, all as one undo step. */
const sleeveTrips = () => { try { return JSON.parse(localStorage.getItem(SC.TRIPS_KEY) || '[]'); } catch { return []; } };
const sleeveShape = () => shapeSig(state) + '|' + (state.heightCm || 175) + '|' + (scanOffsets(state) ? 'scan' : '');
// every body triangle on the limb's map, in canvas pixels (one crossing the inside cut twice)
function sleeveTris(m, lay) {
  const I = bodyGeo.index.array, out = [];
  for (let t = 0; t < I.length / 3; t++) for (const tri of mapTriangle(m, I[t * 3], I[t * 3 + 1], I[t * 3 + 2])) out.push({ tri: t, p: tri.map(([x, y]) => SC.toPixel(lay, x, y)) });
  return out;
}
// how much of a tattoo's ink lies on this limb: its decal triangles that are on the map
function sleeveShare(t, m) {
  const d = decals[t.id], tris = d && d.mesh.geometry.userData.tris; if (!tris || !tris.length) return 0;
  const I = bodyGeo.index.array, triN = I.length / 3; let on = 0;
  for (const tt of tris) if (tt < triN && mapTriangle(m, I[tt * 3], I[tt * 3 + 1], I[tt * 3 + 2]).length) on++;
  return on / tris.length;
}
// One tattoo as its layer on the canvas: its artwork drawn through each of its triangles onto the
// flat skin, cut to what it covers. Multiply pieces are ink over white turned see-through, so they
// look the same multiplied in Procreate; any other mode is the changed artwork with its own alpha.
function sleeveLayerOf(t, m, lay) {
  const d = decals[t.id], geo = d && d.mesh.geometry, tris = geo && geo.userData.tris, uv = geo && geo.getAttribute('uv'); if (!tris || !uv) return null;
  const I = bodyGeo.index.array, triN = I.length / 3, parts = [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let k = 0; k < tris.length; k++) {
    const tt = tris[k]; if (tt >= triN) continue;
    for (const tri of mapTriangle(m, I[tt * 3], I[tt * 3 + 1], I[tt * 3 + 2])) {
      const p = tri.map(([x, y]) => SC.toPixel(lay, x, y)); parts.push({ k, p });
      for (const [x, y] of p) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  if (!parts.length) return null;
  const bx = Math.max(0, Math.floor(x0) - 2), by = Math.max(0, Math.floor(y0) - 2), bw = Math.min(lay.W, Math.ceil(x1) + 2) - bx, bh = Math.min(lay.H, Math.ceil(y1) + 2) - by;
  if (bw <= 0 || bh <= 0) return null;
  const mode = blendOf(t), plain = mode === DEFAULT_BLEND, tex = inkTexture({ ...t, opacity: 1 }, plain ? 'raw' : 'alpha'), img = tex.image, iw = img.width, ih = img.height, fy = tex.flipY;
  const c = document.createElement('canvas'); c.width = bw; c.height = bh; const g = c.getContext('2d', { willReadFrequently: true });
  if (plain) { g.fillStyle = '#fff'; g.fillRect(0, 0, bw, bh); }
  const U = uv.array;
  for (const { k, p } of parts) {
    const sp = [0, 1, 2].map((j) => [U[(k * 3 + j) * 2] * iw, (fy ? 1 - U[(k * 3 + j) * 2 + 1] : U[(k * 3 + j) * 2 + 1]) * ih]);
    const dp = p.map(([x, y]) => [x - bx, y - by]), A = affineFor(sp, dp); if (!A) continue; const gp = grow(dp, 0.75);
    g.save(); g.beginPath(); g.moveTo(gp[0][0], gp[0][1]); g.lineTo(gp[1][0], gp[1][1]); g.lineTo(gp[2][0], gp[2][1]); g.closePath(); g.clip();
    g.setTransform(A[0], A[1], A[2], A[3], A[4], A[5]); g.drawImage(img, 0, 0); g.restore();
  }
  const px = g.getImageData(0, 0, bw, bh).data; if (plain) inkToAlpha(px);
  c.width = c.height = 0; tex.dispose();
  // cut to the ink
  const b = inkBounds(px, bw, bh); if (!b) return null;
  const rgba = new Uint8ClampedArray(b.w * b.h * 4);
  for (let y = 0; y < b.h; y++) rgba.set(px.subarray(((b.y + y) * bw + b.x) * 4, ((b.y + y) * bw + b.x + b.w) * 4), y * b.w * 4);
  return { box: { left: bx + b.x, top: by + b.y, right: bx + b.x + b.w, bottom: by + b.y + b.h }, rgba, blend: psdBlendKey(mode), plain, parts, bx, by };
}
// what a layer covers drawn over white, on a box of the canvas: for telling whether it changed
function overWhite(L, box) {
  const w = box.right - box.left, h = box.bottom - box.top, out = new Uint8ClampedArray(w * h * 4).fill(255);
  if (!L) return out;
  const lw = L.box.right - L.box.left;
  for (let y = Math.max(box.top, L.box.top); y < Math.min(box.bottom, L.box.bottom); y++) for (let x = Math.max(box.left, L.box.left); x < Math.min(box.right, L.box.right); x++) {
    const s = ((y - L.box.top) * lw + (x - L.box.left)) * 4, d = ((y - box.top) * w + (x - box.left)) * 4, a = L.rgba[s + 3] / 255;
    for (let k = 0; k < 3; k++) out[d + k] = 255 - (255 - L.rgba[s + k]) * a;
  }
  return out;
}
function sleeveLimbs() {
  syncDecals();
  return LIMBS.map((L) => { const m = limbUnrolled(L); const on = state.tattoos.filter((t) => !t.hidden && sleeveShare(t, m) > 0); return { L, m, n: on.length }; });
}
async function sendSleeve(key) {
  toggle('#pcMenu', false); markTried('sleeveCanvas'); markTried('sleeveSheet');
  if (!bodyGeo.index) return;
  return oneModelAtATime('the sleeve canvas', async () => {
    toast('Making the sleeve canvas. This takes a few seconds.');
    await new Promise((r) => setTimeout(r, 30));
    return withFreshInk(() => sendSleeveNow(key));
  });
}
async function sendSleeveNow(key) {
  const L = LIMBS.find((x) => x.key === key); if (!L) return;
  const { writePsd, StripPacker } = await import('./psd.js');
  syncDecals();
  // the limb's outline, cleaned (sleeve-sheet.js): the canvas is sized to it and starts at its top
  const m = limbUnrolled(L), I = bodyGeo.index.array, mt = [], cmU = 1.75 / (state.heightCm || 175);
  for (let t = 0; t < I.length / 3; t++) for (const tri of mapTriangle(m, I[t * 3], I[t * 3 + 1], I[t * 3 + 2])) mt.push(tri);
  const sil = SS.silhouette(mt, { length: m.length, cell: 0.2 * cmU, cm: cmU }); mt.length = 0;
  const lay = SC.sleeveLayout({ half: sil.max, length: sil.y1 - sil.y0, heightCm: state.heightCm || 175, y0: sil.y0 }), { W, H } = lay;
  const code = SC.newCode(), layers = [], g = SS.sheetGeom(lay, sil), jointY = SC.toPixel(lay, 0, jointDown(L))[1];
  const strips = (c, packer) => { const cg = c.getContext('2d', { willReadFrequently: true }); for (let y = 0; y < H; y += 256) { const h = Math.min(256, H - y); packer.add(cg.getImageData(0, y, W, h).data, W, h); } return packer.packed; };
  // the merged picture is built on `skin` as each layer is made; a reference layer is made in strips
  const skin = document.createElement('canvas'); skin.width = W; skin.height = H; const sg = skin.getContext('2d', { willReadFrequently: true });
  const strip = document.createElement('canvas'); strip.width = W; strip.height = 256; const stg = strip.getContext('2d');
  const rowsLayer = (fn, merge) => {
    const packer = new StripPacker();
    for (let y = 0; y < H; y += 256) {
      const h = Math.min(256, H - y), px = fn(y, h); packer.add(px, W, h);
      if (merge) { stg.clearRect(0, 0, W, 256); stg.putImageData(new ImageData(px, W, h), 0, 0); sg.drawImage(strip, 0, 0, W, h, 0, y, W, h); }
    }
    return packer.packed;
  };
  const hex = parseInt(String(skinColor()).replace('#', '').padEnd(6, '0').slice(0, 6), 16), rgb = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  layers.push({ name: SC.skinName(code), packed: rowsLayer((y, h) => SS.skinRows(g, y, h, rgb), true), locked: true });
  // a 1 cm grid, sent hidden (turn it on in Procreate when it helps), then the light guides
  layers.push({ name: SC.GRID_NAME, packed: rowsLayer((y, h) => SS.gridRows(g, y, h), false), locked: true, hidden: true });
  layers.push({ name: SC.GUIDES_NAME, packed: rowsLayer((y, h) => SS.guideRows(g, y, h, jointY), true), locked: true });
  strip.width = strip.height = 0;
  // the rulers and words in the margin
  const word = L.key.startsWith('arm') ? 'arm' : 'leg', marks = SS.sheetMarks(g, { title: `${L.label}, ${L.ends}, at real size`, sides: L.side === 'L' ? ['Front', 'Back'] : ['Back', 'Front'], joint: L.joint, jointY, note: `Seen from the outside. The left and right edges are both the inside of the ${word}, where it meets itself.` });
  const ruler = document.createElement('canvas'); ruler.width = W; ruler.height = H; const rg = ruler.getContext('2d', { willReadFrequently: true }); // read back strip by strip below, so kept off the GPU (QA batch 61)
  rg.strokeStyle = rg.fillStyle = `rgb(${SS.MARK_RGB.join(',')})`; rg.lineCap = 'butt';
  for (const l of marks.lines) { rg.lineWidth = l.w; rg.beginPath(); rg.moveTo(l.x0, l.y0); rg.lineTo(l.x1, l.y1); rg.stroke(); }
  for (const t of marks.texts) { rg.font = `${t.bold ? 600 : 400} ${Math.max(8, Math.round(t.size * 1.3))}px -apple-system, system-ui, sans-serif`; rg.textAlign = t.align; rg.textBaseline = t.base; rg.fillText(t.t, t.x, t.y); }
  layers.push({ name: SC.RULER_NAME, packed: strips(ruler, new StripPacker()), locked: true });
  sg.drawImage(ruler, 0, 0); ruler.width = ruler.height = 0;
  // the tattoos, bottom to top in Layers order
  const list = state.tattoos.filter((t) => !t.hidden && decals[t.id] && decals[t.id].tex).map((t) => ({ t, share: sleeveShare(t, m) })).filter((x) => x.share > 0);
  const names = SC.layerNames(list.map((x) => x.t.name)), sent = [];
  list.forEach((x, i) => {
    const t = x.t, Lr = sleeveLayerOf(t, m, lay); if (!Lr) return;
    const ref = t.status === 'existing' || !!t.locked || !!t.warp || x.share < 0.6, strength = t.opacity ?? 0.92;
    layers.push({ name: names[i], box: Lr.box, rgba: Lr.rgba, blend: Lr.blend, opacity: Math.round(strength * 255), locked: ref });
    sent.push({ name: names[i], id: t.id, sig: SC.tattooSig(t), ref });
    const c = document.createElement('canvas'), bw = Lr.box.right - Lr.box.left, bh = Lr.box.bottom - Lr.box.top; c.width = bw; c.height = bh;
    c.getContext('2d').putImageData(new ImageData(Lr.rgba, bw, bh), 0, 0);
    sg.globalAlpha = strength; sg.globalCompositeOperation = Lr.plain ? 'multiply' : 'source-over'; sg.drawImage(c, Lr.box.left, Lr.box.top); sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; c.width = c.height = 0;
  });
  layers.push({ name: SC.NEW_NAME, box: { top: 0, left: 0, bottom: 0, right: 0 }, rgba: new Uint8ClampedArray(0) });
  sg.globalCompositeOperation = 'destination-over'; sg.fillStyle = '#fff'; sg.fillRect(0, 0, W, H); sg.globalCompositeOperation = 'source-over';
  const merged = { packed: strips(skin, new StripPacker(3)) };
  skin.width = skin.height = 0;
  const blob = writePsd({ width: W, height: H, layers, merged, ppi: lay.ppi });
  const trip = { code, limb: L.key, at: Date.now(), shape: sleeveShape(), W, H, ppu: lay.ppu, pad: lay.pad, y0: lay.y0, layers: sent };
  try { localStorage.setItem(SC.TRIPS_KEY, JSON.stringify(SC.keepTrip(sleeveTrips(), trip))); } catch { /* a full device: it still sends, and says so if it cannot be read back */ }
  window.__lastSleeve = { code, limb: L.key, W, H, ppi: lay.ppi, layers: layers.map((x) => ({ name: x.name, locked: !!x.locked, blend: x.blend || 'norm', box: x.box || null })), bytes: blob.size, widthIn: lay.widthIn, heightIn: lay.heightIn };
  await saveFile(`ink-atlas-sleeve-${L.label.toLowerCase().replace(/ /g, '-')}.psd`, blob);
  const n = sent.filter((x) => !x.ref).length;
  toast(`${L.label} is ready for Procreate at real size, with rulers${n ? ` and ${n === 1 ? 'its tattoo' : `${n} tattoos`} as layers` : ''}. Draw on Draw new pieces here (a 1 cm grid is in Layers, turned off), then save it as PSD and bring it back.`, null, null, 6000);
}
// A file that came back: each layer read one at a time, cut to what it covers, so a big canvas
// never sits in memory whole. Returns null for a file that is not a sleeve sent from here.
async function readSleeveFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] === 0x38 && bytes[1] === 0x42 && bytes[2] === 0x50 && bytes[3] === 0x53) { // 8BPS
    const { readPsd } = await import('./psd.js'), head = readPsd(bytes, { want: () => false, merged: false });
    return { width: head.width, height: head.height, layers: head.layers.map((L, i) => ({ name: L.name, hidden: L.hidden, blend: L.blend, read: async () => {
      let n = -1; const Q = readPsd(bytes, { want: () => ++n === i, merged: false }).layers[i], w = Q.right - Q.left, h = Q.bottom - Q.top;
      if (!(w > 0 && h > 0) || !Q.pixels[0]) return null;
      const rgba = new Uint8ClampedArray(w * h * 4), A = Q.pixels[-1];
      for (let p = 0; p < w * h; p++) { rgba[p * 4] = Q.pixels[0][p]; rgba[p * 4 + 1] = Q.pixels[1][p]; rgba[p * 4 + 2] = Q.pixels[2][p]; rgba[p * 4 + 3] = A ? A[p] : 255; }
      return { box: { left: Q.left, top: Q.top, right: Q.right, bottom: Q.bottom }, rgba };
    } })) };
  }
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) { // a zip: Procreate's own file
    const { readProcreate } = await import('./procreate-file.js'), { cropLayer } = await import('./psd.js');
    let doc; try { doc = await readProcreate(bytes); } catch { return null; }
    return { width: doc.width, height: doc.height, layers: doc.layers.map((L) => ({ name: L.name, hidden: L.hidden, read: async () => { const r = cropLayer(await L.readNative(), doc.width, doc.height); return r.box.bottom > r.box.top ? r : null; } })) };
  }
  return null;
}
// a layer from a canvas scaled evenly in Procreate, back to the size that was sent
function unscaleLayer(L, s) {
  if (!L || s === 1) return L;
  const w = L.box.right - L.box.left, h = L.box.bottom - L.box.top, a = document.createElement('canvas'); a.width = w; a.height = h; a.getContext('2d').putImageData(new ImageData(L.rgba, w, h), 0, 0);
  const left = Math.floor(L.box.left / s), top = Math.floor(L.box.top / s), W2 = Math.max(1, Math.ceil(L.box.right / s) - left), H2 = Math.max(1, Math.ceil(L.box.bottom / s) - top);
  const b = document.createElement('canvas'); b.width = W2; b.height = H2; const g = b.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(a, L.box.left / s - left, L.box.top / s - top, w / s, h / s);
  const rgba = g.getImageData(0, 0, W2, H2).data; a.width = a.height = b.width = b.height = 0;
  return { box: { left, top, right: left + W2, bottom: top + H2 }, rgba };
}
// A painted tattoo layer pulled back through each of the tattoo's own triangles into its picture.
// Inside what it covers on the limb the layer is the new artwork; outside it (an arm piece running
// onto the chest) the old artwork stays. Returns the new picture key, its aspect and how it sits.
async function sleeveArtFor(t, back, sentL) {
  const d = decals[t.id], im = imgEls[t.img] || (d && d.tex && sentL ? await loadImg(t.img) : null); if (!d || !d.tex || !im || !sentL) return null;
  const uv = d.mesh.geometry.getAttribute('uv').array, span = 1 - 2 * UV_MARGIN, AW = im.naturalWidth || im.width, AH = im.naturalHeight || im.height;
  const k = Math.min(1, 2400 / Math.max(AW / span, AH / span)), TW = Math.max(16, Math.round(AW / span * k)), TH = Math.max(16, Math.round(AH / span * k)), fy = d.tex.flipY;
  const T = document.createElement('canvas'); T.width = TW; T.height = TH; const g = T.getContext('2d', { willReadFrequently: true });
  const mx = UV_MARGIN * TW, my = UV_MARGIN * TH;
  g.save(); if (t.flip) { g.translate(TW, 0); g.scale(-1, 1); } g.drawImage(im, mx, my, TW - 2 * mx, TH - 2 * my); g.restore();
  const bw = back.box.right - back.box.left, bh = back.box.bottom - back.box.top, R = document.createElement('canvas'); R.width = bw; R.height = bh; R.getContext('2d').putImageData(new ImageData(back.rgba, bw, bh), 0, 0);
  const byK = new Map(); for (const p of sentL.parts) { const a = byK.get(p.k); if (a) a.push(p.p); else byK.set(p.k, [p.p]); }
  for (const [kk, copies] of byK) {
    const dp = [0, 1, 2].map((j) => [uv[(kk * 3 + j) * 2] * TW, (fy ? 1 - uv[(kk * 3 + j) * 2 + 1] : uv[(kk * 3 + j) * 2 + 1]) * TH]), gp = grow(dp, 0.75);
    g.save(); g.beginPath(); g.moveTo(gp[0][0], gp[0][1]); g.lineTo(gp[1][0], gp[1][1]); g.lineTo(gp[2][0], gp[2][1]); g.closePath(); g.clip(); g.clearRect(0, 0, TW, TH);
    for (const p of copies) { const A = affineFor(p.map(([x, y]) => [x - back.box.left, y - back.box.top]), dp); if (!A) continue; g.setTransform(A[0], A[1], A[2], A[3], A[4], A[5]); g.drawImage(R, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); }
    g.restore();
  }
  R.width = R.height = 0;
  // the picture inside the clear margin, the right way round for the file
  const ix = Math.round(mx), iy = Math.round(my), iw = TW - 2 * ix, ih = TH - 2 * iy, art = document.createElement('canvas'); art.width = iw; art.height = ih; const ag = art.getContext('2d', { willReadFrequently: true });
  if (t.flip) { ag.translate(iw, 0); ag.scale(-1, 1); } ag.drawImage(T, ix, iy, iw, ih, 0, 0, iw, ih); ag.setTransform(1, 0, 0, 1, 0, 0); T.width = T.height = 0;
  const px = ag.getImageData(0, 0, iw, ih).data, b = inkBounds(px, iw, ih); if (!b) { art.width = art.height = 0; return { empty: true }; }
  const out = document.createElement('canvas'); out.width = b.w; out.height = b.h; out.getContext('2d').drawImage(art, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h); art.width = art.height = 0;
  const key = uid(); images[key] = out.toDataURL('image/png'); out.width = out.height = 0;
  if (!await loadImg(key)) { delete images[key]; return null; }
  return { key, aspect: b.w / b.h, widthScale: b.w / iw, shift: { x: (b.x + b.w / 2) / iw - 0.5, y: (b.y + b.h / 2) / ih - 0.5 } };
}
// ink on a layer that is not under the sent piece (or a whole new layer): each separate drawing
// becomes its own planned tattoo, placed where it was drawn on the limb
function sleevePieces(L, ix, mask) {
  const w = L.box.right - L.box.left, h = L.box.bottom - L.box.top, px = L.rgba;
  if (mask) for (let p = 0; p < w * h; p++) if (mask(L.box.left + (p % w), L.box.top + ((p / w) | 0))) px[p * 4 + 3] = 0;
  let n = 0; for (let p = 3; p < px.length; p += 4) if (px[p] > 40) n++;
  if (n < 40) return [];
  const found = findDesigns(px, w, h), boxes = found.boxes.length ? found.boxes : [inkBounds(px, w, h)].filter(Boolean).map((b) => ({ ...b, id: 0 })), out = [];
  for (const bx of boxes) {
    const one = new Uint8ClampedArray(bx.w * bx.h * 4);
    for (let y = 0; y < bx.h; y++) for (let x = 0; x < bx.w; x++) { const s = ((bx.y + y) * w + bx.x + x) * 4; if (bx.id && !inDesign(found, bx.id, bx.x + x, bx.y + y)) continue; one.set(px.subarray(s, s + 4), (y * bx.w + x) * 4); }
    const b = inkBounds(one, bx.w, bx.h); if (!b || b.w * b.h < 36) continue;
    const c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const tmp = document.createElement('canvas'); tmp.width = bx.w; tmp.height = bx.h; tmp.getContext('2d').putImageData(new ImageData(one, bx.w, bx.h), 0, 0);
    c.getContext('2d').drawImage(tmp, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h); tmp.width = tmp.height = 0;
    const cx = L.box.left + bx.x + b.x + b.w / 2, cy = L.box.top + bx.y + b.y + b.h / 2, at = SC.locate(ix, cx, cy, 24);
    if (!at) { c.width = c.height = 0; out.push({ off: true }); continue; }
    const P = (bodyGeo.attributes.rest || bodyGeo.attributes.position).array, I = bodyGeo.index.array, vs = [0, 1, 2].map((j) => I[at.tri * 3 + j]);
    const q = vs.map((v) => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]), pos = [0, 1, 2].map((a) => at.w[0] * q[0][a] + at.w[1] * q[1][a] + at.w[2] * q[2][a]);
    const steps = SC.pixelSteps(ix.tris[at.i].p, q); if (!steps) { c.width = c.height = 0; continue; }
    const place = SC.placeFromBox({ pos, steps, boxW: b.w, margin: UV_MARGIN, frame: (n) => { const f = frameOf({ normal: n, rot: 0 }); return { right: f.right.toArray(), up: f.up.toArray() }; } });
    out.push({ url: c.toDataURL('image/png'), place: { ...place, width: Math.min(0.9, Math.max(0.006, place.width)) } }); c.width = c.height = 0;
  }
  return out;
}
async function sleeveBackNow(file) {
  let f; try { f = await readSleeveFile(file); } catch { return null; } if (!f) return null;
  const code = f.layers.map((x) => SC.codeIn(x.name)).find(Boolean); if (!code) return null;
  const trip = SC.findTrip(sleeveTrips(), code);
  if (!trip) { toast('This sleeve was sent from another device, or more than 10 sleeves ago. Send it again from here, then draw on that file.'); return { added: [] }; }
  if (trip.shape !== sleeveShape()) { toast('The body shape or height changed since this sleeve was sent, so its layers would land on the wrong skin. Send the sleeve again, then draw on that file.'); return { added: [] }; }
  const fit = SC.canvasFit(trip, f.width, f.height);
  if (!fit) { toast('The canvas was cropped or stretched in Procreate, so it no longer lines up with the arm. Send the sleeve again and keep its canvas size.'); return { added: [] }; }
  const L = LIMBS.find((x) => x.key === trip.limb); if (!L) return { added: [] };
  toast('Bringing the sleeve back onto the ' + L.label.toLowerCase() + '. This takes a few seconds.');
  const { changedPixels } = await import('./layered-back.js');
  syncDecals();
  const m = limbUnrolled(L), lay = { W: trip.W, H: trip.H, ppu: trip.ppu, pad: trip.pad, y0: trip.y0 || 0 }, tris = sleeveTris(m, lay), ix = SC.mapIndex(tris, lay.W, lay.H);
  const changes = [], pieces = [], left = { moved: [], locked: [], erased: [], off: 0, hidden: 0 };
  for (const layer of f.layers) {
    const kind = SC.layerKind(layer.name, trip); if (kind.kind === 'skin' || kind.kind === 'guides') continue;
    if (layer.hidden) { left.hidden++; continue; }
    const back = unscaleLayer(await layer.read(), fit.s); if (!back) continue;
    const t = kind.kind === 'tattoo' ? state.tattoos.find((x) => x.id === kind.id) : null;
    if (kind.kind === 'tattoo' && !t) continue; // deleted here since it was sent
    if (kind.kind === 'tattoo') {
      const sentL = !t.hidden && decals[t.id] && decals[t.id].tex ? sleeveLayerOf(t, m, lay) : null;
      if (!sentL) { left.moved.push(t.name || 'Tattoo'); continue; }
      const box = sentL ? { left: Math.min(back.box.left, sentL.box.left), top: Math.min(back.box.top, sentL.box.top), right: Math.max(back.box.right, sentL.box.right), bottom: Math.max(back.box.bottom, sentL.box.bottom) } : back.box;
      const { changed } = changedPixels(overWhite(sentL, box), overWhite(back, box), { tol: 24 });
      if (!changed) continue;
      if (kind.ref || t.locked || t.status === 'existing' || t.warp) { left.locked.push(t.name || 'Tattoo'); continue; }
      if (SC.tattooSig(t) !== (trip.layers.find((x) => x.id === t.id) || {}).sig) { left.moved.push(t.name || 'Tattoo'); continue; }
      // ink drawn past the piece on its own layer becomes a new piece; the rest is the piece's new artwork
      const cover = document.createElement('canvas'), cw = back.box.right - back.box.left, ch = back.box.bottom - back.box.top; cover.width = cw; cover.height = ch; const cg = cover.getContext('2d', { willReadFrequently: true });
      cg.fillStyle = '#000'; for (const { p } of sentL.parts) { const gp = grow(p.map(([x, y]) => [x - back.box.left, y - back.box.top]), 1); cg.beginPath(); cg.moveTo(gp[0][0], gp[0][1]); cg.lineTo(gp[1][0], gp[1][1]); cg.lineTo(gp[2][0], gp[2][1]); cg.closePath(); cg.fill(); }
      const cm = cg.getImageData(0, 0, cw, ch).data; cover.width = cover.height = 0;
      const inside = (x, y) => cm[((y - back.box.top) * cw + (x - back.box.left)) * 4 + 3] > 0;
      const past = { box: back.box, rgba: back.rgba.slice() };
      const art = await sleeveArtFor(t, back, sentL);
      if (art && art.empty) left.erased.push(t.name || 'Tattoo'); else if (art) changes.push({ id: t.id, ...art, blend: layer.blend });
      for (const p of sleevePieces(past, ix, inside)) if (p.off) left.off++; else pieces.push({ ...p, name: (t.name || 'Tattoo') + ' extra' });
    } else {
      const base = kind.kind === 'new' && layer.name.trim().toLowerCase() !== SC.NEW_NAME.toLowerCase() && !/^layer \d+$/i.test(layer.name.trim()) ? cutText(layer.name.trim(), 100) : 'Sleeve piece';
      for (const p of sleevePieces(back, ix, null)) if (p.off) left.off++; else pieces.push({ ...p, name: base });
    }
  }
  const added = [];
  if (changes.length || pieces.length) {
    snapshot();
    for (const c of changes) {
      const was = state.tattoos.find((q) => q.id === c.id); if (!was) continue;
      const before = JSON.parse(JSON.stringify(was)), revision = applyArtworkRevision(state, c.id, c.key, c.aspect, { linked: false });
      state = revision.nextState;
      const q = state.tattoos.find((y) => y.id === c.id); if (!q) continue;
      keepVersion(before, q); keepInkInPlace(q, before, { widthScale: c.widthScale, shift: c.shift });
      delete q.adjust; // the look it had is drawn into the picture now
    }
    let n = 1;
    for (const p of pieces) {
      const nm = p.name === 'Sleeve piece' ? `Sleeve piece ${n++}` : p.name;
      const t = await addImage(p.url, nm, p.place); if (t) added.push(t);
    }
    if (added.length) selectedId = added[added.length - 1].id;
    commit(); flushSave();
  }
  const bits = [];
  if (changes.length) bits.push(changes.length === 1 ? `${state.tattoos.find((x) => x.id === changes[0].id)?.name || 'One tattoo'} has its new artwork` : `${changes.length} tattoos have new artwork`);
  if (added.length) bits.push(added.length === 1 ? 'one new piece is on the arm' : `${added.length} new pieces are on the arm`);
  let msg = bits.length ? bits.join(', and ').replace(/^./, (c) => c.toUpperCase()) + '. Undo puts it all back.' : 'Nothing in that file changed since it was sent.';
  if (left.locked.length) msg += ` ${left.locked.join(', ')} ${left.locked.length === 1 ? 'is' : 'are'} on your skin, locked or bent, so ${left.locked.length === 1 ? 'it was' : 'they were'} left as ${left.locked.length === 1 ? 'it was' : 'they were'}.`;
  if (left.moved.length) msg += ` ${left.moved.join(', ')} moved since the sleeve was sent, so ${left.moved.length === 1 ? 'its layer was' : 'their layers were'} left alone.`;
  if (left.erased.length) msg += ` ${left.erased.join(', ')} came back empty, so ${left.erased.length === 1 ? 'it stays' : 'they stay'} as before. Delete it in Layers if you meant to.`;
  if (left.off) msg += ' Ink drawn off the skin was left out.';
  if (left.hidden) msg += left.hidden === 1 ? ' A hidden layer was left out.' : ` ${left.hidden} hidden layers were left out.`;
  toast(msg, null, null, 8000);
  window.__lastSleeveBack = { changed: changes.map((c) => c.id), added: added.map((t) => t.id), left };
  if (added.length || changes.length) { markTried('sleeveCanvas'); if (added.length) userFocus(added[added.length - 1]); }
  return { added, changed: changes.map((c) => c.id) };
}
// The selected tattoo at three sizes on the body, side by side: a size smaller, as it is now and
// a size bigger, each labelled with its real width, to choose between or send to the artist.
// The tattoo itself never changes.
function sizeSteps(wIn) {
  const half = (v) => Math.max(0.5, Math.round(v * 2) / 2);
  let a = half(wIn * 0.72), b = half(wIn * 1.35);
  if (a >= wIn - 0.2) a = Math.max(0.5, half(wIn - 0.5)); if (b <= wIn + 0.2) b = half(wIn + 0.5);
  return a < wIn - 0.2 ? [a, wIn, b] : [wIn, b, half(b * 1.3)];
}
function sizesSheet() {
  const t = sel() && !sel().hidden ? sel() : state.tattoos.find((x) => !x.hidden);
  if (!t) return null;
  const k = state.heightCm / 175, toIn = (w) => w * 100 * k / 2.54, fromIn = (i) => i * 2.54 / 100 / k;
  // a bent tattoo reads the width it fills on the skin, and each step scales the tattoo to fill that width
  const bw = shownSize(t).width / t.width || 1, nowIn = toIn(t.width) * bw, sizes = sizeSteps(nowIn), w0 = t.width;
  if (bw !== 1) markTried('sizesBent');
  const oldCur = { ...cur }, oldGoal = { ...goal }, oldGlide = glide, inset = curInset;
  const W = canvas.width, H = canvas.height, side = Math.min(W, H), sx = Math.round((W - side) / 2), sy = Math.round((H - side) / 2);
  const tile = Math.min(side, 900), pad = Math.round(tile * 0.03), lab = Math.round(tile * 0.13), head = Math.round(tile * 0.15);
  const out = document.createElement('canvas'); out.width = tile * 3 + pad * 4; out.height = head + tile + lab + pad;
  const g = out.getContext('2d'); g.fillStyle = '#16171c'; g.fillRect(0, 0, out.width, out.height);
  g.textBaseline = 'middle'; g.textAlign = 'center';
  try {
    curInset = 0; applyInset();
    // the same view for all three, framed round the biggest
    focusTattoo(t); const spot = shotSpot(t), tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2)), big = fromIn(Math.max(...sizes));
    goal.tx = spot.pos[0]; goal.ty = spot.pos[1]; goal.tz = spot.pos[2]; goal.roll = 0;
    goal.r = THREE.MathUtils.clamp((Math.max(big, big / shownSize(t).aspect) * 1.6 + 0.08) / (2 * tn * Math.min(1, camera.aspect)), 0.3, 3.4);
    Object.assign(cur, goal); glide = false; applyCam();
    exporting = true;
    sizes.forEach((inch, i) => {
      t.width = Math.abs(inch - nowIn) < 0.01 ? w0 : fromIn(inch) / bw; syncDecals();
      poseView.withPosed(() => renderer.render(scene, camera), posedInk());
      const x = pad + i * (tile + pad), y = head, now = Math.abs(inch - nowIn) < 0.01;
      g.drawImage(canvas, sx, sy, side, side, x, y, tile, tile);
      if (now) { g.strokeStyle = '#8b7bff'; g.lineWidth = Math.max(4, tile * 0.008); g.strokeRect(x + g.lineWidth / 2, y + g.lineWidth / 2, tile - g.lineWidth, tile - g.lineWidth); }
      const inTxt = inch < 10 ? (Math.round(inch * 10) / 10).toString() : Math.round(inch).toString(), cm = inch * 2.54;
      g.fillStyle = '#f2f2f5'; g.font = `600 ${Math.round(lab * 0.36)}px -apple-system, system-ui, sans-serif`;
      g.fillText(`${inTxt} in wide (${cm < 9.95 ? cm.toFixed(1) : Math.round(cm)} cm)`, x + tile / 2, y + tile + lab * 0.36);
      g.fillStyle = now ? '#b3a9ff' : '#9a9cab'; g.font = `${Math.round(lab * 0.26)}px -apple-system, system-ui, sans-serif`;
      g.fillText(now ? 'As it is now' : inch < nowIn ? 'Smaller' : 'Bigger', x + tile / 2, y + tile + lab * 0.74);
    });
  } finally {
    t.width = w0; exporting = false; syncDecals();
    Object.assign(cur, oldCur); Object.assign(goal, oldGoal); glide = oldGlide; curInset = inset; applyInset(); applyCam(); needsRender = true;
  }
  g.fillStyle = '#f2f2f5'; g.font = `600 ${Math.round(head * 0.3)}px -apple-system, system-ui, sans-serif`;
  g.fillText(`${t.name || 'This tattoo'} at three sizes`, out.width / 2, head * 0.42);
  g.fillStyle = '#9a9cab'; g.font = `${Math.round(head * 0.19)}px -apple-system, system-ui, sans-serif`;
  const hInch = state.heightCm / 2.54;
  g.fillText(`On a body ${Math.floor(hInch / 12)} ft ${Math.round(hInch % 12)} in tall. Widths are across the skin.`, out.width / 2, head * 0.78);
  sizesLast = { tile, pad, head, lab, id: t.id, sizes };
  return out.toDataURL('image/png');
}
let sizesLast = null;
// The tattoo in four poses, as one picture: standing, then three poses that move the skin under
// it (an arm tattoo gets that arm flexed, overhead and forward; a leg tattoo a knee lift, a
// squat and a stride; a torso tattoo arms overhead, a turn and a stretch). The live pose, view
// and motion come back exactly as they were.
function posesPicked(t) {
  const tri = startTriangle(t), I = bodyGeo.index.array, sum = new Map();
  for (let j = 0; j < 3; j++) for (const [n, w] of vertexBones(I[tri * 3 + j])) sum.set(n, (sum.get(n) || 0) + w);
  return posesFor([...sum], t.normal[2] >= 0);
}
// A camera direction that sees the spot with nothing of the body in front of it: as square to the
// skin as it can be, a little from above or below at most, and never through the head or an arm.
function clearView(spot, r) {
  const n = new V3(...spot.normal).normalize(), at = new V3(...spot.pos), dir = new V3(), from = new V3();
  let best = null;
  poseView.withPosed(() => {
    for (const phi of [1.57, 1.3, 1.85, 1.05, 2.05]) for (let k = 0; k < 24; k++) {
      const theta = k / 24 * Math.PI * 2, s = Math.sin(phi);
      dir.set(s * Math.sin(theta), Math.cos(phi), s * Math.cos(theta));
      const facing = dir.dot(n); if (facing < 0.25) continue;
      const score = facing - Math.abs(phi - 1.57) * 0.15;
      if (best && score <= best.score) continue;
      from.copy(at).addScaledVector(dir, r); ray.set(from, dir.clone().negate()); ray.far = r + 0.02;
      const h = ray.intersectObject(body, false)[0];
      if (h && h.distance < r - 0.015) continue; // something is in the way
      best = { score, theta, phi };
    }
  });
  ray.far = Infinity;
  return best ? { theta: best.theta, phi: best.phi } : {};
}
function posesSheet() {
  const t = sel() && !sel().hidden ? sel() : state.tattoos.find((x) => !x.hidden);
  if (!t) return null;
  const pick = posesPicked(t);
  const oldCur = { ...cur }, oldGoal = { ...goal }, oldGlide = glide, inset = curInset, pose = poseView.snapshot();
  const W = canvas.width, H = canvas.height, side = Math.min(W, H), sx = Math.round((W - side) / 2), sy = Math.round((H - side) / 2);
  const tile = Math.min(side, 1100), pad = Math.round(tile * 0.03), lab = Math.round(tile * 0.085), head = Math.round(tile * 0.12);
  const out = document.createElement('canvas'); out.width = tile * 2 + pad * 3; out.height = head + (tile + lab) * 2 + pad * 2;
  const g = out.getContext('2d'); g.fillStyle = '#16171c'; g.fillRect(0, 0, out.width, out.height);
  g.fillStyle = '#f2f2f5'; g.textBaseline = 'middle'; g.textAlign = 'center';
  const tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  try {
    curInset = 0; applyInset(); exporting = true; syncDecals();
    pick.keys.forEach((k, i) => {
      poseView.showNow(k);
      // straight at the tattoo where this pose puts it, with enough body round it to see the pose
      focusTattoo(t); const spot = shotSpot(t);
      goal.tx = spot.pos[0]; goal.ty = spot.pos[1]; goal.tz = spot.pos[2]; goal.roll = 0;
      goal.r = THREE.MathUtils.clamp((spot.ext * 4 + 0.36) / (2 * tn * Math.min(1, camera.aspect)), 0.7, 3.2);
      Object.assign(goal, clearView(spot, goal.r));
      Object.assign(cur, goal); glide = false; applyCam();
      poseView.withPosed(() => renderer.render(scene, camera), posedInk());
      const x = pad + (i % 2) * (tile + pad), y = head + Math.floor(i / 2) * (tile + lab + pad);
      g.drawImage(canvas, sx, sy, side, side, x, y, tile, tile);
      g.font = `600 ${Math.round(lab * 0.42)}px -apple-system, system-ui, sans-serif`;
      g.fillText(POSE_CATALOG[k].label, x + tile / 2, y + tile + lab / 2);
    });
  } finally {
    exporting = false; poseView.restore(pose); syncDecals();
    Object.assign(cur, oldCur); Object.assign(goal, oldGoal); glide = oldGlide; curInset = inset; applyInset(); applyCam(); needsRender = true;
    if (typeof renderPose === 'function') renderPose();
  }
  g.font = `600 ${Math.round(head * 0.3)}px -apple-system, system-ui, sans-serif`;
  g.fillText(`${t.name || 'This tattoo'} as you move`, out.width / 2, head * 0.42);
  g.fillStyle = '#9a9cab'; g.font = `${Math.round(head * 0.19)}px -apple-system, system-ui, sans-serif`;
  g.fillText('How it stretches and turns with the body.', out.width / 2, head * 0.78);
  posesLast = { tile, pad, head, lab, id: t.id, keys: pick.keys, region: pick.region };
  return out.toDataURL('image/png');
}
let posesLast = null;
async function artistPacket(name, pieces, extras, allowed) {
  const oldCur = {...cur}, oldGoal = {...goal}, oldGlide = glide;
  const views = withReviewedInk(pieces, () => {
    try {
      return [['Front',0],['Right',Math.PI/2],['Back',Math.PI],['Left',-Math.PI/2]].map(([label, theta]) => {
        fullBody(theta); Object.assign(cur, goal); applyCam();
        return { label, dataUrl: shot(false) };
      });
    } finally {
      Object.assign(cur, oldCur); Object.assign(goal, oldGoal); glide = oldGlide; applyCam();
    }
  });
  // Build fresh flat artwork even when the original shares its image key. The writer
  // never receives the project image library, previous versions or excluded layers.
  const tattoos = [];
  for (const t of pieces) {
    const art = state.artworks?.[t.artworkId];
    const { width, aspect } = shownSize(t);
    const piece = { id: t.id, name: t.name, status: t.status, locked: t.locked, width, aspect, current: artThumb(t, 2048, true) };
    if (extras.Originals) piece.original = await dataOf(images[art?.source] || images[t.sourceImg]);
    if (extras.Notes) Object.assign(piece, { made: t.made, note: t.note, notes: t.notes, artNotes: art?.notes });
    tattoos.push(piece);
  }
  const notes = !extras.Notes ? [] : Array.isArray(state.notes) ? state.notes.filter(n => allowed(n)) : extras.Plan ? state.notes : [];
  const drawings = extras.Drawings && Array.isArray(state.drawings) ? state.drawings.filter(d => allowed(d, true)) : [];
  const html = makeArtistPacket({ name, heightCm: state.heightCm, views, tattoos, notes, drawings,
    includeOriginals: extras.Originals, bodySurface: { positions: bodyGeo.attributes.position.array, index: bodyGeo.index.array } });
  return { html, filename: 'ink-atlas-artist-packet.html' };
}
function planningPreview() {
  shot(false);
  const preview=document.createElement('canvas'); const scale=Math.min(1,640/canvas.width,640/canvas.height);
  preview.width=Math.max(1,Math.round(canvas.width*scale));preview.height=Math.max(1,Math.round(canvas.height*scale));
  preview.getContext('2d').drawImage(canvas,0,0,preview.width,preview.height);
  return preview.toDataURL('image/jpeg',.8);
}
async function artistSheet() {
  const view = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = shot(false); });
  const c = document.createElement('canvas'); c.width = 1800; c.height = 1300; const g = c.getContext('2d');
  g.fillStyle = '#fbfaf8'; g.fillRect(0, 0, c.width, c.height);
  const bx = 50, by = 50, bw = 980, bh = 1200; const s = Math.max(bw / view.width, bh / view.height); const sw = bw / s, sh = bh / s;
  g.drawImage(view, (view.width - sw) / 2, (view.height - sh) / 2, sw, sh, bx, by, bw, bh);
  g.fillStyle = '#17181d'; g.font = '600 46px "Bricolage Grotesque", system-ui, sans-serif'; g.fillText('Ink It Through placement sheet', 1080, 104);
  g.font = '24px Figtree, system-ui, sans-serif'; g.fillStyle = '#5b6070';
  const inch = state.heightCm / 2.54; g.fillText(`${new Date().toLocaleDateString()}  ·  body height ${Math.floor(inch / 12)} ft ${Math.round(inch % 12)} in`, 1080, 146);
  let y = 200; const list = state.tattoos.filter((t) => !t.hidden && viewShows(t)).slice(0, 7);
  for (const t of list) {
    g.fillStyle = '#fff'; g.strokeStyle = '#dcd9d2'; g.lineWidth = 2; g.fillRect(1080, y, 130, 130); g.strokeRect(1080, y, 130, 130);
    // the thumbnail reads as the tattoo does on the body: bent, mirrored and upside down as it is there
    if (t.flip || t.imageTopDown === false || warpOf(t)) markTried('flatFiles');
    const dr = asDrawn(t, 512), im = dr.im; if (im) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.min(114 / iw, 114 / ih), w = iw * k, h = ih * k; g.save(); g.translate(1145, y + 65); g.scale(dr.t.flip ? -1 : 1, dr.t.imageTopDown === false ? -1 : 1); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
    g.fillStyle = '#17181d'; g.font = '600 28px Figtree, system-ui, sans-serif'; g.fillText(fitText((x) => g.measureText(x).width, t.name || 'Tattoo', 500), 1236, y + 50);
    g.fillStyle = '#5b6070'; g.font = '23px Figtree, system-ui, sans-serif'; g.fillText(sizeText(t).replace(/\s+/g, ' '), 1236, y + 90);
    const extra = t.status === 'existing' ? madeText(t.made) : (t.note || '').replace(/\s+/g, ' ');
    if (extra) { g.font = 'italic 21px Figtree, system-ui, sans-serif'; g.fillText(fitText((x) => g.measureText(x).width, extra, 500), 1236, y + 124); }
    y += 152;
  }
  g.fillStyle = '#8a8f9c'; g.font = '20px Figtree, system-ui, sans-serif'; g.fillText('Sizes are approximate. Confirm scale on skin with your artist.', 1080, 1250);
  return c.toDataURL('image/png');
}
let previewFile = null;
// The Share pictures take a second or three to draw, and the work holds the screen still, so a tap
// used to look like nothing happened and a second tap made a second picture. The tapped card now
// says it is making the picture, the iPad draws that first, then the work runs; other taps on these
// cards wait until it is done (QA batch 52).
const SLOW_CARDS = new Set(['cSheet', 'cLabels', 'cView', 'cCompare', 'cSizes', 'cPoses', 'cMirror', 'cSleeve', 'cDistance', 'cAging', 'cBodyChange']);
var workingCard = null, workingTimer = 0, workEnded = -1e9; // var: toast() can run before this line
function workDone() {
  const c = workingCard; if (!c) return; workingCard = null; workEnded = performance.now(); clearTimeout(workingTimer);
  c.classList.remove('working'); c.removeAttribute('aria-busy');
  const s = c.querySelector('span'); if (s && s.dataset.was != null) { s.textContent = s.dataset.was; delete s.dataset.was; }
}
document.addEventListener('click', (e) => {
  const c = e.target && e.target.closest && e.target.closest('.card[id]'); if (!c || !SLOW_CARDS.has(c.id)) return;
  if (c.dataset.go) return; // the run itself, after the card has been drawn
  e.stopImmediatePropagation(); e.preventDefault();
  // a tap made while the picture was being drawn arrives after it: it is the same tap twice, not a new ask
  // (the tap pressed again once a big project's pictures are open is the first press going through,
  // not a second one: the wait's own toast ended the card's work, so it is often under half a second)
  if (workingCard || c.closest('[hidden]') || (performance.now() - workEnded < 500 && c.dataset.waited !== '1')) return;
  workingCard = c; c.classList.add('working'); c.setAttribute('aria-busy', 'true'); markTried('cardWorking');
  const s = c.querySelector('span'); if (s) { s.dataset.was = s.textContent; s.textContent = 'Making the picture…'; }
  let ran = false;
  const go = () => {
    if (ran) return; ran = true; c.dataset.go = '1';
    try { c.click(); } finally { delete c.dataset.go; setTimeout(() => { if (workingCard === c && $('#share').hidden) workDone(); }, 0); }
  };
  requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 150);
  workingTimer = setTimeout(workDone, 20000);
}, true);
function showPreview(url, filename, title) {
  workDone();
  previewFile = { url, filename }; $('#pvImg').src = url; $('#pvTitle').textContent = title;
  $('#pvSave').hidden = false;
  $('#pvNote').textContent = canShareFiles()
    ? 'Save opens the share sheet to send it or keep it in Files. You can also touch and hold the picture to copy or share it.'
    : 'Save downloads the picture. You can also touch and hold it to save, copy or share it.'
  $('#pvName').textContent = 'Saves as ' + peekFileName(filename);
  toggle('#planMenu', false); toggle('#share', false); toggle('#preview', true);
}
// Once the preview closes, the picture goes too: a Share picture is a few megabytes as text and many
// more drawn, and it used to stay held until the next one (an iPad closes a page that holds too much)
// (QA batch 73).
new MutationObserver(() => {
  if (!$('#preview').hidden) return;
  previewFile = null; const im = $('#pvImg'); if (im.getAttribute('src')) im.removeAttribute('src');
}).observe($('#preview'), { attributes: true, attributeFilter: ['hidden'] });
async function saveFile(filename, data) {
  try {
    const r = await shareOrDownload(filename, data), name = lastFileName() || filename;
    if (r === 'shared') toast('Shared ' + name);
    else if (r === 'downloaded') toast('Saved ' + name + ' to your downloads');
    if (r === 'shared' || r === 'downloaded') markTried('fileNames');
    return r;
  } catch (err) { toast(couldNot('save', err)); }
}
$('#pvSave').addEventListener('click', async () => { if (!previewFile) return; const f = previewFile; await saveFile(f.filename, dataUrlBlob(f.url)); if (previewFile === f) $('#pvName').textContent = 'Saves as ' + peekFileName(f.filename); });
$('#cView').addEventListener('click', () => showPreview(shot(false), 'ink-atlas-view.png', 'Picture of this view'));
$('#cPoses').addEventListener('click', () => { const url = posesSheet(); if (!url) { toast(hiddenWhy() || 'Add a tattoo first, then try this.'); return; } markTried('poses-sheet'); showPreview(url, 'ink-atlas-poses.png', 'As you move'); });
// the plan as a message: every planned tattoo in a few lines, for a text to the artist
function planMessageText() {
  const k = (state.heightCm || 175) / 175, size = (t0) => { const t = shownSize(t0), w = t.width * 100 * k, h = w / t.aspect; return `${(w / 2.54).toFixed(1)} × ${(h / 2.54).toFixed(1)} in (${w.toFixed(0)} × ${h.toFixed(0)} cm)`; };
  const shown = state.tattoos.filter((t) => !t.hidden);
  const planned = shown.filter((t) => t.status !== 'existing').map((t) => {
    const w = whereOf(t), hrs = hoursOf(t), plan = t.sittings && t.sittings.start ? sitPlan(t) : null;
    return { name: t.name, size: size(t), where: w ? w.line : '', time: hrs ? sessionText(hrs, 0) : '', first: plan && plan.sittings[0].date ? dayWords(plan.sittings[0].date) : '', one: !!plan && plan.sittings.length < 2, note: t.note || '' };
  });
  const onMe = shown.filter((t) => t.status === 'existing').map((t) => { const w = whereOf(t); return { name: t.name, where: w ? w.where : '' }; });
  return planMessage(planned, onMe);
}
$('#cMessage').addEventListener('click', async () => {
  const text = planMessageText(); if (!text) { toast(hiddenWhy(true) || 'Mark a tattoo as planned first, then try this.'); return; }
  markTried('message');
  if (navigator.share && (!navigator.canShare || navigator.canShare({ text }))) {
    // InvalidStateError: the share sheet from a first tap is still up, so a double tap does nothing more
    try { await navigator.share({ text }); return; } catch (err) { if (err && (err.name === 'AbortError' || err.name === 'InvalidStateError')) return; }
  }
  try { await navigator.clipboard.writeText(text); toast('Copied. Paste it into a message to your artist.'); return; } catch {}
  const how = await shareOrDownload('tattoo-plan.txt', new Blob([text], { type: 'text/plain' }));
  if (how === 'shared' || how === 'downloaded') toast('Saved as a text file.');
});
$('#cSizes').addEventListener('click', () => { const url = sizesSheet(); if (!url) { toast(hiddenWhy() || 'Add a tattoo first, then try this.'); return; } markTried('sizes-sheet'); showPreview(url, 'ink-atlas-sizes.png', 'Three sizes'); });
$('#cSleeve').addEventListener('click', () => { const url = sleeveMap(); if (!url) { toast('The map could not be made just now.'); return; } markTried('sleeve'); showPreview(url, 'ink-atlas-arms-and-legs.png', 'Arms and legs, unrolled'); });
$('#cBodyChange').addEventListener('click', async () => { const url = await bodyChangeSheet(); if (url === 'pose') { poseFirst('Turn off the pose first, then try this picture.'); return; } if (!url) { toast(hiddenWhy() || 'Add a tattoo first.'); return; } markTried('bodyChange'); showPreview(url, 'ink-atlas-if-your-body-changes.png', 'If your body changes'); });
$('#cDistance').addEventListener('click', async () => { const url = await distanceSheet(); if (!url) { toast(hiddenWhy() || 'Add a tattoo first, then try this.'); return; } markTried('distance'); showPreview(url, 'ink-atlas-distance.png', 'From a distance'); });
$('#cAging').addEventListener('click', () => { const url = agingSheet(); if (!url) { toast(hiddenWhy() || 'Add a tattoo first, then try this.'); return; } markTried('aging-sheet'); showPreview(url, 'ink-atlas-aging.png', 'How it may age'); });
$('#cLabels').addEventListener('click', () => { const url = labelsShot(); if (url === null) { toast(hiddenWhy() || 'Add a tattoo first, then try this.'); return; } if (!url) { toast('Turn the body so a tattoo faces you, then try this.'); return; } markTried('labels'); showPreview(url, 'ink-atlas-sizes-labelled.png', 'Picture with sizes'); });
$('#cMirror').addEventListener('click', () => { const url = mirrorShot(); if (!url) { toast(hiddenWhy() || 'Add a tattoo first.'); return; } markTried('mirror'); showPreview(url, 'ink-atlas-mirror.png', 'In a mirror'); });
$('#cCompare').addEventListener('click', () => { const url = compareShot(); if (!url) { toast(hiddenWhy(true) || 'Mark a tattoo as planned to see before and after.'); return; } markTried('compare-shot'); showPreview(url, 'ink-atlas-before-after.png', 'Before and after'); });
$('#cSheet').addEventListener('click', async () => { if (!state.tattoos.length) { toast('Add a tattoo first, then try this.'); return; } showPreview(await artistSheet(), 'ink-atlas-artist-sheet.png', 'Artist sheet'); });
// At the shop: the iPad held up for the artist, one planned piece at a time. A close picture on the
// body and the whole body from the same side with the spot ringed, the artwork, its size, where it
// sits, the time, the note for the artist, its references and open comments, with Real size on
// screen and the stencil for that piece. View only: the camera, pose and selection stay as they were.
const shop = { list: [], i: 0, pics: new Map(), run: 0, x: null };
function shopPieces() { return state.tattoos.filter((t) => t.status !== 'existing' && !t.hidden); }
function shopShots(t, wholeAspect = 0.55) {
  const oldCur = { ...cur }, oldGoal = { ...goal }, oldGlide = glide, inset = curInset;
  const W = canvas.width, H = canvas.height, tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const cut = (w, h) => { const c = document.createElement('canvas'), k = Math.min(1, 1100 / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(canvas, Math.round((W - w) / 2), Math.round((H - h) / 2), w, h, 0, 0, c.width, c.height); return c; };
  let near = null, whole = null;
  try {
    curInset = 0; applyInset(); exporting = true; syncDecals();
    const spot = shotSpot(t), side = Math.min(W, H);
    const rNear = THREE.MathUtils.clamp((spot.ext * 1.8 + 0.1) / (2 * tn * Math.min(1, camera.aspect)), 0.3, 2.6);
    const view = clearView(spot, rNear), theta = view.theta != null ? view.theta : goal.theta, phi = view.phi != null ? view.phi : 1.5;
    Object.assign(goal, { tx: spot.pos[0], ty: spot.pos[1], tz: spot.pos[2], roll: 0, r: rNear, theta, phi });
    Object.assign(cur, goal); glide = false; applyCam();
    poseView.withPosed(() => renderer.render(scene, camera), posedInk());
    near = cut(side, side);
    // the whole body from the same side, a tall picture, with a ring round the piece
    // cut to the shape of the place it shows in, far enough back that the arms fit across
    const ww = Math.min(W, Math.round(H * wholeAspect)), a = ww / H;
    Object.assign(goal, { tx: 0, ty: 0.86, tz: 0.02, roll: 0, r: Math.max(2.2 / (2 * tn), 1.3 / (2 * tn * a)), theta, phi: 1.5 });
    Object.assign(cur, goal); applyCam();
    poseView.withPosed(() => renderer.render(scene, camera), posedInk());
    whole = cut(ww, H);
    camera.updateMatrixWorld();
    const p = new V3(...spot.pos).project(camera);
    const k = whole.height / H, x = ((p.x + 1) / 2 * W - (W - ww) / 2) * k, y = (1 - p.y) / 2 * H * k;
    const rr = Math.max(14, spot.ext / (2 * goal.r * tn) * H * k * 0.75 + 10), g = whole.getContext('2d');
    g.lineWidth = Math.max(3, whole.height / 220); g.strokeStyle = '#ff5a7a'; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.stroke();
  } finally {
    exporting = false; syncDecals();
    Object.assign(cur, oldCur); Object.assign(goal, oldGoal); glide = oldGlide; curInset = inset; applyInset(); applyCam(); needsRender = true;
  }
  return { near: near.toDataURL('image/jpeg', 0.9), whole: whole.toDataURL('image/jpeg', 0.9) };
}
async function renderShop() {
  const t = shop.list[shop.i]; if (!t || $('#shop').hidden) return;
  const run = ++shop.run, n = shop.list.length;
  $('#spCount').textContent = n > 1 ? `At the shop: ${shop.i + 1} of ${n}` : 'At the shop';
  $('#spName').textContent = t.name || 'Tattoo';
  const { w, h } = inchesOf(shownSize(t));
  $('#spSize').textContent = `${w.toFixed(1)} × ${h.toFixed(1)} in  ·  ${Math.round(w * 2.54)} × ${Math.round(h * 2.54)} cm`;
  const where = whereOf(t); $('#spWhere').textContent = where ? where.line : ''; $('#spWhere').hidden = !where;
  const hrs = hoursOf(t); $('#spTime').textContent = hrs ? 'Time to tattoo: ' + sessionText(hrs, 0) : ''; $('#spTime').hidden = !hrs;
  $('#spNote').textContent = t.note ? 'Note for you: ' + t.note : ''; $('#spNote').hidden = !t.note;
  const comments = pinNotes().filter((x) => x.tattooId === t.id && !x.done);
  $('#spComments').replaceChildren(...comments.map((x) => el('li', { text: (x.by ? x.by + ': ' : '') + x.text })));
  $('#spComments').hidden = !comments.length;
  $('#spPrev').disabled = shop.i === 0; $('#spNext').disabled = shop.i >= n - 1; $('#spNav').hidden = n < 2;
  $('#spDots').replaceChildren(...shop.list.map((_, j) => el('i', { class: j === shop.i ? 'on' : '' })));
  const refs = refList().filter((r) => r.tattooId === t.id);
  $('#spRefs').replaceChildren(); $('#spRefs').hidden = !refs.length;
  // the artwork as it sits on the body: bent, mirrored and upside down as it is there
  if (!imgEls[t.img]) await loadImg(t.img); if (run !== shop.run) return;
  const d = asDrawn(t, 512); let src = images[t.img] || '';
  if (d.im && d.im !== imgEls[t.img]) src = d.im.toDataURL();
  $('#spArtImg').src = src; $('#spArtImg').style.transform = `scale(${d.t.flip ? -1 : 1},${d.t.imageTopDown === false ? -1 : 1})`;
  let pics = shop.pics.get(t.id);
  if (!pics) {
    $('#spNear').removeAttribute('src'); $('#spWhole').removeAttribute('src');
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); if (run !== shop.run) return;
    const wb = $('#spWhole').getBoundingClientRect();
    pics = shopShots(t, wb.width > 40 && wb.height > 40 ? Math.max(0.3, Math.min(1, wb.width / wb.height)) : 0.55); shop.pics.set(t.id, pics);
  }
  $('#spNear').src = pics.near; $('#spWhole').src = pics.whole;
  for (const r of refs) {
    const thumb = await refThumb(r.img, 240); if (run !== shop.run) return; if (!thumb) continue;
    $('#spRefs').append(el('button', { type: 'button', 'aria-label': r.note ? 'Reference: ' + r.note : 'Reference picture', onclick: () => shopBig(images[r.img]) }, el('img', { src: thumb, alt: '', draggable: 'false' })));
  }
  window.__shop = { i: shop.i, n, id: t.id, refs: $('#spRefs').children.length, comments: comments.length, pics: !!pics };
}
function shopBig(src) { if (!src) return; $('#spBigImg').src = src; $('#spBig').hidden = false; }
function shopStep(d) { const i = Math.max(0, Math.min(shop.list.length - 1, shop.i + d)); if (i === shop.i) return; shop.i = i; $('#spBig').hidden = true; renderShop(); }
function openShop() {
  const list = shopPieces(); if (!list.length) { toast(hiddenWhy(true) || 'Mark a tattoo as planned first, then show it here.'); return; }
  cancelGesture(); toggle('#share', false);
  shop.list = list; shop.pics.clear(); const at = list.findIndex((t) => t.id === selectedId); shop.i = at >= 0 ? at : 0;
  $('#spBig').hidden = true; $('#shop').hidden = false; markTried('atShop'); renderShop();
}
function closeShop() { $('#shop').hidden = true; $('#spBig').hidden = true; shop.run++; shop.pics.clear(); window.__shop = null; }
$('#cShop').addEventListener('click', openShop);
$('#spDone').addEventListener('click', closeShop);
$('#spPrev').addEventListener('click', () => shopStep(-1));
$('#spNext').addEventListener('click', () => shopStep(1));
$('#spBig').addEventListener('click', () => { $('#spBig').hidden = true; });
$('#spNear').addEventListener('click', () => shopBig($('#spNear').src));
$('#spWhole').addEventListener('click', () => shopBig($('#spWhole').src));
$('#spReal').addEventListener('click', () => { const t = shop.list[shop.i]; if (t) showRealSize(true, t.id); });
$('#spStencil').addEventListener('click', () => { const t = shop.list[shop.i]; if (t) showStencil(true, t.id); });
// a sideways swipe on the piece goes to the next or the one before
$('#spCard').addEventListener('pointerdown', (e) => { shop.x = e.isPrimary ? { x: e.clientX, y: e.clientY, at: e.timeStamp } : null; });
$('#spCard').addEventListener('pointerup', (e) => {
  const s = shop.x; shop.x = null; if (!s || !e.isPrimary) return;
  const dx = e.clientX - s.x, dy = e.clientY - s.y;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && e.timeStamp - s.at < 800) shopStep(dx < 0 ? 1 : -1);
});
$('#spCard').addEventListener('pointercancel', () => { shop.x = null; });
// its keys stay inside it, above Real size and the stencil
window.addEventListener('keydown', (e) => {
  if ($('#shop').hidden || !$('#realSize').hidden || !$('#stencil').hidden) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { shopStep(e.key === 'ArrowRight' ? 1 : -1); }
  else if (e.key === 'Escape') { if (!$('#spBig').hidden) $('#spBig').hidden = true; else closeShop(); }
  else if (!(e.metaKey || e.ctrlKey)) return;
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
// Procreate colour palette: skin tone, its shade and highlight, then the project's ink colours.
// Built when the Share sheet opens, so the tap hands the file straight to the share sheet.
let paletteReady = null;
async function buildPalette() {
  const pics = [];
  for (const key of new Set(state.tattoos.filter((t) => !t.hidden).map((t) => t.img))) {
    const src = images[key]; if (!src) continue;
    try {
      const im = new Image(); im.src = src; await im.decode();
      const k = Math.min(1, 160 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height); pics.push(g.getImageData(0, 0, c.width, c.height).data);
    } catch (_) { /* a picture that will not open adds no colours */ }
  }
  const colours = [...skinSet(skinColor()), ...inkColours(pics, { max: 12 })];
  const name = 'Ink It Through ' + (state.projectName || 'My tattoos');
  return { name, colours, blob: swatchesFile(name, colours), file: (state.projectName || 'Ink It Through').replace(/[^\w\- ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50) + ' colours.swatches' };
}
$('#cSwatches').addEventListener('click', async () => {
  markTried('palette');
  const p = await (paletteReady || (paletteReady = buildPalette()));
  toggle('#share', false); paletteReady = null;
  await saveFile(p.file, p.blob);
});
$('#cPacket').addEventListener('click', () => reviewShare(false));
function bodySignature(){return JSON.stringify([state.figure,state.muscle,state.weight,Object.keys(state.fit||{}).sort().map(k=>[k,state.fit[k]]),state.genitals,state.heightCm]);}
async function sketchPatch() {
  cancelGesture();toggle('#share',false);
  let geometry;
  try {const {createPatchGuide,openPatchExchange}=await import('./procreate-patch.js');
    let pending=state.sketchPatch;
    if(!pending){const selected=sel();const choices=[{id:'view',name:'Current view',spot:viewCenterSpot(),width:.18}];
      if(selected)choices.unshift({id:'selected',name:'Selected tattoo area',spot:selected,width:selected.width,rot:selected.rot,wrap:selected.wrap});
      for(const [id,name,o,d,width] of [['chest','Front chest',[0,1.3,2],[0,0,-1],.22],['back','Upper back',[0,1.3,-2],[0,0,1],.22],['arm','Upper arm',[2,1.13,.04],[-1,0,0],.11],['forearm','Forearm',[2,.95,.04],[-1,0,0],.10],['thigh','Front thigh',[.1,.52,2],[0,0,-1],.16]])choices.push({id,name,spot:surfaceAt(new V3(...o),new V3(...d)),width});
      const {choosePatchArea}=await import('./procreate-patch.js');const id=await choosePatchArea(choices.map(c=>({id:c.id,name:c.name,disabled:!c.spot})));if(!id)return;const choice=choices.find(c=>c.id===id),spot=choice.spot;
      const patch={pos:[...spot.pos],normal:[...spot.normal],width:choice.width,aspect:1,rot:choice.rot || 0,wrap:choice.wrap || 0,bend:0,taper:0};
      const shape=bodySignature();
      geometry=decalGeometry(patch);
      const guide=await createPatchGuide({positions:geometry.attributes.position.array,uvs:Float32Array.from(geometry.attributes.uv.array,v=>(v-UV_MARGIN)/(1-2*UV_MARGIN)),label:choice.name,widthCm:patch.width*100*state.heightCm/175});
      const {makePatchReference}=await import('./patch-reference.js');const existingInk=makePatchReference(geometry,state.tattoos.filter(t=>t.status==='existing'&&!t.hidden).map(t=>decals[t.id]).filter(d=>d&&d.tex).map(d=>({geometry:d.mesh.geometry,texture:d.tex})),UV_MARGIN);
      pending={id:uid(),patch,shape,guide:guide.dataUrl,maskTriangles:guide.maskTriangles,existingInk};snapshot();state.sketchPatch=pending;commit();await flushSave();
    }
    const pendingId=pending.id;
    await openPatchExchange({guide:pending.guide,existingInk:pending.existingInk,maskTriangles:pending.maskTriangles,onDiscard:()=>{
      if(state.sketchPatch?.id!==pendingId)throw new Error('The pending patch changed. Reopen to review it.');snapshot();delete state.sketchPatch;commit();
    },onApply:async result=>{
      if(state.sketchPatch?.id!==pendingId)throw new Error('The pending patch changed. Reopen to review it.');
      if(bodySignature()!==pending.shape)throw new Error('The body changed. Restore its earlier shape, or discard this guide and create a fresh patch.');
      snapshot();const t=await addImage(result.dataUrl,'Procreate patch',pending.patch);if(!t)throw new Error('The returned artwork could not be added.');t.status='planned';selectedId=t.id;delete state.sketchPatch;commit();userFocus(t);toast('Returned artwork added as a new planned tattoo.');
    }});
  }catch(e){toast(couldNot('open Sketch on a body patch',e));}finally{geometry?.dispose();}
}
$('#cSketch').addEventListener('click',sketchPatch);
$('#cBlank').addEventListener('click', () => showPreview(shot(true), 'ink-atlas-blank-body.png', 'Blank body to sketch on'));
$('#cGlb').addEventListener('click',async()=>{
 toggle('#share',false);try{const {exportSceneGlb}=await import('./three-export.js');let result;try{result=await exportSceneGlb(previewInput());}finally{freeExportMaterials();}await saveFile('ink-atlas-neutral-model.glb',result.blob);}catch(e){toast(couldNot('make the 3D file',e));}
});
$('#cObj').addEventListener('click',async()=>{toggle('#share',false);try{const {exportSceneObjPackage}=await import('./obj-export.js');let result;try{result=await exportSceneObjPackage(previewInput());}finally{freeExportMaterials();}await saveFile('ink-atlas-neutral-obj.zip',result.blob);}catch(e){toast(couldNot('make the OBJ file',e));}});
// Tattoos painted into one skin texture on the body's own UVs (src/uv-bake.js).
// One big file at a time (2026-12-03 QA): the 3D body and the sleeve canvas take several seconds, and
// Share or Procreate can be opened again meanwhile. A second tap then made a second file, and the two
// runs shared the export materials, so the first one's clean up could pull them from under the second.
// While one is being made, another ask says so and makes nothing.
let modelBusy = '';
function oneModelAtATime(what, fn) {
  if (modelBusy) { toast(`Still making ${modelBusy}. It saves by itself when it’s ready.`); markTried('modelOnce'); return Promise.resolve(null); }
  modelBusy = what; fileWork++;
  return Promise.resolve().then(fn).finally(() => { modelBusy = ''; fileWork--; if (!fileWork) decodeHoldUntil = Math.max(decodeHoldUntil, Date.now() + 2000); });
}
// With every tattoo hidden the file is the body alone (2026-12-14 QA): say so, and say the paint is still on it when it is.
const noInkWords = () => `No tattoos showing, so this is the ${state.paint && !state.paint.hidden ? 'body with your paint' : 'plain body'}. Making it now.`;
function exportPainted(kind) { return oneModelAtATime(kind === 'usdz' ? 'the 3D body' : 'the painted model', () => withFreshInk(() => exportPaintedNow(kind))); }
async function exportPaintedNow(kind) {
  toggle('#share', false);
  const visible = state.tattoos.filter((t) => !t.hidden && decals[t.id] && decals[t.id].tex);
  toast(!visible.length ? noInkWords() : kind === 'usdz' ? 'Making the 3D body for Procreate. This takes a few seconds.' : 'Painting your tattoos onto the skin. This takes a few seconds.');
  try {
    syncDecals();
    const { exportPaintedModel } = await import('./uv-bake.js');
    const result = await exportPaintedModel({ THREE, renderer, bodyGeometry: bodyGeo, skinColor: skinMat.color, decals: visible.map((t) => ({ geometry: decals[t.id].mesh.geometry, material: exportMaterial(t, 'linear') })), state, kind, paint: await paintPicture() });
    freeExportMaterials();
    window.__lastPainted = { kind, bytes: result.blob.size, size: result.size, inked: result.inked, paint: !!(state.paint && !state.paint.hidden) };
    await saveFile(result.name, result.blob);
  } catch (e) { toast(couldNot('make the 3D model', e)); }
  finally { freeExportMaterials(); needsRender = true; }
}
// The 3D body with each tattoo as its own part and material (src/layered-model.js), so
// Procreate shows the skin and every tattoo as separate, named texture sets in Layers.
function exportLayered() { return oneModelAtATime('the 3D body', () => withFreshInk(() => exportLayeredNow())); }
async function exportLayeredNow() {
  toggle('#share', false); toggle('#pcMenu', false);
  const visible = state.tattoos.filter((t) => !t.hidden && decals[t.id] && decals[t.id].tex);
  toast(visible.length ? 'Making the 3D body with each tattoo separate. This takes a few seconds.' : noInkWords());
  try {
    syncDecals();
    const { exportLayeredModel } = await import('./layered-model.js');
    const result = await exportLayeredModel({ THREE, renderer, bodyGeometry: bodyGeo, skinColor: skinMat.color, tattoos: visible.map((t) => ({ name: t.name || 'Tattoo', aspect: t.aspect, geometry: decals[t.id].mesh.geometry, material: exportMaterial(t, 'linear') })), state, paint: await paintPicture() });
    freeExportMaterials();
    window.__lastLayered = { bytes: result.blob.size, size: result.size, parts: result.parts };
    await saveFile(result.name, result.blob);
    markTried('layers3d');
  } catch (e) { toast(couldNot('make the 3D model', e)); }
  finally { freeExportMaterials(); needsRender = true; }
}
// Back from Procreate: a painted model (USDZ, OBJ in a ZIP, or its skin picture) made
// from the 3D body sent from here. By default the paint comes back as paint on the body
// (bringBackPainted); it can also be turned into movable tattoos (importPainted, paintToTattoos).
const PAINT_SIZE = 2048;
function shrinkTo(src, S) { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, S, S); const d = g.getImageData(0, 0, S, S).data; c.width = c.height = 0; return d; }
// The same skin baked here without paint: plain skin plus the visible tattoos, at the
// picture's own size and then shrunk exactly as the picture is, so thin lines match.
async function bakeBaseline(skinColor, native, S, withPaint = true, withInk = true) {
  const { bakeSkin } = await import('./uv-bake.js');
  syncDecals();
  const visible = withInk ? state.tattoos.filter((t) => !t.hidden && decals[t.id] && decals[t.id].tex) : []; // the separate-tattoo model's skin has no ink in it
  const baked = bakeSkin({ THREE, renderer, bodyGeometry: bodyGeo, skinColor, decals: visible.map((t) => ({ geometry: decals[t.id].mesh.geometry, material: exportMaterial(t, 'linear') })), size: native });
  freeExportMaterials();
  const full = document.createElement('canvas'); full.width = full.height = baked.size; full.getContext('2d').putImageData(new ImageData(baked.pixels, baked.size, baked.size), 0, 0);
  let out = shrinkTo(full, S); full.width = full.height = 0;
  // paint on the body went out with the model too
  const paintIm = withPaint && await paintPicture();
  if (paintIm) { const { paintOver } = await import('./paint-layer.js'); out = paintOver(out, shrinkTo(paintIm, S)); }
  return out;
}
async function readPainted(file, withPaint = true, withInk = true) {
  const P = await import('./procreate-import.js'), S = PAINT_SIZE;
  const pic = await P.skinPictureOf(file);
  const bmp = await createImageBitmap(pic), native = Math.max(256, Math.min(bmp.width, renderer.capabilities.maxTextureSize || 4096, 4096));
  const raw = shrinkTo(bmp, S); bmp.close && bmp.close();
  const map = P.triangleMap(S), skin = P.skinColorOf(raw, null);
  const baseline = await bakeBaseline(new THREE.Color().setRGB(skin[0] / 255, skin[1] / 255, skin[2] / 255, THREE.SRGBColorSpace), native, S, withPaint, withInk);
  return { P, S, map, skin, baseline, quiet: P.inkZone(baseline, map, S, skin), pixels: P.uprightPixels(raw, baseline, map, S) };
}
// Separate drawings in a skin picture (or on one paint layer, given its mask and ink), each
// photographed straight on and added as a tattoo.
async function tattoosFrom({ P, S, map, skin, baseline, pixels, quiet = null, mask = null, ink = null, name = null, from = null }) {
  const groups = P.findDrawings({ pixels, baseline, map, size: S, skin, mask, quiet, positions: bodyGeo.attributes.position.array, normals: bodyGeo.attributes.normal.array, index: bodyGeo.index.array });
  if (!groups.length) return [];
  const { texturedBody } = await import('./uv-bake.js');
  const layer = document.createElement('canvas'); layer.width = layer.height = S; layer.getContext('2d').putImageData(ink || P.paintLayer({ pixels, baseline, map, size: S, skin, quiet }), 0, 0);
  const paint = new THREE.CanvasTexture(layer); paint.colorSpace = THREE.SRGBColorSpace; paint.flipY = true;
  const geometry = texturedBody({ THREE, bodyGeometry: bodyGeo });
  const caster = new THREE.Raycaster(), restBody = new THREE.Mesh(bodyGeo), added = [];
  const had = state.tattoos.filter((t) => /^From Procreate \d+$/.test(t.name || '')).length; // keep counting on
  try {
    for (const grp of groups.slice(0, 12)) {
      const box = P.drawingBox(grp), n = new V3(...grp.normal);
      caster.set(new V3(...box.mid).addScaledVector(n, 0.05), n.clone().negate()); caster.far = 0.15;
      const hit = caster.intersectObject(restBody, false)[0], pos = hit ? hit.point.toArray() : grp.center;
      const shot = P.photographDrawing({ THREE, renderer, geometry, paint, center: pos, normal: grp.normal, box });
      const span = 1 - 2 * UV_MARGIN;
      const label = name ? (groups.length > 1 ? `${name} ${added.length + 1}` : name) : 'From Procreate ' + (had + added.length + 1);
      const t = await addImage(shot.toDataURL('image/png'), label, { pos, normal: grp.normal, width: box.w / span, rot: 0, opacity: 1 });
      if (t) { t.status = 'planned'; if (from) t.fromLayer = from; added.push(t); }
    }
  } finally { paint.dispose(); geometry.dispose(); }
  return added;
}
// New drawing on a painted model becomes tattoos (kept for files dropped in as tattoos).
function importPainted(file, undoStep = true) { return withFreshInk(() => importPaintedNow(file, undoStep)); }
async function importPaintedNow(file, undoStep = true) {
  toggle('#share', false);
  if (file.size > 300e6) { toast('That file is too large to open here.'); return []; }
  toast('Looking for new drawing on the model. This takes a few seconds.');
  try {
    const r = await readPainted(file);
    if (undoStep) snapshot();
    const added = await tattoosFrom(r);
    if (!added.length) { toast('No new drawing found on that model.'); return []; }
    selectedId = added[0].id; commit(); userFocus(added[0]);
    toast(added.length === 1 ? 'Added 1 new tattoo from the model.' : `Added ${added.length} new tattoos from the model.`);
    return added.map((t) => t.id);
  } catch (e) { toast(couldNot('read that model', e)); return []; }
  finally { needsRender = true; }
}
// Back from Procreate as paint: the whole of the paint on the model replaces the paint here,
// so painting more, changing it or rubbing it out in Procreate all come back.
function bringBackPainted(file) { return withFreshInk(() => bringBackPaintedNow(file)); }
async function bringBackPaintedNow(file) {
  toggle('#share', false); toggle('#pcMenu', false);
  if (file.size > 300e6) { toast('That file is too large to open here.'); return null; }
  toast('Bringing back your paint. This takes a few seconds.');
  try {
    const r = await readPainted(file, false); // all of the paint comes back, not only what is new
    const { extractPaint } = await import('./paint-layer.js');
    const { image, painted, body: bodyPx } = extractPaint({ ...r, size: r.S });
    window.__lastPaint = { painted, body: bodyPx };
    if (bodyPx && painted / bodyPx > 0.9) { toast("That model doesn't look like the 3D body from Ink It Through. Send the 3D body from here, paint on that one, then bring it back."); return null; }
    if (!painted) {
      if (!state.paint) { toast('No paint found on that model.'); return { painted: 0 }; }
      snapshot(); delete state.paint; commit();
      toast('No paint on that model, so the paint here is cleared. Undo brings it back.'); return { painted: 0 };
    }
    const c = document.createElement('canvas'); c.width = c.height = r.S; c.getContext('2d').putImageData(image, 0, 0);
    const k = uid(); images[k] = c.toDataURL('image/png'); c.width = c.height = 0;
    if (!await loadImg(k)) { delete images[k]; toast('The paint could not be opened. Nothing changed.'); return null; }
    snapshot(); state.paint = { img: k, hidden: false }; selectedId = null; commit();
    markTried('paint3d');
    toast('Your paint is on the body. It follows every pose and goes back out with the next 3D body.');
    return { painted, body: bodyPx, img: k };
  } catch (e) { toast(couldNot('read that model', e)); return null; }
  finally { needsRender = true; }
}
// Back from Procreate as new tattoos (one undo step). Procreate's own file (.procreate) keeps
// the layers, so each layer comes back as its own tattoo, named by the layer, and a layer that
// holds separate drawings gives one tattoo for each. A USDZ, OBJ or picture is flattened, so
// there each separate painted area becomes a tattoo. Ink already on the body (it went out with
// the model) is left out, and bringing the same file back twice adds nothing.
const layerMark = (px) => { let h = 2166136261; for (let i = 0; i < px.length; i += 4 * 61) h = Math.imul(h ^ (px[i] ^ (px[i + 1] << 8) ^ (px[i + 2] << 16) ^ (px[i + 3] << 24)), 16777619); return (h >>> 0).toString(36); };
async function layersFrom(bytes) {
  const P = await import('./procreate-import.js'), { readProcreate } = await import('./procreate-file.js');
  const doc = await readProcreate(bytes), S = Math.max(512, Math.min(PAINT_SIZE, doc.width)), map = P.triangleMap(S); // never scaled up, so it matches the skin baked here
  const read = await Promise.all(doc.layers.filter((l) => !l.hidden && l.opacity !== 0).map(async (l) => ({ ...l, px: await l.read(S) })));
  const body = map.reduce((n, t) => n + (t >= 0), 0), cover = (px) => { let n = 0; for (let p = 0; p < map.length; p++) if (map[p] >= 0 && px[p * 4 + 3] > 200) n++; return n / body; };
  for (const l of read) l.cover = cover(l.px);
  // the skin the model went out with: the composite, else the base layer, else the skin here
  const comp = doc.composite[0] ? await doc.composite[0].read(S) : null, base = read.find((l) => l.cover > 0.5);
  const ref = comp && cover(comp) > 0.5 ? comp : base ? base.px : null;
  const sc = { r: 0, g: 0, b: 0 }; skinMat.color.getRGB(sc, THREE.SRGBColorSpace);
  const skin = ref ? P.skinColorOf(ref, null) : [sc.r, sc.g, sc.b].map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255));
  const baseline = await bakeBaseline(new THREE.Color().setRGB(skin[0] / 255, skin[1] / 255, skin[2] / 255, THREE.SRGBColorSpace), Math.min(Math.max(doc.width, 256), renderer.capabilities.maxTextureSize || 4096, 4096), S);
  const flip = ref ? P.upsideDown(ref, baseline, map, S) : false;
  if (flip) for (const l of read) l.px = P.flipRows(l.px, S);
  return { P, S, map, skin, baseline, quiet: P.inkZone(baseline, map, S, skin), layers: read.reverse() /* bottom first */ };
}
// Back from the 3D body sent with each tattoo separate (src/layered-model.js, src/layered-back.js):
// a tattoo whose own texture set was painted gets that picture as its new artwork, on the same
// skin at the same size (the earlier artwork kept as a version), and new drawing on the skin's
// set comes back as new tattoos. Returns null when the file is not that kind of model.
async function layeredBack(entries, file) {
  const L = await import('./layered-back.js'), { partsFor, bakePart } = await import('./layered-model.js');
  const colour = entries.filter((e) => L.colourPictures([e.name]).length);
  if (colour.length < 2) return null;
  const pics = [];
  for (const e of colour) { try { const bmp = await createImageBitmap(new Blob([await e.read()])); pics.push({ name: e.name, w: bmp.width, h: bmp.height, bmp }); } catch { /* not a picture this browser opens */ } }
  const text = entries.find((e) => /\.usda$/i.test(e.name)), usda = text ? new TextDecoder().decode(await text.read()) : null;
  syncDecals();
  const visible = state.tattoos.filter((t) => !t.hidden && decals[t.id] && decals[t.id].tex);
  const list = partsFor({ bodyGeometry: bodyGeo, tattoos: visible.map((t) => ({ id: t.id, name: t.name || 'Tattoo', aspect: t.aspect, geometry: decals[t.id].mesh.geometry, material: exportMaterial(t, 'linear') })), max: renderer.capabilities.maxTextureSize || 4096 });
  const close = () => { freeExportMaterials(); for (const p of pics) p.bmp.close && p.bmp.close(); };
  try {
    const match = L.matchPictures({ pictures: pics, parts: list.map((x) => ({ label: x.label, ratio: x.part.ratio })), usda });
    if (!match.parts.size) return null; // a model from somewhere else: read it the usual way
    const changed = [], kept = [], skippedWarp = [], skippedLock = [];
    for (const x of list) {
      const name = match.parts.get(x.label); if (!name) continue;
      const pic = pics.find((p) => p.name === name), t = state.tattoos.find((q) => q.id === x.t.id); if (!pic || !t) continue;
      // what went out, and what came back, at the same size
      const sent = bakePart({ THREE, renderer, part: x.part, material: x.t.material, skinColor: skinMat.color, longest: x.longest });
      const W = sent.width, H = sent.height, back = document.createElement('canvas'); back.width = W; back.height = H;
      const bg = back.getContext('2d', { willReadFrequently: true }); bg.imageSmoothingQuality = 'high';
      const k = Math.min(1, 256 / Math.max(W, H)), sw = Math.max(8, Math.round(W * k)), sh = Math.max(8, Math.round(H * k)), small = (src, flip = false) => { const c = document.createElement('canvas'); c.width = sw; c.height = sh; const g = c.getContext('2d', { willReadFrequently: true }); if (flip) { g.translate(0, sh); g.scale(1, -1); } g.drawImage(src, 0, 0, sw, sh); return g.getImageData(0, 0, sw, sh).data; };
      // a USD file keeps its pictures bottom row first, so the picture may come back upside down: take the way that matches
      const was = small(sent), straight = L.changedPixels(was, small(pic.bmp)), turned = L.changedPixels(was, small(pic.bmp, true)), up = turned.n < straight.n, diff = up ? turned : straight;
      if (up) { bg.translate(0, H); bg.scale(1, -1); } bg.drawImage(pic.bmp, 0, 0, W, H); bg.setTransform(1, 0, 0, 1, 0, 0); sent.width = sent.height = 0;
      if (!diff.changed) { kept.push(t.id); back.width = back.height = 0; continue; }
      if (t.warp) { skippedWarp.push(t.name); back.width = back.height = 0; continue; }
      if (t.locked) { skippedLock.push(t.name); back.width = back.height = 0; continue; }
      const px = bg.getImageData(0, 0, W, H).data, ink = L.inkOutOfSkin(px, L.edgeSkin(px, W, H), t.opacity ?? 0.92);
      back.width = back.height = 0;
      const b = inkBounds(ink, W, H); if (!b) continue; // all rubbed out: the tattoo is left as it was
      const frame = L.partFrame({ box: x.part.box, margin: UV_MARGIN, flip: !!t.flip, flipY: decals[t.id].tex.flipY, crop: { x: b.x / W, y: b.y / H, w: b.w / W, h: b.h / H } });
      const full = document.createElement('canvas'); full.width = W; full.height = H; full.getContext('2d').putImageData(new ImageData(ink, W, H), 0, 0);
      const out = document.createElement('canvas'); out.width = b.w; out.height = b.h; const og = out.getContext('2d');
      og.translate(frame.mirror ? b.w : 0, frame.upsideDown ? b.h : 0); og.scale(frame.mirror ? -1 : 1, frame.upsideDown ? -1 : 1); og.drawImage(full, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
      full.width = full.height = 0;
      const key = uid(); images[key] = out.toDataURL('image/png'); out.width = out.height = 0;
      if (!await loadImg(key)) { delete images[key]; continue; }
      changed.push({ id: t.id, key, aspect: b.w / b.h, frame });
    }
    let added = [];
    const skinPic = match.skin && entries.find((e) => e.name === match.skin);
    if (!changed.length && !skinPic) return { changed: [], added: [], kept, skippedWarp, skippedLock };
    snapshot();
    for (const c of changed) {
      const was = new Map(state.tattoos.map((q) => [q.id, q]));
      const revision = applyArtworkRevision(state, c.id, c.key, c.aspect, { linked: false });
      state = revision.nextState;
      const q = state.tattoos.find((y) => y.id === c.id), before = was.get(c.id);
      if (!q) continue;
      keepVersion(before, q); keepInkInPlace(q, before, { widthScale: c.frame.widthScale, shift: c.frame.shift });
      delete q.blend; delete q.adjust; // the look it had is drawn into the picture now
    }
    if (skinPic) {
      const skinFile = new File([await skinPic.read()], /\.png$/i.test(skinPic.name) ? 'skin.png' : 'skin.jpg', { type: /\.png$/i.test(skinPic.name) ? 'image/png' : 'image/jpeg' });
      const r = await readPainted(skinFile, true, false); // the skin went out with its paint and without ink
      added = await tattoosFrom(r);
    }
    return { changed: changed.map((c) => c.id), added, kept, skippedWarp, skippedLock };
  } finally { close(); }
}
function bringBack(file) { return withFreshInk(() => bringBackNow(file)); }
async function bringBackNow(file) {
  toggle('#share', false); toggle('#pcMenu', false);
  if (file.size > 300e6) { toast('That file is too large to open here.'); return []; }
  // a sleeve canvas sent from here (Plan a whole sleeve) comes back layer by layer onto its limb
  const psd = /\.psd$/i.test(file.name) || /photoshop/i.test(file.type || '');
  if (psd || /\.(procreate|zip)$/i.test(file.name)) { const r = await sleeveBackNow(file); if (r) return r.added; }
  if (psd) { toast('That PSD is not a sleeve sent from Ink It Through. Use Procreate > Plan a whole sleeve to send one, draw on it, and bring that file back.'); return []; }
  let layered = /\.procreate$/i.test(file.name);
  if (!layered && /\.zip$/i.test(file.name)) { // Files can rename it; Procreate's own file is a zip with its document inside
    try { const { readZip } = await import('./procreate-import.js'); layered = (await readZip(new Uint8Array(await file.arrayBuffer()))).some((e) => e.name === 'Document.archive'); } catch { /* not a zip */ }
  }
  toast(layered ? 'Bringing back your layers as tattoos. This takes a few seconds.' : 'Bringing back your drawing as tattoos. This takes a few seconds.');
  const before = undoStack.length, added = [], replaced = [];
  try {
    if (layered) {
      const r = await layersFrom(new Uint8Array(await file.arrayBuffer()));
      snapshot();
      for (const l of r.layers) {
        const mark = l.uuid + ':' + layerMark(l.px);
        if (state.tattoos.some((t) => t.fromLayer === mark)) continue; // came back before, unchanged
        let got;
        const isBase = l.cover > 0.5;
        if (isBase) got = await tattoosFrom({ ...r, pixels: P_over(r, l), from: mark }); // the base layer: only what differs from the skin and ink here
        else {
          const mask = new Uint8Array(r.S * r.S); let n = 0;
          for (let p = 0; p < r.map.length; p++) if (r.map[p] >= 0 && l.px[p * 4 + 3] > 40) { mask[p] = 1; n++; }
          if (!n) continue;
          got = await tattoosFrom({ ...r, pixels: l.px, mask, ink: r.P.layerInk(l.px, r.map, r.S, l.opacity ?? 1), name: l.name || 'Layer', from: mark });
        }
        if (!got.length) continue;
        // a layer changed since it last came back: its new tattoos take the place of the old
        // (not the base layer: its earlier tattoos are on the skin it was compared with, so stay)
        const old = isBase ? [] : state.tattoos.filter((t) => t.fromLayer && t.fromLayer.split(':')[0] === l.uuid && t.fromLayer !== mark && !got.includes(t));
        if (old.length) {
          // the new ones take the old ones' place: same folder, same spot in Layers
          const home = old.find((t) => t.group && (state.groups || []).some((g) => g && g.id === t.group));
          if (home) for (const t of got) if (!t.group) t.group = home.group;
          const gone = new Set([...old, ...got]), at = state.tattoos.slice(0, state.tattoos.indexOf(old[0])).filter((x) => !gone.has(x)).length;
          const rest = state.tattoos.filter((x) => !gone.has(x)); rest.splice(at, 0, ...got); state.tattoos = rest;
          for (const t of old) replaced.push(t.id);
          dropEmptyGroups(state, new Set(old.map((t) => t.group).filter(Boolean)));
        }
        added.push(...got);
      }
    } else {
      let back = null;
      try { const { readZip } = await import('./procreate-import.js'); if (/\.(usdz|zip)$/i.test(file.name) || /usdz|zip/.test(file.type)) back = await layeredBack(await readZip(new Uint8Array(await file.arrayBuffer())), file); } catch (e) { if (undoStack.length > before) undo(); throw e; }
      if (back) {
        window.__lastLayeredBack = back;
        const n = back.changed.length, m = back.added.length, left = [...back.skippedWarp, ...back.skippedLock];
        if (!n && !m) { if (undoStack.length > before) { undoStack.pop(); refreshUndo(); } toast('Nothing new on that model. Every tattoo is as it went out.' + (left.length ? ` ${left.join(', ')} changed but ${left.length === 1 ? 'stays' : 'stay'} as ${left.length === 1 ? 'it was' : 'they were'}: bent, warped or locked.` : '')); return []; }
        if (n) syncDecals();
        selectedId = (back.added[0] || state.tattoos.find((t) => t.id === back.changed[0]) || {}).id || null;
        commit(); markTried('layersBack');
        const sel1 = state.tattoos.find((t) => t.id === selectedId); if (sel1) userFocus(sel1);
        const parts = [];
        if (n) parts.push(n === 1 ? `${state.tattoos.find((t) => t.id === back.changed[0])?.name || 'One tattoo'} has its new artwork` : `${n} tattoos have their new artwork`);
        if (m) parts.push(m === 1 ? '1 new tattoo from the skin' : `${m} new tattoos from the skin`);
        toast(parts.join(', and ') + '. Earlier artwork kept as a version.' + (left.length ? ` ${left.join(', ')} stayed as ${left.length === 1 ? 'it was' : 'they were'}: bent, warped or locked.` : ''), 'Undo', undo);
        return [...back.changed, ...back.added.map((t) => t.id)];
      }
      const r = await readPainted(file);
      snapshot();
      added.push(...await tattoosFrom(r));
    }
    if (!added.length) { if (undoStack.length > before) { undoStack.pop(); refreshUndo(); } toast(layered ? 'No new layers to bring back. Layers that came back before are already tattoos here.' : 'No new drawing found on that model.'); return []; }
    if (replaced.length) syncDecals();
    selectedId = added[0].id; commit(); userFocus(added[0]); markTried('paintLayers');
    const n = added.length;
    toast((n === 1 ? 'Added 1 new tattoo' : `Added ${n} new tattoos`) + (layered ? ' from your layers.' : ' from separate areas of paint. Share as Procreate to keep layers apart.'));
    return added.map((t) => t.id);
  } catch (e) {
    if (undoStack.length > before) undo();
    toast(couldNot('read that file', e)); return [];
  } finally { needsRender = true; }
}
// The base layer laid over the skin picture (it is opaque, so it is the picture).
function P_over(r, l) { const out = new Uint8ClampedArray(r.baseline); for (let o = 0; o < out.length; o += 4) { const a = l.px[o + 3] / 255; for (let k = 0; k < 3; k++) out[o + k] = Math.round(out[o + k] * (1 - a) + l.px[o + k] * a); } return out; }
// The paint on the body, split into movable tattoos (one undo step).
function paintToTattoos() { return withFreshInk(() => paintToTattoosNow()); }
async function paintToTattoosNow() {
  toggle('#pcMenu', false);
  const im = state.paint && await loadImg(state.paint.img); if (!im) return [];
  toast('Making movable tattoos from your paint. This takes a few seconds.');
  try {
    const P = await import('./procreate-import.js'), S = PAINT_SIZE, sc = { r: 0, g: 0, b: 0 };
    skinMat.color.getRGB(sc, THREE.SRGBColorSpace);
    const skin = [sc.r, sc.g, sc.b].map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255));
    const baseline = await bakeBaseline(skinMat.color.clone(), Math.min(renderer.capabilities.maxTextureSize || 4096, 4096), S, false);
    const { paintOver } = await import('./paint-layer.js');
    const pixels = paintOver(baseline, shrinkTo(im, S)), map = P.triangleMap(S);
    snapshot();
    const added = await tattoosFrom({ P, S, map, skin, baseline, pixels });
    if (!added.length) { undoStack.pop(); refreshUndo(); toast('No separate drawings found in the paint.'); return []; }
    delete state.paint; selectedId = added[0].id; commit(); userFocus(added[0]);
    toast(added.length === 1 ? 'The paint is now 1 movable tattoo.' : `The paint is now ${added.length} movable tattoos.`);
    return added.map((t) => t.id);
  } catch (e) { toast(couldNot('make tattoos from the paint', e)); return []; }
  finally { needsRender = true; }
}
// Layered PSD for Procreate: this view with the body on one layer and each visible
// tattoo on its own layer above it (multiply, transparent around the ink), plus the
// flattened picture. Clothes, the floor shadow and the selection outline are left out.
// Each tattoo is drawn alone on white with the body hiding what is behind it, then white
// is turned into transparency, so the layers multiplied over the body give this view.
function inkToAlpha(px) {
  for (let o = 0; o < px.length; o += 4) {
    const r = px[o], g = px[o + 1], b = px[o + 2], a = 255 - Math.min(r, g, b);
    if (!a) { px[o] = px[o + 1] = px[o + 2] = px[o + 3] = 0; continue; }
    px[o] = 255 - Math.round((255 - r) * 255 / a); px[o + 1] = 255 - Math.round((255 - g) * 255 / a); px[o + 2] = 255 - Math.round((255 - b) * 255 / a); px[o + 3] = a;
  }
  return px;
}
async function exportLayers() {
  toggle('#share', false);
  const list = state.tattoos.filter((t) => !t.hidden && decals[t.id] && decals[t.id].tex && viewShows(t)).slice(0, 60);
  if (!list.length) { toast(hiddenWhy() || 'Add a tattoo first, then try this.'); return null; }
  const { writePsd, cropLayer } = await import('./psd.js');
  const inset = curInset, bg = scene.background, off = [];
  let layers, merged, W, H;
  try {
    curInset = 0; applyInset(); exporting = true; syncDecals();
    for (const m of [floorShadow]) if (m && m.visible) { m.visible = false; off.push(m); }
    W = canvas.width; H = canvas.height;
    const grab = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(canvas, 0, 0); return g.getImageData(0, 0, W, H).data; };
    const render = (bodyColour = true) => clothes.bare(() => poseView.withPosed(() => { const m = body.material, cw = m.colorWrite; m.colorWrite = bodyColour; try { renderer.render(scene, camera); } finally { m.colorWrite = cw; } }, posedInk()));
    decalGroup.visible = true; render(); merged = grab();
    decalGroup.visible = false; render(); layers = [{ name: 'Body', rgba: grab() }];
    decalGroup.visible = true; scene.background = new THREE.Color(0xffffff);
    for (const t of list) {
      for (const [id, d] of Object.entries(decals)) { d.mesh.visible = id === t.id; d.outline.visible = false; }
      const mode = blendOf(t), d = decals[t.id], keep = d.mesh.material;
      let px;
      if (mode === DEFAULT_BLEND) { d.mesh.material = exportMaterial(t, 'raw'); render(false); px = inkToAlpha(grab()); }
      else {
        // any other mode: the changed artwork drawn plainly over black and over white, which
        // gives back its own colour and transparency exactly (white ink stays white)
        const tex = inkTexture(t, 'alpha'), m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, toneMapped: false });
        exportOwned.push(tex, m); d.mesh.material = m;
        render(false); const onWhite = grab(); scene.background = new THREE.Color(0x000000); render(false); px = grab(); scene.background = new THREE.Color(0xffffff);
        for (let o = 0; o < px.length; o += 4) {
          const a = 255 - Math.round(((onWhite[o] - px[o]) + (onWhite[o + 1] - px[o + 1]) + (onWhite[o + 2] - px[o + 2])) / 3);
          if (a <= 0) { px[o] = px[o + 1] = px[o + 2] = px[o + 3] = 0; continue; }
          for (let k = 0; k < 3; k++) px[o + k] = Math.min(255, Math.round(px[o + k] * 255 / a)); px[o + 3] = a;
        }
      }
      d.mesh.material = keep;
      const { box, rgba } = cropLayer(px, W, H);
      if (box.bottom <= box.top) continue; // not seen from this side
      layers.push({ name: t.name || 'Tattoo', box, rgba, blend: psdBlendKey(mode), opacity: 255 });
    }
  } catch (e) { toast(couldNot('make the layered file', e)); return null; }
  finally {
    scene.background = bg; for (const m of off) m.visible = true; decalGroup.visible = true; freeExportMaterials();
    exporting = false; curInset = inset; applyInset(); syncDecals(); needsRender = true;
  }
  const blob = writePsd({ width: W, height: H, layers, merged });
  window.__lastPsd = { width: W, height: H, layers: layers.map((l) => l.name), bytes: blob.size };
  await saveFile('ink-atlas-layers.psd', blob);
  return blob;
}
// Print at real size: a PDF with each visible tattoo at its true size.
async function printRealSize() {
  toggle('#share', false);
  await decodeShown(); // a big project keeps showing pieces' pictures closed until a file needs them
  const list = state.tattoos.filter((t) => !t.hidden && imgEls[t.img]);
  if (!list.length) { toast(hiddenWhy() || (state.tattoos.length ? 'No visible tattoos to print.' : 'Add a tattoo first, then try this.')); return; }
  try {
    const { pieceSize, layoutPrint, buildPrintPdf, sizeNote } = await import('./print-size.js');
    const pieces = [], art = {};
    for (const t0 of list) {
      const { t, im } = asDrawn(t0), size = pieceSize(t, state.heightCm);
      if (t0.flip || t0.imageTopDown === false || warpOf(t0)) markTried('flatFiles');
      const name = t.name || 'Tattoo', note = sizeNote(size) + (t.status === 'existing' ? ', already on me' : '') + flipNote(t);
      // about 200 dots per inch, capped so a big back piece stays a sensible file
      const scale = Math.min(1, 3000 / Math.max(size.w, size.h) / (200 / 72)), cw = Math.max(1, Math.round(size.w / 72 * 200 * scale)), ch = Math.max(1, Math.round(size.h / 72 * 200 * scale));
      const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch);
      // as it sits on the body: mirrored and upside down when it is (a top-to-bottom flip is no turn of the paper)
      g.translate(t.flip ? cw : 0, t.imageTopDown === false ? ch : 0); g.scale(t.flip ? -1 : 1, t.imageTopDown === false ? -1 : 1);
      g.drawImage(im, 0, 0, cw, ch);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
      art[t.id] = { name, note, jpeg: { width: cw, height: ch, data: new Uint8Array(await blob.arrayBuffer()) } };
      pieces.push({ id: t.id, w: size.w, h: size.h, labelW: (name.length + note.length + 2) * 4.6 });
    }
    const pdf = buildPrintPdf(layoutPrint(pieces), art, { title: (state.projectName || 'My tattoos') + ': real size' });
    window.__lastPrint = { bytes: pdf.length, pieces: pieces.map((p) => ({ id: p.id, w: p.w, h: p.h })) };
    await saveFile('ink-atlas-real-size.pdf', new Blob([pdf], { type: 'application/pdf' }));
  } catch (e) { toast(couldNot('make the print file', e)); }
}
$('#cPrint').addEventListener('click', printRealSize);
// Spin video: the whole body turning once, in the current pose, with visible ink.
let spinning = false;
async function spinVideo() {
  toggle('#share', false);
  if (spinning) return; spinning = true;
  toast('Making your spin video. Keep the app open for a few seconds.');
  let result = null;
  const oldCur = { ...cur }, oldGoal = { ...goal }, oldGlide = glide, inset = curInset;
  try {
    poseView.pause();
    const { makeSpinVideo } = await import('./spin-video.js');
    curInset = 0; applyInset(); exporting = true; syncDecals();
    const frames = 180;
    // Frame the body as it stands now (posed or not) so it fills the clip at every angle.
    if (poseView.active) poseView.ensure();
    const P = (poseView.active ? poseView.geometry : bodyGeo).attributes.position.array;
    let y0 = Infinity, y1 = -Infinity, reach = 0;
    for (let k = 0; k < P.length; k += 3) { y0 = Math.min(y0, P[k + 1]); y1 = Math.max(y1, P[k + 1]); reach = Math.max(reach, Math.hypot(P[k], P[k + 2] - 0.02)); }
    const tn = Math.tan(THREE.MathUtils.degToRad(FOV / 2)), span = Math.max((y1 - y0) * 1.1, reach * 2 * 1.1 / 0.75);
    result = await makeSpinVideo({ width: 720, height: 960, fps: 30, frames, draw: (i, g) => {
      Object.assign(goal, { theta: Math.PI * 2 * i / frames, phi: 1.5, roll: 0, tx: 0, ty: (y0 + y1) / 2, tz: 0.02, r: span / Math.min(1, canvas.width / (canvas.height * 0.75)) / (2 * tn) + reach });
      glide = false; Object.assign(cur, goal); applyCam();
      poseView.withPosed(() => renderer.render(scene, camera), posedInk());
      // the largest 3:4 window in the middle of the picture
      const cw = canvas.width, ch = canvas.height, w = Math.min(cw, ch * 0.75), h = w / 0.75;
      g.drawImage(canvas, (cw - w) / 2, (ch - h) / 2, w, h, 0, 0, 720, 960);
    } });
    window.__lastSpin = { bytes: result.blob.size, codec: result.codec, name: result.name };
  } catch (e) { toast(couldNot('make the video', e)); }
  finally {
    exporting = false; Object.assign(cur, oldCur); Object.assign(goal, oldGoal); glide = oldGlide; curInset = inset; applyInset(); applyCam(); syncDecals(); needsRender = true; spinning = false;
  }
  if (result) await saveFile(result.name, result.blob);
}
$('#cSpin').addEventListener('click', spinVideo);
$('#cUsdz').addEventListener('click', () => exportPainted('usdz'));
$('#cUsdzLayers').addEventListener('click', () => exportLayered());
$('#cPsd').addEventListener('click', () => exportLayers());
$('#cPainted').addEventListener('click', () => { toggle('#share', false); $('#paintedFile').click(); });
$('#paintedFile').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) { await decodeShown(); await bringBack(f); } }); // its chooser opened during the tap, so the pictures are opened only now
$('#cObjBaked').addEventListener('click', () => exportPainted('obj'));
$('#cModelOpen').addEventListener('click',()=>$('#modelFile').click());
$('#modelFile').addEventListener('change',async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;toggle('#share',false);try{if(file.size>25*1024*1024)throw Object.assign(new Error('Pick a .glb 3D file under 25 MB.'),{plain:true});const {openModelPreview}=await import('./model-preview.js');await openModelPreview({THREE,buffer:await file.arrayBuffer(),name:file.name});}catch(e){toast('Could not open that 3D file. '+(e?.plain?e.message:'It may be damaged. Save it again and try once more.'));}});
$('#cV47Source').addEventListener('click',()=>{const source=state.v47Source;if(source)saveFile('ink-atlas-original-import.ink.json',JSON.stringify({format:'ink-atlas-portable',project:source.project,assets:source.assets}));});
$('#cV47').addEventListener('click',async()=>{
 toggle('#share',false);try{const {exportV47Project}=await import('./v47-export.js');const bundle=exportV47Project({state,images:await usedData(),savedAt:new Date().toISOString()});
 const host=el('section',{class:'scrim',id:'v47Export',role:'dialog','aria-modal':'true','aria-label':'Copy for the old Ink Atlas'});host.style.zIndex=10000;
 const panel=el('div',{class:'modal glass'},el('h2',{text:'Copy for the old Ink Atlas'}),el('p',{text:'This makes a file the first version of Ink Atlas can open. It will not look exactly the same there, and it has not been tried in the old app yet, so save the full backup as well.'}));
 const details=el('details',{},el('summary',{text:'What carries across and what stays only in the full backup'}));const list=el('ul');for(const text of bundle.report.limitations||[])list.append(el('li',{text}));details.append(list);panel.append(details);
 panel.append(el('button',{class:'btn',text:'Save the full backup',onclick:()=>saveFile('ink-atlas-full-rebuild-backup.json',JSON.stringify(bundle.rebuildBackup))}),el('button',{class:'btn',text:'Save the copy for the old app',onclick:()=>saveFile('ink-atlas-v47-compatibility.ink.json',JSON.stringify(bundle.portable))}),el('button',{class:'btn',text:'Done',onclick:()=>host.remove()}));host.append(panel);$('#viewport').append(host);host.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')host.remove();});
 }catch(e){toast(couldNot('make the copy for the older app',Object.assign(new Error(oldCopyWhy(e)),{plain:true}))+' Nothing was changed.');}
});
// The backup is built in pieces, one per picture, so a big project never needs the whole file as one
// string in memory first (with 87 layers that was a few hundred megabytes at once). Same file as before.
// A picture held as a Blob is read back one at a time and added to the file as it goes (2026-12-03).
async function backupBlob(d = new Date()) {
  const imgs = usedImages(); let out = new Blob([JSON.stringify({ app: 'ink-atlas-proto', v: 2, savedAt: d.toISOString(), state }).slice(0, -1), ',"images":{']);
  let first = true; for (const k of Object.keys(imgs)) { if (imgs[k] === undefined) continue; const v = await dataOf(imgs[k]); out = new Blob([out, (first ? '' : ',') + JSON.stringify(k) + ':' + JSON.stringify(v)]); first = false; }
  return new Blob([out, '}}'], { type: 'application/json' });
}
async function backupNow() { const d = new Date(), p2 = (n) => String(n).padStart(2, '0'); let b; try { b = await backupBlob(d); } catch (e) { toast('The backup could not be made: a picture could not be read back. Nothing was lost.'); return; } saveFile(`ink-atlas-backup-${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}.json`, b); }
$('#cBackup').addEventListener('click', () => { toggle('#share', false); backupNow(); });
/* ---------- find my saves: every copy kept on this device ---------- */
// waiting: tattoos not yet placed on the body, shown beside the placed ones so a save holding only those reads as work (QA batch 98)
const hasWork = (r) => (r.real == null ? r.tattoos : r.real) > 0 || r.waiting > 0;
async function renderRecovery() {
  const host = $('#rcList'); host.replaceChildren();
  if (!store || !store.ok) { host.append(el('p', { class: 'tip', text: 'Storage is off in this view, so no copies are kept.' })); return; }
  const head = (t) => el('h3', { class: 'shHead', text: t });
  const row = (title, sub, fn) => el('button', { class: 'card slim', type: 'button', onclick: fn }, el('b', { text: title }), el('span', { text: sub }));
  const cards = (rows) => el('div', { class: 'cards' }, ...rows);
  const rec = store.listRecovery();
  host.append(head('Earlier saves'));
  host.append(rec.length ? cards(rec.map((r) => row(whenText(r.at), `${tatText(r.tattoos, r.real, r.waiting)} · ${r.reason}`, () => restoreCopy(() => store.loadRecovery(r.id), 'the earlier save')))) : el('p', { class: 'tip', text: 'No earlier saves yet. Copies are kept as you work.' }));
  let q = []; try { q = await store.listQuarantine(); } catch (e) { q = []; }
  if (q.length) {
    host.append(head('Set aside because they could not be opened'));
    host.append(cards(q.flatMap((r) => [
      row(whenText(r.at), `${tatText(r.tattoos, r.real, r.waiting)}${r.names.length ? ' · ' + r.names.join(', ') : ''}`, () => restoreCopy(() => store.loadQuarantine(r.key), 'the save that was set aside')),
      el('button', { class: 'btn quiet', type: 'button', text: 'Save it as a file', onclick: async () => { const c = await store.loadQuarantine(r.key).catch(() => null); if (!c) { toast('That copy is no longer available.'); return; } saveFile(`ink-atlas-set-aside-${new Date(r.at).toISOString().slice(0, 10)}.json`, JSON.stringify({ app: 'ink-atlas-proto', v: 2, savedAt: new Date(r.at).toISOString(), state: c.state, images: c.images })); } }),
    ])));
  }
  let shelf = []; try { const sh = await openProjectShelf(); try { shelf = [...await sh.list(), ...await sh.list({ archived: true })]; } finally { sh.close(); } } catch (e) { shelf = []; }
  if (shelf.length) {
    host.append(head('Projects on this device'));
    host.append(cards(shelf.map((r) => row(r.name, `${tatText(r.tattoos, r.real, r.waiting)} · ${whenText(r.updatedAt)}${r.archived ? ' · archived' : ''}`, () => restoreCopy(async () => { const sh = await openProjectShelf(); try { return await sh.get(r.id); } finally { sh.close(); } }, `"${r.name}"`)))));
  }
  // one copy a day in the account (src/backups.js), the newest 30 days
  if (account && account.configured && account.status().signedIn) {
    const box = el('div', { id: 'rcCloud' }, head('In your account, one a day'), el('p', { class: 'tip', text: 'Looking in your account…' }));
    host.append(box);
    const r = await account.backups();
    if (!box.isConnected) return;
    box.replaceChildren(head('In your account, one a day'));
    if (r.why === 'unreachable') box.append(el('p', { class: 'tip', text: 'Your account did not answer, so its daily copies cannot be listed just now.' }));
    else if (!r.list.length) box.append(el('p', { class: 'tip', text: 'The first daily copy goes into your account the next time this project saves there. One is kept each day, for 30 days.' }));
    else box.append(cards(r.list.slice(0, 60).map((b) => row(`${b.name || 'A project no longer in your account'}`, `${backupDay(b.day)} · kept in your account`, () => { const d = backupDay(b.day); restoreCopy(() => account.loadBackup(b.file), `${b.name ? '"' + b.name + '"' : 'the project'} from ${/^(Today|Yesterday)$/.test(d) ? d.toLowerCase() : d}`); }))));
  }
}
function openFindSaves() { toggle('#share', false); toggle('#recover', true); renderRecovery(); markTried('findSaves'); }
// A blank project on screen while a copy with tattoos is still on this device: say so, once, with the way to it.
async function offerFindSaves() {
  try {
    const recs = store.listRecovery().filter(hasWork);
    let q = []; try { q = (await store.listQuarantine()).filter(hasWork); } catch (e) { q = []; }
    let shelf = []; try { const sh = await openProjectShelf(); try { shelf = [...await sh.list(), ...await sh.list({ archived: true })].filter(hasWork); } finally { sh.close(); } } catch (e) { shelf = []; }
    if (!looksBlank(state) || !(recs.length + q.length + shelf.length)) return;
    toast('Your tattoos are still saved on this device.', 'Find my saves', openFindSaves, 15000);
  } catch (e) { /* nothing to offer */ }
}
// Bring back pictures a kept copy has lost: from this device (the screen, any record, set-aside
// saves, projects) and then the account's artwork, which is never deleted. A tattoo whose picture
// is still nowhere gets a plain stand-in with its name, so its place, size and name come back.
const goodImg = (v) => isPicUrl(v);
function standIn(name) {
  const c = document.createElement('canvas'); c.width = 400; c.height = 400; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 400); g.strokeStyle = '#555'; g.lineWidth = 10; g.setLineDash([26, 18]); g.strokeRect(14, 14, 372, 372);
  g.setLineDash([]); g.fillStyle = '#333'; g.textAlign = 'center'; g.font = 'bold 44px -apple-system, Helvetica, Arial'; g.fillText('Artwork', 200, 175); g.fillText('missing', 200, 228);
  g.font = '30px -apple-system, Helvetica, Arial'; g.fillText(fitText((x) => g.measureText(x).width, name, 320), 200, 290);
  return c.toDataURL('image/png');
}
// device only, no stand-ins: null when nothing new was found
async function fillImagesOnDevice(st, imgs) {
  const out = { ...(imgs || {}) }, keys = imageKeysFor(st), left = () => keys.filter((k) => !goodImg(out[k])), had = left().length;
  if (!had) return null;
  try { Object.assign(out, await store.findImages(left())); } catch (e) { /* keep looking */ }
  if (left().length) { try { const sh = await openProjectShelf(); try { for (const r of [...await sh.list(), ...await sh.list({ archived: true })]) { if (!left().length) break; const row = await sh.get(r.id); for (const k of left()) if (row && row.images && goodImg(row.images[k])) out[k] = row.images[k]; } } finally { sh.close(); } } catch (e) { /* no shelf */ } }
  return left().length < had ? out : null;
}
async function fillImages(st, imgs) {
  const out = { ...(imgs || {}) }; const keys = imageKeysFor(st);
  let left = () => keys.filter((k) => !goodImg(out[k]));
  for (const k of left()) if (goodImg(images[k])) out[k] = images[k];
  if (left().length && store && store.ok) { try { Object.assign(out, await store.findImages(left())); } catch (e) { /* keep looking */ } }
  if (left().length) {
    try { const sh = await openProjectShelf(); try { for (const r of [...await sh.list(), ...await sh.list({ archived: true })]) { if (!left().length) break; const row = await sh.get(r.id); for (const k of left()) if (row && row.images && goodImg(row.images[k])) out[k] = row.images[k]; } } finally { sh.close(); } } catch (e) { /* no shelf */ }
  }
  if (left().length) { try { Object.assign(out, await scanDevice(left())); } catch (e) { /* keep looking */ } }
  if (left().length && account && account.artwork) { try { const got = await account.artwork(left()); for (const k of Object.keys(got)) if (goodImg(got[k])) out[k] = got[k]; } catch (e) { /* offline */ } }
  // a stand-in goes under its own key (gone_ + the lost one), so the real picture can still be matched later
  let standIns = 0; const state2 = JSON.parse(JSON.stringify(st));
  for (const t of Array.isArray(state2.tattoos) ? state2.tattoos : []) if (t && typeof t.img === 'string' && !goodImg(out[t.img])) { const k = 'gone_' + t.img; out[k] = standIn(t.name); t.img = k; standIns++; }
  return { state: state2, images: out, standIns };
}
function whyNot(e) { const m = String((e && e.message) || e || ''); return /usable artwork/.test(m) ? 'Its pictures are missing.' : plainWhy(e, 'It may be damaged.'); }
// Open any kept copy. What was on screen is kept first (unless it is blank), and Undo brings it back.
async function restoreCopy(load, what) {
  toggle('#recover', false);
  let rec = null; try { rec = await load(); } catch (e) { rec = null; }
  if (!rec || !rec.state) { toast('That copy is no longer available.'); return; }
  toast('Opening it…', null, null, 20000);
  let filled = { state: rec.state, images: rec.images || {}, standIns: 0 };
  try { filled = await fillImages(rec.state, rec.images); } catch (e) { /* open with what there is */ }
  snapshot(); const before = JSON.stringify(state);
  await keepRecovery('Before going back');
  try { await openProject(filled.state, filled.images); }
  catch (e) { undoStack.pop(); refreshUndo(); state = JSON.parse(before); skinMat.color.set(skinColor()); applyShape(); syncDecals(); renderUI(); toast(`That copy could not be opened, so nothing was changed. ${whyNot(e)} Save it as a file to keep it.`, null, null, 12000); return; }
  cameUpEmpty = false;
  try { commit(); } catch (e) { try { save(); } catch (_) { /* saved below */ } }
  try { fullBody(); } catch (e) { /* the view stays where it is */ }
  const n = tatText(state.tattoos.length, state.tattoos.filter((t) => t && !isSample(t)).length, waitingOf(state));
  toast(filled.standIns ? `Opened ${what}: ${n}. ${filled.standIns} picture${filled.standIns === 1 ? ' was' : 's were'} not found, so ${filled.standIns === 1 ? 'it shows' : 'they show'} as Artwork missing in the right place and size.` : `Opened ${what}: ${n}.`, 'Undo', undo, 12000);
  if (filled.standIns) setTimeout(() => findLostPictures({ quiet: true }), 4000);
}
/* ---------- pictures lost from this device ---------- */
// A tattoo whose picture was nowhere when its copy was opened carries a stand-in under gone_<key>,
// so the real picture can still be matched by its key. Look again searches the device (every
// database and localStorage) and every folder the account can read, and puts back what it finds
// in one undo step. Replace picture takes a picture from Photos or Files for it, same place and width.
const isLost = (t) => !!t && typeof t.img === 'string' && t.img.startsWith('gone_');
let lostLooking = false;
async function findLostPictures({ quiet = false } = {}) {
  if (lostLooking) { if (!quiet) toast('Still looking for the pictures…'); return; }
  const lostKeys = [...new Set(state.tattoos.filter(isLost).map((t) => t.img.slice(5)))];
  if (!lostKeys.length) { if (!quiet) toast('No pictures are missing.'); return; }
  lostLooking = true; markTried('lostPics');
  try {
    if (!quiet) toast(`Looking for ${lostKeys.length} picture${lostKeys.length === 1 ? '' : 's'} on this device and in your account…`, null, null, 60000);
    const found = {}; const left = () => lostKeys.filter((k) => !goodImg(found[k]));
    for (const k of lostKeys) if (goodImg(images[k])) found[k] = images[k];
    if (left().length && store && store.ok) { try { Object.assign(found, await store.findImages(left())); } catch (e) { /* keep looking */ } }
    if (left().length) { try { const f = await fillImagesOnDevice({ tattoos: left().map((k) => ({ img: k })) }, {}); if (f) for (const k of left()) if (goodImg(f[k])) found[k] = f[k]; } catch (e) { /* keep looking */ } }
    if (left().length) { try { Object.assign(found, await scanDevice(left())); } catch (e) { /* keep looking */ } }
    let why = 'skipped';
    if (left().length && account && account.findArtwork) { try { const r = await account.findArtwork(left()); why = r.why; for (const k of Object.keys(r.images || {})) if (goodImg(r.images[k])) found[k] = r.images[k]; } catch (e) { why = 'unreachable'; } }
    const got = lostKeys.filter((k) => goodImg(found[k]));
    if (got.length) {
      for (const k of got) { images[k] = found[k]; await loadImg(k); }
      snapshot(); let n = 0;
      for (const t of state.tattoos) if (isLost(t) && got.includes(t.img.slice(5)) && imgEls[t.img.slice(5)]) { t.img = t.img.slice(5); n++; }
      commit();
      toast(`Found ${n} picture${n === 1 ? '' : 's'} and put ${n === 1 ? 'it' : 'them'} back in place.${left().length ? ` ${left().length} still missing.` : ''}`, 'Undo', undo, 12000);
    }
    const still = lostKeys.length - got.length;
    if (still && (!quiet || (why === 'signed-out' && !got.length))) {
      const tail = still === 1 ? '1 picture is still missing' : `${still} pictures are still missing`;
      if (why === 'signed-out') toast(`${tail}. Sign in to look in your account too.`, 'Sign in', () => account.signIn && account.signIn(), 15000);
      else if (why === 'unreachable') toast(`${tail}. Your account did not answer, so it could not be checked. Tap Look again in a minute.`, null, null, 12000);
      else if (why === 'partly') toast(`${tail}. Part of your account did not answer. Tap Look again in a minute.`, null, null, 12000);
      else if (!got.length) toast(`${tail}. ${why === 'none' ? 'They are not on this device or in your account.' : 'They are not on this device.'} Replace picture puts one back from Photos or Files in the same place and size.`, null, null, 14000);
    }
  } finally { lostLooking = false; }
}
async function replaceLostPicture(file) {
  const t = sel(); if (!t || !isLost(t) || commentOnly) return;
  const gone = t.img; let pic;
  try { pic = await normalisePicture(file); } catch (e) { toast('That picture could not be opened. Nothing changed.'); return; }
  const key = uid(); images[key] = pic.dataUrl;
  if (!await loadImg(key)) { delete images[key]; toast('That picture could not be opened. Nothing changed.'); return; }
  if (!state.tattoos.some((q) => q.img === gone)) { delete images[key]; return; }
  cancelGesture(); snapshot(); let n = 0;
  // every tattoo that lost this same picture gets it back, locked or not: the place stays, the width stays
  for (const q of state.tattoos) if (q.img === gone) { q.img = key; q.aspect = pic.aspect; q.flip = false; q.imageTopDown = true; n++; }
  commit(); markTried('lostPics');
  toast(`Picture put back${n > 1 ? ` on ${n} tattoos` : ''}, same place and width.`, 'Undo', undo);
}
$('#bReplacePic').addEventListener('click', () => $('#replacePicFile').click());
$('#replacePicFile').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) replaceLostPicture(f).catch((err) => toast(couldNot('put the picture back', err))); });
$('#bLookAgain').addEventListener('click', () => findLostPictures().catch((e) => toast(couldNot('look for the pictures', e))));
$('#cRecover').addEventListener('click', openFindSaves);
$('#cRestore').addEventListener('click', () => { toggle('#share', false); $('#file').click(); });

/* ---------- backup import (this app's files and older Ink Atlas .ink.json) ---------- */
function nearestSurface(p) {
  const P = bodyGeo.attributes.position.array, N = bodyGeo.attributes.normal.array, end = VERT_END; let best = -1, bd = Infinity;
  for (let i = 0; i < end; i += 3) { const d = (P[i] - p[0]) ** 2 + (P[i + 1] - p[1]) ** 2 + (P[i + 2] - p[2]) ** 2; if (d < bd) { bd = d; best = i; } }
  return { pos: [P[best], P[best + 1], P[best + 2]], normal: [N[best], N[best + 1], N[best + 2]], dist: Math.sqrt(bd) };
}
async function importBackup(text) {
  let data; try { data = JSON.parse(text); } catch (e) { toast('That file is not a project backup.'); return; }
  if (data && data.app === 'ink-atlas-proto' && data.state) {
    const before = JSON.stringify(state);
    await keepRecovery('Before opening a backup');
    try {
      const r = await openProject(data.state, data.images);
      if (account) account.unbind();
      commit(); fullBody();
      toast(r.dropped ? `Project opened. ${r.dropped} piece${r.dropped === 1 ? ' had no usable artwork and was' : 's had no usable artwork and were'} left out.` : 'Project opened', 'Undo', undo);
    } catch (e) { state = JSON.parse(before); skinMat.color.set(skinColor()); applyShape(); syncDecals(); renderUI(); toast('That backup is damaged, so nothing was changed.'); }
    return;
  }
  const proj = data && data.format === 'ink-atlas-portable' ? data.project : (data && data.version === 1 && Array.isArray(data.tattoos) ? data : null);
  if (proj && Array.isArray(proj.tattoos)) { await importInkJson(proj, Array.isArray(data.assets) ? data.assets : []); return; }
  const found = []; const seen = new Set();
  (function walk(o, depth) {
    if (!o || typeof o !== 'object' || depth > 12) return;
    if (!Array.isArray(o)) { for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string' && v.startsWith('data:image') && !seen.has(v)) { seen.add(v); found.push({ src: v, o }); break; } } }
    for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v, depth + 1);
  })(data, 0);
  if (!found.length) { toast('No artwork found in that file.'); return; }
  let n = 0, placed = 0;
  for (const f of found.slice(0, 40)) {
    let place = null; const p = f.o.position;
    if (Array.isArray(p) && p.length === 3 && p.every((x) => typeof x === 'number')) { const s = nearestSurface(p); if (s.dist < 0.25) { place = { pos: s.pos, normal: s.normal }; placed++; } }
    if (place && typeof f.o.width === 'number' && f.o.width > 0.01 && f.o.width < 1) place.width = f.o.width;
    if (place && typeof f.o.opacity === 'number') place.opacity = f.o.opacity;
    const t = await addImage(f.src, (typeof f.o.name === 'string' && f.o.name.trim()) || 'Imported tattoo', place); if (t) n++;
  }
  commit(); fullBody(); toast(`Imported ${n} piece${n === 1 ? '' : 's'}${placed < n ? '. Some need placing by hand.' : '. Check the placements.'}`);
}

const fin = (x) => typeof x === 'number' && Number.isFinite(x);
const ok3 = (v) => Array.isArray(v) && v.length === 3 && v.every((x) => fin(x) && Math.abs(x) < 10);
// Opening an older Ink Atlas backup replaces the project, so keep a copy first and put
// everything back if the file turns out to be unusable part way through.
async function importInkJson(proj, assets) {
  const before = JSON.stringify(state);
  await keepRecovery('Before opening a backup');
  try { await readInkJson(proj, assets); }
  catch (e) { state = JSON.parse(before); selectedId = null; skinMat.color.set(skinColor()); applyShape(); commit(); const why=oldBackupWhy(e); toast((why?'Could not open that backup. '+why:couldNot('open that backup',e))+' Your project is unchanged.'); }
}
async function readInkJson(proj, assets) {
 const {importV47Project}=await import('./v47-import.js');const result=importV47Project({project:proj,assets});
 await openProject(result.state,result.images);if(account)account.unbind();commit();fullBody();
 const n=state.tattoos.length,u=result.report.unplaced||0;
 toast(`Opened ${state.projectName||result.state.name||'your old Ink Atlas project'}: ${n} tattoo${n===1?'':'s'} on the body${u?`, and ${u} waiting in Plan under Saved artwork to place`:''}. The old file is kept as it was, so Share can save it again.`, 'Undo',undo);
}
// Bring a loaded project up to the current body model without moving any ink:
// rebuild the exact shape it was saved on, pin every tattoo to its triangle, then
// switch to today's shape. Saves from before body types sit on the base mesh; v1
// saves sit on the first prototype's muscle / weight blend.
function adoptState() {
  const old = !state.figure ? legacyPositions() : (state.v || 1) < 2 ? shapePositionsV1(state.figure, state.muscle, state.weight) : null;
  if (!old) { state.fit = state.fit || {}; applyShape(); groinInk(); notePlaces(); return; }
  setBodyPositions(old); const an = anchorsNow();
  if (!state.figure) { state.figure = 'male'; state.muscle = 0.6; state.weight = 0.5; }
  else { state.muscle = 0.5 + 0.5 * THREE.MathUtils.clamp(state.muscle || 0, 0, 1); state.weight = 0.5 + 0.5 * THREE.MathUtils.clamp(state.weight || 0, -1, 1); }
  state.fit = {}; state.v = 2;
  applyShape(); applyAnchors(an); notePlaces();
}
// Ink or a comment an older project had on the genitals goes to the nearest skin (groin-ink.js).
function groinInk() {
  const n = rehomeGroinInk(state, bodyGeo.attributes.position.array, bodyGeo.attributes.normal.array, INDEX, COUNTS);
  if (n.tattoos) setTimeout(() => toast(`${n.tattoos === 1 ? 'A tattoo was' : `${n.tattoos} tattoos were`} on a part of the body Ink It Through no longer shows, so ${n.tattoos === 1 ? 'it now sits' : 'they now sit'} on the nearest skin, same size.`, null, null, 9000), 1500);
}
/* ---------- loop ---------- */
let last = performance.now(), inkBusyUntil = 0;
let camMoving = false, booted = false, cameUpEmpty = false;
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now; // slow frames still glide in about the same time
  // while a finger is down, a piece that took long to lay is laid again only once that time has
  // passed (near the hands or face it can take tens of milliseconds on an iPad), so the screen keeps up
  // and the finger's newest place is the one laid; lifting the finger lays it at once
  if (inkDirty && (!pointersOn.size || now >= inkBusyUntil)) {
    inkDirty = false; const b0 = performance.now(); syncDecals(); const took = performance.now() - b0;
    inkBusyUntil = pointersOn.size && took > 12 ? now + Math.min(250, took) : 0;
    const t = sel(); if (t) { $('#size').textContent = sizeText(t); likeRender(t); }
    saveAsYouGo();
  }
  if (Math.abs(goalInset - curInset) > 0.5) { curInset += (goalInset - curInset) * (1 - Math.exp(-dt * 12)); if (Math.abs(goalInset - curInset) <= 0.5) curInset = goalInset; applyInset(); needsRender = true; }
  if (heldCam) { Object.assign(cur, heldCam); Object.assign(goal, heldCam); glide = false; }
  const moving = stepCam(dt); camMoving = moving;
  if (moving || needsRender) { needsRender = false; drawFrame(); if(liveGuidePlan)drawLiveGuides(); placeHandles(); if (warpPanel && warpPanel.isOpen()) warpPanel.place(); if (tape.on) placeTape(); if (pins.on) placePins(); if (pointing.els.length) placePoints(); }
  requestAnimationFrame(tick);
}

/* ---------- boot ---------- */
(async function boot() {
  store = await openStore(); if (store.setResolver) store.setResolver(dataOf);
  // before the project opens, so its tattoos sit on the scan they were placed on; a storage that does
  // not answer must never hold the project back, so it gives up after a few seconds
  scanSaved = await Promise.race([scanRead(), new Promise((res) => setTimeout(() => res(null), 3000))]);
  let opened = false, note = '';
  if (store.ok) {
    let loaded = null;
    try { loaded = await store.load(); } catch (e) { guardSave = !(await store.setAsideCurrent()); note = 'The save on this device could not be read. It was kept on this device: Share > Find my saves.'; }
    if (loaded) {
      try {
        const r = await openProject(loaded.state, loaded.images); opened = true;
        // The copy is of the save exactly as it was stored, before any upgrade or repair.
        if (!looksBlank(loaded.state)) await store.addRecovery(loaded.state, loaded.images, 'When you opened the app').catch(() => false);
        if (r.dropped || r.replaced) { await store.quarantine(loaded.raw, loaded.images); note = r.dropped ? `${r.dropped} piece${r.dropped === 1 ? '' : 's'} in your save had no usable artwork. The original save was kept on this device.` : 'Some ink had lost its place and was put back on the body. Check the placements.'; }
      } catch (e) {
        guardSave = !(await store.quarantine(loaded.raw, loaded.images));
        // its pictures may still be elsewhere on this device (set-aside saves, projects): try once more with them
        try { const f = await fillImagesOnDevice(loaded.state, loaded.images); if (f) { const r = await openProject(loaded.state, f); opened = true; note = r.dropped ? `${r.dropped} piece${r.dropped === 1 ? '' : 's'} in your save had no artwork anywhere on this device. Share > Find my saves can look in your account.` : ''; } } catch (_) { /* go on to the earlier copies */ }
        for (const r of opened ? [] : store.listRecovery()) {
          try { const rec = await store.loadRecovery(r.id); if (!rec) continue; await openProject(rec.state, rec.images); opened = true; note = `Your last save could not be opened, so this is the copy from ${whenText(r.at)}.`; break; } catch (_) { /* try the next copy */ }
        }
        if (!opened) note = 'Your last save could not be opened. It was kept on this device: Share > Find my saves.';
      }
    }
  }
  // a fresh project (the save on this device missing, unreadable, or storage off) is never
  // sent over the copy in the account (account.js asks cameUpEmpty)
  // someone here for the first time gets the short guided start (guide.js) in place of the samples
  let seen = false; try { seen = localStorage.getItem('ia-coach') === '1'; } catch (e) { /* no storage */ }
  const first = !opened && !note && !seen && !driven() && !/[?&](share|join)=/.test(location.search);
  if (!opened) { if (note) holdBlank = true; cameUpEmpty = true; state = freshState(); selectedId = null; applyShape(); if (!first) await seedSamples(); }
  skinMat.color.set(skinColor());
  syncDecals(); renderUI();
  // the saved pictures are held as Blobs from the start, not only after the first change is saved: an
  // opened project otherwise kept every picture as text all session (2026-12-03 audit)
  if (opened) holdStored();
  // a fresh project is not written at start: it would replace a save that only failed to open this once
  if (store.ok) { if (opened || !note) { save(); if (opened && !note && !looksBlank(state)) store.gc(Object.keys(usedImages())).catch(() => 0); } else setSaved('Not saved yet, so the save already on this device is kept'); } else setSaved('Not saved: storage is off in this view', true);
  if (note) toast(note, 'Find my saves', openFindSaves, 12000);
  else if (store.ok && looksBlank(state)) offerFindSaves();
  startSimple(opened);
  $('#coach').hidden = seen || first;
  $('#coachOk').addEventListener('click', () => { $('#coach').hidden = true; if (guide.isOpen) guide.end(false); try { localStorage.setItem('ia-coach', '1'); } catch (e) { /* no storage */ } });
  booted = true; document.body.classList.add('booted'); setTimeout(() => { const b = $('#bootLogo'); if (b) b.remove(); }, 400); watchFilePanels();
  try { pickUpWhereYouWere(); } catch (e) { /* never holds the app back */ }
  requestAnimationFrame(tick);
  startAccount();
  if (first) guide.open();
  offerKeptCleanup();
})();
/* ---------- the simple screen, the guided first open and your data (2026-12-24) ---------- */
function startSimple(opened) {
  const click = (id) => () => { closePanels(); $(id).click(); };
  const onTattoo = (id) => () => { closePanels(); if (needTattoo()) $(id).click(); };
  simple = createSimple({
    el, onLayout: placeChrome, closePanels: () => { closePanels(); toggle('#planMenu', false); toggle('#pcMenu', false); },
    compare: [
      { icon: 'ba', title: 'Before and after', sub: 'Slide between now and planned', run: click('#baBtn'), on: () => beforeAfter.on },
      { icon: 'body', title: 'Try other spots', sub: 'The same tattoo on 20 places', run: onTattoo('#bSpots') },
      { icon: 'three', title: 'Three sizes', sub: 'Smaller, as it is and bigger', run: () => { closePanels(); if (!needTattoo()) return; toggle('#share', true); const c = $('#cSizes'); simple.reveal(c); c.scrollIntoView({ block: 'center' }); c.click(); } },
      { icon: 'age', title: 'How it ages', sub: 'Healed, 10 and 20 years on', run: click('#ageBtn') },
      { icon: 'photo', title: 'On your own skin', sub: 'Through the camera, or on a photo', run: onTattoo('#bTryOn') },
    ],
    // the four looks people reach for sit side by side at the top, then making art, their work, and help
    more: [
      [
        { icon: 'pose', title: 'Pose', run: click('#poseBtn') },
        { icon: 'clothes', title: 'Clothes', run: click('#clothesBtn') },
        { icon: 'pain', title: 'Pain map', run: click('#painBtn') },
        { icon: 'eye', title: 'More looks', label: 'More looks: light, tape measure, open skin and more', run: () => { closePanels(); showLook(true); } },
      ],
      '-',
      { icon: 'brush', title: 'Draw on the skin', run: click('#drawSkin') },
      { icon: 'pencil', title: 'Procreate', run: click('#drawNew') },
      '-',
      { icon: 'folder', title: 'Projects', run: click('#openProjects') },
      { icon: 'plan', title: 'Plan', sub: 'Layouts, notes and references', run: click('#projectsBtn') },
      '-',
      { icon: 'chat', title: 'Send feedback', run: () => { closePanels(); openReport(); } },
      { icon: 'point', title: 'Show me how it works', run: () => { closePanels(); guide.open(); } },
      { icon: 'shield', title: 'Privacy and your data', run: () => { markTried('yourData'); yourData.open(); } },
      '-',
      { icon: 'spark', title: 'New to try', show: () => untriedCount(tried, featuresHere()) > 0, run: () => { closePanels(); openNew(true); } },
      { icon: 'find', title: 'Find a tool', run: () => openFind(true) },
      { icon: 'layers', id: 'moreAll', title: 'Show every tool', run: () => { simple.set(false); toast('Every tool is showing. Plan > Simple screen puts the short version back.'); } },
    ],
    onChange: (on) => { const b = $('#simpleCard'); if (b) { b.setAttribute('aria-checked', String(on)); $('#simpleWord').textContent = on ? 'On. Add, place, compare and share. Everything else is under More.' : 'Off. Every tool is on the screen.'; } },
  });
  $('#simpleCard').addEventListener('click', () => { simple.set(!simple.on); markTried('simpleScreen'); });
  $('#openData').addEventListener('click', () => { toggle('#planMenu', false); markTried('yourData'); yourData.open(); });
  $('#openGuide').addEventListener('click', () => { closePanels(); toggle('#planMenu', false); guide.open(); });
  const kept = readSimple(); simple.set(kept == null ? !driven() : kept, !driven());
  if (opened && kept == null && simple.on) setTimeout(() => toast('The screen is simpler now. Everything else is still here, under More.', 'Show every tool', () => simple.set(false), 12000), 1500);
  simple.refresh(state, kindOff.planned || kindOff.existing, selectedId);
  yourData = createYourData({
    el, face: () => !!(face && face.saved), scan: () => !!scanSaved, removeFace: () => $('#faceRemove').click(), removeScan: () => $('#scanRemove').click(),
    account: () => account,
  });
  // the guide: its own tattoo is swapped for each design tried, and nothing it does is an undo step
  let mine = null;
  const at = (t, id) => {
    const spot = SPOTS.find((s) => s.id === id), hit = spot && spotHit(spot, 'L'); if (!hit) return false;
    const next = { ...t, pos: hit.point.toArray(), normal: hit.normal.toArray(), rot: 0 };
    t.pos = next.pos; t.normal = next.normal; t.rot = turnAlong(frameOf(next).up.toArray(), hit.aim.along, next.normal);
    return true;
  };
  const noUndo = () => { undoStack.length = 0; redoStack.length = 0; refreshUndo(); };
  const swap = async (add, spot) => {
    const had = undoStack.length, t = await add(); if (!t) return null;
    if (mine) state.tattoos = state.tattoos.filter((x) => x.id !== mine);
    mine = t.id; at(t, spot); selectedId = t.id; commit(); if (fresh) noUndo(); else if (undoStack.length > had) refreshUndo(); userFocus(t); return t;
  };
  let fresh = true;
  const skinOf = () => (state.skinHex ? -1 : state.skin);
  guide = createGuide({
    el, spots: GUIDE_SPOTS.map((id) => ({ id, label: SPOTS.find((s) => s.id === id).label.replace(/, (front|outside)$/, '') })), skins: SKINS,
    arts: [{ id: 'sun', name: 'Sunburst', w: 0.1, src: sampleSun(true) }, { id: 'moon', name: 'Moon', w: 0.075, src: sampleMoon(true) }, { id: 'wave', name: 'Wave', w: 0.1, src: sampleWave(true) }, { id: 'sprig', name: 'Sprig', w: 0.05, src: sampleSprig(true) }],
    figure: () => state.figure, skin: skinOf,
    setFigure: (f) => { if (state.figure !== f) $(`#bodyPop [data-fig="${f}"]`).click(); if (fresh) noUndo(); },
    setSkin: (i) => { if (skinOf() !== i) { snapshot(); state.skin = i; delete state.skinHex; skinMat.color.set(skinColor()); commit(); } if (fresh) noUndo(); },
    useArt: (a, spot) => { snapshot(); return swap(() => addImage(a.src, a.name + ' (sample)', { ...(viewCenterSpot() || nextSlot()), width: a.w }), spot); },
    pickFile: (spot) => new Promise((res) => {
      const f = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' }); f.style.display = 'none'; document.body.append(f);
      const done = (v) => { f.remove(); res(v); };
      f.addEventListener('cancel', () => done(null));
      f.addEventListener('change', async () => {
        const file = f.files[0]; if (!file) return done(null);
        try { const url = (await normalisePicture(file)).dataUrl; snapshot(); done(await swap(() => addImage(url, cutText(file.name.replace(/\.[^.]+$/, ''), 100), viewCenterSpot()), spot)); } catch (e) { toast(plainWhy(e, 'That picture could not be opened.')); done(null); }
      });
      f.click();
    }),
    place: (id) => { const t = state.tattoos.find((x) => x.id === mine); if (!t || !at(t, id)) return false; selectedId = t.id; commit(); userFocus(t); return true; },
    move: (on) => { if (on) { const t = state.tattoos.find((x) => x.id === mine); if (t) { selectedId = t.id; renderUI(); } } needsRender = true; },
    fullBody: () => fullBody(0.25), layout: placeChrome,
    opening: () => { fresh = looksBlank(state) && !state.tattoos.length; mine = null; closePanels(); select(null); },
    signIn: () => { const b = $('#accountBtn'); return b.hidden || (account && account.signedIn && account.signedIn()) ? null : () => (account && account.haveAccount ? account.haveAccount() : b.click()); },
    finished: (done, placed) => {
      try { localStorage.setItem('ia-coach', '1'); } catch (e) { /* no storage */ }
      if (fresh) noUndo(); markTried('guide');
      if (!placed) { select(null); fullBody(0.25); } else { layersDock.setOpen(innerWidth >= LD_WIDE); const t = state.tattoos.find((x) => x.id === mine); if (t) { selectedId = t.id; renderUI(); requestAnimationFrame(() => userFocus(t)); } }
      // nothing is new to someone who has only just arrived: the count starts with the next update
      if (fresh) { try { localStorage.setItem('ia-first', new Date().toISOString().slice(0, 10)); } catch (e) { /* no storage */ } for (const f of NEW_FEATURES) newSeen.add(f.id); writeSeen(newSeen); renderNew(); }
      flushSave();
    },
  });
}
/* ---------- your account (src/account.js, src/cloud.js) ---------- */
// The project on screen stays on this device first; the account keeps a second copy in step.
function startAccount() {
  const keepOnShelf = async (reason) => { const shelf = await openProjectShelf(); try { await shelf.create(reason + ' · ' + new Date().toLocaleString(), { state, images: await usedData() }); } finally { shelf.close(); } };
  const clearHistory = () => { undoStack.length = 0; redoStack.length = 0; refreshUndo(); };
  account = createAccount({
    snapshot: () => ({ state, images: usedImages() }),
    cameUpEmpty: () => cameUpEmpty || looksBlank(state),
    looksBlank: (s) => looksBlank(s),
    // a save on this device that could not be opened is still waiting, so nothing opens by itself over it
    saveHeld: () => guardSave || holdBlank,
    // how many of a project's tattoos are the person's own (samples left out)
    realCount: (s) => (s && Array.isArray(s.tattoos) ? s.tattoos.filter((t) => t && !isSample(t)).length : 0),
    waitingCount: (s) => waitingOf(s),
    // a copy from the account kept on this device (Find my saves) before anything replaces it
    keepAside: (s, imgs, reason) => (store && store.ok ? store.addRecovery(s, imgs || {}, reason).catch(() => false) : Promise.resolve(false)),
    projectName: () => state.projectName || 'My tattoos',
    async open(next, imgs, name, opts = {}) {
      cameUpEmpty = false; // the account's own copy is on screen now
      if (opts.live) {
        // someone else's changes to a project worked on together: keep the view and selection
        const keep = selectedId, sheetOpen = !$('#sheet')?.hidden, before = othersBefore();
        const r = await openProject(next, imgs);
        state.projectName = name || state.projectName || 'My tattoos';
        if (keep && state.tattoos.find((t) => t.id === keep)) selectedId = keep;
        clearHistory(); commit(); if (sheetOpen && selectedId) renderSheet();
        r.toasted = newFromOthers(before);
        return r;
      }
      cancelGesture();
      if (opts.keepCopy) await keepOnShelf(opts.reason || 'Before switching');
      await keepRecovery(opts.reason || 'Before switching');
      const r = await openProject(next, imgs);
      state.projectName = name || state.projectName || 'My tattoos';
      clearHistory(); commit(); fullBody();
      return r;
    },
    async newProject(name, opts = {}) {
      cancelGesture();
      if (opts.keepCopy) await keepOnShelf('Before starting a new project');
      await keepRecovery('Before starting a new project');
      state = freshState(); state.projectName = name; selectedId = null; skinMat.color.set(skinColor()); applyShape();
      clearHistory(); commit(); fullBody();
    },
    rename(name) { state.projectName = name; commit(); },
    backup: () => $('#cBackup').click(), openPolicy: () => yourData.open('policy'), reportLink: (link) => { location.href = linkReportMail(link).href; },
    // a copy someone sent is on the body: put the tips away, and look at the tattoo when there is just one
    sentOpened() { $('#coach').hidden = true; const on = state.tattoos.filter((t) => !t.hidden); if (on.length === 1) userFocus(on[0]); else fullBody(); },
    // a dead link on a device with nothing on it: start the way anyone new starts
    welcome() {
      let seen = false; try { seen = localStorage.getItem('ia-coach') === '1'; } catch (e) { /* no storage */ }
      if (seen || driven() || !looksBlank(state) || guardSave || holdBlank) return;
      $('#coach').hidden = true; state = freshState(); selectedId = null; skinMat.color.set(skinColor()); applyShape(); clearHistory(); commit(); guide.open();
    },
    setSaved, toast, saveNow: () => save(), tried: (id = 'accounts') => markTried(id),
    // who else has the shared project open, and the tattoo each has selected
    setPeers(list) { peersHere = Array.isArray(list) ? list : []; renderTray(); applyFollow(); peerPoints(); renderTyping(); },
    looking: () => selectedId, view: myView, follow: followPeer, point: myPoint, typing: myTyping, tattooName: (id) => (state.tattoos.find((x) => x.id === id) || {}).name || '',
    setCommentOnly, showChange, inches: (w) => w * state.heightCm / 175 * 100 / 2.54,
    // in the middle of moving something or typing: changes from elsewhere wait a moment
    holding: () => !!suggesting || !!spotPeek,
    // settings from the account (prefs.js): write them here and show them, quietly
    applyPrefs(p) {
      const changed = writePrefs(p); if (!changed.length) return [];
      const now = readDevicePrefs(); quietTry = true;
      try {
        if (changed.includes('light')) setLight(readLight());
        if (changed.includes('hair')) { const h = now.hair || { style: 'none', colour: 'brown', hex: null }; setHair(h.style, h.colour, h.hex); }
        if (changed.includes('beard')) setBeard(now.beard || 'none');
        if (changed.includes('bodyHair')) setBodyHair(now.bodyHair || 'none');
        if (changed.includes('eyes')) setEyes(now.eyes || null);
        if (changed.includes('rate')) renderSheet();
      } finally { quietTry = false; }
      const words = { light: 'light', hair: 'hair', beard: 'beard', bodyHair: 'body hair', eyes: 'eye color', rate: 'hourly rate' };
      const list = changed.map((k) => words[k]);
      toast(`Your ${list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1] : list[0]} came over from your account.`);
      return changed;
    },
    busy: () => !!suggesting || !!spotPeek || !!gest || pts.size > 0 || (!!document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && !document.getElementById('account')?.contains(document.activeElement)),
  });
  account.start();
  if (state.tattoos.some(isLost)) setTimeout(() => findLostPictures({ quiet: true }).catch(() => {}), 6000);
}
$('#followStop').addEventListener('click', () => stopFollow());
$('#showSpotBtn').addEventListener('click', () => pointMode(!pointing.on));
$('#views').addEventListener('click', () => stopFollow(), true);
// tell anyone else here where this view went, once it settles
let viewSent = '';
setInterval(() => { if (!account || !account.nudge || !peersHere.length) return; const k = myView().join(); if (k !== viewSent) { viewSent = k; account.nudge(); } }, 700);
$('#cLink').addEventListener('click', () => { toggle('#share', false); if (account) account.sendLink().catch(() => {}); });
// Test hooks for tools/tests. loadState runs the same upgrade path a saved project takes on open.
// Measured wrap: rings measured round an arm or leg, the existing tattoo registered on them, and the
// new design arranged on the flat shape (wrap-studio.js). Everything lives in state.regions.
async function readPicture(file, max) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const w = im.naturalWidth, h = im.naturalHeight; if (!(w > 0 && h > 0) || w * h > 40e6) return null;
    const s = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
    // a see-through picture stays PNG; a photo becomes a good JPEG, so a full-size photo stays small enough to save
    let see = false; try { const d = g.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 250) { see = true; break; } } catch (_) { see = true; }
    return { dataUrl: see ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.92), w: c.width, h: c.height };
  } catch (_) { return null; } finally { URL.revokeObjectURL(url); }
}
wrapStudio = initWrapStudio({
  THREE, body: () => body, getState: () => state, snapshot, commit, changeStep, slideStart, slideEnd, slideSettle, toast, loadImg, markTried, requestRender: () => { needsRender = true; },
  putImage: (dataUrl) => { const k = uid(); images[k] = dataUrl; return k; }, readPicture,
  closePanels: () => { closePanels(); toggle('#planMenu', false); if (selectedId) select(null); },
  rig: () => ({ bones: POSE_BONES, joints: poseView.restRig().joints, count: COUNTS.body, vertexBones, rest: () => (bodyGeo.attributes.rest || bodyGeo.attributes.position).array, index: bodyGeo.index.array }),
  aim: (pos, normal, ext) => aimView(pos, normal, ext), shapeKey: () => shapeKey,
});
$('#openWrap').addEventListener('click', () => { toggle('#planMenu', false); wrapStudio.open(); });

window.__ink = {
  cutoutReady: async () => { const m = await import('./auto-cutout.js'); await m.loadSegmenter(); m.releaseSegmenter(); return true; }, offline: () => offline.state(),
  toastTime: (msg, action, ms) => toastTime(msg, action, ms),
  psd: () => import('./psd.js'), sleeveCanvas: () => window.__lastSleeve || null, sleeveBack: () => window.__lastSleeveBack || null,
  bvh: (on) => { noBvh = !on; }, follow: (on) => { noFollow = !on; },
  rayBody: (o, d) => { ray.set(new THREE.Vector3(...o), new THREE.Vector3(...d).normalize()); const h = ray.intersectObject(body, false); return h.map((x) => [x.faceIndex, +x.distance.toFixed(6)]); },
  redraw: () => { needsRender = true; },
  onPhoto: () => onPhoto.state(), onPhotoLayer: () => { const im = onPhoto.layerPixels(); return im && { w: im.width, h: im.height, data: im.data }; },
  gpu: () => ({ ...renderer.info.memory, programs: renderer.info.programs?.length || 0 }),
  backupSame: async () => { const d = new Date(); return (await (await backupBlob(d)).text()) === JSON.stringify({ app: 'ink-atlas-proto', v: 2, savedAt: d.toISOString(), state, images: await usedData() }); },
  putImage: (dataUrl) => { const k = uid(); images[k] = dataUrl; return k; }, loadImage: (k) => loadImg(k).then(Boolean),
  thumbs: () => thumbStats(), thumbsIdle: () => thumbsIdle(), inkCaps: () => Object.fromEntries(state.tattoos.filter((t) => decals[t.id] && decals[t.id].tex && decals[t.id].tex.image).map((t) => [t.id, Math.max(decals[t.id].tex.image.width, decals[t.id].tex.image.height)])),
  // what the page holds, for the memory checks (2026-11-29): pictures as text, decoded pictures, ink pictures, undo
releaseDecoded: () => releaseDecoded(true), decodeFreed: () => decodeFreed,
  mem: () => { const strs = Object.values(images).filter((v) => typeof v === 'string'), els = Object.values(imgEls).filter(Boolean), held = Object.values(decals).filter((d) => d.tex && d.tex.image);
    const blobs = strs.filter((v) => v.startsWith('blob:')), texts = strs.filter((v) => !v.startsWith('blob:'));
    return { images: strs.length, imageMB: Math.round(texts.reduce((a, v) => a + v.length, 0) / 1048576), blobs: blobs.length, blobMB: Math.round(blobs.reduce((a, v) => a + ((blobByUrl.get(v) || {}).size || 0), 0) / 1048576), decoded: els.length, decodedMB: Math.round(els.reduce((a, im) => a + (im.naturalWidth || 0) * (im.naturalHeight || 0) * 4, 0) / 1048576), inkTex: held.length, inkMB: Math.round(held.reduce((a, d) => a + d.tex.image.width * d.tex.image.height * 4 * 2.33, 0) / 1048576), undo: undoStack.length, undoMB: +(undoStack.reduce((a, j) => a + j.length, 0) / 1048576).toFixed(1), warpSrc: warpSrcCache.size, warpArt: warpArtCache.size, artInk: artInkByKey.size, decals: Object.keys(decals).length }; },
  outlines: () => ({ held: Object.entries(decals).filter(([, d]) => d.outline.material.map).map(([id]) => id), shows: Object.entries(decals).filter(([, d]) => d.outline.visible && d.outline.material.visible).map(([id]) => id) }),
  inkTex: () => { const held = Object.values(decals).filter((d) => d.tex && d.tex.image); return { count: held.length, mb: Math.round(held.reduce((a, d) => a + d.tex.image.width * d.tex.image.height * 4 * 2.33, 0) / 1048576) }; }, // canvas plus GPU copy with its smaller sizes
  self: () => ({ mode: selfV.mode, yaw: selfV.yaw, pitch: selfV.pitch, fov: camera.fov, near: camera.near, cam: camera.position.toArray(), look: new V3(0, 0, -1).applyQuaternion(camera.quaternion).toArray(), eye: selfV.mode ? selfFrame().eye : null, flip: canvas.style.transform, text: $('#selfText').textContent, best: selfV.best, base: selfV.bestBase, hand: selfV.mode === 'mirror' ? selfHand() : null, share: (id) => { const t = state.tattoos.find((x) => x.id === id); return t ? selfShare(t) : null; }, washOn: !!(selfV.mesh && selfV.mesh.visible), phone: !!(selfV.phone && selfV.phone.visible) }), selfDrag: (dx, dy) => selfDrag(dx, dy), selfPinch: (r) => selfPinch(r), selfTap: (x, y) => selfTap(x, y), selfiePicture: () => selfiePicture(),
  shownIds: () => state.tattoos.filter((t) => decals[t.id] && decals[t.id].mesh.visible).map((t) => t.id), kinds: () => ({ ...kindOff }), layersDock: () => layersDock,
  sheet: () => stencilSheet, sheetLook: () => !!sheetInk, openSheet: (id) => openStencilSheet(id), wrap: () => wrapStudio, finest: (id) => finestOf(state.tattoos.find((q) => q.id === id)), warpPanel: () => warpPanel, warpSpot: (id, x, y) => { const t = state.tattoos.find((q) => q.id === id); return t ? warpSpot(t, x, y) : null; }, warpJac: (id, x, y) => { const t = state.tattoos.find((q) => q.id === id); return t ? warpJac(t, x, y) : null; },   drawing: () => { const D = skinDraw; if (!D) return null; const s = D.s; return { id: D.id, fresh: D.fresh, from: D.from, tool: s.tool, color: s.color, sizeMm: s.sizeMm, clip: s.clip, hasArea: s.hasArea, strokes: s.strokes, steps: s.history.count, canRedo: s.history.canRedo, changed: s.changed, ink: s.inkBox(), W: s.W, H: s.H, pxPerMm: s.pxPerMm, autoKey: D.autoKey, ask: D.ask, fingers: drawFingers, maskAt: (x, y) => (s.mask ? s.mg.getImageData(x, y, 1, 1).data[3] : 255), artAt: (x, y) => [...s.g.getImageData(x, y, 1, 1).data], maskBox: () => { if (!s.mask) return null; const a = s.mg.getImageData(0, 0, s.W, s.H).data; let x0 = s.W, y0 = s.H, x1 = -1, y1 = -1; for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) if (a[(y * s.W + x) * 4 + 3] >= 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; }, inked: (edge = 0) => { const W = s.W, H = s.H, a = s.g.getImageData(0, 0, W, H).data, m = s.mask ? s.mg.getImageData(0, 0, W, H).data : null; let n = 0, out = 0, inside = 0, atEdge = 0; let near = null; if (m && edge > 0) { /* inside pixels within edge px of the area's outside */ const o = new Uint8Array(W * H), row = new Uint8Array(W * H); near = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) o[i] = m[i * 4 + 3] < 8 ? 1 : 0; for (let y = 0; y < H; y++) { let c = 0; for (let x = -edge; x < W; x++) { const xa = x + edge; if (xa < W) c += o[y * W + xa]; const xb = x - edge - 1; if (xb >= 0) c -= o[y * W + xb]; if (x >= 0) row[y * W + x] = c > 0 ? 1 : 0; } } for (let x = 0; x < W; x++) { let c = 0; for (let y = -edge; y < H; y++) { const ya = y + edge; if (ya < H) c += row[ya * W + x]; const yb = y - edge - 1; if (yb >= 0) c -= row[yb * W + x]; if (y >= 0) near[y * W + x] = c > 0 ? 1 : 0; } } } for (let i = 3, p = 0; i < a.length; i += 4, p++) { if (m && m[i] >= 8) inside++; if (a[i] < 8) continue; n++; if (m && m[i] < 8) out++; else if (near && near[p]) atEdge++; } return { n, out, inside, atEdge }; } }; }, autosaveDrawing,
  state: () => state, ready: () => booted, peers: () => peersHere, following: () => followId, followPeer, points: () => ({ on: pointing.on, mine: pointing.mine, marks: pointing.els.map((e) => ({ text: e.d.textContent, shown: !e.d.hidden, x: parseFloat(e.d.style.left), y: parseFloat(e.d.style.top) })), button: !$('#showSpotBtn').hidden }),
  sizes: () => sizesLast, sizeSteps, distance: () => distanceLast, distanceSheet, bodyChange: () => bodyChangeLast, mirror: () => mirrorLast, sleeve: () => sleeveLast, inkCheck: () => ic.last, approval: () => approvalLast, answers: () => answersLast, bringInAnswers,
  pain: () => ({ on: pain.on, text: $('#painText').textContent, shown: !!(pain.mesh && pain.mesh.visible), at: (v) => { const d = painData(); return { level: d.smooth[v], raw: d.level[v], place: d.place[v] }; }, stats: () => { const d = painData(), o = {}; for (let v = 0; v < PAIN_N; v++) { const k = d.place[v]; if (!k) continue; const e = o[k] || (o[k] = { n: 0, level: 0, x: 0, y: 0 }); e.n++; e.level += d.smooth[v]; e.x += bodyGeo.attributes.position.array[v * 3]; e.y += bodyGeo.attributes.position.array[v * 3 + 1]; } for (const k in o) { o[k].level /= o[k].n; o[k].x /= o[k].n; o[k].y /= o[k].n; } return o; }, ofTattoo: (id) => painOfTattoo(state.tattoos.find((t) => t.id === id)), colours: () => pain.mesh ? Array.from(pain.mesh.geometry.attributes.color.array.slice(0, 30)) : null, drawnAt: (v) => pain.mesh ? Array.from(pain.mesh.geometry.attributes.position.array.slice(v * 3, v * 3 + 3)) : null }),
  tape: () => ({ on: tape.on, mode: tape.mode, pts: tape.pts.length, result: tape.result && JSON.parse(JSON.stringify(tape.result)), text: $('#tapeText').textContent, label: $('#tapeLabel').hidden ? '' : $('#tapeLabel').textContent, meshes: tape.group.children.length, visible: tape.group.visible, start: tape.pts.length ? (poseView.active ? poseView.pointOn(tape.pts[0].tri, tape.pts[0].w).pos : tapeSpot(tape.pts[0]).pos) : null, ring0: (() => { drawFrame(); const m = tape.group.children.find((c) => c.geometry.type === 'TubeGeometry'); if (!m) return null; const a = m.geometry.attributes.position.array, o = [0, 0, 0]; for (let i = 0; i < 6; i++) for (let d = 0; d < 3; d++) o[d] += a[i * 3 + d] / 6; return o; })(), dot: (() => { const m = tape.group.children.find((c) => c.geometry.type === 'SphereGeometry'); if (!m) return null; m.geometry.computeBoundingSphere(); return m.geometry.boundingSphere.center.toArray(); })() }),
  scan: () => ({ saved: !!scanSaved, on: !!(scanSaved && scanSaved.on !== false), active: !!scanOffsets(), busy: !!scanJob, off: scanSaved ? Array.from(scanSaved.off) : null, align: scanSaved && scanSaved.align, stance: scanSaved && scanSaved.stance, measures: scanSaved && scanSaved.measures, quality: scanSaved && scanSaved.quality, coverage: scanSaved && scanSaved.coverage, undoAt: scanUndoAt, undoLen: undoStack.length }),
  face: () => { const F = bodyGeo.attributes.face; let alpha = 0; if (F) for (let i = 2; i < F.array.length; i += 3) if (F.array[i] > 0.05) alpha++; let morph = 0; const off = faceShapeOffsets(); if (off) for (const v of off) morph = Math.max(morph, Math.abs(v)); return { saved: !!face.saved, on: !!(face.saved && face.saved.on !== false), busy: face.busy, tone: face.tone || null, skin: skinColor(), alpha, morph, stored: !!faceRead() }; },
  cover: () => { const t = sel(); return t ? coverOf(t) : null; },
  covered: () => ({ text: $('#roomCover').hidden ? '' : $('#roomCover').textContent, list: room.on ? coverList() : null }),
  room: () => ({ on: room.on, fitId: room.fitId, text: $('#roomText').textContent, shown: !!(room.mesh && room.mesh.visible), need: room.need ? toInches(room.need * 2) : 0, at: (v) => { roomData(); return { across: toInches(room.across[v]), clear: toInches(room.clear[v]), cap: toInches(room.cap[v]), off: roomOff(v), fits: room.fitId ? roomFits(v) : null, place: painData().place[v] }; }, shares: () => inkShares(), summary: () => roomSummaryText(), regions: () => roomByRegion(roomData().across, painData().place, (v) => !roomOff(v)).map((r) => ({ region: r.region, across: toInches(r.across) })), fitsCount: () => { roomData(); let n = 0; for (let v = 0; v < PAIN_N; v++) if (room.fitId && roomFits(v)) n++; return n; }, pick: (id) => roomPick(state.tattoos.find((t) => t.id === id)), under: (x, y) => { const h = hitBody(x, y); if (!h || !h.face) return null; roomData(); const P = bodyGeo.attributes.position.array, vs = [h.face.a, h.face.b, h.face.c]; let v = vs[0], bd = Infinity; for (const u of vs) { const d = (P[u * 3] - h.point.x) ** 2 + (P[u * 3 + 1] - h.point.y) ** 2 + (P[u * 3 + 2] - h.point.z) ** 2; if (d < bd) { bd = d; v = u; } } return { v, off: roomOff(v), fits: room.fitId ? roomFits(v) : null, across: toInches(room.across[v]), place: painData().place[v], point: h.point.toArray() }; }, drawnAt: (v) => room.mesh ? Array.from(room.mesh.geometry.attributes.position.array.slice(v * 3, v * 3 + 3)) : null, colourAt: (v) => room.mesh ? Array.from(room.mesh.geometry.attributes.color.array.slice(v * 3, v * 3 + 3)) : null }),
  where: (id) => { const t = state.tattoos.find((q) => q.id === id); return t ? whereOf(t) : null; },
  area: (id) => { const t = state.tattoos.find((q) => q.id === id); return t ? areaOfTattoo(t) : null; },
  estimate: (id) => { const t = state.tattoos.find((q) => q.id === id); const h = t && hoursOf(t); return h ? { ...h, text: sessionText(h, readRate()), stats: artStats(t) } : null; },
  cleanCheck: (f) => { const t = cleanState({ tattoos: [{ id: 'x', img: 'k', pos: [0, 1, 0.1], normal: [0, 0, 1], ...f }] }, () => true).state.tattoos[0]; const o = {}; if ('note' in t) o.note = t.note; if ('made' in t) o.made = t.made; if ('sittings' in t) o.sittings = t.sittings; return o; },
  madeText: (id) => { const t = state.tattoos.find((q) => q.id === id); return t ? madeText(t.made) : ''; },
  versions: (id) => { const t = state.tattoos.find((q) => q.id === id); return t ? versionList(t).map((v) => ({ name: v.name, now: v.now, img: v.img })) : []; },
  peek: () => (peek ? { id: peek.id, name: peek.v.name } : null),
  versionsShot: () => versionsShot(),
  sittings: (id) => { const t = state.tattoos.find((q) => q.id === id); return t ? sitPlan(t) : null; },
  line: () => $('#lineRow').hidden ? '' : $('#lineText').textContent + ($('#lineFix').hidden ? '' : ' | Straighten'),
  reads: () => $('#readRow').hidden ? '' : $('#readText').textContent + ($('#readFix').hidden ? '' : ' | ' + $('#readFix').textContent),
  wear: (id) => { const t = state.tattoos.find((q) => q.id === id); return t ? wearOf(t) : null; },
  planMessage: () => planMessageText(),
  planSits: () => { planSitsRender(sel()); return planSitsShown; },
  spotNotes: () => spotNotesShown,
  spotFit: () => spotFitLast, history: () => historyList(undoStack, state), undoSteps, flashShown: () => flashShown, splitFlash: (id) => splitFlash(id), stretchShown: () => stretchShown,
  labels: () => labelsLast,
  inkBox: (id) => { const t = state.tattoos.find((q) => q.id === id), pts = t && inkPoints(t); if (!pts || !pts.length) return null; camera.updateMatrixWorld(); const v = new V3(), W = canvas.width, H = canvas.height, b = [Infinity, Infinity, -Infinity, -Infinity]; for (let i = 0; i < pts.length; i += 3) { v.set(pts[i], pts[i + 1], pts[i + 2]).project(camera); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b.map(Math.round); },
  like: (id) => { const t = state.tattoos.find((q) => q.id === id); return t ? { text: likeOf(t), line: $('#likeLine').hidden ? '' : $('#likeLine').textContent } : null; },
  sitWear: (id) => { const t = state.tattoos.find((q) => q.id === id); const pl = t && sitPlan(t); return t ? { sleep: sleepLine(t.pos, t.normal, !!pl && pl.sittings.length < 2), sleepLine: $('#sitSleep').hidden ? '' : $('#sitSleep').textContent, text: sitWearOf(t), shown: !$('#sitWear').hidden && !$('#sitBox').hidden, line: $('#sitWear').textContent } : null; },
  shows: (id) => { const t = state.tattoos.find((q) => q.id === id); return t ? { text: showsOf(t), shares: showsShares(t) } : null; },
  even: () => $('#evenRow').hidden ? '' : $('#evenLine').textContent + ($('#evenFix').hidden ? '' : ' | ' + $('#evenFix').textContent),
  sitShown: () => $('#sitBox').hidden ? null : [...$('#sitList').children].map((li) => li.textContent),
  planLine: () => $('#planLine').hidden ? '' : $('#planLine').textContent,
  gap: () => { const t = sel(); return t ? nearestGap(t) : null; }, gapPts: () => state.tattoos.map((t) => (inkPoints(t) || []).length / 3), gapText: () => $('#gap').hidden ? '' : $('#gap').textContent,
  bodyMatch: () => ({ open: !$('#bodyMatch').hidden, busy: bm.busy, fitted: !!bm.result, ratios: bm.ratios || null, read: bm.read || null, tone: bm.tone || null, skin: skinColor(), ink: bm.ink ? { pieces: bm.ink.pieces.map((p) => [p.x0, p.y0, p.x1, p.y1]), stats: bm.ink.pieces.map((p) => [+p.sharp.toFixed(3), +p.dark.toFixed(3), +p.mid.toFixed(3), +p.fill.toFixed(2), +p.cloth.toFixed(3), +p.out.toFixed(3), Math.round(p.area), Math.round(bm.ink.sw)]), on: [...bm.ink.on], view: bm.ink.view, mirror: bm.ink.mirror } : null }), bodyMatchLm: () => bm.lm || null,
  beforeAfter: () => ({ on: beforeAfter.on, split: beforeAfter.split }), hair: () => ({ ...hair }), beard: () => beard, setBeard: (s) => setBeard(s), beardStrands: () => ({ visible: beardStrands.mesh.visible, tucked: beardStrands.tucked, strands: beardStrands.mesh.userData.strands || 0, probe: beardStrands.probe(poseView.active ? poseView.geometry : null) }), beardCovers: (p) => beardStrands.covers(p), beardField: () => bodyGeo.attributes.beard && bodyGeo.attributes.beard.array, bodyHair: () => bodyHair, setBodyHair: (l) => setBodyHair(l), bodyHairField: () => bodyGeo.attributes.bhair && bodyGeo.attributes.bhair.array, bringBackPainted, bringBack, paintToTattoos, paintShown: () => !!(paintSkin && paintSkin.mesh.visible), paintAt: () => paintSkin ? { v: paintSkin.from[0], drawn: Array.from(paintSkin.mesh.geometry.attributes.position.array.slice(0, 3)) } : null, hairStrands: () => ({ visible: hairStrands.mesh.visible, tucked: hairStrands.tucked, strands: hairStrands.mesh.userData.strands || 0, probe: hairStrands.probe(poseView.active ? poseView.geometry : null) }), hairReading: (r) => applyHairReading(r), hairLast: () => hairLast, eyes: () => ({ pick: eyes, hex: skinIrisHex() }),
  hairProbe: () => {
    // brightness of a few spots on the head, looked at straight on, with this hair and with none
    const P = bodyGeo.attributes.position.array, N = bodyGeo.attributes.normal.array, lm = landmarks3D(P, bodyGeo.index.array, FACE_MAP);
    const nearest = (q) => { let b = 0, bd = Infinity; for (let v = 0; v < 13380; v++) { const d = (P[v * 3] - q[0]) ** 2 + (P[v * 3 + 1] - q[1]) ** 2 + (P[v * 3 + 2] - q[2]) ** 2; if (d < bd) { bd = d; b = v; } } return b; };
    let crown = 0; for (let v = 0; v < 13380; v++) if (P[v * 3 + 1] > P[crown * 3 + 1]) crown = v;
    let ear = 0; for (let v = 0; v < 13380; v++) if (Math.abs(P[v * 3 + 1] - lm[454][1]) < 0.012 && P[v * 3] > P[ear * 3]) ear = v;
    const spots = { crown, back: nearest([0, lm[454][1] + 0.025, -0.08]), forehead: nearest(lm[151]), cheek: nearest(lm[50]), ear, neck: nearest([0, lm[152][1] - 0.035, -0.08]) };
    const rt = new THREE.WebGLRenderTarget(32, 32), cam = new THREE.PerspectiveCamera(20, 1, 0.01, 10), px = new Uint8Array(4 * 32 * 32);
    const read = () => { const out = {}; for (const [k, v] of Object.entries(spots)) {
      const p = new THREE.Vector3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]), n = new THREE.Vector3(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]).normalize();
      cam.position.copy(p).addScaledVector(n, 0.12); cam.lookAt(p); cam.updateMatrixWorld();
      renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 12, 12, 8, 8, px); renderer.setRenderTarget(null);
      let sum = 0; for (let i = 0; i < 64; i++) sum += 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]; out[k] = sum / 64;
    } return out; };
    const decalsWere = decalGroup.visible; decalGroup.visible = false;
    const withHair = read(); setSkinHair('none'); const plain = read(); setSkinHair(hair.style, hairHex(hair));
    decalGroup.visible = decalsWere; rt.dispose(); needsRender = true;
    const r = {}; for (const k of Object.keys(spots)) { r[k] = withHair[k]; r[k + 'Plain'] = plain[k]; } return r;
  }, compareLast: () => compareLast, agingLast: () => agingLast, posesLast: () => posesLast,
  aging: () => agingYears, setAging: (y) => setAging(y),
  clothes: () => ({ ...clothes.choice, report: clothesReport(), meshes: clothes.meshes().map((m) => ({ visible: m.visible, tris: m.geometry.index ? m.geometry.index.count / 3 : 0 })) }), setClothes: (next) => setClothes(next), clothesBounds: () => { clothes.sync(shapeKey, poseView.version); const [top, bottom, hair] = clothes.meshes().map((m) => { const g = m.geometry; if (!g.index) return null; const P = g.attributes.position.array, I = g.index.array, min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]; for (const v of I) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], P[v * 3 + k]); max[k] = Math.max(max[k], P[v * 3 + k]); } return { min, max }; }); return { top, bottom, hair }; },
  pose: () => ({ active: poseView.active, key: poseView.key, settled: poseView.settled(), ...poseView.motion }), setPose: (k) => { poseView.choose(k); renderPose(); }, setPoseRotations: (r) => { poseView.setCustom(r, { animate: false }); renderPose(); }, scrubMotion: (kind, phase) => { poseView.scrub(phase, kind); renderPose(); }, viewSpot: (id) => viewSpot(state.tattoos.find((t) => t.id === id)), hitBody: (x, y) => { const h = hitBody(x, y); return h && { point: h.point.toArray(), normal: h.normal.toArray(), faceIndex: h.faceIndex, bary: h.barycoord ? h.barycoord.toArray() : null }; }, findFace: async (url) => { const { findFace } = await import('./face.js'); const img = new Image(); img.src = url; await img.decode(); const lm = await findFace(img); return lm && lm.map((p) => [p.x, p.y, p.z]); }, posedGeometry: () => poseView.geometry, setBeforeAfterSplit: (v) => beforeAfter.setSplit(v),
  glInfo: () => { const v = renderer.getSize(new THREE.Vector2()); return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, lines: renderer.info.render.lines, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures, pr: renderer.getPixelRatio(), w: v.x, h: v.y, objs: (() => { let n = 0; scene.traverse((o) => { if (o.visible && (o.isMesh || o.isLine || o.isPoints)) n++; }); return n; })() }; },
  freeArea: () => freeArea(), inkReads: () => ({ gap: gapReads, art: artInkReads, pairs: gapPairs, geo: geoBuilds, rays: startTriRays, limbs: limbPrepStats.builds, warmed: inkWarmDone, pts: inkPtBuilds, gaps: gapRuns, measures: measureAllRuns }), decalGeo: (id) => { const d = decals[id], g = d && d.mesh.geometry; return g ? { p: Array.from(g.attributes.position.array), uv: Array.from(g.attributes.uv.array) } : null; }, rebuildFresh: (w = 3) => { if (w & 1) startTriCache.clear(); if (w & 2) limbPrepReset(); shapeKey++; syncDecals(); }, inkPts: (id) => { const t = state.tattoos.find((q) => q.id === id), a = t && inkPoints(t); return a ? [...a] : null; }, pixelAt: (x, y) => { drawFrame(); const gl = renderer.getContext(), r = renderer.getPixelRatio(), out = new Uint8Array(4); gl.readPixels(Math.round(x * r), Math.round(canvas.height - y * r - 1), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out); return [...out]; }, updateReady: onUpdateReady, updatePending: () => updateReady, awayForUpdate: (ms) => { awayForUpdate = ms; }, settled: () => booted && !camMoving && Math.abs(goalInset - curInset) <= 0.5 && ['phi','r','tx','ty','tz'].every((k) => Math.abs(goal[k] - cur[k]) < 1e-3) && Math.abs(wrapAngle(goal.theta - cur.theta)) < 1e-3 && Math.abs(wrapAngle((goal.roll || 0) - (cur.roll || 0))) < 1e-3, inkIdsAt, selected:()=>selectedId, cur, goal, importBackup, importPainted, tapPlace:()=>tapPlaceId, liveGuides:()=>liveGuidePlan?{...structuredClone(liveGuidePlan),snapped:guideSnapApplied}:null, cameraUp:()=>camera.up.toArray(), cameraQuaternion:()=>camera.quaternion.toArray(), projectPoint:p=>screenOf(new V3(...p)),surfaceHit:(o,d)=>surfaceAt(new V3(...o),new V3(...d)),painting:()=>paint?paint.tris.size:0,
  setShape: (patch) => { reshape(() => { Object.assign(state, patch); }); commit(); },
  loadState: (s) => { state = s; selectedId = null; skinMat.color.set(skinColor()); adoptState(); commit(); },
  positions: () => bodyGeo.attributes.position.array, bodyIndex: () => bodyGeo.index.array, v1Positions: shapePositionsV1,
  store: () => store, flush: flushSave, looksBlank: () => looksBlank(state), blankHold: () => ({ guardSave, holdBlank }), lostLook: (o) => findLostPictures(o), lostCount: () => state.tattoos.filter(isLost).length, account: () => account && account.status(), accountApi: () => account, undo, saved: () => ({ dirty, saving, text: $('#saved').textContent }),
  surfaceAt: (o, d) => surfaceAt(new V3(...o), new V3(...d)), gapNow: (id) => { const t0 = performance.now(), g = nearestGap(state.tattoos.find((q) => q.id === id)); return { g, ms: performance.now() - t0 }; }, addArt: (url, name, place) => addImage(url, name, place), commitTest: commit, grabsAt: (x, y, slop = 0) => onSelectedInk(x, y, slop), closeUp: (id) => closeUpShot(state.tattoos.find((q) => q.id === id)), uvAt: (x, y) => { const t = sel(), d = t && decals[t.id], h = hitBody(x, y); if (!d || !h) return null; ray.setFromCamera(ndc(x, y), camera); const q = poseView.withPosed(() => ray.intersectObject(d.mesh, false), [d.mesh]).find((q) => Math.abs(q.distance - h.distance) < 0.012); return q && q.uv ? [q.uv.x, q.uv.y] : null; }, wrapShare: (id) => { const w = wrapInfo(state.tattoos.find((q) => q.id === id)); return w ? { share: w.share, limb: w.L.key, r: w.at.r } : null; }, wrapRound: (id) => wrapRound(state.tattoos.find((q) => q.id === id)), girthHere: (id) => girthHere(state.tattoos.find((q) => q.id === id)), gestMode: () => (gest ? (gest.limb ? 'wrap' : gest.mode) : null), aim: (t, r, theta = goal.theta, phi = goal.phi) => { heldCam = null; Object.assign(goal, { tx: t[0], ty: t[1], tz: t[2], r, theta, phi, roll: 0 }); Object.assign(cur, goal); needsRender = true; }, cam: () => [camera.position.x, camera.position.y, camera.position.z].map((v) => +v.toFixed(4)), select: (id) => select(id, false), showMe: (key) => showMe({ show: key }), screenOfPos: (p) => { const v = screenOf(new V3(...p)); return { x: v.x, y: v.y }; }, pins: () => ({ on: pins.on, n: pinNotes().length, openCount: pinNotes().filter((n) => !n.done).length, listShown: !$('#pinList').hidden, listItems: [...document.querySelectorAll('#pinListItems li')].map((li) => li.textContent), replies: document.querySelectorAll('#pinReplies li').length, resolveLabel: $('#pinResolve').textContent, canDelete: !$('#pinDelete').hidden, pending: !!pins.pending, open: pins.open, shown: [...pins.els.values()].filter((e) => !e.b.hidden).length, label: $('#pinsBtn').textContent }), pinsOn, openPin, turnToPin, answerShown: () => !$('#approveRow').hidden, imageOf: (k) => images[k], imageData: (k) => dataOf(images[k]), blobsNow: () => ({ ok: blobsOk, held: Object.values(images).filter((v) => typeof v === 'string' && v.startsWith('blob:')).length, queue: toBlobQueue.length }), commentOnly: () => commentOnly, suggesting: () => (suggesting ? suggesting.id : null), undoLen: () => undoStack.length, refs: () => ({ open: !$('#refs').hidden, viewing: refsUi.open, tiles: document.querySelectorAll('#refsGrid .refTile').length, count: $('#bRefs').textContent }),
  // how much of each artwork lands on the skin (share of its rectangle covered) and how evenly
  // (the worst 10% of triangles' skin area per picture area, against the piece's own scale)
  // where the ink itself lies on the skin, read from the decal and its own texture: the middle and the area
  inkOnSkin: (id) => { const d = decals[id]; if (!d || !d.tex) return null; const P = d.mesh.geometry.attributes.position.array, UV = d.mesh.geometry.attributes.uv.array, im = d.tex.image, px = im.getContext('2d').getImageData(0, 0, im.width, im.height), n = 10; let A = 0; const c = [0, 0, 0];
    for (let f = 0; f < P.length / 9; f++) { const a = new V3(P[f * 9], P[f * 9 + 1], P[f * 9 + 2]), b = new V3(P[f * 9 + 3], P[f * 9 + 4], P[f * 9 + 5]), e = new V3(P[f * 9 + 6], P[f * 9 + 7], P[f * 9 + 8]), ar = b.clone().sub(a).cross(e.clone().sub(a)).length() / 2 / (n * n);
      for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) for (const up of [0, 1]) { if (up && i + j > n - 2) continue; const wb = (i + (up ? 2 : 1) / 3) / n, we = (j + (up ? 2 : 1) / 3) / n, wa = 1 - wb - we;
        const u = wa * UV[f * 6] + wb * UV[f * 6 + 2] + we * UV[f * 6 + 4], v = wa * UV[f * 6 + 1] + wb * UV[f * 6 + 3] + we * UV[f * 6 + 5]; if (!visibleInkAt(px, u, v, d.tex.flipY, 0.3)) continue;
        A += ar; for (let k = 0; k < 3; k++) c[k] += ar * (wa * P[f * 9 + k] + wb * P[f * 9 + 3 + k] + we * P[f * 9 + 6 + k]); } }
    return A ? { c: c.map((x) => x / A), area: A } : null; },
  decalSpan: (axis = [0, 1, 0]) => state.tattoos.map((t) => { const d = decals[t.id], P = d && d.mesh.geometry.attributes.position.array, UV = d && d.mesh.geometry.attributes.uv.array; let lo = Infinity, hi = -Infinity; if (P) for (let f = 0; f < P.length / 9; f++) { const u = (UV[f * 6] + UV[f * 6 + 2] + UV[f * 6 + 4]) / 3, v = (UV[f * 6 + 1] + UV[f * 6 + 3] + UV[f * 6 + 5]) / 3; if (u < UV_MARGIN || u > 1 - UV_MARGIN || v < UV_MARGIN || v > 1 - UV_MARGIN) continue; let y = 0; for (let k = 0; k < 3; k++) { const i = f * 9 + k * 3; y += (P[i] * axis[0] + P[i + 1] * axis[1] + P[i + 2] * axis[2]) / 3; } lo = Math.min(lo, y); hi = Math.max(hi, y); } return { name: t.name, lo, hi, y: t.pos[1], tris: P ? P.length / 9 : 0 }; }), restJoint: (n) => { const J = poseView.restRig().joints, b = POSE_BONES.find((x) => x.name === n); return b ? [0, 1, 2].map((i) => J[b.head * 3 + i]) : null; }, decalKind: (id) => { const d = decals[id]; return d ? (d.mesh.geometry.userData.sleeve ? 'sleeve' : 'stencil') : null; }, decalCover: () => state.tattoos.map((t) => { const d = decals[t.id], g = d && d.mesh.geometry; if (!g || !g.attributes.uv) return { name: t.name, cover: 0, stretch: 0 };
    const P = g.attributes.position.array, UV = g.attributes.uv.array, n = 64, grid = new Uint8Array(n * n), hits = new Uint16Array(n * n); let skin = 0; const m = UV_MARGIN, sp = 1 - 2 * m, scale = t.width * (t.width / t.aspect), ratios = [];
    for (let i = 0; i < UV.length / 2; i += 3) { const u = [0, 1, 2].map((k) => (UV[(i + k) * 2] - m) / sp), v = [0, 1, 2].map((k) => (UV[(i + k) * 2 + 1] - m) / sp);
      const ua = Math.abs((u[1] - u[0]) * (v[2] - v[0]) - (u[2] - u[0]) * (v[1] - v[0])) / 2; const A = [0, 1, 2].map((k) => [P[(i + k) * 3], P[(i + k) * 3 + 1], P[(i + k) * 3 + 2]]);
      const e1 = A[1].map((x, j) => x - A[0][j]), e2 = A[2].map((x, j) => x - A[0][j]), cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], sa = Math.hypot(...cr) / 2;
      const inside = u.every((x) => x > 0.02 && x < 0.98) && v.every((x) => x > 0.02 && x < 0.98); if (ua > 1e-7 && inside) ratios.push(sa / (ua * scale));
      const cu = (u[0] + u[1] + u[2]) / 3, cv = (v[0] + v[1] + v[2]) / 3; if (cu > 0 && cu < 1 && cv > 0 && cv < 1) skin += sa;
      const x0 = Math.max(0, Math.floor(Math.min(...u) * n)), x1 = Math.min(n - 1, Math.ceil(Math.max(...u) * n)), y0 = Math.max(0, Math.floor(Math.min(...v) * n)), y1 = Math.min(n - 1, Math.ceil(Math.max(...v) * n));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = (x + 0.5) / n, py = (y + 0.5) / n, s1 = (u[1] - u[0]) * (py - v[0]) - (v[1] - v[0]) * (px - u[0]), s2 = (u[2] - u[1]) * (py - v[1]) - (v[2] - v[1]) * (px - u[1]), s3 = (u[0] - u[2]) * (py - v[2]) - (v[0] - v[2]) * (px - u[2]); if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) { grid[y * n + x] = 1; hits[y * n + x]++; } } }
    let c = 0, hc = 0; for (let i = 0; i < n * n; i++) { c += grid[i]; hc += hits[i]; } ratios.sort((a, b) => a - b); return { name: t.name, cover: c / (n * n), overlap: c ? hc / c : 0, skin: skin / scale, stretch: ratios.length ? ratios[Math.floor(ratios.length * 0.9)] : 0, low: ratios.length ? ratios[Math.floor(ratios.length * 0.1)] : 0 }; }),
  decalReach: () => state.tattoos.map((t) => { const d = decals[t.id], g = d && d.mesh.geometry, P = g && g.attributes.position ? g.attributes.position.array : []; let max = 0; for (let i = 0; i < P.length; i += 3) { const dist = Math.hypot(P[i] - t.pos[0], P[i + 1] - t.pos[1], P[i + 2] - t.pos[2]); if (dist > max) max = dist; } return { name: t.name, tris: P.length / 9, max, w: t.width, h: t.width / t.aspect }; }),
};
