# 6.3 My plan — one colour family (Dec 19 2026)
Owner OK on myplan_mockup.png.
- New `src/components/premium/PlanLook.tsx`: PlanHead (A My plans · B Summary · C Admin only), PlanSummary (Plan, Valid until,
  ROSE tokens left, Daily limit + how tokens work), usePlanColors (☀/🌙).
- `MyPlans.tsx` Bar: square, plain icon, title in text colour, status tag only coloured (green on, red ENDED, grey otherwise);
  pick chips black/white instead of blue. Buying flows (bKash) unchanged.
- `PremiumPage.tsx`: heads + PlanSummary instead of the coloured InfoRows and the yellow note.
- `AccountCard.tsx` (Gmail card, used everywhere): plain white/black, no pink border/shadow, plain logout.
Security: UI only. Undo: git revert.
