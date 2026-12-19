# PC white/black + square corners everywhere (Dec 19 2026)

Owner: "সাদা দিলে সাদা, কালো থাকলে কালো" (mockup home_mockup.png) + the agent page (ARIN etc.) too
+ "পুরা ওয়েবসাইটের কাঠামো স্কোয়ার".

What changed
- `src/components/desktop/monoTheme.ts` (new): MONO_LIGHT / MONO_DARK palette.
- `AgentOffice.tsx`: every navy colour of the office canvas reads OP() (palette by ☀/🌙). Box square.
- `AgentStage.tsx` (an agent's page): background, side panels, module cards, rows, names follow the palette.
- `DesktopHub.tsx`: home team cards, QUICK TOOLS (plain icons), Recent activity, System status, Ring; PC chat panel
  (no ROSE picture behind, plain bubbles, red send, square input).
- `App.tsx`: PC background white/black (was #030A1E navy).
- `src/styles/square.css` (new, imported in main.tsx): every `rounded*` class except `rounded-full` is square,
  buttons/inputs square. Circles (photos, orb, dots) stay round. Shop storefronts and demo shops (public/demos, shops, mall) untouched. Static site pages (home-new, policies, terms, privacy, refund, acceptable-use, 404, shop-admin, offline, app-return, fb-return): px border-radius → 0, 50% circles kept.

Security: colours only; no data, tables or functions.
Test: PC ☀ → home, office, chat, an agent page all white; 🌙 → all black. Any card/button has square corners.
Undo: remove the square.css import; git revert the commit for the colours.

## Dec 19 23:07 — audit fixes
- square.css: .rose-bar (+ rb-ic / rb-no / rb-v / rg-n), pills (rounded-full + px-*), switches ([role=switch]) square.
- Inline borderRadius 6–99 → 0 in RoseSupportView, AdminMenuBars, StorePanel, ShopMoney, InboxPro.
- 🌙: old navy card colours (#11151E etc.) shown as #111113, #060E26 as black (not inside .adm-light / .light-zone).
- Checked live (logged out): /, /developers, /rose-support, /start, /beta, /app, /policies.html, /demo-admin → no rounded
  boxes left except the hero phone drawing on the home page (kept on purpose).
