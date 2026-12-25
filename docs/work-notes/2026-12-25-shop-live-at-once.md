# A new shop is live at once, on its own address (owner, Dec 25 2026 14:29)
**Found:** new shops were already made with published = true. But the own address (<slug>.myrosebd.com) was checked only once, before the DNS sign could be seen, so animora, confidence-bd and rh-fashion stayed half made. After the first rename the guard put the old "ready" back, so OPEN STORE went to an address that did not work.
**Changed:** supabase/functions/store-subdomain (now in the repo): looks for the DNS sign up to 6 times; a timer (cron `shop-address-run`, every 3 minutes, only when a live shop has no address) finishes the rest. Trigger `zz_shop_address_again`: a new slug = subdomain_ready false. StorePanel: the button GET MY ADDRESS is gone, one line says it opens by itself.
**Security:** deployed without JWT check at the gate; the function lets in only our timer (jobGuard fromOurTimer) or the signed-in owner / admin of that shop. Demo names are reserved.
**Test:** `select slug, subdomain_ready from stores` · Vercel domains `verified`.
**Undo:** `select cron.unschedule('shop-address-run')`, drop the trigger, redeploy the old function (version 25).
**State:** the function, the quiet finish from the owner's admin (src/lib/shopAddress.ts) and the database part (trigger zz_shop_address_again + cron shop-address-run, every 3 min) are all live. Tested: right key 200, wrong key 403.
