# PC: ROSE looks inside drives/folders and asks which to open (Dec 16 2026, owner)
Owner: "মাই কম্পিউটারে যাইয়া এফ ফোল্ডারের ভিতর ঢুকো, ঢুকে নিজের থেকে বলবে এখানে কী আছে, কোনটা খুলব" — no fixed sentences.
- src/utils/roseFiles/pcBrowse.ts (new): browse rules for the PC agent brain (drive letters from speech "এফ/ডি/ই", list_folder first + open_path, tell up to 8 folders, ask one question, follow-up by half name / number / "পিছনে যাও").
- src/lib/pcAgent.ts: PC_BROWSE added to SYS_FULL (import + one line).
- src/lib/pcFiles.ts: planner rule "GOING INTO a drive or folder" (list_folder then open_path); the result lists folders first, numbered, and adds "কোনটা খুলব?" when it also opened the folder.
Desktop side unchanged (files.rs list_folder already allows D:\, E:\, F:\ — never C:\Windows etc.).
Test: ROSE on PC (reload) → "মাই কম্পিউটারে গিয়ে ই ড্রাইভের ভিতরে ঢোকো" → E:\ opens + numbered list + question → "দুই নম্বরটা খোলো".
Undo: remove the PC_BROWSE import/line and the two pcFiles.ts edits.
