# Shop welcome mail (Dec 19 2026)
The owner asked that every new MY ROSE BD shop owner gets a thank-you mail with the rose logo, our WhatsApp number and our mail address, and is asked to leave a voice message on WhatsApp instead of calling.

## How it works
1. **Edge function `shop-welcome-run`:**
   - Runs on cron `shop-welcome-run` every 5 minutes. Only the cron key may call it; without the key it answers 403.
   - Calls RPC `_shop_welcome_list()`. That RPC is security definer with no grants, and returns shops created in the last 7 days that have no `welcome_mail_at` yet, together with the owner's login Gmail from auth.users.
   - Claims each shop by setting `stores.welcome_mail_at` before sending, so a mail never goes twice.
   - Sends through Brevo, from info@myrosebd.com.
2. **What the mail contains:**
   - the black-rose logo (/icons/shop-admin-192.png);
   - thanks, with the shop name and its link;
   - WhatsApp 01719188777 and info@myrosebd.com;
   - a request to leave a voice message instead of calling;
   - a "WhatsApp-এ ভয়েস পাঠান" button.
3. **Logging:** each send is written to `email_logs` with kind `shop_welcome`. If a send fails, the claim is undone and it tries again on the next run.
4. **Existing shops:** all existing shops were marked as already mailed, so no old shop got a surprise mail.

## Files
- `supabase/functions/shop-welcome-run/index.ts`
- `supabase/migrations/20261219_shop_welcome.sql`

## Test
- With the key: `{"ok":true,"sent":0}`.
- Without the key: 403.
- A rendered preview of the mail was sent to the owner as shop_welcome_mail.png.

## Undo
`select cron.unschedule('shop-welcome-run');`

## Update, 16:27 the same day (owner: "আরেকটু সুন্দর করে সাজাও")
- The mail was redesigned the way big brands lay out a welcome mail:
  - a black header with the logo, and "আপনার দোকান তৈরি! 🎉";
  - a YOUR SHOP card with OPEN STORE and OPEN ADMIN;
  - "শুরু করতে ৩টা সহজ কাজ";
  - a green help card: voice message on WhatsApp, a WhatsApp button, and the mail address;
  - a note from the founder, MD YOUSUF KHAN.
  It is deployed as v2.
- `CustomerPageTop.tsx`: the shop owner's numbers now show as plain text. Each number is a big CALL or WHATSAPP button under the Gmail. If there is no number, a grey line says so.

## v3 (Dec 19 16:40)
Owner asked to show the Gmail the shop owner logged in with, together with the shop name. Added a "লগইন জিমেইল" box inside the YOUR SHOP card (and a line in the plain-text mail). html()/text() take the email as a 4th argument. Deployed as shop-welcome-run v3.

## v4 (Dec 19 17:16)
Added VIDEO const (YouTube shop-admin guide, unlisted) and a pink "ভিডিও দেখে শিখুন ▶" card under YOUR SHOP; plain-text mail has the link too. Deployed v4. Owner said send to Unique fashion: cleared its welcome_mail_at and ran the function once; Brevo log shows sent to mdrobiulislamidno1999@gmail.com.
Video source files: /home/claude/tut (render.py, spec.py, shots/).
