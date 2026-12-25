# Dec 25 2026 — new demo shop names + Add Product per kind of shop (owner 12:43)

## Names
Changed in stores.js, stores-new.js, humanlook.js, tour.html, home-new, mock, faq, HomeDoors, AdminWebsiteBuilderDemo, agentBrains/ourShops, pcTour (old voice words still work), shopShow, roseFiles, _shared/shopPicker.ts, 12 pictures public/banners/demo-*.jpg.
Database: shop_banners.title (12), rose_brain_files.body. Keys, links and customers' shops not touched.

## Add Product
Where: shop admin › Products › ADD PRODUCT (demo admin, customers, the admin inside ROSE).
- ProductForm.tsx draws the form; StorePanel keeps load / save and gives it the older parts (photos, paste, return, sizes, extra price).
- Boxes per kind: end of public/demos/stores.js. Saved in store_products.specs (free JSON) — no database change. Switches save "Yes".
- All-products shop (template shopshotoi, kind market): "What are you adding?" 16 types, saved as specs._kind; the product page shows that kind's details.
- Sale price = price, Regular price = old_price (crossed out), Buying price = cost_price. Only Regular written → it is saved as the price.
- Weight / return are hidden for food, cake, tour, but shown when the product already has them.

Tested in demo admin: all 16 shops add + save, no sideways overflow at 390 px; Medicine in the all-products shop saved and reopened with every value; light, dark, phone, PC.
Not made (needs database work): stock per option, customer design upload, tour seat booking, draft, low-stock alert, delivery charge per product, related products.
Undo: revert the commit; the two database texts are plain names.
