# 3.3 Phone control new look (Dec 19 2026)
Owner OK on phone_control_mockup.png.
- New `src/components/settings/PhoneControlList.tsx`: header count "n / 9 on" + bar, one-line safety note,
  A Basic (+ ALLOW ALL) · B Advanced · C Actions (Quick actions, My recipes). ON green outline, ALLOW red. Square, ☀/🌙.
- `AboutLookPhonePages.tsx` PhoneControlPage main return → PhoneControlList; permission checks, ALLOW / turn-off handlers,
  the "ROSE Access blocked" guide and the Play-build ROSE Access filter are unchanged (passed in).
Security: UI only; Android permissions still asked by Android itself.
Undo: git revert.
