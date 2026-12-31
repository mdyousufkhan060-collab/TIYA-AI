# One voice, one answer; the whole business in one look (Dec 31 2026, his words 09:36 and 09:38)
What his log of 09:36-09:37 showed: the plan dates were said right once, but (1) the model also ran bill_list and read a bill after it; (2) at 09:37 two results came while she was speaking and each cut her sentence ("দোকানের পুরো", "আজ কারো মেয়াদ"); (3) then the live line closed and fell to the weak standard voice, which heard him as nonsense.
Looked up: Google's Live API pages (best with single calls; tools are non-blocking by default, so she talks while they run; keep the resume handle) and notes on voice agents (one joined tool, never a promise with nothing behind it, never talk over what is still playing).
Done
- src/lib/speakGap.ts (+test): every app note waits until her last word is really played; results that meet are given as one. Wraps the live line in clientApi.ts.
- Closed line: the reason is written in the voice log (live_closed); an "invalid" message opens the live talk again instead of the standard voice.
- Database business_facts() (migration business_facts): one look, only the caller's own business; customers' shops only for an admin; not for visitors. src/lib/businessKnow.ts (+test): tool business_look (chat, live, Premium, all members), "দেখছি" with nothing looked up → facts are given by the app; alerts spoken aloud are remembered 2 days; phone numbers hidden from the AI.
- agents.ts: team jobs get the same facts; "রোজকে ডেকে দাও তো" is no job.
Security: tried as admin and as another shop owner (only his own shop); anon has no right; walls [] and new shop ok.
Left: his own voice test; read live_closed in the log after it.
Undo: take gap.wrap out of clientApi.ts; take buildBusinessLookTool out of the lists.
