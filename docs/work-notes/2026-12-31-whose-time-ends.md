# "কার মেয়াদ শেষ হচ্ছে" answered for real (Dec 31 2026, his words 09:25)
What happened (his own talk 09:22-09:24): the free-days alert was only SPOKEN, never written, so ROSE and MIRA did not know it later. The listener wrote মেয়াদ as ম্যাচ. No tool had the dates: MIRA read the bill list, then six times "দেখছি". "মিরাকে ডেকে দাও" also became a job (#M16).
Done
- src/lib/planEndsAsk.ts (+test, his real sentences): real dates from website_access + admin_trials_ending; admin only, reads only. Wired in lifeAnswer.ts (chat, live voice, Premium voice, every member).
- useTrialEndAlerts.ts: the alert is written in the chat too.
- agents.ts: a call is never a job.
Security: is_admin first; the rules were tried as another shop owner: he sees 1 row, his own.
Test: ask "কার মেয়াদ শেষ হচ্ছে?" by voice. Undo: take isPlanEndsAsk / planEndsAnswer out of lifeAnswer.ts.
Left: promises in general ("দেখছি" with nothing after it) for questions that have no tool.
