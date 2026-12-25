# Dec 25 2026 — Editor clip panel: Video · Audio · Speed · Animation · Adjust (owner 11:25, finished 12:50)

Where: Editor › tap a clip (PC: right side; phone: Speed / Volume / Adjust / Mask / Remove BG … open the same panel at the right page).

Files (public/edit/js): clippanel (shell), panelvideo, panelaudio, panelspeed, paneladjust, maskpanel, maskstage (on the preview), pui (controls),
grade (WebGL colours), luts, masks, layerfx (blend, velocity effects), speedcurve, stretch (pitch kept), audiogain, voicefilters, soundchain, autolook, geo; css/clippanel.css.
Wired in tools.js (one block after ACTIONS, cutAt for split/freeze), editor.js, player, export, render, keyframes, audiomix, timeline, store, linkage, clock.

Data on a clip: sc (speed curve), pitch, velo, gr (Adjust), masks, maskOff, key (chroma), blend, snd, norm, chan. Old adj / mask still work.

Tested: 21 Adjust sliders against the measured reference pictures; speed 0.5x/2x and all 6 curves (length, picture time while playing within 0.03 s, 300 Hz stays 300 Hz);
split in every curve keeps the length; 78 voices; volume −20 dB exact, fades, channels, loudness −14 LUFS; 9 masks, chroma key, 11 blends, 5 velocity effects;
undo, save + reopen, old projects; 1080p export equals the preview (difference 0.5 of 255); phone and PC, light and dark, no Bangla inside.

Not there (marked SOON): AI remove / expand / remix, lip sync, relight, AI movement, camera and mask tracking, smooth slow-mo, enhance quality, face shape / makeup / body / hair, video translator, separate instruments.
Not tested here: Auto removal needs a real person video on a real device (same engine as before).
Undo: revert the commit.
