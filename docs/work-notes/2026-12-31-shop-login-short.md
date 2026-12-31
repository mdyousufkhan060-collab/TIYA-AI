# Shop admin: ROSE's big login page no longer comes (Dec 31 2026, 23:19 owner)
- `src/components/auth/ShopLogin.tsx` (new), one line in LoginScreen.tsx: icon, shop's name, one Google button; "পাসওয়ার্ড দিয়ে ঢুকব" opens the old form. ROSE itself keeps its login.
- `public/shop-admin.html`: Open while nobody is signed in → Google's Gmail list at once (sessionStorage `rose_shop_google`).
- StartPrices.tsx 23:21: old price struck first, then the price, per cent under it.
- Mails' links (/app → /shop-door) are changed in the code, the mail functions are not deployed yet.
