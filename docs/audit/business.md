# BUSINESS · ROSE vs WEBSITE — DOUBLE BUTTONS CHECK (Dec 2 2026)

## A) Business user WITHOUT a ROSE website (4 bars, BizAccordion)
MY BUSINESS (profile+FAQ+what ROSE knows · products+offers · orders+couriers · customers+courier history · website+domain+other site) · ROSE AUTO (connections · reply rules · needs you · page inbox · team & ideas) · REPORTS (dashboard · visitors · expenses) · WRITER.
No double buttons here — each page appears once.

## B) Website owner (has a ROSE website) — ROSE WORKSPACE (6 bars) + WEBSITE ADMIN (24 bars)
| ROSE workspace bar | Same job in WEBSITE ADMIN | Double? |
|---|---|---|
| 01 WHAT ROSE KNOWS | — | no |
| 02 TONE · DISCOUNT (AI REPLY CONTROL: max discount %) | AUTO-PILOT › DISCOUNT RULES (per product) | **YES — two discount rules** |
| 03 OPTIONAL (FAQ) | — | no |
| 04 FACEBOOK · WHATSAPP CHAT (keys) | AUTO-PILOT › CONNECTIONS | **YES — two connect places** |
| 05 WRITER | — | no |
| 06 APPROVALS (YES/NO) | AUTO-PILOT › APPROVALS | **YES — two YES/NO lists** |
| PAGE INBOX (ROSE AUTO) | AUTO-PILOT › INBOX & TODAY, LIVE CHAT | partly (Facebook comments vs website chat) |
| COURIER HISTORY (ROSE) | ORDER SHIELD (website) | same check, but a user only ever sees one of them |
| VISITORS (ROSE) | VISITORS (website) | hidden for website owners already (SITE_HIDES) |

### Proposal (not built yet — needs the owner's OK)
- For website owners keep ONE place: the website admin's AUTO-PILOT for discount rules, connections and approvals; the ROSE workspace shows WHAT ROSE KNOWS, FAQ, WRITER and a single bar "OPEN AUTO-PILOT".
- MIRA already reads the website's products, prices, offers and delivery charges from the website admin (fb-webhook businessData) — nothing has to be typed twice.

## C) Connected website by domain (CONNECT MY OTHER WEBSITE) — what ROSE and the team can do today
- Today: a code snippet on the other site gives ROSE visits / pixel data and the live chat. ROSE cannot change that site.
- Owner's wish: ROSE, ARIN, MIRA, ZAYAN, NAIRA see and control the whole site (products, orders, pages) and the Facebook page, wherever they are.
- What it needs: the other site must give an admin API (WordPress / WooCommerce / Shopify keys) — then ROSE can read and change products and orders there. Plan this as its own file (connectSites.ts already exists for the guide).

## D) Team talks to each other
- Today: fb-webhook (MIRA replies, ROSE asks the owner), team-ideas (ARIN, MIRA, ZAYAN, NAIRA), post check (ZAYAN, MIRA, ARIN → NAIRA idea after 24 h) all write to the same tables (business_messages, business_approvals, fb_page_posts, team_ideas), so each one sees what the others did.
