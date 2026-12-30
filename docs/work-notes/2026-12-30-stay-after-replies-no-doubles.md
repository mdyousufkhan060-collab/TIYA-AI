# After comment replies she stays; nothing begun twice; quiet everywhere (owner Dec 30 12:20)
**Seen** · his log 12:01: "ঠিক আছে," cut, 0.7 s later the whole line again from its start (also Dec 27 22:25, Dec 28 11:03, 22:33, on PC Dec 30 08:35). Trace 12:02: replies ended, then App.tsx ran close_opened by itself (his rule of Dec 12). His phone runs an app older than 68 (4 replies to one person, no OwnReplies lines).
**Changed** · src/lib/stayThere.ts (stays; second order "আবার রিপ্লাই করো" = "open comments here", falls back to the normal way once; the English hints for the AI are cut from the report, they made her say the end twice). src/lib/sameStart.ts (the new answer waits 0.6 s at most for its first words; same start → goes on from where he had heard). src/lib/bargeIn.ts (ROSE), public/call/call.js (CALL MIRA) = quiet at once.
**Tests** · sameStart, stayThere, bargeIn .test.ts; call page in Chrome with a fake mic. Not on his phone.
**Undo** · git revert.
**Live** · web 12:28 (commit d35bf0b), mira-call 12:28.
**ROSE 70** (rose repo 7d01467, GitHub check passed) · ReplyWords.kt = never the same words twice to one person in one job; WorkOverlay.rest() keeps the screen on 5 min after replies. The four files on the ThinkPad were the same as ROSE 69 before copying. Signed webRelease built Dec 30 12:35 in Android Studio.
**Left** · his own phone first; to everybody only on "৭০ সবাইকে দাও"; look in the log that she really says it is finished.
