# The voice is left right here in Messenger (owner Dec 29 22:15, live 22:42 on his word)
- Who gives a number is asked for a voice in Messenger itself (WhatsApp only small, second). Under a comment it stays WhatsApp. `_shared/leaveVoice.ts`, `_shared/helpSteps.ts`.
- MIRA hears the voice, answers, always says that our team will be in touch; the owner gets one note with name, number and the words; the message stands as needs_you in INBOX. `_shared/voiceKept.ts`, wired in fb-webhook.
- A voice nobody could hear gets a line too, and stands in INBOX as "🎤 [ভয়েস, Facebook inbox-এ শুনুন]".
- Test: `_mira_test` cases with "voice":true (mira-test). 6 answers looked at. Not yet seen: a real voice after a number.
- Undo: revert the commit, deploy fb-webhook.

# GAVE THEIR NUMBER list with WHATSAPP button (waits for his OK on Number-WhatsApp-Mockup.png)
- Code on local branch number-whatsapp: `src/components/admin/MiraNumbers.tsx`, wired in AdminTeamPage (E MIRA CHECK, on top). Database: `supabase/migrations/20261229_mira_numbers.sql` NOT applied yet.
- Main admins only; nothing is sent by itself.
