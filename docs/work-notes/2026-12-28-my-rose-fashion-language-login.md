# MY ROSE FASHION: language, settings, login, real photos (Dec 28 2026, owner 17:45, 17:47, 17:49)
**What:** #/set (settings), #/login, Bangla/English for the whole shop, real photos in place of drawn clothes.
**Files:** public/fashion/lang.js (dictionary + patterns; choice in localStorage mrf_lang; a MutationObserver changes the texts), auth.js (own pass mrf_tok, never ROSE's session), account.js (set, login), shop.js (slide() takes photos, catPic), data.js (say(): specs._en / _den), order.js (account mail on the order, orders from my_store_account), WholesaleBox.tsx (two English boxes).
**Safe:** the database decides who sees which orders (my_store_account: Google/mail link = own mail; password account = mail AND phone must match). No password is kept in the browser. The # part with the pass is wiped at once.
**A new Bangla text in any page needs its line in lang.js.** After a change raise ?v= in index.html.
**Test:** open /fashion, account, gear, English; every page must have no Bangla letter left except product, review and address texts.
**Undo:** git revert the commit; category pictures: store_categories.logo_url back to /fashion/art/c-*.webp.
