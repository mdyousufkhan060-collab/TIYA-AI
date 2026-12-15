# PC: ROSE turned on by herself (Dec 16 2026 00:15)
Owner: after he stopped ROSE with the orb she came back on by herself and started clicking elsewhere.
Evidence: system_logs voice_trace (pc) 23:59–00:11 — wake 0.79, 0.75, 0.61, 0.63 between many wake_near: room sound woke her.
Fix (src/lib/roseWakeBridge.ts):
- watchOrb(): a click on [data-testid="rose-orb"] while the voice is active → localStorage rose_wake_sleep=1 and the listener
  stops; a click while idle → removed. wakeCheckNow skips the resting path while sleeping.
- onWake resting path: ignores scores < 0.85 (IDLE_WAKE_MIN). Video / quiet-mode name-call unchanged.
Test: start voice, tap orb to stop → no wake (voice_trace shows no 'wake'); tap orb again → voice on, listener back after it stops by itself.
Undo: remove watchOrb + the two wakeSleeping checks + IDLE_WAKE_MIN line.
