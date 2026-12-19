# 2026-12-19 — The team learns from its own mistakes (agent_lessons)

Research used: Reflexion (past failures written as plain words and put into the next prompt), support-bot practice of turning
every human correction into a stored rule, and the warning that a self-learned memory needs checkpoints (wrong lessons spread).
So lessons come only from two trusted sources and the owner can switch any lesson off.

What was built
- Table agent_lessons (RLS: business owner / admin can read and set active; nobody else). Migration 20261219_agent_lessons.sql.
- Trigger lesson_from_naira (business_approvals insert with "NAIRA মিরার উত্তর আটকেছে") → kind 'avoid' (customer text, stopped
  reply, reason) + owner notification "মিরা একটা ভুল থেকে শিখল".
- Trigger lesson_from_owner (business_messages status → owner_replied) → kind 'example' (customer text + the owner's own answer)
  + notification "মিরা আপনার উত্তর থেকে শিখল".
- _shared/agentLessons.ts lessonsFor() → newest 8 avoid + 8 example lines; fb-webhook v31 adds them to MIRA's prompt (comments +
  Messenger). Data always beats a lesson.
- Seeded the real Ebrahim mistake (trial "started" + ৳249) as the first avoid lesson.
- Tested: both triggers in a rolled-back block; 22 live files identical to repo; mira-test with lessons → no false promise.
Undo: drop the two triggers, remove `lessons,` lines + import in fb-webhook. Switch one lesson off: update agent_lessons set active=false.
Store update: none.
