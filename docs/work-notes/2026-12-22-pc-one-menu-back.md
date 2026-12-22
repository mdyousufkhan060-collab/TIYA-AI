# PC: one ☰, BACK goes home (Dec 22 2026 17:49, owner)
- PcMenu.tsx: the menu's own header (☰ · logo · ROSE) is hidden — the top bar has the only ☰.
- App.tsx: deskHome() — on-screen ‹ BACK on PC/WRITER/TEAM pages goes straight to the PC home and closes the menu.
  HOME bar (pickPc 'dashboard') closes the menu. An effect closes the menu whenever desktopTab lands on 'dashboard'
  from another page (so the settings pages' own ‹ back also comes home clean).
- Checked on his ThinkPad ROSE app (Ctrl+R after deploy): ☰ opens menu; PC status, Live work, Files, Writer, Safety,
  My recipes, Chats, Connections, My ROSE shop all open; BACK / ‹ land on home with the menu closed.
Undo: revert the three commits of 17:50–17:56.

## 18:02 update
- Top bar spans the whole width (col-[1/-1]); the ☰ menu opens BELOW it in column 1 (row-start-2), so ☰ · logo · ROSE never move.
