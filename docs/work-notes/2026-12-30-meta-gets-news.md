# Does Meta get the shop's visits and orders? (owner Dec 30 19:50, 19:51)
- Server, ads-care: _shared/signalRules.ts (plain comparing, +test), _shared/signalRun.ts; actions `signals`, `signal_ask`, `do` (what = signal). Timer: with the two daily runs (11:07, 20:07); a note in the bell once per trouble, again after 7 days.
- App: manageAds.ts action signals, adsIntent.ts, arin.ts, adsStrategy.ts. The thinking about an ad (adFacts.ts) gets it too.
- After his yes: Server-side tracking ON; the account's only Pixel into a shop without one. Tokens, terms, Traffic permissions: the owner's own clicks.
- First run told a wrong thing about IYABD's token: a Conversions API token may send but not read ("#100 Missing Permission"). Now only code 190 (or Meta's own answer to an order) counts as a dead token. The two notes were put right.
- store-track › verify (LOCKED) has the same weakness: it writes meta_ok = false for such a token. Not touched; the daily run puts it back to "not known".
- What Meta got can be read only with CONNECT ADS; others wait for Meta's permission.
- Undo: git revert + ads-care in deploy-list.
