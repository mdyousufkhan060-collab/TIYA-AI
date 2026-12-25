# Editor · Templates page + free music (Dec 25 2026, owner's recording 17:47)
**Where:** myrosebd.com/edit › TEMPLATES (phone and computer). Music also in Editor › Audio › Music · free (computer: Audio › Music).
**What:** search + AutoCut, 24 kinds in a row with ▾, two (computer: up to seven) columns of moving samples, 156 own templates, all free. Tap → plays big with music (swipe for the next one) → Use template → choose photos/videos → the project opens in the editor and plays. Fewer pictures than asked are repeated.
**Files (all in public/edit):** `js/tvpage.js` page · `js/tvdata.js` one line per template · `js/tvbuild.js` 19 looks, drawn backgrounds, project maker · `js/tvmusic.js` list of 24 tracks · `js/musicpanel.js` music list · `css/tv.css` · `tv/<id>.mp4+.jpg` samples · `music/*.mp3`.
**Music:** composed by our own program (docs/tools/music-maker.py), played with the FluidR3 sound set (MIT, music/LICENSE.txt). Nobody else's songs are in it. An audio with `mus:1` is never read by Auto captions.
**Samples:** `docs/tools/tv-preview.py` runs the real editor code, so a sample is exactly what the user gets. After changing a template: run it with the id, raise `?v=` in tvpage.js `file()`.
**Not copied:** no template, picture, song or name of another app; no invented user names or use counts. "Following" (needs a login there) = our **Saved** (♡, kept on the device).
**AI kind:** the editor removes the background on the user's own device; samples use ready cut-outs.
**Safety:** no login, no database, no upload; pictures stay on the device. Only files of our own site are loaded.
**Test:** tap every kind, use a template with 1 photo, with a video, export, reopen from Library. **Undo:** revert the commit.
