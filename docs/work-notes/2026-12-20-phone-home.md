# New phone home (Dec 20 2026)

What: the ROSE app phone home is now `src/components/home/PhoneHome.tsx` (owner OK on mockup rose_new_home_2.png).
App.tsx: `<HomeScreen` swapped for `<PhoneHome` with 3 extra props (accountMode, userId, onGo). HomeScreen.tsx untouched.

- Header: ☰ (settings hub) · rose logo · ROSE · mic (mute/start) · camera · bell · ☀/🌙 (usePanelLight).
- Greeting: name with Bangla letters (or no name) → শুভ সকাল/দুপুর/সন্ধ্যা/রাত্রি + Bangla date with Bangla digits; English name → Good morning/afternoon/evening/night + English date. 5–12, 12–17, 17–21, 21–5.
- Big box with rose logo = onToggleVoice (same voice as before). Shows LISTENING / THINKING / SPEAKING, bars follow audioLevel, last live words. Full talk goes to CHATS (shared messages).
- Agent calls ("জায়ানকে ডাকো") unchanged — handled in App (AgentStage / AgentArrive).
- ActionConfirmCard (yes/no for phone actions), key / error notice kept.
- QUICK: Personal Remind·Write·Phone·Today; Student Routine·Scan·Quiz·Timer; Business/admin Shop·Inbox·Visitors·Reports (existing pages via navigateTo).
- List: Personal/Student = last 3 things the user said (tap → CHATS). Business = TEAM TODAY from agent_tasks (read-only, own rows, user_id filter; RLS as AgentArrive).
- Ask box → CHATS. Tabs HOME · CHATS · TOOLS · ME.
Test: open the app home in each user type, light and dark; tap the rose, talk, open CHATS — the talk is there; say "জায়ানকে ডাকো".
Undo: in App.tsx change `<PhoneHome` back to `<HomeScreen` and remove the 3 extra props.
Security: no new table or function; only reads the user's own agent_tasks.
Store: web only — no Play Store or Microsoft Store update needed (the apps load myrosebd.com/app).
