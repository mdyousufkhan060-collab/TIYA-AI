# Each shop's admin app has its own address (Dec 31 2026, 23:35 owner: Install did nothing)
Cause (most likely): Chrome on Android installs one app per address (scope). Every shop's admin app had /app, so a phone with one shop's app could not install another shop's.
- `api/admin-manifest.js`: start_url and scope = /shop-app/<shop id>. `vercel.json`, `src/main.tsx`: the same page as /app.
- `index.html`: an installed shop app that comes back to /app (Google login) takes its own address again.
- `src/lib/adminAppHere.ts`: asks Chrome while the address is the app's own.
- The ROSE Android app does not take /shop-app links. Apps installed before today go on with /app.
Not seen on a real phone yet. Undo: scope and start_url back to /app.

## 23:45 Open was slow
- `scripts/shop-app-files.ts` (in vite.config.ts): lists the admin's big files; `public/shop-admin.html` brings them while he presses Install; `index.html` asks for all at once.
- `public/shop-boot.js`: icon, shop's name and a bar at once at /shop-app/<id>; off when the admin or the login stands, or a question must be seen (App.tsx, ShopLogin.tsx), at most 25 s.
- `vercel.json`: /assets/* kept one year in the browser (names change with every build).
## 23:47 After name and number the normal panel
- FirstShopCard.tsx: only the name/number card; the list "এরপর যা করবেন" is gone. FirstProducts.tsx is no longer shown (file kept; ADD MANY on Products uses its priceOf).
