# The admin opens the address that works (owner Jan 1 22:39)
Seen: VIEW WEBSITE for a new shop opened https://<slug>.myrosebd.com, which is not ready (Vercel has room for 50 addresses, full) → error page.
Now: src/lib/shopSite.ts is the one place: not ready → www.myrosebd.com/shop/<slug>, ready → <slug>.myrosebd.com. Used in 21 files (main admin, shop admin, menus, post and review texts).
Left alone on purpose: landing pages (/lp works only on the shop's own address), the name plate picture, "is being made ready" texts.
Undo: revert. Store update: none.
