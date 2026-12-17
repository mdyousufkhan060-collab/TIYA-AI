# Inner bars open by themselves — no double tap (Dec 17 2026 23:20, owner screenshots Settings › 02 ROSE)
Before: tap 02 ROSE → 2.1 Settings + 2.2 About; then another tap on 2.1 to see Connections… (double tap).
Now: tap 02 ROSE → 2.1 Settings is already open with 2.1.1–2.1.5 under it. Tap 2.1 folds it, tap again opens.
Top bars (01, 02, 03…) still open one at a time. Personal / Student keep their one-list menu (no change there —
grouped bars stay Business/admin only, owner rule).
## Files
- NEW src/lib/menuOpen.ts (innerOpen / innerToggle, "-key" mark in the menu path)
- src/components/desktop/RoseNav.tsx (Settings menu, phone + PC), PcMenu.tsx (PC ☰), PinkMenu.tsx — inner groups
  (depth ≥ 1 with children, not custom blocks) open by themselves.
## Undo
git revert this commit.
