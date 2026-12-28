# MY ROSE FASHION (new project)
Updated Dec 28 2026.

## Checked
- [x] Plan of 29 points read (Dec 28 16:38)

## Left
- [ ] His answers: whose stock, who delivers, who gets the COD money, first products
- [ ] Mockup: shop front, taking products, main dashboard; nothing built before his OK
- [ ] No outside product or photo without its owner's yes

## Plan told to him (Dec 28 2026), nothing built
- All our shops live in ONE database (10 shops, 175 products, 1 order today): a taken product is a LINK to the one master product, not a copy. So no API token, webhook or sync engine is needed between our own shops; one stock number for all. API only later, for websites that are not ours.
- Already there: store_orders, store_customers, store_courier_keys, store_shield, store_staff, store_expenses, store_visits, store_plans, coupons, IMPORT, main admin Customers / Shops / Orders.
- New: 1) own shop front, own design (order of things like the big marketplaces, no copied look) 2) TAKE PRODUCTS in the shop admin (all / category / picked, own selling price above our price) 3) one stock with reserve at order, back at cancel 4) ledger: our price, seller's profit, courier, return 5) FASHION NETWORK dashboard in the main admin.
- Steps: A front + products + TAKE PRODUCTS · B orders + stock + courier · C seller's profit and pay-out · D the rest of the 29 points, after real sales.
- Suggested rules: stock ours or the supplier's by contract; we pack and send; COD comes to us; seller's profit after delivery, weekly; return cost rule written before start; test with 20-30 products and 2-3 shops.

## His words Dec 28 16:41 and 16:43
- Only for shop owners who WANT our products; a button in their shop admin. Others: nothing changes.
- The shop sells under the OWNER'S name and domain, never under ours. Product names are ours.
- A shop code connects the shop to us (support_code "RS-…" already exists and opens any shop in the main admin: use it, no second code). All connected shops in one dashboard: today's sales, orders, etc.
- MY PROFIT: he writes one amount (200) → it is added to EVERY product by itself (300 → 500, 500 → 700); when our price changes his price follows. He runs the ads and everything else himself.
- Mockups sent 16:5x: Fashion-1-Customer, Fashion-2-Shop-Owner, Fashion-3-Our-Dashboard (script /home/claude/fashmock/m.py; garments drawn by code). Waits for his OK.
- [ ] Still open: whose stock, who packs and sends, who gets the COD money, who pays a return
