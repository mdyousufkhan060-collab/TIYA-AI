# MIRA voice line tells the truth (Dec 18 2026)

**Problem:** for every new message MIRA said "উত্তর তৈরি করে রেখেছি, INBOX-এ দেখুন" even when the auto reply was already sent.
Also the phone-notification copy of the same message made a second line.

**Change:** `src/hooks/useInboxVoice.ts` only.
- `tail()` checks the message row: `auto_replied` → "উত্তর পাঠিয়ে দিয়েছি।"; `needs_human` → "এটার উত্তর আপনাকে দিতে হবে, INBOX-এ দেখুন।";
  otherwise, if a `sent` outgoing message on the same channel exists within 2 min → "উত্তর পাঠিয়ে দিয়েছি।", else "INBOX-এ দেখুন।"
- Same channel + same text in one batch is said once.

**Test:** send "ওয়েবসাইটের দাম কত?" to the MY ROSE BD page from a tester account → MIRA says "…উত্তর পাঠিয়ে দিয়েছি।"
**Undo:** revert this commit.

## Update 19:55 — no fixed sentence at all (owner: "বান্ধা কোনো লাইন থাকবে না")
- MIRA now gets the facts for each new message (where, who, what they wrote, answered + reply gist / owner must answer / waiting)
  and says it in her own words with MIRA_BRAIN, via `think()` from `src/lib/pcAgent.ts` (user's own Gemini key → Groq → pool).
- If no AI is reachable she says only the bare facts (place: name — text), nothing invented.
- She waits 12 s (was 8 s) so the auto reply can go first.

## Update 20:45 — MIRA speaks only when the owner is needed (owner)
- `useInboxVoice.ts` now listens to INSERT and UPDATE and speaks only for incoming messages with `needs_human = true`
  (a discount the team can't give, the customer asks for him, a complaint, anything the team could not settle).
  Each message once (`told` set), 3 s after. Auto-answered messages are silent. WEBSITE CHAT voice removed (ROSE answers it).
