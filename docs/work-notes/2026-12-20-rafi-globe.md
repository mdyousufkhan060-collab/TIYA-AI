# RAFI round globe stage (Dec 20 2026, 11:05, owner OK on rafi_demo)
- New RafiGlobe.tsx: canvas globe (turning meridians, latitude rings, 160 violet stars, RAFI eye in the middle), glows/breathes while he talks.
- IrisStage.tsx (owner-only, opened by IrisButton): black page, header 👁 RAFI · only you · × ROSE. Before RAFI speaks: big globe in the middle + "LISTENING · ASK ME ANYTHING". Once he speaks (window.__roseSpeakUntil): globe shrinks to the top, cards come below — report summary, site-check problems (not ok), people's problems, new in the world, ideas (iris_reports, same data as before). Bottom: "RAFI-কে লিখুন… CHAT" opens his chat (onChat, same as the old CHAT orb). AgentUpgrades mounts only after he has spoken.
- Data/rights unchanged (iris_reports read as before, owner only).
- Undo: git revert this commit.
