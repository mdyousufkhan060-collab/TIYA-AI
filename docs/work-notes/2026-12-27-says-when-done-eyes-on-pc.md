# She says when a job is done; she sees and reads the PC (owner, Dec 27 2026 09:55)
**Asked:** after a job on the phone or PC they come back and sit silent: she must say it is done · show on every screen where she works and what she does · read every screen (which one, where, what is on it), phone and PC · how do the big companies do it.
**Looked up:** Google Live API (gemini-3.8-live: non-blocking tools, scheduling WHEN_IDLE / SILENT; ROSE uses it already), Gemini on Android (live progress, stop, take over), Microsoft Hybrid Computer Use, OSWorld, Agent S (names + picture, check after each step, another way when stuck).
**Holes found**
- A job's result went only to the live talk. When the talk had closed while she worked in another app, it was thrown away (ackFirst.ts tell(), sendActionFeedbackToLive).
- On the PC she chose by button NAMES only and checked "done" by names only. The phone has had pictures since Dec 26.
**Done**
- NEW jobDone.ts: no live voice → the device's own voice says one short line with the real result. Only for jobs given by voice (15 min), not in text-only mode, not for a paused job, not twice. Wired: ackFirst.ts, useTiyaLiveVoice.ts, clientApi.ts (voiceJob).
- NEW pcEyes.ts: numbered picture at the first step, new window, failed step, few names, and at the done check (max 12 per job, free key lasts); same step on same screen 3 times = stop; seePc() = program, page, place, buttons, texts, what blocks. Pages with keys / passwords / money are not looked at.
- NEW readWhole.ts: "পুরোটা পড়ো" reads down to the end (max 5 screens), phone and PC, and goes back up.
- Edited: pcAgent.ts, phoneEyes.ts (where, can_press, blocked_by), shotTool.ts (rule).
**Not done:** the "where she works now" card on every screen is a UI change: mockup shown first, built after his OK.
**Tests:** 5 local tests (fake PC, fake AI, fake voice). NOT tested on his real phone / PC.
**Store update:** none (website code). **Undo:** revert the commit.
