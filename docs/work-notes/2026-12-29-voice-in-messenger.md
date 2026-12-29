# The voice is left right here in Messenger (owner Dec 29 22:15, live 22:22 on his word)
- Who gives a number is asked for a voice in Messenger itself (WhatsApp only small, second). Under a comment it stays WhatsApp. `_shared/leaveVoice.ts`, `_shared/helpSteps.ts`.
- MIRA hears the voice, answers, always says that our team will be in touch; the owner gets one note with name, number and the words; the message stands as needs_you in INBOX. `_shared/voiceKept.ts`, wired in fb-webhook.
- A voice nobody could hear gets a line too, and stands in INBOX as "🎤 [ভয়েস, Facebook inbox-এ শুনুন]".
- Test: `_mira_test` cases with "voice":true (mira-test). 6 answers looked at. Not yet seen: a real voice after a number.
- Undo: revert the commit, deploy fb-webhook.

# GAVE THEIR NUMBER list with WHATSAPP button (owner OK 22:29, live 22:31)
- `src/components/admin/MiraNumbers.tsx`, wired in AdminTeamPage (E MIRA CHECK, on top). Database: `supabase/migrations/20261229_mira_numbers.sql` applied: mira_numbers(days), mira_number_mark(id, what), table mira_number_marks (no direct access). Tested: owner sees 15, another Gmail refused, table refused.
- Undo: revert the commit; drop the two functions and the table.
- Main admins only; nothing is sent by itself.
