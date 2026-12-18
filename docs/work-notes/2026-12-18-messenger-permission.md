# MY ROSE BD Page: Messenger auto-reply switched on (Dec 18 2026)

## Why it did not work
- The Page was subscribed to `feed` only; Meta refused `messages` because the Page token had no `pages_messaging`.
- Messenger messages in the INBOX came only from the phone-notification reader (page_id null), so MIRA never answered.

## What was done (owner asked "সেট করো")
- Meta app MY ROSE BD (3645208175637025): added use case "Engage with customers on Messenger from Meta"
  (pages_messaging = Ready for testing / standard access); app webhook Page fields feed + messages already subscribed.
- Facebook Login for Business config "ROSE Page Connect" (1687092599434046): added `pages_messaging` (10 permissions).
- Owner pressed RECONNECT FACEBOOK and saved (12:24 UTC); Page now subscribed to feed, messages, messaging_postbacks.
- No code change. Live fb-webhook v24 answers Messenger with MIRA (onMessage). The newer design cards / product cards
  (repo, Dec 17) are still NOT deployed.

## Limits
- Standard access: replies only reach people with a role on the Meta app until pages_messaging Advanced access is
  approved in App Review (needs Business Verification first).

## Check
select subscribed_fields via graph /{page_id}/subscribed_apps (net.http_get with the stored token, token never printed).
