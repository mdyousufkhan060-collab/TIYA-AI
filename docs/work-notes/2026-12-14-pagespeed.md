# PageSpeed — myrosebd.com home (Dec 14 2026, SEO step 3)

## Before (pagespeed.web.dev, mobile)
Performance 74 · Accessibility 82 · Best practices 100 · SEO 100. FCP 1.5 s, LCP 8.9 s, TBT 70 ms, CLS 0.001.
Desktop 96. Biggest: whole app bundle (index-*.js 858 KB, 656 KB unused) loaded on the website; Google Fonts CSS
render-blocking (750 ms); FB pixel + gtag early; demo-shop phones (ShopPhoneRail) are the LCP element
("FoodBazaar" title) and wait for /demos/stores.js.

## Changes (commits aba904c, 5858f2b)
- src/main.tsx: `App` is now `lazy(() => import('./App.tsx'))` inside Suspense → website pages no longer download the
  app; home entry JS 858 KB → 363 KB. /app checked live: opens fine.
- index.html: Google Fonts link → preload + `media="print" onload` (+ noscript) → not render-blocking.
- src/main.tsx: site pixels (sitePixel.ts) start 2 s after window load.
- src/main.tsx: on "/" preload /demos/stores.js early.

## After
Mobile 76 (FCP 1.1 s, LCP ~6.9 s, SI 3.0 s) · Desktop 98 (LCP 1.3 s).

## Left (bigger jobs, ask first)
- LCP on mobile: the demo phones render only after Landing chunk + stores.js; option: show the hero text as the first
  big element, or a light static first phone.
- Accessibility 82 (contrast / labels on the home page).
- Unsplash images: lower q/w in ROSE_IMG (public/demos/stores.js) — saves ~290 KB.
