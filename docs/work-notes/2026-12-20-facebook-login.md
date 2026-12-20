# Facebook sign-in next to Google + "signed in with" in admin (Dec 20 2026)

Owner OK 16:21 (facebook_login_mockup) — "ডিজাইন লেয়ার যেন চেঞ্জ না হয়".
- `src/components/auth/FacebookSignIn.tsx` (new): useFacebookOn() reads the PUBLIC /auth/v1/settings; the Facebook button
  shows ONLY when the Facebook provider is ON in Supabase. Same look as the Google button (only logo + name). Facebook's own
  page opens (scopes email, public_profile), redirect = same as Google (/app, or app-return.html in the Android app).
  returnedSignInError(): a Facebook ID with no email (phone-only) → clear Bangla line.
- `LoginScreen.tsx`: when Facebook is ON, Google + Facebook side by side (grid 2); when OFF the page is exactly as before.
- `admin_customers()` (migration 20261220_admin_customers_providers.sql): + providers, last_sign_in_at (auth.users, admin-only).
- `src/components/admin/SignInWith.tsx` (new): GOOGLE / FACEBOOK / EMAIL chips (official logos) at the end of each customer row's
  chips; "SIGNED IN WITH" line on the customer page.
OWNER STEPS (secret, owner only): Meta app MY ROSE BD → Facebook Login → Valid OAuth Redirect URI
https://ukgwipazzjstjkdfaozg.supabase.co/auth/v1/callback → App ID + App Secret → Supabase Auth › Providers › Facebook ON.
App must be Live; email permission may need Advanced Access / Business verification.
Android: no new APK (the app loads the site). Undo: revert the commit (provider can stay off).
