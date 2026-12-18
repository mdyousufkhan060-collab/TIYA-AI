# PASTE FULL DETAILS in Add / Edit Product (Dec 18 2026)

Owner asked: paste the whole product text in one box; ROSE puts name, short, full description and product info in their
boxes; price and stock he gives himself; no token cost. Mockup: Paste-details-mockup.png (OK).

- `src/lib/pasteDetails.ts` — free splitter (no AI): label lines ("GSM: 180", "ফেব্রিক - কটন") → the shop kind's PRODUCT INFO
  boxes (ROSE_KINDS specs + Bangla/English synonyms; GSM joins Fabric); "সাইজ: M, L, XL" → size options (only when empty);
  name/short/description labels honoured; first plain line = name; first sentence = short (≤160); full = plain text +
  all label lines. Price / stock / discount lines are skipped.
- `src/components/workspace/PasteDetails.tsx` — the purple PASTE FULL DETAILS bar above PRODUCT IMAGES; opens a big box +
  FILL WITH ROSE; shows what was filled.
- `StorePanel.tsx` — 1 import + the component above PRODUCT IMAGES (same code for demo admin, shop admins, ROSE admin).
- Security: client-only text split inside the owner's own form; nothing saved until he presses SAVE (same RLS as before).
- Test: Website admin › Products › + › PASTE FULL DETAILS › paste › FILL WITH ROSE.
- Undo: remove the <PasteDetails …/> block and its import.
