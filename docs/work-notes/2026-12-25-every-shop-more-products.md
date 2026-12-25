# Every shop design takes more kinds of products + the team knows it (owner, Dec 25 2026 14:22, 14:29)
**Asked:** handmade things in the furniture shop; look at all our websites, add what else each can sell so no new design is needed; MIRA and the team know which product fits which shop, also from a customer's photo.
**Changed**
- `public/demos/stores.js` (end): 14 new kinds with their own boxes (Handmade, Bed & Curtain, Kitchen & Appliance, Plants & Seeds, Shoes, Bags & Jewellery, Baby & Toys, Pet, Hardware & Electric, Car & Bike, Stationery, Gift & Flowers, Sports, Service); `ROSE_KIND_TYPES` = which kinds each shop offers. The all-products shop has all 30.
- `ProductForm.tsx`: "What are you adding?" in every shop; first = the shop's own kind, so old products stay as they were. Saved in store_products.specs._kind.
- Furniturebari demo: Wall Decor, Rugs & Mats, Baskets & Trays, 7 handmade products (free Unsplash pictures; the customer's own photos were NOT used).
- `/demos`: a chip "Also: …" on every shop.
- Knowledge: `_shared/shopRange.ts` (server) = `src/lib/agentBrains/shopRange.ts` (app). Used by shopPicker, miraEyes (photo → shop), ourMira, ourShops (all agents), roseShops.
**Test:** all 16 demo admins opened, each type tapped, no sideways overflow at 390 px; 29 word tests.
**Sample products (14:50):** last block of stores.js (`N`): every demo except tour has products of its new kinds. 'x' = demo only, never copied into a new real shop (StartStorePage, StorePanel skip them). store-app.js: the body-weight hint next to M/L/XL shows only for clothes. All pictures were looked at; names follow the pictures.
**Undo:** revert the commit, redeploy fb-webhook and mira-test.
