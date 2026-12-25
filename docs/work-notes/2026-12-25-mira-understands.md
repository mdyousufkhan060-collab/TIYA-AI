# MIRA understands first, right language, learns (Dec 25 2026, owner 08:50)

## What changed
- `_shared/ourMira.ts` (new): MY ROSE BD's own Messenger inbox. MIRA reads the whole chat, first writes what the person wants ("understood"), then answers. Contains READ_PEOPLE (voice-typed / misspelled words), ANSWER (answer first, one link), FACTS (no prices). Gemini first, Groq second. If no AI answers, the old ready answers run.
- `_shared/replyLang.ts`: `chatLang()` one language per chat. Clear English → English; Bangla, Banglish or one loose word → Bangla (or the language of the earlier messages). Used by fb-webhook (Messenger + comments), rose-chat, mira-draft, sureGate. `offLang()` rewrites a reply in the wrong language once.
- `fb-webhook`: `answerOurs()`, `askOwner()` (shared by comments and our inbox). READ_PEOPLE is in every shop's Messenger and comment prompt.
- `shopPicker.ts`: English button texts on the design cards for English writers.
- `chat-learn` + `chatInsights.ts`: learns what voice-typed words mean; "says" lessons are used from the first person.
- `mira-test`: runs the real ourMira code, so the morning check tests what customers get. 9 new tests from real chats (`20261225_mira_golden_real_chats.sql`).

## Research behind it
Study of real chats Dec 18-25, and BanglAssist (arXiv 2503.22283) on Bangla-English mixing in customer service.

## Test
`select _mira_selfcheck_start();` wait 2 min, `select _mira_selfcheck_eval();` then read the last row of mira_selfcheck.

## Security
No new table, no new public function. mira-test needs the cron key. NAIRA's gate, secret check and sure gate still run on every reply.

## Undo
Remove the `answerOurs` line in onMessage (the ready answers come back) and redeploy with deploy-list.txt.

## Store update
None (server only).

## 09:45 update: number given → WhatsApp voice
`_shared/leaveVoice.ts`: in our own inbox and page comments, anyone who writes a mobile number is asked kindly to leave a voice message on WhatsApp 01719188777; the team will certainly contact them. MIRA words it; code adds the sentence if she forgot. Self-check: `contact`, `r_number`.
