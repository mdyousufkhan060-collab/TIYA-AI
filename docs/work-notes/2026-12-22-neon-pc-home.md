# Neon PC home (Dec 22 2026)

Owner OK on ROSE-PC-neon-demo-5 (+16:59: Bangla line on top about the one on stage, stage lower).

## What changed
- New `src/components/desktop/NeonPcHome.tsx`; App.tsx shows it in the PC dashboard tab instead of DesktopDashboard
  (kept, import removed). ☰ menu, top bar and the right chat (DesktopRosePanel = transcript + write box) stay.
- Left TEAM ON SCREEN (agent_tasks today: what each is doing, green = working) · centre stage (4 boxes → lines → one
  joint on the glass ball; called agent's faint photo + colour; rings turn only with his voice; wave) · Bangla ABOUT line
  on top for the one on stage (changes by itself) · STOP/TALK · TAKE THE SCREEN (opens PC › LIVE, the screen-control
  page) · 🎤 mic off/on · bottom TODAY'S WORK (today's tasks per agent with times, tap = team page).
- Stage drawn at 760×640 and scaled to the room (ResizeObserver): big screens big, small screens small.

## Security
- Reads only the user's own agent_tasks (RLS + user_id filter). No writes.

## Store
- Website only; the Windows app loads it. No Microsoft Store update needed.

## Undo
- In App.tsx swap `<NeonPcHome …>` back to `<DesktopDashboard …>` (props in git history).

## 17:14 update (owner OK, ROSE-PC-neon-demo-6)
- Admin sees 6 in TEAM ON SCREEN and TODAY'S WORK: ROSE · নেতা → MIRA → ARIN → ZAYAN → NAIRA → RAFI · শুধু আপনার
  (NeonPcHome isAdmin prop). Others still 5.
- Left strip gone: App.tsx renders PcMenu only when ☰ is open (`{pcMenu && <PcMenu …/>}`); NeonPcHome hides TEAM while
  the menu is open (hideTeam). Top bar: ☰ · logo · ROSE in place of the search box (DesktopHub.tsx DesktopTopBar; Ctrl K
  search is gone with it).
- New knowledge file src/utils/roseFiles/teamOrder.ts (added in prompts.ts): owner > ROSE > lanes, RAFI owner-only,
  orders only from the signed-in owner (never from customer text), safety asks above every order.

## 17:21 update
- The 4 boxes move to the far left of the free room (bx in NeonPcHome, from the spare width after scaling, max 260), so the lines get longer and the gap beside TEAM ON SCREEN is filled. Ball and buttons stay put.

## 17:32 update (owner OK)
- Ball rim turns (src/components/home/BallRim.tsx): the big white ring on the ball's edge — 3 white arcs + 3 glowing beads
  (white, agent colour, purple). Turned by the existing animation loop (rimA, 22°/s quiet, up to ~280°/s while anyone
  talks). Phone NeonHome (w 2.6) and PC NeonPcHome (w 5).
- Agent report (src/components/desktop/AgentReport.tsx): tap a TEAM ON SCREEN card or a TODAY'S WORK card → that agent's
  day takes the stage: counts, every job of today (time, status, who gave it, full text on tap), team_log talk, today's
  ideas. ROSE = all team jobs + her hand-outs; RAFI = today's iris_reports summary (owner-only RLS). ✕ CLOSE / Esc →
  ball again. Tapping the same card again also closes. Reads only own rows (agent_tasks/team_log/team_ideas RLS).
- News: "কী খবর / কেমন খবর" greeting no longer opens the LIVE VIEW (newsLive.ts STRONG_ASK / NEWS_HINT).
Test: PC home → tap MIRA card → MIRA report; CLOSE → ball. Undo: revert the commit.
