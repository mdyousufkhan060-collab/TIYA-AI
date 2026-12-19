# 4.1 Site studio new look (owner OK Dec 19 2026 20:40, site_studio_mockup)
- src/components/admin/AdminSiteStudio.tsx: colours only — all fixed navy/teal classes swapped for light (white/grey) + dark: variants, text always readable; red active buttons; OPEN red; SAVE green, REVERT amber, DISCARD grey. Frame background plain.
- ADMIN PANEL mode now opens on LIVE = the owner's real admin bars (new src/components/admin/OwnerAdminPreview.tsx: 01 Dashboard … 09 Support, same as StorePanel SHOP_GROUPS); tap a bar → real full admin at that bar (StorePanel). ROSE DRAFT / SIDE BY SIDE still show ROSE's admin-bar draft (AdminBarsPreview).
- WEBSITE mode unchanged in function (LIVE / DRAFT / SIDE BY SIDE, PC / MOBILE), restyled.
- Support ID (RS-xxxxxx) opens a shop (studio_open, admin only) — unchanged.
Undo: revert the commit. Android/Microsoft Store: none.
