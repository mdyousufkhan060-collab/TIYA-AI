# MIRA: prices as a neat list, one length alone, and four answers (owner Dec 30 14:38, 14:40, 14:44, 14:45)
- supabase/functions/_shared/planCard.ts (own file): lists made from the live price tables. MIRA writes only a mark: [[ALL]], [[1]] [[3]] [[6]] [[9]] [[12]], [[NOSALE]] ("সেল না হলে"), [[TRY]] ("শুরু করলাম, চলল না / পারলাম না"), [[WHY]] ("ওয়েবসাইট কেন"), [[OFFLINE]] ("অফলাইনে দোকান আছে"). putCards() puts the text there; a mark never reaches a person.
- sureList(): a clear price question gets its list also when the small model writes it itself. Once in a chat.
- When the 1-year offer ends (Jan 11) the list changes by itself: 14,400, 20 %.
- Voice: forEar() reads the list without the old price and the signs, up to 860 letters, whole lines.
- planTalk(p, true) only where ourMira runs (fb-webhook, mira-test, mira-practice). mira-draft keeps the old text.
- Rule 10 of our Page and mira_golden: migration 20261230_mira_price_lists.sql. 7 new daily tests u_*.
- Replaces the Dec 26 rule "do not name the other plans at the first price question".
- No promise of sales anywhere.
- Undo: git revert + deploy fb-webhook, mira-test, mira-practice; rule 10 back by hand.
