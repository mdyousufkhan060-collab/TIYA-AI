# ROSE DRAWS ON THE SCREEN (Dec 28 2026, owner OK 10:46 on ROSE-Draws-Design.jpg)
- No new bar, no new button (he asked). By words only: "এঁকে দেখাও", "চার্টে দেখাও", "কাজগুলো সাজিয়ে দাও"; "সরাও" or ✕ closes; SAVE = PNG.
- Files: src/lib/roseBoard.ts (tool draw_board, rules, real data), src/components/board/{RoseBoard,BoardArt}.tsx, boardSave.ts, test src/lib/roseBoard.test.ts. Wired: one line in App.tsx; clientApi.ts (typed chat, both live connects, the live answer); usePremiumVoice.ts (step voice: tool in front + room for 900 tokens only when his words ask for a drawing).
- Forms: chart, picture (in → thing → out), circle (cycle), list (add one more line by voice). At most 10 bars / 12 lines.
- Numbers: shop sales / orders of 7 days and today's tasks are read by the app itself with his own login (stores, store_orders, user_tasks and their rules); another shop only for the admin. A chart needs numbers_from; "general" is refused for his own business and marked "কাছাকাছি হিসাব" else.
- Place: over the ring of the home (phone, PC), top of the phone's chat page; other pages → home opens. SAVE in the ROSE app uses its media door (Pictures/ROSE), so no new APK is needed; elsewhere Downloads.
- Nothing is stored on the server; no new table, no new public function. Words are plain SVG text (no HTML from the AI).
- Tested: 390×844, 360×680, 1240×760, light and dark; pieces come up one by one; add, clear, save. Not on his real phone yet.
- Without tools (only a Groq key) she cannot draw.
- Undo: take <RoseBoard/> out of App.tsx and buildBoardTool() out of the three tool lists.
- Which tool the AI picks was tested with his own free key (mira-test {"tools":…,"asks":…}, runs nothing): 15 of 16 right after the second wording; a cycle given like a picture is put right by the app.

## 11:03 he tested it on his phone: three faults, all from his own voice log
1. After the water cycle she said "নতুন আলাপ বা সম্পর্কের প্রতি…": the answer to a line of 00:02 last night. ROOT CAUSE of "one step behind" and "I say it 2-3 times": adminHeartContext() put `HIS LAST WORDS (answer these)` with an OLD message in every new voice talk (and again after every turn). The line is gone; an old message gives no mood after 40 minutes; "ANSWER ONLY HIS NEWEST WORDS" stands there instead. Only the owner had this file.
2. "ওয়েবসাইট কে কে নিছে … একে দেখাও" got spoken orders of the shops, no drawing. New sources: today_business (admin: visitors, new websites, accounts, orders, sales of all shops; owner: his shop), new_websites (admin only, admin_store_list; names, time, plan, products; never phone or e-mail). The admin without a shop name = all shops together. Speech writes "এঁকে" as "একে".
3. When she only talks although a drawing was asked: watchBoard (live, 4 s after his turn), chartToo (shop_control), drawIfMissed (typed, step voice) draw the real thing, or ask her once to draw.
- Mic: "in suspended" at the start lost his first 2.5 s → woken at 0.3 / 0.8 / 1.4 s (micGuard.ts).
- scripts/old-mistakes.mjs has both sentences (38 checks).
