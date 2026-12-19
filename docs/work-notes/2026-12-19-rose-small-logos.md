# Small ROSE icons now show the MY ROSE BD logo (Dec 19 2026)
The owner said "one logo everywhere": every small round ROSE picture (an icon) is now the black rose on white, `/icons/shop-admin-192.png?v=1`.

The owner chose to keep ROSE's face wherever ROSE appears as a person:
- the phone home picture;
- the empty chat picture and the talking face;
- the team office cards and the walking characters (`lib/agents.ts`);
- the myrosebd.com home hero (`rose-doll.webp`).

The website APK's red logo is untouched.

## Changed
- `DesktopHub.tsx` and `PcMenu.tsx`: the ROSE picture at the top of the PC ☰ menu.
- `RoseNav.tsx`: the ROSE group bar icon.
- `PageInbox.tsx`: the "ROSE → YOU" icon.
- `ShopDashboard.tsx` and `StorePanel.tsx` (3 places): the ROSE icons in the shop admin.
- `OrdersBoard.tsx`: the icon on the new-order notification.
- `public/demos/store-app.js`: the "Made with ROSE" footer icon on shop sites. store.html now uses `?v=inbox174`.

## Undo
Revert this commit.
