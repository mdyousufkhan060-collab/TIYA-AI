# Voice: his words written wrong (Dec 21 2026, owner: "একটা বলে উড়ে আরেকটা")
- Evidence (system_logs voice_diag, his phone, gemini-3.8-live): heard text in Hindi letters ("13वीं की खबर बोलो…") and broken Bangla in CHATS, while ROSE's answers mostly fitted (the model hears the sound itself; the written text is a separate guess).
- Cause: the Bangla hint for the heard text (languageCodes bn-BD, en-US) is switched off for good on a phone after one refusal (localStorage rose_tx_lang_off = '1').
- Fix: NEW src/lib/txFix.ts — the refusal is remembered 12 h only (then the hint is tried again; old '1' counts as expired); heard text in Hindi letters is turned into Bangla letters (Unicode twin +0x80, a few odd letters mapped). clientApi.ts: txConfig/txLangOff use it; banglaLetters on every inputTranscription chunk.
- Test: talk in Bangla, look at CHATS and voice_diag "heard". Undo: git revert. Store: web only.

## 21:00 — undone part 1 (owner: "আমি কথা বলছি রোজ কথা বলছে না")
- After the 12-h retry the owner's phone sent the Bangla hint to gemini-3.8-live again: sessions got "ready" but no mic blocks / no reply (system_logs 20:58–20:59). Retry removed.
- The first retry had already cleared his old 'off' flag, so now the hint goes ONLY to models whose id has "native-audio" (txConfig(modelId)); gemini-3.x-live never gets it. Hindi→Bangla letters (banglaLetters) stays.
