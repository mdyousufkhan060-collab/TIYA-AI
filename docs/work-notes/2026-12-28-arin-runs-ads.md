# ARIN runs and looks after the ads (owner Dec 28 2026 14:37)

Asked: connect Facebook, then "run an ad" works with a strategy; she knows Facebook ads well; she looks at a running campaign and says raise / lower / stop. Free?

## Answer to "connector / MCP, free?"
- Our CONNECT ADS already is the connection: Meta's official Marketing API, free, ads_management granted on his token (checked Dec 28).
- Meta's ads MCP server (https://mcp.facebook.com/ads) is free too. Tried tools/list with his token: 401. It needs ads_mcp_management and the use case "Create & manage ads with ads MCP server" in the Meta app. Not needed: it does the same work as the direct way.
- Other people's ad accounts: Meta App Review (Advanced access), after Business Verification.

## Built
- _shared/adRules.ts: plain rules (fix · wait · stop · lower · new_video · raise · hold), compared only with his own earlier ads of the same goal.
- Function ads-care: timer 11:07 and 20:07 Dhaka (cron ads-care) judges, notes only when something is to be done; signed-in: review · ask · do. "do" needs the id of a question asked 2.5 s to 15 min before. Budget at most double at once; never starts other ads inside a closed campaign.
- Tables ad_watch, ad_changes (own rows, read only; the server writes). ad_changes keeps the old value.
- fb-ad-create: goal "messages" (CONVERSATIONS · MESSENGER · button MESSAGE_PAGE) and ages. NEW VIDEO AD page unchanged (video views).
- src/lib/manageAds.ts (tool manage_ads: check, pause, resume, budget, new_ad, yes, no) in live voice, step voice, typed chat. adsIntent.ts: judging and changing go to the AI, plain numbers stay the ready report. adVoice.ts: "একটা অ্যাড চালাও" is now done in the talk; the page opens when he asks for the page.
- src/utils/roseFiles/adsStrategy.ts (read_rose_guide ads_strategy).

## Checked
- Meta validate_only (nothing made): ad set and ad with goal messages on a Page post → success; without the button → refused, so the button is set.
- ads-care timer on his real account: 1 ad seen, advice "wait" (started Dec 27 20:05, 9 messages, 184.9 Tk). Wrong key → 401.
- NOT yet tried for real: pause, budget and start (they touch his money; first time only with his yes).

## Undo
select cron.unschedule('ads-care'); take buildManageAdsTool() out of the lists.
