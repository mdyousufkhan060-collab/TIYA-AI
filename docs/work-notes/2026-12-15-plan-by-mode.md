# My plan by mode + ROSE's Business words + GF Mode age gap (Dec 15 2026, owner OK)

## What changed
- `src/components/premium/MyPlans.tsx`: new prop `showBiz` (default true). Off → ROSE PREMIUM · YEARLY hidden; WEBSITE shown
  only if the user already owns a website (to renew); ROSE TOKENS always. `PremiumPage.tsx` passes
  `showBiz = isAdmin || account_mode === 'business'`. Mockup: rose_my_plan_by_mode_mockup.
- ROSE's knowledge: `roseFiles/plansAndModes.ts`, `personalMode.ts`, `studentMode.ts`, `premiumPlan.ts` — Business is turned
  on only by the ROSE team (SUPPORT); 18+ only; under 18 a parent takes Business with their own Gmail; ROSE talks about
  Business only when asked / the talk is about selling. Old wrong path "Settings > WORKSPACE > M MODE > BUSINESS" removed.
- GF Mode / Companion: `prompts.ts resolveEffectivePersona` and `App.tsx isMinorUser` — an UNKNOWN age now counts as
  under 18 (before, a user with no birth year could pick GF Mode).

## Checked, no change needed
- Only admin switches Personal / Student → Business (set_account_mode + protect_profile trigger). Minors blocked by
  admin_set_account_mode, protect_profile and can_use_business. Birth year cannot be changed by the user once set.
- After the admin switches: profile re-read every 2 min / on app return → Business bars + ROSE's Business mode text.

## Undo
- Revert this commit (frontend only).

## Policies white flash (Dec 15 2026 09:35)
- Settings › 06 › Policies: the iframe was bg-white, so each tap on All policies / Terms / Privacy… flashed white while the
  next page loaded. iframe now dark (App.tsx), and the 6 policy pages say color-scheme dark + html background dark.
