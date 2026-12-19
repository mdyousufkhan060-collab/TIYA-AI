# ChatGPT-style menu rows (owner OK Dec 19 2026 19:53, mockups setmock admin/business/personal/student)

What changed (look only — numbers, names, order, taps unchanged):
- New file src/components/nav/SettingsRow.tsx: NavCard (one square card), NavRow (row: plain icon · small number · name + small line · ›/⌄), PlainIcon, navPal, NAV_RED.
- src/components/desktop/RoseNav.tsx: `bar()` now draws NavRow; bars sit in NavCards (Business: one card under MENU; Personal/Student: one card per section). Bars inside any open bar hang on one red line (was Business only, in the group colour).
- src/components/admin/AdminNav.tsx: `bar()` draws NavRow; the 5 parts sit in one card; emojis shown as line icons (EM map; unknown emoji stays).
Test: myrosebd.com/app › Settings (Personal, Student, Business user) and Admin; ☀/🌙 both; tap a bar → its bars open under it on the red line.
Undo: revert commit a13c5db.
Android: no new APK (app shows myrosebd.com/app). Microsoft Store: nothing needed.
