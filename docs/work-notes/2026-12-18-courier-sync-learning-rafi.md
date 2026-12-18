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

## Update 23:58 (owner: Bangla name still আইরিস beside ADMIN; all 5 must know RAFI and warn before calling him)
- IrisButton: "RAFI / রাফি" (the small Bangla line was still আইরিস); RAFI everywhere visible in IrisScreen, AgentUpgrades,
  IrisStage, IrisEntrance (entrance.html "R A F I", v=3), useIrisArrive.
- irisForRose.ts: all five know RAFI; whoever is asked to call him first says ONE fresh dramatic warning in her own words
  to him by name, then calls (navigate_app tab iris). agentTalk.ts same rule. useIrisCall waits 3.5 s so the line is heard;
  IrisButton ignores a second call within 8 s (one entrance).

## Update Dec 19 00:05 (owner: tapping RAFI only laughed and opened the text chat, he did not talk)
- IrisButton: his tap now works like a voice / ROSE call — entrance → RAFI floats on his stage (IrisStage) and the live voice
  starts by itself (iris-arrived → useIrisArrive) so RAFI greets and talks. If RAFI is already the speaker, a tap brings the
  stage back (and starts the voice if it is off); a tap while the stage is showing opens his report page.
