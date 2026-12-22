# Neon phone home (Dec 22 2026)

Owner OK on ROSE-phone-home-demo-10 + his reference picture ("সেম টু সেম").

## What changed
- New file `src/components/home/NeonHome.tsx` (the whole new phone home).
- `src/App.tsx`: one import + `<PhoneHome` → `<NeonHome` (same props). `PhoneHome.tsx` is kept unchanged (to undo: swap back).
- New logo file `public/brand/myrosebd-logo.jpg` (black rose on white, 160 px, from E:\ROSE Studio\MY-ROSE-BD-logo-black-rose.jpg).

## Layout
- Header: logo · ROSE · | · (admin: 👑, RAFI) · ☀/🌙 · 🔔 · 🎤 (mic OFF = ROSE talks, does not hear) · 📷.
- TRANSCRIPT: last 6 lines of the talk (same messages as CHATS) + his live words.
- Stage (one 360×236 drawing scaled to the width): TEAM · MEMORY · INBOX · SETTINGS boxes; a neon line leaves the exact
  middle of each box's right edge, all four meet at ONE joint on the ball's edge (never inside). White dots run along
  the lines (SVG animateMotion; faster/more while talking). Ball = glass ball with the called agent's picture and colour
  (useStageAgent). Tap ball = talk/stop.
- LISTENING + wave (mic level), small STOP/TALK, round 🎤 (same mic OFF/ON).
- TODAY NEWS (fetchNews, cached 30 min in sessionStorage, tap = news view), TODAY TASKS (user_tasks due today, own rows).
- Tabs HOME · CHATS · TOOLS · ME unchanged in function.
- Box targets: TEAM → workspace/team (business) or MY TASK LIST; MEMORY → chats_memory; INBOX → workspace/page_inbox
  (business) or notifications; SETTINGS → settings hub.

## Security
- Reads only: user_tasks (RLS: own rows / admin; query also filters user_id), rose-news function (public news). No writes.

## Test
- Phone: home shows the neon layout in dark and light; tap ball = voice; 🎤 = mic off (ROSE still talks); boxes open pages.
