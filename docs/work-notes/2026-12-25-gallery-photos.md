# Dec 25 2026 11:55 — gallery photos did not reach the product form

Owner: pressing + and choosing photos from the gallery, nothing came (demo shops and customers' shops).

Causes
1. ROSE Android app 63 and older (website APK is 62) gives back nothing when a page asks for SEVERAL photos. Fixed in the app itself in ROSE 64 (FilePick.kt), which is not out to everybody yet. Log of 11:32: the owner's phone opened Products, came back from the gallery, no upload was sent.
2. Demo admin: the photo came but its link (blob:) was read as an Unsplash id, so a broken picture showed; several photos also shared one link.
3. Risk: coming back from the gallery right after a release, autoUpdate.ts could reload the page and throw the open form away.

Fix
- src/lib/photoPick.ts (new): apps before 64 are asked for one photo at a time, for every file button of the web app; formOpen() stops the reload while a product form is open.
- ProductPhotos.tsx: data-keep-page mark + a line for old apps. StorePanel.tsx: blob: accepted in imgUrl and the banner picture. demoDb.ts: one link per photo. autoUpdate.ts, main.tsx: one line each.

Test: /demo-admin?s=fashionhub › Products › Add product, browser / app 62 / app 65: photos show, SAVE works.
Undo: revert this commit. When everybody has 64+, photoPick does nothing by itself.
