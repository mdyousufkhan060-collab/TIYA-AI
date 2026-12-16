# ROSE memory: think-over, importance, talk style (Dec 17 2026 00:30, owner OK "যে তিনটা বলেছ তিনটা করো")

What changed
- 1) Think-over: on the first memory read of the day (action "get"), rose-companion thinks over the last 7 days in the
  background (EdgeRuntime.waitUntil) and saves 1–3 short Bangla "impressions" (rose_companion kind "insight", weight 3).
  A marker row (kind insight, weight 0, text "(আজ ভাবা হয়েছে)", day = today) makes it once a day; old markers are deleted.
  Needs at least 2 talk summaries in 7 days. Max 12 insights kept. Shown in the prompt as "YOUR OWN UNDERSTANDING…
  (impressions, not facts — never announce them)".
- 2) Importance: new rows get weight 1–5 (heavy items 5, emotional 4, event 3, others 2; old rows keep 3).
  profile / relationship / emotional in the prompt are picked by importance × freshness (half-life 45 days), so big
  things come back first and small old things fade from the prompt (nothing deleted).
- 7) Talk style: learn now also returns "style" rules when he corrects how ROSE talks; kept as kind "style" (max 20),
  put first in the prompt: "HOW HE WANTS YOU TO TALK … follow every time".
- Same money rule as before: server key only for admin / ai_gemini users (and only when SERVER AI is ON), others their
  own key sent per request, never saved. Auto-memory OFF → no think-over either.

Files / DB
- supabase/functions/_shared/companionPlus.ts (new): LEARN_EXTRA, weightFor, recallScore, pickBest, reflectPrompt.
- supabase/functions/rose-companion/index.ts (deployed v12): small wiring (import, kinds, learn weights + style,
  get ranking + 2 new parts, reflect()). This deploy also carries the Dec 14 SERVER AI switch guard that was already
  in the repo.
- Migration rose_companion_insight_style: kind check now allows 'insight','style'; weight column documented.
- RLS unchanged: users read/delete only their own rows; only the server writes.

Test
- Open ROSE and talk twice; next day's first open → rows: select kind,text,weight,day from rose_companion where
  user_id = … and kind in ('insight','style') order by updated_at desc;
- Say "এত লম্বা করে বলো না" in a talk → a style row appears after the talk is learned.

Undo
- Redeploy rose-companion v11 text (git history) and drop the two kinds from the check after deleting their rows.
