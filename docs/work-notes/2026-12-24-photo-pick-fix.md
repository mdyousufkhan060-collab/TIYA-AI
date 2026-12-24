# Gallery photos did not come in (Dec 24 2026)

Owner: in his shop admin › product › ✎ EDIT › ADD PHOTOS, photos picked from the gallery never showed.

Found
- Storage logs: at 10:45 his three LOGO uploads worked (single photo), but no product-photo upload ever reached the
  server → the photos were lost on the phone before upload.
- Inside the ROSE Android app, any page that takes SEVERAL photos at once (input multiple) got nothing:
  MainActivity used WebView's FileChooserParams.parseResult, which reads only one photo (data.data); Android sends
  several picked photos as ClipData. Affected everywhere with multiple photos: shop admin product photos,
  + ADD BANNERS, shop reviews (2 photos), MY ROSE BD Editing (add media). Single-photo buttons (logo, banner photo,
  payment proof, category photo) were fine.

Fixed
- rose repo: NEW FilePick.kt (ClipData list → all picked photos; one photo as before), MainActivity onActivityResult
  1-line wiring. versionCode/versionName 64. Needs the owner's signed APK build (Android Studio) to reach phones.
- TIYA-AI StorePanel.tsx uploadImage: a photo with no type is tried (some galleries give none); HEIC gives a clear
  Bangla line; product ADD PHOTOS with no files back shows a line instead of silence. productPhoto.ts: same type rule.
Test: ROSE 64 on the phone → product → ADD PHOTOS → pick 3 photos → all 3 appear → SAVE.
Undo: revert FilePick wiring line + the three small web edits.

## (11:10) Faster: 3 photos at a time, each shows the moment it is ready, live count (logs showed 6 photos took ~8 s one by one).

## (11:15) Owner: photos bigger (3 in a row, square), only a clear white ✕ on each, yellow ★ removed — tapping a photo makes it MAIN.

## (11:20) Faster again: productPhoto.ts makes the square photo at 1200 px (was 1600), so uploadImage no longer shrinks it a second time.

## (11:40) New PRODUCT IMAGES layout (owner OK on mockup) — up to 200 photos
- NEW src/components/workspace/ProductPhotos.tsx: big selected photo with 📷 camera / 🖼 gallery / ✕ on it, "১ / ১২ ছবি",
  MAIN / MAKE MAIN; small photos scroll left-right (tap = big); ＋ at the end; up to 200 photos; 3 uploads at a time,
  "আরো Nটা ছবি আসছে…". StorePanel renders it (fixedRef keeps ZAYAN's photo-fix note).
- Product list: bigger photo (64 px on phones) + "Nটা ছবি".
- Shop product page (public/demos/store-app.js): gallery shows up to 200 photos (was 8), thumbnails after the 6th load lazily;
  store.html cache tag pics200. Same for all 16 demos, customers' shops and ROSE's admin (one code).
- Tested ProductPhotos alone in Chrome (add 4 → 6, MAKE MAIN, ✕ → 5), 0 errors. The real admin could not be opened here (no access to the shop server).
- (11:32) Photo box 4:3, photo fills it edge to edge (object-cover), thumbnails a little bigger (owner screenshot: too tall).
- (11:40) Owner: new photos show white sides in the big box. Cause: fixProductPhoto padded portrait photos to a square with WHITE.
  Now the empty sides get the same photo, enlarged and blurred (lib/productPhoto.ts). Old already-uploaded photos keep their white; re-add them.
- (11:40) AUTO SEO WITH ROSE spun a long time. Now the SEO boxes fill at once from the product (seoFromProduct), the spinner stops,
  and the Gemini polish + MIRA description run together in the background (20 s cap) and replace the text when ready (StorePanel.tsx autoSeo).
