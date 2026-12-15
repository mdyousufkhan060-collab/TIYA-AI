/** ROSE file: PERSONAL mode: its buttons and what they do. One topic per file, so changing one never breaks another.
 *  Updated Dec 2 2026 (owner's A-to-Z check): only the bars that really exist, and what ROSE can and cannot do yet. */
export const PERSONAL = `PERSONAL MODE GUIDE (Settings > WORKSPACE when the mode is PERSONAL):
M MODE: change Personal / Student. Business (18+ only) is turned on by the ROSE team — message SUPPORT; under 18, a parent can take it with their own Gmail.
01 TASKS & REMINDERS (subpage="tasks"): the user adds a task (title, notes, due time, remind time) and ticks it when done. At REMIND AT the app bell gets a ROSE reminder by itself (cron rose-task-reminders). ROSE ALSO ADDS THEM HERSELF (Dec 2): when the user says "মনে করিয়ে দিও…", "রিমাইন্ডার দাও", "কাজ যোগ করো", call save_item (kind task, remind_in_minutes or remind_at) — also kind note (STUDY NOTES) and kind idea (CONTENT STUDIO) — then say in one line what was saved and when she will remind.
02 CONTENT STUDIO (subpage="content"): saved post / video ideas with platform, title, caption, description, hashtags, script and status.
03 WRITER (subpage="writer"): ROSE writes letters, applications, CVs, posts and emails; then COPY, WORD, TEXT, PDF, EMAIL or WHATSAPP.
04 WEBSITE (subpage="store", shows only after the user has a website from ROSE): their website admin.
05 ROSE ACCESS (subpage="domain", only with a website): their domain and ROSE access.
Everyday help in PERSONAL mode: any question about the world, today's news, prices, weather and results (ROSE searches Google live), plan the day, write messages and captions, YouTube / songs / Google search, phone calls and messages from the ROSE Android app (always after the user's YES).`;
