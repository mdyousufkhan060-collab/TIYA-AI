# Shop with one Gmail tap (Dec 25 2026, owner 09:13–09:21, mockups easy-start-phone / easy-start-pc-dark)

## Flow
1. /start: tap a design → login card (`EasyLogin.tsx`, `?d=` in the address, phone back returns to the designs). PC: designs left, card right.
2. Continue with Google → back on /start → the shop is made by itself once (`create()` in `StartStorePage.tsx`): name "My Shop" / আমার দোকান, address `dokan-12345` (`src/lib/easyShop.ts`).
3. Straight to `/shop/dokan-12345?new=1` signed in with the 1-hour pass only (in the # part; never the renewing key).
4. Shop › Account: `public/demos/ownerdoor.js` shows "এডমিন প্যানেলে প্রবেশ করুন" and "এডমিন অ্যাপ নামান" only to the owner / staff (server: my_store_account). First-time hand + words + শুনুন; বুঝেছি = never again on that phone.
5. Admin home: `FirstShopCard.tsx` — name + WhatsApp ("পরে দেব" = hidden 1 day), then steps. The address follows the name once (rahim-fashion).
6. SHOP DETAILS: ✕ on GMAIL 1, LOGIN GMAIL shown apart (`LoginGmailNote`). A cleared WhatsApp number is now really gone (`phone` too).

## Also
- `public/go.html` + `go.js`: opens a shop by its id wherever its address is; used by the welcome mail and by the first tab after the rename.
- `shop-welcome-run`: pink "এডমিন প্যানেলে প্রবেশ করুন" button.
- `App.tsx`: a shop owner opening his WEBSITE ADMIN is not asked the birth year; the age is asked when he goes to ROSE.
- `api/shop.js`: dokan-12345 is not sent on to its sub-address, so he stays signed in.
- Voice: `guide-voice` guide "start1" → storage guide/start1.
- Gone from /start: company-details form, no-Google form, ROSE · ONE LINE. A paid plan link (?plan=lifetime) still shows the payment after the shop is made. Promo code kept (small link).

## Test
Playwright with a fake Supabase: /tmp/es.py pattern — design → card → back; Google return → shop; door for owner, none for a customer; admin card saves name, number and address.

## Security
Owner door is only a link: the admin checks the login. RLS on stores unchanged (one shop per trial Gmail). go.html reads only slug and domain of published shops.

## Undo
`git revert` of the commit; redeploy shop-welcome-run.

## Store update
Website only; Android / Windows apps load the site. No new version needed.
