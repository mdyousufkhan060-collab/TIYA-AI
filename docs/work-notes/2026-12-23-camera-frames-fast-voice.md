# Camera on but ROSE said "camera is off" (Dec 23 2026, owner test on a Student account)
Cause: App.tsx CameraPreview onFrame was given only when `!premiumVoiceMode`. Own-key and Premium FAST voice
(fastVoice) also run on the Live session but have premiumVoiceMode = true, so no frame was ever sent.
Fix: onFrame when `(fastVoice || !premiumVoiceMode)` and the live voice is listening/thinking/speaking (same rule as
the live-state checks elsewhere in App.tsx). clientApi.ts already streams {type:'video'} to Gemini Live.
Not covered: the old Premium STEP voice (usePremiumVoice) still has no camera input.
Test: camera on → voice on → "আমাকে দেখো" → ROSE describes. Undo: put back `!premiumVoiceMode`.
