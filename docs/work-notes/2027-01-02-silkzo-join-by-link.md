# A shop joins SILKZO by itself with the link (owner, Jan 2 2027 20:28)
- Where: shop admin > Products > IMPORT > write silkzo.com > FIND PRODUCTS. Card: profit, tick, ADD ALL PRODUCTS. Then OPEN RESELLER, the RESELLER bar, a card in SILKZO > Fashion Network, a notification to SILKZO's owner.
- Files: src/components/workspace/SilkzoJoin.tsx (new), ImportProducts.tsx (link opens the card), StorePanel.tsx (onReseller), SellOurProducts.tsx + fashionParts.tsx ("can open this shop's admin" only when it is so).
- Database: supabase/migrations/20270102_fashion_join.sql: fashion_join_info, fashion_join (only stores.owner_id, never staff or an admin for him; access = false), _fashion_row gives `access`.
- Sample products never go out; who joins now gets the real ones by themselves when they are saved at SILKZO.
- Tested in a rolled-back run: no tick / too much / stranger / visitor / paused shop refused; 3 real products came by themselves at our price + 200; profit changed; order not with us before SEND, with us after it (our money, his profit right). Screen tried on phone and PC with a stand-in database.
- Undo: drop the two functions; take the isSilkzo line out of ImportProducts.tsx.
## Returns, his words (20:28), not built
- Torn or damaged: SILKZO pays. Not liked / other colour: the customer pays the courier. The parcel is checked while the courier is there and given back at once, not later.
