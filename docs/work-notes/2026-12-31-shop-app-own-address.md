# Each shop's admin app has its own address (Dec 31 2026, 23:35 owner: Install did nothing)
Cause (most likely): Chrome on Android installs one app per address (scope). Every shop's admin app had /app, so a phone with one shop's app could not install another shop's.
- `api/admin-manifest.js`: start_url and scope = /shop-app/<shop id>. `vercel.json`, `src/main.tsx`: the same page as /app.
- `index.html`: an installed shop app that comes back to /app (Google login) takes its own address again.
- `src/lib/adminAppHere.ts`: asks Chrome while the address is the app's own.
- The ROSE Android app does not take /shop-app links. Apps installed before today go on with /app.
Not seen on a real phone yet. Undo: scope and start_url back to /app.
