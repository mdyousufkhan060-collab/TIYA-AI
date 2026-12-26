# Only what he said NOW (Dec 26 2026, owner 21:36)
**Seen in his log (21:34-21:39, ROSE 66 on the phone):**
- 21:35:02 "Facebook আইডিতে তিন নম্বর ভিডিওতে ঢোকো" → take_screenshot again (the job before). 21:37:13 "বড় রোজকে কল দাও" → call + Facebook opened (asked in the talk
  before). 21:38:24 "বড় রোজকে কল দাও" → said the answer of the sentence before. She was one step behind.
- RAFI: which path brought him is NOT in the log. All paths are guarded now (switch_speaker, navigate_app, useIrisCall, upgradeFloat).
- 17:06 the same call was made twice, the second was "missed" → she said the PC is off. After "hello" the call ended, so nobody answered his next words.
- 21:38:43 "ল্যাপটপে একটা ভিডিও অন করো" ran twice (phone's pcRoute + big ROSE) and the whole sentence was typed into YouTube.
**Fix (own files):** freshAsk.ts (staleJob, rafiAsked, lastWords) · shotSend.ts (after his yes she presses Send) · videoTopic.ts. Hooks: clientApi.ts tool loop,
roseCall.ts (line stays open 3 min, double call, কল কাটো), RoseCallOut/RoseCallIn (END CALL stays, no second ring), prompts.ts (earlier talk = finished),
agentTalk.ts, tiyaNavigation.ts, useIrisCall.ts, upgradeFloat.ts (only proposals of the last 2 days, never in a talk), pcYouTube.ts.
**Send rule:** picture in the chat → "পাঠিয়ে দেব?" → yes said AFTER that → WhatsApp in front + name on the screen + exactly one Send → press. Else he presses.
**Security:** a copied text stood in pc_commands.payload (set_clipboard) → forgotten after 10 min (_forget_pc_screens). Only his own rows were ever readable.
**Tested:** 31 cases + a fake phone, fake call, old-mistakes +6, build, doors, walls. live-lab 12 talks: the "one behind" answer did not come in the lab, with the old text
either, so the prompt line is a help, the code guard is the proof. NOT tested: real WhatsApp Send on his phone, PC WhatsApp Web, real call after the fix.
**Look later:** system_logs voice_trace ev old_job. **Undo:** revert the commit. **Store update:** none (website code; Send needs ROSE 65+ with ROSE Access).
