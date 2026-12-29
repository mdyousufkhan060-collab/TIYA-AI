# MIRA talks by voice in a shop's own chat (owner Dec 29 2026 15:53, 16:34; picture MIRA-voice-shop-mockup.png). First SILKZO.
What: round MIRA button on every page of silkzo.com → chat box. Buyer writes or presses 🎤 and talks. She finds the product and shows it, opens the order form in the chat,
writes name / mobile / address from the buyer's words, reads all back, and orders only after a clear yes. The green button does the same by hand.
## Files
- public/shopchat/chat.js (box, writing, voice; shadow box, so the shop's css / language file never touch it), chat.css, host-fashion.js (bridge to SILKZO's pages). Another shop front = a new host-*.js, chat.js stays.
- public/fashion/chatdoor.js (the button, in all.js by scripts/fashion-pack.mjs); shop.css last block (the "go up" button stands higher). Sound worker = /call/mic.js.
- supabase/functions/shop-talk (info, start, save, say), _shared/shopTalkBrain.ts (what she knows, how she talks, 5 tools). Table shop_talks, _shop_talk_open, _shop_talk_save (service_role only).
## Whose AI
Shop owner's own free key. Owner given AI (tokens bought + MAIN switch ON) → ours, 1 voice minute = 112 of his tokens, by the server's clock; tokens end → talk ends. NOT tried on the paid key.
SILKZO has no key of its own yet: it uses the main owner's own free key (OWN_SHOPS in shop-talk), the same key as Messenger's MIRA. A key under SILKZO's account takes over by itself.
No key → the box stays, answers come from the normal written chat (rose-chat), 🎤 = the phone's speech-to-text.
## Safety
Order: never sent by the server or by MIRA's word alone. chat.js looks itself for a clear yes after the last change (YES / NO lists), then presses the shop's REAL form button (store-shield, SMS code, price, stock as always). bKash etc.: only by hand in the form.
Limits: only from the shop's own address; 8 talks a day a person, 60 a shop, 3 at once, 6 minutes; written 30 in 10 minutes, 600 a day a shop. STOP ALL and the shop's own MIRA switch close it. No voice kept; words in INBOX with 🎤.
## Tested
/home/claude/sctest/t.py: whole order by voice (pretend line) and in writing, 390 / 320 / PC, light / dark, Bangla / English, too early, "না", no key. Real AI through live-lab: right tools, honest "কালো নেই", right total, order after yes.
Not tried: a real phone with a real voice. Test lines of visitor vtestclaude01 stand in SILKZO's INBOX.
stores.chat_ai of SILKZO turned ON (was off because there was no chat).
Undo: take 'chatdoor' out of scripts/fashion-pack.mjs and build. Store update: none.
