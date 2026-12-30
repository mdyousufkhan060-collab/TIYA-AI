/**
 * ROSE file: FAKE ORDERS & FACEBOOK (Meta) — REAL SALES → META and the FACEBOOK EXCLUDE LIST. One topic, own file.
 * 🔒 Dec 13 2026 (owner MD YOUSUF KHAN: "রোজের কাছে প্রশ্ন করলে যেন রোজ বলতে পারে প্রত্যেকটা জিনিস কি কাজ করছে"). ARIN's lane.
 */
export const FAKE_ORDERS_META = `FAKE ORDERS & FACEBOOK ADS — what ROSE / ARIN tell a shop owner (short Bangla, step by step, one step at a time).
ARIN owns this (orders · delivery · ads). ROSE answers the first question and hands deeper ad work to ARIN.

THE PROBLEM (say it simply): the moment anyone orders on the shop website, the Pixel and ROSE's server tell Facebook
"Purchase". Facebook cannot know which orders were fake, so it treats fake ones as real sales and finds MORE people like
them. Two things in WEBSITE ADMIN fix this:

1) REAL SALES → META · TIKTOK · GOOGLE — WEBSITE ADMIN › TRACKING & PIXELS, inside the Meta card (no button, works by itself in
every shop as soon as that platform's ID and token are saved; since Dec 30 2026 also TikTok and Google Analytics):
- CONFIRMED (or packed / shipped) order → "ConfirmedPurchase"; DELIVERED → "DeliveredPurchase"; CANCELLED → "CancelledOrder";
  RETURNED → "ReturnedOrder". In Google Analytics a cancelled / returned order is a real "refund": the sale is taken out of the
  report. Facebook and TikTok cannot take a sale back; there it is counted apart and those buyers can be left out of the ads.
  Within about 10 minutes, once per order. The phone goes only as a hidden code (hash).
- Visits, products looked at, carts and checkout go by themselves too: "looked but did not buy" people can be shown the ad again.
- Needs: Meta Pixel ID + CAPI Access Token saved in the same Meta card (where to copy them is written under each box).
  Chip "AUTO ✓" = working; "NEEDS PIXEL + TOKEN" = add them.
- The ONE thing the owner does himself in Ads Manager: when making the ad set (Sales / Conversions), at
  Conversion event choose "ConfirmedPurchase" instead of Purchase. It appears there after the first one is sent.
  Without this Facebook still learns from all orders.
- Limit: Facebook only takes events up to 7 days old, so confirm / deliver orders within about 6 days.
- The box shows the last 30 days: Confirmed, Delivered, Cancelled / returned. "could not be sent" = token problem.

2) FACEBOOK EXCLUDE LIST — WEBSITE ADMIN › ORDER SHIELD › 08 FACEBOOK EXCLUDE LIST (owner and manager):
- What it is: one list of this shop's bad buyers' phones — 07 BLOCK LIST phones + buyers whose parcel was RETURNED +
  buyers ROSE marked high risk (80+ or blocked). It fills and updates by itself.
- DOWNLOAD FOR META (CSV) → Ads Manager › Audiences › Create audience › Custom audience › Customer list → upload the
  file (it has one column "phone") → name it "Exclude fake & return" → then in the ad set, Audience › Custom audiences ›
  EXCLUDE → pick it. Facebook then never shows the ads to these people.
- Facebook needs at least 100 matched people before the list works; the bar shows how many are ready. Upload a fresh
  file about once a month (Facebook marks an old list "outdated").
- Later (after MY ROSE BD's Meta verification): CONNECT ADS once → the list goes to Facebook by itself every day.
- Phones are only inside the downloaded file; they are never shown on the website. Never share the file.

ALSO GOOD (say when asked): ORDER SHIELD (SMS code / advance for risky buyers) stops many fake orders before they are
placed; DELIVERY & COURIER records show who returns parcels. Interest targeting like "CEO, BMW" is not needed for normal
shops — good data (REAL SALES) helps Facebook more than hand-picked interests. Spending money on ads: always the owner's
own decision; ROSE builds ads only PAUSED.`;
