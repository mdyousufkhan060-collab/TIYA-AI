# MIRA knows who is writing + demo / website check (Dec 24 2026, 22:33 and 22:35)
## 1. Name, স্যার / ম্যাডাম
- `_shared/whoIsIt.ts`: Messenger name comes from the Page's conversation list (`/{page}/conversations?user_id=…&fields=participants`); the profile call itself is closed for us (Meta permission). Kept 30 days in `customer_people` (RLS on, no grants, server only).
- Man / woman from word lists only, no AI. Not clear → only আপনি. Joke names are never said aloud in ready messages.
- Used in fb-webhook (Messenger, comments, owner's yes/no follow-up), leadNudge ("ভাই/আপু" in the owner's text = the place of the name), waInbox, mira-draft; shop-welcome-run without a name says no "ভাই/আপু".
- freshReply.ts: a ready answer is still sent only once, also when the name stands in its opening.
- Old rows "Customer" → real names (46 people).
## 2. Learning
- chat-learn: new kind `asks` (which questions people ask, what they do next). chatInsights max 14.
## 3. Demo + website
- `demoPay.ts`: demo PAYMENTS now has bKash / Nagad money and CHECK THESE (was ৳0).
- IncompleteOrders.tsx: selected row's name was white on white in the light look; red / WhatsApp buttons white text.
- index.css: white letters stay on #db2777 / #e11d48 / #25d366 / #1b3a6b buttons; COMPETITOR ADS readable in light.
- Google preview in SEO bar stays white in dark.
- `public/seo/banners/*.webp` (8) and `public/seo/{admin,orders,invoice,courier,shield}.webp`: new pictures of today's admin and dashboard.
Undo: revert the two commits; table customer_people can stay.
