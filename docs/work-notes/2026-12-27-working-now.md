# WORKING NOW card (owner's mockup OK, Dec 27 2026 10:25)
What: while ROSE does a job on the phone or the PC a card shows where she is (PC › Chrome › YouTube), the steps (✓ · ● · ✕), the time and STOP WORK. Then DONE (or NOT DONE / STOPPED / WAITING FOR YOU) for 10 seen seconds, then one small line, gone after 3 minutes.
Files
- NEW src/lib/workNow.ts: the only place that knows the job. Told by pcAgent.ts (run, runPcAgent), pcTool.ts, phoneAgent.ts, App.tsx handleConfirmAction. Real steps and real results only.
- NEW src/components/WorkNowCard.tsx. Placed in LookHome (ring gets smaller, news row away while it is open), NeonHome, ChatScreen, DesktopRosePanel. PcThinking.tsx now draws the same card, only for PC jobs ordered from the phone.
- public/pc-frame.html: small text beside the pink mouse, from localStorage `rose_work_now` (PC app only, removed at the end). No button, clicks pass through.
- ROSE Android 68: RoseBridge.run reads `note` → the thin strip says "Facebook · কমেন্টের রিপ্লাই দিচ্ছি…". Older apps ignore it.
Safety: nothing goes to a database or log; typed texts are never shown; private pages show only the app's name; own pc_commands rows only (RLS checked); no new function, table or key.
Limits: a PC job ordered from the phone shows no text beside the mouse on the PC (the phone does not write on the PC's storage). One long phone job (replies) is one step on the card; its parts are on the phone's strip.
Test: 6 tests (steps, where, private, stop, small steps, chain), pictures at 360x640 / 360x740 / 412x915, light and dark, old look. Not yet on his real phone / PC.
Undo: git revert this commit; Android: the one line in RoseBridge.kt.
Store: Play / Windows need nothing for the card; the strip text comes with ROSE 68.
