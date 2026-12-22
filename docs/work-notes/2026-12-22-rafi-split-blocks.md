# RAFI page: globe + numbered groups — Dec 22 2026 (owner OK on mockup)

- IrisStage.tsx: PC (≥1024 px) = 2 columns, globe on the left (always, moves with voice), groups on the right (own scroll).
  Phone = globe on top (smaller), groups below, the page scrolls. The old "globe leaves after he speaks" rule is gone.
- RafiBlocks.tsx (new): 01 TODAY'S REPORT · 02 SITE CHECK · 03 PEOPLE'S PROBLEMS · 04 NEW IN AI · 05 IDEAS ·
  06 AGENT UPGRADES (the same AgentUpgrades, now `inline`, YES/NO as before) · 07 WHAT RAFI DID TODAY (the owner's own
  RAFI/NAIRA/ZAYAN notifications of the last 24 h — RLS: own rows only). First group with something new opens by itself.
- AgentUpgrades.tsx: new `inline` prop (no floating side tab / panel, no close). Without it, unchanged.
Undo: git revert this commit.
- 2026-12-22 RAFI globe polish (haze, orbits, tick ring, bigger on PC) — RafiGlobe.tsx, IrisStage.tsx size
