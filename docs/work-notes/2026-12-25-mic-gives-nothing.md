# ROSE hears nothing on a freshly installed ROSE 65 (Dec 25 2026, owner 22:05)
- Seen: voice_trace 22:03:01 and 22:03:15 start + ready, then no words; no voice_diag row at all = not one mic block arrived
  (every earlier talk of that week had rows). Why the first mic path never started on that install is NOT known (not seen on his phone).
- Fix: src/lib/micGuard.ts, called once in useTiyaLiveVoice.ts after startMicTap. No block 2.5 s after ready -> logs mic_none
  (engine states, mic state), new mic + new engine + ScriptProcessor, then mic_fixed / mic_dead; mic_dead tells him what to do.
- Tested in Chrome with a fake mic: none -> fixed; good mic untouched; talk stopped -> nothing; no permission -> told.
- Not tested on a real phone. Look at: select * from system_logs where source='voice_trace' and message like '%mic_%'.
- No new APK. Undo: revert the commit.
