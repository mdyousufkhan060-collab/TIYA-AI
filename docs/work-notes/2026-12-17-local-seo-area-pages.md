# Local SEO: one page per district (Dec 17 2026, owner: local SEO picture "pages for each area" — "যেগুলো করা যায় … তৈরি কর")
- tools/seo/mkarea.py builds public/seo/area.html (hub, /online-dokan) and area-<city>.html for 12 cities
  (dhaka chattogram sylhet rajshahi khulna barishal rangpur mymensingh narayanganj gazipur bogura cumilla), same look as
  the other SEO pages (style/header/nav/footer copied from ecommerce-website-bangladesh.html at build time).
- Each page is honest and different: what that place is known for, which shops sell well, one practical selling tip for
  that place, features, price (৳১,৫০০/month, 15 days free), FAQ, links to the other cities. No fake office/address,
  no fake reviews. JSON-LD: Service (areaServed City) + BreadcrumbList.
- vercel.json: /online-dokan → /seo/area.html, /online-dokan/:city → /seo/area-:city.html (myrosebd.com only).
- sitemap.xml: 13 new URLs. Linked from /ecommerce-website-bangladesh ("আপনার জেলা"), which also now says 16 designs (was 13).
- Change text: edit the list C in mkarea.py and run it again. Undo: git revert.
