# ROSE's diary about the admin — care with memory (Dec 15 2026)
Why: owner wants ROSE to care for him like a person, by understanding, not set lines. ADMIN_HEART already had the way of talking; what was missing was memory across days (research: generic comfort comes from treating each talk as new; proactive care must come from remembered context).
What:
- Table admin_journal (user_id, day, note ≤1200, updated_at). RLS: only the signed-in owner of the row reads/inserts/updates; anon none; no delete/truncate.
- src/lib/adminJournal.ts: writeJournal(uid) — at most every 20 min, when he wrote ≥3 new messages today, ROSE (his own free Gemini key) writes ≤3 Bangla lines: work, how he was, what was left; merged into today's entry. journalLine() — the last 4 days for his prompt, with the rule "come back to ONE thing, once, never as a report, never during a task".
- src/hooks/useAdminJournal.ts: load on open; write when the app goes to the background and every 20 min. Only when isOwner (admin + his Gmail).
- Wiring: App.tsx (+2 lines), prompts.ts owner part (+2 lines).
Test: talk to ROSE for a few messages, switch away → a row for today in admin_journal; next talk ROSE may mention one thing naturally.
Undo: remove the 2+2 marked lines; the table can stay.
