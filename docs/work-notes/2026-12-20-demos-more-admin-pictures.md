# /demos — left arrow + 4 more admin pictures (Dec 20 2026)

Owner asked 14:55, OK 14:59 on demo_more_admin.png. File: `public/demos/index.html` only.
- ‹ arrow on each picture row (left side, shows after the row is moved right; hidden on phones like ›).
- `more()` adds 4 pictures after "Admin": Orders + fake-order check (SAFE / RISK), Send to courier (Steadfast / Pathao / RedX
  with /brand/*.png logos), Add product (sizes row only for fashionhub / dapperclub, else Stock), Inbox auto reply by ROSE
  (price from the shop's own first product, Bangla digits). All in each shop's own colour; tapping opens that shop's demo admin.
- Pictures only, for visitors. Customers' real admins are not touched.
Test: myrosebd.com/demos → move a row right → last 4 pictures. Undo: revert the commit.
