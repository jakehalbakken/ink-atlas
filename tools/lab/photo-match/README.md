# Photo match lab (2026-12-29)

A test bench and prototype for putting someone's own tattoos on the body from photos, and for rebuilding Match photos of me. Nothing in the app imports it. Everything is synthetic: a made-up person (the app's own mesh with other settings) with six known tattoos, rendered from known cameras, so every pixel's true place on the skin is known. No photo of a real person is used or kept here.

Run from a scratch folder outside the repo, with the scripts copied or called by path (output goes to `out/`, `ring/` and so on in the folder you are in). Needs Node and, for the pose and person finders, Python with mediapipe, opencv, numpy and pillow.

- `gen.mjs` renders the photos (`PERSON`, `COND` = plain, close, turned, clothes, `RING=1` for seven close photos round a forearm, `FADE`, `SHADOW`, `HAIR`, `OUT`). `detect.py <folder>` runs the app's own pose model on them; `person.py` the person outline.
- `eval.mjs` today's Your tattoos from a photo against the truth, and the posed body from `photo-pose.js`.
- `solve.mjs` the prototype: one body shape shared by all the photos, with a pose and a camera for each, fitted to the joints and the whole outline. `fit-many.mjs` runs it on the photo set, `body-shape.mjs` compares it with today's Match photos for tape measurements, `one-drag.mjs` pins tattoos the person has put right, `arm-only.mjs` a photo of only an arm with the elbow and wrist marked.
- `unroll.mjs` then `stitch.py`: seven photos of a band laid flat through the fitted body, lined up with each other and joined.
- `find-ink.mjs` how many tattoos today's finder sees.

Results on 2026-12-29 (average tape error over ten measurements, three people, four conditions, front, side and back photos): the untouched standard body 2.8 cm, today's Match photos 7.2 cm (worse than untouched in 10 of 12), the prototype 2.1 cm (better than untouched in 10 of 12). Loose clothes are still the weak case. The band joined to 1.5 mm in the middle (clean outline) and 2.2 mm (the device's own outline) after one drag of the whole band; with faded ink one join in seven went wrong, so each join needs a look and a drag. A photo of only an arm: the pose finder found no person in 6 of 7, and the arm's turn about its own line can't be told from its outline, so the person has to set it.

Not tested: real skin, real tattoos, hair, tan lines, a curved mirror, a phone's own lens correction, speed on an iPad.
