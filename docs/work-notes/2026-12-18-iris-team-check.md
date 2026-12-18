# IRIS checks the 5 agents (Dec 18 2026, 23:30)
Owner: IRIS (6th, hidden) is ONLY for the owner's admin work; every business user gets only the 5 (ROSE, MIRA, ARIN, ZAYAN,
NAIRA). IRIS watches whether the 5 work right, finds mistakes, tells the owner and PROPOSES a fix — never changes anything.
- IRIS was already owner-only (irisAllowed only with the owner's Gmail; iris_reports RLS _iris_is_owner()).
- New supabase/functions/_shared/irisTeam.ts: last 3 days — agent_tasks failed / weak self-check (<6) / stuck >2 h, per-agent
  done/failed; MIRA: customer messages with no reply in 10 min, sent to owner, up to 8 message→reply pairs (phones/emails
  masked) for a quality check.
- iris-daily (v13): the facts go into IRIS's prompt; the answer's "team" items (agent, what went wrong, proposal) are added to
  the report's ideas as "🔍 <AGENT>-এর ভুল: … → প্রস্তাব: …" so the owner answers YES / LATER in IRIS's page and the
  morning/noon/night notification + mail.
Undo: remove the irisTeamFacts lines from iris-daily and redeploy.
