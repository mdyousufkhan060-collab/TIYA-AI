# Why spoken words come out wrong, and what helps (owner Dec 29 22:40)
Test (hearLab.ts in mira-test, own free key, Google's voice + street noise 4 dB; not his own voice):
- "সিল্কজোর অর্ডার": today's way writes "সিলভার"; with a word list (custom_vocabulary) "সিল্কজো". Same with the new model gemini-transcribe-1.
- gemini-3.5-transcribe on the free tier takes only 3 requests a minute (429 after that) → ROSE falls to weaker models. gemini-transcribe-1 went on answering in the same minute.
Found in our code:
1. The word list is used nowhere (new at Google: up to 1,000 words, best under 100; live-transcribe, gemini-3.8-live and gemini-live-1 take it too).
2. Shop voice (shopTalkBrain.ts) and call (callBrain.ts) send inputAudioTranscription {} = no Bangla hint, no words.
3. sttChoice.ts / rose-stt ask gemini-3.5-transcribe first (3 a minute).
Plan (waits for his yes): own file hearWords.ts (fixed names + his shop's products + contacts he said yes to), into clientApi live setups, shopTalkBrain (products of that shop), callBrain; gemini-transcribe-1 first in sttChoice.ts and rose-stt (both LOCKED, need his word). Text of the talk: the hint once made ROSE silent on his phone (Dec 21) → a refusal must switch it off at once, as TX_KEY does.
# Follow-up messages (owner 22:41)
Now: one reminder at 20-23 h (leadNudge.ts): 9 sent since Dec 28, 1 came back. Meta lets a Page write only within 24 h of the person's last message. Idea: one more, 2-3 h after silence, by stage; texts shown to him, wait for his yes.

(Changed 22:51: shops keep automatic language, no Bangla-only hint; see 2026-12-29-every-language.md.)
