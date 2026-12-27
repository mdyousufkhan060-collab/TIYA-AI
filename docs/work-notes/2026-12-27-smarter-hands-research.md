# How to make the team work the screen better, phone and PC (research, Dec 27 2026 16:27; nothing built)
**Asked:** new work; more intelligent; stronger on the laptop; see the screen while working, say what is on it; phone, PC, any computer.
**Have already (built Dec 26-27, never tried on his real machines):** pcEyes.ts, phoneEyes.ts + RoseEyes.kt (APK 66-68), readWhole.ts, jobDone.ts, workNow.ts (WORKING NOW), recipes (agentSkills.ts). Last 14 days pc_commands: 364 done, 3 failed, 3 expired (single steps, not whole jobs).
**Looked up**
- Gemini "Computer use" tool: browser, desktop, Android; NOT on the free tier (ai.google.dev pricing). So not for us: free keys only. Our own way (names + numbered picture, normal vision call) works on a free key.
- Microsoft Hybrid Computer Use (MIT, Windows 10/11, Oct 2026): three ways side by side (direct command, control names, picture); several steps in one call with "what changed" back; before each press it looks again whether the window moved. Cost about half; best result on Windows Agent Arena 80.86 %, so even the best fails 1 of 5.
- Google Play forbids an app that plans and acts by itself through Accessibility: eyes and hands stay in the website APK only (as now).
- AppFunctions (Android 16+): private preview; not usable by us yet.
**Proposed order (waits for his OK)**
1. TEST BOOK: 20 fixed PC jobs + 15 phone jobs, run on his real laptop and phone, score kept; every fix is measured with it.
2. Plan first, then work: list of steps, several small steps in one go, look again before each press, long jobs (now max 12 steps) continue where they stopped.
3. SHOW ONCE (teach by showing): he does it once, she keeps the steps as a recipe. New, needs a mockup; no passwords, no bank, no pictures stored.
4. Second pair of eyes: NAIRA checks by looking that the job is really done.

## 17:15 TEST BOOK on his laptop, started (his yes 16:31). Job 1 "স্ক্রিনে কী কী আছে বলো"
- 1st try (16:36): no answer, no reason. The PC chat never showed a failed answer → chatErrorLine.ts.
- 2nd try (16:58): picture there in 3 s, then 45 s and "পড়তে পারছি না". Only the big Gemini models were asked, their small free limit was over; each was asked twice (geminiQuick took "limit" for "no thinking setting"). Now the light models read first, 14 s at most each, a model at its limit rests; if no picture can be read the real names of the window are told; the reason goes to system_logs source pc_eyes (no picture, no words).

### TEST BOOK, laptop, Dec 27 17:11–17:40
- 1 "স্ক্রিনে কী আছে": now looks for real (screenAsk.ts) and says it; 30 s → second model after 5 s (hedge.ts). It called ROSE's own chat "Claude" → told which window is her own.
- 2 "ক্যালকুলেটর খুলে ১২৫ গুণ ৪৮": opened, then `py.ui_press "One"` failed twice and she gave up → pcPressBack.ts (click by place; whole sum typed).
Undo: remove the placeOf line and CALC_WAY in pcAgent.ts, the screenAsk block in clientApi.ts, firstAnswer in pcVision.ts.

### TEST BOOK, second round, Dec 27 17:25–17:46 (real times; the "17:40" above was 17:16)
- 1 "স্ক্রিনে কী আছে": PASS, right, 17 s. On the PC the brain's old letter reader took it first → pcRoute.ts asks screenAsk.ts before the brain; a cut-off JSON answer is still used (looseJson.ts).
- 2 Calculator 125 × 48: PASS, 6,000. Another program's window (Bijoy "Registration Form") jumped in front and she opened Calculator again by herself.
- 3 Notepad "আজ বিকেলে চা খাব": PASS.
- 4 newest file in Downloads: first a GUESS (last name A-Z), then she repeated it from her last reply. Now: opens File Explorer, reads the dates, the last check judges her answer → PASS (checked against the real folder), 19 s. Rules in pcPressBack.ts (CALC_WAY, asksFact), pcAgent.ts.
- 5 "ক্যালকুলেটর বন্ধ করো": asks for his YES first.
For the next ROSE for Windows: list_folder (files.rs) should give date and size; py.ui_press "One" fails in Calculator.
Not tested yet: the phone (ROSE 68), voice, websites.
