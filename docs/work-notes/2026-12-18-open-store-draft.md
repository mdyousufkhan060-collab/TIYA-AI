# OPEN STORE on a draft shop + admin-app bar icon (Dec 18 2026, 22:15)

- Problem: IYABD (DRAFT, own domain iyabd.com) → OPEN STORE opened iyabd.com → "This store is not open yet". An unpublished
  shop is shown only to its signed-in owner, and the sign-in lives on myrosebd.com, not on the shop's own domain.
- `StorePanel.tsx`: OPEN STORE before PUBLISH opens `<this site>/shop/<slug>` (same site as the admin → owner preview works).
  After PUBLISH it opens the real address as before.
- `StoreOwnerTop.tsx`: 00 INSTALL ADMIN APP bar icon = /icons/shop-admin-192.png (MY ROSE BD black rose), same as the app.
- Installed admin apps update their icon by themselves (Chrome checks the install file about once a day); reinstall from
  INSTALL ADMIN APP to see it at once.
