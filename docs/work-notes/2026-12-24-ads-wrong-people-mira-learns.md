# Ads reach the wrong people + MIRA learns from the chats (Dec 24 2026, owner)

## What the ad did (MY ROSE BD Ads, ad set "Bangladesh 18-55 - Messenger - Copy", Dec 16-24, Ads Manager)
৳664.88 · 43 chats · ৳15.46 a chat · reach 2,007 · impressions 2,452. Now STOPPED: "Ad account restricted … couldn't process your last payment".
By age: 18-24 = 28 chats / ৳414.08 · 25-34 = 9 / ৳159.81 · 35-44 = 4 / ৳65.62 · 45-54 = 0 / ৳20.25 · 55-64 = 1 · 65+ = 1.
Nobody was asked "do you sell already?". One ready button in the ad's chat says "আমার কাছে কোনো পণ্য নেই কিন্তু আমি ব্যবসা করতে আগ্রহী" (19 of the people in 8 days tapped it).
Goal is "messaging conversations", so Meta looks for people who like to tap, not shop owners.

## Done (no ad was changed, nothing spent)
- _shared/leadTalk.ts: LEAD_TALK (9 rules from real questions) + isSellerSpam (follower sellers get no answer). fb-webhook 3 lines. shopPicker: সাবান → GlowBeauty too.
- Real mistakes fixed: ROSE Basic ৳249 given as the website's price; "my own design" refused without asking; "দেখা যায় না" got the same link; follower seller got shop designs.
Undo: remove the isSellerSpam line and the LEAD_TALK line in fb-webhook/index.ts, redeploy.

## Proposed new ad (waits for the owner's YES; made PAUSED)
Age 25-50 · Bangladesh · Original audience controls (not Advantage+), Facebook Page admins / Small business owners · goal Leads in Messenger ·
first line speaks to page sellers · ready buttons: "আমার ফেসবুক পেজে বিক্রি আছে" / "আমার দোকান আছে" / "দাম জানতে চাই" (no "পণ্য নেই" button) · same ৳365 a day.
