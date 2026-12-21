# Owner-only voice trial: native-audio model (Dec 21 2026 22:05, owner: "একটা বললে আরেকটা বলে, উল্টাপাল্টা, অনেকদিন ধরে")
- Evidence (system_logs, his phone, 21:56): gemini-3.8-live wrote his Bangla as Hindi/Banglish ("Arooj, kaisa ho tum?",
  "Oh, ami bhalo achi"), answered two lines with one reply, and after the ads_report tool answered an OLD line ("শুনে ভালো
  লাগলো তুমি ভালো আছো") instead of the ad report. Also "mic gave zeros mid-talk → reopened" twice (mic dropouts).
- Change: useTiyaLiveVoice.ts OWNER_TRIAL_MODEL = gemini-2.5-flash-native-audio-preview-12-2025 (gets the bn-BD hint,
  txConfig); owner fallback = gemini-3.8-live. Everyone else unchanged (3.8 Live).
- Test: owner talks: greeting, "অ্যাডের কি খবর", "মিরাকে ডেকে দাও", a phone action. Check voice_diag heard text (Bangla?) and
  that tool answers fit. If worse → set OWNER_TRIAL_MODEL back to 'gemini-3.8-live'.
