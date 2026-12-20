# Voice not hearing the 2nd time · chat faces · pill removed (Dec 20 2026, 11:01)
Owner: "দ্বিতীয়বার কথা শোনে না … উল্টাপাল্টা", chat shows who is talking, remove the reply-style pill.
- voice_diag 10:58–11:00: several 15 s windows with mic rms exactly 0 (passed 0) = the mic was MUTED. voiceMute.ts keeps the mute for the whole app run, so one 🎤 tap muted every later talk.
  Fix: useTiyaLiveVoice.startVoice() calls setVoiceMuted(false) — every new talk starts with the mic on. PhoneHome status line shows "MIC OFF · TAP 🎤 TO TALK" while muted.
- Earlier (10:55): only the visible home video plays, no blur layers.
- Transcripts sometimes in Hindi letters (रोज…): Gemini's own transcription; languageCodes bn-BD is sent unless the server refused it once (localStorage rose_tx_lang_off). Not changed.
- Her replies are in a regional dialect = Settings › Voice & Language › Language dialect (local setting), not a bug.
- ChatScreen.tsx: ReplyStylePill removed from the header; user's Gmail photo (App userAvatarUrl → myPhoto) beside his own bubbles; ROSE = rose logo, agents/RAFI = their photos (unchanged).
- Undo: git revert this commit.
