# Site check + shop polish (Dec 16 2026, owner away)
Site check (light mode, contrast scan of every text on /, /pricing, /demos, /ecommerce-website-bangladesh):
- index.html light overrides added after `html.lt .plk a`: OPEN SHOP + ADMIN CONNECTED visible, step numbers 1-2-3 visible when filled (was white on white), MINI TOP-UP price and Registered-business line darker, `html.lt{--amb:#c98200;--grn:#05a37b}` (amber/green text was too faint on white).
Shop polish (all demo shops; real shops unchanged):
- public/demos/polish.js (new, loaded right after stores.js): demo shops without logoUrl get a letter-mark logo (shop colour, initials, accent dot) as an SVG data URL; trust row icons are line icons in the shop colour; 4 in a row on screens ≥900px.
- store-app.js trust2(): uses window.__shopTrustIcons[j] when present (one-line change).
- shopfoot.js: demo footer no longer shows 01XXXXXXXXX placeholders (email stays).
- store.html: polish.js tag, store-app.js?v=pl161, shopfoot.js?v=2.
Undo: remove polish.js tag (logos/icons go back); restore '01XXXXXXXXX' in shopfoot.js.
Test: /demos/store.html?s=cakehouse (PC + phone), real shop ?store=shad-sodai keeps its own logo and numbers.
