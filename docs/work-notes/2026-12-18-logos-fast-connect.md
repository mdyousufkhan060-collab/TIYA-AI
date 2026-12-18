# Real logos + fast CONNECT + Facebook connect that really finishes (Dec 18 2026)
Owner OK on Logos-fast-connect-mockup ("ঠিক আছে তৈরি কর… কানেক্ট হয় না… গুরুত্ব সহকারে দেখো").

## Logos
- NEW src/components/brand/BrandLogo.tsx — one place for the companies' own logos (public/brand/social/*.png, public/brand/google.svg); website/email keep a tile; a broken file falls back to the tile.
- Used in: ConnectChannels (cards, hero row, account rows), InboxPro `Mark` (chips + the small logo on every message photo), TrackingPixels (Meta / TikTok / Google Analytics 4).

## Fast CONNECT
- BusinessInbox: CONNECT ＋ presses in + spinner at once (160 ms), then the page opens.
- ConnectChannels: scrolls itself into view; last my_channels answer kept in localStorage `rose_channels_cache` (no tokens, no pictures) so it shows at once; shimmer cards until the first answer.

## Why Facebook "did not connect" and the fix
- Before: Meta's page replaced ROSE (same tab). On the phone app it opened in Chrome / the Facebook app and came back to myrosebd.com/app/fb-connect there — not signed in to ROSE, so nothing was saved. On the PC app the redirect check refused non-myrosebd.com origins.
- Now: fb-page › login_url (signed-in only) stores a one-time random state (table `fb_connect_states`, RLS on, revoked from anon/authenticated, 15 min, deleted on use) and always returns to https://www.myrosebd.com/app/fb-connect.
- vercel.json: /app/fb-connect → public/fb-return.html (static). It posts {action:'connect', code, state} to fb-page; the state names the user, no ROSE sign-in needed. It writes localStorage `rose_fb_done` so the ROSE tab hears it, closes itself if it was a new tab.
- src/lib/fbConnect.ts startFbConnect: web = new tab opened before the first await (no pop-up block); PC app = openOutside (browser); phone app = location (Android sends it out). `onFbDone(cb)` added.
- ConnectChannels waits (button "Facebook-এ অনুমতি দিন…"), polls my_channels every 3 s for 5 min, shows ✓ with the Page names.
- fb-page deployed v28 with verify_jwt=false (it checks the user itself; every action except a valid state-connect needs a signed-in user).
- Tests: connect with a wrong state → 400 "লিংকের সময় শেষ"; login_url without sign-in → 401.

## WhatsApp
- Works only through the ROSE phone app (Notification access) — the button on PC/web says so. The owner's WhatsApp already shows last message (connected).

Undo: git revert; redeploy fb-page from the previous commit; drop table fb_connect_states.
