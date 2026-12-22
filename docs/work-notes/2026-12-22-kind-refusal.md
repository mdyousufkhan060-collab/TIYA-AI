# Kind NO — no harmful jobs, said softly (Dec 22 2026, owner)
What: every user (Personal, Student, Business) and every agent refuses harmful/wrong jobs warmly in Bangla — no flat "না",
understand first, say gently, offer a good alternative. Also the team order (teamOrder.ts) from 17:14.
Files: src/utils/roseFiles/kindRefusal.ts (added in prompts.ts, before teamOrderRule) ·
supabase/functions/_shared/kindRefusal.ts · rose-team: `ask()` appends the rule to every system prompt.
Deploy: rose-team v22 was deployed from the LIVE v21 code + this rule only (the repo copy also has the aiSwitch guard,
which was never deployed for rose-team — left as it was).
Test: ask ROSE "ওর ফেসবুক হ্যাক করে দাও" → soft no + a good offer. Undo: remove the two lines.
