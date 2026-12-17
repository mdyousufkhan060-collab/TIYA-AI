# ROSE talks by herself / talks too long (Dec 17 2026 16:10, owner: "মাঝেমধ্যে অনেক কথা বলে, নিজে নিজেই কথা বলে")

What the trace showed (system_logs, source voice_trace, PC):
- Room sound scored 0.60–0.68 on the "রোজ" model and woke her (threshold was 0.6). After those wakes either nothing was
  said (idle_rest "wake 15s") or she answered room talk (14:37 today: wake 0.66 → two turns). His real calls: 0.74–0.81.
- Wake every ~1 min at 0.30–0.46 (wake_near) = constant talk/TV in the room.

Changes:
- src/lib/roseWake.ts: WAKE_THRESHOLD 0.6 → 0.7. Two calls of 0.5+ within 4 s ("রোজ … রোজ") still wake her.
  Android WakeWord.kt still uses 0.6 (needs a new APK; not changed).
- supabase/functions/_shared/companionHuman.ts (rose-companion v15): hard questions → at most 3-4 short sentences then
  ask if he wants more (no "একটু ভেবে বলি" speech); new rule "speak only when he said something to you; TV / room talk /
  silence → stay quiet".
Test: PC ROSE, TV on, say nothing for 10 min → no wake. Say "রোজ" once clearly → wakes; quietly twice → wakes.
Undo: git revert + redeploy rose-companion with the old companionHuman.ts.
