# MIRA keeps what the shop's owner answered (owner 14:00: "হ্যাঁ কর ওইটা শুরু করো")
**How** · a buyer asks what is written nowhere → ask_shop → bell of the owner + a row in shop_taught (waiting). He answers in INBOX › Website chat as before. When anybody opens the shop's chat (shop-talk "info"), learn() looks for answers, the owner's OWN free key judges them, a general one is kept as one line and stands in the shop's facts (voice and writing). He gets "🧠 MIRA শিখেছে".
**Never kept** · one person's matter, address, number, price, discount, stock, today / tomorrow (mayKeep), automatic replies. The buyer's id is wiped when the question is done or after 7 days. Kept lines count 180 days.
**Files** · _shared/ownerTaught.ts, shop-talk (askshop, info), shopTalkBrain.ts (shopFacts), sellerMind.ts (ask_shop code), public/shopchat/moretools.js (product), migration 20261230_shop_taught.sql. Shops without their own key learn nothing (no AI).
**Safe** · table closed to all; shop_taught_list / shop_taught_drop only for the shop's owner and people with chat right.
**Tested** · 9 cases with a made-up shop, 5 answers judged by the lab, one answer from a taught line. Not yet with a real buyer.
**Left** · the MIRA LEARNED list with DELETE in INBOX: mockup sent, waits for his OK. When fb-webhook is deployed next time it gets the taught lines too (shopFacts).
**Undo** · take taughtLines out of shopFacts and deploy shop-talk.
