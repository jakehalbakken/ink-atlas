# Try designs, and making new ones with AI

Jake, 2026-12-31: he wants ChatGPT-quality ideas made on the body in the app, aware of what is around them, "and see what that would look like". He had ChatGPT build a first version of the screen as a kit, and asked for it to be merged with "the comparison experience, remix controls and favorites" kept, and shown to him "before deploying or enabling paid generation".

**Status:** built and checked headless on the branch only. Not on the preview, not live, not tried on a real iPad. Making new designs is off: no key, no account, no paid call anywhere.

## What it does

Add tattoo > Try designs here > paint the spot > Try designs. A full-screen studio opens on that patch of skin.

- **Skin / On you / On white, and up to two photos.** Skin is the flat patch at real size with the tattoos already there. On you is the real 3D body with the design laid on it for one picture. A photo takes two taps to mark the spot and is only ever in memory.
- **Fits the space.** A design opens as big as the painted spot allows, clear of the tattoos already there (a fine line tattoo counts as a whole shape). One finger moves it, two size and turn it. Ink is always cut to the painted skin and never drawn over ink already there; more than about 1% cut is said, and asked about before adding.
- **Compare.** Hold one as A, pick or remix another as B, flip or see both, tap the one you like.
- **Remix.** Redraw the rays (six ways) and change the ink (five ways) without touching the original. Only the samples have separate rays; imported and made designs get the ink changes.
- **Favorites**, a flash sheet of them, and Import designs (up to 12 pictures).
- **Ideas.** With making off: it writes a brief to copy with the picture into any image maker, and Import brings the result back. With it on: words, how many, the price first, then a second tap on a button with the price.
- **Add to plan** puts it on as one planned tattoo, one undo step. Leaving changes nothing.

## Files

| File | What it is | From |
| --- | --- | --- |
| `src/idea-studio.js` | the studio: views, compare, remix, favorites, ideas, adding | the kit's, rewritten on the app's controls |
| `src/idea-layout.js` | its styles and markup | new |
| `src/idea-render.js`, `src/idea-mix.js` | paper taken away, ink laid in a mask; rays and inks | the kit, unchanged |
| `src/idea-samples.js` | 36 prism designs to try a spot with, about 600 KB, loaded only when the studio opens | the kit, unchanged |
| `src/idea-fit.js` | where a design starts, and room round ink already there (pure) | new |
| `src/idea-keep.js` | what is kept on the device | new |
| `src/idea-provider.js` | where new designs come from: off, stand-ins, or a server | new |
| `server/ideas/generator.mjs` | the paid call, for a server only, never bundled | the kit, one line on matching nearby tattoos |

In `app.js`: `startPaint(true)`, `makeDrawGuide(true)` (guide, mask, the ink there, width), `drawingSpot`, `ideaOnBody`, and `bringBackNewDrawing` with a name.

**Storage:** hearts (24 at most) and imported or made artwork (24, hearted ones never dropped) in their own IndexedDB `ink-atlas-ideas`. Never in the project, a backup or the account. No change to saves, no migration.

## Trying the whole path with no cost

`VITE_IDEAS_PRACTICE=1 npm run build`, or `localStorage['ia-ideas-practice'] = '1'` on one device: Ideas shows the price step and returns sample designs named Stand-in. Nothing is sent and the words are not followed, so it says nothing about how good the AI's drawings are.

## Turning on the real thing (needs Jake's yes to the cost first)

1. An account with an image maker, with a card on it and a monthly limit. Only Jake can open and pay for it.
2. A server that holds the key: signed-in people only, a price quote it keeps, a hard limit per person and per month, one paid call per quote. `createGenerator` in `server/ideas/generator.mjs` does the call itself and refuses to run without an `authorize` that says yes to that exact batch. The server round it is not written.
3. `ideaProvider()` returns `serverProvider(call)`, and the privacy policy says what is sent.

**What is sent:** the words; the design on screen if Start from this design is ticked; a flat picture of that patch of skin and its ink, with the shape of the open space, if Match the tattoos around it is ticked (off by default). Never photos, a name or the rest of the body.

**Cost, from the price list on 2026-12-31 (an estimate, not measured here):** about 26 to 42 cents for four designs at high quality.

**Not known yet:** how well it matches nearby tattoos. That needs real runs. The mask only guides the drawing; what keeps ink off other tattoos is the app's own cut. A batch may take a minute or two, and the call gives up at 150 seconds.

## What was changed from the kit, and why

- It ran in its own shadow page, which the app's Pencil tap fix and touch sliders can't reach, and used the browser's own sliders, which shift the screen on the iPad. It now uses the app's controls, light and dark, and text size.
- Taking a heart off while looking at Favorites threw an error and left the heart on.
- Favorites and new designs were lost when the studio closed, paid ones too. They are kept.
- Browser question boxes became questions in the screen; messages were hidden behind it and now show in it.
- A design often opened partly cut off or tangled in a tattoo beside it.
- Added: both side by side, On you, tap to pick, errors in plain words.

## Checks

`idea-fit-unit`, `idea-keep-unit`, `server/ideas/generator.test.mjs` (`node --test`), and `t395-try-designs` (`PART=flow`, `ideas` or `fit`).
