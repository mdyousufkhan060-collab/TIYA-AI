# Editor: lanes (up and down) and effect pieces (owner, Dec 26 2026 15:42)
He could only move a piece left and right. He wants everything that is added to go up and down too, as far down as he likes, and a comparison of the whole editing road with the other app.

## Lanes: js/lanes.js
- `it.ly` = lane under the video (0 = first). Any kind may share a lane; when the place is taken the piece goes to the next free lane below. Lower lane = painted in front (render.js paintOrder). Up to 40 lanes.
- Projects without `ly` look as before. The first move writes a lane into every piece (keepLanes) and keeps the lists and the computer's `tr` in step. A move on the computer's tracks takes `ly` away again (dropLanes).
- Phone: press, then move in any direction (holdmove.js moveLane); a light band shows the lane; at the lower edge the timeline scrolls and grows. Lane up / Lane down (effects) and Layer up / down (overlays) do one step.
- Overlays show their pictures instead of the file name, sounds show their wave.

## Effect pieces: js/fxpiece.js, list P.fxs
- With nothing chosen, Effects / Filters / Adjust make a purple piece of 3 s at the playhead. Tools: Replace (Adjust), Split, Duplicate, Object (Main video or Everything), Delete, Lane up, Lane down. "None" takes it away.
- With a clip chosen, they still go into that clip.
- render.js applyFx: the finished picture goes once more through drawMedia with the piece's fields. Same in preview and export.
- Computer: own purple tracks at the top; library with nothing chosen makes a piece.
- Adjust on a piece has no Auto adjust, Color match, Color correction (they look at one video).

## Tested
Phone size: overlay 4 lanes down, text, busy lane, undo/redo, effect chosen twice, filter, adjust (colour changes only inside the piece), split, object, export of a video. Computer: effect, filter, move. Not tested: real phone.

## Still missing (told to the owner)
Phone: choose several pieces, copy / paste, group; keyframe curves (Graphs); drag from the overlay lane into the main track; stock videos in the picker. Both: cloud projects, publishing templates (mockup waits for his OK), paid AI tools (AI video, expand, remix, extend, lip sync, eye contact, avatar, generate media, AI text FX).
Undo: revert the commit.
