# Dec 31 2026 21:43 · 00 INSTALL ADMIN APP hides on a phone that has the app
Owner 21:40 (photo of SILKZO's admin), OK 21:43. UNPUBLISH, OPEN STORE, CLEAR CACHE untouched.
- src/lib/adminAppHere.ts (new), one condition in StoreOwnerTop.tsx, one word each in index.html and public/shop-admin.html (write the time of opening / install, per shop, in the phone's own browser).
- 30 days without opening = button again (Android does not tell when an app is deleted). Demo admins always show it.
- Not seen: the ROSE Android app has its own storage, so inside it the button stays even when the admin app is installed from Chrome.
- Undo: remove the condition in StoreOwnerTop.tsx. Store update: none.
