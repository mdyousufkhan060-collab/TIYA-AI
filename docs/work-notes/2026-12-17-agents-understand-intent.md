# Agents understand the real wish from one sentence (Dec 17 2026, owner)

- New src/lib/agentBrains/intent.ts (INTENT): hear through voice-typing mistakes, find the goal behind the words,
  split one message into several jobs (numbered back, unfinished kept as "বাকি কাজ"), fill obvious gaps from memory and
  recent talk ("ওইটা" = last thing of that kind), follow his standing rules without being told, read the moment
  (no hurry / going to office / screenshot question / frustration), say "বুঝলাম: …" only for big jobs, hand each job to
  the right teammate's lane.
- Wired: method.ts (WORK_METHOD → ROSE, MIRA, ARIN, ZAYAN, NAIRA) and iris.ts (IRIS), before SMART_WORK.
- Nothing unlocks actions; every send / post / spend / delete still needs his YES.
- Undo: remove the INTENT import and ${INTENT} line in method.ts and iris.ts.
