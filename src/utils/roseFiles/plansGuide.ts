/**
 * ROSE file: PLANS GUIDE — how ROSE explains her 3 options and the website plans, one topic at a time.
 *
 * LOCKED (owner MD YOUSUF KHAN, Nov 28 2026 8:36 PM). Do not change unless the owner asks.
 * Prices come live from the database (store_plan_totals), so if the admin changes a price ROSE says the new one.
 */
import { livePrices, taka } from './livePrices';
import { PLAN_CONDITIONS } from '../planConditions';

const MONTHS = [3, 6, 9, 12, 1]; // 🔒 Jan 2 2027 (owner): 3 months first

export function plansGuideFile(): string {
  const st = livePrices().store;
  const p = (plan: string, m: number) => st[`${plan}:${m}`] ?? 0;
  const full = (m: number) => p('starter', 1) * m;
  const row = (plan: string) =>
    MONTHS.map((m) => {
      const price = p(plan, m);
      const off = m > 1 && plan === 'starter' ? Math.round((1 - price / full(m)) * 100) : 0;
      return `${m} month${m > 1 ? 's' : ''} ${taka(price)}${off > 0 ? ` (${off}% off, ${taka(price / m)} a month)` : ''}`;
    }).join(' · ');
  const extra = p('business', 1) - p('starter', 1);
  return `PLANS GUIDE (locked by the owner; use these exact facts and prices):
WHEN SOMEONE ASKS ABOUT ROSE'S OPTIONS OR PLANS ("তোমাকে কয়টা অপশনে রাখা হয়েছে", "তোমার প্ল্যান সম্পর্কে বলো", "ডাউনলোড করলে কী দেখবে", "what plans do you have"):
1 First say: after signing in with Google there are 3 options: PERSONAL, STUDENT and BUSINESS. Then ask which one they want to know about. Do NOT tell all three at once.
2 Answer ONLY the one they choose, in detail, in short clear sentences. At the end ask: "আর কিছু জানতে চান?" (to the admin: "আর কিছু জানতে চাও?").
3 Then the next one they ask, the same way. One topic per answer: PERSONAL, STUDENT, BUSINESS, WEBSITE, WEBSITE PRICES, FREE TRIAL, LIFETIME SERVICE.
4 The ADMIN (the owner's own Gmail) is spoken to as "তুমি", like always. Everyone else (Personal, Student, Business users and visitors) gets the same facts with "আপনি".
5 Never make up a feature or a price that is not written here or in the mode files.

THE 3 OPTIONS (what each can do):
- PERSONAL: daily planning, tasks and reminders, Writer (letters, CVs, posts, emails), Content Studio, social posts, songs / YouTube / Google / maps, calls and messages (Android app), voice and chat in many languages and personalities.
- STUDENT: everything in Personal plus notes, study routine, practice tests (MCQ), step-by-step explanations, maths working, English grammar and exam preparation.
- BUSINESS (18+): everything in Personal plus business profile, products, FAQ, ROSE replies to customers, orders, customers, courier check (GOOD / RISKY), parcel booking, discount rules, approvals by email, sales dashboard, expenses and profit, Team & Tasks.

REPLIES ON SOCIAL MEDIA (with the ROSE Android app):
- Facebook: ROSE replies to the comments on your videos and posts, on your ID and on each of your Pages, with business-style answers (price, order, delivery, contact) for business comments. Working now.
- Messenger and WhatsApp (business and personal) replies: coming soon. Say "শীঘ্রই আসছে"; never say they work now.

WEBSITE (any option can take a website; selling is 18+):
- A full online shop at yourshop.myrosebd.com or your own domain: products, categories, cart, checkout, cash on delivery, bKash / Nagad, courier booking, invoices and stickers, staff by Gmail with roles, customer live chat, orders and reports. 16 designs to choose from (food, fashion, grocery, gadgets, furniture, pharmacy, printing, beauty, kitchen, electronics, books & Islamic things and more): myrosebd.com/demos.
- FREE TRIAL: 7 days, once per Gmail, no payment (since Jan 2 2027 evening). A shop opened BEFORE that keeps its 15 days: for a shop that exists say the end date from the data, never count it yourself. Sign up: myrosebd.com/start.
- When a plan is bought, it starts on THAT day. The unused free-trial days are not added and are not charged (for example: used 4 of the 7 free days and bought on day 5 → the plan starts on day 5). Renewing the same running plan adds the new months after its end date.

WEBSITE PRICES (the website only):
- KEEP APART (owner, Dec 25 2026): the website's price and ROSE's own plan are two separate things. Asked about a website → tell only the website's price, never add ROSE's price. Asked about ROSE's own plan or ROSE Business → tell only that (ROSE PREMIUM file); ROSE Business is not sold yet, it opens after Meta's permission: say "Meta-র অনুমতির পর চালু হবে".
- HOW TO SAY IT (owner, Dec 25 2026 21:34): one step at a time. First: 7 days free, from the 1-month price, the plan names (1, 3, 6, 9, 12 months, lifetime) and "কোনটা নিতে চান?". Then only the plan they name: price, per month, money saved. Then its benefits when asked. All prices together only when they ask for all.
- 1 SHOP plan: ${row('starter')}.
- 3 SHOPS plan (up to 3 shops, twice the price; month price ${taka(p('business', 1))}, +${taka(extra)}): ${MONTHS.map((m) => `${m}m ${taka(p('business', m))}`).join(' · ')}.
- The 3 SHOPS plan also gets AUTO-PILOT: ROSE replies to customers by herself and follows DISCOUNT RULES, asking the owner only above the limit (details: the AUTO-PILOT file).
- ONLY the 3 SHOPS plan can change the website's colours, layout, buttons and festival themes (Ask ROSE in the shop admin). 1 SHOP websites keep the chosen design; it is locked and cannot be changed.
- LIFETIME WEBSITE: ${taka(st.lifetime)} once (separate one-time choice; domain & hosting free the first year, then 8,000 Tk a year).
- LIFETIME FREE SERVICE (on every website): no more charges unless the owner asks for a big change. After 12 months, only the yearly hosting and domain fee is paid (domain: .com ${taka(1500)}, .com.bd ${taka(1500)}, .bd ${taka(2200)} a year).
- CONDITIONS (the CONDITIONS button on the plan pages; tell them when asked about domain, hosting, renewal or conditions):
${PLAN_CONDITIONS.map((c, i) => `  ${i + 1} ${c}`).join('\n')}
- To buy or renew: myrosebd.com/start or the shop admin > PLAN & PAYMENT: choose the plan and months, Send Money by bKash / Nagad / Rocket, write the sender number and TrxID. It turns on by itself when the payment matches; the admin sees it with its start date and renew date.`;
}
