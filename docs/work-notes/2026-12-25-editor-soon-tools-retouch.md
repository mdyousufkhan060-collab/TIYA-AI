# Dec 25 2026 — Editor: the SOON tools and the whole Retouch (owner 13:00 and 13:16)

## Where
Tap a clip. Phone: Retouch → Face · Body · Hair. PC: right side › Video › Retouch. The other tools are in the bar and in Video › Basic / Speed.

## Files (public/edit/js)
- facefx.js (478 face points, shapes, makeup, skin, hair), posefx.js (33 body points), vfx.js (bend + light on the graphics chip), retouchpanel.js, retouchstage.js (fingers on the preview), retouchdata.js (all styles, looks, colours).
- heal.js (AI remove), clipmove.js (AI movement, camera tracking, flicker, follow), track.js (follow a point, measure light), slowmo.js (smooth slow-mo), panelmore.js (their rows).
- img/retouch/*.jpg: 126 tile pictures, the owner's own characters with the real effect, made by this same engine.
- vendor/face, vendor/pose: Google MediaPipe (Apache-2.0). face/*_wasm_bin.js was changed in three small functions so it needs no "new Function": the page's safety rule (CSP) stays as it was. Never replace them with the originals.

## Data on a clip
vis: { who, style, skin, face, mk, man, body, bman, hair, light, rm, off } · cmv · cam · flk · gr.hq · slowm (o = the first file). On a text / sticker / overlay: trk. Old retouch / smooth / white are read and moved to skin when the panel opens.

## Tested
Real photos of 20 people (one and two faces, side view, dark and light skin), 18 body cases, all 126 tiles, phone and PC, light and dark, undo, save + reopen, no Bangla in the panels.
Follow a point: 3.3 px off on average on a 720 px video. Flicker: 14.7 → 0.4. Finished video = preview (about 1 of 255). Smooth slow-mo keeps length and sound.
Not tested: a real phone (speed), long real videos of people.

## Still SOON
AI video, AI expand, AI remix, AI extend, lip sync, eye contact, AI avatar, generate media, AI text FX, speech to song: they need a paid AI service. New hair styles from words (only colours now).
Undo: revert the two commits.
