# Shops' MIRA: no spare words (Dec 30 2026, owner 10:59)
- Seen in his own talk on silkzo.com: "ধন্যবাদ" after name, number and address, the screen named again and again, the same question twice.
- `_shared/shortTalk.ts` (own file): SHORT_TALK goes into every shop's orders (voice + writing, through shopTalkBrain.ts); noThanks() takes a spare thanks out of a written answer (shop-talk/index.ts). Stays when the buyer says thanks/bye or an order was just placed.
- Test (live-lab, SILKZO's shop, free key, no real order): a whole order talk, 0 × "ধন্যবাদ", half a number → asked for the rest.
- Live 11:02 (deploy-list, branch server). Undo: take SHORT_TALK out of shopTalkBrain.ts and noThanks() out of shop-talk, deploy both.
- Next (only after his word): a returning buyer's unfinished order (see sections/06-mira.md).
