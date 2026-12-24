# Editor page, shop banners in the Editor, Incomplete orders on a computer (Dec 24 2026, 22:52–23:15)
- `public/editor/*`: myrosebd.com/editor, picture banners, INSTALL APP, steps. Facebook's own browser → intent to Chrome. Manifest scope is "/edit" so the install works from /editor too. Links: website ☰ menu, footer, sitemap.
- REVIEWS WAIT: `#reviews` is hidden and reviews.js is not loaded until `supabase/migrations/20261224_site_reviews_gmail.sql` is applied (confirmation could not be shown to the owner, twice). After it: remove `hidden`, add the script line, change SiteReviews.tsx (name from Google, about chips).
- `public/edit/js/shopbanners.js` + `css/shopbanners.css`: the Editor's home banner = table shop_banners (main admin › All Shops Banner). Whole picture shown, blurred copy around it; tab: links go to public pages; last list kept on the phone; none → old text slides.
- `IncompleteWide.tsx`: computer look of 3.2; phone look unchanged. Phone / browser back from the details now returns to the list (prio 11 / 12).
- Waiting for the owner's OK: Gmail login in the Editor (10 projects with login, 1 without; the old one is hidden, not deleted).
Undo: revert this commit.
