# ROSE called him "ইউসুফ ভাই" (Dec 20 2026 11:24)
- His rules (adminHeart.ts, adminMaya.ts, LOCKED): call him only "ইউসুফ", তুমি, soft মায়া tone, never ভাই/বস/স্যার.
- Cause: the RAFI-calling rules added Dec 18 (irisForRose.ts, agentTalk.ts) said "by name (ইউসুফ ভাই / বস)" with the example "সাবধানে কথা বলবেন ইউসুফ ভাই…" — the model copied it into normal talk.
- Fix: both now say "by his name only (ইউসুফ — never ভাই / বস / স্যার)", examples without ভাই. No server brain file had the words.
- Also: avatar loops re-made from the owner's originals with a 0.3 s seam (the 1 s cross-fade showed two faces = blurry face while talking) at crf 20.

## 11:38 update
- Still heard after the fix: 8 of her old replies in user_chat_messages say "ইউসুফ ভাই"; they are read back to her as recent talk (prompts.ts buildMemorySummary, premium getHistory) and she copied them.
- New roseFiles/ownerName.ts cleanOwnerTitle(): removes ভাই/ভাইয়া/ভাইজান/বস/স্যার right after ইউসুফ. Used in the recent-talk summary, the premium voice history, and on every new ROSE reply saved to the chat (App handleAppendVoiceMessage). Old rows in the database are not edited.
