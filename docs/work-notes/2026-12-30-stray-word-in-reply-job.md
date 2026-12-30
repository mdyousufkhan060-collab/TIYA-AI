# A stray word ended the reply job (owner Dec 30 21:12, 21:13)
**Seen in his log** · 21:10:42 order (his ID, video 1, reply). 21:11:04 "রোজ" and 21:11:12 "স্ক্রিনশট" came in while he was quiet. She answered both and took a screenshot; "স্ক্রিনশট" became his last words, so replyChainNext found no reply order and "reply all comments" never ran. The words came from the open video's own sound (the phone's trace shows it playing with sound on) or from the word list added at 08:14; not told apart.
21:12:20 second try: replies ran at 21:12:46, all waiting comments had an answer already (Ruhul, Ayesha, Rehana), so nothing was written; she did not say so.
**Changed** · new src/lib/jobWords.ts (+test): orderOf, strayInJob, noNewLine. Wired in App.tsx (4 places), clientApi.ts (2). hearWords.ts: plain words স্ক্রিনশট, কমেন্ট, রিপ্লাই taken out of the list, names stay. Phone app itself: no change, no new APK.
**Test** · npx tsx --test src/lib/jobWords.test.ts. NOT heard on his phone yet.
**Undo** · git revert.
# Three owners: the old lock is out (same evening, his word 21:10)
`drop index store_staff_one_full`. The limit of 3 stands in add_store_staff (with a lock). Rolled-back test: 2nd and 3rd in, 4th refused, stranger refused. _walls_check {} and _new_shop_check ok.
