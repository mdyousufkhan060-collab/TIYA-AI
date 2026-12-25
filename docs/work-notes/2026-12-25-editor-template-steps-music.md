# Editor: photos into boxes, finished-video page, straight to the gallery, 66 kinds of music (Dec 25 2026, 18:52 + 18:57)

Owner's recording: Use template → choose photos (numbered boxes with seconds) → Next → the finished video plays with its pictures below → Export.
Owner: the video must go into the gallery by itself, no second Save; the music sounded all alike, wanted music from many countries.

- **Boxes:** `js/tvpick.js`. The phone's own chooser opens at once (a website may not read the gallery itself). Photos fall into the boxes in order; tap a photo = into the white box, − = out, Undo. Fewer photos than boxes: they are used again. Chosen photos stay for the next template.
- **Finished video:** `js/tvready.js` + `css/ready.css`, `body.rdy` = the editor's own screen with its tools put away. ♪ other music (cuts move to the new beat), tap a picture = Replace, Text = the words, Edit more = the whole editor.
- **Back:** big sample ← boxes ← finished video, each with the phone's back. After an export the way back is the list.
- **Seconds:** `js/tvsecs.js`, made by `docs/tools/tv-secs.py` (run again after a template or its music changes). Items of a template have `ti` = which picture.
- **Series page:** tap a series' name; real numbers only (templates, saved here). Link `/edit/?series=shop#templates`.
- **Gallery:** `js/sharepage.js`: each export has its own name (day-hour-minute-second). With the same name Chrome on a phone stops and asks "download again?". Phones show the Download folder in the gallery. iPhone: Apple only lets a tap save into Photos ("Save to Photos").
- **Music:** 66 FreePD tracks, CC0 (LICENSE.txt), with 24 of our own = 90. `docs/tools/music-tempo.py` finds the tempo, `music-pick.py` cuts on the bar and evens the loudness; `js/tvtune.js` gives each kind of template its own list in turn. Islamic ones keep our quiet music. Country names go by the titles and style of the tracks, not by a source.
- **Risk:** CC0 needs no permission, but a stranger can still make a wrong claim on YouTube/Facebook; answer it with the FreePD CC0 licence.
- **Inside the ROSE Android app** a page cannot download a blob video. The editor is not linked there today; if it ever is, RoseBridge needs a save-video function first.
- **Undo:** revert the commit. Tests: /tmp scripts are gone; repeat the steps above by hand.
- Store updates: none (web page).
