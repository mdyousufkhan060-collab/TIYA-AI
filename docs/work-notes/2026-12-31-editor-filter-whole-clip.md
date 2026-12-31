# Editor: a filter covers the whole video, and the line goes to the cut (Dec 31 2026 14:04)
Asked by the owner with a screen recording (filter pieces were only 3 s long).
- `fxpiece.js` lay(): a new Filter / Effect / Adjust piece lies over the clip under the white line, from cut to cut. No cut = the whole video. Phone and computer.
- `fxspan.js` (new, loaded in playbar.js after linkage.js): a piece that lies exactly over a clip follows it when it is trimmed or moves. One he pulled himself is left alone. Linkage on or off. Undo is one step.
- `timeline.js` toEdge(): after a trim with the handles the white line stands on the edge that was cut (replaces the rule of Dec 30 13:12 "stays where the finger left it"). Phone timeline only; on the computer the line does not move.
Tested in a phone-size browser with a 12 s video: uncut, split at 5 s, right and left trim, Linkage off/on, undo. Not tested: export on a real phone.
Undo: git revert of this commit.
Not done: comparison of sizes and colours with CapCut. Both files he sent were of our own editor (recording + exported film); asked for the CapCut one.
