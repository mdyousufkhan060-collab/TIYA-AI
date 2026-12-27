# Bill: right logo, live discount, sent by name · ROSE bubble drags every time (owner, Dec 27 2026 18:16)
- api/invoice.js: MY ROSE BD black rose (icons/shop-admin-512.png) in place of the old blue neon logo; SAMPLE bills.
- DB (migration 20261227_sample_bill.sql, applied 18:2x): sample_bills (server only), admin_sample_bill, _store_bill_parts (which discount a payment had: 1-YEAR OFFER, N months together, Refer & Earn; from the amount and the offer that ran when it was PAID, so right after an offer ends too), _inv_from_store (full price, %, note, free domain line, the shop's name), admin_bill_shops, admin_bill_offer.
- src/lib/billSample.ts ("আমার নামে একটা বিল দেখাও"), src/lib/billSend.ts ("SHAD SODAI-এর বিলটা পাঠাও" → newest bill of exactly that shop to its Gmail at once; two fit / none → nothing sent; same bill not twice in 10 min), wired in billTool.ts, clientApi.ts note, roseFiles/bills.ts.
- public/pc-bubble.html: pointer capture; a quick pull left the ball before the first move was seen. No Windows update needed; ROSE must be closed fully once and opened again.
Tested: rolled-back payment of 9,000 → bill 18,000 − 50 % 1-YEAR OFFER, domain line, shop name; a customer gets "Admin only"; walls {} , new shop ok; 20 spoken sentences for the shop names; bubble fast / slow pull and tap. No mail was sent to anybody.
Undo: revert the commit; the old functions are in earlier migrations.

## 18:26 (owner: no "SAMPLE" word ever; better lines at the bottom; web development company; the customer's website name and type from the server)
- api/invoice.js: strip WEBSITE NAME · ADDRESS · TYPE, "Web Development Company", new notes and bottom lines. A bill looked at before payment is plainly UNPAID (no number, no QR, no "Verified"), so it can never pass for a paid one. api/_siteKind.js = kind per design.
- supabase/migrations/20261227_bill_website.sql: column site, _bill_site, trigger inv_site, invoice_by_token, admin_sample_bill. Applied 18:36.

## 18:34 (owner: "ডিজাইন আগেরটাই রাখো, শুধু কোন কোম্পানি কোন নামে নিচ্ছে থাকবে")
- The first design is back (top line, notes, no extra strip). Inside BILLED TO: company name (stores.name as written), Gmail, website address, website kind. All from the server by itself.
- Kept from 18:26: no SAMPLE word, UNPAID before payment, "Web Development Company" in the lines at the bottom.
- Checked: walls empty, new shop ok, customer gets "Admin only", all 6 shops give the right name/address, preview test rolled back.

## 18:38 (owner: the company's Gmail, phone, address; everything a proper invoice has)
- BILLED TO: company name, Name, Gmail, Phone, Address (stores.owner_name / phone / address + city). Right box: period, plan, website, kind. Top right: Payment status. A missing thing is left out, never guessed.
- supabase/migrations/20261227_bill_website_contact.sql applied. The key is "shop" (not "site"), so the page still live shows name/phone/address and no extra strip.
- Vercel refused the deploy at 18:36: "Deployment rate limited, retry in 24 hours" (free plan, too many pushes in a day). Push less, several jobs in one push.

## 18:42 (owner: taken on / valid until on the bill; the bill goes by itself after an online payment, checked in the database first)
- Bill page: PLAN box = plan, Taken on, Starts (a renewal: the day the old plan ends), Valid until, website, type.
- Dates come from the real plan (website_access.ends_at, app_yearly_subs, profiles.paid_until), trigger inv_auto. Before, a renewal showed today + months (wrong).
- Sending: trigger puts online payments (TrxID) in auto_state 'queued' -> cron bill-auto every 2 min -> edge function bill-auto (fromOurTimer first, STOP ALL respected) -> _bills_to_send() -> _bill_wrong() compares payment approved, amount, Gmail, TrxID, plan, end date -> mail (_shared/billMail.ts) -> note to the owner "Bill sent". Does not fit / 4 failures / no answer = 'hold', not sent, note to the owner. Never twice.
- Found and fixed: a ROSE credits payment made TWO bills (premium + plan); now one.
- Cash and hand-made bills still wait for his word.
- Tested rolled back: 9,000 Tk 12 months, renewal, wrong plan in DB (held), too little money (no bill), credits (one bill).
- Undo: cron.unschedule('bill-auto'), drop trigger inv_auto.

## 18:51 (owner: a bill he asks for is shown to him first, then sent)
- billTool.ts: a hand-made bill opens on the screen by itself (voice, chat, Money › Bills › MAKE BILL), then "ঠিক আছে? পাঠিয়ে দেব?"; sent only after his yes. "No bill yet, send it" no longer sends unseen. `onScreen` = his yes sends the bill he is looking at, not a newer one.
- The Vercel limit let the 18:46 push through: the new bill page is live since then.
