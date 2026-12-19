# Admin 05 Team & app: parts open one under another (owner OK Dec 19 2026 20:57, team_a/team_b mockups)
- New src/components/admin/AdminStacked.tsx: A · B · C … sections, square cards, no tabs.
- AdminScreen.tsx: g_team (5.1), g_send (5.2), g_health (5.3) use AdminStacked instead of AdminMerged tabs. Same parts, same components inside.
- Not yet done from the mockup: the 4 number tiles on top of each page; the inner parts keep their own old look (restyle each later). 5.4 Admin guide unchanged.
Undo: switch those three lines back to AdminMerged.
