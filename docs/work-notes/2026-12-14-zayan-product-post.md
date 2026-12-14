# 2026-12-14 · ZAYAN Facebook post after a new product (idea 6)

**Asked:** owner OK on mockup zayan_new_product_facebook_post_mockup.
**Where:** shop admin › Products › ADD PRODUCT › SAVE → card at the top of the Products page (only for a NEW product
that is ON and has a photo). Demo, customers' admin and ROSE alike (one StorePanel).
**What:** photo + caption built from real facts (no AI): name, sizes, price (+old price), cash on delivery, product link.
Text can be edited. YES, POST → his connected Facebook Page (choose if several). No Page → COPY TEXT + OPEN FACEBOOK.
NOT NOW → nothing.
**Files:** src/components/workspace/ZayanPostCard.tsx (new); StorePanel.tsx (state + 1 line in save + 1 render line + import);
supabase/functions/fb-page/index.ts new action "photo_post" (deployed v22 together with the waiting SERVER AI guard and the "১৫ দিন" text).
**Security:** fb-page photo_post: logged-in user must be the shop's owner (stores.owner_id), the photo must be in
store-media/<that shop>/, the Page must be one HE connected (fb_pages user_id), message ≤2000; posted only after his YES.
**Tested:** fb-page boots (401 without login). Real post not tried (needs his Page + a new product) — first real use = test.
**Undo:** remove the render line + setNewPost line in StorePanel; the action can stay unused.
