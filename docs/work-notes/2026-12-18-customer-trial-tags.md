# Admin › Customers: trial vs paid tags (Dec 18 2026, 22:25)

- Problem: a new Business user (Unique fashion) on free days showed ROSE PREMIUM + PAID. The ROSE Business free month
  (app_yearly_subs.status = 'trial') was counted as premium/paid.
- AdminCustomers.tsx: yTrial / webTrial. List row tags now: ROSE PREMIUM | ROSE TRIAL · nD | ROSE FREE, and
  WEBSITE | WEBSITE TRIAL · nD. The stage chip shows only when it adds something (ONLY LOGIN, LEFT, PAID without other tags).
  Gmail page: ROSE tile "FREE TRIAL" + days, ROSE bar chip "FREE TRIAL · nD LEFT".
- CustomerReach.tsx stageOf: yearly 'trial' → TRIAL (days from website trial, else ROSE trial), never PAID.
- Undo: revert this commit.
