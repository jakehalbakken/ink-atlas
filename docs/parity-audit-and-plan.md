# Ink Atlas rebuild: parity audit and staged plan

Written 2026-11-11 from the code in `src/`, the scripts in `tools/tests/`, `CLAUDE.md`, `docs/v47-spec.md` and the competitive strategy report (kept in `docs/private/`, which is git-ignored).

## Current checkpoint (November 12, local versus live)

**Deployment baseline:** cleanup-only release `d2cf602` was verified live before this parity release candidate. This document records implementation/test evidence, not a live deployment guarantee; use the latest successful GitHub Pages run and a fresh site check to establish what is currently live.

**Local built and automated-tested:** project shelf; layouts/checkpoints/saved-picture comparisons; layer/group transforms and linked revisions; notes/body pins/drawing; chord and mesh-edge ruler; static pose + three restrained motion previews; approximate coverage masks; manual photo-reference fitting to a copy; Procreate patch round trip; artist packet; static GLB export/read-only import; strict v47 compatibility export and source-preserving import; explicit alignment/symmetry; view-roll and tap-to-place.

**Still partial or absent against the original v47 specification:**
- Cleanup (2026-11-19): rebuilt as one workspace with six tools (Cut out with the on-device model, Background, Erase, Restore, Crop, Lines), only the tool in use showing its settings, live paper and line sliders as one undo step each, pinch zoom in every tool, Pencil only and pressure, Cancel that asks, a linked copies switch, and an offer after uploading a photo or art on tinted paper (t125 plus the cleanup tests). Not tried on the iPad yet. Still no replayable filter layers or multi-photo angle combination.
- Cleanup Photoshop-style tools (2026-11-20): a tool rail on the left with an options card, Erase and Restore with Strength and Hard or Soft, Magic wand with Tolerance, Grow, Similar, Invert and Refine edge (shift, smooth, feather), one-tap Remove background with a live range, Adjust (Levels with Auto, Curves, Brightness and contrast, Threshold, Sharpen, Blur, Darker lines) inside a selection when there is one, Clone and Heal, History in words with a tap to any step, press and hold Show original. Built, `cleanup-tools-unit.mjs`, `cleanup-touch.test.mjs` (every tool lands on the pixel under a real touch, zoomed, panned, inside a scaled #viewport, portrait and landscape), t125, t132, not yet tried on the iPad.
- Cleanup Add image (2026-11-20): a photo or picture from the iPad (file chooser, paste, drop) comes in as a floating layer over the picture with move, size, turn, flip, Opacity, 16 blend modes, Delete it and Place it to merge down; one undo step, works with every other tool and History. Built, `cleanup-image.test.mjs` at iPad portrait and landscape in a scaled viewport; not yet checked on the iPad.
- Draw right on the skin (2026-11-25): paint an area of skin with the brush in Layers and tap Draw here for a new planned layer there, or Draw on it in a tattoo's quick row for a layer just above it or on the tattoo itself; Pencil, Brush, Eraser and Area with colour, size, opacity, Pencil pressure and Stay inside the area; strokes undo and redo with the buttons and the two and three finger taps; Done is one undo step, a new layer cut to its ink, a tattoo keeps its earlier artwork as a version; saved on the device as it goes. Built, unit tested (`skin-draw-unit.mjs`); t193 written for the screen checks, not yet run in a browser or checked on the iPad. No layer blend inside the drawing and no smudge, shapes or text.
- Trim to the ink (2026-11-19): Clean up's Done trims the picture to its ink and the tattoo keeps its ink on the same skin at the same size (crop and grow too); padded tattoos offer Trim to the ink; versions keep their own width and place. Built, t133 headless (ink moves under 1 mm in every case), not yet checked on the iPad.
- Cleanup select and move (2026-11-19): Select (tap a piece, box, freehand loop, add and take away, all, invert, delete) and Move (drag with straight snapping, corner size, turn, two fingers, flip, turn 90°, copy, nudge, exact amounts, inches readout); a piece past the edge grows the picture evenly and the tattoo's width with it so nothing changes size or spot on the body; Erase and Restore keep to a selection (t132, `cleanup-select-unit.mjs`). Not tried on the iPad yet.
- Placement: explicit durable transform drafts now supported; direct drags/uploads are not yet universally draft-based and on-canvas handles now resize (corner) and turn (dot above) the selected tattoo with one finger or the Pencil (t49, not yet checked on the iPad). Actual-decal alpha/depth tap selection and overlap cycling now tested; drag-start ownership retains its generous rectangle. Live center/edge guides and optional snapping now tested.
- Artwork: basic artwork library with linked/independent placement now supported; no full reference-photo/artist-board manager. Historical layouts are intentionally not silently rewritten by linked cleanup.
- Body: manual reference fitting, not eight-landmark estimation; no portrait/likeness work (explicitly shelved). Approximate clothing/hair masks are not fitted garments.
- Pose: 24 bounded static previews and 12 motion studies, not the full original catalog or full posed editing/IK/anatomical simulation.
- Comparison: saved pictures plus local synchronized live 3D wipe for layouts matching the active neutral body/fit/skin; differing-body live comparison remains unsupported.
- Drawing/export: tangent-square patch, not arbitrary UV unwrap. Direct flat-patch drawing/erase now tested. Mesh-edge ruler can overestimate and is not a tape measurement.
- 3D: static GLB and local OBJ/MTL/PNG ZIP export with separate decals; no UV-baked skin, editable foreign-body replacement or OBJ import round trip.
- Compatibility: unsupported old metadata retained in untouched source archive, not all runtime-editable; original runtime round trip not tested.
- Accounts/private cross-device collaboration and AI-provider features remain deferred pending backend/provider decisions.
- Real iPad Chrome/Pencil/share-sheet/performance acceptance remains outstanding for the new work.

### Session note, 2026-11-12 (Claude, Opus, overnight continuation)

Jake authorized continuing the parity work and deploying overnight (directly, in the Claude session, after forwarded relays which on their own were not treated as authorization). Verified the inherited parity release first: build green (50 modules), all 16 node unit tests pass, and the full t1-t28 browser suite passes.

Found and fixed one **severe regression** in the live release: selecting a tattoo flew the camera to frame it at screen centre, but the parity edit sheet had grown to about 420px tall and covered that spot, so pointer events hit the sheet and the core "drag the selected tattoo" gesture did nothing. The automated t1 masked it because it dragged from hardcoded coordinates rather than the tattoo's real position. Fix: `focusTattoo` now frames the selected tattoo in the canvas area above the sheet (measuring the sheet's height); t1 drags from the projected position and fails loudly otherwise. Deployed to `main` (commit 037ab8e) and verified live (`index-96K-3mCE.js`).

**Flagged, not yet changed:** the edit sheet is tall (about 420px), so on a landscape iPad a selected tattoo works in only the upper part of the screen. It is functional now but presses on the "keep the canvas dominant" rule; worth tightening (collapse or shorten the sheet) in a follow-up.

**Honest status of the "build everything" ask:** most of the long parity list was already implemented and tested by the prior agent and is live. What genuinely remains is advanced or reserved, not quick wins: full pose catalog and posed editing (24 poses / 12 motions exist), synchronized live wipe compare (saved-picture compare exists), UV-baked OBJ/skin export (static GLB exists), automatic subject segmentation (manual cleanup exists), and anything needing a backend or AI provider (reserved for Jake). These are not claimed complete.

The original audit tables below are a **historical baseline**, not current feature status. Later checkpoints record implementation and test evidence. Do not read their old “Missing” labels as a current regression.

## Rules of evidence used here

- The v47 spec describes the older ChatGPT-built app. It is a checklist of intent, never proof that this rebuild does something.
- A competitor feature listed on its own website is a published claim. Nobody here has tested it.
- "Tested" below means an automated run in headless Chrome on a Mac, with simulated touch where noted. It does not mean it works on an iPad with fingers or Apple Pencil. That column is separate on purpose.
- A button existing is not a feature working. Only rows with a named test count as tested.

Ground rules carried from Jake's handoff: keep the canvas-first layout, the gesture grammar and 44pt targets; never lose his project, placements or older backups; the original app at `ink-atlas-ipad.jakehalbakken.chatgpt.site` is never touched; no deploys, public publishing, paid services, checkout, accounts, cloud upload or AI credentials without his explicit OK; no fake buttons for things that are not built; custom facial likeness stays shelved.

## Audit

Status words: **Built+tested** (code exists and an automated test exercises it), **Built** (code exists, no automated test), **Partial**, **Missing**. iPad column: **Jake** = covered by his general OK on the first deploy (2026-11-10: "It's all looking good", after being asked to check sharing, gestures and opening a backup; he did not report feature by feature), **No** = never checked on a real device.

### Core editing and placement

| Area | Status | Where in the code | Automated test | iPad | Gap |
|---|---|---|---|---|---|
| Add PNG / JPEG / WebP art | Built+tested | `addImage`, file handler in `app.js` | t3, t6 (art created in the page) | Jake (first deploy) | Downsizes to 1024 px (v47 kept 1600). No "unplaced" state: every piece is put on the body. 40 MB per picture cap. |
| Move, pinch size and turn, sliders | Built+tested for drag | pointer handlers, `slider()` | t1 mouse drag and orbit; pinch has no automated test | Jake (first deploy) | Two-finger gestures need a scripted touch test. |
| Mirror, duplicate, hide, remove, ink strength | Built | sheet buttons in `app.js` | Mirror in t6; others none | Jake (first deploy) | No vertical mirror. No grayscale. |
| Existing vs planned ink, lock | Built+tested on import | `t.status`, `t.locked` | t3, t6 | No | Existing ink is only move-locked. It can still be restyled or removed without a warning. |
| Curved-surface placement (wrap, bend, taper, no bleed from arm to torso) | Built+tested | `decal.js` walks connected triangles from the anchor, gated by the artwork rectangle and surface facing; `decalGeometry` in `app.js` calls it | t7 (connected reach stays local on arm and chest), t7b (curves around the thigh, visual), t115 (wide pieces cover the whole artwork on arms, calf and chest with stretch under 25%) | **No** | 2026-11-15: Jake saw arm tattoos cut off at the side; the walk now unfolds the skin like a stencil so ink wraps fully round the limb, and the Wrap slider is hidden (no longer needed). Bend / taper under "Bend and taper" in the edit sheet; v47 values now read on import. Ink vertices are rebuilt from the anchor on every shape change, not yet stored as triangle + barycentric supports (that is Stage 3 for poses). Hit testing for selection was a flat rectangle until 2026-11-17, when Jake could not grab a wrap: now any visible bit of the selected ink grabs it, and a piece going round a limb turns round it and slides along it under the finger (t124, not yet on the iPad). |
| Tap to select overlapping ink | Partial | `tattooAt`, `insideTattoo` | t1 selects via the tray only | Jake (first deploy) | Rectangle hit test, top piece only, ignores transparent areas, no cycling. |
| Layers: reorder, solo, groups, group moves | **Missing** | Draw order is array order | None | No | Only hide exists. |
| Linked artwork and an art library | **Missing** | Duplicates share an image key but nothing links their edits | None | No | |
| Photo cleanup: crop, erase / restore, background removal, contrast | **Missing** | White paper drops out only because ink is multiplied onto skin | None | No | No editor, no kept source or mask. |
| Several photos of one tattoo, automatic cutout, combine angles | **Missing** | | None | No | Needs the MediaPipe model; ask before adding any download. |
| Undo and redo | Built+tested | `snapshot`, `restore` (40 steps) | t6 (25 undos, undo after going back) | No | No separate undo while editing a draft, because there is no draft mode. |

### Body

| Area | Status | Where | Automated test | iPad | Gap |
|---|---|---|---|---|---|
| Body types, muscle x weight grid, about 30 part sliders, height, 5 skin tones | Built+tested | `mesh.js`, `fit.js`, Body panel | t2, t4 (visual), t5 | **No** (built after his last check) | Skin is 5 swatches; v47 had a continuous slider (an imported v47 colour is kept). |
| Ink stays put through shape changes | Built+tested | `anchorsNow`, `applyAnchors` | t2, t5 (0 mm error) | No | |
| Anatomy detail: eyes, lips, nipples, navel, creases, genital geometry | Built, visually checked | `skin.js`, `tools/mesh.py` | t4 screenshots, judged by eye | No | No hair, eyebrows or clothing. Genital geometry is MakeHuman's helper smoothed once. |
| Sliders do not move the page | Built+tested (simulated touch) | `slider.js`, page lock in `index.html` | t5 | **No** | Safari is the real test. |
| Photo-guided body fitting | **Missing** | | None | No | v47 only estimated shoulder / waist / hip breadth from landmarks. Not photo-to-3D. |
| Poses and movement | Built+tested (2026-11-12; bending reworked 2026-11-13) | `pose-view.js` skins body and ink in the main view; 29 stills, 17 loops; posed editing; `pose.js` dual-quaternion skinning with elbow and knee volume, biceps bulge and contact | t39, t12, t17, t127, pose units, pose-deform-unit, straight-arms-unit | No | See Major features pass and Arms, clothes and audit pass. 2026-11-19: Straight arms group (down, out, palms forward) takes out the rest skeleton's 47 degree elbow bend, worked out for the body on screen |
| Clothing for visibility checks | Built+tested (rebuilt 2026-12-30) | `clothes.js`, `garment.js`, `cloth-sim.js`, `fabric.js`, `cloth-art.js`, `wardrobe.js`, `tools/clothes/` | clothes-unit, clothes-fit-unit, t42, t394 | No | Ten pieces from real sewing patterns, draped by our own cloth solver on both bodies, graded to any shape and settled in any pose; colors; which tattoos show is read from the cloth itself. Hair is in Body > Hair only |
| Aging preview | Built+tested (2026-11-13) | `aging.js`, Aging button | aging-unit, t46 | No | Fresh, healed, 10 and 20 years. A rough guide, view only. |

### Planning, notes and output

| Area | Status | Where | Automated test | iPad | Gap |
|---|---|---|---|---|---|
| Alternatives (layouts), compare side by side or wipe, size studies, checkpoints, saved views | **Missing** | | None | No | |
| Notes, drawing and measuring on the body | **Missing** | | None | No | A per-tattoo size readout exists (`sizeText`) and is marked with "≈". |
| Picture of this view, blank body | Built+tested (render) | `shot` | t1 | Jake (first deploy) | "Blank body" is a screen capture, not a Procreate patch with a return path. |
| Artist sheet | Partial, tested (render) | `artistSheet`: one view, up to 7 pieces, sizes with an "approximate" line | t1 | Jake (first deploy) | No front / back / side views, notes, or print layout. |
| Native share sheet with download fallback | Built | `share.js` | Not automatable (native sheet) | Jake (first deploy) | |
| Procreate patch export and transparent PNG return | **Missing** | | None | No | |
| GLB import, GLB / OBJ export | **Missing** | See feasibility note below | None | No | |

### Saving, backups and projects

| Area | Status | Where | Automated test | iPad | Gap |
|---|---|---|---|---|---|
| Autosave with an honest status | Built+tested (this pass) | `save`, `flushSave` in `app.js`, `store.js` | t6: reopen, failed disk shown as "Not saved", recovers | **No** | |
| Save when the app leaves the screen | Built+tested (this pass) | `visibilitychange` / `pagehide` flush | t6 (simulated `pagehide`) | **No** | Whether iPadOS always lets the write finish needs a real check. |
| Earlier saves to go back to (up to 8 copies) | Built+tested (this pass) | `store.addRecovery`, Share > "Go back to an earlier save" | t6: go back, undo, redo | **No** | Copies are on the same device. They do not protect against losing the device or clearing Safari data. |
| Loads and backups are validated before they replace anything | Built+tested (this pass) | `project.js` `cleanState`, `openProject` | t6: 8 damaged files rejected unchanged, 1 partly damaged file repaired | n/a | |
| An unreadable save is never overwritten | Built+tested (this pass) | `store.quarantine`, boot fallback | t6 | n/a | No screen yet to export a quarantined save; it is kept in IndexedDB. |
| Old saves upgrade without moving ink | Built+tested | `adoptState` (body model), `store.load` (storage format) | t5, t6 | **No** (Jake's own save has not been opened in this build) | |
| Own backup file | Built+tested | `backupNow`, `importBackup` | t6 | Jake (first deploy, older format) | Open replaces the project. No "restore as a copy" because there is only one project. |
| Open v47 `.ink.json` with exact placements | Built+tested | `importInkJson`, `readInkJson` | t3, t6 (damaged file) | Not confirmed: his general OK followed a request to open a backup, but he did not say which file | Reads tattoos, body type, skin, height, body-fit sliders. Ignores layouts, artwork links, groups, views, versions, notes, marks, cleanup data, wrap / bend / taper. Opening a v47 file here and saving loses those parts in this app (the original file is untouched). |
| Write v47-compatible backups | **Missing** | | None | No | One-way today. |
| Several projects, shelf, archive | **Missing** | One `project` key | None | No | |
| Installable, works offline | Built | Vite PWA plugin | Build output checked; offline not tested | Unknown | |
| Accounts, cloud sync, share links | **Live** (2026-11-14; working together, answers and pinned comments live 2026-11-15; comment-only invites, What changed, whose-turn list, reference board, replies and resolve on pinned comments, who is here now, follow, point, typing, make my own copy, @mentions, reactions, unread dots, suggest a new spot with hold to see it there, and find a comment live 2026-11-15) | Supabase: email + password sign-in, projects kept in the account and synced, second device picks up changes, both-changed keeps both, Send to someone link that saves into the other person's account | t81 (real PostgreSQL through tools/fake-supabase.mjs), accounts-rls-unit | No | Needs Jake's Supabase project and two GitHub secrets (docs/accounts-setup.md). Invite links (edit or comments only), Looks good / Ask for a change, comments pinned to the body with replies and resolve, what changed since you last looked, every project with whose turn it is, a shared reference board, and who else has the project open with the tattoo each has selected (Realtime presence, quiet when off): t83, t84, changes-unit, merge-unit. The approval page still works with no backend. Not yet checked with two real iPads. |
| AI art, photo-to-3D body | **Missing** | | None | No | Deferred. Needs consent, a provider, and a cost decision. |

### 3D interoperability, honestly

- The baked body has no UV coordinates: `tools/mesh.py` reads `v` and `f` from `base.obj` and drops `vt`. Ink is drawn as separate decal meshes, not painted into a body texture.
- So an OBJ or GLB of the bare body is easy, but "export with tattoos" that opens correctly in Procreate (which needs a UV-mapped OBJ or USDZ) requires two new pieces: carry MakeHuman's UVs through the bake (seams mean splitting vertices in a render-only copy, while anchors keep the current indices), and bake the ink into a texture in UV space. Until both exist, an export button would be a fake round trip. Not built.
- GLB import of someone else's mesh is a separate problem: no anchors, unknown scale and units, arbitrary size. It needs file-size and triangle limits, a scale step, and a per-mesh surface adapter. Not built, and not safe to accept blindly.

## Staged checklist

Each stage ends with: `npm run build`, all scripts in `tools/tests/`, new tests for the stage, and a note of what still needs the real iPad.

### Stage 1: core reliability and parity

- [x] **1a Durable projects** (done 2026-11-11, t6, 24 checks)
  - [x] Validate every load and import before it replaces the project (`project.js`)
  - [x] Saves confirm they reached disk; failures show "Not saved" and offer a backup
  - [x] Save immediately when the app leaves the screen
  - [x] Artwork stored once, not rewritten on every edit (`img:<key>`), with an atomic upgrade from the old format
  - [x] Up to 8 earlier saves, taken on open, before any backup is opened, and every 5 minutes of work
  - [x] Unreadable saves are set aside, never overwritten; fall back to the newest good copy
  - [x] Ask the browser to keep the data (`navigator.storage.persist`)
  - [ ] Real iPad: open Jake's own project in this build, leave the app mid-edit and come back, go back to an earlier save
- [x] **1b Curved-surface placement** (done 2026-11-11, `src/decal.js`, t7 and t7b). Connected-surface walk from the anchor triangle, gated by the artwork rectangle (white texture margin hides the overhang, no clipping math) and by surface facing, replacing three.js `DecalGeometry`. `wrap` / `bend` / `taper` controls in the edit sheet, default 0, read from v47 files, validated in `cleanState`. t7 confirms ink reach stays within the piece size of its anchor (no jump to the torso); t7b shows wrap curving around the thigh. Not yet: triangle + barycentric supports (Stage 3, for poses) and curved hit testing. Still needs the real iPad with real art on a real arm.
- [ ] **1c Photo cleanup, non-destructive.** Give artwork its own record (source, mask, crop, contrast, result) so cleanup can be redone and so 2b can link placements to it. Editor opens as its own sheet: crop, erase and restore brush with Pencil pressure, background removal with a strength control, contrast, its own undo. State goes to `v: 3` with a migration that wraps each existing image as an artwork.
- [ ] **1d Layers.** Raise and lower, hide, lock, solo, in a "Manage ink" sheet. Groups later.
- [ ] **1e Backups, including v47-format output** (Jake: yes). Write a file the original v47 app at the chatgpt.site address can open, mapping this app's tattoos, body type, skin, height and placements onto the v47 `.ink.json` shape, and noting anything that cannot cross. Plus "restore as a copy" once 4a exists, and a screen to export a set-aside (quarantined) save.
- [ ] Scripted two-finger touch test for pinch on ink and on the background.

### Stage 2: artist and client planning

- [ ] 2a Protect existing ink: locked from edits, confirm before removing, shown apart from planned ink in the tray
- [ ] 2b Linked artwork: one design, several placements, edit once (builds on 1c)
- [ ] 2c Alternatives that share existing ink; compare two with the same camera, side by side or wipe; 2 / 3 / 4 inch size study
- [ ] 2d Checkpoints (named saved versions) on top of the 1a recovery store
- [ ] 2e Notes pinned to the body, and a two-point measure that always says it is approximate and shows which height it assumes
- [ ] 2f Artist packet: front, back, left, right and detail views, size table with the "approximate" label, notes, original-resolution artwork, printable

### Stage 3: body and interoperability

- [ ] 3a Real skinning from the MakeHuman rig; ink follows through the 1b supports; check adherence at elbow, knee and shoulder before adding poses in bulk
- [ ] 3b Procreate patch: square guide of a body area out, transparent PNG back onto the same patch, with the wrong-size and empty-image checks from the v47 spec
- [ ] 3c UVs through the bake and ink baked to a texture, then OBJ / GLB export with a manifest (units, model version, texture size). Round-trip it through Procreate on a real iPad before calling it done.
- [ ] 3d GLB import only after 3c, with size limits and a scale step
- [x] 3e **Clothing and hair** (Jake: yes; built 2026-11-13, see Clothes above). Optional overlays for visibility checks (sleeve, collar, shorts coverage across alternatives) and a less bare mannequin. Keep them toggled off by default so the body stays usable and the canvas uncluttered. Hair as a simple shell, clothing as generic garments marked approximate, not fitted tailoring.

### Stage 4: private review and cross-device

- [ ] 4a Local foundations that need no server: several projects with a shelf, restore as a copy, a single-file review packet
- [x] 4b Backend choice with Jake, then accounts and sync (Supabase, built 2026-11-14; live once his project exists)
- [x] 4c Private review room: invite-only (edit or comments only), comments pinned to a body spot, answers, what changed, whose turn, reference board (built 2026-11-15; comments pinned to a version still missing)
- [ ] 4d Any photo upload or AI step: consent wording, provider, cost shown first

## Decisions

Answered by Jake 2026-11-11:

1. **Deploy: yes.** The body pass and Stage 1a were pushed to the live rebuild for his iPad check.
2. **Write v47-format backups: yes.** Folded into Stage 1e below: `backupNow` and the backup card should write a file the original v47 app can open, carrying across what both apps share, and the audit note about one-way loss gets revisited.
3. **Clothing and hair: yes, wanted.** Added as Stage 3e. Not in v47; the competitor publishes them. For visibility checks (does a sleeve cover it) and a less bare mannequin. Keep it optional so the body stays usable without it.
4. **Backend for accounts: yes, wanted.** Stage 4b stays, but the specific backend is still unchosen. Per the cross-device-accounts note, explain the options plainly and get his pick before building; no backend, account, upload or paid service goes in without that.

Still open:

- Order inside Stage 1 after 1a. Recommendation: 1b curved placement next, then 1c cleanup.
- Which backend for Stage 4 (deferred until the local foundations in 4a are done).

## Tests

`tools/tests/` t1 gestures and exports, t2 shape change with ink, t3 v47 import, t4 body visuals, t5 old-save body upgrade and slider touch, t6 durable projects. Run each as `node tools/shot.mjs shots/out.png tools/tests/tN.mjs` after `npm run build`. All six passed on 2026-11-11 against the working tree. None of this replaces the iPad check.

## Local implementation checkpoint — 2026-11-12 (not published)

The working tree now includes the following staged parity improvements. This is not a declaration of full v47 parity, and it has not been pushed or deployed.

- iPad navigation recovery: controls follow the visual viewport; interrupted gestures clear; Full body is always available. Synthetic portrait/landscape zoom tests pass; a real iPad check remains necessary.
- Upload and local artwork cleanup: preserve transparency and immutable original image; light-paper removal, crop, contrast, erase/restore, compare, reset and local undo. Apply creates a separate artwork revision. This is not AI subject removal, and mask/crop parameters are not yet a persistent editable recipe.
- Precise placement: approximate inch width, 1/2/3/4-inch presets, small surface nudges and transform reset. Locked ink blocks editing.
- Plan menu: named project copies, recoverable archive, layouts, checkpoints, saved views and size studies. Restoring a layout preserves current existing ink. Comparisons currently summarize counts, not visual side-by-side canvases.
- Layers: order, selection, named groups, visibility, opacity, locks and view-only solo. Spatial group transforms remain unimplemented.
- Artist export: full self-contained printable HTML with four body views, all artwork, available untouched sources, sizes and notes. The older quick PNG is explicitly limited to seven visible tattoos. Detail-angle selection and note authoring remain future work.
- Asset retention: central image-reference traversal covers originals, outputs, layouts and checkpoints for backup/recovery/GC; original data is never overwritten.

Integration gates: build passed; t6 durability/touch-target suite, t8 navigation, t9 cleanup/shelf, t10 planning/layers, t11 full packet passed. Earlier t1/t2/t3/t5/t7/t7b passed during this pass. Tests do not replace real-iPad verification. No live original project was opened or modified.

Still required: real pose skinning/ink deformation, linked artwork edits, spatial group transforms, visual comparisons, pinned body notes/drawing and two-point measurement, full editable cleanup recipes, Procreate patch round trips, UV/3D export/import, clothing/hair, v47-compatible backup export verification, and backend/provider selection before accounts or AI uploads. A rig investigation found the current body bake excludes most joint-source vertices; safe skinning needs a separate shape-aware rig bake with unchanged body topology and all normalized weight influences, not a cosmetic pose shortcut.

Pose foundation added after the checkpoint: `tools/rig.py`, `src/rig.js`, `src/pose.js` bake 163 bones/326 shape-aware joints and retain all normalized influences in the exact 14,287-vertex order. Agent tests passed shape identity across 27 macro combinations and six slider extremes, neutral identity, repeated-pose rest immutability and root rotation. This foundation is deliberately NOT imported into the app yet: decal attachment, native bone-roll fidelity, restrained visual previews, joint-crossing artwork QA and iPad performance must pass before runtime integration.

## Next local pass — pose previews, notes and linked artwork

- Plan → Pose preview now opens an isolated cloned scene with neutral, elbow bend, raised arm and gentle torso twist. Body and ink deform using the rig; decal UVs remain fixed and each vertex follows its exact body support plus normal offset. Preview closes back to unchanged canonical editing state. It is not full posed editing, IK or an anatomical simulation.
- `t12-pose-notes.mjs` verifies all four presets, exact support mapping, unchanged UVs/input buffers/state, neutral identity, and artist-note reload persistence. Raised-arm screenshot visually inspected. `pose-unit.mjs` repeats neutral/body identity and rest immutability over 27 macro shapes. Real iPad performance remains unverified.
- Plan → Artist notes supports whole-plan and piece-linked text, edit and two-step deletion; notes feed the printable artist packet. These are not 3D body pins.
- Cleanup now offers an explicit linked-copy action when pieces share an artwork identity, alongside independent cleanup. Locked copies and historical layout snapshots are preserved. New revisions retain original sources and metadata.
- All changes remain local and unpublished; original embedded project untouched. Full posed editing, motion loops, body pins/measurement, spatial group transforms and the other uncompleted roadmap items still remain.

## Local visual comparison and spatial groups pass

- Saved layouts/checkpoints now carry a compact actual camera snapshot and support side-by-side visual comparison. These are saved pictures, not synchronized live 3D. Older entries explicitly say no preview is available; size-study generation never mislabels an unchanged picture as a resized preview.
- Layers → Move / resize selection adds group scale, rotation and small tangent-plane nudges. Scale changes spacing and artwork sizes together. Locked/existing ink is excluded. All projections must pass a short connected-triangle skin path plus distance/normal guards; ambiguous or excessive-curvature moves reject atomically. One undo restores the whole operation.
- `group-transform-unit.mjs` covers spatial transforms, protection and atomic failure. `t14-compare-groups.mjs` passed actual saved-preview comparison and adjacent chest-group scaling/undo. A cross-surface selection was correctly rejected. Visual inspection found and fixed dark input contrast and added overflow scrolling to the planning panel.
- These improvements remain local only. 3D pinned notes/measurement, posed editing/motion loops, Procreate/3D interoperability and optional clothing/hair are still unimplemented; account/AI provider decisions remain outstanding.

## Local body tools and coverage pass

- Plan → Body pins & ruler: neutral 3D notes use triangle/barycentric anchors; edits save only on explicit Save notes and preserve general/piece notes. Cancellation leaves stored notes unchanged. New notes capped at 240 characters / 180 pins; older longer text is retained. Two-point ruler reports approximate 3D straight-line distance scaled to body height, explicitly NOT a surface/tape measurement.
- Plan → Clothing coverage: optional short/long sleeves, high collar, shorts and hair silhouette, all off by default. These are approximate painted-on coverage masks, not fitted garments or realistic hair. Covered decal triangles are hidden using the same region tests; everything stays in an isolated cloned scene and disappears on close without changing the project.
- Artwork import now enforces documented PNG/JPEG/WebP, 10 MiB, 24-megapixel and 1:20–20:1 aspect limits before adding a piece; accepted originals remain retained.
- t15 integration validates pin save/reload, body picking and ruler output, temporary coverage toggles/input immutability and covered ink suppression. Visual QA caught and fixed ruler buffer growth/hidden endpoints and tattoo bleed-through on coverage overlays.
- Still remaining: direct body drawing, sampled-surface measurement, posed editing/motion loops, Procreate patch workflow, 3D interoperability, photo-guided fit and backend/AI-dependent features. All work remains local, unpublished, original app untouched.

## Local drawing and Procreate exchange pass

- Body tools now support neutral direct-on-skin drawing with triangle/barycentric anchors, continuous-surface guards, per-stroke point limits, visibility and two-step drawing-only clear. Save atomically applies notes plus drawings; cancel discards both local edits.
- Share → Sketch in Procreate creates a 768-square body patch guide from real decal UV triangles. Pending patch, guide, shape signature and anchor persist across reload; reopening resumes the pending exchange. Explicit discard is undoable. Returning a validated PNG adds a NEW planned tattoo at the saved patch; it never replaces existing ink.
- PNG return validation rejects wrong format/dimensions, empty/opaque returns and visible pixels outside the patch. Body-shape changes block application until restored or a new guide is created. Parent converts padded shader UVs back to raw image coordinates to avoid double-padding/shrinkage.
- `t16-drawing-patch.mjs` passed anchored drawing persistence and a simulated transparent-PNG exchange after reload, including new-planned-item/anchor verification. Clipping float roundoff at square boundaries was fixed during integration. This is not a verified native iPad/Procreate handoff yet; existing-ink reference-layer export and richer patch-area selection remain future work.
- All work remains local/unpublished and does not touch the original embedded project.

## Local reference, motion and manual photo-fit pass

- Procreate guide creation now offers current view, selected tattoo area, chest, back, arm, forearm and thigh. Existing ink on the exact shared patch triangles gets a separate transparent reference layer, persisted with the pending patch and exportable separately. Reference respects legacy/current image orientation and never imports the guide as ink.
- Pose preview adds a restrained elbow motion loop with <=20 skin updates/second, play/pause, background stop and close cleanup. Pause restores the static pose. `posed-picking.js` has tested inverse barycentric math, but direct posed editing remains disabled, consistent with v47's neutral-only manipulation rule.
- Manual photo-reference fitting provides temporary local front/back photos, before/after and body controls. Apply saves a restorable original in Projects BEFORE opening a fitted copy. Photos are not saved or uploaded, and no automated anatomical inference is claimed.
- Found and fixed a pre-existing vertical artwork inversion for NEW uploads and patch returns using explicit imageTopDown metadata. Untagged legacy placements keep their old appearance; an explicit Flip vertical control lets users correct them. This is intentionally not a silent visual migration.
- t17 passes motion/support/state safety and selected-patch transparent existing-ink reference; t16 still passes chooser/roundtrip. t18 passes local-photo preview, separate-copy application and original restoration. t19 pixel-tests correct new orientation, preserved legacy appearance and explicit flip. Photo-fit and orientation screenshots visually inspected.
- Still local/unpublished. Native iPad/Procreate handoff, complete 3D interchange, automatic/landmark-guided fitting and backend decisions remain separate verification/work.

## Local 3D interchange and v47 preservation pass

- Share → Export 3D model outputs a self-contained neutral GLB in meters, with body and separate tattoo meshes/embedded textures. This is static, approximate plain skin, not UV-baked or rigged; colored alpha ink can differ from the app's multiply shading. No notes/photos/arbitrary private metadata are exported. GLB is preferred to an incomplete OBJ/MTL handoff.
- Share → Preview a GLB is read-only and never replaces the canonical body/project. It rejects external resource URLs, oversized models/textures and unsupported compression. t20 verifies export/reimport bounds and state preservation plus zero external fetch on a rejected texture URL. Roundtrip screenshot inspected.
- Original-v47 export now exposes an explicitly limited compatibility copy alongside a full rebuild backup. Shared geometry maps through canonical triangle barycentrics. Unsupported counts, widths or uncertain anchors stop export rather than truncate/resize. Original-runtime testing remains NOT performed.
- Replaced the old v47 importer, which retained metadata from the previous active project, with isolated new-state conversion. Shared layouts/checkpoints/groups/artwork IDs/images are converted; unsupported source metadata is retained verbatim in v47Source and can be downloaded as an untouched original backup. Unplaced art stays unplaced in a separate saved-artwork list until explicitly placed by the user. Invalid non-null anchors are rejected instead of guessed.
- Unit export/import tests and independent t21 integration passed source archival, metadata isolation, unplaced-art reload/manual placement and failed-import safety. Full editable parity for legacy marks/boards/views/cleanup is still incomplete; the untouched source and full rebuild backup preserve those records.
- No publication or original-app modification occurred.

## Local-only motion, measurement and artist detail checkpoint

- Pose preview now offers three restrained motion studies with speed and scrub controls; isolated tests verify support mapping, UV/input preservation, pause, visibility and cleanup. These are approximate rig studies, not anatomically validated motion.
- Ruler compares chord distance with a shortest mesh-edge route. It stays on connected mesh topology, rejects disconnected routes, and scales to height. Explicitly approximate, potentially overestimating, and not a substitute for a real tape or exact geodesic.
- Artist packet includes pinned notes and drawing marks, including mark-only axis projections with clear limitations. It does not misrepresent these as body screenshots or production stencils.
- These additions are NOT part of the first upload/cleanup release slice.

## Jake's next requested artist workflow priorities

- Alignment guides like Photoshop/Slides, relative to existing tattoos: centerlines, edges and spacing, with optional snapping and no implicit movement of locked/existing ink.
- Mirror/symmetry tools: explicit preview and chosen axis/side, preserving original artwork and requiring deliberate application. Distinguish image flip from opposite-body placement.
- Export a chosen body section with existing ink to a flat drawing view, then map the returned transparent art onto the same wrap. Existing Procreate patch exchange is a partial foundation, not full UV-unwrapped section editing; retain shape/patch identity and prevent stale-body reimports.

## Local alignment, symmetry and flat-patch refinement

- Align & body symmetry provides explicit center/rectangular-edge/gap operations relative to a fixed tattoo. Preview is a rendered proposed placement without changing the project; Apply is atomic and undoable. Locked/existing pieces are not moved. Opposite-body duplication preserves the source and is distinct from image mirroring. Same-surface alignment uses connectivity checks; symmetry uses a bounded mirrored-target raycast and normal/distance checks.
- t22 verifies real preview/apply/undo and opposite-body copy with originals preserved. Pure tests cover alignment math, protected references, unsafe projections and centerline rejection. This is deliberate alignment tooling, not live Photoshop-style snapping guides during free dragging.
- Procreate patch UI now previews guide, existing ink and returned art as independently toggled layers, rejects exact guide/reference files, and requires explicit unchanged-canvas/new-ink-only confirmation before applying. Reimport resets that confirmation. It cannot automatically detect arbitrary rotation/translation; pending shape/identity checks remain enforced. It is a projected square patch, not arbitrary UV unwrapping.
- t16 saved-patch roundtrip and isolated preview/import/retry tests passed. No deployment of these additions.
- Local parity work was checkpointed before merging deployed cleanup commit d2cf602. Branch local/parity-next preserves prior work and release ancestry without reset. Future publication requires separate approval.

## Local view twist and deliberate tap placement

- Two fingers starting away from selected editable ink now pinch/pan/twist the whole view. Positive screen twist produces matching clockwise visual roll; world-up is reset before lookAt and roll is applied once, with shortest-angle smoothing. Full body resets roll. Old saved views lacking roll restore upright.
- Selected unlocked planned tattoos now have explicit Tap to place / Cancel controls and a visible armed banner. One valid body tap moves the piece with one undo step. Blank taps retain the piece and armed mode; drags/pinches while armed adjust only the camera. Selection changes, locking, hiding, Existing status, Escape and pointer cancellation disarm safely. Existing on-ink two-finger resize/rotate semantics remain unchanged.
- Pure view-gesture tests and rebuilt t23 browser tests pass: actual projected clockwise vector, no roll drift, world-up, Full reset, blank tap, armed orbit, placement/undo, lock/Escape cancellation, selected-ink resize/rotate without camera roll, and old saved-view compatibility. t5 touch-slider/panel regression also passes.
- Local only. Real iPad Chrome/Pencil acceptance remains pending; no deployment in this pass.

## Live drag alignment guides (local)

- Normal one-finger tattoo dragging now shows nearby rectangular center/edge guides against visible references, including locked/existing ink. Default is view-only; an explicit Precise placement > Snap to guides checkbox enables movement adjustment. References are never edited.
- Candidates require proximity, normal and tangent-depth agreement, then local surface connectivity through the existing projection helper. Snapping adds a bounded connected projection. Guides clear on pointer end/cancel, two-finger gestures, or disabling guides; camera roll and tap-to-place remain separate.
- Pure math tests and rebuilt t24 browser test pass for actual SVG guide display, unchanged unsnapped drag hit, existing-reference preservation, opt-in snap/undo and clearing. Guides use image rectangle bounds, not alpha outlines; this is approximate alignment on curved skin, not an anatomical or calibrated layout guarantee.
- Not deployed. Real iPad interaction/performance acceptance remains pending.

## Local flat drawing and visible-ink selection checkpoint

- The flat patch now supports local 768-square draw/erase with pressure-aware brush, transparent output, mask clipping, reference overlays, bounded undo/redo and explicit use/cancel. The result still passes the same PNG validation, alignment confirmation and parent shape/anchor guard. t26 verifies complete draw-to-new-tattoo placement at the saved anchor without replacing old ink. Saved output is raster, not a persistent editable layer stack.
- Tapping ink raycasts actual rendered decal triangles and samples their visible multiply-texture pixels, excluding white/transparent pixels and out-of-depth surfaces. Repeated taps cycle overlapping visible pieces without camera recentering between choices. t25 tests actual UV pass-through and stack cycling. Drag-start ownership intentionally retains the generous existing hit area; it is not a new precise-selection gesture.
- Independent t24 live guide and t16 saved Procreate roundtrip reruns passed after integration. No publication; live release remains cleanup-only d2cf602.

## Local durable transform drafts, resumable cleanup and artwork library

- Placement draft is an explicit, separately persisted transform editor. Size/rotation/opacity/wrap/bend/taper preview do not alter committed project/backups. Keep & close resumes after reload; Save verifies the committed baseline, writes the project, then removes the draft; Discard requires confirmation. It does not yet make every direct body drag/upload a durable draft or provide separate draft undo. t27 exercises reload, committed exclusion, save and project undo. Floating-point body normalization is rounded only in conflict fingerprints at 1e-10 precision.
- Cleanup now retains bounded full edited/restore-baseline raster sessions with crop rectangle and source/output hashes. Reopening restores crop, outside pixels and restore-brush baseline; Remove crop is non-destructive. Crop/erase/reopen/restore/undo/uncrop/stale-session tests pass. History restarts on reopen; paper/contrast remain baked raster edits, not a full replayable layer recipe.
- Artwork library discovers placed/unplaced/retained artwork and offers deliberate linked/independent placements. Sources and original instances retained. It is not yet a full reference-photo/artist-board manager.

## Release QA expansion

- Cleanup exact pixel crop, alpha-aware trim, bounded pan/zoom/Fit and backdrop choices tested; resumable crop/restore tests remain passing.
- Pose catalog expanded to 24 restrained stills and 12 bounded loops with original cycle durations where applicable. Catalog tests cover 288 finite body/phase samples, support mapping and unchanged UV/input. Partial leg/seated studies are explicitly not chair/floor/contact/IK/anatomy guarantees; original full catalog/region studies remain incomplete.
- Independent persistence reviewer found no release blocker in durable draft failed-write/reload/save/undo, cleanup source/session retention or shelf paths. Large retained image/session metadata and real-iPad performance remain risks requiring honest limits and future stress testing.

## Parity release candidate verification

Comprehensive fixture run completed through t28, covering core shape/storage/recovery/undo, old-save upgrade and malformed-import safety, all added local tools, SVG/GLB external-resource rejection, valid v47 roundtrip, guides/picking/tap/view gestures, durable draft failed-write preservation and library identity. Older t1/t2/t7b are smoke/visual scripts; asserted gesture/placement behavior is covered by t23/t24/t25. Old t3 used made-up off-surface anchors and is now explicitly a rejection-safety test; t21 validates safe canonical v47 mapping rather than accepting guessed positions. Independent persistence review found no release blocker. Final changed-module tests cover cleanup session/view controls and all 24/12 pose catalog entries. Real-device acceptance and documented incomplete features remain outstanding.

## Post-Claude cutout and draft refinement

- Preserved Claude's selected-ink drag framing fix (037ab8e); asserted t1 drag regression passes.
- Cleanup now offers edge-connected light-background removal, preserving enclosed pale details. Four-connected threshold flood fill is bounded to 1600-square images; gaps in outlines can admit removal. This is local paper cleanup, not AI subject segmentation. Source, undo/redo and resumable session/restore tests pass.
- Explicit placement drafts now retain a bounded 50-edit undo/redo history across reload. This remains separate from committed project undo. Save, discard and close disable edits while asynchronous storage finishes, preventing late edits from being lost. Reload/undo/redo and injected-write-failure tests pass.
- Remaining advanced parity and real-device acceptance gaps above still apply; no claim of full completion.

## Further local artwork review

Artwork library previews now show the cleaned output by default, with an explicit original-source switch. The switch changes only the view, never saved artwork or placement output. Updated t28 verifies unchanged project state and both linked and independent placement identities. Publication remains blocked pending authorization recognized by the execution reviewer; no new push has occurred.

Cleanup now has an explicit stylus-only editing checkbox. Pen input can erase, restore and crop; touch/mouse cannot paint while enabled but can use Pan and controls. An unrelated touch release no longer cancels an active pen stroke. Synthetic pen/touch/mouse, mixed-pointer cancellation, crop/restore and non-mutating pan tests pass. This is browser pointer-type verification, not physical Apple Pencil acceptance.

## Local sampled-color cleanup

A collapsed connected-color tool now supports tapping a colored background with adjustable RGB tolerance. It removes only the four-connected sampled region, stopping at transparent boundaries. Similar-colored connected artwork can also be removed, so Undo/Restore remain explicit; this is not semantic AI segmentation. Bounded 1600-square algorithm and source/undo/redo/reopen/restore/cancel tests pass. No publication attempted after the approval block.

## Compact selection editor (local)

- Default selection sheet retains name, dimensions, Done, Tap to place, Placement draft, Cleanup and Lock. Size/turn/fade, precise placement, wrap and secondary actions remain available under deliberate More controls. Existing action IDs are preserved; selecting a different piece returns to compact mode.
- Focus now measures the free area between the top controls and full dock (including tray), sets zoom against available height, and shifts the camera aim in screen-up including roll. Explicit details toggles and viewport resize recalculate focus without moving artwork.
- Rebuilt t29 passes real visible-ink drags and undo in compact, expanded, resized and rolled landscape views. At 1024×768, default sheet measured 194 px with 382 px unobscured canvas; expanded sheet measured 422 px and selected ink remained above the dock. Affected older tests now explicitly open More controls only when using an advanced action.
- Original embedded app untouched. No deployment in this pass. Physical iPad/Pencil acceptance remains pending.

### Responsive top toolbar (local)
- Fixed tablet turn-pill overlap with Undo: a left-offset single row at 901–1199px and a separate turn row at ≤900px; related popup/placement hints remain below that row. Existing action IDs and 44px hit targets preserved.
- `t30-toolbar-targets.mjs` passes at 768/1024/1366px: all ten visible toolbar/full-view targets unobscured at multiple sample points, pairwise non-overlap, bounds and actual view/body button clicks. 1024px screenshot reviewed.
- Compact editor `t29` actual drag/undo regression passes in compact, expanded, resized and rolled states; default landscape sheet remains 194px with 382px free canvas. No app logic changes or deployment; physical iPad verification remains pending.

### Live shared-body layout wipe (local)
- Plans and versions now offers Live 3D wipe alongside saved-picture comparison. Two saved layouts/checkpoints use independently cloned scenes with one synchronized orbit/zoom camera and a 0–100% wipe; Close leaves active project and camera unchanged.
- Deliberately limited to matching neutral body, fit, height, skin and model identity, also matching the open project for safe parent decal reconstruction. Different bodies use existing saved-picture comparison. No posed comparison or editing inside preview.
- `t31-layout-compare.mjs` passes through actual Plan UI: orbit, wipe endpoints, active-state/camera preservation, close, mismatch/missing-image rejection. Screenshot inspected. Source `layout-compare-resources.mjs` confirms all four cloned geometries/two cloned ink materials disposed, zero source-resource disposals, borrowed texture retained, state/geometry unchanged. Procedural skin materials are owned/disposed in module but use separate optimized Three instance in source fixture.
- No deployment; physical-device acceptance pending.


## Local OBJ package and live compare verification

Static OBJ package export now includes meter-scale body/separate decal geometry, MTL and current rendered PNG textures in one ZIP, excluding private notes/source artwork. Actual app t32 initially caught naturally out-of-range decal UVs. Fixed with bounded pixel-aligned edge padding and one affine UV remap, preserving interpolation rather than clamping vertices. Normal/padded loader, orientation/alpha, immutability and ZIP CRC tests pass; actual app t32 now passes. Viewer alpha/skin differences remain documented; this is not UV-baked skin or rigging.

Live comparison t31 passes actual Plan navigation, synchronized orbit/wipe, unchanged active project/camera, close, mismatched-body and missing-image rejection. Independent resource test verifies clone disposal and zero disposal/mutation of source textures/geometry. Both features are local-only; no publication retried.

## Local artist boards and soft cleanup

Artwork library now supports named boards with create/rename/filter and explicit add/remove membership. Each saved member pins original/output keys and orientation, so a board-only legacy artwork can still be placed independently after its last placement is removed. Linked placement requires a current canonical identity. Boards are bounded to 120 collections, 500 members each and 2 MiB metadata. They organize existing project artwork, not a complete external reference-photo manager. Asset traversal includes board references in active state and historical layouts/checkpoints. Actual UI t33 verifies failed-write preservation, reload, no placement mutations and board-only placement after removing the last legacy placement.

Cleanup adds opt-in pen-pressure sizing and feathered erase/restore; defaults retain hard fixed-size behavior. Soft restore blends the retained baseline in premultiplied alpha, bounded to the brush patch. Independent tests cover pressure bounds/defaults, outside-pixel preservation, undo/redo and reopened saved sessions. Physical Apple Pencil acceptance remains pending. No publication retried.

## Cloud bug sweep (2026-11-12, Claude)

- Full suite run in a Linux cloud container (chrome-headless-shell 157, SwiftShader). t23, t24 and t33 failed there on fixed waits (camera glide, boot, debounced save) and now wait on `__ink.ready()`, `__ink.settled()` and the saved status instead.
- Fixed: the service worker auto-update reloaded the page the moment a new version took control, which can land seconds after opening the app and drop a drag, an open editor or an unwritten save. Now it reloads at once only before the first touch, otherwise offers Reload and applies on leaving the screen, always after the save is written, never while the save is failing. `t34-update-reload.mjs`.
- Fixed: the two-finger mode was decided by whichever touch the browser reported first, so a pinch that landed with only the second finger on a narrow tattoo twisted the whole view. A second finger landing on the selected tattoo before the first has moved now makes it a tattoo resize/turn. `t35-two-finger-order.mjs` (fails on the old code).
- Fixed: the hint pill sat cut off under the Body panel in portrait.
- Swept at 820x1180, 1180x820, 768x1024, 1024x768 and 1366x1024 with touch: overview controls (no overlap, nothing off-screen, 44 px), select, one-finger drag follows the finger exactly, pinch/twist on ink, pinch off ink, size slider (no page shift), undo, Body panel and Share sheet touch scrolling, cleanup editor fits. No page errors.
- Left for Jake: cleanup editor still uses technical words (paper threshold, scope, retained baseline) and a light theme unlike the rest; in landscape the selected tattoo is framed small.

## Major features pass (2026-11-12, Claude; first four deployed 23:22Z with Jake's OK)

- **Before / after** (`src/before-after.js`, button top-left under Full body). The main 3D view splits: left of the line shows the body with only ink marked "Already on me", right shows the planned ink too. Same camera, one render with a scissor split, nothing in the project changes. The line is a 44 px touch target, drags with a finger, takes arrow keys, and sits under the top bar, tray and edit sheet so editing still works while it is on. Says so plainly when nothing is planned. `t36-before-after.mjs`.
- **Tap to cut out** (`src/auto-cutout.js`, first tool in Clean up). MediaPipe interactive segmenter (MagicTouch model, CPU) runs on the device; nothing is uploaded. The runtime (`@mediapipe/tasks-vision` 0.10.32 wasm) and model (`public/vision/magic_touch.tflite`, about 6 MB) are served from this site, kept out of the service worker precache and cached on first use. Tap a part to keep it; further taps add parts; Undo takes the last tap back. Keep "What I tapped" keeps the found shape with a soft edge; "Just the ink (photo of skin)" lifts dark ink off skin inside the found shape (local skin estimate with a floor from the area's own skin, so big solid fills survive). The original picture is still kept, as before. `auto-cutout-unit.mjs` (pixel rules without the model), `t37-auto-cutout.mjs` (real model in the browser, two taps, keep switch, undo, apply). First use downloads about 17 MB (runtime plus model); not yet timed on an iPad.
- **3D model with your tattoos** (`src/uv-bake.js`, `tools/uv.py` makes `src/body-uv.js`). MakeHuman's UVs now come through (triangle order matches the body bake, 27,036 triangles), and visible ink is painted into a 4096 px skin texture by rendering each decal's triangles at their body-UV positions with the same multiply look, then dilating the edges. Share offers a USDZ ("3D model with your tattoos", for Procreate, Files and AR Quick Look) and an OBJ + MTL + skin PNG ZIP for desktop apps. Hidden tattoos are left out; the project is not changed. `uv-bake-unit.mjs` (UV alignment against the mesh shape), `t38-painted-model.mjs` (both files from the real Share sheet, texture checked for ink). Not yet opened in Procreate on an iPad. The genital helper mesh has no MakeHuman UVs and gets plain skin.
- **Poses in the main view** (`src/pose-view.js`, `src/pose-catalog.js`, Pose button top-left). Replaces the separate pose preview window. The body and every tattoo are skinned on the CPU from the MakeHuman rig into a posed copy that is swapped in only while drawing and while working out what the finger touches; anchors, decal building, saves and exports all stay on the rest body, so posing never changes the project. 29 stills in plain words (Standing; Arms; One arm, both sides; Torso; Legs) and 17 moving loops with play, pause, Slow / Normal / Fast and a step-through slider; 280 ms glide between stills; at most 20 body updates a second; motion pauses when the app leaves the screen. Ink can be selected, dragged, resized and tapped into place in any pose: the touch on the posed body maps to the same triangle and barycentric weights on the rest body, so it lands on the same skin. The lowest point of the body stays on the floor, so a squat or a raised knee stands on a foot; a seated pose has no chair. Moving the camera to the selected tattoo follows its posed spot. `t39-poses.mjs` (panel, 44 px buttons, ink follows, project unchanged, drag in a pose lands under the finger, undo, motion play/pause/step, feet on floor), `t12-pose-notes.mjs` and `t17-motion-reference.mjs` rewritten for the new panel, `pose-catalog-unit.mjs`, `pose-unit.mjs`. One pose rebuild takes about 95 ms in headless software rendering; not yet timed on an iPad. Poses are hand-tuned rotations, not anatomical simulation: extreme poses (squat, seated) crease at the hips and knees.
- Hip and knee creases in squat and seated: tried sharing hip flexion with the pelvis bone; no visible change. Linear blend skinning limit; a real fix needs corrective shapes. Parked.
- **Print at real size** (`src/print-size.js`, Share). A US Letter PDF with every visible tattoo at its true size on the body (width from the model, scaled by the height setting), white paper behind, mirrored when the tattoo is mirrored, captioned with name and size. Small pieces share pages; a piece bigger than a page is split into numbered parts that line up edge to edge. Each page has a 1 inch check square, a 5 cm bar and "print at 100%" instructions. `print-size-unit.mjs` (sizes, packing inside margins, parts cover big pieces exactly, valid PDF offsets, text escaping), `t40-print-size.mjs` (from the real Share sheet, each piece drawn at its true size, pictures decode, project unchanged). Not yet printed from an iPad.
- **Spin video** (`src/spin-video.js`, Share, `mp4-muxer` 5.2.2 MIT). A 6 second, 720 x 960, 30 fps clip of the body turning once in the current pose with visible ink, framed to the body's own height and arm reach. Frames are drawn one at a time and encoded on the device with WebCodecs into MP4 (H.264 Main), so the clip is smooth however slow each frame is; without WebCodecs it records in real time with MediaRecorder. The view, pose and project are put back afterwards. `t41-spin-video.mjs` (plays the file back: 720 x 960, 6 s, frames change, view and pose kept, project unchanged). Not yet made on an iPad.
- **Clothes** (`src/clothes.js`, Clothes button top left, also Plan > Clothes). Tops (tank top, T-shirt, long sleeve), bottoms (swim briefs, shorts, long pants) and hair (short, long to the back of the neck) drawn as a thin shell just off the skin, in the main view, over any body shape and any pose. Where each garment ends is worked out per vertex from the rig's bone weights and distances along the arm and leg, then trimmed per pixel, so hems and necklines are smooth curves. Covered ink is hidden, and the panel names which tattoos are covered, partly showing or showing. Only for looking: nothing is saved. Replaces the older Clothing coverage preview window (box-shaped regions, hard triangle edges, standing only). Garments are skin-tight approximations, not tailored clothes. `clothes-unit.mjs` (what each garment covers on all three figures), `t42-clothes.mjs` (ink hidden under cloth, panel names the tattoo, clothes follow a pose, Escape and None, project unchanged). Not yet tried on an iPad.
- **Apple Pencil taps** (`src/pen-tap.js`). Jake reported 2026-11-13 that Plan, Body and the purple Upload tattoo button ignored the Pencil while a finger worked. Cause (inferred, not seen on a device): the page-wide touchmove guard cancelled taps whose touch slid a pixel or two, which a Pencil nearly always does. One-touch moves on controls are no longer blocked, and a short pen press that starts and ends on the same control clicks it exactly once. `t43-pencil-taps.mjs`. Needs Jake's Pencil to confirm.
- **Back from Procreate** (`src/procreate-import.js`, Share > Bring back from Procreate). Opens the USDZ (or OBJ ZIP, or the bare skin picture) made by "3D model with your tattoos" after drawing on it in Procreate's 3D painting. The skin picture is compared with the same body baked again (plain skin plus the tattoos already on it, shrunk the same way, either way up), new drawing is grouped by where it sits on the body, and each group is photographed straight on from the skin and added as a new planned tattoo there, ink on transparent paper. Existing tattoos are never changed. Limits: import into the same project and body shape the model was exported from; a drawing that wraps far around a limb comes back as a flat picture. `t44-procreate-import.mjs` (mark drawn on the exported USDZ comes back within 1 cm and re-exports onto the same skin; unchanged USDZ and OBJ add nothing). Procreate's own USDZ writing is untested: needs a real round trip on the iPad.
- **Layered PSD** (`src/psd.js`, Share > Layered file for Procreate (PSD)). This view as a Photoshop file: the body (no ink) as the bottom layer, then one multiply layer per visible tattoo seen from this side, named after it and transparent around the ink, plus the flattened picture. Each tattoo is drawn alone on white with the body hiding what is behind it, then white becomes transparency, so the layers recombine exactly to the flattened view. Clothes, floor shadow and selection outline are left out. Layers are cropped and PackBits-packed. `t45-layered-psd.mjs` (layer per tattoo on its spot, recombines to the flattened picture within 1 level, side view, hidden tattoos left out, clothes left out). Checked only with our own reader: needs opening in Procreate on the iPad.
- Unchanged: the edit sheet size and the body model (both Jake's open calls).

## Arms, clothes and audit pass (2026-11-13, Claude; live 04:29Z with Jake's OK)

Jake, after trying the live app: "The clothes feature right now sucks", biceps "don't fold right, they don't flex right", then "Do a pass on auditing and refining all the features, and then also continue to add new ones."

- **Arm and leg bending** (`src/pose.js`, `src/pose-catalog.js`). Skinning is now dual quaternion, which stops the candy-wrapper collapse at the elbow and knee. A swell pass keeps the joint full (elbow and knee volume 98 to 102% of rest where plain blending lost 36 to 50%), a contact plane stops the forearm sinking into the upper arm, and the biceps bulges with the bend, more on a muscular body. Flexed poses turn the upper arm out first so the forearm stands up, close the hand into a real fist with the thumb over the fingers, and turn the palm in. The squat stands on flat feet; the seated pose rests the hands on the thighs. `pose-deform-unit.mjs` checks all of it. Still procedural: no corrective shapes from a scanned body, and no muscle simulation.
- **Clothes remade** (`src/clothes.js`). Garments now sit off the skin with ease that grows toward hems (a T-shirt hangs, pants widen at the ankle), relaxed by a few smoothing passes so they bridge hollows instead of hugging them. Drawn in the shader: drape folds on the torso, folds and bunching on sleeves and trouser legs, turned hems with stitching, knit or denim texture, soft fabric sheen and darker insides. Hair is dark with strands. The genital geometry is hidden under any bottom. Still not cloth simulation: no wrinkles that respond to a pose.
- **Audit fixes.** Cleanup editor restyled to match the app with the canvas first, plain words (no "paper threshold" or "edge-connected"), rarely used settings folded away. Selecting a tattoo frames it closer. Share grouped into For your artist, Draw in Procreate and Keep it safe, with rarer 3D and old-app files folded away. "Placement draft" renamed "Try exact numbers" and moved under Precise placement; shorter edit-sheet hint.
- **New: Aging** (`src/aging.js`, Aging button top left). Fresh, healed, 10 and 20 years: lines soften and spread, black lightens and drifts toward blue-green, scaled to each tattoo's real size. View only. `aging-unit.mjs`, `t46-aging.mjs`.

## Navigation, menus and Procreate edit (2026-11-13, Claude; live 05:32Z with Jake's OK)

Jake, from the iPad: no easy way to pan without rotating; tapping a tattoo throws away the view he set up; the menus get in the way; and he wants to open a tattoo in Procreate, edit it, and have it come back to the same place.

- **Two-finger pan** (`twoFingerIntent` in `src/view-gestures.js`). Pan follows the fingers from the first frame; zoom starts only after a 6% pinch and turning only after a 17 degree twist (31 degrees once the fingers have travelled as a pan), then both follow exactly. The finger left on the glass after a two-finger move no longer orbits. Unit checks in `view-gestures-unit.mjs`, real touches in `t48-keep-view.mjs`; `t23` expects the twist start.
- **Tapping keeps the view.** A tap on the body selects without moving the camera. If the edit panel that opens would cover that tattoo, the picture slides just enough to clear it (same zoom and angle). A tray chip only goes to its tattoo when it is out of sight; tapping the selected chip again zooms to it. Opening More controls, rotating the iPad and changing pose no longer reframe.
- **Menus out of the way.** Before/after, Pose, Clothes and Aging sit behind one Preview button that names what is on ("Preview: Seated, 10 years"). While a finger moves the body or a tattoo, every panel and button fades almost away and comes back on lift. In wide landscape (1000 px and up) the tattoo list and edit panel stand in a column at the right, so the middle of the screen stays clear; framing measures the free area around it.
- **Edit in Procreate** (`src/procreate-edit.js`, button in the edit panel). Sends the tattoo's artwork as a PNG through the share sheet, as it looks on the body (mirror and flip applied), at its stored size. A bar remembers which tattoo is out, kept in local storage outside the project so it survives iPadOS closing the app. Back: Copy All in Procreate, then Paste (Safari asks once more with its own Paste button), or pick the saved picture from Photos or Files. The picture replaces that tattoo's artwork as a new revision with the same place, size, turn and ink strength; the earlier artwork is kept and one Undo restores it. Linked copies are left alone. No project format change. A web app cannot open Procreate itself or receive Procreate's share, which is why the way back is copy and paste. `t47-procreate-edit.mjs`.
- Not checked on the iPad yet.

## Handles and Procreate palette (2026-11-13, Claude; live 05:56Z with Jake's OK)

Direction from Jake's chat: Procreate is where art gets drawn; Ink Atlas is where it gets fitted, checked and approved. In-app tools stay light, and the Procreate round trip gets smoother.

- On-canvas handles: the selected tattoo shows a corner handle that resizes and a round one above that turns it, on the tattoo's own corners, 44pt targets, one undo per drag, settles on straight at 0/90/180. None for locked, already-on-me or hidden ink, before/after, or while the view moves. Tested: t49. Not yet on the iPad.
- Procreate colour palette (Share > Draw in Procreate > Colour palette): a .swatches file with the skin tone, its shade and highlight, then up to 12 ink colours picked from the visible artwork (paper, see-through pixels, specks and soft edges skipped). Built when the Share sheet opens so the tap goes straight to the share sheet. Tested: swatches-unit, t50. Not yet opened in Procreate on the iPad.

## Other side, real size, draw on a painted area (live 2026-11-13 07:10Z with Jake's OK)

- Copy to other side (More controls): the same artwork, mirrored, at the matching spot on the other side of the body, linked to the original, named left and right, one undo. A tattoo in the middle of the body says there is no other side. Tested: t51.
- Real size on screen (More controls): the artwork at its true size on the skin colour, to hold the iPad against the skin. Pixels per inch is guessed per device (132 for most iPads, 163 for iPad mini) and a bank-card check corrects and keeps it on this device. Tested: t51. Not yet checked on the iPad, where the guess matters most.
- Space between tattoos (edit panel, under the size): the gap from the selected tattoo's ink to the nearest other tattoo's ink, straight across the body, in inches, or Touches. Hidden tattoos are left out. Tested: t60. Not yet checked on the iPad.
- Before and after picture (Share): this view without the planned tattoos and with them, side by side with labels, trimmed to the body. Tested: t61. Not yet checked on the iPad.
- How it ages picture (Share): the selected tattoo close up at Fresh, Healed, 10 and 20 years in a 2x2 grid with labels, using the Aging view's ink model. Tested: t63. Not yet checked on the iPad.
- Hair (Body > Hair): Bald, Shaved or Buzz cut, five colours, painted on the scalp from the face points so it follows every shape. Kept on this device. Tested: t62 (scalp darkened, face, ears and neck untouched). Not yet checked on the iPad.
- Draw in Procreate on a painted area (tray button, Jake's ask): a highlight brush paints the spot, the guide (2048 square of that skin, nearby ink, tinted area, its width in cm) goes to Procreate, and the drawing comes back by Copy All > Paste as a new planned tattoo on the same spot, upright and trimmed to the drawing. A guide that comes back with the drawing is refused with a hint to hide the guide layer. Tested: t52. Not yet tried in real Procreate.

## Your own skin tone and light (live 2026-11-13 07:38Z with Jake's OK)

- Your own skin tone (Body > Skin tone, + swatch): lighter/deeper and cooler/warmer sliders between and beyond the five presets, one undo per drag; Match a photo of your skin takes the middle colour of a small disc where you tap and refuses background, shadow and glare. Uses the existing `skinHex` field, so old saves and v47 imports are unaffected. Tested: skin-tone-unit, t53. Not yet checked with a real iPad photo.
- Light in Preview: Studio (unchanged default), Daylight, Warm room, Midday sun. View only, kept per device, never in the project or undo history. Tested: t54.

## New to try list (live 2026-11-13 08:07Z with Jake's OK)

- New to try button under Preview, with a count of untried features. The list gives each new feature a one-line how-to and a Show me that opens the right panel (selecting a tattoo when needed) and rings the exact control with a short tip; a touch anywhere puts it away. Ticks are kept on this device (`ia-tried`, never in the project); using a feature ticks it. The button goes once all are tried; Plan > New to try still opens the list. Every batch adds its features in the same deploy. Tested: t55.

## Try on with camera and Try other spots (live 2026-11-13 ~08:45Z, overnight on Jake's OK)

- Try on with camera (More controls): rear camera first, Switch camera, or Use a photo. One finger moves the art, two size and turn it, Curve wraps it round an arm or leg (cylinder projection, middle at true scale). Take photo freezes the frame; Save or share gives a JPEG of exactly the view with the ink multiplied on. The camera stops on close, on leaving the app and after the photo. View only. Tested: try-on-unit, t56 (fake camera). Not yet tried on the iPad camera.
- Try other spots (More controls): 20 placements from the rest skeleton (bone point plus a viewing direction; the ray keeps the last skin before the bone so an arm in the way is skipped), turned along the limb, either side, undoable; refused while posed or locked. The view centres the tattoo in the space between the spots panel and the edit panel. Tested: t57.

## More defined body (2026-11-13, overnight, Jake asked for better abs and muscle definition)

- Muscle definition painted into the skin as a bump-mapped height field: six-pack with the linea alba and semilunar lines, V-line, lower pec border and sternal groove, spine groove, erectors, low-back dimples, shoulder blades; deltoid with its front and rear heads, biceps, triceps, the groove down the outer arm; outer and front quads, the teardrop above the knee, kneecap, both calf heads and the shin muscle. Placed from the navel, nipples and the skeleton's joints, so it follows every shape; a posed body reads its standing positions from a `rest` attribute, so it follows every pose. More muscle shows more, more weight hides it, Abs and Back sliders add, less on a female chest. No geometry or storage change. Tested: definition-unit, full suite visuals. Not yet seen on the iPad.

## Match a photo of me (2026-11-13, overnight, Jake asked for his own body from photos)

- Body > Match a photo of me. MediaPipe pose landmarker (full, Apache-2.0, checked in under public/vision, loaded on first use and cached) gives 33 joints and the person's outline on the device. Shoulders, chest, waist, hips, thigh, torso and leg length as shares of the height; Weight and the fine-tune sliders are searched to match (coordinate descent, ~150 looks, under a second). Figure and muscle are left as they are. Calibrated by photographing the 3D body at four shapes: a photo of the 3D body reads back within about 5% on every measure. Plain-words problems for cut-off feet or head, side-on, missing joints, arms against the sides, a small figure; touching thighs are skipped instead of refused. Keep is one undo step, Put back restores, Done keeps what is showing; the photo is never stored. Tested: body-photo-unit, t58. Not yet tried with a real photo of a person.

## Your face on the body (2026-11-13, overnight, Jake asked for his face from reference photos)

- Body > Add my face. MediaPipe face landmarker (Apache-2.0, checked in under public/vision, loaded on first use and cached) finds 478 points in a selfie on the device. The same 478 points were found once on the 3D head (tools/face-map-bake.mjs photographs the head and reads it back) and stored as triangle + barycentric weights in src/face-map.js, so they follow every body shape.
- Shape: the photo's points are laid over the head's (best fit by size, turn and position) and the front of the head is pulled towards them, capped, fading out past the face and leaving everything below the head alone. Display only: added in setBodyPositions, never in the project, never in the shape sliders, so saves, backups, anchors and exports are untouched.
- Skin: each head vertex gets a place in the photo; the shader lays the photo's detail (the photo divided by a soft blur of the face) over the body's own tone, so brows, lips, lines and stubble come through but the photo's lighting does not. The eyeballs stay 3D, with the irises taking the photo's colour. The photo's skin tone is offered as one undoable step when it differs from the body's.
- Kept per device in localStorage ia-face (the photo cut to the face at 512px and its points). Hide my face and Remove. Not in the project or backups.
- Tested: face-fit-unit (own photo changes nothing, a wider face widens, colour only on the face), t59 (a photo of the 3D head lines up with itself within 4mm, project unchanged, reload, Hide, Remove, no-face photo). Looked at with a real portrait photo in headless Chrome: clearly that person's features on the body's head. Not yet tried with Jake's own selfie or on the iPad. No hair, so it reads as the person with a shaved head; a smiling photo gives a smiling mouth without teeth.

## Photos of any part of you, eye colour, hair from a photo, face depth (2026-11-13, live 2026-11-13)

Jake asked (16:48Z, 16:49Z) for photo matching that works from mirror selfies and back photos, a better face match, hair matching and eye colour.

- Match a photo of me reads any photo of you. Joints count only when the landmarker sees them inside the frame. Head to toe gives shares of the height as before; otherwise shares of the shoulder width (upper body) or hip width (legs). Only the sliders of the parts read are searched, weight only for a full-body photo, and each photo starts from the last, so photos add up. Back photos are told apart by the nose sitting behind the ears in the landmarker's depth and read the same parts. The message names the parts matched. Tested: body-photo-unit, t65 (photos of the 3D body's upper half and back: only those parts move, waist within 4.5%, chest 1.5%). Not yet tried with a real photo of Jake. A bare back's skin tone (the middle of the back by brightness, only when most of it looks like skin) is offered as one undo step when it differs from the body's; tested in body-photo-unit and t65. Marks from a back photo are not built.
- Eye colour (Body > Eyes): six colours plus the one from your face photo; kept on this device (ia-eyes). Tested: t66.
- Match my hair from a photo (Body > Hair): MediaPipe hair segmenter (Apache-2.0, public/vision/hair_segmenter.tflite) marks the hair; hair-photo.js reads its colour (middle of the hair by brightness) and its length round the face. The colour goes on the head as its own swatch; the length picks Bald, Shaved or Buzz cut. Longer hair shows as a buzz cut in the photo's colour, and the message says so. Kept on this device (ia-hair gains colour 'photo' and hex; old values still read). Tested: hair-photo-unit, t67. Fuller and long hairstyles with volume are not built.
- Face depth: the selfie's landmark depth, less MediaPipe's depth for the plain 3D head (src/face-depth.js, made by tools/face-depth-bake.mjs), moves the front of the head forward or back too (nose, brow, chin), capped at 6% of the face width. New face photos keep their depth; older saved faces work as before. Tested: face-fit-unit.
- As you move picture (Share): the selected tattoo in the three poses that stretch its part of the body most, plus standing. Tested: pose-pick-unit, t64.

## Your tattoos from a photo (2026-11-13, after batch 2)

- Match a photo of me also looks for tattoos already on you in the photo (photo-ink.js, pure maths). Ink is what is much darker than the skin around it (a local skin reference that ignores the ink itself), or a colour far from the skin's; the head, hands, feet and between the legs are left out. Pieces need skin round them, crisp edges (a shadow fades in), real darkness (the darkest tenth at most 0.6 of the skin's brightness, unless coloured), and must not lie along the body's outline or a clothing edge. Nearby pieces are one design. Nothing is looked for when the person is small in the photo (shoulders under 140 px), where hair and shading can't be told from ink.
- Each find is boxed on the photo; tap to leave one out. "It's a mirror selfie" flips it. Add puts each one on the body where it sits in the photo (torso by an affine fit on shoulders and hips, limbs per bone from the joints), cut out on white, at its photo size, as already on me and locked. One undo step; a body match in the same photo comes with it.
- Tested: photo-ink-unit (uneven light, shirt, mole, soft shadow, faint hair-like strands, shirt edge, far-away photo, cut, mirror, mapping), t68 (photos of the 3D body with ink, front and back: found, placed within 3.5 cm of where it was, size within 30%, undo). A real photo without tattoos found nothing. Not yet tried with a real photo of Jake's tattoos; calibrated only on synthetic ink and one real photo, so the tap to leave out matters.

## Medium hair (2026-11-13)

- Body > Hair > Medium: about 14,000 thin ribbons grown from inside the hairline (hair-strands.js, pure maths), swept back with some height at the front, short at the sides and back, kept off the face and outside the head (an ellipsoid fitted to the scalp). Under them the Short shell, thinned to a dark base. Built in about 0.2 s when shown or when the shape changes; in a pose it moves with the skull as one piece, read from four skull vertices each time it draws. Kept on this device with the other hair settings.
- Tested: hair-strands-unit (male and female: all strands made, none over the face or inside the head, longer on top, follows a turned and moved skull exactly), t69 (shows, colour, stays on the head in a posed neck and head, kept after reload, project unchanged), t62 (five choices). Checked by eye on male, female and lean bodies from four sides. Long hair past the ears and hair that moves in motion loops are not built.

## Long hair (2026-11-13)

- Body > Hair > Long: about 15,000 strands (hair-strands.js, pure maths), parted in the middle, over the ears and round the face to a soft line a little below the shoulders, longer at the back. Each strand grows in small steps that keep it outside the head, out of the face below the brows (the hair frames it), and resting on the neck and shoulders, where it parts in front or behind instead of fanning out. Then it is resampled to 14 even segments. Built in about 1 s (rebuilt 0.25 s after a shape slider settles, so dragging stays smooth).
- In a pose the top moves with the skull and the ends with the upper chest, blended down each strand in the shader; where a pose would push the hanging part further into the neck or jaw than it sat standing, it is pushed back out.
- Hair that hangs over the selected tattoo (Long or Medium, judged from where the strands are) is moved aside while that tattoo is selected, with a one-time note, and comes back when it is let go. Nothing is saved.
- Match my hair from a photo now puts long hair on as Long, in the photo's colour (before, it showed Short and said the hair was longer than it could show).
- Tested: hair-strands-unit (male and female: every strand made, none over the face or inside the head, none sinking into the skin, ends just below the shoulders, roots fixed to the head), t70 (shows, colour, stays on the head in a turned and bowed pose, Medium and Long each their own, grows again on a new shape, kept after reload, project unchanged), t62 (six choices), t67 (a long reading gives Long), t55 (Show me rings Long). Checked by eye on male and female bodies from four sides and in a turned, bowed head pose.
- Known limits: straight hair only (no waves or curls); no movement of its own in motion loops; with the head turned hard to one side the front hair can bunch under the chin.

## Beard (2026-11-14, live 2026-11-14)

- Body > Hair: No beard, Stubble, Short beard, Full beard, in the hair colour (the colour row shows for a beard even when bald). beard.js (pure maths) works out from the stored face points how far each head vertex sits inside the beard: it joins the sideburns at mid-ear, runs down the cheek to just above the corners of the mouth, takes in the moustache and the chin, keeps the lips bare and ends on the neck a few centimetres under the jaw, lowest in the middle. The skin shader paints stubble (sparse dots and a grey shadow) and a short beard (dense fur) with a ragged edge; Full adds about 16,000 short, slightly curled strands that grow downward from inside the beard, stay on the skin and move with the skull in a pose. Over a selected tattoo on the face it trims back while the tattoo is selected. Kept on this device, never in the project.
- Tested: beard-unit (male, female, heavy with a thick neck, lean with a long neck: chin, jaw, moustache and under the chin covered; lips, nose, upper cheeks, back of the neck and throat bare; both sides the same; strands from the beard only, none into the skin, under 4.5 cm, built under 0.8 s, follow the skull), t71 (four buttons at 44 px or more in the panel, stubble and short painted with no strands, full with strands, colour row, covers the chin not the nape, stays on the face in a turned and bowed pose, grows again on a new shape, project unchanged, kept after reload), t55. Checked by eye front, three-quarter, side and posed, and with Medium and Long hair and the female body.
- Known limits: the colour follows the hair; Full is rigid with the skull, so its neck part does not bend with the neck; one beard shape (no goatee or moustache only); with Medium hair there is a small gap between the hair and the beard at the sideburn.

## Paint the 3D body in Procreate, back and forth (2026-11-14, live 2026-11-14)

- Jake (05:24Z): wants to export the avatar, paint it in Procreate, bring it back and keep moving it back and forth; he could not find it. The pieces existed (Share > 3D model with your tattoos, Share > Bring back from Procreate) but were buried in Share, missing from New to try, and turned paint into separate tattoos rather than keeping the paint.
- Now: the tray button is Procreate and opens a menu: 1. Send the 3D body, 2. Bring back the painted body (with where to tap in Procreate), the paint's own row when there is paint (Hide paint, Make movable tattoos, Remove paint), and Draw on a spot you paint (the older guide flow). The same two steps stay in Share.
- Paint stays paint: bringing a model back bakes the same skin here without paint and keeps every difference as one picture in the body's texture layout (paint-layer.js, 2048 square), colour and soft edges included, white and light colours too. It is shown as a thin textured copy of the body above the tattoos that takes the current standing, reshaped or posed positions before each draw. The next Send paints it into the 3D body's skin picture, so painting more, changing or rubbing out in Procreate all come back with the next bring back. A clean model clears the paint (one undo step). Make movable tattoos splits it into tattoos as before.
- Storage: optional `state.paint = { img, hidden }`, its picture an ordinary image record, kept through cleanState, saves, backups, layouts and checkpoints. Older saves have no paint and open unchanged, so no migration.
- USDZ checked for Procreate in t72: stored (not compressed), every file on a 64-byte boundary, the scene description first, one mesh, texture coordinates all inside 0..1, a UsdPreviewSurface with the colour picture wired in, 4096 square picture, metres at the real height.
- Tested: t72 (menu, USDZ checks, green paint lands on the same thigh, follows a leg pose, goes back out, a second trip with light paint brings both back, hide and show, kept after reload, a clean model clears it and Undo restores it, Make movable tattoos gives two tattoos and one Undo puts the paint back), t44 (older tattoo path), t38, t52, t55.
- Not yet tried in real Procreate. Known limits: the paint is shown without aging; a tattoo moved after sending leaves its old ink as paint when the model comes back; paint is kept at 2048, so very fine strokes soften slightly after the first trip.

## Procreate layers come back as tattoos (2026-11-14, live)

- Jake (06:50Z): "I want the paint to come in as layers for new tattoos".
- What Procreate exports: its 3D exports (USDZ, OBJ, textures) flatten the layers into one skin picture. Its own file (Actions, Share, Procreate) keeps every layer, so that is the route that keeps them apart.
- Now: tray > Procreate > 2. Bring back your drawing as tattoos. A .procreate file (or a zip Files renamed that holds Procreate's document) is read by `procreate-file.js`: the zip, the keyed-archive bplist (`unwrappedLayers3D` material layers and their colour layer for a 3D painting, `layers` for a 2D one), LZO1X or LZ4 (bv41) tiles, rows counting from the bottom, premultiplied pixels. Which way up is decided by matching the composite (or the base layer) with the skin baked here. Each visible colour layer becomes one planned tattoo named after the layer, or one per separate drawing ("Script 1", "Script 2"); a layer that covers most of the body is the base, and only what differs from the skin here comes back from it. A USDZ, OBJ ZIP or picture is flat, so each separate painted area becomes a tattoo ("From Procreate N"); ink already on the body and a ring round it need a clear change, so earlier tattoos do not come back as slivers. Tattoos already here are never touched. The whole bring back is one undo step.
- Re-imports: each layer tattoo keeps `fromLayer` (layer id and a hash of its pixels). The same file again adds nothing; a changed layer replaces its earlier tattoos. Storage: optional string, checked in cleanState, no migration.
- Sending the body again carries every visible tattoo (and any paint) in the skin picture, so the round trip keeps going.
- Tested: procreate-file-unit (plists, archives, LZO1X and LZ4 both ways, 3D layers apart from the composite, hidden layers, cut-short edge tiles, rows the right way up, soft edges unpremultiplied, small documents scaled up with no gaps, 2D documents), t73 (four tattoos from three visible layers and the base, hidden layer out, in place within 4 cm, planned, same file adds nothing, a moved layer replaces only its tattoo, one undo, USDZ gives exactly two new tattoos with the layer tattoos already on its skin, kept after reload), t72, t55.
- Not yet tried with a real Procreate file: the format comes from public notes and other people's readers, and the test files are made by our own writer. If a real file will not open, the USDZ route still works.

## Stencil for your artist (2026-11-14, live)

- Jake (08:02Z): "Next feature". Fits the agreed split: art is drawn in Procreate, Ink Atlas fits it at real size and hands it to the artist.
- Now: select a tattoo, More controls, Stencil for your artist. A full-screen sheet shows the artwork as black lines on white, at its real size on the body and turned the way it sits there (mirror and flip followed). Line work and dots up to about 4 mm wide stay as drawn, wider filled areas become their outline (0.4 mm line), and where two clearly different colours meet inside the ink a line is drawn. Specks are dropped. Detail (bold lines to fine shading) sets how light a tone still counts as ink.
- Print at real size: a PDF from the same print builder as Share > Print at real size, with the 1 inch square and 5 cm bar to check the printer. Share picture: a PNG at about 300 dpi that carries its print size (pHYs), capped at 6 million pixels for big pieces. Both files are made as the sheet opens, so the tap goes straight to the share sheet.
- View only: the project is unchanged. `stencil.js` is pure maths.
- Tested: stencil-unit (ink amount, outlines, solid lines and dots, colour edges, specks, detail, size caps, PNG print size with good CRCs), t74 (button and sheet sizes, real width at its dpi, black on white, PNG with print size, PDF at true size, detail, mirrored, project unchanged), t55.

## Large batch: tape, three sizes, ink check, approval, pain map, cover-up check (2026-11-14, live 2026-11-14)

- Jake (08:58Z): "Prepare a large batch of features". Accounts and any backend stay his choice, so nothing here adds a server or outside service.
- Tape measure (Preview > Tape measure): tap two points for the length along the skin (a shortest path over the mesh, `tape.js`) with the straight-line distance beside it, or Around and one tap for the distance round the limb or body at that height, with the share any nearby tattoo covers. Yellow tape drawn on the body with a label, inches and cm. Hidden while posed (a pose returns to standing with a toast), re-measured when the shape changes. View only. Tested: tape-unit, t75.
- Three sizes picture (Share): the selected tattoo smaller, as it is and bigger (rounded to half inches), from the same view side by side, each labelled with its width; the tattoo and the view are put back afterwards. Tested: t76.
- Ink check (More controls, under Stencil): the design on your skin tone at its real size, with colours that will barely show or read faint on that skin striped, lines under 0.5 mm in orange and gaps under 0.7 mm in blue. Says the width that would make the lines hold, and Make it that size is one undo step. `ink-check.js` is pure maths (Lab contrast with chroma weighted down, distance transforms). These are rules of thumb, not an artist's judgement. Tested: ink-check-unit, t77.
- Ask for approval (Share > Ask your artist or client): one self-contained page (HTML file, pictures inside it, nothing loaded from the web) with a close-up and the artwork for every planned, visible tattoo, Yes or Change for each, a note, their name. Send my answers shares plain text; if the page's buttons do not run (some previews), they can just reply "1 yes, 2 change: smaller". Share > Bring in answers reads that text back: each tattoo gets "Sam said yes on ..." or the change asked, in the edit panel, with an Approved or Change asked badge on its tray chip. One undo step. Storage: optional `t.review` and `state.asks` (the last 10 pages sent, kept through undo), checked in cleanState, older saves have neither, no migration. Tested: approval-unit, t78.
- Pain map (Preview > Pain map): a green to red wash over the skin for how much a tattoo usually hurts there, from what common tattoo pain charts agree on (ribs, sternum, spine, knees, elbows, hands, feet, armpits, groin high; outer arm, outer thigh, calf, buttock low). Each vertex takes its place from the rig bone that moves it most, which way its skin faces and how near a knee, elbow, wrist, ankle or shoulder it is, so it follows every shape; the wash is copied onto the shown skin before each draw, so it follows poses. Tap a spot for its reading, or a tattoo for its usual level over its whole area and its worst part. The bar says everyone feels it differently. View only, nothing stored. `pain.js` is pure maths. Tested: pain-unit, t79.
- Cover-up check: select a planned tattoo placed over one marked already on me, and the line under its size reads "Covers 72% of Old rose's ink" (or all of it) in place of the space between them. Each old ink point is found on the new tattoo's decal and counts only where the new artwork itself is dark there, so line work honestly covers little and solid fill covers what it sits on (`cover.js`, `coverByArt`). View only. Tested: cover-unit, t80.
- Live 2026-11-14 on Jake's go (commit b4742a0, deploy run finished cleanly). Not yet tried on the iPad. The approval page opened as a file on an iPhone has not been tried in Files, Mail or Messages previews.

## Accounts (2026-11-14)

- Jake (19:46Z): Liv is coming over and needs her own account: make one, log in, save her work, open it on another device. Backend: Supabase (he was told; he can redirect).
- Built: `src/cloud.js` (all server calls), `src/account.js` (screens and syncing), `supabase/setup.sql` (tables, row-level security, storage buckets), Sign in button in the top bar, Share > Send to someone, New to try entry. The project on screen is still saved on the device first; the account keeps a second copy in step, with a revision check so two devices never overwrite each other (both versions are kept).
- Tested: `accounts-rls-unit` (each person only their own rows and files, links open only by id, signed out writes nothing) and t81 end to end in three browser sessions against a real PostgreSQL. Not tested: a real Supabase project (none exists yet), a real iPad, Safari's handling of the session in the home-screen app.
- Not built: emailed-code sign-in is ready but hidden until the project has its own email sender; no password reset without it; approval answers still travel as pasted text, not through the account.
- Live: Jake ran the setup and confirmed it works on his devices (2026-11-14).

### Working on a project together (2026-11-14, built, not live)

- Jake asked for: shared projects (invite Liv or an artist, both see the same tattoos), approval in the app, comments pinned to the body, forgot password by emailed code.
- Built: Sign in > Work on it together > Invite someone gives a one-person link (`?join=`, 14 days). Who joins can edit but not rename, remove or share; the owner can take them off; they can leave. Open projects check the account every 4 seconds and merge both people's changes item by item (`src/merge.js`), so nobody's work is lost. Looks good / Ask for a change with a comment on a tattoo, saved to `t.review` with who and when. Preview > Comments pins a comment to a spot on the skin (`state.notes` with `pin`), follows shape and pose, hidden behind the body. Forgot your password? Email me a code, behind the `SUPABASE_EMAIL_CODES` switch.
- Server: new section at the end of `supabase/setup.sql` (members, invites, `accept_invite`, shared artwork folder `artwork/p/<project>/`, owner-only guard). Safe to rerun; Jake must run it before this deploys.
- Tested: `accounts-rls-unit` (invited people see only that project, cannot change owner, archive, rename, share or delete, invite links one person, take-off stops the link), `merge-unit`, t83 two people in two browsers against real PostgreSQL. Not tested: the new SQL on the real Supabase project, a real email sender, two real iPads.

## Next round: open skin, find room, where it sits, time to tattoo (2026-11-14, live)

- Started while the large batch waits on Jake's go. Committed separately on top of it, so the large batch can still ship alone.
- Open skin (Preview > Open skin): the skin shaded by how big a piece still fits there, grey for no room through mint to deep teal for the biggest open areas, with a line for how much of the skin has ink, how much the plans add, and the three parts with the most room ("back (up to 13 in across), ribs, chest"). Room is measured along the skin (shortest paths over the mesh, so the arm never borrows room from the ribs) from every tattoo's ink and from the face, scalp, fingers and groin, which are left out. A piece is also capped at half the way round the body there, so a forearm tops out near 5 in and the back near 13 in. Tap a spot for its reading. Follows every shape and pose. View only. `room.js` is pure maths.
- Find room for a tattoo: tap a planned tattoo while Open skin is on, or More controls > Find room for it. Green where that tattoo fits with half an inch to spare, grey where it is too tight. Tap green and it moves there (one undo step); tap grey and it says how much room there is against what it needs. Locked and already on me tattoos are not moved, and it asks to leave the pose first.
- How covered each area is (Open skin): a line under the summary gives each area's share under ink so far, and with the planned pieces on top: left and right arm and leg, chest, stomach, ribs, back and neck, up to three, biggest first. Each tattoo's inked area (its box times how much of the artwork is ink) is shared among the areas its ink points land in; hands, feet, face, scalp and groin are not counted. Hidden while placing one tattoo, back with All room; the summary above it now also follows a change while Open skin is on. View only, nothing stored. Tested: `covered-unit.mjs` (areas, sides, shares, wording) and t90 (planned only, ink after marking one already on me, side check, hidden while placing, ticks in New to try). Not yet checked on iPad.
- Where it sits (More controls): one line in the words an artist measures with: "Forearm, right side: centre 3.2 in (8 cm) below the elbow", or on the torso "Chest, left side: centre 3.0 in (8 cm) left of centre, 6.3 in (16 cm) below the base of the neck". From the rig joints, the navel and the pain map's place names (`where.js`).
- Time to tattoo (More controls): a rough range of hours and sessions from the real size, how much of the artwork is ink and how much is colour ("About 1 to 2 hours, one session"). Type the artist's hourly rate for a price range; the rate is kept per device in localStorage `ia-rate`, never in the project. Shop rules of thumb, not a quote (`estimate.js`).
- Storage: none. Tested: room-unit (skin distances, seeds, reach on a large mesh, areas, regions, summary, half girth, where lines, hour guesses), t82 (button sizes, summary, real sizes per region, tap reads, fit mode, tap to move and undo, too tight, pose, Done, tape takes over, More controls lines, rate kept outside the project, Find room for it), t55.
- Known limits: the bar covers the head and top of the chest at the top of the view, like the pain bar; room counts each tattoo's square, not just its inked shape, and ignores how the piece is turned; hours are a guess from size and fill, not style.

## Fixes: tape in a pose, long hair that hangs, bars on phones (2026-11-14, built, not live)

- Tape measure in a pose: starting the tape no longer resets the pose. Points are still picked and measured on the standing skin (so the length is the artist's length), and the tape, its end dots and its label are drawn on the posed body, each vertex following its spot on the skin. Tested: t75 (pose kept, same length, tape and dots on the posed skin, Around in a pose lands under the finger, back to standing).
- Long hair that hangs (`src/bend.js`): in a still pose that moves the head against the chest, each long strand is laid again from its root keeping every segment's length, toward where the old blend put it, clear of the neck and jaw; spare length falls down. No more bunch under the chin on a tilt or stretched strands down the back. While a motion plays the old blend in the shader keeps up. Tested: bend-unit (length kept with slack and stretch, falls down, no move changes nothing), t69 to t71; checked by eye bowed and tilted.
- Phones: the Pain map and Open skin bars sit at the bottom in the tray's place while they are on (the tray comes back after Done), so the head, neck and chest stay in view. Tested: t79 and t82 at 390 x 844.
- New to try: Tape measure in a pose, Long hair that hangs.

## Notes for your artist, who did it, time for the whole plan (2026-11-15, built, not live)

- Note for your artist (More controls): a box on every tattoo, saved as optional `t.note` (500 characters), one undo step per change, on the artist sheet picture (third line, cut to fit) and the artist packet.
- Who did it and when (More controls, ink already on only): Artist, Studio and month, saved as optional `t.made`. Reads "By Mia Lopez at Black Rose, March 2023" on the artist sheet, and on the packet's line for that tattoo. Each field is its own undo step.
- Time for the whole plan: under a planned tattoo's own guess, "All 4 planned tattoos: about 12 to 16 hours, about 6 sessions." with the price at the artist's rate.
- Storage: two optional fields; `cleanState` keeps good values and drops bad ones; older saves have neither, so no migration. Tested: t86 (note, undo, redo, who did it, month words, plan line, kept after reopening, damaged values cleaned, 44 pt fields), room-unit (plan line maths), t55 (Show me for each).


## Design versions and session planner (2026-11-15, built, not live)

- Design versions (More controls): bringing art back from Procreate or cleaning it up keeps the earlier artwork as a version (`t.versions`, at most 12, plus `t.vName` for the one in use). Tap a version to see it on the body without changing anything, Side by side makes a picture of the two in the same view, Use this one brings it back as one undo step. Names stay with their artwork, so bringing v1 back keeps calling it v1. Tested: versions-unit (keep, dedupe, cap, use, clean), t84 (bring back from Procreate makes v1 and v2, peek changes nothing, side by side picture, use and undo, closing stops the peek, kept after reopening, 44 pt buttons).
- Session planner (More controls, planned tattoos): the sessions from Time to tattoo become sittings, outline first, colour late in a coloured piece, finish last, each with its hours. A first date and weeks between (2, 3, 4, 6 or 8; default 3) give each sitting its day and the healed day (four weeks after the last). A line says to keep it out of water and strong sun for two weeks after each sitting. A trip or beach day (optional `away`) that lands while a sitting is fresh gets a warning with Start after it and Finish before it (when that is not in the past), one undo step each. Add to calendar saves an .ics with one all-day event a sitting, each saying when it can go in the water again. Stored as optional `t.sittings`. Tested: sittings-unit (labels, dates over the new year, impossible dates, calendar escaping and folding), t85 (sittings match the sessions, dates, weeks between, undo, calendar file, hidden for ink already on, kept and cleaned, 44 pt fields, trip warning and Start after it with undo).
- What to wear to the sitting (under the sittings): the warmest everyday top and bottom that still leave the whole tattoo open, each worked out alone on the rest body with Preview > Clothes' cut lines, said only for the part that matters: a T-shirt for a forearm, shorts for a calf, a tank top for a shoulder, a top you can take off or open for the chest. A second line says which way to sleep for the first nights after each sitting, away from the way the skin under it faces on the standing body (on your back for the chest, front or the other side for the back, the other side for an arm). Both are in each Add to calendar entry. View only, nothing stored. Tested: `visibility-unit.mjs`, `sittings-unit.mjs` and t91 (four spots, calendar, none for ink already on, ticks in New to try). Not yet checked on iPad.
- Cost of each sitting: with the artist's hourly rate set (Time to tattoo, kept on this device only), each sitting in the list shows its cost on the same half hours as its time, like about $300 to $525, and follows the rate as it is typed. Tested: `sittings-unit.mjs` and t91. Not yet checked on iPad.
- Size as an everyday thing (More controls, first line): the tattoo's size said as the nearest everyday thing by both sides, like about the size of a credit card, a bit smaller than a phone, about the size of a toothbrush for a long thin script, a large pizza box for a back piece; tiny pieces say smaller than a fingernail, and nothing is said when nothing is close. Follows the size slider and handles. View only. Tested: `size-like-unit.mjs` and t92. Not yet checked on iPad.
- Keyboard shortcuts (an iPad keyboard case): with a tattoo selected, the arrows move it along the skin the way they point on screen (2 mm a press, 1 cm with Shift), [ and ] turn it 5 degrees (15 with Shift), - and = size it 5% (20% with Shift), Cmd+D duplicates and Delete or Backspace removes it with Undo. Presses of one kind within a moment of each other are one undo step; nothing happens while typing in a field, with nothing selected, for a comment-only member, or (moves) when it is locked. Tested: t93. Not yet checked on iPad.
- Plan as a message (Share): every planned tattoo in a few plain lines (size in inches and cm, where it sits the way an artist measures, Time to tattoo's guess, the first sitting when set, the note for the artist), with ink already on listed at the end. Goes to the share sheet as text where the device takes it, else the clipboard with a toast, else a .txt file. View only. Tested: `plan-text-unit.mjs` and t94. Not yet checked on iPad.
- Centre line while you drag: a planned tattoo dragged within about 6 mm of the middle of the chest, stomach, back or neck shows a guide down the centre of the body (when no nearby tattoo gives a guide); with Snap to guides on it lands exactly on the middle, one undo step. Tested: `centre-line-unit.mjs` and t95. Not yet checked on iPad.
- Picture with sizes (Share): this view with each tattoo that faces the camera (not hidden behind the body) labelled with its name, size in inches and cm and where it sits (as Where it sits measures it), in a column beside the body on its own side, joined by a line to a dashed box round the tattoo; labels stacked apart, inside the picture, and next to the tattoo when the body fills the view. View only. Tested: `size-labels-unit.mjs` and t96. Not yet checked on iPad.
- Undo says what it put back: each Undo and Redo shows a toast naming the change (moving, resizing, turning, the wrap, the artwork, marking as planned or already on, hiding, adding, removing, the body shape, the skin tone, the height and more), from the states either side of the step. Tested: `undo-words-unit.mjs` and t98. Not yet checked on iPad.
- Every sitting in one list (More controls, under the whole plan's time): with two or more planned pieces given a first sitting date, the next few sittings across the plan in date order, a warning when one lands within two weeks after another piece's sitting (still fresh), and Add every sitting to calendar for one .ics with them all. View only, from the stored `t.sittings`. Tested: `plan-calendar-unit.mjs` and t99. Not yet checked on iPad.
- Compare spots (Try other spots): each of the 20 usual spots shows how much it usually hurts there and the lightest everyday clothes that hide a piece this size, for the chosen side, worked out on the standing body. View only. Tested: `spot-note-unit.mjs` and t101. Not yet checked on iPad.
- Every stencil in one PDF (Stencil for your artist): with two or more planned, visible pieces, All planned pieces saves one PDF with each planned stencil at real size, at the Detail set, laid out like Print at real size (1 inch check square, big pieces split over pages). View only. Tested: t102. Not yet checked on iPad.
- Small artwork warning (Ink check and Stencil for your artist): when the stored artwork prints under 150 dots per inch at its size on the body, says so and how many pixels wide a sharp file needs (200 dpi). Quiet for pictures at the 1600 px storage cap, since the original may have been bigger. View only. Tested: `art-sharp-unit.mjs` and t103. Not yet checked on iPad.
- Split a flash sheet (upload toast, and More controls): a picture with 2 to 24 separate designs splits into one tattoo per design, each with only its own pixels, the first where the picture was, the rest on free spots, sizes kept relative, one undo step. A sunburst or other design with separate strokes round one middle stays whole (overlapping boxes join). Stores ordinary new tattoos and artwork records, so no migration. Tested: `flash-unit.mjs` and t104. Not yet checked on iPad.
- Body hair (Body > Hair): Light or Full on the forearms, lower legs, thighs, chest middle and below the navel, in the hair colour, fine hairs close up and a soft tint further out, the same skin in a pose, far less on a female body. Per device (localStorage), nothing in the project, so no migration. Tested: `body-hair-unit.mjs` and t105. Not yet checked on iPad.
- How it stretches as you move (More controls): how much the skin under the selected tattoo stretches and squeezes in the poses that move that spot most, with a plain note on warping and Show that pose. View only, nothing stored. Tested: `stretch-unit.mjs` and t106. Not yet checked on iPad.
- From a distance (Share): the selected tattoo close up, across a table, a room and a street, softened to what an eye makes out at each distance, with a line on how far its finest lines and gaps stay clear (also in Ink check). View only. Tested: `distance-unit.mjs` and t107. Not yet checked on iPad.
- Aging fades by colour: light colours, pastels and yellow lose more ink over the years than black (`fadeExtra` in `aging.js`), in the Aging view and the How it ages picture. Tested: `aging-unit.mjs`, t46, t63. Not yet checked on iPad.
- Does it fit there (Try other spots): each arm and leg spot measures round the limb and the length of limb to use, and says when the piece is too wide, too long, or wraps more than half way round at its size. View only. Tested: `spot-fit-unit.mjs` and t108. Not yet checked on iPad.
- Go back several steps: press and hold Undo for the last 15 steps in plain words; a tap goes back to just before one, and Redo brings them back. Nothing stored. Tested: `undo-words-unit.mjs` and t109. Not yet checked on iPad (long press on a button).
- Arms and legs, unrolled (Share): each limb's skin laid flat at real size with the tattoos on it, a 5 cm grid and the elbow and knee marked, for planning a sleeve, each tattoo named with its size. View only. Tested: `limb-map-unit.mjs` and t110. Not yet checked on iPad.
- If your body changes (Share): the selected tattoo on a slimmer, heavier and more muscular body, grown or shrunk with the skin under it, with the size in cm and one line on how much. View only. Tested: `body-change-unit.mjs` and t111. Not yet checked on iPad.
- In a mirror (Share): this view beside the same view flipped, the way it looks when you check it in a mirror. View only. Tested: t112. Not yet checked on iPad.
- Storage: optional fields cleaned in `cleanState`; older saves have none, so no migration. Not yet checked: whether the account sync carries these fields (asked the accounts side), and the .ics opening in the iPad's Calendar.

## What it shows in, how it holds up, even placement (2026-11-15, built, not live)

- What it shows in (More controls): the lightest everyday outfit that hides the tattoo and the one that shows it, said by what differs ("Hidden by a T-shirt, shows in a tank top"), from the same garment cut lines as Preview > Clothes. Tested: visibility-unit, t88 (forearm, upper arm, calf, chest, back of neck).
- How it holds up there (More controls): one line of usual artist advice for the spot under most of the tattoo (fingers and hands fade fastest, creases blur fine lines, sunny spots, stomach stretch, or holds up well). Tested: visibility-unit, t88.
- Even placement (More controls): near the middle, how far off the centre line it is, with Centre it; for a twin from Copy to other side, how it differs from its pair (higher, further out, wider, turned), with Match the other side. One undo step each. Tested: symmetry-unit, t87.
- Straighten (More controls): how far the tattoo is turned off the line of the upper arm, forearm, thigh or shin, or off upright on the torso, with Straighten (keeps it upside down if it was). One undo step. Tested: symmetry-unit, t87.
- Who it reads for (More controls, `readsFor` in `symmetry.js`): on a limb, art with its top towards the body reads the right way up for others while the arm hangs (or you stand) and upside down when you look down at it; top towards the hand or foot is the other way round; across the limb reads sideways. The front of the body reads for others, the back for others or in a mirror. Turn it to face me (or others, or upright on the back) turns it half way round as one undo step. View only, nothing stored. Tested: symmetry-unit, t89 (forearm, turned, undo, sideways, chest, upper back, 44 pt button).
- Storage: none (these only read the project or change existing fields).

## Organisation and design pass, stage 1 (2026-11-15, built, tested headless)

Jake: "we have gone absolutely overboard on the tools and features. They need a massive organization and design haul." No new features in this pass. `docs/ui-structure.md` is the map.

- Main screen: one toolbar (Undo, Redo, New to try, Body, Preview, Plan, Share), view switcher beside it or under it, the left-hand Full body, Preview and New to try buttons gone. Panels open just under the chrome.
- More controls in six headed sections; Plan in four; Share's cards in Ask and agree, For your artist, Pictures.
- Duplicates removed: Plan > Poses, Plan > Clothes, Plan > Try exact numbers (same panels live under Preview and Precise placement).
- Tokens for colour, type and radius; light and dark follow the device, the backdrop too.
- Checked: t114 at 1180x820, 820x1180, 1024x768, 390x844, 1366x1024 in dark and light; full suite. Not yet checked on Jake's iPad.
- Next stages: restyle the older panels that still use fixed cream and green colours (layouts and checkpoints, layers, line up tattoos, project shelf, photo references), and light mode on every panel.
- Stuck ink fix (live 2026-11-15): Remove works on locked and already-on-me tattoos, a bin next to Done, Paint on skin chip in the tray, Body > Reset to plain body. Built and tested headless (t72, t114); not yet checked on the iPad.

## Design pass against Apple's iPad guidelines (2026-11-16, built, tested headless)

Jake: "Imagine you're designing an apple native app. It should feel flawless." The audit and its four stages are in `docs/ui-structure.md`. No new features.

- Stage 1, foundations: the dark `--fill` token fixed (plain buttons had no fill in dark); the iPad's own font for everything but the Ink Atlas mark; every panel and sheet closes with Done; popovers grow out of their button, sheets rise, bars drop in, buttons dip when pressed (opacity and position only, so 44 pt targets measure true mid-animation), all off with Reduce Motion; Preview as a one-column list with a glyph per row and a check mark on whatever is on; the New to try badge counts only what is new since the list was last opened; the two on-screen tips go once followed (localStorage `ia-new-seen`, `ia-taught`, per device, not in the project).
- Stage 2, the edit sheet: the four quick actions are glyph tiles in one row, Add reference pictures sits under them as a row, turn, fade, bend and taper show their value as you slide (`_readout` in `slider.js`), and the name field no longer pushes Done onto its own line in the landscape column.
- Stage 3, sheets as lists: every row in Share, Plan and Procreate leads with a glyph and has a one-line description, grouped on inset cards with hairlines (`.modal .cards`, `.modal .card.i-NAME`).
- Stage 4, framing and first run: Front, Left, Back and Right with a tattoo selected fit the whole body beside the right-hand column in landscape and above the panel in portrait (`fullBody` in `app.js`, only while the edit sheet is open, so the overview with nothing selected is unchanged); the empty state is a title and one line over the tray's own Add tattoo and Procreate; the first-run card uses the system font and a glyph per move.
- Checked: t114 and t55 on each stage, full suite on the four together, screenshots in dark and light at 1180x820 and 820x1180. Not yet checked on Jake's iPad.

## Measured wrap round the ankle, stage 1 (2026-11-16, built, tested headless)

Jake's spec "Measured Ankle Wraps, Procreate Editing, and Stencil Export": a continuous cactus garden round the ankle from tape measurements (9 in round at the bottom, 12.5 in at the top, 4 in long), around the cactus already on the back of the right lower leg, with a second focal point at the front. Priority: registration, measured calibration, masks, linked 3D and flat editing, the Procreate round trip, stencils, fitting check.

- Geometry (`wrap-geometry.js`, pure, unit tested): each pair of measured rings is a cone frustum developed exactly onto an annular sector. Ankle: arcs 228.6, 273.05 and 317.5 mm within 0.1 mm, box 307.47 x 126.21 mm along the skin and 307.66 x 126.96 mm measured straight up, bulge included, never stretched to 12.5 in. Equal rings give a rectangle. The flat template, the optional rectangle view and the 3D body each have an explicit mapping.
- Measurements panel: rings, lengths along the skin or straight up, a separate "I measured it this way" confirmation, the cut side, in or mm. A change once the tattoo is traced asks first.
- Existing tattoo (`wrap-register.js`, pure, unit tested): photos kept unchanged, four-corner straightening, six named landmarks, scale from the known 4 in (vertical or along the skin, converted), base on the bottom ring at the back, extra photos fitted through landmarks, ink and gap masks found and fixable with brushes, a buffer, Lock.
- Design: full-resolution plant pieces on the flat template, overlap warnings against ink, buffer and gaps (area shown), a front focal point (first piece goes there), saved versions with hold to see before. Undo covers every change.
- Shown on the body as a per-pixel overlay on the leg, in step with the flat view.
- Stored as optional `state.regions`; tattoos are never touched. t117 covers it end to end, including reopen.
- Not checked: a real photo of the cactus, the real iPad and Pencil, and how closely the body overlay matches the real leg (it is a guide; the flat template is the measured truth).
- Stage 2, Procreate round trip (built, tested headless; t118 and `procreate-package-unit.mjs`): Procreate tab makes a layered PSD at 300 PPI (or 450 for the ankle, the most an iPad canvas holds) with the garden editable on top and every reference layer locked, transparent, 12 mm padding and four registration targets, written strip by strip so a full-size file never sits in memory as one picture; or PNG layers with a manifest. Each trip is recorded. Bringing it back matches the trip, fits exactly at the same size, puts a resized or cropped file back through the targets, refuses a stretched, turned or flattened one with the reason, and shows the result alone for review before Use it (earlier pieces kept as a version, one undo). Not checked: a real Procreate import and export of the PSD, whether Procreate keeps the layer locks, and the iPad's memory with a 450 PPI file.
- Stage 3, print (built, tested headless; t119 and `print-profiles-unit.mjs`): stencil (new art only) and placement guide PDFs at 100% on Letter, A4, Legal, 8.5 x 16 in or custom, any orientation, four printer profiles; tiled with a 10 mm overlap (Letter and A4 landscape two pages, Legal and 8.5 x 16 one), movable joins, crosshairs, assembly map, 1 in square at 72 pt, rulers and a 50 mm bar on every page, mirror once; approval tied to the measurements and the design, never to the paper; fitting check. Not checked: a real print on Jake's printer (whether the iPad's print dialog keeps 100%), a thermal stencil printer, stencil paper on skin.
- Touch fix (2026-11-16, after Jake's first try on the iPad: "Touch screen scrolls weird"): the app's page guard cancelled every finger drag inside the studio except on a control, so the panel and the step tabs never scrolled with a finger. The studio now marks its scrolling parts (`data-scroll`, honoured by the guard in `app.js`), sits inside `#viewport` so it moves with the on-screen keyboard, keeps the flat view's zoom across steps and size changes, lets the Pencil trace with a palm on the glass, takes back a stroke that turns into a pinch, keeps moving a plant when one of two fingers lifts, and updates the leg overlay at most ten times a second while a finger moves. t120 covers it with emulated iPad touch and Pencil; it fails on the build before the fix. Not checked: the real iPad, Pencil and keyboard, and Safari's own scrolling feel.
- Quick screen (2026-11-17, built, tested headless; t122): Jake's ask was "bottom 9, top 12.5, length 4, give me a file I can edit in Procreate, it wraps perfectly, with my cactus as the centre point". A new wrap opens on Quick: three numbers and how they were measured, Add a picture of it (the ink's box and arms are found from the picture, set 4 in tall standing on the bottom ring at the back, traced, gaps kept, one undo step), Make the Procreate file, Bring it back. The cut goes opposite the cactus so the cactus is in the middle of the file. The file now runs on 0.2 of a turn past each cut (`runOnFor`, 5211 x 2044 px at 300 PPI for the ankle, 350 PPI the highest) with a locked Other end of the wrap layer showing what is drawn at the far end, and the grid, cactus and masks repeated there; on return anything drawn past a cut is moved round to the other end through an exact rotation about the cone tip (`wrapAffine`, `foldPlan`, `foldBack`). Old trips without `runOn` fold nothing. The leg overlay samples with gradients that stay continuous across the cut, so no line shows there. The detailed tabs stay as Fine-tune. t122 paints a ring, a blob across the cut and a dot in the PSD, brings it back and checks the ring closes at 45 mm all round, the blob lands at the right turn and width, and each shows on the 3D leg from the right side only. Not checked: Procreate opening and exporting this PSD on the iPad, a real photo of the cactus on skin (the ink finder is tuned for a drawing or a clean photo), printing. The stencil of a design that crosses the front splits at the cut, which Print says.

## Layers panel at the right (2026-11-19)

- Jake: "I need there to be a way better update on the way that tattoos are shown from the layer panel... the layers need to be fully on the left or the right side of the screen, maybe the right side, like Photoshop layers... a quick button to hide planned tattoos and hide existing tattoos".
- Built: `layers-dock.js`. A slim rail at the right that opens to a full-height panel; a line per tattoo (picture, name, Planned or On me, eye, ⋯ with order, lock and take out of group), groups as folders with one eye and a fold, Paint on skin, Select several opens the full Layers and groups sheet. Hide planned and Hide existing are view-only (never saved, not undo steps, gone after a reload). Open or folded is kept per device. The tray, edit sheet and centred bars make room for it; hidden in the measured wrap and while painting; over the screen on a phone. Two New to try items.
- Tested headless: t126 (rail and panel sizes, 44pt targets, full height, room made, a line per tattoo, select, kinds switch only the view and leave the project untouched, reload, row eye and group eye one undo step each, fold, reorder, scrolling with 14 lines, measured wrap, portrait, phone), t55, t114 and the full suite.
- Not checked: on the iPad.

## 2026-11-19 Straight arms and updates on resume

- **Straight arms** (Preview > Pose, right under Standing): Arms straight down, Arms straight out and Palms forward. The MakeHuman rest skeleton holds each elbow bent about 47 degrees with the forearm forward, and every pose kept that; `arm({straight})` in `pose-catalog.js` takes it out, and these three are fitted poses (`fit(rig)`, `catalogRotations(key, rig)`) worked out for the body on screen, so the elbow is straight within a degree on every shape (`straight-arms-unit.mjs`). Ink follows the skin and can still be picked and moved (t127). View only. Not yet seen on the iPad.
- **Updates on resume**: Jake did not see the Layers panel that was live since 03:24Z. A home-screen app is mostly resumed, not reloaded, so the service worker never looked for a new version. It now checks on return to the screen, on focus and every 15 minutes; the existing update handler reloads or offers Reload. New to try ends with when this copy was built.

## 2026-11-19 How I see it: my own eyes, what I can't see, mirror selfie

- **Preview > How I see it** (one row, one bar with three looks, view only, nothing saved). Jake: "views of how it looks from my perspective like limitations of where I see it and how it looks in a mirror selfie too".
- **My eyes**: the camera sits in the body's own eyes (`headFrame` from the eyeballs, nose and back of the head, so it follows every shape and pose) and is held to how far a head and eyes really turn: 75 degrees of head turn plus 50 of the eyes each side, 55 degrees of head bend plus 50 of the eyes down, 25 up (`eyeView` in `self-view.js`). The head is left out of the drawing so you look past your own face and hair. Drag turns, pinch changes the field of view (40 to 100 degrees).
- **What I can't see**: a dark wash over the skin you can't see without a mirror. `seenMask` renders a depth picture on the CPU from 18 head and eye postures (15 head turns and bends, 3 leaning forward) and keeps skin that is in reach, faces the eye and is not hidden behind other skin. Standing, the belly, chest, front of the thighs and tops of the feet are seen, the back, buttocks, backs of the calves and nape are not (`self-view-unit.mjs`). The line under it gives how much of each tattoo you can see; tap one (or its chip) to read just that one, and when another pose shows it 10 points better, Show that pose puts the body in it (worked out one pose at a time in the background).
- **Mirror selfie**: a phone held in the right or left hand at the chest or face (`selfieRotations` in `pose-catalog.js`, the other arm straight down), the camera at the phone's reflection (`selfieCamera`) with a phone lens's field of view, the picture flipped like the photo, a 3:4 frame, drag to turn, pinch to step closer or back, Save picture. Done puts back the pose, the lens and the view.
- Tests: t129 (modes, limits, nothing saved, 44 pt, flip, phone, picture, New to try), `self-view-unit.mjs`. Not yet seen on the iPad.

## 2026-11-19 Blend modes and colour changes for each tattoo

- Jake: "You need to be able to edit colors and like burn, multiply, all that type of stuff, layers on the skin in the Ink Atlas app, like saturation, hue, invert, all that stuff needs to be added."
- Built: Blend and colour (`ink-look-panel.js`, opened from the edit sheet or the mode letter on each line of the Layers panel, follows the selected tattoo). 19 blend modes in Procreate's groups (Multiply, Normal, Darken, Colour burn, Linear burn, Screen, Lighten, Colour dodge, Add, Overlay, Soft light, Hard light, Difference, Exclusion, Subtract, Hue, Saturation, Colour, Luminosity), Ink strength, Hue, Saturation, Brightness, Contrast, Recolour with swatches or any colour, Invert, Reset colours, Back to Multiply. Live on the body while sliding (a smaller texture while the finger is down), one undo step a change with its own words.
- How it draws (`ink-look.js`, pure, unit tested): the decal stays a multiply over the lit skin. For any mode but Multiply the texture holds, per pixel, the ratio of the blended colour to the plain skin colour (W3C compositing formulas); where that goes over 1 it stores half and the material draws it doubled (`inkLift`: DstColor x SrcColor added twice). Baked pictures blend in linear light, so they get their own encoding. Lighting, pose and paint all still apply.
- Saved as optional `t.blend` and `t.adjust` (cleaned by `cleanLook` in `cleanState`, no migration). The artwork file is never changed.
- Files: the layered PSD gives each tattoo layer its real blend key (Colour burn is `idiv`, Screen `scrn` and so on) with true transparency for the non-multiply modes; the painted and layered USDZ, the limb map, GLB/OBJ and every picture use the adjusted ink.
- Tested headless: `ink-look-unit.mjs` (formulas, cleaning, adjustments, encoding) and t128 (panel, 44pt, live change on the body, undo words, reload, Layers letter, PSD blend key, New to try). Not checked: on the iPad, and the PSD blend modes inside real Procreate.

## 2026-11-19 The calm column: tattoos in Layers only, locks

- Jake: "now that we hit the layer panel, I don't need to see the bottom area ... it just needs to be in the layer panel", "the top toolbar is like covering some of like the layer stuff", "half your screen is like toolbars", lock a tattoo but "still like edit it and like adjust micro things", "lock the view in place on the body", and "when I select a tattoo on the body, I want that to be opened up in the layer panel".
- Built: the tray of tattoo chips is gone. Layers (`layers-dock.js`) is the only list, opens by default on an iPad, and carries Add tattoo (+) and Procreate (pencil) at its top and on its rail, plus each line's review answer, who is looking and open comment count. On 700 px and up the edit sheet stands under Layers in one 340 px column (beside the rail when folded), with an arrow to fold it to its name line. Panels from the top bar take the same column and Layers and the sheet are hidden in place while they are open, so nothing overlaps or jumps. Phones keep the sheet along the bottom; the rail steps aside while it is open. The full body is framed in the room left of the column.
- Lock in place now only stops the body (drags, two fingers, handles, tap to place, Open skin taps). Size, turn, nudge, exact width, flip, keys, Blend and colour, Clean up and Edit in Procreate all work on a locked tattoo.
- View lock (`#viewLock`): drags, pinches, the wheel, double-tap, Full body, the view buttons and picking or adding a tattoo leave the camera alone; taps still pick. Kept per device with its view (localStorage `ia-view-lock`). No storage change in the project.
- Tapping a tattoo on the body opens Layers, unfolds its group and scrolls to its line (`reveal`).
- Nothing else overlaps the column: messages and centred bars centre on the free part of the screen, the Tape measure and Open skin bars sit at the bottom on an iPad, messages drop to the bottom while a full sheet is open, the top bar is a little tighter at 1024 to 1279 px so the view switcher and lock stay on one row, and Draw in Procreate's Current view picks the body in the free part.
- Tested headless: t130 (all of the above at 1180 x 820 and on a phone), the suite updated from tray chips to Layers lines. Not yet seen on the iPad.

## 2026-11-19 Your body in inches, typed measurements

- Jake: "I just want to be able to see like inches in circumference and sizes on those, and be able to, like, as I'm editing the slider, see what those are, or also put exact numbers in, because I want to be able to like measure my body exact to have the exact model."
- Built: every Body > Fine-tune slider that a tape can measure shows its measurement in inches beside it, following the finger (neck, chest, waist and hips round, shoulders across, upper arm, forearm, wrist, thigh, calf and ankle round, and the length of the neck, torso, upper arm, forearm, hand, thigh, shin and foot). Measured on the standing body by `body-measure.js` (pure): a loop round the limb square to its bone, or level round the torso, as a tape would lie (the convex outline of the plane cut through the skin), lengths from the rest skeleton's joints.
- Tap a number and type it (14.5, 14 1/2, 37 cm, and for the height 5 ft 10.5 in or 179 cm). `matchMeasurements` searches that slider until the body measures it (a few tries, false position), then matches every other number typed before again, since a longer bone shrinks the rest a little to keep the height. One undo step. Typed numbers are kept in optional `state.measured` (inches by slider key, cleaned in `cleanState`, no migration) and shown in colour; if a slider or Muscle or Weight moves them off, Match my measurements again puts them back. A number past the slider's reach says how far it goes and which slider would take it further.
- New sliders: Forearm size, Wrist size (Arms) and Ankle size (Legs). MakeHuman has no target for these, so they push the skin out from the bone line with a smooth profile, weighted by the rig's own bone weights (`applyLocalGirth` in `pose.js`, used by both the shape and the rest rig, so poses follow). Only optional keys in `state.fit`, no migration.
- Height: now kept to a millimetre, typed by tapping it, and changing it keeps each tattoo's real size (its width in body units is scaled the other way).
- Tests: `body-measure-unit.mjs` (sizes on the standard body, every slider moves its own measurement one way, local sizes only change their own part, shape and rig agree, typed numbers, the search, five numbers at once in under a second), t131 (live readout, type and match, tattoo stays on its skin at real size, one undo step each, past reach, nonsense refused, Escape, height typed, old projects unchanged), t55 (Show me). Not yet checked against a real tape on Jake.

## 2026-11-19 Placement handles, arm warping, panels under the top bar (fixes from Jake on the iPad)

Jake: "I try to extend it and it makes it smaller... everything's upside down or backwards", "a really annoying warping thing now happening when I'm moving something on the arm", and the panels still folding under the top bar.
- Resize backwards: the corner and turn handles were placed on a flat plane at the tattoo's middle. On a curved spot or close up that corner fell off the skin or behind the camera and was drawn on the wrong side of the middle, so dragging it outward on screen shrank the piece. Now both sit on the stencil itself (`stencilSpot`: the decal's own triangles at that point of the artwork, posed), the size handle on the lowest right corner that faces you, the turn dot just past the middle of the top edge, and a big piece with no corner on screen gets them part way out on its ink. A one-finger drag whose middle leaves the body or screen now follows the skin under the finger (`followSkin`).
- Arm warping: not from the body measurements change. Since 2026-11-18 a piece a third of the way round a forearm or lower leg was laid like a sleeve, and the sleeve read its middle line and ring lengths from 1 cm rows with no blending, so every line crossing a row stepped, and the steps crept through the ink as it moved; a piece near a third also flicked between the two layouts mid-drag. Rows are now blended, the bar is half way round, and a piece near the bar keeps the way it was last laid.
- Layers under the top bar: `--below` was measured in window coordinates and used inside `#viewport`, which the iPad shifts and scales with its visual viewport (zoom, keyboard), so the column started about 44 px too high. Measured in `#viewport`'s own coordinates now, rechecked every second and after the keyboard closes.
- Tested: t134 (new), t49, t48, t115, t116, t124, t126, t130, t114, t1, t2, t7, t7b, t93, t97, t131. Not yet on the iPad.

## 2026-11-20 On my skin or Planned switch (from Jake on the iPad)

- Jake: "The button for already on me versus planned is really confusing. It needs a clearer toggle." The old control was one button inside More controls whose label was the current state, so it read like an action.
- Now a two-way switch right under the tattoo's name: On my skin (filled tick) and Planned (dashed ring), the filled side is what it is. A tap on the chosen side does nothing; on the other side it switches, one undo step, and On my skin locks it in place as before.
- Layers: every line starts with the same mark and words, the ⋯ has the same switch, and the quick buttons read Hide planned and Hide on my skin (the rail says On my skin on two lines). Undo says "Undid marking Rose as on your skin."
- Storage unchanged (`t.status`). Built and tested headless (t135, both iPad orientations); not yet checked on the iPad.

## 2026-11-19 Arms relaxed at sides, clearer elbows

- Jake: "I also need to have an arms-down-to-the-side view because when you put your arms down to the side naturally, they kind of still bend a little bit from the forearm. The bicep part is kind of straight down, and then there's just a bend forward." And: "I also need the elbows to be a little bit more defined as well."
- Built: Preview > Pose > Straight arms > Arms relaxed at sides. The upper arm hangs straight down (about 82 degrees below level on the standard body), the elbow bends about 16 degrees so the forearm comes forward, palms face the thighs. How far in the arm hangs is searched per body (`relaxedLift`, `relaxedGap`) so the hand stays 15 mm off the hip and thigh; a heavy body hangs the arm a little further out.
- Measurements: lengths are bone lengths, so they are exact in every pose; the tape round the upper arm, forearm and wrist in this pose and the other hanging or raised poses reads within a tenth of an inch of the typed number. Bent-elbow poses squeeze the forearm loop and flex the biceps, as a real arm does, so measure standing or hanging.
- Elbow: painted in the skin shader (`elbowH` in `skin.js`) on a frame from the upper arm and forearm bones, so it follows the bend: the elbow point, the bony bumps either side, a dimple on the outside, small wrinkles over the point and a soft crease in front; the forearm got its muscle shapes too. Shading only: no geometry, anchor, size or measurement change.
- Tests: `relaxed-arms-unit.mjs` (six body shapes: bend, forearm forward, palm in, gap to the thigh, as far in as it can; five typed arm sizes matched and read back in eight poses), `straight-arms-unit.mjs` and `definition-unit.mjs` updated, t136 (button in the group, 44 pt, ink follows, an elbow tattoo keeps its cover 0.995 and its size, picked under the finger, nothing saved, Standing exact, both New to try rows), t55. Not yet seen on the iPad.

## 2026-11-19 Number pad for measurements, Measure me

- Jake: "when the keyboard pops up, the screen disappears and I'm not able to like enter", and wants an easier way to get the proportions accurate: "I need it to be accurate to plan these designs."
- Built: every measurement and height box opens the app's own number pad (`num-pad.js`) instead of the iPad keyboard, so no text field takes focus and the layout never moves. Fractions, a cm switch, feet and inches for the height, Next to the next box; a plugged-in keyboard types on it.
- Measure me (Body > Measure me with a tape, `measure-me.js`): height, then each tape measurement from the neck down, one a screen with a drawing of where the tape goes, Skip and Back, optional lengths at the end. One fit to all of them, one undo step, then each number beside what the model measures.
- Tests: `measure-me-unit.mjs`, t137, t131 updated, t55. Not yet seen on the iPad. Elbow and knee are not in it (no slider moves them on their own).

## 2026-11-20 Bring in a 3D scan of your body

- Jake: "Yeah, add the body scan import for sure. Are there current apps that are free that we could build compatibility with?" Scaniverse and Polycam are free and export GLB (and OBJ or USDZ); they need a LiDAR iPhone Pro or iPad Pro.
- Built: Body > From your photos and scans > Bring in a 3D scan, with How to scan yourself (both apps, tight clothes, arms a little out, feet apart, someone walks round you, export GLB). Reads GLB, glTF with nothing beside it, OBJ and USDZ (`scan-load.js`, Draco and meshopt too), drops the floor the apps keep, and fits in a worker (`scan-worker.js`): which way is up and which way it faces (any of 24 turns, then fine), the arm and leg stance, the sliders moved until the body measures what the scan does, then the standing body shrinkwrapped onto it (`scan-fit.js`, `scan-body.js`). About 17 seconds headless for a 150,000-point scan, with progress and Cancel.
- After it: a bar says how close the body sits (median distance), shows the measurements the scan gives beside any typed ones, the height from the file (tap to change), Turn it round if it faces backwards, Done. Bringing it in is one undo step that changes only the sliders and height.
- Storage: the fitted offsets (one per vertex) live in their own IndexedDB `ink-atlas-scan` on this device, never in the project, a backup or the account. They show only while the project's shape is the one they were fitted to, so a slider move or undo shows the plain body, with Back to my scan; Hide and Remove are under the button. No project format change, no migration.
- Works on the scan: placing and moving tattoos (they keep their triangles), wrap, Layers, views, poses (the offsets are rest-pose, so skinning carries them), the inch readouts, and the 3D exports.
- Tests: `scan-fit-unit.mjs` (a made-up person lying on their back, turned, in metres, with a floor and inside-out normals: up, facing, stance, median 4 mm, measurements within half an inch, standing shape within 10 mm where the plain body was 20 mm off), `scan-load-unit.mjs` (GLB with a node offset, OBJ in cm wound the other way), t138 (the whole flow in the browser). Not yet tried with a real Scaniverse or Polycam file or on the iPad.

## 2026-11-20 QA batch 1 (live 2026-11-20)
- Pictures kept while any save names them (`store.js`): clean-up reads every stored save (project, earlier saves, set-aside saves) in the same transaction before removing a picture, so a second copy of the app open on the device can no longer remove pictures another copy's save uses; a save writes a picture again if it was removed underneath it; no clean-up on a start that left a piece out or opened blank; a picture that fails to open gets one more try. Tests `store-keep.test.mjs` (fails on the old code), t143. Not checked on the iPad.
- Layout: sliders full width in the right-hand column (container query on `#sheet`), Light two to a row, How I see it names wrap, Clean up's opening tip says the tools are at the left and goes once a tool is picked, a taller settings card on an iPad held upright. t144. A sticky name row was tried and dropped: it covered buttons under it.
- Still failing on main and here: t123 (Preview menu finger scroll), t27 (disk-full draft).

## 2026-11-20 QA batch 2 (built, not live)

- Ink Atlas open twice (two tabs, or the home-screen app resumed while another copy worked): a copy that comes back to the screen with nothing unsaved opens the newer save; a copy that saves over a newer save made elsewhere first keeps that version as an earlier save ("Saved in another window", Find my saves) and says so. `store.js` writes an optional `sid` per save (older records read as `'t'+savedAt`), no migration. Check: t145 (fails on the live build, passes here).
- The Preview menu takes a finger scroll (`data-scroll` on `#lookMenu`). Check: t123.
- Full suite: 236 pass. t38 (painted 3D model) times out here and on the live build alike in headless swiftshader; t27 fails on the live build too. Not checked on an iPad yet.

## 2026-11-29 QA batch 41 (built, not live)

- Memory over many edits on a 60-layer project (pick, move with keys, undo, redo, duplicate and delete, Blend and colour, Bend and warp, Clean up, hide), measured headless with every canvas tracked. The page's own memory stays flat (11 to 14 MB) and the ink pictures stay as crash fix 3 left them. Two things held pictures the iPad counts against its limit until it next tidies up:
- Clean up made four working pictures each time it opened (three at full size, about 7 MB each for a 1600 px picture) and left them for the browser to tidy, and the last session's stayed held after it closed (about 30 MB). Every canvas a session makes is now noted weakly and emptied as it closes (`madeHere`, `emptyAll` in `cleanup.js`), along with the stage's own canvases; the check canvases made when an earlier session is reopened are emptied at once.
- Every layer kept a dashed selection outline picture (384 px wide), about 25 MB in 60 layers, for a box that shows on one. The outline's picture is now made only for the selected tattoo and let go when another is picked, and it follows the tattoo's shape when that changes.
- Small scratch canvases (reading a picture's ink, its ink box) are emptied as soon as they are read.
- Check: t222 (fails on batch 40). New to try: editMemory.

## 2026-11-29 QA batch 40 (live 2026-11-29 04:28 UTC)

- Audits at iPad mini upright, 11 inch and 13 inch on its side: every control has a name a screen reader can say, nothing you tap is under 44 points, and no words are cut off, in the main panels and the deeper tools (Blend and colour, Bend and warp, Tape measure, Pain map, Open skin, Try other spots, At the shop, Find my saves, Measure me, Plan, Clean up).
- The one cut-off: Blend and colour and References shared their row evenly, so "Blend and colour" ran 19 px past its share into the button's edge. The row's buttons now take the width of their words (`flex:1 1 auto`), and the mode line under Blend and colour no longer widens it (`contain:inline-size`), it ends in … instead.
- Contrast in the deeper tools, which keep their own styles and so missed batch 39's deeper purple: Blend and colour's Done took the ordinary text colour on purple (an id rule, `#inkLook button{color:inherit}`, beat the primary button's white), its picked mode letter and Clean up's Done were white on the lighter purple, Layers' swipe Duplicate too, and the comment pin's and Match a photo's filled buttons used `--accent`. All take `--accent-fill` now. The unpicked mode letters take the text colour (4.0 to 1 before). The light look's grey (`--muted`) is #545867, so a Layers count or a line's Planned reads at 5 to 1 and more.
- Checks: t219 and t218 (both fail on batch 39). New to try: toolWords.

## 2026-11-28 QA batch 39 (built, not live)

- Text contrast sweep of every panel in the dark and light looks. White words on a picked purple button (Share, Done, a picked Light, Pose, Clothes or Aging, the filled side of On my skin or Planned, the Layers pick bar) were 3.55 to 1 in the dark look: those fills now use `--accent-fill` (#6f5ef0 in dark, the same purple as before in light), 4.63 to 1. The purple for lines, rings and handles is unchanged.
- The skin tone + was dark on a wheel half dark brown: it now sits on a light disc in the middle.
- The light look's red (`--danger`) is #bd342c, so Remove reads at 4.78 to 1 on the panel.
- The picked Layers view's count was grey on grey in the dark look: it takes the text colour.
- Checks: t216 (fails on batch 38). New to try: clearText.

## 2026-11-28 QA batch 38 (built, not live)

- Escape with a keyboard works like Done: with no menu open it closes the tool bar in use (a comment being read, Bend and warp, Tape measure, Pain map, Open skin, How I see it, Comments), one a press, then lets go of the selected tattoo (`escapeStepsDown` in `app.js`). A menu or popover still closes first with the tattoo kept; nothing happens while typing in a box, drawing on the skin or fitting a scan. The ? key list says so.
- Checks: t215 (fails on batch 37). New to try: escSteps.

## 2026-11-28 QA batch 37 (built, not live)

- Show me on a box taller than its panel: on an iPad on its side the edit sheet under Layers is about 400 px tall and the Sittings box about 450, so Show me left the box half under the sheet's edge and the ring ran off the bottom of the screen. A box taller than the room now shows from its top, and the ring is drawn round the part that shows (`shownPart` in `app.js`).

Checks: t214 (fails on batch 36). New to try: showTall.

## 2026-11-28 QA batch 36 (built, not live)

Ran Find any tool through 25 searches at four iPad sizes, tapping each of the first three lines, and checked what the ring landed on.

- In Body and Share the ring sat on the panel's sticky heading, not on Skin tone, Height, Measure me, At the shop or On a photo of you: the panel scrolled the control only just into view, which left it under the heading. Show me and Find now scroll on until the control is clear of any sticky heading or foot (`clearOfSticky` in `app.js`).
- A fold of More controls came up as its heading and its summary run together ("Copy and arrangeother side, stencil for your artist"), in the list and in the tip. It is named by its heading alone now.
- backup offered the Back view and Back muscle, because the word list gave every label starting with Back the extra word backup. That entry is gone, and a word typed without its space (backup, cutout) now finds the label with the space (Back up, Cut out).

Checks: t213 (fails on batch 35), `find-tools-unit.mjs`. New to try: findLands.

## 2026-11-28 QA batch 35 (built, not live)

Re-tested At the shop at eight iPad sizes and two phone sizes with a long name, a long note and references on every piece, and looked for any id used twice on the page with every top-bar panel open.

- Held upright with a long note, Real size on screen and Stencil ran past the bottom of the screen's card and showed half cut off until it was scrolled. The two pictures now give up height first (down to 260 px), so on every iPad size everything fits with nothing to scroll; a phone still scrolls.
- The shop's top bar shared the id `spTop` with the skin-tone photo picker's bar, so it took that bar's padding and sat 2 px from the pictures. It is `#shopTop` now, and no id on the page is used twice.
- Every save made the top row jump on an 11 inch iPad on its side (1180 and 1194 wide): "Saving" is narrower than "Saved on this device", so the row reflowed each save, Full body flipped between its label and its icon, and the toolbar ran past the right edge for a frame. While a tattoo is moved that is about once a second. It also let go of a held Undo before Go back to opened (why t109 failed on the live build). The save line now keeps the widest width its everyday lines have had (`setSaved`); an error line lets go of it.

Checks: t211, t212 (t109 passes again). New to try: shopFits.

## 2026-11-27 QA batch 34 (built, not live)

Re-tested Layers (a line's options, Select with every line picked, folders), More controls and every top-bar panel (Body, Preview, Plan, Share, New) at six iPad sizes and a phone: no small, clipped or covered controls.

- The tattoo's name at the top of the edit sheet was 122 px on every iPad, so "Sunburst (sample)" stopped mid-letter. The bin beside it is now 44 pt like the fold arrow (was 50), and a name still too long ends in … until the box is tapped to type.

Checks: t202. New to try: nameRoom.

## 2026-11-27 QA batch 33 (built, not live)

- Re-tested Try other spots on three phone sizes (the list stops above the bottom bar, nothing under it), all ten Clean up tools turning the iPad with each open at six sizes, and every Measured wrap step (Quick, Measurements, Existing tattoo, Design, Procreate, Print) at six sizes.
- Fixed: Clean up's Adjust chips (Darker lines, Light, Levels, Curves, Threshold, Sharpen, Blur) were 38 px tall, under 44 pt. Now 44 pt; the card keeps its one height and scrolls.
- Fixed: Measured wrap > Print shared the side column in five equal paper buttons, so "8.5×16" and "Custom" were wider than their buttons on an iPad on its side and ran into each other. Each paper size now takes the width its name needs, at least 44 pt, on one full row.
- Checks: t200, t201. New to try: adjustChips.

## 2026-11-26 QA batch 32 (live 2026-11-26 23:29 UTC)

- Re-tested How I see it, Pain map, Open skin, Tape measure, Bend and warp, Blend and colour, Measure me, Share, Plan, New to try, Body, Try other spots, Ink check and Comments at six iPad sizes, turning the iPad with each open. All clean but two.
- Fixed: Measure me ran past the bottom of the screen on an iPad on its side (half of Skip and Next under the edge at 1180 x 820, all of them at 1133 x 744), so each of its 17 screens needed a scroll first. Back, Skip and Next now stay at the bottom of the screen's right side (sticky foot inside `.mm-right`, which scrolls on its own), the feet key shares the fractions' row (`.np-extra` takes four columns when the feet key shows, every number pad), the pad is a little tighter on a screen under 900 px high, and "The model now measures" sits above the pad so it is never cut off.
- Fixed: in Try other spots a long note (Wrist: "High pain, always shows, wraps more than half way round") ran out of its button over the one beside it. Notes wrap inside their own button, balanced. On an iPad the list (and Match photos of me, which had the same rule) now reaches the bottom of the screen; it stopped 190 px short, room kept for the tray of tattoos that went on 2026-11-19. A phone keeps the old room for the edit sheet.
- Checks: t198, t199. New to try: measureFits.

## 2026-11-26 QA batch 31 (live 2026-11-26 23:29 UTC)

- Re-tested On a photo of me, Try on with camera, Real size on screen and Stencil for your artist at six screen sizes, turning the iPad with each open.
- Fixed: turning the iPad with On a photo of me open left the photo laid out for the old shape of the screen, cut off at the side. It is laid out again whenever the screen changes size (`ResizeObserver` on the screen, `on-photo.js`).
- Fixed: on an iPad on its side, picking a tattoo grew the controls along the bottom over most of the photo. On a screen 1000 px wide and wider in landscape the controls stand as a column at the left and the photo fills the room beside them; upright the photo sits above the controls. The room is measured without the picked tattoo's own controls, so picking one never moves the photo.
- Fixed: on a phone the Tattoos list could start over the top line when it wrapped (`--optop`).
- Fixed: Try on with camera kept the artwork at its screen pixels, so turning the iPad moved it to other skin on the photo or off the screen. On a photo it stays on the same spot of the photo at the same size against it, over the camera it keeps its place in proportion, its middle stays on screen, and a second turn puts it back where it was (`toReflow` in `app.js`).
- Real size on screen and Stencil were clean at every size.
- Checks: t196, t197. New to try: photoTurns.

## 2026-11-26 QA batch 30 (live 2026-11-26 23:29 UTC)

- Re-tested last night's ships at six screen sizes (iPad mini, Air and Pro in both orientations, and a phone): drawing on the skin, a layer a tattoo on photos of me, and numbered file names. The drawing bar, its Cancel question and every control are on screen at 44 pt with nothing over them.
- The paint bar for drawing on the skin (Layers > the brush) sat at the top of the screen. On an iPad on its side (1180 x 820 and 1133 x 744) it lay over the chest and belly, so a finger there touched the bar instead of the skin. It now sits along the bottom like the drawing bar that follows it and the Tape measure, is wider and so one row shorter (177 px, was 231), rises in from below, and hides the hint line under it while it shows. A message shown while it is up stays at the top, clear of it.
- Paint and Rub out, and the drawing bar's two-choice rows, took two thirds of their row and left an empty third column (the shared `.seg` grid is three columns); they now fill it. Check t195 (fails on the live build at 1180 x 820, chest under the bar). New to try entry paintBarLow.

## 2026-11-25 QA batch 29 (live 16:36 UTC)

- Re-tested Layers in a 60-tattoo project at iPad landscape: Sort by area, Fold all, Open all, Select and Pick all each answer in under 100 ms, and every visible button is 44 pt.
- With a tattoo on my skin and a planned one picked together, the pick bar's Merge tile was filled as the main action, and a tap on it dropped every pick before the merge said "Merge tattoos of one kind". Merge is now filled only when `mergePlan` says the picks can be merged, and the picks stay until a merge has gone through, so a refusal (mixed kinds, a locked piece, too far apart on the body) leaves them picked. Checked in t189 at both iPad orientations. New to try entry mergeTile.
- Double-tap for the full body (2026-11-25, Jake: "I want to be able to turn off the double tap to full screen feature on this app... I just get pissed every time I accidentally use it"): a one-finger double tap on empty space no longer goes to the full body unless Plan > On this device > Double-tap for the full body is on. It starts off on every device with nothing for Jake to do, is kept per device in localStorage `ia-dbl-full` (never in the project), the hint only offers it while it is on, and Full body at the top always works. Two-finger tap undo, three-finger redo, the view lock and slider double-taps are untouched. Checked in t190 at both iPad orientations, through a reload. New to try entry dblFull.

## 2026-11-25 QA batch 28 (live 06:10 UTC)

- Re-tested the new row of Mirror, Flip vertical, Duplicate and Hide at every iPad size and in a 60-tattoo project: each tap answers in a few tens of milliseconds and every tile is on screen at 44 pt. t186 now also checks that nothing lies over a tile (a finger there reaches it), which its size checks alone could not tell.
- A hidden tattoo's tile read Show with an open eye while its Layers line showed a crossed-out one. The tile now takes the crossed-out eye while the tattoo is hidden (`i-eye-off`).
- Undo after Flip vertical said "Undid the change to Rose." It now says "Undid flipping Rose." (`imageTopDown` in `undo-words.js`). Checked in `undo-words-unit.mjs` and t186. New to try entry hideTile.

## 2026-11-24 QA batch 27 (live 02:27 UTC Nov 25)

- Timed every tap in the edit sheet in a 60-tattoo project. Hide, Show, On my skin, Mirror and Duplicate each spent most of their time working out the line under the size (the gap to the nearest tattoo, or how much old ink a cover-up covers) from scratch. The line is now kept for what it was worked out from (`gapText`: this tattoo's ink and kind, and each other tattoo's ink, kind, name and whether it shows), so Hide and Show work nothing out (about 180 ms busy down to about 40 to 70 ms in the headless checks). When the search does run it skips points further from the other piece's box than the best gap so far and stops once two pieces touch (about half the time). It also looks only at the other piece's points close across the body (kept sorted by x), starts every candidate from the best gap so far, and takes a quick look at every 16th point first so that gap shrinks early: working out the line for all 60 tattoos in turn went from about 550 ms to about 150 ms, and the slowest single one (a piece inside a tight cluster) from about 210 ms to about 80 ms. The test checks the answer against comparing every point with every point. Test t187 (with `tools/big-project.mjs`); New to try entry hideQuick.
- The first-pick check (t184) failed now and then: it counted right after the 60th tattoo was worked out, while a tattoo whose ink was rebuilt a moment late was still being worked out in the background. It now waits for that to stop before it counts; three runs in a row pass.

## 2026-11-24 QA batch 26 (live 18:50 UTC)

- The first pick in a big project worked out every tattoo's ink points at once (for the gap line under the size), about a third of a second with 60 tattoos. Once the ink has settled for a moment they are now worked out a few at a time in slices of under 10 ms (`warmInkSoon`), never while a slider or a drag keeps rebuilding ink, and never while a finger or the Pencil is on the screen (a drag can pause between moves; the warp check t159 caught it). The first tap on a Layers line went from about 370 ms busy to about 110 to 130 ms. Test t184; New to try entry pickQuick.
- Opening Body measured every tape on the body again each time, about a tenth of a second, though nothing had changed. The inches are kept for the shape, height and scan they were measured on (`measureAll`). Test t185; New to try entry bodyQuick.
- The long hair check (t70) failed on the live build too: close up, 15,000 strands are about 474,000 thin see-through triangles, which the software renderer the checks run on draws at a few seconds a frame, so the camera never reached its spot in 30 s. Not an app fault; the check now starts the view on its spot and waits up to two minutes. The nape picture shows the hair moved aside over the tattoo as meant.

## 2026-11-24 QA batch 25 (live 17:43 UTC)

Speed in a big project (60 tattoos, profiled in headless Chrome):
- Body sliders lagged: each step of Weight took over half a second, the worst over a second, because every step rebuilt every tattoo's ink and each rebuild sent a ray through the whole body to find the tattoo's triangle and measured its whole arm or leg again. Each tattoo now remembers its triangle while its point still lies on it (`startTriangle`, checked against the triangle's plane and corners, so a reshape that moves it off sends a ray as before), and the per-limb tables of `limbFlat` are built once per limb per shape (`limbPrep` in `decal.js`, keyed by limb, shape and its skeleton). Five Weight steps went from about 4.3 s busy (1.1 s worst) to about 1.3 to 1.9 s (under half a second worst); Undo of a slide from 0.7 s to 0.35 s. The ink after a slide and after its undo is the same as a rebuild with nothing remembered, to a millionth. Test t183; New to try entry sliderQuick.

## 2026-11-24 QA batch 24 (live 2026-11-24)

Speed in a big project (60 tattoos, profiled in headless Chrome):
- The line under a tattoo's size ("1.2 in from Rose") compared every ink point with every ink point of every other tattoo after each pick and drag, about a second's pause on lifting a finger. `nearestGap` now visits tattoos nearest box first and stops once no box can be closer, reading exactly the same line (checked against the full comparison) with under a quarter of the point pairs. Test t181; New to try entry gapQuick.
- Duplicate hung for about 5 seconds: every tattoo's ink picture canvas was a GPU canvas read back with getImageData, and the copy read its picture's ink again. Ink canvases are now made for reading (`willReadFrequently`), and the ink reading of a picture is kept by its artwork key, so a copy shares its original's. Duplicate is about a third of a second, a pick a quarter. Test t181 (a copy reads no picture again); New to try entry dupQuick.
- Every Undo and Redo reshaped the body, which rebuilds every tattoo's ink (60 rebuilds, a quarter second or more, per step). `restore` now reshapes only when the figure, muscle, weight, fine-tune sliders or genitals setting changed. Undo of a body slider still reshapes and moves the ink with it. Test t182; New to try entry undoQuick.
- A sweep of every panel at six iPad sizes found nothing a finger needs off screen or covered.

## 2026-11-24 QA batch 23 (live 2026-11-24)

- With a tattoo selected on an 11 inch iPad on its side (1180 x 820), the edit panel took the right column and Layers showed under two lines. The panel now caps itself so Layers keeps at least three lines above it (`body.ld-open #sheet` max-height), and it scrolls inside for the rest; the name, the On my skin or Planned switch and the quick tiles stay in view. Unchanged in portrait and on a 13 inch iPad.
- The save line beside Ink Atlas grows a moment after start. After a window size change during start-up (Chrome on the iPad, a Stage Manager window) that pushed the toolbar past the right edge with Share cut off, and nothing checked the fit again. `placeChrome` now also watches the brand and the view switcher, and the once-a-second check also re-runs it when the toolbar is past either edge.
- Test t180 (both, failing on the live build, passing now); New to try entries layersRoom and barAlwaysFits with Show me.

## 2026-11-23 QA batch 22 (live 2026-11-23)

- A copy made with Duplicate, Cmd+D or Copy to other side goes into the list right under the tattoo it came from, as Layers' own Duplicate already did, instead of to the bottom of the list. Test t179; New to try entry copyUnder with Show me.
- In Layers on an iPad held upright, with a long list, the line of a new copy or of a tattoo picked on the body could end up just below the visible part of the list, because the edit sheet under it changes height a moment after the pick and shrinks the list again. The line is now checked once more when the list changes size just after it was brought into view (t179). t126's scroll check now starts from the top, since the list scrolls to each new copy.
- Suite: 273 pass, every account check passes; t105, t132, t155, t166 and t25 failed only under parallel load and pass alone.

## 2026-11-23 QA batch 21 (live 2026-11-23)

- Duplicate in the edit sheet (and Cmd+D) now makes its own piece: the copy leaves the original's approval and Procreate layer mark behind, a copy of ink already on your skin is a planned, unlocked piece without who did it, it gets the next free "copy" name, and on an arm or leg it lands beside the original instead of exactly on top of it (the old single ray missed curved limbs). One undo step, as before. Test t178; New to try entry dupPlan with Show me.
- Suite: 273 pass, every account check passes; t157, t166, t25 and t8 failed only under parallel load and pass alone.

## 2026-11-23 QA batch 20 (live 2026-11-23)

Re-tested Copy to other side and Line up tattoos on ink already on the skin. Two fixes:

- Copy to other side of a tattoo that is on your skin made a twin also marked On my skin: locked in place with no handles, carrying who did the original, its approval and its Procreate layer mark, so a changed layer brought back from Procreate took the twin away with the original. The twin is now a planned piece you can move and size, with no `made`, no `review` and no `fromLayer`, and the original stays exactly as it was, all one undo step. A twin of a planned piece also drops the approval and layer mark. t177. New to try: Copy to other side of ink you have makes a plan.
- Line up tattoos' Copy to the other side (`planBodySymmetry` in `placement-tools.js`) already made the copy planned and unlocked, but kept the original's approval and Procreate layer mark. It drops both now. placement-tools-unit.

Full suite: 268 pass, all seven account checks pass. t131, t132, t157, t166, t174, t25, t8 and t9 failed only under the full parallel load and pass alone. Not checked on an iPad yet.

## 2026-11-23 QA batch 19 (live 2026-11-23)

Re-tested folders, Layers and Undo together. Undo and Go back to said "Undid the change." for most folder and layer steps, so a step taken by mistake in Layers was hard to find in the list. Two fixes:

- Folder steps have words. Sort by area reads "the folders", renaming a folder "renaming Chest", putting a tattoo in a folder or taking it out "putting Rose in Chest" or "taking Rose out of Chest" (`group` in the fields `undo-words.js` compares, with the folders' names either side). t176, undo-words-unit. New to try: Undo says what it did to folders and layers.
- Several lines at once have words too. A merge reads "merging 2 tattoos into Moth", and Hide, Show, Lock, Unlock, Mirror, Move, Resize and Turn on several picked lines read "hiding 2 tattoos" and so on, in the toast and in Go back to. t176, undo-words-unit.

Full suite: 260 pass. The test database stopped part way, so the six account checks failed to start; they pass on a rerun (t83 once more after one flaky run, on this build and on batch 18's). t132, t143, t153, t157, t161, t163, t166, t174, t22, t23, t25, t48, t66, t70, t73 and t8 failed only under the full parallel load and pass alone. Not checked on an iPad yet.

## 2026-11-23 QA batch 18 (live 2026-11-23)

Re-tested body-area folders, the Procreate-style Layers and Bend and warp at iPad portrait, landscape and phone sizes. Four fixes:

- Area folders keep up with the body. After Sort by area, Copy to other side filed the twin of a right forearm piece in Right forearm though it sat on the left; a tattoo moved with Try other spots, a drag or the keys stayed in its old area's folder; deleting or moving away an area's last tattoo left an Empty folder line. Now a tattoo filed by place follows into the folder for where it sits, in the same undo step as the move (`followAreas` in `body-areas.js`, `tidyAreas` before every commit, a folder made in head-to-foot order when needed), a tattoo put in a folder by hand stays there, and an emptied area folder goes (`dropEmptyAreas`); folders of your own stay even when empty. t174, body-areas-unit. New to try: Area folders keep up when a tattoo moves.
- Show only this folder hid the selected tattoo but kept it selected, with its sheet and handles on ink that was not drawn. A selected tattoo it hides is now let go; one inside the folder stays selected. t174.
- Bend and warp: holding a dot with one finger and tapping Distort, a grid size, Arc, Reset or Done with another rebuilt the dots under the finger, so the drag never ended. Every dot stopped answering until the bar was closed, the piece kept its small draft picture, and Done left the change unsaved. The drag now ends there as its own undo step, saved (`finishDrag` in `warp-panel.js`). t175 (fails on the batch 17 build). New to try: Bend and warp keeps a drag when you tap its bar.

- New to try's Show me for Folders by body area and for picking several layers rang nothing when a tattoo was selected: Sort by area, Fold all and Select sit at the foot of Layers, which steps aside while the edit sheet is up. Show me now lets the tattoo go so the button is there (`showLayersFoot`). t174, t55.

One check made steadier, with no app change: t156 swipes again once when a loaded machine turned the first swipe into a hold.

Full suite: 268 pass. t104, t132, t157, t166, t23, t42, t73, t8, t9, t81 and t84 (comment only) failed only under the full parallel load and pass alone; t55 failed on a real bug, fixed above. Not checked on an iPad yet.

## 2026-11-23 QA batch 17 (live 2026-11-23)

Re-tested the new Layers (swipe, merge pinch, pick several, views, two and three finger undo and redo) by real touch at both iPad orientations. Its own checks (t156, t157, t126, layer-ops-unit, multi-tap-unit) pass. Three fixes:

- A two-finger tap (undo) with one finger on the selected tattoo's size or turn handle undid nothing and dropped the selection: the handle kept that finger, so the body saw a one-finger tap. The handles now feed the tap tracker, and the body takes no one-finger tap while another finger is down (`many()` in `multi-tap.js`). t173, multi-tap-unit. New to try: Two-finger undo works next to the handles.
- Tapping a Layers line that was swiped open, to close it, pressed whatever had slid under the finger (the eye hid the tattoo, the menu opened). A tap anywhere on the open line now only slides it back, by finger or mouse. t171 at both orientations. New to try: Tap a swiped line to close it.
- A picture added while the view was On my skin was selected, with its handles and sheet, but drew nothing on the body; the same for picking a dimmed line or switching a tattoo between On my skin and Planned. The selected tattoo's kind now comes back into view with a message (`keepSelectedInView`), and choosing a view still lets a tattoo outside it go. t172. New to try: A new tattoo shows even in On my skin.

Checked, no change: a long Layers list scrolls with a finger that drifts sideways and opens no swipe; staggered and repeated two-finger taps on empty canvas undo once each and keep the view and selection. Swiping a second line while one is open only closes the first, as on the iPad.

Full suite: all pass; t132, t156, t157, t166, t25, t42, t82 failed only under the full parallel load and pass alone.

## 2026-11-22 QA batch 16 (built on batch 15; live Nov 22)

- A bent tattoo on an arm or leg (Bend and warp): the line under its name saying how far round it goes, and Wrap it round, read the flat file, so a long piece bent to half its width still said it went most of the way round and Wrap it round left it half way round. Both now read the bent box (`shownSize`), and the wrap reading is recomputed when the warp changes. Test t168 (fails on the batch 15 build). New to try: Wrap it round fits a bent tattoo.
- Close pictures of a bent tattoo (tapping its Layers line again, artist sheet close-up, How it ages, From a distance, If your body changes, Three sizes, As you move) aimed at the flat file's middle and size, so a piece bent off to one side sat off centre and small. They now aim at the bent box (`shotSpot`). Test t169 (fails on the batch 15 build). New to try: Close pictures aim at a bent tattoo.
- Checked, no change needed: the size and turn handles on a bent tattoo already sit on the bent piece.
- Two checks made steadier, with no app change: t49 waits for the size handle to follow on the next drawn frame, t9 finishes the save before reloading.
- Full suite: all pass; t143, t155, t163, t166, t23, t25, t71, t8, t70 failed only under the full parallel load and pass alone.

## 2026-11-22 QA batch 15 (built on batch 14; live Nov 22)

- How covered each area is (Open skin) and Find room's room needed now count a bent tattoo at the area of the box it is bent into (`shownSize` in `inkShares` and `coverList`), and the covered picture redraws when a bend changes (`warpKey` in its key). Before, a piece bent to half its width still counted its whole flat area. Test: t165.
- Picture with sizes draws the dashed box round where a bent tattoo actually sits (`warpBoxOf` in `labelsShot`), plain or mirrored, instead of round the flat square. Test: t166.
- A bent tattoo is grabbed only where its ink sits (`insideTattoo` uses the warp box), so a touch on the bare skin where the flat square used to be orbits the view as it should. Test: t167.
- New to try: How covered you are counts a bent tattoo right; A bent tattoo moves only from where it is; the Picture with sizes line now mentions the dashed box.
- Full suite run on this build. Every check passes; t132, t166, t23, t25, t49, t71, t79, t8 and t9 failed under load and passed when run alone (t9 twice more).
- Still open: framing a tattoo in view and `isWrap` still use the flat width for a bent tattoo. Both are minor.

## 2026-11-22 QA batch 14 (built on batch 13; not live)

- Try other spots keeps up while it is open: resizing, bending or deleting a bend, or picking another tattoo, now updates the spot notes and the title within about a quarter second (`spotsFollow` in `app.js`). It waits while a finger is still on the body, because each refresh costs about 50 ms. Test: t163.
- A bent tattoo's size is now read from the box it is bent into (`shownSize`) in If your body changes, the Arms and legs unrolled labels, the pain map reading, How it holds up there, and Find room. Before, these used the flat width. Test: t164.
- New to try: Try other spots keeps up; More pictures read a bent tattoo right.
- Full suite run on this build. Every check passes; t104, t132, t46, t8 and t9 failed under load and passed when run alone.
- Still open: Covered by area and Find room's room needed use the flat area times fill for a bent tattoo. The difference is small, so it is left for now.

## 2026-11-22 QA batch 13 (built on batch 12; not live)

Audit of every place that gives or sets a tattoo's size, once Bend and warp was live: the size under the name already gave the box a bent piece fills on the skin, but nine other places still read the flat file's width and shape.

- Picture with sizes, Three sizes, the plan as a message, the page for approval, the everyday size (`likeOf`) and Time to tattoo (`hoursOf`) now give a bent tattoo's bent size (`shownSize`).
- Width (inches) shows the bent width, and typing a width or tapping 1, 2, 3 or 4 in makes the bent piece that wide on the skin (`setWidthInches` divides by the bend's own width share). Three sizes steps from the bent width the same way and puts the tattoo back exactly.
- Try other spots judges whether a bent piece fits a limb by its bent size (`spotNotes`), so a 15 cm piece bent to 7.5 cm no longer says it wraps a forearm.
- Try on with camera showed the flat file at the flat size; it now shows the bent picture (`asDrawn`) at the bent size, flipped as on the body.
- No storage change. Test: t162 (every place above; fails on batch 12). New to try: sizesBent, tryOnBent.
- Full suite: 255 pass in the full run plus the account checks (t81, t83, t84, t139, t142, t154, RLS); t132, t155, t48, t49, t62, t70, t73 and t8 failed only under load and pass alone. Not checked on an iPad yet.

## 2026-11-22 QA batch 12 (built on batch 11; not live)

- Flat files read the way the tattoo sits on the body. The artist sheet's thumbnails drew the plain file, so a mirrored Copy to other side twin, a flipped piece or a bent one showed wrong for the artist; they now go through `asDrawn` and turn as on the skin. Print at real size flipped a mirrored piece but printed a top-to-bottom flipped one upright; it now flips both. Its label, and the stencils', say "mirrored", "flipped" or both (`flipNote`).
- Real size on screen showed a bent tattoo's flat file at its flat size; it now shows the bent picture at the size of the box it fills on the skin.
- The From a distance line measured a bent tattoo's unbent file (`finestOf`); it now measures it as drawn, as Ink check does.
- Test: t161 (artist sheet, print, real size on screen, From a distance). New to try: flatFiles, realSizeBent.

## 2026-11-21 QA batch 11 (built on batch 10; not live)

Audit of Bend and warp and batch 10 once live, at iPad, Split View and phone sizes, light and dark, posed, turned, and with Copy to other side: clean apart from the two below.

- A bent tattoo kept its warp in the old picture's frame when Trim to the ink, a Clean up crop or a grow changed the frame, so the bend landed on a different part of the ink: the piece slid about 3 mm and lost some of its bend. `reframeWarp` in `ink-warp.js` (pure) moves the warp into the new frame, called from `keepInkInPlace`; no storage change. t160 (plain, mirrored, upside down, Clean up), `ink-warp-unit.mjs`.
- The line under the size ("in from the nearest tattoo") read the tattoo's picture back off the graphics chip after every move or resize. `artInk` now keeps each picture's ink once (`artInkCache`, by the image itself). t159.
- New to try: warpTrim, moveLight.

## 2026-11-21 QA batch 10 (built on batch 9; live 2026-11-21 19:43 UTC)

- The top bar fits a narrow iPad. An audit at iPad mini upright (744 px), iPad Air upright (820 px), Split View and Slide Over widths (678 and 640 px) found the toolbar running off the right edge, so Share and the account buttons could not be reached; with Before/after or another look on, the Preview button read "Preview: Before/after" and pushed it further. Now the views go to their own row first, then the Preview button drops the look's name (it stays as the button's spoken name), then the toolbar buttons show only their glyphs at 44 pt, Share keeping its word (`fitLookLabel` in `app.js`, run from `placeChrome` and the toolbar's ResizeObserver). iPad landscape keeps the full words. Opening Share also slid the whole app sideways when the browser scrolled the fixed `#viewport` to show a control; any such scroll is now put back at once. Check: t158 (six widths, plain and with a look on, every button on screen and 44 pt, no sideways shift; fails on batch 9). New to try: The top bar fits a narrow iPad.
- A save that fails part way says why. When the device ran out of space while a picture or an earlier save was being written, the error came back as a plain AbortError (and an uncaught QuotaExceededError on the page), so the save line said "Not saved" with no reason. Each step that writes inside a save now hands its own error to the transaction (`guarded` in `store.js`), so the line reads "Not saved: this device is out of space", nothing on the disk changes and the next save goes through. Check: `store-fail.test.mjs` (a full disk on the project, a picture and the earlier-save copy; fails on batch 9).
- Full suite: 237 pass in the full run plus the account checks (t81, t83, t84, t139, t142, t154, RLS); t6, t131, t124, t23, t46, t52, t70, t71, t73, t75 and t8 failed only under load and pass alone. t25 (a second tap on overlapping ink picks the one under it) failed once alone, then passed three times; it has failed now and then since batch 5. Not checked on an iPad yet.

## 2026-11-21 QA batch 9 (built on batch 8; live 2026-11-21 17:33 UTC)

- Posing keeps up with a body slider. Batch 8's spread of the elbow and knee hand-over was worked out for every vertex whenever the body's shape changed, and a Weight, Muscle or Fine-tune drag in a pose makes a new shape every frame, so each frame cost about 18 ms more on a desktop (more on an iPad). Now only the vertices near the four joints are worked out, over MakeHuman's own weights summed once (`normBase`, `hingeSets` in `pose.js`): about 24 ms down to 6 ms for a new shape, with exactly the same posed body (largest difference 0). The spread is also worked out again when the app changes its position buffer in place with the joints unchanged (a scan put on or taken off), where it had kept the weights from the shape it first saw (up to 6 mm off in a check that widens the body 4%). Checks: `joint-stretch-unit.mjs` (a new shape poses in under twice the time of a known one, about 3.8 times before; a buffer changed in place is spread again). New to try: Change your shape while posed.
- Full suite: 242 pass in the full run plus the account checks (t81, t83, t84, t139, t142, t154, RLS); t131, t23, t25, t73, t8 and t82 failed only under load and pass alone (t25 and t82 failed once more alone, then passed twice each). Not checked on an iPad yet.

## 2026-11-21 QA batch 8 (built on batch 7; live 2026-11-21 17:33 UTC)

- Ink over a bent elbow or knee (Jake: "Ink is looking weird on my elbow", a screenshot of a fine-line piece over the point of the elbow where one line had become a thick smeared bar). When an elbow or knee bent, the contact correction in `skinPose` flattened the outside of the bend onto the joint's bisector plane, and MakeHuman's hand-over between the two bones is only a ring or two of the mesh wide, so the skin over the point of the elbow or the knee cap stretched about 3.3 to 3.5 times in one ring. Now the hand-over at the elbows and knees is spread over about 6 to 7 cm (`spreadWeights` in `pose.js`, worked out once per shape from where MakeHuman's own weights cross over, eased in and faded out, standing unchanged) and the contact correction acts only on the inside of the bend. Worst stretch along the limb near the joint is now about 1.7 at the elbow and 1.9 to 2.1 at the knee; volume through the joint stays within 1 to 3% of standing. Scan fitting keeps MakeHuman's own hand-over (`noSpread`), so it fits exactly as before. Pose only: no anchor, size, saved field or measurement changes. Check: `joint-stretch-unit.mjs` (five shapes, both sides, both joints; the old way measures over 3). Full suite: 242 pass in the full run plus the account checks (t81, t83, t84, t139, t142, t154, RLS); t104, t131, t25, t70, t73 and t8 failed only under load and pass alone (t131 failed once more alone, then passed twice). Not checked on an iPad yet. The red and cyan edges on the figures in the same screenshot are not drawn by the app (nothing in the skin or ink shaders splits colour by position); they look like colour fringing in the artwork itself.

## 2026-11-21 QA batch 7 (built on batch 6; live 2026-11-21 17:33 UTC)

- Audited with nothing to fix: canvases read back off the graphics chip more than once (a probe over 19 tools on an unminified build; only Match a photo of me reads its photo, once per photo); the Preview bars (How I see it, Tape measure, Pain map, Open skin, Comments, Before / after) at iPad portrait, landscape and a phone, for 44 pt, covered and off-screen controls; 27 panels opened and then turned to the other orientation; each panel opened and closed 12 times (no listeners, page nodes or memory left behind).
- A double tap opened a screen twice: Clean up (two workspaces, one over the other), Projects, Planning, Body tools, Fit to a photo, Artwork library and Placement tools each opened a second copy when tapped again before the first appeared. Each now opens once while it is opening or open (`runOnce` and `oneAtATime` in `app.js`), and opens again normally once closed. Buttons that open and close a panel (Body, Preview, Share) still close on a second tap. Check: t157 (fails on batch 6).
- Full suite: 242 pass in the full run plus the account checks (t81, t83, t84, t139, t142, t154, RLS); t71, t73, t8, t9 and t82 failed only under load and pass alone (t82 failed once alone, then passed twice, on this build and on batch 6). Not checked on an iPad yet.

## 2026-11-21 QA batch 6 (built on batch 5; live 2026-11-21 02:02 UTC)

- Audited at iPad portrait and landscape: every control in the start screen, the edit sheet, Blend and colour, Body, Preview, Plan, Share and New to try is 44 pt or more and on screen or in a panel that scrolls; no panel scrolls sideways. A 68-tattoo project (Jake has 73) selects, saves, undoes and opens panels in about the same time as two tattoos. No hard-coded colours that break the light look.
- Measured wrap: each move of a plant ran the overlap check, which read the ink mask, the gap mask and the plants back off the graphics chip (about 1400 x 670 each, no willReadFrequently), a pause on the iPad on every nudge. The masks and the plants' picture now live in memory. Check: t155 (30 such reads in ten moves on batch 5, none now).
- A tapped control kept its hover look on the iPad until the next tap elsewhere: Hard or Soft and other segments, Preview's rows, Share and Plan cards, On my skin or Planned, the bin. Every :hover is now inside (hover:hover). Check: t156 (five loose hover rules on batch 5, none now).
- Full suite: 240 pass in the full run plus the account checks (t81, t83, t84, t139, t142, t154, RLS); t131, t132, t23, t70, t8, t93, t81 and t83 failed only under load and pass alone. Not checked on an iPad yet.

## 2026-11-20 QA batch 5 (built on batch 4; live 2026-11-21 00:34 UTC)

- Blend and colour scrolls under a finger (Jake: "I'm not actually able to scroll down on that panel. It scrolls the entire screen and glitches"). Its list scrolled inside a blurred glass box (backdrop-filter on the panel, `overflow:hidden`, the list as the scroller), a shape the iPad does not hand the finger to; the Body, Pose and Preview panels, which do scroll there, are themselves the scroller. Now `#inkLook` is the scroller with its title sticky at the top. Headless Chrome scrolls both shapes, so the check is on the shape plus a real touch drag. Sweep: the Layers list and the comments bar had the same shape and now keep their blur on a `::before` layer (`.glass.holds-scroll`). Check: t153 (Blend and colour over a mode, two sliders and a gap, Layers with 30 lines, Body, Preview, Plan, Share, New to try; iPad portrait, landscape, phone; the page and 3D view stay still).
- Put it in your account with a big project (Jake, 73 tattoos: "It did not go: No connection to your account right now", though the account had just answered the look at its copy). Every send failure was shown as no connection; a send that took over a minute was given up on by the panel, which then showed the reason of the try before; a dropped picture stopped the whole send; and every picture went up again whenever this device's list of pictures already up was missing. Now the account's folder is listed first and pictures already there are skipped, a picture whose line drops is tried three times, the project save gets a second more per 100 KB, the panel waits for the send to finish and shows the pictures going up, and a failure names its step and size and says whether the account is answering (`stepError`, `ping` in `cloud.js`, `whyNot` in `account.js`). Nothing in the account or on the device changes but the send itself. `tools/fake-supabase.mjs` answers folder lists. Check: t154.
- Full suite: 233 pass in the full run plus the account checks (t81, t83, t84, t139, t142, t154, RLS); t104, t105, t131, t132, t137, t23, t25, t29, t70, t79 and t8 failed only under load and pass alone. t139 and t142 now accept the clearer reasons ("took too long to answer", "is answering, but saving the project did not get through"). Not checked on an iPad yet.

## 2026-11-20 QA batch 4 (built on batches 2 and 3, which went live 17:00 UTC; not live)

- Phone: the Tape measure, How I see it, Comments, Pain map (and the other top bars) took the full width and sat over the Layers rail's Add and Procreate buttons; the rail now steps aside while one is open and comes back after Done. iPad unchanged. Check: t149 (fails on main).
- Measured wrap: a tape number that changed the template's size kept the 3D leg's texture at the old size, so every later upload failed in WebGL ("Offset overflows texture dimensions") and the leg could keep the old picture. A resize now makes a new texture. Check: t150 (fails on main).
- Clean up: the original, full and baseline pictures were read back off the graphics chip at every undo step, slider change and Restore stroke; they are now kept in memory (`willReadFrequently`). Check: t151 (13 full-size reads in one short session on main, none now).
- Regression check t152: graphics memory flat through pictures in and out, shape changes and tool opens (read-only `__ink.gpu()` test hook). Nothing was leaking.
- Full suite: 243 pass plus the six account checks; t131, t25 and t8 failed only under load and pass alone. Not checked on an iPad yet.

## 2026-11-20 QA batch 3 (built on batch 2, not live)

- A message (toast) no longer takes taps: only its own button does. After one Share file was saved, the message sat over the last Share card in the reopened sheet and caught the tap; it was also why t38 timed out and why t25's repeat-tap cycling failed. Check: t146.
- No text box, list or field anywhere under 16px (one rule in `index.html`); Notes, Line up, the Artwork library, Body tools and Photo fit had 15px ones, so the iPad zoomed in. Clean up's Hard and Soft at 44 pt. Check: t147 panel sweep (27 flows at both iPad orientations: on screen, uncovered, 44 pt, 16px).
- Body tools note box: dark text in the light look (was white on near-white). Check: t148 contrast of every text box in five panels, light and dark.
- t27 fixed in the test (it read the On my skin button's `data-status`).
- Full suite: 239 pass plus the six account checks; t104, t131, t66, t70 and t8 failed only under load and pass alone. Not checked on an iPad yet.

## 2026-11-21 Bend and warp a tattoo on the body (built, not live)

- Jake: "I also want to be able to bend and warp and transform tattoos that are on the body as plan designs. There's this one that I'm trying to do that's kind of wrapping, and I just wish that I could play with the shape of it a little bit more."
- Built: Bend and warp, a tile in the edit sheet's quick actions. Like Procreate's Warp: a grid drawn on the tattoo on the skin (3 x 3, 4 x 4 or 5 x 5) whose dots you drag; Distort moves only the four corners in perspective (straight lines stay straight, a fold-over is refused); Arc curves the whole piece up or down with a slider, keeping its middle line's length, at most the arc that keeps the inside edge from folding. Reset puts it back flat. Each drag, slider pull, grid change and reset is one undo step ("Undid the shape of Rose."). The sheet and Layers step aside while it is open, the bar sits at the bottom, and a tattoo that is small or out of sight on screen is framed first. A dot follows the finger through the skin's own stretch where it is (`warpJac`), so it stays under the finger on a curved spot.
- How it draws (`ink-warp.js`, pure, unit tested): the shape is a Catmull-Rom surface through the grid points, kept as optional `t.warp = { n, p }` in the artwork's own frame (cleaned by `cleanWarp` in `cleanState`; a flat grid is not kept, so no migration). The picture is warped in 2D into the warp's box (`renderWarp`, 384 px while a finger moves, 1024 after) and the decal lays that box on the skin (`buildDecal(..., box)` in `decal.js`, for the flat stencil and the sleeve), so ink still never jumps to another part of the body. Mirror, Copy to other side, undo and every file use the warped picture: the 3D exports, layered PSD and bakes through the decal texture, and the stencil, prints, Ink check and thumbnails through `asDrawn`. The size line reads the warped box. The artwork file never changes.
- Not done: Edit in Procreate sends the unwarped drawing (the warp stays on when it comes back), and the measured wrap studio does not use it.
- Tested headless: `ink-warp-unit.mjs` (identity exact, a moved point passed through, cleaning, regrid, Distort keeps straight lines, the strongest Arc does not fold, bounds, pixels with no holes, speed) and t155 (by touch at both iPad orientations: tile and bar at 44 pt, the sheet and Layers aside, a dot stays under the finger, the ink on the skin changes, one undo step, redo, Reset and Undo, Distort with four corners, Arc as one step, Mirror keeps the shape, Done, kept through a reload, no other tattoo changed), and t55 for its New to try entry. Not checked on the iPad.


## Layers the Procreate way (2026-11-22)

- Jake: "Look at th4 way procreate handles layers being able to swipe or duplicate and merge. I want the same".
- Built: tap the selected Layers line for its options (rename in place, Zoom to it, Duplicate, Merge down, Blend and colour, order, lock, group, Delete); swipe left for Lock, Duplicate and Delete; swipe right to pick lines, with a bar for Merge, Group and Delete; pinch two lines together to merge them and the lines between; press and hold to drag a line to a new place or into a group. `layer-ops.js` (pure) and `layers-dock.js`.
- Duplicate: an exact copy on the same skin, listed under it, selected, one undo step. Bend, warp, blend, colour, note and group carried over; its Procreate layer mark and review answer stay with the original.
- Merge: the pieces as they look on the skin (bend, warp, blend, colour, ink strength, mirror, turn) are flattened into one picture laid with the lowest piece's decal, which keeps its name, place, notes and comments; comments and reference pictures on the others move to it; the earlier artwork is kept as a version; one undo step. Planned and on my skin pieces are never merged together, and a locked planned piece must be unlocked first. The merged piece is plain multiply with no bend or warp left, so it can be bent again as a whole.
- Tested headless: `layer-ops-unit.mjs`, t156 (options, rename, swipes, 44 pt, duplicate in place, delete and undo, swipe right picks, Merge from the bar matches the two pieces on the body within a mean of 0.72 levels with no pixel off by more than 40, pinch merge, a small pinch merges nothing, Merge down, mixed kinds refused, hold and drag to the end as one undo step, a quick drag moves nothing, portrait). Not checked on the iPad yet: the feel of the swipe and pinch under a real finger. Pieces too far apart on the body to share one stretch of skin are not merged (a message says so and nothing changes).

## Quick undo and picking several layers (2026-11-22)

- Jake: "I want to be able to double tap to undo like in procreate" and "on layers I want to be able to select multiple on them and the either delete hide duplicate Group, etc. and I want layer views of what's already on me versus planned and all view".
- Built: a two-finger tap on the body undoes, a three-finger tap redoes, two fingers held still keep undoing (`multi-tap.js`, pure; in `app.js` and in Clean up). Only quick touches with no finger moved count, so a pinch, pan or turn never does, and a two-finger move only makes an undo step once it really moves. The one-finger double-tap still goes back to the overview, which is why the undo uses two fingers, as Procreate does.
- Built: Select at the foot of Layers picks lines with a tap; the bar has Pick all, Hide or Show, Duplicate, Group or Ungroup, Lock, Merge, More (the Layers and groups sheet with them ticked) and Delete, each one undo step, with a question first when any picked tattoo is on my skin. All, On my skin and Planned at the top of Layers with counts, view only.
- Tested headless: `multi-tap-unit.mjs`, t157 (taps, hold, pinch, pan, slow touch, Clean up, every pick action and its undo, the delete question, 44 pt both iPad orientations), t126 and t135 updated for the new top of Layers. Not checked on the iPad yet: whether two-finger taps feel reliable under real fingers and the Pencil, and whether the tap timing (fingers down within a third of a second) needs widening.

## Folders by body area in Layers (2026-11-22)

- Jake: "One feature that I would like to add is the ability to group artwork layers into, I guess, subfolders. So for example, if I have a bunch of pieces that I want to look at on my thigh and be able to see them all, like I can click on like the thigh folder".
- Built: Sort by area at the foot of Layers files every tattoo that is not in a folder of your own into a folder for where it sits (Head, Neck, Chest, Stomach, Back, each side's upper arm, forearm, hand and ribs, Buttocks, each side's thigh, lower leg and foot), head to foot after your own folders. The place comes from the pain map's place under the tattoo (`body-areas.js`, pure). One undo step that changes only folder membership and the groups list; the tattoos' order and everything else stay as they were. A folder made this way carries an optional `area`, so a renamed one is still used by the next sort and an emptied one is dropped. No migration (optional field).
- Built: tapping a folder's name opens it and turns the view to every tattoo in it (not with the view locked); its ⋯ has the name typed in place, Show only this folder, Show everything, Zoom to them, Pick them (onto the Select bar) and Take them out of the folder, each change one undo step. Fold all or Open all at the foot. Which folders are folded is kept per device in localStorage `ia-ld-folded`, never in the project. Comment-only people see the folders but not Sort by area or the ⋯.
- New to try: Folders by body area, Tap a folder to see it on the body.
- Not built: folders inside folders (one level only).
- Tested headless: `body-areas-unit.mjs` (every place name, own folders kept, re-sort, rename, emptied folders, malformed groups, a save with folders and an older save without them open unchanged), t170 (six tattoos sorted into five areas by touch, one undo step, undo exact, a folder tap frames both thigh pieces, the view lock holds, eye, Show only, Show everything, rename, Pick them, Take them out, Fold all and Open all, folds and the project unchanged after a reload, 44 pt at both iPad orientations, comment-only), t55 for the two New to try items. Not checked on the iPad yet.

## The page reloading in the middle of Clean up (2026-11-25, built, not live)

Jake: "the whole entire web page will like suddenly reload or crash ... in the cleanup mode, or just anytime I'm ... changing settings ... sometimes it saves progress and sometimes it doesn't."

- Cause 1, certain: a new version (deploys come many times a day) reloaded the page the moment the app left the screen, and offered Reload, without looking at what was open. Clean up keeps its edits to itself until Done, so they were lost; the project's own edits were saved, which is the "sometimes".
- Cause 2, likely: the iPad closing the tab for memory. Clean up kept four full copies of the picture for every undo step (about 40 MB each at 1600 px), every ink strength, blend or warp slider step left a full-size texture canvas behind until WebKit got round to freeing it, and a tap kept a full copy of each tattoo's texture.
- Fixed: no update reload or Reload offer while any full-screen workspace, Try on, Measured wrap, the number pad, a finger on the body or the photo chooser is up (`busyEditing` in `app.js`); undo steps share unchanged pictures and stay under 64 MB together (`cleanup-memory.js`); replaced and removed textures are given back at once (`freeTexture`); taps read a 384 px copy; warp caches smaller and cleared behind other apps; a lost graphics context saves and says so; a missing chunk after an update says Reload instead of failing quietly.
- Clean up keeps a draft on the device (`cleanup-draft.js`, IndexedDB `ink-atlas-cleanup-draft`, never in the project or account) a moment after each change and when the app leaves the screen; after the page closes, a toast offers Open it and the edits come back; Done (once saved), Cancel and Throw away clear it.
- Checks: `cleanup-memory-unit.mjs` (node), t188 (browser, needs the QA machine). Not yet on the iPad.

## The page reloading while placing a new tattoo (2026-11-27, live)

Jake: "when I'm trying to place a new tattoo it keeps refreshing ... page crashing and not saving progress."

- Cause, most likely: since the 2026-11-25 armpit fix, every finger move laid the piece again and made about 11 fresh arrays the size of the whole body (over 1 MB a move), on top of the project's pictures, the photo chooser's own memory and the MediaPipe models that were never closed. iPad Chrome closes a tab that holds too much, which reads as a reload. A placement was only saved 350 ms after the finger lifted, so a close mid-drag lost it.
- Fixed: the arrays are kept and reused (`scratch` in `decal.js`, same output for 600 pieces compared); a slow rebuild waits up to 250 ms while a finger is down; saved about once a second during a drag (`saveAsYouGo`), at once after a new picture and before the chooser opens (warp and ink caches dropped there); pose and skin models closed 20 s after their screens close.
- Checks: `decal-reuse-unit.mjs` (no whole-body arrays after the first laying, same output in any order), `armpit-ink-unit.mjs` unchanged. Browser suite needs the QA machine. Not yet on the iPad.

## Your tattoos on a photo of you, and the body from several photos (2026-11-25, built, not live)

Jake: "I wish I could just upload photos of myself and it would just start looking like me from different angles. Or like if I uploaded a photo of myself, it would apply the tattoos that we've already been working on onto the photo of myself."

- Built, On a photo of me (Preview, and Share > On a photo of you; `on-photo.js` the screen, `photo-pose.js` pure maths): one or more photos; MediaPipe's pose landmarker (already bundled) reads how you stand, `fitPhoto` poses the rig the same way (body turn, spine, clavicles, arms and legs with hinge twist, hands, head) and puts a camera where the phone stood (6-DOF Gauss-Newton with Huber weights, the lens from EXIF 35 mm focal length or 26 mm), then the 3D body's ink is rendered from that camera over plain white and multiplied onto the photo, only on bare skin (MediaPipe's selfie multiclass segmenter, `public/vision/selfie_multiclass_256x256.tflite`, Apache-2.0; Over clothes too uses the person outline). Planned, On my skin or All; Show the fit, Turn it round, Mirror selfie; one finger nudges, two pinch and turn, Line them up again; Previous and Next; Save or share as a JPEG. View only: the pose, the view and the project are put back, nothing stored, the photos go on Done.
- Built, Match photos of me (Body, was Match a photo of me): several photos at once, each building on the last; a side-on photo is now read for the depth of the chest, belly and seat (`SIDE_KEYS` in `body-photo.js`, moving only Depth, Belly and Buttocks) instead of being refused; a close straight-on photo offers Use it for my face (the existing Add my face); See my tattoos on these photos keeps the body (one undo step) and opens the same photos in On a photo of me.
- No storage change. No server, no account, nothing for Jake to set up.
- Not built: a photoreal likeness of the whole body from photos (hair shape, exact build). That needs a paid cloud model: fal.ai's SAM 3D Body states $0.02 per unit for a 3D body from one photo; Avatar SDK's cloud plan is $800 a month for 1,000 avatars. His choice; nothing added.
- Tested: `photo-pose-unit.mjs` (catalog poses seen by known cameras, turned, from behind, from above, far, squatting and seated from the side, upper body only, a differently built body; mean 1 to 3 px), `side-photo-unit.mjs` (the 3D body's own side outline reads its depths, sets the side calibration, finds a deeper body again), `body-photo-unit.mjs` updated (side on reads depths, part way round is still refused). Headless t191 (photos of the 3D body with ink read back: ink lands on the real ink straight on and turned with arms raised, two photos, kinds, nudge, no person, Escape, nothing changed) and t192 (front and side photos at once, depth moves towards the truth, See my tattoos on these photos, one undo step) need the QA machine's Chrome. Side on is found from the shoulders' spacing, their depth, a face in profile, the outline under the shoulders being narrower than them, or the outline being much narrower than the photo straight on in the same set; the pose finder read the side render of the 3D body as if facing the camera, so Front, Side and Back sit under the photo (`#bmView`) to read the last photo the other way, and t192 logs which way it was read and taps Side if needed. Not checked on the iPad yet.
## Ink cut out from the armpit onto the arm (2026-11-25, built, not live)

Jake: "when I try to like pull a design that I want to wrap up like my armpit and over to my bicep, it like kind of cuts out here like in the screenshot. It doesn't work." His screenshot showed straight-edged triangular gaps through a flower on the inner upper arm by the armpit.

- Cause 1: the stencil was unfolded triangle by triangle from the anchor. Across curved skin like the armpit, two unfoldings reached the same triangle by different routes and disagreed, and the triangle was dropped: bare triangles in the middle of the ink.
- Cause 2: triangles that turn over in a hollow (the armpit is a saddle) were dropped by a winding check, more bare triangles.
- Cause 3: a wide piece at the top of the upper arm was laid as a sleeve, which only covers arm skin, so it was cut off in a straight line where the arm meets the body.
- Fixed in `decal.js`: `placeFlat` gives every vertex one flat place (shortest-path walk carrying a frame, each vertex from the neighbours that agree with the nearest, then edge springs relaxed within the piece's reach with the anchor triangle held); every triangle with all three corners placed is drawn, except across a sharp fold or a badly stretched edge; `runsOff` lays a piece as a stencil when a sleeve would cut it off at the body. The sleeve, Bend and warp, Bend and taper and the measured wrap template are unchanged (the measured wrap draws its own overlay and never uses this).
- Numbers (`armpit-ink-unit.mjs`, standalone node): round the right armpit, 219 of 224 pieces whole (82 before), bare triangles inside the picture 110 in 37 placements (1487 in 118 before), worst piece 0.95 of its picture (0.59 before); over the body for male, female and muscular shapes, 18 or 19 of 138 pieces not quite whole, only on the feet and side of the face (34 to 38 before), none stretched a tenth of its skin by more than a quarter (some before, every shape). A piece takes about 3 ms to lay instead of 1.
- Kept as main lays it (after QA found t68's flat chest Sunburst drawn differently): `buildDecal` first runs the old unfolding (`stencilUnfold`) and keeps its result unless it left more than 0.2% of the picture bare after dropping a triangle, or stretched a tenth of its skin by more than a quarter; only then `stencilFlat` lays it again. The Sunburst and every other piece the old walk laid whole are byte for byte the same as main; the armpit numbers above are unchanged or within a few triangles (bare 117 in 39).
- Not yet run: the browser checks that lay ink (t7, t7b, t115, t116, t124, t133, t134, t155) need the QA machine with Chrome. Not yet on the iPad.

## Still crashing while editing a big project (2026-11-29, built, not live)

Jake, after the 2026-11-27 fix went live: "The webpage is still crashing a ton ... when I'm trying to make an edit."

- Cause: every Layers line showed its 48 px picture from the whole artwork, so WebKit decoded each picture at its full size (up to 1600 px, about 10 MB) to draw a thumbnail, close to 900 MB with 87 layers. The list is drawn again on every pick, rename, hide or blend, so the first tap of any edit decoded them all again. Layers and groups, versions, the reference board and the artwork library did the same.
- Fix: `thumbs.js` makes a 160 px copy of each picture once, one at a time, kept as an object URL; every list uses it.
- Also: a piece's ink picture on screen is 512, 768 or 1024 on its long side by its real size (`inkCap`, about 16 texels a mm), and a tall picture is capped on its long side instead of its width; files still use 1024.
- Plan > Help > Which version this is says when the open copy was built and looks for a newer one, so an old copy can be ruled out.
- Checked in t217. Not checked on the iPad yet.

## A big project crashing and "Not saved: storage problem" (2026-11-27, live 2026-11-29)

Jake, with 87 layers (10 on my skin, 77 planned, most hidden): the page still closes often and keeps saying "Not saved: storage problem".

- Cause, memory: every layer kept its ink picture, a canvas of up to 1024 px plus its copy on the graphics chip with smaller sizes, about 9 MB, whether it showed or not. 87 layers held close to 800 MB, which is more than Chrome on an iPad lets one page keep. Now a hidden layer keeps none (`syncDecals`); showing it draws it again. Checked in t210 through `__ink.inkTex`.
- Cause, saving: the store opened its database once. WebKit drops a page's connection when the iPad runs short of memory (the same pressure that closes pages) and after time in the background, and every write after that failed until a reload. The message was not "out of space", so it was not the disk. Now a lost connection is opened again and the write run once more (`store-reconnect.test.mjs`, t210). A failed save also tries again by itself (3, 10, 30 seconds), the warning shows once a page instead of after every failed save, and the last failure's name is kept in localStorage `ia-save-err`.
- Back up now builds the file in pieces (`backupBlob`), same bytes as before, so a big project never needs the whole file as one string.
- Not checked on the iPad yet.
## The audit round: eight improvements (2026-11-27, built, not live)

Jake on 2026-11-27: "Yes all also send me link", to the eight ranked in the Nov 25 audit.

1. Find any tool: built (`find-tools.js`, `find-tools` scoring checked through t55 and its own use in t204).
2. Instant picks and sliders: built (three-mesh-bvh on the body, t209 compares every hit with the plain raycast).
3. Daily account backups: built (`backups.js`, `backups-unit.mjs`, t203 against the fake Supabase). Nothing for Jake to set up.
4. Lighter edit sheet: built (folds in More controls, t204).
5. Faster start: measured first. Reopening is about 0.9 s to ready in the headless browser, most of it shader compile; the base64 decode was the one cheap win and is in. Lazy-loading panels would save little and was not done.
6. Procreate layers back from the separate-tattoo body: built (`layered-back.js`, `layered-back-unit.mjs`, t205: the same file back changes nothing; a dot drawn on one tattoo's set changes only that tattoo, its ink within 0.6 mm; paint on the skin set adds a tattoo; one undo puts everything back). Not checked on a file saved by Procreate itself, which can't be made here; the USDZ pictures came back flipped in the headless check and both ways are tried.
7. Always show my ink healed: built (t206: kept after a reload, another age still previews, the separate-tattoo model has the same pictures with it on or off). Also fixes aged ink going out to Procreate while an age was previewed.
8. At the shop: built (t207 at both iPad orientations, 44 pt, swipe, keys, Real size and Stencil on top, view and tattoos unchanged).
- Also: the Find button pushed Share off a phone's toolbar and the views onto their own row on an 11 inch iPad on its side; fixed (t114 passes at every size).
- Known failing before this round and still failing: t134's ribs drag ("side of ribs, Left view: still on the ink after a drag of -30,0"), the same on the live commit 519cf96.
- Not yet on the iPad.

## Getting pictures in and planning a whole sleeve (2026-11-29, built, not live)

Jake: pictures made in ChatGPT, often a flash sheet, then into Ink Atlas, cropped, then into Procreate with another piece, for a sleeve of several pieces: "hard to keep it all connected". He said "Build both".

1. Paste a picture: built. The clipboard button at the top of Layers and Command V bring a copied picture in as a planned tattoo, Split them offered for a sheet. `clip-paste-unit.mjs` passes; t240 written for the screen run.
2. Plan a whole sleeve: built. One arm or leg goes to Procreate as one flat PSD at real size, every tattoo on it its own layer in place; painted layers come back as new artwork on the same skin and new drawings as new tattoos, one undo step. `sleeve-canvas-unit.mjs` passes; t241 written for the screen run.
- Not run in a browser here (no Chrome on this machine), not checked on a real Procreate file, not on the iPad.


## The sleeve canvas made to sketch on (2026-12-04, built, not live)

Jake on the arm canvas: "I want something I can easily sketch on in procreate. This looks like shit."

- What was wrong: the canvas showed the raw mesh map, so the shoulder and wrist ends were torn and ragged, odd triangles stuck out of the sides, the canvas was sized to the widest stray triangle (lots of empty paper), the 5 cm grid was heavy and dark over the skin, and the labels were small.
- Now (`sleeve-sheet.js`, pure): the map is rasterised on a 2 mm grid, the torn rows at each end are cut off (a centimetre of nearly whole rows starts and ends the limb), each side's reach is smoothed into one clean outline, and the canvas is sized to it with an inch of paper round it. Layers: Skin (flat tone, slightly darker towards the inside edges, soft edge), Grid, 1 cm (sent hidden), Guides in light blue (outline, dashed outside line, front and back lines, the elbow or knee), Ruler and labels (cm ruler down the left to millimetres, inch ruler to eighths down the right, cm across the bottom, title, Inside, Front, Outside, Back across the top, the joint named, how to read it), the tattoos and Draw new pieces here. Old files with "Guides, 5 cm grid" still come back.
- Tested: `sleeve-sheet-unit.mjs` and `sleeve-canvas-unit.mjs` pass; layer renders of the left arm and right leg checked by eye in a prototype using the real modules. t241 and t55 updated for the screen run; not yet run in a browser here (no Chrome or node_modules on this machine), not on a real Procreate file or the iPad.

## Collarbones you can shape (2026-12-10, live Dec 10; stronger top end live Dec 11)

Jake: "I have like very prominent collarbones, and I'm trying to like plan a collarbone tattoo. And the 3D model body right now is just like really not very good or accurate for planning these." He sent photos of a marker drawing over his right collarbone: a lean build, a clear bone ridge from the notch to the shoulder, a deep hollow above it near the neck, the drawing's top dipping into it.

- Built: Body > Fine-tune each part > Torso > Collarbones (`collarbone.js`, `applyBodyDetail` in `pose.js`, `clavH` in `skin.js`). The skin moves along its normals (no new vertices, anchors unchanged); 0 changes nothing, so no migration. At full on a lean body: hollow about 14 mm deep, the bone up about 2.4 mm in the mesh plus a crisp edge and a groove above it in the shading; below 0 fills the hollow in.
- Tested: `collarbone-unit.mjs` (0 identical, rest rig equals shape, only chest, neck and shoulder skin moves, left and right match, sizes, 269 of 270 pieces across the bone drawn whole against 288 of 288 on the plain body and as true to size, measurements barely move, the bone line); every other node unit test still passes; the build passes. Looked at in a software render of the real modules, the shading bump ported to the render, with a grid decal across the right collarbone.
- Not run in a browser here (no Chrome on this machine): t55 has its Show me added, t4 and t114 should be run. Not on the iPad.
- Live 2026-12-10 (ec8a803) after QA's Chrome screen checks passed on the branch.
- Stronger top end (live 2026-12-11 after QA's screen checks passed): QA saw the change at full was about 1.5% of the chest in the full-body view, too faint for very prominent collarbones. The slider now goes as before to about the middle and faster after it (`collarStrength`: 1.6 times the base sizes at full), the bone is broader and higher in the shape (about 4.8 mm up and the hollow about 19 mm deep at full on a lean body), smoothed three times, and the shading draws only the rounded bone, wider and lighter, with no groove (a groove over the deeper hollow drew a thin dark crack in the close-up render). 234 of 234 pieces across the bone drawn whole, stretch 0.53 to 1.02. Checked in close-up software renders against the earlier version, then t4, t2, t114, t55 in Chrome by QA.

## 2026-12-17 Liquify on the skin and in Clean up (built, not live)

Jake: "I need way more tools to edit and manipulate a design on the skin and also in clean up. Like full on photoshop and procreate tools. Transform and select a piece to warp with pen to move around etc". First batch of that work.

- Bend and warp has a Liquify mode: Push, Twirl right, Twirl left, Pinch, Expand and Put back, with Size and Strength. A Pencil or finger stroke on the tattoo moves the artwork under it along the skin; the ring on the skin shows the brush. Twirl, Pinch and Expand keep working while held still. Pencil pressure sets the strength. A second finger soon after takes the stroke back and turns the view. Each stroke is one undo step. Kept as optional `t.warp.l` (offsets on a 33 by 33 grid in the artwork's frame, added to the grid warp), so every export and bake carries it; no migration.
- The warp grid also comes 6 and 8 a side.
- Clean up has a Liquify tool (key Q) with the same brushes, size, Strength and Pencil pressure, each stroke one undo step, only inside a selection when there is one.
- Tests: `liquify-unit.mjs` (passes here), t360 and `cleanup-liquify.test.mjs` written, not yet run (need Chrome); t125 and t200 now count eleven Clean up tools. New to try: liquifySkin, liquifyCleanup, warpFine.
- Not checked on the iPad yet. Next batches: transform on a Clean up selection (distort, perspective, warp mesh), ellipse select and feather; then selecting part of a tattoo on the skin to move, warp or liquify on its own.

## 2026-12-17 Distort, Warp and Oval select in Clean up (built, not live)

- Move in Clean up has a Dragging switch: Move and size, Distort (four corners, perspective) and Warp (4 by 4 grid). Each point drag is one undo step, Reset shape puts the shape back, Place it draws the bent piece in and grows the picture if it reaches past the edge. Built on the Bend and warp grid maths, so nothing new is stored.
- Select has Oval beside Box and Freehand loop.
- Tests: `cleanup-select-unit.mjs` (oval mask, warped frame), `cleanup-reshape.test.mjs` (both iPad orientations). Not yet run in Chrome or checked on the iPad.
- Next: selection on the skin (lasso part of a tattoo into its own layer, then move, warp or liquify it).

## 2026-12-17 Select a piece on the skin (built, not live)

- Bend and warp has a Select mode: draw a loop round part of a tattoo on the skin and that part becomes its own planned layer in the same place, Cut it out or Copy it, one undo step, then Warp on the piece so it can be moved, bent or liquified on its own.
- `src/skin-piece.js` pure maths (loop raster, the loop read back through the warp and liquify into the artwork's own pixels, cut or copy, piece names), `skin-piece-unit.mjs` passes. Browser check `t361-lift-piece.mjs` written, waiting for the QA machine. Not checked on the iPad yet.
- No new stored fields: the piece is an ordinary tattoo, the earlier artwork an ordinary version.

## Ready for other people (2026-12-24, live)
- Male genitals off everywhere, older projects open with every tattoo in place (`genitals-default-unit`). Built and tested headless.
- Guided first open, simple screen, Privacy and your data, Links I sent, Delete my account, licences page. Built and tested headless (t368, t369, t370, `accounts-rls-unit`). Not checked on the iPad.
- First visit fixes (2026-12-24, found on inkitthrough.com, live): I already have an account opens sign in (t371); a browser that can't show 3D says so instead of staying on Loading (t372).
- An old page after an update opens itself again instead of staying on the logo (2026-12-29; built, not live): t379. Not checked on the iPad.
- Report this link on a sent copy, and phones asked before the photo tools come down (2026-12-24; live since 2026-12-27). `report-unit.mjs`, `offline-unit.mjs`, t81.
- Text that follows the device's text size, the 3D body and each move in words for a screen reader, Nudge by 1 cm, and 18 or older in the policy, terms and sign up (2026-12-28; not live until Jake says so): t377, t378, `say-unit.mjs`. Not checked with VoiceOver or a bigger text size on the iPad.
- Logo 53 in place of 45, in the app, icons, pages and the link picture (2026-12-27; live the same day): t376. Not checked on the iPad.
- Logo 45, the link picture for texts, Report a problem and the draft terms of use (2026-12-24; live since 2026-12-27): t375, t376. Not checked on the iPad.
- The plus offers Paste a picture (2026-12-24, Jake; live since 2026-12-27): it opened the iPad's own photo list straight away, and paste sat under More. Now every plus asks Photo or file, or Paste a picture. t374. Not checked on the iPad.
- Opening a project from the account (2026-12-24, Jake on inkitthrough.com with 103 tattoos: every button grey, Done too; live since 2026-12-27): one picture that stopped on the way down, or just a slow line, held the whole panel with nothing said. It showed at the new address because a project already on a device never has to come down; the same fault was in the app at both addresses. Now a screen of its own counts the pictures, Cancel and Done always work and change nothing, a picture that goes quiet for 20 seconds is asked for again (three tries), and then Try again carries on from what has come, or a copy opens on this device without the rest, not tied to the account. t373. Not checked on the iPad.
- Waiting on Jake: read the policy draft (it lists what the final version still has to say); run `supabase/setup.sql` once more so deleting an account also removes the sign-in.
- Stencil sheet for a stencil printer (2026-12-29, Jake's Phomemo): a tattoo on the printer's paper at real size beside the live body, split over sheets when too big, a size check that corrects the printer, PDF and picture. t392, `sheet-layout-unit.mjs`. The sizes it says are the lines, edge to edge, what a ruler reads on the print (t393); the tattoo's own panel still goes by the whole picture and says so. Live on Jake's yes (2026-12-30). Not tried on the iPad or on a real printer; whether the Phomemo app keeps a PDF at 100% is not confirmed.

## Match photos of me, rebuilt (2026-12-29, Jake: "Rebuild it")

- Built: one screen beside the body. Several photos fitted together to one body shape, each with its own pose and camera; circle a tattoo with a finger to put it on the body in place and at size; the same tattoo in another photo joined on; photos of only an arm or a leg from two taps; mirror photos flipped; one undo step, Cancel leaves no trace. All on the device.
- First guess fixed (2026-12-30): an arm photo with a figure tattooed on it was fitted as a whole body and the tattoo went on a foot. Now it asks. t384, `photo-kind-unit.mjs`, 153 fresh made-up photos. Not on the preview or live yet.
- Gone with the old one: automatic tattoo boxes, Front, Side and Back under the picture, the skin tone offer from a back photo (Match a photo of your skin is still in Skin tone).
- Tested: `photo-cut-unit.mjs`, t380 and t381 at both iPad orientations and a phone, `tools/lab/photo-match` for the numbers. Made-up people only. Not checked: real skin, faded or coloured ink, body hair, busy rooms, the iPad's speed and memory.
