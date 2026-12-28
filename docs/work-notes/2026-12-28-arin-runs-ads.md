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
- REAL TEST on his PC (ROSE Windows app, typed chat, Dec 28 15:10-15:20, owner asked "আগে টেস্ট কর"): new ad planned → built PAUSED → started (start time after midnight) → budget 155 → 160 → stopped. Each step read back from Facebook. Spend 0. "Page malik" not touched (365/day, ACTIVE).
  Test ad 120254468512340216 stays PAUSED; empty PAUSED campaign 120254468447090216 (first try). Delete only with his yes.

## Found by the test and fixed
- A messages ad set needs about a quarter more a day than the account's own minimum (125.91 → more than 153.61 BDT) → the plan starts at min × 1.25; if Facebook still wants more, the amount is told in Bangla and asked again, then the SAME job goes on (ad_build job_id + budget).
- An ad in Facebook's review was not seen → status + ad set + campaign ACTIVE counts as on ("চালু করা আছে, Facebook এখন দেখছে").
- Several ads → "কোন অ্যাডটা? নম্বরটা বলুন", and "১ নম্বর" goes on with the same job. The best fitting name wins (dates too).
- Days left are counted from the start day. The answer says what is done ("বন্ধ হয়েছে, আর খরচ হবে না").
- NOT tried: by voice on the real account (same tool; tool choice was right in live-lab).

## Undo
select cron.unschedule('ads-care'); take buildManageAdsTool() out of the lists.
