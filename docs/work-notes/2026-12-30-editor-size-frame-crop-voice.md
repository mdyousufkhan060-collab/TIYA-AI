# Editor: size of the video, frame, left cut, Crop page, Reduce noise (owner 13:12, 13:13, 13:17, recording 13:19)
- **Size** · a new video has the size of its first video (P.ratio 'original' + P.origWH, store.js, tools.js, app.js), so a wide video fills the width. Old projects keep 9:16: Ratio › Original.
- **Frame** · clipframe.js + css/clipsee.css: the chosen main video has a rose frame in the preview, wide and tall alike. Timeline: 3 px gap between pieces, the length stays in sight and counts while cutting.
- **Left cut** · timeline.js: after a cut from the left the timeline stays where the finger left it (seek by the cut length, never before the piece's start). Before, everything jumped and the piece before seemed to grow.
- **Crop** · croppage.js, cropgeo.js: a page of its own: frame (corners, sides, move), time bar, Rotate -45…45, 11 shapes, Reset, ✕ / ✓. it.crop.a = degrees; render.js turns the source first and lets it grow so no empty corner shows. Own look and icons; no AI expand.
- **Reduce noise** · voiceguard.js + worker: the model pressed his phone voice down 6 to 10 dB (64 % of the speech lost over 9 dB; studio voices untouched). Now noise is measured in his pauses and no more than that is taken while he speaks: 8 % (his sample), PESQ 2.07 → 3.45; with fan noise 1.29 → 2.13. If the model kept the voice well, the guard does nothing. Sounds cleaned before are made again (slot noise2) when switched off and on.
- **Limits** · another person speaking loudly near him is a voice too and may stay softly. Tested in Chrome with his sample + made noise, not on his phone.
- **Undo** · git revert.

## 14:05 Resize page written again (his recordings: on his phone the frame was a small "+", no shape worked)
croppage.js new (classes rz-, css/resize.css): the frame fills the place and the picture moves behind it (one finger move, two fingers bigger / smaller, corners and sides), one canvas that follows its place (ResizeObserver). it.crop unchanged. The old .cp- lines in clipsee.css are not used any more.
Tested: touch in Chrome (move, pinch, corner, turn, all 11 shapes, Reset, X, V), window changing size while open, a broken old crop, export. Not on his phone.

## 14:22 (his three pictures): still small in a tall frame, and two fingers did nothing in Resize
- store.js ownShape(): a video nobody gave a shape takes the shape of its first video, also projects made before today (only when there are no words, layers, template, moved piece, blurred background or a chosen Ratio; P.rset = he chose one).
- timeline.js / tlphone.css (phone only): 52 px row, 52 px a second, square pictures, one label a second, no grey scroll bars.
- croppage.js: fingers are read from e.touches (a lost finger can not block the next pinch), the second one may lie beside the picture; pinching smaller than the frame gives way and springs back.
Tested in Chrome phone size: wide and tall video, an old 9:16 project, a chosen 9:16 stays, pinch with fingers put down one after another. Not on his phone; why the first pinch failed there is a guess.

## 14:29: Resize: smaller stays smaller
The picture may be smaller than the frame (down to a fifth) and stays so, whole inside the frame, one finger moves it. it.crop l, t, r, b may be below 0 = empty room round it (black or the chosen Background). Almost full (3 in 100) = full. cropgeo.js zoomFor counts only what is above 0. Tested: preview, saved, opened again, turned, MP4.
