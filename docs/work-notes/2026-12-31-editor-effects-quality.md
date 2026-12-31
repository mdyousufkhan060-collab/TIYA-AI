# Effects that keep the video beautiful, Blur background, Video quality, line after a cut (Dec 31 2026 14:46 / 14:48)
- `fxlook.js`: how every named effect ("x:" ids) looks. Rule: own colours and own black of the video stay; an effect only adds light (bloom, coloured light at the edges, beams, sparks, fine grain) and movement. Before: flat red / blue coat, hard contrast, 75 % dark corners, blurred whole picture, black edge while shaking.
- `bgfx.js`: section "Blur background" (18), first in Video and Body effects. The person is found on the device (vision.js); the background is blurred without the person in it. No person: the middle stays sharp. Works as a piece and on a clip, preview and finished video. Section is LAST in FX_SECTIONS so older ids keep their number.
- `looksheet.js` lookQuality (phone): Auto enhance, Enhance quality, Reduce image noise, Auto adjust, Stabilize, Optical flow, Super resolution (sets export to 2K / 4K + sharper, kept in P.sr), Remove flickers; one slider with steps, one line that says what it does, Reset. Computer keeps its own page.
- Delete a piece of the main video: the white line comes to the place that was cut out (tools.js delete, deskops.js remove).
Tested in a browser: 36 effects + 18 backgrounds on a face and on a dark screen, all 8 quality tools, export of a 2 s film. Not tested: speed on a real phone.
Undo: git revert.
