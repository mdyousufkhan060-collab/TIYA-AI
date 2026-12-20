# Dec 20 2026 — Messenger: one reply for messages sent together; "কাপড়" gets the design cards

Owner (13:20, 13:23): a customer tapped two question buttons at once → two replies back to back; "কাপড়" got only
MIRA's text link, not the FashionHub cards.

1. `_shared/msgBurst.ts` (new): each new Messenger message waits 3.5 s; if a newer one from the same person came,
   this one is marked `merged` and stays quiet; the newest answers all of them together (text joined). fb-webhook
   calls `burstText()` right after saving the message (voice messages skip it).
2. `_shared/shopPicker.ts` `pickDesigns()`: ড় ঢ় য় typed as one letter (U+09DC/DD/DF) or two parts both match. The
   customer's "কাপড়" was the one-letter form; the word list had the two-part form.

Checked the 13:13 talk (psid 2958…): links are real (/mall, /pricing, /demos/store.html?s=fashionhub), 15 days free and
wholesale-for-starters match the owner's rules. Earlier 11:46 MIRA reply said "৩টি ডেমো" (there are 16) — the
designs line already says 16; the burst fix sends most such talks to the free design cards instead.

DEPLOY PENDING: fb-webhook bundle is ~140 KB, over the 64 KB upload limit of this tool → deploy from the PC:
  supabase functions deploy fb-webhook --project-ref ukgwipazzjstjkdfaozg
(rose-chat also still pending: `supabase functions deploy rose-chat --no-verify-jwt --project-ref ukgwipazzjstjkdfaozg`)
Undo: remove the burstText block in fb-webhook/index.ts.
