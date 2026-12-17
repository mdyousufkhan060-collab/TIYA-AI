# Smarter agents (Dec 17 2026, owner OK "ওগুলো করো")

## What changed
1. IRIS watch list — NEW `supabase/functions/_shared/irisWatch.ts`: Google News RSS (no login) for bKash/Nagad, Pathao/Steadfast/RedX,
   Meta/Facebook BD, BD e-commerce rules, Gemini API, AI customer service. iris-daily puts these real headlines in its prompt.
   Facebook groups are NOT watched (login needed, against Facebook rules).
2. IRIS news fix — the check step removed ALL news since Dec 16. Now: keep news with a link from Google's sources or the watch list;
   if the checker still empties the list, news with a real watch-list link stay. Research model gemini-3.8-flash first,
   check step gemini-pro-latest first. Test (slot "now") → 3 news (was 0).
3. Team ideas learn — team-ideas/index.ts: MEMORY of the owner's YES / NO / LATER and ideas already given in the last 10 days goes
   to ARIN, MIRA, ZAYAN, ROSE and NAIRA's check (NAIRA drops a repeat with no new numbers). Only this user's own ideas.
4. Strongest model — problem-report: gemini-3.8-pro / 3.5-pro did not exist (404). Now gemini-pro-latest → gemini-3.1-pro-preview
   → gemini-2.5-pro → gemini-3.8-flash (checked against the live model list). Also deployed the repo's aiSwitch guard (switch is ON).
5. NAIRA weekly — NEW function naira-weekly + rpc `_naira_weekly()` (service_role only, counts only) + cron `naira-weekly`
   Saturday 04:17 UTC (10:17 Dhaka). Notification + e-mail "এই সপ্তাহে যা শিখলাম". First run Dec 17: mailed, 7 lessons.
- Already existed (no change): NAIRA checks MIRA's draft before showing it (mira-draft nairaCheck), NAIRA daily chat check.

## Deployed
iris-daily v8, team-ideas v16, problem-report v8, naira-weekly v1 — all files SAME as repo (checked with get_edge_function).
Migration 20261217230000_naira_weekly.sql applied.

## Undo
Redeploy the previous git version of each function; `select cron.unschedule('naira-weekly')`; drop function _naira_weekly.
