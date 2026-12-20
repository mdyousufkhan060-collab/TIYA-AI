# Plan saved (owner, Dec 20 2026 12:08) — voice filter, PC team table, PC work view
Nothing here is built yet. Each item: mockup / test first, his OK, then build.

## A. Voice even cleaner (after the gemini-live-1 trial)
1. Step 3: RNNoise (already in src/lib/denoise.ts, DENOISE_ON=false since Nov 30 because it cut words) — turn on as a MIX: full voice while he speaks (VAD high), noise cut only between words; test on his Infinix first.
2. Gemini Live 1 for everyone after the owner trial is good (owner-only now).
3. Her voice out: keep the playback cushion; check clicks/gaps on the phone with voice_trace "holes".
4. Watch voice_diag errors "mic gave zeros mid-talk → reopened" — if it repeats a lot, find what takes the phone mic (audio focus).
Done today: mute reset per talk, mid-talk mic reopen, voiceIsolation (phone), room-noise sensitivity, tool answers WHEN_IDLE, RAFI report only when asked, ইউসুফ ভাই cleaned.

## B. PC: the team at their tables (like the Maya AI video)
- Office view: ROSE, MIRA, ARIN, ZAYAN, NAIRA each at their own table (same room). The one he calls lights up in her colour, the camera moves to her table, her talking video plays at the table; the others keep working (idle loops).
- Needs per agent 3–4 Flow videos (sitting at their table: idle/back, wait, listen, talk) in one shared office look; 16:9 for PC.
- Web only (no Microsoft update): the PC app shows the website.
- Problems to solve: 5 agents × 4 videos = 20 videos (size ~2.5 MB each → load only the called agent's; others as one still office picture + small loops), same face every time (use one reference picture per agent in Flow).

## C. PC: a job runs "inside ROSE's screen" (agent_work_demo.png)
- Left: the agent talking; right: LIVE WORK — steps done / now / next, the words being typed, sources. Web only, no Microsoft update needed (steps come from the agent's tool calls: pc_task / pc_control / shop / ads).
- Optional later: a small LIVE PICTURE of the PC screen in the middle while ROSE works on other apps — needs a new Python helper route (low-res screen frames every ~1 s, same bank/password block as screen.py) → a new ROSE for Windows version through the Microsoft Store (add to NEXT-WINDOWS-UPDATE list, 1.8.4.0 is already waiting).
