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
