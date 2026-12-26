# Editor: phone timeline look (owner, Dec 26 2026 15:15, his picture)
He asked for the part from the play bar to the tracks to have the same structure and layout as in his picture.
- New file `public/edit/css/tlphone.css` (loaded last, phone only): small icons, time row 22 px, dark grey timeline, 42 px pictures, 28 px pieces with a light name chip, white frame with grips outside the chosen piece, small + button, line of beats under the video.
- `js/timeline.js`: row sizes, 34 px a second at the start, ruler steps, beats line, own speaker icons, no track signs at the left, length shown only on the chosen clip, "Add audio / Add text" rows only when nothing is chosen.
- Computer timeline (desktl.js) is not touched. Moving, trimming, press-and-move tested (tl2.py steps: right grip, left grip, hold and move).
- Different from his picture: effects have no bar of their own yet (they live inside the clip), so no purple effect pieces.
- Undo: remove the tlphone.css line in index.html and revert timeline.js.
