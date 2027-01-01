# ROSE's talk stops in the middle (owner Jan 1 17:37)
voice_trace 17:36:51: Google closed the live line, "You exceeded your current quota", after ~20 s of ARIN; then standard voice for good, next answer after 16.5 s. First time since reasons are written down (Dec 31).
src/lib/quotaPause.ts + 1 block in clientApi.tryHeal: on his own key the line opens again after 3.5 s (second time 12 s, then as before) and she says the rest. Not on Premium. Test: quotaPause.test.ts.
Also seen at 17:36:06: the phone's mic gave zeros 3 times and was opened again; then the script tap worked. Not changed.
Not known: which limit it was (per minute or per day). If quota_wait is followed by live_lost_to_standard again, look at aistudio.google.com/rate-limit with him.
Undo: the block, the field and the import in clientApi.ts.
Left: [ ] his voice test; read quota_wait in voice_trace
