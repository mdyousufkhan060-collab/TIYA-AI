# Dec 18 2026 — AGENT UPGRADES (IRIS makes the team smarter, owner decides)

Owner OK on mockup Agent-Upgrades-mockup + "অটোমেটিক ভাসবে, আগে যেভাবে দেখাইতো".

## What it does
- Once a day (cron `iris-upgrade`, 20:43 Dhaka) IRIS reads each agent's record (NAIRA wrong answers, owner YES/NO on team
  ideas, people's 👎, current playbook, AI LAB news), researches with Google how good teams improve that kind of AI, and
  proposes AT MOST ONE upgrade per agent (MIRA, ARIN, ZAYAN, NAIRA, ROSE). An agent with a waiting proposal is skipped.
- Owner sees them on IRIS's big stage, right side panel AGENT UPGRADES (numbered bars, NOW · CHANGE · HOW · LEARNED · RISK).
- When NEW proposals exist that this device has not seen, IRIS comes by himself (same entrance + stage), panel already open.
- YES on SKILL → lines go into that agent's playbook (new version, max 14 lines) at once. UNDO → previous version back.
- CODE kind → nothing applied; COPY REQUEST FOR DEVELOPER.
- Agents read their playbook (after the safety rules): team-ideas (ARIN, MIRA, ZAYAN, ROSE), mira-draft (MIRA + NAIRA check), naira-check (NAIRA).

## Files / DB
- DB: agent_upgrades, agent_playbooks (RLS owner-only read via _iris_is_owner; no client writes),
  RPC agent_upgrade_decide(p_id, 'yes'|'later'|'no'), agent_upgrade_undo(p_id) — both check _iris_is_owner, anon revoked.
  Migrations 20261218070000_agent_upgrades.sql, 20261218071000_iris_upgrade_cron.sql.
- Functions: iris-upgrade (new, x-cron-key or owner login), _shared/playbook.ts; team-ideas v18, mira-draft v11, naira-check v7.
- Web: src/components/iris/AgentUpgrades.tsx (panel), upgradeFloat.ts (auto-float), one line each in IrisStage.tsx / IrisButton.tsx.
- Safety: rules containing password/OTP/card/"skip check"/"send without" are dropped; max 3 rules per proposal, 220 chars.

## Test
- SQL (rolled back) as owner: two YES → playbook r1,r2,r3; UNDO → r1,r2; a stranger → 'not_owner'.
- net.http_post iris-upgrade with x-cron-key → rows in agent_upgrades (status new).
## Undo
- cron.unschedule('iris-upgrade'); remove <AgentUpgrades /> line + floatUpgradesIfNew line; `update agent_playbooks set active=false` switches every playbook off.

## Dec 18 12:40 — human-like thinking (owner: "মানুষের মতন চিন্তা")
- Research: the biggest gain in AI support is knowing the customer's own history (no repeating), not "sounding human".
- MIRA customer memory: _shared/customerMemory.ts in mira-draft v12 — phones the customer wrote in THIS shop's chat →
  their last 3 orders in THIS shop (order no, items, total, status, courier, tracking). Same shop only, no address.
  No phone → "returning customer" hint if they chatted before. Undo: remove the `customerMemory` line in mira-draft.
- iris-upgrade v3: daily proposals now look for missing human habits (feeling/need first, remember, plan, self-check,
  ask when unsure, learn from mistakes).

## Dec 18 12:45 — owner OK on 3 + 5 (shop live chat, rose-chat v47, _shared/moodAlert.ts)
- 3 UPSET CUSTOMER: angry/complaint words → MIRA says sorry first (moodLine), owner gets ONE "জরুরি" notification per customer per 6 h.
- 5 PROMISE: MIRA's reply says the shop will let them know → owner gets ONE "উত্তরের অপেক্ষায়" notification per customer per 6 h.
- Flood guard: max 10 chat alerts an hour per owner. Demo shops never alert. notifications.link = chat:upset|wait:<visitor>.
- Test: demo fashionhub "আমার পার্সেল এখনো পাইনি, খুব বিরক্ত লাগছে" → reply starts with a sincere sorry.
- NOT done on purpose: customer memory by phone in the PUBLIC live chat — anyone could type another person's number
  and see their orders. Safe way later: link an order to the device that placed it. (MIRA DRAFT for the owner keeps it.)
- 4 (learn the owner's way of replying) already exists since Dec 14: _shared/ownerStyle.ts. 2 waits for Meta verification.
