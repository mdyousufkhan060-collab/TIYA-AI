# WhatsApp picture cards + MY ROSE BD design cards (Dec 17 2026, owner: WhatsApp should look like Messenger)

- WhatsApp "interactive media carousel" (normal reply in the 24 h window, no template): 2–10 cards, image header,
  card text ≤160, exactly ONE URL button per card (≤20 letters). Meta doc: developers.facebook.com/documentation/
  business-messaging/whatsapp/messages/interactive-media-carousel-messages/
- NEW `supabase/functions/_shared/waCards.ts`: waCarousel(), waProductCards(db, store, to, text) (same product choice
  as Messenger; 1 product → 2nd card "দোকান দেখুন"), waDesignCards(to, text) (MY ROSE BD: matching designs +
  "সব ১৬টা ডিজাইন" card).
- `_shared/msgrProducts.ts`: product choice split out → shopPick / pickInStore / priceLine / introLine (Messenger
  productCards unchanged in result).
- `_shared/shopPicker.ts`: picture per design (PIC), designList(), designCardsMessenger() (cards with
  "ডিজাইন দেখুন" + "এটা চাই" → /start?d=key, plus "সব ১৬টা ডিজাইন"), OUR_ALL.
- `fb-webhook/index.ts`: MY ROSE BD Messenger → design cards; if sending cards fails → the old text with links.
- `wa-shop/index.ts` products → picture cards instead of the catalog "+ / View items" list (no catalog needed).
- NOT deployed: fb-webhook waits for Meta pages_messaging, wa-shop for the WhatsApp Cloud API number + owner's YES.
  A WhatsApp incoming-message handler (customer writes → cards / free answers) is still to be built when the number
  is live; it will call waProductCards / waDesignCards.
- Undo: git revert.
