# A shop's buyers get shop answers only (owner, Dec 26 2026 01:01)
**Asked:** when our customers use MIRA, she must answer their buyers about the shop's goods, kind by kind, never about websites.
**Found:** the live `sales_talk` text has a part that sells MY ROSE BD websites (connect a Page, 15 days free, plans). It went into the prompt of EVERY shop (Messenger, comments, website chat).
**Changed (own file `_shared/shopMira.ts`):**
- `shopTalk()` cuts that part for every shop except MY ROSE BD. The database text itself is not changed.
- `shopCraft()`: 20 kinds of goods (clothes, shoes, beauty, food, grocery, gadgets, medicine, borka, furniture ...): what to ask, what to say, what never to claim; at most 3 kinds, picked from the buyer's words and the shop's products. Plus the moments every shop has (price, original?, late order, wholesale).
- `onlyShop()`: a sentence about websites, plans or MY ROSE BD is taken out if the AI still writes it. "কে বানাইছে" may be answered.
- Wired in fb-webhook (inbox, comments), rose-chat (website chat), mira-draft. mira-test: a case with `info` is tested as a customer's shop.
**Tested:** 26 questions on 9 made-up shops with the real AI: no website talk in any final answer; "original / pure" is said only when the shop wrote it, else the owner is asked. 10 unit checks. NOT tested: a real customer's connected Page (only our own Page is connected today).
**Safety:** no new table, key or public function. **Undo:** revert the commit and deploy the same list. **Store update:** none.
