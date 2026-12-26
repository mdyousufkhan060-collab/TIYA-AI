# GUIDE VIDEO SERIES (7 separate videos) — read this first (owner MD YOUSUF KHAN, Dec 26 2026)
Reply to the owner in short, simple Bangla. He reads on a phone. Make ONE video at a time; the next only after he says the last one is right.

## What he wants (his words, in short)
- Hold the viewer's hand: every button and every box, one press at a time: where to tap → what to write → SAVE → where the customer sees it.
- One video = one job, slow and calm. The first all-in-one film (app + courier + import, 63 s) was refused: too much, boxes not explained.
- Real admin pages, scrolled down through; bright pictures; dynamic motion; a 3–5 s hook; bold clear Bangla letters; UI words in English as on the page.
- Red marks: the same thickness and the same gap on every button. Something must move all the time; no shot held long.
- Nothing false. Check every line of the voice against the real page before filming.
- 9:16, 1080×1920, under 3 minutes. His own voice (he sends the mp3); the picture follows the voice's pauses.
- With each finished video: Facebook caption, YouTube title, description, tags, each in its own copy block. Captions differ per video.

## The videos and their voices
| # | Voice file | Page in the admin | Voice | Film | YouTube link |
|---|---|---|---|---|---|
| 1 | voice-1-app-shop-details.txt | design → Gmail login → Account → admin → INSTALL ADMIN APP → ☰ shop name → 3.4 STICKER | came Dec 26 2026 | finished (2:19, sent Dec 26 2026) | https://youtube.com/shorts/ijRNfe5L2NE · public Dec 27 2026 10:30 |
| 2 | voice-2-product-upload.txt | 2.1 ADD PRODUCT, 11 parts, then the list | came Dec 26 2026 | finished (1:58, sent Dec 26 2026) | https://youtube.com/shorts/E82kwQMvt-o · public Dec 28 2026 10:30 |
| 3 | voice-3-import.txt | 2.1 IMPORT | came Dec 26 2026 | finished (1:40, sent Dec 26 2026) | https://youtube.com/shorts/53E2ls4CgRM · public Dec 29 2026 10:30 |
| 4 | voice-4-orders-fake-check.txt | 01 Today's Work, 3.1, 3.3 Order Shield, 3.2 Incomplete | came Dec 26 2026 | finished (1:42, sent Dec 26 2026) | https://youtube.com/shorts/ycA0BmuPO7g · public Dec 30 2026 10:30 |
| 5 | voice-5-courier-invoice-sticker.txt | 3.5 Delivery & Courier, 3.1 COURIER / PRINT, 3.4 | came Dec 26 2026 | finished (1:44, sent Dec 26 2026) | https://youtube.com/shorts/unpenta3U8M · public Dec 31 2026 10:30 |
| 6 | voice-6-payments-accounts.txt | 3.7 Accounts | came Dec 26 2026 | finished (2:00, sent Dec 26 2026) | https://youtube.com/shorts/KN-h5harnN8 · public Jan 1 2027 10:30 |
| 7 | voice-7-rose-other-buttons.txt | 04, 05, 06, 07, 08, 09 | came Dec 26 2026 | finished (1:52, sent Dec 26 2026) | https://youtube.com/shorts/gPCPj0OVn-E · public Jan 2 2027 10:30 |

Links read in YouTube Studio Dec 26 2026 17:00 (private until their time). Moved to another day there = change `from` in guideVideo.ts.

Keep this table up to date and push it. When he sends a YouTube link: write it here, then MIRA must know it too
(supabase/functions/_shared/guideVideo.ts: which question → which video; note docs/work-notes/2026-12-26-guide-video.md). Tick ROSE-Work-List too.

## Facts checked in the code (Dec 26 2026)
- The app under the icon: the shop's own name; the icon is always MY ROSE BD's black rose (public/icons/shop-admin-512.png). A shop not named yet installs as "My Shop", so name first, then install.
- After the Gmail login the shop itself opens; Account has "এডমিন প্যানেলে প্রবেশ করুন" and "এডমিন অ্যাপ নামান" (public/demos/ownerdoor.js). First admin card: SHOP NAME + WHATSAPP (FirstShopCard.tsx).
- GMAIL 1 is filled with the login Gmail; the red ✕ clears it; LOGIN GMAIL below is never shown to customers.
- Steadfast, Pathao and RedX are booked for real by SEND; Paperfly and eCourier only turn SHIPPED.
- MIRA in the shop chat needs ROSE Premium or the owner's own free Gemini key. ARIN sends parcels only with Premium.
- Imported products come in OFF; TURN ALL ON shows them.
- Accounts count a sale when the parcel is DELIVERED.

## How the first film was made (kit/)
1. In the repo: `npm ci`, `npx vite --port 4301 --host 127.0.0.1` → /demo-admin?s=fashionhub (sample data, nothing is saved; localStorage rose_panel_light=1).
2. kit/prod.py draws our own product pictures into s/. (Never use the 12 handmade customer photos.)
3. kit/cap.py films the pages with Playwright at 390 px × 3 and writes every button's place into r1.json. Add each new box here. It replaces the install name with a sample; the yellow demo strip is hidden.
4. kit/film.js draws the film on a canvas: page(), mark() (equal red frame + label), hand(), typed() (letters appear in a box), caps(), PG = the page timeline.
5. kit/shoot.py: `sheet out.jpg 1.5 7 …` = stills (look at these first); `clip 0 900 h1.mp4` = frames to mp4. Render parts with a .part name, join with concat -c copy.
6. kit/mix.py: voice + music public/edit/music/elevate_inspirate.mp3 + sounds public/edit/sfx/, loudness −14. Change the voice path and the times.
Find the voice's pauses with ffmpeg silencedetect and set each picture change on them.
Finished file: send it in the chat, and copy to E:\ROSE Studio when his PC is reachable.
Never commit his voice files. This repository is public: no keys, phone numbers of customers or real orders in pictures.

## Video 1 (finished Dec 26 2026): how it was made, reuse it for 2–7 (kit/video1/)
- Copy kit/ and kit/video1/ into one work folder, `mkdir s`, copy public/icons/shop-admin-512.png to s/appicon.png and s/logo.png, the voice as voice.mp3.
- `npm ci` does not work (no package-lock): `bun install --no-save`, keep bun.lock unchanged.
- prod.py + prod1.py = pictures and the three logos. cap1.py [start shop admin inst live] = the real pages of a NEW shop (My Shop, 15 days left, no orders), all sample data; it changes only what the browser is served, never the site's files.
- build1.py joins film.js (tools) + v1.js (scenes) → film_v1.js. In shoot.py open film_v1.js instead of film.js (saved as shoot1.py).
- v1.js: pageC() camera, mark() red frame, tapAt()/hold() hand, type() letters, inset() "where it is seen" card, CAP words, STEP step number.
- chk.py: goes through the whole film and lists every red mark that leaves the screen. It must print 0 before the render.
- The phone is fully inside 1920 px now, so buttons at the bottom of a page are seen too. Owner, Dec 26 12:19: marks must never go outside, the hand shows every place, and each video needs text for Facebook, YouTube and TikTok with the website link and a short "what this is for".

## Video 2 (finished Dec 26 2026): kit/video2/
- Needs video1's v1.js too (build2.py takes its tools from there). cap2.py films the long Add Product page in pieces (clip()), each piece starts 240 px above its part; it prints BADSIZE when a piece is cut off by the window.
- v2.js: section list PG, inset cards for "where the customer sees it", bars() = the fixed top and bottom of the page. Check marks with chk.py (film_v2.js) before the render: 0.

## Video 3 (finished Dec 26 2026): kit/video3/
- cap3.py = video2/cap2head.py + cap3body.py. prod3.py = colour variants of our own drawings (the "other website", 100 sample products). The demo's server call is answered in the browser only; window.__gate stops the import at a count so the progress can be filmed.
- s/nav.png = video 2's list0.png (fixed bottom bar); s/shoplogo.png from prod.py. v3.js needs video1's v1.js (build3.py).
- Seen while filming (not changed): on STEP 3, VIEW PRODUCTS or BACK closes the import page and TURN ALL ON is gone; the owner then turns products on one by one.

## Video 4 (finished Dec 26 2026): kit/video4/
- cap4.py = cap4head.py + cap4body.py; seed.js = sample products, orders, courier records, shield rows and incomplete orders (made-up names, 01700000xxx numbers, 203.0.113.x IPs). Reuse it for videos 5 and 6.
- Voice line cut: "কনফার্ম চাপুন," (11.42-12.50 s). In TODAY'S WORK, Confirm asks Yes / No and then confirms ALL new orders; it does not open the Orders page. Book (Parcels to send) does, so the film taps Book.
- When a tap moves the page (SHIPPED hides the courier line, PHONE adds a message), change the picture only after the hand is gone (tap + 0.5 s).

## Video 5 (finished Dec 26 2026): kit/video5/
- cap5.py = cap5head.py + cap5body.py + seed.js (couriers start not connected; keys are the words SAMPLE-API-KEY-0000; booking and COURIER STATUS are answered in the browser only, nothing is booked).
- The printed invoices and stickers (s/pg0..5.png) are the shop's real print page; its pictures are put in as data links, because the print window does not load them here. pg1, 3, 5 are cut to 100 mm (378 px x 3).
- Courier logos: public/brand/*.png. v5.js needs video1's v1.js (build5.py).
- The DELIVERY CHARGE numbers are saved by the SAVE at the very bottom of the page (the return rule and each courier have their own SAVE); the voice does not say it, the film shows it.

## Video 6 (finished Dec 26 2026): kit/video6/
- Works like videos 4 and 5: seed.js (sample orders, payments, costs) → cap6head.py + cap6body.py → build6.py (needs v1.js, film.js) → v6.js → mix6.py. The voice is not kept here (public repo).
- Voice cut: 80.35 to 81.63 s ("আর কুরিয়ারের খরচ") was taken out. The buying price is counted by itself, but the courier cost is NOT: it counts only after it is written in the order (ORDERS › EDIT › "Courier charge you pay for this parcel"). The picture shows that box. If the courier cost is ever filled by itself, the line can come back.
- Checked against the code: sales count when delivered, CHECK THESE, PAID / ADVANCE, missing buying price line with FIX, EXCEL.

## Video 7 (finished Dec 26 2026, the last one): kit/video7/
- cap6head.py + cap7body.py film the pages (sample staff, reviews, coupon, pixel numbers; MIRA's and Ask ROSE's answers are samples given in the browser only). The order pages od*/oc* come from video 5. build7.py needs v1.js, film.js. The voice is not kept here.
- Voice cut: 31.41 to 32.13 s ("rat noytay" = at 9 pm) was taken out. Shop owners do not get a 9 pm mail any more: since Dec 14 2026 naira-morning sends one mail at 07:57 with yesterday's numbers. The picture says "next morning by e-mail".
- Shown on the picture because the voice does not say it: Ask ROSE changes the look only on the 3 SHOPS plan (store_design_allowed). Ask ROSE has no mic of its own; the film shows the phone keyboard's mic.
- Seen while filming, NOT changed (waits for the owner): the text in RoseContactBox.tsx still says "daily report at 9 PM"; in the shop chat on a 390 px phone the send arrow is pushed out of the chat box (#chatI has no min-width:0), Enter still sends.
