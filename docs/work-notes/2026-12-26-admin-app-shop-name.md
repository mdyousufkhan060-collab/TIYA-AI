# Shop admin app carries the shop's name (Dec 26 2026, owner 11:59)
- `api/admin-manifest.js`: name / short_name = stores.name (max 45 letters). Icon stays MY ROSE BD's black rose. Nothing else changed.
- The install page (public/shop-admin.html) already takes its title and the iPhone name from the same file.
- A phone that installed it earlier may keep "MY ROSE BD": remove the app and install again. iPhone always keeps the name of the install day.
- A shop still called "My Shop" installs as "My Shop": write the shop's name first, then install (the guide video says so).
- Shops not published answer "Shop Admin" (the public key cannot read them).
Security: only the public name of a published shop is read, as before; it is sent as JSON and shown as text.
Test: /api/admin-manifest?s=iyabd → name IYABD. Undo: `const name = 'MY ROSE BD'`. Store update: none (website only).
