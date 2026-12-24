# Editor: preview no longer hangs, voice no longer jumps (Dec 25 2026 00:43, owner)
- Cause: the clock ran on its own; a video that was >0.3 s behind was sought forward, which made a slow phone slower, again and again (test with a very heavy 4K video: 46 jumps in 9.5 s).
- js/clock.js: the playing main video leads, the clock follows (waits up to 1.6 s for it). Other sounds are corrected with ±5 % speed, a seek only above 0.6 s and at most every 1.5 s. Same test: 0 jumps.
- player.js: split parts of one video keep one open video (adopt); only the next clip is opened ahead; past clips closed after 1 s; 30 pictures/s, fewer when a picture costs a lot; refresh() while playing never seeks.
- strip.js gives its video decoder back while playing. timeline.js: own scroll moves are recognised by position (setAt), a finger / wheel on the timeline stops the playing.
- Tested headless (old and new side by side): pause, seek, speed, reverse, transition, music, scrub. Not tested: a real phone with 4K files.
- Undo: revert the commit.
