# Editor on the computer: new screen and lists A, B, C (D = SOON)
Owner, Dec 25 2026 16:20: the computer editor must work and be laid out like his PC app; build everything that costs nothing (lists 1-4), show the paid things as Coming soon.
Only for 900 px and wider. The phone editor keeps its own screen and timeline.js.

## Where everything is
- `js/desk.js` builds the screen: top bar (menu, saved time, name, layout, shortcuts, light/dark, home, EXPORT), library left 45 %, player middle, settings right 24.5 %, timeline below 33 %. The lines between can be dragged; sizes stay in localStorage `mrbd-desk-size`.
- `js/desklib.js` library tabs. `tools.js` openPanel sends filters, effects, transition, textfx, texttpl, stickers, captions, audio, tts, capedit, translate, desklib to `#dlib` on a computer; all other panels stay at the right (`#panel`).
- `js/desktl.js` timeline (own element #dtl): moving playhead, track buttons, drag, trim, snap, box select, drop. `js/deskops.js` what is done to the chosen things. `js/deskkeys.js` keyboard. `js/deskui.js` icons, pop-up menu, window. `js/deskwave.js` sound shapes.
- `js/desktools.js` split scenes, transcript, sync, SRT/VTT/LRC/ASS/TXT in, SRT/TXT out, compound clip, screen and camera recording. `js/deskexport.js` export window, MP3/WAV, GIF, still. Libraries on our own site: vendor/mp3 (lamejs, LGPL), vendor/gif (gifenc, MIT).
## New fields in a project
item: `hd` hidden, `mt` muted, `lk` locked, `grp` group, `tr` track, `gap` empty place, `sub` what a compound clip was made of. project: `pool` library files, `marks`, `script`. render.js, audiogain.js and store.js usedMedia know them, so preview = export.
## Tested (Chrome, 1600x852 and 1366x768, light and dark, phone 390)
Drag in / reorder / to a layer and back, trim, snap, split, split all, Q, W, copy, paste, nudge, group, magnet off (gap), lock/hide/mute (export: silent and black), markers, scenes (exact on 3 test scenes), sync (3.216 s for 3.217 s), SRT in and out, compound and open again, export of MP4+MP3+GIF+PNG+SRT, save and reopen, 121 clips + 200 texts (23 ms to draw).
## Not tested here
Transcript with a real voice (the speech model cannot be downloaded in the test room; same engine as Auto captions), screen recording, microphone, the owner's own computer.
## Undo
git revert of the commit. Old projects open as before.
