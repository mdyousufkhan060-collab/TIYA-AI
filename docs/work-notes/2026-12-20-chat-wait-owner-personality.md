# Dec 20 2026 — typed chat wait + Personality hidden for the owner

## 1. Typed chat waited 49 s (owner: "হাই লিখছি কোন উত্তর নাই")
- Logs: his "Hi" 12:54:43, ROSE's answer 12:55:32. Nothing hung: on the free key, ownChat asks Google models one by
  one and waited 25 s for a silent model before the next.
- Change: `src/lib/ownKeyVoice.ts` → `waitMs()`: normal chat (maxTokens ≤ 1024) waits 12 s per model, voice 7 s
  (unchanged), long writing 25 s (unchanged). Model order / rest rules (ownKeyModels.ts) untouched.
- Test: phone, free key, type "Hi" — answer within ~12 s even if the first model is silent.
- Undo: put `opts.forVoice ? 7000 : 25000` back in both postJson calls.

## 2. Personality row hidden for the owner (owner OK 12:59)
- His talk comes from ADMIN HEART (prompts.ts leaves personality out when isOwner), so the bar did nothing for him.
  COMPANION / GF MODE showed 18+ locks because his account has no birth year (Dec 15 rule: unknown age = locked).
- Change: `RoseAndYouList.tsx` new prop `hidePersonality`; `VoiceLanguagePage.tsx` new prop `isOwner`;
  `App.tsx` passes `isOwner`. Response style stays (it is used for him). Everyone else unchanged.
- Undo: remove the prop pass in App.tsx.

## Found, not changed (waits for owner)
- Settings › ROSE & You › Voice model: the choice is saved but never used — the voice engine always uses
  gemini-3.8-live (owner's LOCKED rule, Dec 3 2026: one fast model for everyone). Play Store users complain the
  model "does not change". Decision asked: show it as "Auto" (no picker) or let the pick really work.
