# Shop admin ☰ menu in ROSE's Dec 19 row design (Dec 20 2026)

Owner OK on mockup `shop_menu_rose_rows` (14:42).

## What changed (look only — names, numbers, order and pages unchanged)
- `src/components/workspace/ShopMenuRows.tsx` (new): shop card + address/LIVE rows, Search box, "ROSE · Back to ROSE home"
  row (inside ROSE only), Upgrade to Pro + Exit admin rows — all `NavCard`/`NavRow` from `nav/SettingsRow.tsx`.
- `src/components/admin/AdminNav.tsx`: the emoji→plain line icon map got the shop bars' emojis (📊📦🗂️🏷️⭐🌐👁️👥💬💳📑🛡️🚚🔍🚀🤖🎧).
- `src/components/workspace/StorePanel.tsx` (AdminFrame only): uses the new rows; menu background white (light) / #121214
  (dark), no navy; phone drawer up to 360 px, PC side 330 px so names are not cut. Tapping the address row opens the live shop.
- Applies to the demo admin, customers' own website admin and the admin inside ROSE (all AdminFrame).

## Test
Open any shop admin → ☰: rows with plain icons, one card, red line under an open bar; switch ☀/🌙.

## Undo
Revert the commit; `AdminMenuBars.tsx` (old bars) is untouched.

## 14:51 follow-up (owner: "আরো চিকন")
- `SettingsRow.tsx` NavRow got an optional `dense` prop (min-height 42, smaller title/sub/icon). Only the shop admin menu
  uses it (`AdminNav dense` from StorePanel, and every row in ShopMenuRows). ROSE menus and the main admin are unchanged.
- 👑 added to the plain-icon map (Crown).
