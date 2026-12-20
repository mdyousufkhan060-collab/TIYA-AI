# Business inbox keeps business messages only (Dec 20 2026)
Owner: "খালি বিজনেস ইনফরমেশন ছাড়া যেন এখানে কোন কিছু আর না উঠে".
- DB (LIVE): migration 20261220_inbox_business_only.sql — new table inbox_ignore (RLS: own business only), _inbox_is_money_sms(), inbox_add_many now skips codes, Meta/WhatsApp system senders, money SMS, ignore-list names (also "Name: text" form); Messenger message already saved by fb-webhook is not saved again (name copied); trigger inbox_merge_twin drops the phone copy when the webhook row comes later.
- Ignore list for MY ROSE BD: ISLAM BOLCHE (plain + bold letters), STORY POINT, SHUNNO POTH, Rabber kache, Pharmacy Iqbal.
- Deleted (owner YES, 09:48): 13 rows — Facebook codes, Pharmacy Iqbal bank SMS, ISLAM BOLCHE contacts, "Your product is approved".
- rose-chat (CODE ONLY, NOT DEPLOYED YET — 77 KB is over the deploy tool's 64 KB): same message twice in 60 s → one answer; products list shows exact "% off" and a rule never to round up discounts. Deploy from a PC with the Supabase CLI: `supabase functions deploy rose-chat --no-verify-jwt`.
- Test: call inbox_add_many with a "BDT 500 credited to A/C" item → returns 0.
- Undo: re-create inbox_add_many from 20261218 version; drop trigger inbox_merge_twin.
