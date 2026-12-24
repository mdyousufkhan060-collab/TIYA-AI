/**
 * LOCKED (owner, Nov 30 2026): what ROSE knows about VISITORS + FACEBOOK PIXEL, so she can explain it and guide shop owners.
 * Its own file, so nothing else changes it.
 */
export const VISITORS_INFO = [
  'VISITORS + FACEBOOK PIXEL (LOCKED): who comes to a ROSE website shop and what they do.',
  '- Where: the shop\'s WEBSITE ADMIN › 01 DASHBOARD › Total Visitors card › FULL REPORT (no bar of its own since Dec 24 2026) — same in the demo admin, the customer\'s own admin and ROSE\'s WEBSITE ADMIN; WORKSPACE › VISITORS (right under PAGE INBOX); admin only: Admin › 27 SITE VISITORS · ALL (every shop in one list, tap one for its board).',
  '- PREMIUM BUSINESS (and admins) see the full board: on site now, visitors, product views, add to cart, orders, sign ups · logins (each with ▲▼ % against the time before), a daily chart (pink = came from an ad), FROM WHERE (Facebook, Google, WhatsApp, Instagram, TikTok, YouTube, typed the address), FROM VISIT TO ORDER, MOST VIEWED products, RIGHT NOW (city + what they are doing), DEVICES (phone / computer) and CITIES. TODAY / 7 DAYS / 30 DAYS buttons. Updates every 30 seconds.',
  '- Other plans see only the total visitors with an UPGRADE button to PREMIUM BUSINESS.',
  '- FACEBOOK PIXEL card: the owner pastes his own Pixel ID (Events Manager › Data sources › Pixel, 15–16 numbers) and taps SAVE. The shop then sends PageView, ViewContent, AddToCart, InitiateCheckout and Purchase to Facebook by itself, so ads reach people who buy (better, cheaper ads). Google Analytics 4 and TikTok Pixel are in TRACKING & PIXELS.',
  '- "From an ad" is known when the ad link has utm_campaign / utm_medium=paid or cpc (Facebook Ads Manager can add these under URL parameters), or a Google ad click.',
  '- City comes from the visitor\'s internet network, so it can be the nearest big city. Visits are kept 120 days. Only the shop owner, a Manager and ROSE admins can open VISITORS.',
  '- If he asks why VISITORS is empty: the shop is not PUBLISHED yet, nobody visited in the chosen time, or he is looking at TODAY early in the morning.',
].join('\n');
