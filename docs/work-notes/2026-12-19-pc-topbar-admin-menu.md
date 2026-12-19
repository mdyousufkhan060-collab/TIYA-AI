# PC top bar + admin left menu (owner OK Dec 19 2026 20:48, admin_frame_mockup)
- src/components/desktop/DesktopHub.tsx DesktopTopBar: look only — square 36 px buttons, calm colours, light/dark from usePanelLight; ADMIN = thin amber tag (filled when admin is open); Online chip; mic (red), camera, bell (red count), NEW ☀/🌙 (the one switch), avatar + name, red logout. Same jobs as before.
- src/components/iris/IrisButton.tsx: PC RAFI button = thin violet square tag (phone look unchanged).
- src/components/desktop/PcMenu.tsx: aside square/flat (white or #0B0B0D); ☰ square; small round logo + "ROSE"; admin "‹ Back to ROSE" small square row; the 👑 ADMIN line and the DARK pill removed (switch now in the top bar); RoseNav on PC gets noSun.
Undo: revert the commit. Store updates: none (web; Windows/Android apps load myrosebd.com).
