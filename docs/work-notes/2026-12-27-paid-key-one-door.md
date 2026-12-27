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

## 13:15–13:40 check ("এটা যেন হান্ডেট পার্সেন্ট কাজ করে", "ফ্রী কি বসাইছি ওটাও দেখো")
Found and fixed:
1. **Google's new keys start with `AQ.`** (old: `AIza`). `set_my_shop_ai_key` and the AI KEY page's check knew only `AIza` and dropped the new ones without a word. Now both forms everywhere; the app sends the key once more by itself (`rose_shopkey2_`). The key goes in the header `x-goog-api-key`, never in the address (only the live voice socket still needs `?key=`; tested OPEN).
2. MIRA on our own Page read the key before the door was asked → no key at all. Fixed (`answerOurs`).
3. Two messages at the same moment shared one key box → every message now has its own room (`AsyncLocalStorage`, proven on the server with mira-test `{"rooms":true}`).
4. No answer from the AI → the tokens go back (`_premium_give_back`, service only, at most 114).
5. rose-pool, live voice token, shop chat on our key are counted from the owner's tokens.
6. Team jobs (rose-team, team-ideas), post check, 24-hour report and YES/NO follow-up stood still with the switch OFF → now the person's own free key (`_shared/keyRoom.ts`).
Tests: `live-lab {"door":true}` = does his own key open the live voice; `mira-test` uses his own free key while ours is shut (answer says `via`).
Limits that stay: one voice token could be used up to its life by a tampered app; listening/reading aloud is not counted while tokens are left.
Undo: git revert the commits of Dec 27 13:18–13:40; the SQL files are 20261227_premium_give_back_when_no_answer.sql and 20261227_own_key_new_google_format.sql.
