# Installed app no longer grabs myrosebd.com + Facebook sign-in for shop customers (Dec 20 2026)

## Bug (owner 16:49): with the ROSE / shop admin app installed, typing myrosebd.com opened the ROSE panel
Cause: both install files had `scope: "/"`, so Android Chrome sent EVERY myrosebd.com address into the installed app, and
main.tsx opens the app in standalone mode. Fix: scope "/app" in `public/manifest.webmanifest` (ROSE) and
`api/admin-manifest.js` (shop admin app). start_url and shortcuts already live under /app; ids unchanged, so installed
apps update themselves on the next manifest check (Chrome re-reads it within about a day). Android native app links were
already limited to /app (AndroidManifest pathPrefix="/app").

## Shop customers: Continue with Facebook
`public/demos/store-app.js`: FBON (Supabase public /auth/v1/settings), fbBtn() next to Google on the sign-in page and the
checkout sign-in box, openAuth('facebook') → /auth/v1/authorize?provider=facebook&scopes=email. Shows only when the
Facebook provider is ON. store.html → store-app v=inbox178. Works on every shop (own domain or not), same Supabase auth.
Undo: revert the commit.

## Play app deep links
Play Console warned (Dec 18) "2 deep links may be failing": assetlinks.json had only com.myrosebd.rose. Added
com.myrosebd.rose.play with the Play app-signing SHA-256 (from Play Console › App signing). Links are still only /app.
