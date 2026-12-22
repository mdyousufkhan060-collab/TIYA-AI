# Agent ball + stage (RAFI look for every agent) + PC screen frame — Dec 22 2026 (owner OK on Agent-stage-PC / -mobile)

- `src/components/desktop/AgentGlobe.tsx` (new): canvas ball of fine points in the agent's colour, two orbit rings,
  HIS voice (level prop, or window.__roseMicLevel set in App.tsx) → core flash, jump and 1–3 lightning bolts inside;
  agent talking → breathing + faster orbit lights. light prop = white body for ☀.
- `AgentStage.tsx`: the main screen (after the intro) is now PC = ball left + numbered bars right (AgentBars: 01 today's
  report · 02 jobs now · 03 what I can do (RUN = ask) · 04 skills/how I think/rules · 05 tools), phone = ball on top, bars
  below. Team chips (ROSE MIRA ARIN ZAYAN NAIRA) switch agent. Intro, CHAT orb and data unchanged. RAFI is not in AGENTS.
- `IrisStage.tsx`: RAFI uses AgentGlobe in red (RafiGlobe.tsx kept, unused).
- `public/pc-frame.html` (served from the site, no Windows update): while ROSE has the screen a glowing frame in the
  talking agent's colour + "ROSE IS WORKING · বলুন রোজ স্টপ" tag + a ripple where the pointer stops (her click). It glows
  only while cursor events come (a left-over frame window never glows). Needs ROSE for Windows ≥ 1.8.5 (his PC has it).
- Phone home page and its bottom bars: unchanged (owner).

## 14:31 owner: keep the 3-part look (his photo of ROSE's page) — RAFI like it
- AgentStage.tsx back to the 3-part page (vitals/skills/rules left, works orbit + ball centre, done/tools/tasks right) —
  only the big photo in the centre is now AgentGlobe in her colour (lightning on his voice). The ball+bars version is in git
  (commit 337ffbc) if he wants it later.
- IrisStage.tsx: PC 3 parts — LEFT RafiHistory.tsx (upgrades YES / LATER / NO, earlier reports), CENTRE red ball + 6 work
  chips (tap = open that group on the right), RIGHT "আজ নতুন" = RafiBlocks (new `want` prop opens a group).
  Phone: ball → new → before.
