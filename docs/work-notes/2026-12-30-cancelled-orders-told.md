# Cancelled orders reach Google, Facebook and TikTok by themselves, in every shop (owner Dec 30 09:16)
**How others do it** · GA4 has a real "refund" (same transaction_id). Meta and TikTok have no refund event in their lists: stores send a custom event and leave those people out (weltpixel.com, customerlabs.com, ads.tiktok.com custom events: reporting and audiences, not optimisation).
**Built** · real-sales (every 10 min, cron with x-region ap-southeast-1): for every shop with an ID + token: ConfirmedPurchase, DeliveredPurchase, CancelledOrder, ReturnedOrder → Meta, TikTok; order_confirmed, order_delivered, refund → GA4. _shared/adEvents.ts. Log store_real_sales (events "tiktok:…", "ga4:…"). store_order_marks keeps the browser ids of an order (server only, emptied after 30 days), written by store-track.
**TikTok** · all 8 old sends failed: "Client IP address is in banned Country list" = our function ran in Mumbai. store-track is now called with ?forceFunctionRegion=ap-southeast-1.
**SILKZO** · public/fashion/pixels.js: the shop had no pixel code; now it works as soon as he puts the ids in TRACKING & PIXELS.
**Tests** · probe {"probe":true} with IYABD: Meta received, TikTok code 0 from Singapore (refused from Mumbai), GA4 no validation messages. Two test events with a test code went to IYABD's Meta dataset. Whole run with made-up orders: right events, no cancel for hand-written orders, 401 without key. Browser: SILKZO with ids sends 5 events and the order once; without ids nothing loads.
**Not seen yet** · a real cancelled order.
**Left** · audiences (his ad account, his yes), confirm domain iyabd.com.
**Undo** · revert, deploy real-sales and store-track.
