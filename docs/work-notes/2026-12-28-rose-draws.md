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
