# STUDENT MODE · CHECK (Dec 2 2026, for MD YOUSUF KHAN)

## What a STUDENT sees
- Settings: the same bars as everyone.
- WORKSPACE (student): M MODE · 01 NOTES · 02 STUDY ROUTINE · 03 PRACTICE TESTS · 04 TASKS & REMINDERS · 05 WRITER · 06 WEBSITE · 07 ROSE ACCESS.

## Each part: file, data, state
| Part | File | Data | State |
|---|---|---|---|
| NOTES | WorkspacePage.tsx (CrudSection, NOTES) | study_notes (RLS on) | Works (add / edit / delete). |
| STUDY ROUTINE | WorkspacePage.tsx (ROUTINE) | study_routines (RLS on) | Works. No reminder at class time yet. |
| PRACTICE TESTS | WorkspacePage.tsx (TESTS) | practice_tests (RLS on) | Works. |
| TASKS & REMINDERS | same as personal | user_tasks | Same gap as personal: REMIND AT sends nothing. |
| WRITER | desktop/WriterPanel.tsx | this device | Works. |
| WEBSITE / ROSE ACCESS | StorePanel.tsx / DomainAccess.tsx | | Work. Question for the owner: should a student see WEBSITE at all? |
| ROSE's study knowledge | utils/roseFiles/study/*.ts (45 files: class 1–12, SSC/HSC groups, diploma 19 subjects, BSc 8, admission, job prep) | | One file per class/subject — good. |
| ROSE's student guide | utils/roseFiles/studentMode.ts | | Updated today: 06 WEBSITE, 07 ROSE ACCESS, and "cannot save from chat yet". |

## Personal vs Student — how ROSE talks
- Both can ask anything about the world; ROSE searches Google live for news, prices, results, admission dates.
- Student: explains step by step, makes MCQs and quizzes, keeps it educational.
- The chosen personality (Settings › VOICE & LANGUAGE › Personality) decides the words: each one has its own file in utils/roseFiles/personalities/ (e.g. PROFESSIONAL = "জি", "আপনি", never জান/বস; GF MODE = তুমি, জান/সোনা/বস). Changing the personality changes every reply.

## To fix (after the owner's OK)
1. Same as personal: real reminders, ROSE adds notes / routine / tasks from chat.
2. NOTES, ROUTINE, TESTS, TASKS, CONTENT into their own files.
3. Decide: hide WEBSITE for students?
