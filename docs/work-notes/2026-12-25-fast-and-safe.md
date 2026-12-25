# Faster and safer with many people and many products; the team answers like a person (owner, Dec 25 2026 15:37)
**Asked:** check the security well, see how the big platforms do it, no slowing down with thousands of people or many products, ROSE's team must understand what a person wants.
**Found and fixed**
1. A shop with 1,000 products: the product list took 1,119 ms in the database, because "may this person see it?" was worked out again for every product. Now once per question: 2.8 ms. Migration `20261225_fast_and_safe.sql`, 217 rules rewritten in the same meaning. Checked in a rolled-back test: 11 people x 186 tables, before = after.
2. 31 missing indexes + 5 for busy look-ups (PC commands, shop owner, e-mail, product list).
3. Payment screenshots: the upload rule compared the shop's NAME instead of the file's folder, so uploads were refused. Fixed, at most 60 an hour per shop.
4. A visitor without login lost every direct write right on every table (was only stopped by row rules; now two locks).
5. Attack test: one shop owner tried to read, change and delete another shop's rows in every table with store_id, and to change his own protected fields. Nothing worked.
6. No secret keys in the repo (search); npm audit: 0 known problems.
**Team**
- Comments on our page got the old ROSE app prices (249...) for a website question: the 5 old rows in business_products are switched off (not deleted); our comments now use the same brain as our inbox.
- `_shared/chatSense.ts`: does not ask for the number again, does not repeat "15 days", answers a repeated cost question in a new way, worry first, two messages at once = one answer.
- HUMAN_LINE (understand first) now also in every shop's live chat (rose-chat).
- The daily test only ever ran the first 24 of 31 questions: now another mix every day, 36 questions, 36/36 on Dec 25.
**A new rule on a table:** use `store_id in (select _public_store_ids())`, never `is_store_public(store_id)` on a big table.
**Undo:** MIRA: git revert + deploy-list. Database: the old rules are in git history of earlier migrations; `is_store_public` etc. still exist.
**Left:** see the owner list (2-step logins, Vercel limit, private repo).
