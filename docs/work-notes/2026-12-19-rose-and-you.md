# 3.2 Voice & language → "ROSE & You" (Dec 19 2026)

Owner OK on mockup rose_and_you.png.
- New `src/components/settings/RoseAndYouList.tsx`: main list in 3 groups (A About you · B How ROSE talks · C Voice),
  speed + volume sliders in the row, TEST on Voice, square, white/black by ☀/🌙, no tip box.
- `VoiceLanguagePage.tsx`: main return renders RoseAndYouList (subpages unchanged).
- Names: SettingsHub title 'ROSE & YOU', PcMenu 'ROSE & YOU', RoseNav sub 'name · style · voice', niceTitle keeps "ROSE & You",
  barHelp entry, ROSE brain appSettings.ts says "ROSE & You (voice_language …)". Page id stays `voice_language`, so voice commands still work.
Security: UI only, settings saved the same way (local settings).
Undo: put back the old `<SettingsShell title="03 VOICE & LANGUAGE">` list (git history).
