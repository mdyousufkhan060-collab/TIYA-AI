# A buyer who comes back + reviews with Gmail, in every shop's MIRA (owner Dec 30 11:57, 11:58)
**Asked** · remember him however long ago (same browser, or signed in with Gmail); say the date and product; one person's things never to another; take a review by voice, only signed in with Gmail and only from a real buyer, it stands under the product.
**Database** · migrations/20261230_shop_memory.sql: shop_memory, shop_memory_orders (nobody can read), shop_remember, _shop_memory, _memory_orders, _shop_forget, add_gmail_review. Run Dec 30 12:10 on his word ("ঠিক আছে বসাও তুমি"). Tested with made-up people, rolled back: stranger, other Gmail, no Google, wrong phone, signed out, not delivered, twice = all refused.
**Code** · _shared/shopMemory.ts, shopTalkBrain.ts, shop-talk (info greets, forget, start and say know him); public/shopchat/remember.js, chat.js (back, reviewCard, signIn, sendReview), both hosts and doors, V = 11.
**Rules** · no address / phone / old talk ever goes to MIRA; signed out after a signed-in visit = closed until he signs in; an answer to a known buyer is never kept for others (keptAnswers); the review is his own words, good or bad; bad words, links, numbers wait for the shop.
**Seen live** · silkzo.com 12:23: greeting with the date, product card, "হ্যাঁ" → asked the size, forget button empties the row (one chat line "(পরীক্ষা)" stays in SILKZO's INBOX).
**Left** · a real sign-in with Google for a review and back; the first real buyer who comes back.
**Undo** · revert the commit, deploy shop-talk; the two tables may stay.
