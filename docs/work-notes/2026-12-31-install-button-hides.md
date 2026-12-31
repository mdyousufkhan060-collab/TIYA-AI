# Dec 31 2026 21:43 · 00 INSTALL ADMIN APP hides on a phone that has the app
Owner 21:40 (photo of SILKZO's admin), OK 21:43. UNPUBLISH, OPEN STORE, CLEAR CACHE untouched.
- src/lib/adminAppHere.ts (new), one condition in StoreOwnerTop.tsx, one word each in index.html and public/shop-admin.html (write the time of opening / install, per shop, in the phone's own browser).
- 30 days without opening = button again (Android does not tell when an app is deleted). Demo admins always show it.
- Not seen: the ROSE Android app has its own storage, so inside it the button stays even when the admin app is installed from Chrome.
- Undo: remove the condition in StoreOwnerTop.tsx. Store update: none.

## 21:48 · back at once when the app is deleted; three buttons off the first page
- askAdminApp (adminAppHere.ts) asks Chrome on Android (getInstalledRelatedApps, the shop's manifest is put on the page for that moment; api/admin-manifest.js lists itself in related_applications). Once Chrome said yes on a phone, a later no = deleted → button at once, also when he comes back to the page. Other browsers: the 30-day rule. Logic tested with a mock; NOT seen on a real phone.
- StorePanel.tsx: a live shop's first page has no UNPUBLISH / OPEN STORE / CLEAR CACHE. UNPUBLISH and CLEAR CACHE: Settings › the shop's name › Shop controls (end of the page). Not published: PUBLISH and preview stay on the first page. OPEN ↗ beside the address.
- Knowledge: websiteGuides.ts, websiteHelp.ts, shopHow.ts.
