# 2026-12-14 · MIRA writes product descriptions (idea 4)

**Asked:** owner OK on mockup mira_product_description_mockup.
**Where:** shop admin › Products › EDIT / ADD PRODUCT › the existing "✨ AUTO SEO WITH ROSE" button (no new button).
**What:** after the SEO fill, if SHORT DESCRIPTION and/or FULL DESCRIPTION is empty, MIRA writes it from real facts only
(name, price, old price, category, options, product info fields, shop delivery charges, return days). Owner's own text is
never replaced. Bangla name → Bangla, else English. No emoji. Not saved until the owner presses SAVE.
**Files:** src/lib/miraDescribe.ts (new), StorePanel.tsx autoSeo (one block + one import). Uses the owner's own Gemini key
via /api/gemini/chat (free key OK, no server cost); no key → only the old SEO fill.
**Security:** runs in the owner's own admin with his own key; writes only into the open form; nothing public changes until SAVE (existing RLS on store_products).
**Undo:** remove the block marked "MIRA fills EMPTY descriptions" and the import.
