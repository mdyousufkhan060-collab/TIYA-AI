# Hear right, understand first, check before sending (owner Dec 30 08:14: "১ নম্বর শুরু করো, লাইভ করো")
**Word list** · server `_shared/hearWords.ts` (shop name, kinds, products, couriers; at most 90) → shopTalkBrain.talkSetup (every shop), callBrain (CALL MIRA), rose-stt. Browser `src/lib/hearWords.ts` (team, apps, his OWN shops and products, memory only, dropped when the Gmail changes) → clientApi live voice (both setups, beside the language hint) and ownKeyVoice. Shops: words only, never a language.
**New listening model** · gemini-transcribe-1 first, then gemini-3.5-transcribe (sttChoice.ts, rose-stt); both with audioTranscriptionConfig.
**Hear first** · `_shared/hearFirst.ts`: a way of thinking for shop MIRA (voice and writing) and CALL MIRA, no fixed lines.
**Second look** · `_shared/secondLook.ts`, in shop-talk "say" only: another AI reads the answer beside the shop's facts; wrong → written again with the reason; still nothing good → an honest line. No answer in 5 s → goes as before. One more free request per written answer on the shop owner's key. In VOICE the words go out while she speaks, so no check before; there only hear first.
**Safe** · a server that refuses the list: shop-talk and mira-call ask again without it (400); the browser switches only the list off (rose_hear_words_off).
**Tests** · second look 8 of 8 (wrong price, answer to another question, "নেই" though it is there, promised delivery day stopped; 4 right ones passed). "সিল্কজো" heard right with street noise by both models. Locked pass with the list opens. Voice, 3 questions in a row: right. 0.7–6 s per check.
**Not tested** · his own voice on his phone; long real street.
**Not changed** · fb-webhook (Messenger) needs his own word. Contact names are not in the list.
**Undo** · revert the commits of Dec 30 "Word list…" and deploy shop-talk, mira-call, rose-stt.
