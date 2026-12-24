# Editor page, shop banners in the Editor, Incomplete orders on a computer (Dec 24 2026, 22:52–23:15)
- `public/editor/*`: myrosebd.com/editor, picture banners, INSTALL APP, steps. Facebook's own browser → intent to Chrome. Manifest scope is "/edit" so the install works from /editor too. Links: website ☰ menu, footer, sitemap.
- REVIEWS WAIT: `#reviews` is hidden and reviews.js is not loaded until `supabase/migrations/20261224_site_reviews_gmail.sql` is applied (confirmation could not be shown to the owner, twice). After it: remove `hidden`, add the script line, change SiteReviews.tsx (name from Google, about chips).
- `public/edit/js/shopbanners.js` + `css/shopbanners.css`: the Editor's home banner = table shop_banners (main admin › All Shops Banner). Whole picture shown, blurred copy around it; tab: links go to public pages; last list kept on the phone; none → old text slides.
- `IncompleteWide.tsx`: computer look of 3.2; phone look unchanged. Phone / browser back from the details now returns to the list (prio 11 / 12).
- Waiting for the owner's OK: Gmail login in the Editor (10 projects with login, 1 without; the old one is hidden, not deleted).
Undo: revert this commit.

## Update 23:25: big Editor banners with their own admin bar (owner 23:05), Gmail login in the Editor cancelled by the owner
- Main admin › myrosebd.com site › Editor banners = `AdminEditorBanners.tsx`; saved in site_settings `editor_banners` (list of {id,on,phone,pc,link,title}); pictures in store-media/shop-banners/editor-*. Only admins write (existing RLS), links must be https.
- Editor: `homebanners.js` + `homebanners.css` (replaced shopbanners.*). Phone 1080×1080 fills the top, computer 1600×533. Nothing saved → `public/edit/data/home-banners.json` with `public/edit/img/home/1-5.jpg`.
- The Editor no longer uses table shop_banners.

## Homepage part (23:40)
LIVE homepage = public/home-new/index.html (not HomeV2.tsx). Section #editor after #rose, own files home-new/editor.css + editor.js; the banner in the phone comes live from site_settings editor_banners. Menu row 06 VIDEO EDITOR, footer link. HomeEditor.tsx is the same part in the older React landing. Undo: remove the section and the two file lines.
