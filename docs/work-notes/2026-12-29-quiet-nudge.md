# One message 2-3 hours after they go quiet (owner 23:04, live 23:05)
- `_shared/quietNudge.ts` (three lines he approved: video / price / help), called by fb-webhook's own minute timer (minutes 5, 15, 25 …). Our own Page only.
- 2 to 3.5 h after their last message, 9:00-21:30, once in 3 days. Not: gave a number, said no / sorry / thanks, illness, a person answered, already opened a shop.
- Lock against doubles: table quiet_nudges, function quiet_nudge_take (server only). Status in the inbox: lead_nudge. STOP ALL stops it.
- The next-day reminder (leadNudge.ts) stays. Test: 12 made-up talks, all right; not yet seen with real people (first look Dec 30 14:10).
- Change a line only with his yes. Undo: take the runQuietNudge line out, deploy fb-webhook.
