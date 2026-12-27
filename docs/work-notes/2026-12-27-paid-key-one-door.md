# Our paid Gemini key: one door (owner, Dec 27 12:18, 12:19, 12:39)
Asked: MAIN switch OFF = nobody, not Claude, not the team; only the owner turns it ON, from his own Gmail; ON = only the Gmails HE switched AI on for; one switch stops everybody.
- **MAIN switch**: ADMIN › Money › Prices & AI keys › SERVER AI (`site_settings.server_ai_on`). ON only by the owner's login (`_is_main_owner`, trigger `guard_main_ai_switch`), OFF by any admin or by the watcher (money gone). It never comes ON by itself (replaces the "3 good answers" rule of 2026-12-27-free-key-takes-over.md).
- **One Gmail**: ADMIN › CUSTOMERS › his Gmail › AI · API KEY › SERVER GEMINI / SERVER GROQ (`profiles.ai_gemini/ai_groq`, `ai_paused`). Buying or giving tokens alone does not open it. The admins' Gmails: only by the owner (trigger `guard_admin_ai`). The owner's own Gmail is OFF now; ON = our Page's MIRA, team jobs and tests may use the key.
- **Views**: `ai_given_keys` (MAIN) for functions that first ask premium_consume / server_ai_ok_*; `ai_server_keys` (MAIN + owner's Gmail) for our own jobs. Code: `_shared/givenKey.ts`. The old secret keys are never read. `scripts/security-doors.mjs` stops a build that goes round it.
- Tested in one rolled-back transaction, 13 steps: program / other admin / customer turn it ON = refused; MAIN ON with nobody given = 0 people, 0 shops, 0 for us; one given = only he and his shop; paused = no; MAIN OFF = nobody; money gone and back = stays OFF.
- Open question to him: a Gmail switched ON without tokens (or after its Premium month ended) is not counted, so it is unlimited on our money (`premium_consume_own`, rule of Dec 1). Proposed: switch ON *and* tokens left.
- Undo: git revert + drop the two triggers; keys stay in the vault.

## Dec 27 13:09 (owner: "হ্যাঁ … টোকেন শেষ হলে সুইচ অন থাকলেও চালাতে পারবে না, জিরো দেখাবে, মেসেজ আসবে, ফ্রিটা চলে আসবে অটোমেটিক")
- Rule now: MAIN ON + his Gmail ON + running month + tokens left. The open question above is answered.
- DB: premium_needs_switch_and_tokens, premium_last_tokens_round_to_zero. App: premiumSwitch.ts (same rule), whichKey.ts (reason "tokens finished"), useTiyaLiveVoice.ts (a running voice talk goes on by itself on his own key), App.tsx (new tokens → Premium voice again without a reload), AdminCustomers.tsx (chip says what really runs: PREMIUM / NO TOKENS · FREE KEY / SWITCH OFF · FREE KEY / PAUSED).
- Tested rolled back: 10 tokens = 3 replies → 7, 4, 0 → refused, 1 message, shop chat too; new tokens open it again; month over = told once. Not tried on a real customer's phone.
