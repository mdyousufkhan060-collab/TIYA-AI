# "ROSE answers a different question" — Dec 22 2026 (owner: many complaints)

Check-up (system_logs voice diag, PC, 14:24–14:38):
1. Before 14:05 his laptop mic was cut by the noise gate (fixed earlier today: PC bar = 1.4× room noise) → heardN 0 then,
   now heardN 1–2 per turn: she hears him.
2. Other voices were heard as his: his PHONE was reading this chat aloud ("Reading aloud") and ROSE heard those lines
   ("এই অফি উপরের নমুনার মত হবে…", "চারপাশে ছয়টা গাছ…") and answered them.
3. Lone sounds ("ও", "A", "তোমরা") became turns and got answers.
Fix in code: src/lib/voiceFragment.ts — a one-word turn is muted unless it is yes/no/stop/name/number or ROSE just asked a
question (one-line hook in clientApi turn gate). For other people's voices: Settings › Voice & language › 11 MY VOICE
(record 5 lines, ONLY MY VOICE on) — already built (voiceLock.ts), the owner has to switch it on per device.
- Dec 22 14:45: MY VOICE recording checks each line (src/lib/voiceLineCheck.ts, Gemini on his key): under half the words heard → red ✕, read again.

## 17:10 — called agent silent (MIRA) on PC
- voice_diag after the swap: replies came, "her" (her voice frames) = 0 → no voice played. clientApi.ts now counts her
  audio pieces per turn (turnAudio); a turn with words but no voice is SAID through turnSpeak (speech engine, her
  voice) and logged as voice_trace "no_audio"; every swap is logged as "swap A → B". Check those rows after his next test.
