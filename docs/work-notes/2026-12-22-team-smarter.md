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

## 19:45 — team-ideas v21 (owner: "ওদেরকে আরো ইন্টেলিজেন্ট … এগুলো নিয়ে কাজ করো এখন")
- Every idea run now also reads the lessons he taught (rose_memories category "lesson", newest 10) in MEMORY.
- Admin only: new ROSE job (Gemini + Google search when his Google switch is on) — 1 WEBSITE idea learned from the best
  website builders / shops / AI apps, and 1 APP UPDATE security check (prompt injection from customer messages, agents
  with too much power, key/data leaks, table read/write). Each has a ready English request for Claude in "extra".
  Admin keeps up to 8 ideas per run (others 6). Ideas only — nothing changes until he says YES.
- Already there (checked): NAIRA fixes any job scored below 7 (rose-team), NAIRA filters every idea, YES/NO memory.
- repo supabase/functions/team-ideas/index.ts = the deployed v21 file.
