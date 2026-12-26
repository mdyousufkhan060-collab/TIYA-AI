# IMPORT products from another website (Dec 26 2026, owner 10:07 / 10:23)
Where: shop admin › 02 Products › 2.1 › IMPORT (beside ADD PRODUCT). Same in ROSE, customers' admin and the demo admin.
- Page: src/components/workspace/ImportProducts.tsx (own file, look of the Products page). StorePanel: button + one line that opens it.
- Files: src/lib/productImport.ts (calls the server, Bangla messages), src/lib/productSheet.ts (.xlsx / .csv read on the device: Daraz, Shopify, WooCommerce, own lists).
- Server: supabase/functions/product-import + _shared/productFinder.ts. Shopify /products.json, WooCommerce store API, else JSON-LD of product pages (60 at a time, FIND MORE goes on).
- Rules: new products come in OFF; same name or SKU is not added twice; shop limit (250) holds by the database trigger; photos copied to our storage (5 per product, square, WebP); price + % / ৳; foreign money asks the rate; stock only when the site tells it, else the owner's number.
- Safe: store_can(store,'products') needed; products are saved with the owner's own rights; table product_imports (server only): 15 searches an hour, 1,500 photos a day per person; no inner / IP addresses, checked after every redirect; robots.txt "Disallow: /" respected; Daraz, Facebook, big marketplaces refused with a clear line.
- Tested (find): Fabrilife 60, Shajgoj 60, Blucheez 300 (all ৳), Allbirds 329, WooCommerce 280. Not readable: Ghorer Bazar, Khaas Food, Hatil, Aarong, Gentle Park (no public product data) → Excel file.
- Test: _mira-like: net.http_post to product-import {action:"find", url} with the jobs key. Undo: remove the IMPORT button line in StorePanel.
- Fixed 11:25: the owner was refused (store_can says no to the owner; is_store_owner is asked first).
