# THREE NEW THINGS FROM THE MAC ASSISTANT VIDEO (owner yes, Dec 28 2026 11:23)
1. SEVERAL PC JOBS IN ONE SENTENCE: src/lib/pcMany.ts. Plain orders are cut by words (no AI), the rest by his own key; at most 5; each runs through pcRoute's own ways with its yes-rules; a yes in the middle stops the row and then goes on; "থামো" stops; the result of each is told. pcRoute.ts (routePcMessage, oneOfMany), phonePc.ts (her own tool brings his whole sentence once).
2. "পিসির সব অ্যাপ বন্ধ করো": src/lib/pcCloseAll.ts. One yes → focus a window, read its title, Alt+F4, read again. ROSE, the bare desktop (Alt+F4 there = switch off), bank / password windows never; unsaved work = ESC, stays open, named. "ক্রোম ছাড়া", "যেগুলো খুলছ ওগুলো". Uses only commands of the ROSE for Windows he has (py.apps / py.window do NOT work there: py.health says "চালু হয়নি: apps"; look at it for 1.8.9, and add list_windows / close_window in Rust then).
3. "আজ কয়টা কাজ বাকি, কয়টা শেষ?": src/lib/myTasks.ts, tool my_tasks (report · move · done · undo) in live voice, step voice and typed chat. His rows only (user_id filter also for the admin, who may read all by policy). The same clock time on the new day; undo for 15 minutes; nothing deleted. ROSE's drawing of today's tasks shows late / left / finished.
- Tests: src/lib/pcMany.test.ts (fake PC), src/lib/myTasks.test.ts; which tool the AI picks and how it cuts: 11 of 11 right with his own free key.
- NOT tested on his real laptop (it was off).
- Undo: take the calls out of pcRoute.ts / phonePc.ts and buildMyTasksTool() out of the tool lists.

## Which AI is in the video (owner asked Dec 28 16:04)
He says "open ChatGPT and call my agent Hathi"; the screen shows the ChatGPT app in a call. So: OpenAI ChatGPT on the Mac. The part that works the Mac by voice = most likely SKYDIVE (Dec 14 2026, Mac only, Pro from $100, about 5 h a week). The agent he calls = most likely his DOT (named by the user, Plus $20 and up). Order of the video: Facebook profile → page → back, a Messenger message, minimise, CapCut + DaVinci Resolve new projects, call the agent (tasks left / done), end the call, call again (Bangla), close all apps.

## Dec 28 16:40: found before the real test (his laptop was not reachable)
"ফেসবুক খোলো, তারপর ক্যাপকাট খোলো, আর বলো আজ আমার কয়টা কাজ বাকি": the last piece went to the PC agent, which does not know his tasks; ", তারপর" was not cut by words; the PC's typed chat on Premium never answered the task question at all.
Fixed: src/lib/tasksAsk.ts (asksTasks, tasksIfAsked; reads only), pcMany.ts, pcRoute.ts oneOfMany, App.tsx Premium lane. Test with the exact sentence in pcMany.test.ts. REAL TEST on the laptop still to do: 1) that sentence, 2) "পিসির সব অ্যাপ বন্ধ করো" (ask him first to save his open work).
