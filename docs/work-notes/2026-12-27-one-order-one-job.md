# She repeated "রিপ্লাই করে দেওয়ার জন্য অপশনটা খুলে দিচ্ছি" and answered her own replies (owner's 4 screenshots, Dec 27 2026 10:08)
**1. The same line nine times, no result.** Every starting line came with the same phone call again; the app answered "say first that you are starting" → round and round. NEW src/lib/sameJob.ts: a second call for the same job without new words of his starts nothing (quiet while it runs, the real result once when it is over). Opening comments + answering them = one job. Wired: clientApi.ts, useTiyaLiveVoice.ts (jobResult).
**2. Replies to her own replies.** rose_phone_trace 10:07: 8 sent, 5 of them under her own reply; the same on Dec 25 23:28-23:30. With 0.45 s between replies (admin only) Facebook still shows "Posting…" and the line above was read as a name.
- Live now for every app version: the admin pace is 5-8 s like everybody (App.tsx replies_allow).
- ROSE 68 (Android repo): OwnReplies.kt + wait for "Posting…" to go. Needs a signed APK from his laptop.
**Notebook:** 3 new lines in scripts/old-mistakes.mjs. **Not tested on his real phone.**
**Store update:** Android 68 website APK (the Play build has no ROSE Access). Windows none. **Undo:** revert the commit.
