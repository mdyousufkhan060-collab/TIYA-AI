# Clearer hearing in noisy rooms — steps 1 and 2 (Dec 20 2026 11:18, owner OK)
Research (Chrome voiceIsolation, Android VOICE_COMMUNICATION AEC/NS, RNNoise, Gemini Live activity detection) → plan of 4 steps; 1 and 2 built.
1. useTiyaLiveVoice.ts micOpts: on phones also `voiceIsolation: { ideal: true }` (Chrome keeps only the voice; ignored where unknown). Not on PC.
2. New src/lib/roomNoise.ts: the mic gate in clientApi.ts saves its learned background level (gateFloor) every 5 s (first save after 5 s). Next talk: startOfSpeechSensitivity = LOW when the saved level ≥ 0.0065 (fan/TV/street), else HIGH (as before). Both Live setups (fast + normal) use startSensitivity().
Not changed: echo guard, gate bars, silenceDurationMs, endOfSpeechSensitivity, RNNoise (still DENOISE_ON = false — step 3 later).
Test: voice_diag floor/heard after his next talks. Undo: git revert this commit (or localStorage.removeItem('rose_room_noise')).
