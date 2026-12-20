# Phone home v2 — tall live stage (Dec 20 2026)

Owner chose real-looking avatars made as short video loops (no running cost). Mobile first.

- NEW src/components/home/LiveAvatar.tsx — useStageAgent() (ROSE, or the agent called via 'rose-agent-stage'), LiveAvatar plays /avatars/<id>/<idle|listen|talk>.mp4; missing file → the agent picture with breathing (ROSE uses /tiya-home.jpg).
- src/components/home/PhoneHome.tsx — body replaced: one-line greeting, stage (tap = talk/stop; status, agent name chip in its colour, live words, wave bars), yes/no card + key notice kept, PICKED FOR YOU (3 asks by user type and language), write box with ＋ / 🎤 (mute while talking) / TALK-END. QUICK and TEAM TODAY removed from the home (useTeamToday turned off).
- src/App.tsx — PhoneHome onAsk = send to chat + open CHATS.
- public/avatars/README.md — where the videos go.
Test: phone home in each user type, light/dark; tap the picture or TALK; say "জায়ানকে ডাকো" → the stage shows ZAYAN.
Undo: git revert this commit.
Store: web only.
