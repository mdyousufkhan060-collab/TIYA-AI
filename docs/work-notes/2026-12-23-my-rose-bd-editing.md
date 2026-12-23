# MY ROSE BD Editing — free video & photo editor (phase 1) · Dec 23 2026

**Where:** https://myrosebd.com/edit (phone + PC, installable as an app "ROSE Edit").
**What:** CapCut-style editor in our own design. Everything runs on the user's device; no upload, no server cost.

## Files (all new, one job per file) — `public/edit/`
- `index.html` home (banner, NEW VIDEO / EDIT PHOTO, recent, tools grid, tabs EDIT·TEMPLATES·AI·LIBRARY·ME) + editor shell
- `css/edit.css` square design, light/dark, phone bottom-sheet / PC 3 columns
- `js/app.js` home, tabs, menu, templates, AI list, projects, theme, install, phone back button
- `js/editor.js` editor glue: toolbar, drag/pinch texts & overlays on preview, export window
- `js/tools.js` every tool + panels (split, speed, volume, adjust, filters, effects, animation, transform, crop, opacity, mask, transition, duplicate, replace, freeze, reverse, extract audio, move, layers, text edit/style/font/size, stickers, audio/record/sfx, beats, ratio, background)
- `js/timeline.js` timeline (center playhead, trim handles, move, pinch zoom, transition buttons)
- `js/player.js` live preview with sound
- `js/render.js` draws one frame (shared by preview and export): filters, effects, transitions, masks, texts, mark
- `js/export.js` WebCodecs H.264 + AAC/Opus export, 480p–4K, 24–60 fps; photo export JPG/PNG
- `js/mp4.js` our own MP4 writer (no CDN)
- `js/audiomix.js` OfflineAudioContext mix + beat finder
- `js/endcard.js` 1.5 s MY ROSE BD ending banner, random message + light/dark each export
- `js/sfx.js` free sound effects generated on device
- `js/store.js` project data, undo/redo, IndexedDB save (projects + media stay on the device)
- `vercel.json`: 2 rewrites `/edit`, `/edit/` → `/edit/index.html`

## States
- Working: all tools above. Ending banner + small mark ON by default (user can switch off in Export).
- NEXT (grey, toast): Captions, Auto cut, Text to voice, Translate, Remove BG, Retouch, Stabilize, Auto reframe, Reduce noise, Isolate voice, Enhance voice, Audio effects, Motion blur.
- SOON (grey): AI video, AI expand, AI remix, AI extend, Lip sync, Eye contact, Relight, AI quality, AI remove, Camera tracking.

## Security
- No backend, no Supabase tables, no keys. Files only in the user's browser (IndexedDB). Nothing to read/change for others.

## Test
- Local Chrome (Playwright): 2 clips + text + slide transition + filter + effect → 720p MP4 10.0 s (5+4−0.5+1.5 end), ffmpeg decodes OK.
- PC: sticker, image overlay, sfx, speed 2x, split, freeze, reverse, undo/redo, dark mode, 480p export, project reopen, photo JPG export.
- Needs Chrome/Edge (WebCodecs). Other browsers get a message.

## Undo
- Delete `public/edit/` and the two `/edit` rewrites in `vercel.json`.

## Update 2 (Dec 23, 20:50) — CapCut phone layout + panels (from owner's screen recording)
- Main bar / clip bar in CapCut order; Mute clip + Cover; "+ Add audio / + Add text" rows; resolution chip; full screen; Library list.
- `js/strip.js`: real picture strip in the timeline (no black thumbnails on phones).
- Panels like CapCut: category tabs + "Apply to all" + 4-column tiles with None first.
  - Filters | Adjust in one panel; 30 filters in Featured, Life, Portrait, Landscape, Retro, Mono, Movies, Night, Food.
  - Effects: 23 in Basic, Light, Party (snow, hearts, confetti, stars), Glitch (glitch, RGB split, VHS), Retro, Blur.
  - Transitions: 20 in Basic, Slide, Zoom, Mask (wipe, circle, diamond, heart, blinds), Glitch.
  - Animations: In | Out | Combo (loop: rock, bounce, breathe, swing, float, wobble).
  - Text: one panel with tabs Edit, Style, Fonts, Size, Animations. Stickers: 9 categories.

## Update 3 (Dec 23, 21:20)
- Home: CapCut-like full banner; New video / Edit photo float over it as round frosted cards (owner asked round shape here); line icons, no tags.
- Editor bottom bar: `js/icons.js` thin line icons for every tool, grey back block on the left, bigger labels.
- Reduce noise WORKS (one tap ON/OFF, green ON tag): `js/denoise.js` spectral subtraction on the device → cleaned WAV kept with the project (`it.cleanMedia`); preview plays the cleaned sound (`player.js`), export uses it (`audiomix.js`).

## Update 4 — All tools page
- `public/edit/js/app.js` (ALL sections, openAllTools/closeAllTools), `index.html` (#alltools), `css/edit.css`. Home → "All tools (30)". Working items run; NEXT/SOON show a message. ✕ and phone back close it.

## Update 5 — Text bar + ready text designs (name plates)
- New file `public/edit/js/textplates.js`: TEXT_TEMPLATES (6 groups, 23 designs: Name plate, Offer, Social, News, Islamic, Title) + `drawPlate` / `drawSub`.
- `render.js` drawText: draws the plate + second line (`sub`), glow, letter spacing (export uses the same code).
- `tools.js`: Text button opens its own bar (Add text, Text template, Auto captions NEXT, Stickers, Draw NEXT, AI text FX SOON); text panel gets Templates and Effects tabs; new text/sticker moves the playhead so it shows at once.
- `editor.js`: Back also leaves the Text bar. `icons.js`: 4 new icons.
- Test: Text → Text template → pick → shows on the video; 5 designs together, no page errors.
- Undo: revert commit 24db313.

## Update 6 — full button check (phone + PC)
- Automated sweep (/tmp/edtest/sweep.py): every tool on nothing-selected, Text bar, clip, overlay, text, sticker, audio; every button and slider inside each opened panel; header buttons. Phone 123 tools, PC 135: 0 errors, every working tool reacts; NEXT/SOON ones show their message.
- Fix: on PC the Text button showed nothing (the Text bar only drew on phone). `editor.js` drawTools now shows Back + Text bar on PC too.
- Export with a text design checked (480p MP4, plate visible).

## Update 7 — sound cleaning made stronger; Isolate voice + Enhance voice working
- New file `public/edit/js/voicedsp.js` (pure maths, testable in node): FFT 2048 with 75% overlap, sqrt-Hann, noise learned all the time (minimum tracking + quiet-part guess), decision-directed Wiener gain with floor, smoothing over frequency and time, low-cut for hum/rumble. Modes: noise / isolate (voice gate, high cut, voice-only) / enhance (EQ: less mud, more presence, air + compressor + loudness).
- `denoise.js` now only caches results per media and mode (`m.cleanIds[mode]`); `cleanMediaFor(mid, onStep, mode)`.
- `tools.js`: one `voiceMode()` for Reduce noise / Isolate voice / Enhance voice (tap = on, same tap = off, other = switch; ON tag on the active one); clip, overlay and audio bars. `app.js`: both added to All tools.
- Test (synthetic speech + fan/hum/hiss, 48 kHz): old Reduce noise: noise between words −13 dB, voice dropped to 57%; new: −18 dB, voice kept at 93%. Enhance export: voice ~2× louder, noise between words ~17 dB lower relative to voice.
- Undo: revert this commit (player/audiomix unchanged; `it.voiceMode` is extra).

## Update 8 — new logo (owner chose option C: rose + cut timeline stem)
- New `img/logo-c-black.png`, `img/logo-c-white.png` (header/drawer, swap with light/dark in app.js); `icon-512.png`, `icon-512-dark.png`, `icon-192.png`, `apple-180.png` redrawn with logo C (app icon, install icon, og image). Banner, end card and small mark keep the MY ROSE BD rose.
- Phone sweep after Update 7 + 8: 135 tools, 0 errors.

## Update 9 — Filters panel like CapCut + export sheet from the top
- New `js/filterpanel.js`: header tabs Filters · Adjust · Video quality; Filters = search, ★ saved (localStorage `mrbd-fav-filters`), 14 categories, Strength, 4 tall tiles of the clip's own frame at the playhead, Apply to all; Adjust = Smart (Auto adjust, Color match SOON) | Customize (9 round icons, one slider); Video quality = Reduce image noise (works), Auto adjust, Stabilize NEXT, Optical flow / Super resolution SOON. Clip bar "Video quality" now opens this tab.
- `render.js`: 70 filters (old keys kept), optional colour layer `t`/`m` per filter; new adjust keys dn, sharp, hl, fade.
- New `js/exportsheet.js`: "1080p ▾" / EXPORT slide a sheet down from the top: Resolution, Frame rate, Bitrate step sliders, Ending banner, Small mark, estimated size; Photo tab when it is a photo. Phone back closes it. `export.js` takes `opts.bitrate` (Mbps).
- Tested phone light/dark + PC, export 480p at 5 Mbps OK, no errors.

## Update 10 — moving previews with our demo girl + auto-play of the changed part
- New `img/demo-girl.svg` (original drawing: girl in pink blazer, rose hair clip) and `js/demos.js` (pure CSS loops): transitionDemo (A pink → B blue), animDemo (in/out/combo; text shows "Hello"), effectDemo (zoom, shake, flash, glow, snow, hearts, confetti, glitch, VHS, old film, cinema bars …).
- `tools.js` catTiles gets `demo` (tile picture) and `preview` (after a pick): previewPart(t0, len) seeks and plays only that part, then pauses — transitions (around the cut), effects (clip start), In (start), Out (end), Combo.
- Phone sweep 135 tools, 0 errors.

## Update 11 — EXPORT starts at once, full-screen "Exporting…" page like CapCut
- EXPORT on top now exports straight away with the chosen settings (`quickExport` in editor.js); "1080p ▾" still opens the settings sheet; a photo project still opens the sheet (JPG/PNG).
- New `js/exportscreen.js`: full screen — ‹ (tap twice = cancel; phone back = same), "Exporting in 1080p…", video picture with red progress line on top and big % (one decimal), step text. Light/dark follow the theme.
- Tested: progress shows, double back cancels and stays in the editor, export again finishes.

## Update 12 — 1000 animations, section by section
- New `js/animlib.js`: In 350 (Slide, Glide, Zoom, Zoom slide, Rotate, Roll, Flip, Blur, Pop, Tilt, Shake, Drop, Fade, Swirl) + Out 350 (same moves leaving) + Combo 200 (Swing, Move, Pulse, Spin, Mix of two loops) + Text 100 (Letters / Words, letter by letter with Bangla-safe grapheme split). Built from motion parts (direction, zoom, turn, flip, squash, tilt, blur, shake) × 8 speed curves.
- `render.js`: animState uses the library (old 10/10/6 kept as "Basic"); new state fields sx, sy, skew, blur applied to clips and texts; per-letter / per-word drawing in drawText.
- `demos.js`: libDemo + startLibDemos — tiles move with the same maths (Web Animations), only while visible on screen.
- `tools.js`: one `animTabs()` (In · Out · Combo, sections) for clips, overlays, texts (Text → Animations) and stickers; picking plays that part on the preview.
- Tested: Flip/Mix/Letters picks, Bangla letters fall one by one, export OK; phone sweep 135 tools, 0 errors.

## Update 13 — 11,136 filters for each kind of video, demo girl on every filter tile
- New `js/filtergen.js`: 24 kinds of video (Portrait, Beauty, Selfie, Food, Travel, Nature, Sunset, Night, Wedding, Islamic, Shop, Vlog, Cinematic, Moody, Retro, Film, B&W, Anime, Party, Sports, Seasons, Kids, News, Mobile) × looks × 8 tones × 12 colours = 11,136 (+70 classic). Id "g:s:l:t:c" rebuilt on the fly.
- Beauty glow (`gl`, ✨: smooth fair skin) and Portrait blur (`pb`, ◎: soft background around the middle) in `render.js`, made from one quarter-size blurred copy (export only ~20% slower).
- `filterpanel.js`: tabs Featured + 24 kinds + classic tabs; tiles show the demo girl outside (sky/sun/grass); 48 tiles at a time, more load on scroll; search covers all.
- Note: real background blur that finds the person needs a person-finding model (later, with Remove BG).
