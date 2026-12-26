# She did not speak after a job (Dec 26 2026, owner 07:49)
- Seen: "নীল কালার আসো" -> colour changed, no voice, no text. Log: heard, no turn. Same on the PC Dec 25 23:44.
- Measured with real sound (edge function live-lab, our timer key only): Google sends HIS words -> JOB -> TURN_END -> her voice. Her voice is a new
  turn without his words; voiceFragment.isFragment('') = true (Dec 22 noise rule) muted it. So every answer after a tool or app note was dropped,
  for every member, on phone and PC. The old "say it again" safety did not fire because muted words were counted as spoken.
- Fix: src/lib/turnGate.ts (appSpoke, appTurn, noWordsYet, sureVoice, quietNext) + small hooks in clientApi.ts. Muted words no longer count as spoken;
  an old barge mark does not swallow the next answer; empty "<no speech>" turns are hidden; what is dropped is logged as vtrace 'muted'.
- roseLook.ts whenSheSpeaks: in a live talk the look changes when her voice begins (max 2.6 s). ackFirst.ts ACK_RULE: tender tone, all jobs.
- "আসো" in a colour sentence no longer runs close_opened / a PC job. commentAsked.ts: "reply ..." comment jobs only when he spoke of comments.
- Tested: old and new code replayed with the measured order (old: 0 voice in 4 of 4 job cases; new: all spoken), lone sound still ignored,
  live-lab with the real rules. NOT tested on his real phone / PC speaker.
- Look later: select * from system_logs where source='voice_trace' and (message like '%muted%' or message like '%silent_nudge%').
- No new APK / Windows version (website code). Undo: revert the commits of 2026-12-26 08:0x.
