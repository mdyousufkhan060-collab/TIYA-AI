# MIRA in every shop: every language, every district's Bangla (owner Dec 29 22:51, live 23:00)
- `_shared/anyLang.ts` (ANY_LANG, ANY_LANG_MONEY) inside `shopTalkBrain.ts`: voice and writing. Answers in the language of the buyer's last message; understands district speech, answers in standard Bangla; speaks the district's Bangla only when asked; prices always clear.
- Tests (live-lab, SILKZO setup, own free key, typed words, not a real voice): English, Urdu, Arabic, Chattogram, Noakhali, Barishal, Sylhet asked for: right. One Noakhali try gave no answer in 10 s, the next one did.
- Rule for later: the hearing hint must stay automatic in the shops (no Bangla-only languageCodes); only the word list may be added.
- Undo: revert, deploy shop-talk.
