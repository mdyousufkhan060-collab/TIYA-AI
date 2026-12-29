# Search box clear on the banner (owner 19:53, OK 20:18, Search-Bar-Mockup.png)
- SILKZO: shop.css (last block), topbar.js (class dkb on #hd while a dark banner shows), shop.js (language button taken out), account.js (Language row on top of the account).
- Every other shop and the demos: public/demos/topsearch.js (clear box; class tsp = a photo is showing, so white letters). The language there was already in the account.
- Past the banner the box is the plain one again.
- Undo: git revert.
