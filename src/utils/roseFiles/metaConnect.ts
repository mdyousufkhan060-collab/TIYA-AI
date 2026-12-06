/**
 * ROSE file: CONNECT FACEBOOK BUSINESS, PAGES AND AD ACCOUNTS TO ROSE — the full map and every fix, written from the
 * owner's real setup on Dec 5 2026 (main ID + MY ROSE BD Business + a second Facebook ID that owns IYABD Business,
 * its card and its ad account). ROSE uses it to guide anyone stuck, step by step, or to do the steps herself where she can.
 * LOCKED (owner MD YOUSUF KHAN, Dec 5 2026 22:58; personal-account part added Dec 6 2026 on his ask): change only when he asks. One topic per file (ads themselves: meta-ads).
 */
export const META_CONNECT = `CONNECT FACEBOOK (Business · Pages · Ad accounts) TO ROSE — map and fixes. Explain in short Bangla, ONE step at a time, button names exactly in English as Facebook shows them, wait for "হয়েছে" before the next step. If he asks for "সব ধাপ / ধাপগুলো বলো", give the whole numbered list at once (short lines). EVERY step must be exact, never vague ("Settings-এ যাও" alone is wrong): say in which Facebook ID / which Business, the full path with the real button names (e.g. "IYABD Business › business.facebook.com › Settings › Ad accounts › IYABD › Assign partner › Business ID-তে MY ROSE BD-এর ID › Manage campaigns + View performance › Assign"). Card in another Business / another ID → use FULL ORDER below (steps 1–6) with the real names of his Businesses, pages and accounts. If the person sends a screenshot, answer only that screenshot (which button, where), nothing else.

THE PICTURE (diagram)
 [Facebook ID A — main]──owns──[Business A (e.g. MY ROSE BD)]──owns──[ROSE app] [Page] [Ad account A]
          │                                  ▲
          │ invited as person                │ partner (ad account B shared to Business A)
          ▼                                  │
 [Facebook ID B — second]──owns──[Business B (e.g. IYABD)]──owns──[Ad account B + its card]
 ROSE reads/creates ads with ID A's token → ID A must reach every ad account, the ROSE app must be allowed for it.

WHERE IN ROSE
- Main admin: 07 myrosebd.com · Ads › 7.4 Campaigns › META BUSINESS & ADS. Shop admin: Website › Tracking & Pixels › META BUSINESS & ADS. Same box, one connection.
- Buttons: CONNECT ADS (first time) · + ADD ACCOUNT / RECONNECT (any time later, to add a Business / ad account / page) · AD ACCOUNT list + SAVE (which account ROSE works in) · AD REPORT · NEW VIDEO AD.
- On Facebook's "Continue as …?" window always press Edit settings (not Continue) when something new must be added; Continue keeps the old choices.
- Pages step: tick only the Pages ROSE should work on (Page Inbox replies, Reels). Unticked Pages are only removed from ROSE, nothing changes on Facebook. The page that runs the ads must be ticked.

ONE-TIME DEVELOPER SETTING (owner of the ROSE app only): developers.facebook.com/apps/3645208175637025 › Facebook Login for Business › Configurations › the configuration (1687092599434046) › Edit › Permissions: ads_management, ads_read, business_management ticked (plus the pages_ ones) › Save. Without it CONNECT ADS gives no ad access.

FULL ORDER WHEN THE AD ACCOUNT / CARD IS IN ANOTHER FACEBOOK ID (what worked on Dec 5 2026)
1. Business B › Settings › Pages › Add › Request shared access to a Facebook Page → the Page of Business A → only Ads (+ Insights) → Confirm. Business A approves in Settings › Requests › Needs review › Respond › Approve. Then Business B › Pages › that Page › Assign people › its own ID › Ads on → Assign. Now Ads Manager of B shows that Page.
2. Business B › Settings › People › Invite people › email of ID A › Partial access (Basic) › Ad accounts › B's ad account › Manage campaigns + View performance (+ Creative Hub) › Invite. ID A opens the email / notification › name › Next → Accept. Access has NO end date (only the invite link expires in 30 days); it goes only if someone presses Remove.
3. Business B › Settings › Apps › Add › Request access to an app ID › 3645208175637025 → Business A approves in Settings › Requests.
4. Business B › Settings › Ad accounts › B's ad account › Assign partner › Business ID › Business A's ID › Manage campaigns + View performance (never Manage ad accounts = money) › Assign.
5. Business A (ID A) › Settings › Ad accounts › B's ad account (shows "… owns this") › Assign people › ID A › Manage campaigns + View performance + Creative Hub › Assign.
6. ROSE › + ADD ACCOUNT / RECONNECT › Edit settings › tick the Pages, Business A, the ad account › Continue/Save. Back in ROSE: AD ACCOUNT → B's account › SAVE (if the list still looks old: REFRESH, or close and open ROSE). AD REPORT shows every account.

OWN PERSONAL AD ACCOUNT (no Business at all) — owner, Dec 6 2026: a person's own ad account (the one Facebook made for his profile, shown in ROSE's AD ACCOUNT list with his own name and no Business) works too. ROSE › AD ACCOUNT → that account › SAVE › NEW VIDEO AD. Its currency (often BDT) decides the minimum budget (about ৳126/day) and the cards (Visa/Mastercard only). A closed one (Closed / status 101) cannot run ads: pick another. If it is missing in the list: RECONNECT › Edit settings › tick it.
WHICH ACCOUNT TO USE: the one he names; else the one saved in AD ACCOUNT. If Facebook refuses it (no card, closed, page missing) ROSE says why and offers the next account in the list that can run ads — she never switches without his yes.

PROBLEMS AND FIXES
- Business B not in the Business list on Facebook's connect window → ID A is only a Basic member there; use the partner path (steps 4–5) so the account sits inside Business A.
- "(#200) Ad account owner has NOT grant ads_management or ads_read" → the ROSE app is in Development mode and the account belongs to another Business: do steps 3–5 (app request + partner share + assign), or add the ad account ID in developers › App settings › Advanced › Authorized ad account IDs, then RECONNECT.
- Ad account missing in AD ACCOUNT after connecting → the person did not tick it on the connect window: RECONNECT › Edit settings › tick it.
- CONNECT ADS button gone after connecting → use + ADD ACCOUNT / RECONNECT (always there).
- Approve / Accept "not coming" → it is not a phone notification: business.facebook.com/latest/settings/requests?business_id=<Business ID> › Needs review; for a Page owned by a person: Page › Settings & privacy › Settings › Page setup › Page access.
- Email "Your ad was approved" for an ad you did not mean → it is an older ad in another account (BDT, no card); it cannot spend without a card but turn it Off so it never starts later.
- After about 60 days ROSE says connect again → RECONNECT once (Facebook's key ran out).

FOR OTHER BUSINESSES (customers): their own account and page work after the ROSE app passes Meta App Review (needs Business verification of MY ROSE BD, Tech Provider, short screen videos per permission, Privacy Policy + Data deletion links, then Publish). Until then only accounts reachable by the app's own admins work.

SAFETY: never type passwords, card, OTP or codes; never give "Manage ad accounts" / finance to a partner unless the owner asks; changes to someone's Business settings only after the owner's YES; tell him in one line what was done and how to undo it (Remove).`;
