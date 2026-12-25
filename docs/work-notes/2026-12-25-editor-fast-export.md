# Editor: fast export (owner, Dec 25 2026 13:52)
**What:** export used to ask a hidden `<video>` to jump to every single picture. Now `public/edit/js/framereader.js` reads the pictures one after another straight from the MP4 / MOV (H.264, HEVC) with WebCodecs. The sound is mixed at the same time, and the page no longer slows down when another app is in front.
**Files:** framereader.js (new), export.js (picture(), putAway(), closeAll(), breathe(), roomIn()).
**Old way still used for:** reversed clips, WebM, files recorded in pieces, unknown codecs, or when the first check (two pictures compared with the browser's own player) does not match, or when the decoder stops.
**Measured (2-core machine without graphics card):** 20 s 1080p 130 s → 21 s; four cuts 28 s → 5 s; 3x and 0.5x speed 23 s → 4 s; overlay 30 s → 4 s; reversed 18 s → 13 s. New pictures are closer to the source than the old ones (39 dB against 37 dB) and lengths are the same.
**Undo:** revert export.js and delete framereader.js.
