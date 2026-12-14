# 2026-12-14 · Product page: YouTube video after the first 2 photos

**Asked:** owner: keep one tap = play here, two taps = YouTube; video not first — "শেষে", then "দুই তিনডা পিছনে রাখ".
**Already there (Dec 2, locked):** admin › Products › ADD/EDIT › "YOUTUBE VIDEO LINKS (optional)"; videos showed FIRST.
**Changed:** public/demos/store-app.js gallery(): big picture = first photo; thumbnail row = photo 1, photo 2, then the
video(s) ▶, then the rest of the photos. Fewer than 2 photos → videos after them; no photo → video first (as before).
Tap rules unchanged. store.html store-app.js?v=yt141949.
**Tested:** gallery() run in node: order photo0, photo1, video, photo2, photo3; big = first photo; no-photo case = video.
No live product has a video yet → first product with a link = live check.
**Undo:** git revert of commit "Product page: YouTube videos after the first 2 photos".
