# FashionHub opens with three piece and saree · "Price" mistake · double reminder (Dec 25 2026 08:42, owner)
- public/demos/stores.js (end): FashionHub categories, products and big rows put Three Piece / Saree / Kurti / Borka first; new first banner; top picture = three piece (__special, __hlFirst read by humanlook.js v5). Other demos unchanged, customers' real shops unchanged.
- FashionHub picture on the homepage rail, ROSE's shop cards and Messenger cards = three piece.
- _shared/shopPicker.ts: English words count only from their start ("Price" had matched "rice" → grocery shop sent to a three-piece seller). ত্রি পিস / থ্রী পিস added.
- _shared/leadNudge.ts: two runs in the same second both sent the reminder; only the first mark sends now.
- Undo: revert the commit and touch supabase/deploy-list.txt.
