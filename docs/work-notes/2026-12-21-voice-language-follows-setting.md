# Voice follows the chosen language (Dec 21 2026 22:15, owner: "বাংলা সিলেক্ট করলে বাংলায়, হিন্দি সিলেক্ট করলে হিন্দিতে … প্রত্যেকটা জায়গা")
- Research: Gemini Live guesses the spoken language per sentence when no hint is given (Georgian → Hindi/Portuguese…; Spanish →
  Turkish on gemini-3.8-live); the fix used by others is AudioTranscriptionConfig.languageCodes (documented for 3.8-live).
- NEW src/lib/voiceLang.ts: hint(lang) = languageCodes [chosen BCP-47 code, en-US] (English alone for English);
  rule(lang) = one LANGUAGE line in her instructions (hear + answer in the chosen language); fixLetters = Hindi→Bangla letters only
  when the chosen language is Bengali.
- clientApi.ts: both Live setups use voiceHint(this.language) (off only after a server refusal, rose_tx_lang_off) and add
  voiceRule(this.language); the heard text goes through fixLetters. Language = Settings › Voice & Language › Language.
- useTiyaLiveVoice.ts: owner trial back to gemini-3.8-live (+ native-audio spare), so his test counts for everyone.
- The 20:58 silence was probably NOT the hint (no mic blocks reached ROSE then) — the earlier "hint makes 3.8 silent" note is doubtful.
- Test: voice_diag "heard" in the chosen script. Undo: git revert.
