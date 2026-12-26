# Hearing him while a song plays (Dec 26 2026, owner 21:58): research, nothing changed yet
**Measured with our own model (public/models/rose.onnx, v1 = the Android one):**
- 12 sentences with "রোজ" in the clean guide voice (guide/vo/p1-p3): best score 0.27, needed 0.7 → 0 of 12. They are inside sentences, not calls.
- Our own music: 12 of the scanned songs reach 0.7+ with nobody speaking (app's own streaming steps: 3 of 4 re-checked at 0.75+). README: v1 caught ~44 % of calls.
- Not measured: his real calls on the phone (no recordings of him calling "রোজ").
**In the Android code:** MediaDuck.onState returns when the state is unchanged, so a song started while she is already "listening" is never lowered.
WakeWord.kt listens with VOICE_RECOGNITION (raw, no echo cancel), only while another app is in front, and opens a second mic beside the page's (voice_diag shows
blocks of pure zeros; the link is a guess).
**Plan (waits for his OK):** ROSE 67: 1 lower the song whenever one plays while she listens, asked again all the time · 2 echo-cancelled mic, one reader ·
3 new model "এই রোজ" / "রোজ" trained with his own calls + real songs (tools/wakeword, Colab) and measured before release · 4 PC gets the same model.
Test scripts were in /home/claude/waketest (m.py, g.py, v.py).
