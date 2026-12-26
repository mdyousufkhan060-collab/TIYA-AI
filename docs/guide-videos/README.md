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
| 1 | voice-1-app-shop-details.txt | design → Gmail login → Account → admin → INSTALL ADMIN APP → ☰ shop name → 3.4 STICKER | waiting | no | |
| 2 | voice-2-product-upload.txt | 2.1 ADD PRODUCT, 11 parts, then the list | waiting | no | |
| 3 | voice-3-import.txt | 2.1 IMPORT | waiting | no | |
| 4 | voice-4-orders-fake-check.txt | 01 Today's Work, 3.1, 3.3 Order Shield, 3.2 Incomplete | waiting | no | |
| 5 | voice-5-courier-invoice-sticker.txt | 3.5 Delivery & Courier, 3.1 COURIER / PRINT, 3.4 | waiting | no | |
| 6 | voice-6-payments-accounts.txt | 3.7 Accounts | waiting | no | |
| 7 | voice-7-rose-other-buttons.txt | 04, 05, 06, 07, 08, 09 | waiting | no | |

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
