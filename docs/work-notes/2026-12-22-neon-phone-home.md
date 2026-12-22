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

## 15:20 update (owner)
- Rings turn only with HIS voice (louder = faster, never with ROSE's voice); wave bars jump with the voice. Done with one
  requestAnimationFrame loop writing straight to the rings/bars (no re-render), off when "reduce motion" is on.
- Called agent silent (MIRA came, no voice): voice_diag showed that after the speaker swap the hook opened a SECOND mic tap
  on every 'ready' (his voice sent twice, the phone mic then gave zeros). useTiyaLiveVoice.ts: on 'ready' a running mic tap
  is kept (no second tap) and a paused speaker (AudioContext suspended) is woken; playPcmChunk also wakes it.
  Undo: remove the two marked lines in useTiyaLiveVoice.ts.

## 15:30 update (owner OK, Settings-neon-nav-demo)
- New `src/components/nav/NeonNav.tsx`: every phone page (not home/chat, which have their own) now has HOME · CHATS ·
  TOOLS · ME like the home. App.tsx: `<BottomNav …>` → `<NeonNav …>` (BottomNav.tsx kept, import removed).
  TOOLS lit on settings/workspace, ME lit elsewhere. ME resets the menu (sessionStorage rose_nav_path = []).
- Double buttons removed on the home: round mic beside TALK (same as top 🎤) gone; SETTINGS box opens the menu with
  02 ROSE already open for Business/admin (rose_nav_path = ['grp:rose']); Personal/Student INBOX = CHATS (the bell keeps
  notifications), INBOX badge only for Business.

## 16:06 update (owner)
- CHATS screen bottom bar = NeonNav too (ChatScreen.tsx; PhoneTabs in ChatKit.tsx kept, unused).
- Home bottom: TODAY NEWS over TODAY TASKS on the left (stacked, in the empty space); LISTENING · wave · TALK/STOP
  lower on the right (NeonHome.tsx).
- Play Store screenshots re-made from this layout and re-submitted (ROSE-play-v2-1..4).

## 16:15 update
- NeonNav shows on every Settings sub-page too (Workspace/TOOLS and deeper), not only the menu (App.tsx condition: removed !isInSettingsSubpage).
