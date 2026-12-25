# Editor · press a piece and take it to another place (Dec 25 2026, owner 18:16)
**Where:** /edit on the phone, timeline. Hold a piece ~0.23 s (short buzz), then left / right.
**Main track:** pieces become small squares; the held one goes to its new place. **Text, voice, music, stickers, overlays:** move along the time, stop softly at the playhead and cuts (yellow line), run on at the screen edge. Quick swipe = scroll, also on a chosen piece.
**Ends:** a photo can be pulled longer at both ends; video and sound stop where the file ends. Pieces beside it move along while pulling.
**Files:** `js/holdmove.js` (new), `js/timeline.js` (init, no drawing while held, photo to the left, neighbours move along), end of `css/playbar.css`. Computer timeline (desktl.js) unchanged: it could already drag.
**Undo:** revert the commit. **Test:** /tmp style touch test with Input.dispatchTouchEvent: middle→end, last→front, undo, voice, swipe.
