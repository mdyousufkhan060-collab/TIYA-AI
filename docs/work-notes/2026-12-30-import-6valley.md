# IMPORT reads shops made with 6Valley (owner Dec 30 19:31, screenshot from SHAD SODAI)
- Why the message came: that shop's pages carry no product data for Google (no JSON-LD, no price tag) and its sitemap holds only old localhost lines, so IMPORT found nothing.
- New: supabase/functions/_shared/finder6valley.ts (+test), wired into productFinder.ts (3 places). Goes through the shop's own product list page by page, reads name, price, old price, photos, code, category, description. A category link brings that category only.
- Tested live (find only, nothing saved): keroyastylewear.com 30 products, all with photo and price; fabrilife.com 60 as before.
- Limits: that shop does not show sizes or stock, so the owner sets them. Two products share a name with another: the second is not added.
- Rule: another shop's products only with that shop's yes.
- Undo: git revert + deploy product-import.
