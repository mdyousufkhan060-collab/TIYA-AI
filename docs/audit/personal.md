# PERSONAL MODE · CHECK (Dec 2 2026, for MD YOUSUF KHAN)

## What a PERSONAL user sees
- Settings (same 10 bars as everyone): ABOUT & GUIDE · CONNECTIONS · VOICE & LANGUAGE · PHONE CONTROL · CHATS & MEMORY · PRIVACY CONTROLS · PREMIUM · WORKSPACE · HELP & FEEDBACK · APP UPDATE.
- WORKSPACE (personal): M MODE · 01 TASKS & REMINDERS · 02 CONTENT STUDIO · 03 WRITER · 04 WEBSITE · 05 ROSE ACCESS.
- PC menu: Home · Chat · PC Control · Settings · Support.

## Each part: file, data, state
| Part | File | Data (Supabase) | State |
|---|---|---|---|
| TASKS & REMINDERS | WorkspacePage.tsx (CrudSection, config TASKS) | user_tasks (RLS on, 2 rules) | Add/edit/tick works. **REMIND AT does nothing yet: no notice is sent.** ROSE cannot add a task by voice/chat yet. |
| CONTENT STUDIO | WorkspacePage.tsx (config CONTENT) | content_items (RLS on) | Works as a list. ROSE cannot save an idea here from chat yet. |
| WRITER | desktop/WriterPanel.tsx | this device only (localStorage) | Works. |
| WEBSITE | workspace/StorePanel.tsx | stores … | Opens the website builder. |
| ROSE ACCESS | workspace/DomainAccess.tsx | | Works. |
| ROSE's knowledge | utils/roseFiles/personalMode.ts | | **Out of date**: talks about a "priority" field that does not exist and does not know 04 WEBSITE / 05 ROSE ACCESS. |

## To fix (one by one, after the owner's OK)
1. ~~Reminders~~ — DONE Dec 2: at REMIND AT a ROSE notice goes to the bell (Supabase cron rose-task-reminders, user_tasks.reminded_at).
2. ROSE adds tasks and content ideas from chat or voice ("কাল ১০টায় বিল দেওয়ার কথা মনে করিয়ে দিও").
3. TASKS and CONTENT STUDIO move out of WorkspacePage.tsx into their own files (one feature = one file).
4. ~~Update personalMode.ts~~ — DONE Dec 2 (ROSE knows the 5 bars and says honestly what it cannot do yet).
