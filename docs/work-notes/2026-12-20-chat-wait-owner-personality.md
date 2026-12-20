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

## 3. Personality picked but ROSE talks the same (Play Store users, owner 13:08)
- Chat reads the setting on every message (prompts.ts) — fine. The LIVE voice talk builds its instructions once when it
  opens, so a mode picked while the talk was open was ignored until the next talk.
- New `src/hooks/useStyleRestart.ts`: when personality / emotion level / length / language / dialect changes during an
  open live talk, the talk closes and opens again by itself (~0.8 s). Wired in App.tsx (one call). Custom text is not
  in the key (typing would restart every letter).
- Test: open voice, go to Settings › ROSE & You › Personality, pick FUNNY, come back: the talk reconnects and answers funny.
- Undo: remove the useStyleRestart call in App.tsx.

## 4. Voice model row removed for everyone (owner 13:08: "মডেলগুলো যেন মানুষে না দেখতে পারে")
- RoseAndYouList.tsx: the 'Voice model' row is gone. The engine always used gemini-3.8-live (LOCKED Dec 3), the
  picker changed nothing. LiveModelPage stays in code, unreachable from the menu.
