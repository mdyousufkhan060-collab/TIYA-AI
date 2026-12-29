# MIRA CHECK (owner 20:53, Mira-Check-Mockup.png)
- Where: main admin › Team › E · MIRA CHECK. src/components/admin/MiraCheck.tsx, wired in AdminTeamPage.tsx.
- Counting: database function mira_check(days), rules only (price, wrongread, notclear, video, twice, slow, noanswer), no AI. Only is_admin() gets an answer.
- LOST = asked the price, silent over 24 h, no number given. WAITING = needs a person, no person answered.
- UNDERSTOOD: table mira_trace, written by fb-webhook (_shared/miraTrace.ts). NOT live yet: waits for the owner's word that names fb-webhook.
- First count (7 days): 284 answers, 254 good, 30 wrong (video 20, price 7), 13 lost, 21 waiting.
- Undo: git revert; drop function mira_check, table mira_trace.
