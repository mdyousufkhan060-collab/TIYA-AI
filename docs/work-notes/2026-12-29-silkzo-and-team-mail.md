# silkzo.com and the team mail (Dec 29 2026, 12:12 and 12:13)

**silkzo.com** (owner: put our new fashion website there). The shop row is the same (slug `my-rose-fashion`, never change it), the name is SILKZO.
- DNS at Hostinger: A @ → 216.198.79.1, CNAME www → cname.vercel-dns.com. www goes to silkzo.com by itself. Before: A @ 2.57.91.91 (parking page).
- `middleware.js`: "/" of silkzo.com and my-rose-fashion.myrosebd.com opens `public/fashion/index.html`. myrosebd.com/fashion still works.
- Google login: Supabase may only send people back to myrosebd.com, so own-domain shops come back through `public/shop-in.html?h=<domain>`; only silkzo.com, iyabd.com and shadsodai.com are on its list (all in our own Hostinger account). A NEW own domain: add it there and in `authTo()` in store-app.js ONLY when we ourselves hold the domain. Never a customer's own domain: the login pass would go to an address we do not control.
- Words "MY ROSE FASHION" that people see are now SILKZO. noindex stays until the real products are in.
- Undo: take the one line out of middleware.js, `authTo` back to `authBack`.

**Team mail**: a person added to a shop's team (owner, manager, moderator, support; every shop) gets one mail with "অ্যাডমিনে ঢুকুন" and "অ্যাডমিন অ্যাপ নামান".
- store_staff insert → trigger `z_staff_invite` → table `staff_invites` (nobody can read it) → function `staff-invite` (only our own database may call it) → Brevo from info@myrosebd.com. Text: `_shared/staffMail.ts`.
- Limits: same person 3 a week, a shop 15 a day, one try again every 10 minutes up to 3 times.
- Switch: site_settings `staff_mail_on` (ON since Dec 29 12:41, his yes). `{"test":true}` sends an example only to the owner.
- Undo: switch off, or `drop trigger z_staff_invite on store_staff`.
- The three staff places (20261228_fashion_team.sql) went into the database the same day, 12:16.

**Logo (12:29–12:34)**: the S mark of the owner's hang tag, drawn as vector (public/fashion/art/silkzo-s.svg), same white and gold. MAIN and PRINT = silkzo-s-main.png (black square, because the white part cannot be seen on white paper), FOOTER = silkzo-s-footer.png (clear ground). Logo before: store-media …/1798525048478-1t2taj.webp.
- OPEN: his logo and hang tag say "Slikzo" / slikzo.com, the domain, shop name and Gmail say "silkzo". Waiting for his word. slikzo.com was free on Dec 29.
- He makes three logos, three banners and a Facebook cover in ChatGPT from the texts given to him. The fashion front draws its own five banners and does not read `stores.banners` yet: when his pictures come, that must be wired in.
- Test mail of the team invite went to the owner only; a stranger's call is refused (401); trigger tested in a rolled-back transaction.

**Low banner (12:35, marked picture of a big shopping app)**: phone 212 px (196 seen, was 318), computer 346 (was 420+); css block at the end of shop.css. `topbar.js` gives the strip behind the clock the banner's colour (theme-color); `app.webmanifest` lets silkzo.com be put on the phone as an app without the browser's bar. The black bar in his picture belongs to the browser that opened the link, a website cannot take it away.
- He also wants the same banner size in ALL shops (12:35). Asked first: ordinary shops show 16:9 pictures the customers made themselves, a lower box cuts their words.

**His own logos and banners (12:43)**: name settled = **Silkzo** (silkzo.com). Files in public/fashion/art: silkzo-main (top), silkzo-footer (clear), silkzo-print (dark letters, side by side), silkzo-192, silkzo-cover.jpg; banners silkzo-b1..3.webp (phone) and …w.webp (computer, words and goods set apart). ChatGPT wrote the name wrong in the print logo and banner 1 ("Sikzo") and the cover ("Slikzo"): replaced with the correct logo from his footer picture. Slide k6 in shop.js; the four picture-card slides (offers, women, shoes, kids) stay behind them; the old green first slide is out.
