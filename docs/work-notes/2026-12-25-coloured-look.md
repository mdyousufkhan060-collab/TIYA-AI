# The coloured look: own entry scene for each one, three colours, old look kept (Dec 25 2026)
Owner: 22:55 (three colours, RAFI terrifying without laugh), 22:58 (old look stays, "পুরাতন রূপে ফিরে আসো"), 23:01 (PC fills the display),
23:21 (demo films seen), 23:25 "ঠিক আছে, কমপ্লিট করো এভাবে".

## What
- `src/lib/roseLook.ts`: look new/old + colour per member (localStorage rose_look, rose_look_colors), AI tool `change_look`, plain words
  (`lookFromWords`). New look is the default; the old one comes back with his words and stays until "নতুন রূপে আসো" or a colour.
- `src/components/look/`: scenes.ts (six own drawings), entrySound.ts, EntryScene.tsx (one entry over the screen, tap = skip),
  LookStage.tsx (replaces <AgentStage> in App; old look → AgentStage unchanged), LookBall.tsx, lookData.ts, LookHome.tsx (phone; old →
  NeonHome), LookPcHome.tsx (PC; old → NeonPcHome).
- Wired in: App.tsx (3 tags), clientApi.ts (tool list ×3, chat + live handler), usePremiumVoice.ts, IrisButton.tsx (new look: RAFI's storm entry,
  no laugh, then he stands on the home; tap his button again = his big stage, then his report as before).
- Colours: ROSE pink/blue/gold · MIRA teal/green/peach · ARIN orange/blue/green · ZAYAN yellow/orange/sky · NAIRA violet/pink/gold · RAFI red/fire/green.
- PC cards show real rows only (own first shop, own messages, visitors); hidden when he has no shop. Three dots on a TEAM card = her colours.
- Voice on + another page open → home, never while he types in a field.
## Safe
- Read only, own rows (RLS on all six tables; store_visitor_stats checks the owner). No table, no server, no secret. RAFI's colours and call: owner only.
## Tested
- Test page with false data in Chrome: phone 390×800 and 360×640, PC 1536×816 and 1280×720, dark and light, all six scenes, 18 sentences, colour kept
  and old look kept after restart, reduce motion = no scene, tap skips, no leftovers. Build ok. NOT tested on his phone or PC, nor with a real voice.
## Stores
- Website only: Android and Windows load it by themselves. No Play / Microsoft update.
## Undo
- In App.tsx: LookHome → NeonHome, LookPcHome → NeonPcHome, LookStage → AgentStage; or revert the commit.
## 23:42 (owner's PC picture: ROSE said "নীল রঙে আসলাম", stayed pink, and listed colours she does not have)
- Cause: the live voice only said it, change_look was not called (nothing in her instructions told her colours). Now `lookRule()` (agentTalk.ts, everyone +
  RAFI) gives her three real colours and "call the tool", and `lookFromSaid()` makes her own finished words true (LookStage.tsx, once per reply).
- PC: a user without his own shop saw ৳০ cards. Cards now only with a shop of his own; his message count became a fact chip.
