# Menu clean-up: no button twice (Dec 15 2026, owner OK — mockup rose_personal_student_menu_after_cleanup)

## What changed
- `desktop/PcMenu.tsx` buildMenuTree: Personal My day without Scan & learn; Student Study + NOTES · WRITER · TASKS (ws: keys →
  Workspace views); Settings group without APP UPDATE; ABOUT & GUIDE is titled GUIDE · SET UP for Personal / Student and the
  separate HOW TO SET UP bar is gone. `dailyBars` takes `ws` too.
- `desktop/RoseNav.tsx`: prop `noSun` — no second ☀, follows the header ☀ (usePanelLight). SettingsHub passes `noSun`.
  SUB lines for ws:notes / ws:writer / ws:tasks.
- `settings/AboutLookPhonePages.tsx` AboutGuidePage: prop `onOpenHowTo` → a HOW TO SET UP bar inside; title GUIDE · SET UP.
  App.tsx passes it for Personal / Student; HOW TO SET UP's Back returns to GUIDE · SET UP for them.
- `settings/DeveloperPrivacyPages.tsx` Privacy controls: MICROPHONE PERMISSION and PRIVACY POLICY & TERMS bars removed
  (pages still open by voice); API KEY SECURITY text now true (Business shop key kept encrypted on the server).
- ROSE knowledge `roseFiles/appSettings.ts`: the new menu for every user type.
- `docs/button-map.md` + E:\ROSE Studio\ROSE-Button-Map.html updated.

## Test
Personal Gmail: Settings shows 01 Chats · 02 My day (6) · 03 Settings (5) · 04 Guide · Set up · 05 Support; one ☀.
Student Gmail: 03 Study has 7 bars incl. Notes · Writer · Tasks. Business: no How to set up, no App update bar.

## Undo
Revert this commit (frontend only).
