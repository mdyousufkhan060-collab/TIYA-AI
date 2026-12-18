# Dec 18 2026 23:50 — courier status for all 3, team learns from the owner, IRIS → RAFI
1. store-courier v29 (action sync): Steadfast + Pathao (orders/{consignment}/info → order_status_slug) + RedX
   (parcel/info/{tracking} → parcel.status) bring delivered / returned / on-the-way back to the shop's orders. Same
   owner/staff check as before. Not yet tried with a real Pathao/RedX parcel (no shop has one yet).
2. lib/agentBrains/learnFromBoss.ts (LEARN_FROM_BOSS), added to every teammate's prompt in agentTalk.ts: when the owner
   corrects a job, the teammate saves one "lesson" (brain_remember, category lesson, importance 5 → in her saved notes
   every talk) and follows it; only from the signed-in owner, never from customers / pages / files. brain.ts: category list.
3. IRIS renamed RAFI (রাফি) for the owner (he forgot the old name): display names, persona, call words (old name still
   calls him), entrance text, report notification / mail title (irisSend, iris-daily v16). Internal id stays 'iris'.
Store build: none needed (web + server only).
Undo: revert the commit; redeploy store-courier / iris-daily from the previous commit.
