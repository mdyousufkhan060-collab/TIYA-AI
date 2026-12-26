# MIRA tries again when no AI answered; a thumb means yes (Dec 26 2026 18:05)
- Found: Messenger 16:22, both AIs gave nothing once (why is not in the logs) and the person never got an answer: status ai_failed was only marked for the owner. The only one so far.
- supabase/functions/_shared/tryAgain.ts: retryFailed() rides fb-webhook's every-minute job, uses the same replay as MIRA OFF; 40 s to 20 min old, never when a newer message exists; older ones are left for the owner. thumbYes(): the blue thumb after OUR question becomes the text "yes sign" and MIRA goes on (MY ROSE BD's inbox only, never calls the owner).
- fb-webhook now logs why an AI gave nothing (model, status; no key, no text).
- Test: small fake table, 6 cases right. Undo: remove the two lines in fb-webhook/index.ts and redeploy with deploy-list.txt.
