# Editor: English only, new Animation panel, 4,331 text templates (Dec 25 2026, owner 10:35 + 10:36)

## What changed
- All words of the editor (/edit) are English. New text starts with "Enter text". Only the words INSIDE Bangla templates, Bangla stickers search words and Bangla font samples stay Bangla.
- Animation panel for videos / photos: `js/animpanel.js` + `css/animpanel.css`. Laid out like CapCut 10 on the owner's PC (looked at with his permission): In · Out (Trending, Basic, Light, Glitch, Mask) · Combo (Trending, Basic, 3D, Cam Motion), search, ★, 4 square tiles a row, Duration. 463 animations.
- `js/vanim.js` = our own steps (cut, bend, mask, light, 3D), `js/vanimdata.js` = names, groups, which steps. Nothing copied from CapCut: only names and order of the groups; code and pictures are ours. Tile picture = his train (`img/models/train.jpg`).
- `render.js` drawMedia: a clip with a new animation (ids vi: / vo: / vc:) is painted still on its own canvas, then drawVA. Old animation ids of saved projects still work (animlib.js). Text / sticker animations unchanged.
- Text templates: `js/tpldraw.js` (52 layouts × 24 colour sets × 36 font pairs, words arrive one by one, readable-colour check), `js/tplwords.js` (12 Bangla sections, words for 37 English sections). `it.tp` on a text. One line in the text box = one row of the template.

## Research
Ready packs found (After Effects / Premiere title packs, Lottie) do not open in a browser editor or do not say they may be given out inside another editor, so ours are made here.

## Test
/tmp scripts: every animation drawn at two moments, no error; phone + PC panel; export 1080p with Tesseract in, TV Off out and a Bangla template; no Bangla in any panel. Not tested: a real weak phone.

## Undo
Revert the commit. Security: no new address, no new data sent; CSP unchanged. Store update: none (web page).
