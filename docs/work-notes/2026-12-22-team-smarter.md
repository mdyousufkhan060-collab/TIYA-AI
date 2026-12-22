# Team smarter — every job learns from the owner (Dec 22 2026)
Owner: "ওদেরকে আরো ইন্টেলিজেন্ট তৈরি করার ব্যবস্থা করো" (+ "যেগুলো করতে পারো কমপ্লিট করে ফেলো").
Already there before: LEARN_FROM_BOSS (voice/chat saves lessons in rose_memories, category "lesson"), team-ideas learns from
his YES/NO + playbook + IRIS brief + NAIRA check, agent_lessons for MIRA customer replies.
Missing (now added): the TEAM LIVE worker (edge function rose-team) used none of it. rose-team v23 `work()` now adds to every
job: his lessons (rose_memories lesson rows of that user, for that agent or general, newest 10), jobs he said NO to (5),
the owner-approved playbook (agent_playbooks) and this week's real news for the lane (teamBrief). Server key, own rows only;
safety rules stay first. Deployed from the live v22 code + this block (repo copy patched the same way).
Test: TEAM LIVE → give MIRA a job after teaching her a lesson by voice ("মিরা, পরের বার ...") → the result follows it.
Undo: redeploy v22 (remove the learn block).
