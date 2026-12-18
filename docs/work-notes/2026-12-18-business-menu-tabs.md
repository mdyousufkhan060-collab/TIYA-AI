# Business menu: short bars + tabs, MY WEBSITE only when connected (Dec 18 2026, owner OK on Business-menu-mockup)

## What changed
- MY ROSE SHOP: WHAT ROSE KNOWS · MESSAGES · TEAM (shop owners also keep their "shop · admin" bar on top; users without a
  ROSE shop also get OPEN MY SHOP and FACEBOOK · ADS). Each bar opens ONE page with its pages as tabs on top.
- MY WEBSITE: hidden from everyone. It appears by itself only when the user has an own other website joined
  (my_ext_sites has a row, or a store_admin_links row). Inside: WEBSITE STATUS (WEBSITE · STORE KEY tabs) and
  ORDERS & CUSTOMERS (ORDERS · CUSTOMERS · CUSTOMER CHECK · YES / NO · SALES · EXPENSES tabs). Orders from the store key
  land here and ARIN books the courier (Steadfast works now).
- Where to connect: MY ROSE SHOP › WHAT ROSE KNOWS › WEBSITE tab (ConnectMySite). No new button.
- No page removed; only grouped.

## Files
- src/components/workspace/ViewTabs.tsx (new): tab row + parseTabs("tabs:TITLE|a,b").
- src/hooks/useOtherSite.ts (new): checks my_ext_sites + store_admin_links (owner RLS), cache localStorage rose_other_site, re-checks on window focus.
- src/components/workspace/WorkspacePage.tsx: subpage "tabs:" → first view + ViewTabs above the page (small branch after "multi:").
- src/components/desktop/PcMenu.tsx: buildMenuTree business part rewritten (tb helper), MenuOpts.otherSite; PcMenu calls useOtherSite.
- src/components/settings/SettingsHub.tsx: phone menu passes otherSite.

## Safety
- store_admin_links: SELECT only own rows (owner_id = auth.uid()), key columns not readable. my_ext_sites returns own sites only.

## Test
- Business user with no other site: no MY WEBSITE bar. Connect a site in WHAT ROSE KNOWS › WEBSITE → refocus window → MY WEBSITE appears.
- Tap MESSAGES → INBOX page with INBOX / PAGE INBOX tabs; tab switch keeps the menu.

## Undo
- git revert this commit (no database change).

## Checked live on the owner's PC (Dec 18 2026 18:04)
- Every bar in MY ROSE SHOP tapped: Shop dashboard, Open my shop, What ROSE knows (all 8 tabs), Messages (INBOX, PAGE INBOX), Team (TEAM LIVE, TEAM IDEAS), Facebook · Ads. MY WEBSITE hidden (no other site connected).
- Found + fixed: TEAM made the app blank — TeamLive.tsx compact view used `taskList` before it was defined (old bug, view moved below it).
- Found + fixed: PAGE INBOX and TEAM had navy cards in the light look → index.css light rules (white cards, dark words, coloured buttons keep white words). Dark look checked too.
