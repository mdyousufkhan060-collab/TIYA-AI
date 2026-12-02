# ROSE for Windows (desktop/)
LOCKED (owner MD YOUSUF KHAN OK, Dec 2 2026). One app from the Microsoft Store: the ROSE site + the built-in PC helper.
- src-tauri/: the app (Tauri 2). Opens https://www.myrosebd.com/app, tray icon near the clock, X hides to tray, starts with Windows.
- helper/rose_helper.ps1: the PC helper (also inside public/pc-helper/ROSE-Helper.zip). New: read_screen / click / type_into / key / scroll / focus_app for the see → think → act agent (src/lib/pcAgent.ts).
- After sign-in the site shows ALLOW PC CONTROL? (src/components/desktop/DesktopAllow.tsx); Allow pairs the helper without a code.
- msix/: Store package manifest (identity of Store app 9P2HP5T8T8S5 — never change it) and logos.
- Build: GitHub → Actions → "ROSE Windows" → Run workflow (version higher than the Store's). Download the .msix and upload it in Partner Center → ROSE → Packages.
