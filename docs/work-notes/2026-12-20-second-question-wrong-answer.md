# 2nd question not answered · answer to another question (Dec 20 2026 11:43)
Check-up (voice_diag 11:36): his 2nd question WAS heard ("…আমাদের কি কি আপডেট হয়েছে?"); right after, the phone mic gave 15 s of
exact zeros while NOT muted (passed 0, rms 0) → nothing more reached ROSE. The old zero-mic fix only worked in the first 3 s of a talk.
- useTiyaLiveVoice.ts: mid-talk ~3 s of exact zeros (mic not muted) → the mic is opened again (up to 3× per talk), noted in voice_diag errors ("mic gave zeros mid-talk → reopened").
Wrong answers: to "কি খবর তোমার / কেমন আছো" she talked about the site-check report — RAFI's findings are given to ROSE with "use it when it helps".
- agentBrains/iris.ts irisForLane(): use ONLY when he asks about the site, shops, problems, updates or what RAFI found; never in greetings/small talk.
Earlier today: mute reset on each new talk, ইউসুফ ভাই cleaned, only the visible home video plays.

## 11:55 — tool answers spoken (WHEN_IDLE)
- Research: Live API tool answers carry a `scheduling` (INTERRUPT / WHEN_IDLE / SILENT) inside `response`; on the new Live models a tool answer can be taken silently. The chat stuck at "⚙️ ROSE · গাইড পড়ে দেখছে…" fits that.
- clientApi.ts sendTool(): adds scheduling WHEN_IDLE unless the tool set one. (All tool answers go through sendTool.)
- Newer models found (not switched): gemini-live-1 (Dec 16 2026), gemini-live-duplex-1, Gemini Transcribe 1. Proposed to the owner; switch only after his OK and a test on his account.
