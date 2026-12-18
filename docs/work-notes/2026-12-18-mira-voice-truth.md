# MIRA voice line tells the truth (Dec 18 2026)

**Problem:** for every new message MIRA said "উত্তর তৈরি করে রেখেছি, INBOX-এ দেখুন" even when the auto reply was already sent.
Also the phone-notification copy of the same message made a second line.

**Change:** `src/hooks/useInboxVoice.ts` only.
- `tail()` checks the message row: `auto_replied` → "উত্তর পাঠিয়ে দিয়েছি।"; `needs_human` → "এটার উত্তর আপনাকে দিতে হবে, INBOX-এ দেখুন।";
  otherwise, if a `sent` outgoing message on the same channel exists within 2 min → "উত্তর পাঠিয়ে দিয়েছি।", else "INBOX-এ দেখুন।"
- Same channel + same text in one batch is said once.

**Test:** send "ওয়েবসাইটের দাম কত?" to the MY ROSE BD page from a tester account → MIRA says "…উত্তর পাঠিয়ে দিয়েছি।"
**Undo:** revert this commit.
