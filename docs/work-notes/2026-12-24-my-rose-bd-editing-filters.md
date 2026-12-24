# MY ROSE BD Editing — Filters like CapCut (Dec 24 2026)
- Tabs in CapCut's order: Featured, Christmas, New Year, NEW, Hits, Life, Landscape, Portrait, Winter Day, Mono, Movies, Retro, Tools, Alternative, Night, Cool Filter, Warm Filter, Food, Photo Booth, CCD, Pet, Nature, then Beauty, Selfie, Wedding, Islamic, Shop, Party, Sports, News, Film, Creamy, Seasons (`filterpanel.js` TABS).
- Tiles show sample photos (AI-made in Canva, no real people): `img/model-w.jpg`, `img/model-m.jpg` (every 3rd tile). Name band colour comes from the filter's colour. Short pretty names (`filtergen.js` niceName, e.g. "Soft Luxury", "Pearly White 2").
- Category row stays on top while scrolling. Tap a tile = applied to the clip at once; Strength slider per clip.
- Note: Canva credit ran out after 2 photos — food / landscape / night / winter / pet photos can be added later the same way.
- Deploy note: Vercel missed the 720f1b7 push; always check the live file after pushing.
- (08:20) Logo C redrawn bigger: rose cropped to its edges so it fills the logo; header logo 38px, home 58px, editor 36px; app icons redrawn.
- (08:35) Home like CapCut: top bar removed (logo stays in bottom tabs / Me), banner fills the top with a round ☀ button on it; banner text laid out in a column so long lines no longer hit the button. All home tools, All tools, bottom tabs and ☀ checked on phone and PC: 0 errors.

## (09:00-10:00) The NEXT tools made working
- Remove BG + Background blur (real, follows the person): `js/vision.js` (MediaPipe Selfie Segmentation, Apache-2.0, self-hosted in `public/edit/vendor/selfie/`, ~12 MB, loaded only when first used), panels in `js/visiontools.js`. Preview processes in the background (`player.js` kickVision), export waits per frame (`export.js`).
- Retouch: skin areas (YCbCr) inside the person → smooth + fair; sliders Smooth / Fair.
- Auto reframe: new size chips + "Follow the person" (mask centre, smoothed) → `render.js` shifts the cover crop.
- Audio effects (voice changer, 12): `js/audiofx.js` (pitch shift without length change, echo, hall, telephone, radio, megaphone, underwater, vibrato, robot, monster, sweet) — uses the same "clean sound" slot as Reduce noise.
- Auto cut (remove silences): `js/autocut.js` — splits clips into talking parts; toast shows seconds removed; Undo restores.
- Draw: `js/draw.js` — pen, marker, neon, eraser, 10 colours, size, undo, clear → full-frame picture overlay at the playhead.
- Motion blur: clip setting `mblur` + `mblurAng` in `render.js`.
- Stabilize: `js/stabilize.js` — block matching at 10 fps on a small grey copy, smoothed path, inverse shift with 8% zoom.
- Auto captions + Text to voice: `js/aikey.js` — the user's own Gemini key from ROSE (`localStorage tiya_settings_v1.apiKey`), no MY ROSE BD cost; if missing, a "ROSE-এ key বসান" button. Tested with a mocked Gemini reply only (sandbox has no internet) — needs one real test.
- Still SOON (need big AI servers): AI video, AI expand, AI remix, AI extend, Lip sync, Eye contact, Relight, AI remove, Camera tracking, Generate media, AI avatar, AI text FX, Optical flow, Super resolution, Color match.

## (09:55) Ending block on the timeline + phone vibration (owner, CapCut screenshot)
- NEW js/ending.js: the 1.5 s MY ROSE BD ending (P.endBanner, added at export by endcard.js) shows as an "Ending" block
  after the last clip. Tap → only "Delete" → P.endBanner = false (toast); Undo brings it back. The export-sheet switch is the same flag.
  The small "Made with MY ROSE BD Editing" mark (P.mark) stays as before.
- Vibration: navigator.vibrate — 6 ms on every touch of a button/tile/block, 12 ms when the playhead passes a clip edge while scrolling.
- Wiring: timeline.js (import, edgeTick in scroll, endingBlock after last clip, ＋ moves after it, bindEnding), tools.js (ENDING_TOOLS in toolsFor, ENDING_ACTIONS), css (.endblk).
- Test /tmp/edtest/end.py: block shows, Delete removes, undo restores, 0 errors. Undo: remove the wiring lines + ending.js.

## (10:10) Owner's two people on every preview tile
- Owner sent 2 pictures (man in black hoodie + sunglasses, woman in black shirt). Cut out once here (MediaPipe mask
  + grabCut + edge clean-up), crops avoid the app-ad UI in his pictures.
- NEW img/models/: w-*.jpg / m-*.jpg (360×478) on 6 backgrounds (day, warm, night, studio, cool, festive) and
  w-cut.png / m-cut.png (transparent, 210 px) for the moving demos.
- NEW js/models.js: modelPic(section, man) picks the background by filter section; WOMAN_CUT / MAN_CUT.
- filterpanel.js: tiles alternate woman / man with the section's background (old model-w/m.jpg no longer used).
- demos.js: transitions = woman → man; animations / effects = woman (old demo-girl.svg no longer used).
- Old files kept on disk, unused. Test /tmp/edtest/mdl.py, mdl2.py: Filters, Night section, Transition, Animations — 0 errors.

## (10:30) Filters arranged exactly like CapCut (owner: "হুবহু ক্যাপকাটের মতো")
- Read CapCut desktop (owner's laptop, Filters panel) section by section: the 32 sections in CapCut's order
  (Featured, Christmas, New Year, NEW, Hits, Life, Landscape, Portrait, Winter Day, Mono, Movies, Retro, Tools,
  Alternative, Night, Cool Filter, Warm Filter, Food, Photo Booth, CCD, Pet, Natural, Creamy, Digital, Mobile, Film,
  Sundown, Beach, Action, Early 2000s, Finish, Flash) and 871 filter names (Featured / NEW read in full, others the first ~18).
- NEW js/ccfilters.js: CC_CATS (sections + names), ccFilter("c:<s>:<f>") builds our own colour recipe from the words
  in the name (warm/amber/honey → warm layer, blue/winter/cool → cool, B&W/mono → grey, film/vintage → faded, soft/
  dream → soft + glow, dark/moody → deep, bokeh/portrait → background blur, HD/4K → crisp ...) + a small steady
  difference per name. render.js getFilter also reads c: ids, so preview and export use the same look.
- filterpanel.js: tabs = CapCut's 32 (CapCut names first, then our related looks), then our extras (Beauty, Selfie,
  Wedding, Islamic, Shop, Party, Sports, News, Seasons). Search also finds CapCut names.
- models.js: Landscape, Winter Day, Night, Food, Pet, Beach, Sundown tiles show a matching picture with no person
  (img/models/s-*.jpg, drawn here); all other sections show the owner's two people.
- The names list is kept in docs/capcut-filter-names.txt. Test /tmp/edtest/cc.py: tabs, Landscape, Food, apply — 0 errors.

## (11:10) The rest of CapCut's filter names
- Read every section to the end on the owner's laptop. CC_CATS now holds 2,443 names (Hits 108, Life 171, Landscape 156,
  Portrait 162, Mono 106, Movies 166, Retro 160, Alternative 170 ... Flash 25). New names were added at the END of each
  section, so ids already used in saved projects (c:<s>:<f>) still point to the same filter.
- (11:55) Filter tiles: owner's 21 photos (img/models/p/01-22.jpg, 05 was a duplicate) mixed with his two people (every 4th tile); each section has its own photo set (models.js SETS/SCENE), filterpanel passes the tile number.
- (12:05) Owner swapped his two people: new young woman (blue-wall photo) + red T-shirt boy replace the hoodie man / black-shirt woman everywhere (w-/m-<bg>.jpg on filter tiles, w-cut/m-cut.png on transitions & animations). Cut with selfie segmentation + grabCut, blue spill removed (/tmp/cut pipeline).

## Effects like CapCut (Dec 24 2026 12:10 owner)
- Read every CapCut desktop effect on the owner's laptop: Video effects 25 sections + Body effects 17 sections = 3,885 names
  (docs/capcut-effect-names.txt; Hits vs NEW split is approximate — CapCut shows them in one stream).
- js/ccfxdata.js (names), js/ccfx.js (id x:<sec>:<i> → recipe: base effect from words in the name + colour layer + extra
  particles + small colour change; fxExtra draws the extra), js/effectpanel.js (panel: Video effects · Body effects tabs,
  🔍 · ☆ · sections, photo tiles, Apply to all). render.js: 3 small lines (fxRecipe/filter/fxExtra). tools.js: effects() →
  effectPanel. css/edit.css: .fx-* tile styles (picked tile moves like its effect). New photos img/models/p/23-31.
- Honest limit: CapCut's real effect files can't be copied; looks are ours. Body effects don't cut the person out yet.
- Undo: tools.js effects() back to catTiles(EFFECT_CATS…); remove the 3 render.js lines.
- (12:55) Check of ALL 3,885: every effect runs (0 errors), every one changes the picture, colour-only ones got gentle movement (fxMove) and a breathing colour layer; 'Negative/Invert' names really invert. Remaining 'still at 2 sample times' = 17 B&W-flash effects, which do flash every 0.5 s.

## Stickers: 15,516 free stickers with search (Dec 24 2026 13:00 owner)
- Sets (all free for apps; credit line at the bottom of the panel): Microsoft Fluent Emoji 3D 3,375 + Flat 3,259 (MIT),
  Twemoji 3,720 (CC BY 4.0), OpenMoji 4,283 (CC BY-SA 4.0), Google Noto animated 879 (Lottie, CC BY 4.0).
  CapCut's own stickers were NOT taken (theirs).
- Pictures load from jsDelivr (pinned versions, CORS ok → export works); names/tags list public/edit/data/stickers.json
  (emojibase + OpenMoji names). Animated ones play with vendor/lottie_canvas.min.js (MIT), frame = video time.
- Files: js/stickerpanel.js (search bar always on top, English + Bangla words, ☆, 3D/Flat/Twitter/OpenMoji, 18 sections),
  js/stickerimg.js (draws picture/Lottie stickers). Wiring: render.js drawText 1 line; tools.js stickers() → stickerPanel
  (old emoji list kept as stickersOld); timeline label shows ★ name. css .stk-*.
- Tested with local copies: panel, Bangla search "ফুল" → 13, Animated 879, 3D + animated drawn on canvas, canvas not tainted.

## PRO motion stickers (Dec 24 2026)
- What: Stickers panel now opens on "PRO Motion" (own tab beside "Emoji & icons"): 56 professional moving stickers in 6 sections
  (Social buttons with real company logos + click cursor, Callouts & arrows, Sale & shop, Titles/lower thirds, Widgets, FX).
  Drawn in code (public/edit/js/prosticker.js), so sharp at any size; text and colour change with ✎ Edit.
- Files: prosticker.js (new), stickerpanel.js (PRO tab, proEdit), stickerimg.js (stkImg export), render.js (1 line), tools.js (pedit), css/edit.css.
- Item fields: kind 'sticker', pro '<id>', text, pcol. Search finds PRO stickers too (English + Bangla words).
- Test: open Stickers → PRO Motion → tap a tile → plays on video; ✎ Edit changes text/colour; export matches preview.
- Undo: revert this commit.

## CapCut Transitions (Dec 24 2026)
- What: the Transition panel is now CapCut's full list: 16 sections in CapCut's order (Trending, New Year, Classic, NEW, Hits,
  Ducky (= B.Duck, renamed: licensed character), Overlay, Light, Camera, 3D, Blur, Basic, Slide, Glitch, Distortion, Mask),
  2,687 names copied from CapCut on the owner's laptop (docs/capcut-transition-names.txt). Tiles = his photos → his two people,
  they play the move on tap. Search, ☆ saved, Length 0.1–3 s, Apply to all.
- Looks: CapCut's files can't be copied, so each name runs our own look picked from its words + section (cctrans.js): 34 kinds
  (slide, whip, zoom, spin, flip, cube, photo card, wipe, ink/burn reveal, circle/heart/star/diamond/hex iris, clock, blinds,
  split, tiles, shatter, RGB glitch, pixel, blur, swirl, wave, flash, shake, fold, dips …) + extras (snow, confetti, hearts,
  sparkle, fire, light leak, scanlines, flash, smoke, film) and colour tints from the name.
- Files: js/cctransdata.js, js/cctrans.js, js/transpanel.js (new); render.js (default case of the transition switch),
  tools.js (transitionPanel → ccTransitionPanel), css/edit.css (.tr-*), index.html css ?v=tr1.
- Id: clip.trans.type = 't:<section>:<index>'. Old keys (fade, slideL …) still work.
- Test: all 2,687 drawn at p = 0.5 and 1 → 0 errors, all end on the next clip.
- Undo: revert this commit.

## CapCut-style Text effects + Text template (Dec 24 2026)
- Looked at CapCut › Text on the owner's laptop: Text effects (22 sections) and Text template (37 sections). CapCut shows them
  as pictures without names and its files can't be copied, so all looks are our own, made in code.
- Text effects: 22 sections × 40 word-art looks = 880 (js/textfx.js): fill colour/gradient, 1–2 outlines, glow, 3D depth,
  box, texture (stripes/candy/dots/check/knit/noise), decorations (snow cap, holly, lights, sparkles, flames, hearts, drips, confetti).
  Item field it.wa; render.js drawText calls drawWA() per line / per letter (preview = export).
- Text template: 37 sections × 15 = 555 designs (js/texttpldata.js words, js/textfxpanel.js ttTemplate): own words (Bangla+English)
  × word art or plates (box, tag, banner, lower, bubble, news, outline, underline).
- Panel js/textfxpanel.js: tabs Text effects · Text template, sections row, picture tiles (auto-fitted). Where: Text group ›
  ✦ Text effects / ▤ Text template, and selected text › ✦ Effects. Tap effect = selected text gets it (or a new text is added).
- Ready styles / Text colour / Outline in the old Text panel remove the word art (so they still work).
- Undo: revert this commit.
- Dec 24 2026 (owner "ক্যাপ কার্ড এর মত প্রফেশনাল"): new first section **PRO** in Text effects — 40 hand-made looks: chrome 3D,
  luxury gold, neon tubes, fire, frozen, RGB split, moving glitch, moving holographic, retro 80s, long shadows, gradient outline,
  comic pop, labels, cinema subtitle, emboss, thumbnail styles … New drawWA fields: hl gloss, is bevel, ls long shadow,
  sp offset copies, gs gradient outline, hg moving rainbow, gt glitch, dsh soft drop shadow (textfx.js).

## PRO Text Animations (Dec 24 2026)
- What: 95 PRO text animations in the Animations panel (text items): 54 entrances (Out = same backwards), 17 attention loops (Combo, with Speed slider), 24 letter/word/line presets (typewriter + cursor, wave, mask reveals, scramble, glitch, neon, gradient, rainbow, highlight…). Styles of Animate.css, Animista, AnimXYZ, Colorion, Webflow — rebuilt as our own canvas maths, no CSS copied.
- Files: new js/textanimpro.js (presets, ids `p:`), new js/tapdemo.js (moving tiles drawn by the real drawText; still under reduced-motion / weak phones), new tests/textanim-check.html. Small wiring: render.js (animState tries tapState/tapLoop first; letterSpacing adds a.track; per-part loop supports PRO mode/line mask/txt/col/glow/cursor + grapheme split for Bangla), tools.js (PRO categories in In/Out/Combo for text, Speed slider in Combo), index.html app.js?v=tap1.
- Test: open /edit/tests/textanim-check.html → "95 presets · 95 passed". Checks each preset with short/long, Bangla/English, 2 lines, 0.35/0.7/1.4 s; end visible, Out ends hidden, no errors.
- Undo: remove the two new imports + revert the edits in render.js/tools.js; delete the 3 new files.

## PRO text effects part 2 + names (Dec 24 2026)
- PRO section now has 80 looks (40 new: Royal Gold, Brushed Steel, Bubblegum, Violet/Matrix/Amber Neon, labels, Sale Tag, Hot Deal, Mega Sale, stickers, Aurora, Galaxy, Emerald/Ruby 3D, Movie Title, Documentary, Soft Glass, Crystal, Black Gold, Cyber Glitch, Triple Pop, Double Outline, Bronze Award, Candy Stripe, Pop Dots, Slime, Star Shine…). Every PRO tile shows its name.
- Files: textfx.js (PRO.push, PRO_NAMES, waCount, waName), textfxpanel.js (loop uses waCount, name label), edit.css (.tfx-n), index.html versions tfx3.
- Undo: remove the PRO.push block + names; revert the panel loop to WA_PER.

## PRO Text Animations part 2 (Dec 24 2026, owner "Ok" 15:46)
- 43 more (138 PRO total): Hover.dev (Lift Up, Underline Slide, Fill Sweep, Highlight Marker, Letter Lift), React Bits (Split Text, Blur Text, Rotating Text, Decrypt, Shiny Text, Glitch Text), Magic UI / Aceternity (Box Reveal, Blur Fade, Flip Words, Morphing Text, Aurora Text, Hyper Text, Letter/Word Pull Up, Typewriter Smooth, Text Generate, Shimmer, Sparkles), GSAP / CodePen (Kinetic Punch/Pulse, Stretch In/Glitch, SplitText Chars/Words 3D/Lines, Liquid Wave, Elastic Letters, Char Cascade), Webflow (Scroll Fade Lines), Titles (4 Lower Thirds, Neon, Retro 80s, Cinematic, Credits Roll, News Ticker). Own canvas code only — no library code, Lottie or stock video files copied.
- Files: new js/textanimpro2.js (IN2/LOOP2/PART2 + OV2 drawings), new js/textoverlay.js (drawTextOv back/front). textanimpro.js: merges part 2, loop gap field, passes ox/oy. render.js: drawTextOv before/after letters, ox/oy to part presets. index.html app.js?v=tap2.
- Tests: tests/textanim-check.html → 138/138 pass. Real export (540p 24fps, 6 s, 5 texts incl. Bangla + 2 lines) OK, frames checked. Reduced motion → tiles still; 2-core/1 GB → still; normal → moving.
- Undo: remove the textanimpro2 import/push line in textanimpro.js and the two drawTextOv lines in render.js; delete the 2 new files.

## CapCut-style text editor + font library (Dec 24 2026, owner OK 16:40)
- One text panel (textpanel.js): text box + ✓, tabs Text (Basic · Font · Presets) · Bubble (48 frames) · Effects (all word-art, search) · Animation (In · Out · Loop, search, ☆ favourites, names, Duration / Speed) · Voice (this text → voice, own Gemini key).
- New text settings drawn by drawText (textstyle2.js): B/U/I (weight, underline, italic), Case (TT/tt/Tt), Character + Line spacing, Alignment, Curve. Transform: X/Y/rotation; Opacity; Stroke/Background/Glow/Shadow sections.
- Fonts (fonts.js + fonts/fonts-lib.css + fonts/lib/): 21 Bangla (9 Google OFL + Kalpurush, SolaimanLipi, Siyam Rupali, AdorshoLipi, Ekushey Lohit, AponaLohit, Bangla, BenSen, BenSen Handwriting, Mukti, Mukti Narrow, Sagar — OFL/GPL) + 80 English (Google OFL). Licences in fonts/lib/licenses. Not included: Nikosh (restrictive licence), Akaash (file fails in Chrome), Mitra Mono (broken Bangla shaping), Li/SutonnyMJ etc. (licence unclear / non-Unicode). Fonts load only when used; export waits for them (ensureFonts).
- Wiring: tools.js (import, textPanel → textEditor, textfx on a selected text → Effects tab, addAudioFile exported), textfxpanel.js (textFxGrid), render.js (italic, case, line height, alignment, underline, curve, wantFont), export.js (ensureFonts), index.html (textpanel.css, app.js?v=tp1), css/textpanel.css (also PC grid row fix so a long panel no longer stretches the preview).
- Test: phone 400×860 + PC 1366×800 walk through every tab, no errors; drawText sheet with 8 fonts/settings; real export with Kalpurush, Lobster curve, Galada underline OK.
- Undo: remove the `return textEditor(...)` line in tools.js textPanel; revert render.js text lines; delete textpanel.js, textstyle2.js, fonts.js, fonts/lib, fonts-lib.css, textpanel.css link.

## Free auto captions (Dec 24 2026, owner OK 17:09)
- Text → Auto captions (white, CapCut layout): Spoken language (বাংলা · English · हिन्दी), Engine (Free · this device / Gemini key), Accuracy, Auto highlight, 63 templates (9 groups, 42 Bangla), Generate → waveform window with %, time left, Cancel. Captions are cut at pauses / 5 words / 2.6 s and placed on the text line.
- Free engine: open Whisper models with transformers.js 4.3.2 (public npm CDN) in js/capworker.js. Bangla = shamim1122/whisper-small-bangla-onnx (~280 MB, Apache-2.0), English/Hindi = onnx-community/whisper-base or -small. Downloaded once by the browser from Hugging Face. No key, no server, no cost for us. Third-party repos: if one disappears, change MODELS in capworker.js.
- Bangla model gives no times and goes wrong on long pieces (tested: 18 s = nonsense at the end) → pieces of at most 9 s, words shared over the voiced time.
- Several cores: worker lives in hidden page edit/asr.html, sent with Document-Isolation-Policy (vercel.json, only that path). Browsers without it use one core (slower).
- Measured on the owner's laptop, Claude app browser, ONE core: 18 s of Bangla = 100–155 s. Graphics card (Intel gen-9) was slower, not used.
- One change → all: capSync (look, animation, place, size), "Apply to all captions" tick. Words, time stay own. Split cuts the words at the playhead. Edit captions = list of all lines. Highlight = on/off for all.
- Files: autocaption.js, capworker.js, captanim.js (9 word animations), captpl.js, stageview.js (phone: preview shrinks while a text panel is open), asr.html, textpanel.css. Wiring: tools.js, textpanel.js, textfxpanel.js, textanimpro.js, render.js (word box), vercel.json.
- Mistake and fix: commit 7dcad57 deleted edit/vendor (lottie, selfie); restored byte for byte in 5a37e87 a few minutes later. Never `rm -r` a shared folder; remove only the files you added. GitHub push protection flagged transformers.min.js (library file, false alarm) → not kept in the repo.
- Undo: remove the `return autoCaptionPanel()` line in tools.js captions() → the old Gemini-only panel is back.

## CapCut play bar on the phone + Keyframes + Linkage (Dec 24 2026, owner screenshots 17:51)
- Phone bar: full screen left · play in the middle · right: ◇ Keyframe when something is selected, Linkage (ON/OFF) when nothing is, undo, redo (moved down from the header). Time at the left of the ruler. − / ＋ hidden on the phone (pinch zooms). PC keeps its bar and gets the same new button.
- Keyframe (js/keyframes.js): it.kf = place, size, rotation, opacity at a moment; smooth in between, in preview and export. First ◇ = start; later any move / resize at another moment adds one by itself. On a keyframe the button is red = remove. Diamonds on the timeline (tap = jump). Time is stored in the clip's own time, so trim / split / speed stay right. Not for sounds.
- Linkage (js/linkage.js): P.link, default OFF. ON = texts, stickers, overlays, sounds move with the main clip under which they start; deleting the clip removes what lies fully under it (undo brings all back).
- Selected main clip can be dragged / pinched on the preview.
- Files: keyframes.js, linkage.js, playbar.js, css/playbar.css. Wiring: render.js (2 lines), player.js draw, timeline.js, tools.js split, autocaption.js, editor.js. Undo: remove initPlaybar() in editor.js.

## Dec 24 2026 (18:16 request) — live scrub, long videos, ending, resize, text frame, ✕ mark + Editor ad
- **Live scrub** `player.js` `scrub()`: one seek at a time, always to the newest place; a fast drag shows the nearest timeline picture until the exact one is open.
- **Long videos** `strip.js` (one 128 px picture per second, made only when idle, nearest first) and `timeline.js` `paintStrips()` (draws only the visible part; the old 120-tile limit made it black after ~48 s). `player.js` closes videos far from the playhead (hang).
- **Ending** `endcard.js` 3 s, new motion, `endPick(P)` = same ending for one project; `ending.js` `endLen` / `fullDur`; preview, time, playhead and export all use them. Delete uses the normal bin icon.
- **Move / resize** `stagedrag.js` (was `bindStage` in editor.js): pinch never moves sideways, centre line + buzz, 100% snap, text frame (5% / 7% in; red when the text leaves it). Not exported.
- **✕ on the mark + ad** `markad.js`, `css/stage.css`; admin `src/components/admin/AdminEditorAd.tsx` in Site settings › Editor ad. Data: `site_settings` key `editor_ad` {on, video, skip, btn, link}; everyone reads, only admins write (existing RLS). No new table.
- Undo: revert this commit. Store update: none (web).
