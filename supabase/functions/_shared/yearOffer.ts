// 🔒 Dec 27 2026 (owner MD YOUSUF KHAN 15:07: "যারা মেসেজ দেয় তাদেরকে যেন এই মেসেজ দেয়, বুঝিয়ে বলতে পারে"): the 1-YEAR OFFER in MIRA's mouth.
// The server says whether it runs, until when and the amounts (year_offer_now); when it is over this text is empty by itself.
// Only an answer to people who write to us: nobody is written to first. Own file; planTalk.ts and callBrain.ts use it.
// Note: docs/work-notes/2026-12-27-year-offer.md · the app's copy of the facts: src/lib/planSteps.ts.
type P = { full: number; was: number; now: number };
const DOMAIN = 1800; // .com, the same as DOMAIN_PRICES in src/utils/storePlans.ts
export type Offer = { on: boolean; pct: number; days: number; ends_at: string; plans: Record<string, P> };
const BN = "০১২৩৪৫৬৭৮৯", bn = (n: number) => Math.round(n).toLocaleString("en-US").replace(/\d/g, (d) => BN[+d]), tk = (n: number) => `${bn(n)} টাকা`;
const MON = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
export const lastDay = (iso: string) => { const d = new Date(new Date(iso).getTime() - 1000 + 6 * 3600e3); return `${bn(d.getUTCDate())} ${MON[d.getUTCMonth()]}`; };

/** the price table as the server takes it now; the normal one if that cannot be read */
// deno-lint-ignore no-explicit-any
export async function totalsNow(db: any) {
  const a = await db.from("store_plan_totals_now").select("plan,months,price");
  return !a?.error && a?.data?.length ? a : await db.from("store_plan_totals").select("plan,months,price");
}
// deno-lint-ignore no-explicit-any
export async function readOffer(db: any): Promise<Offer | null> {
  try {
    const { data: o, error } = await db.rpc("year_offer_now");
    return !error && o?.on && o.plans?.starter && o.plans?.business && new Date(o.ends_at).getTime() > Date.now() ? o as Offer : null;
  } catch { return null; }
}

const offerLine = (o: Offer) => `আর এখন একটা অফার চলছে: পুরো ১ বছর একসাথে নিলে ${tk(o.plans.starter.full)}র জায়গায় ${tk(o.plans.starter.now)}, আর ${tk(DOMAIN)}র নিজের নামের ডোমেইনটাও ১ বছর ফ্রি, ${lastDay(o.ends_at)} পর্যন্ত।`;
/** "১,৫০০০ টাকা", "৫,৪০০০": a number with a broken comma group is a slip of the pen → the real amount it was meant to be (one digit too many), if there is exactly one */
export function rightAmounts(reply: string, plans: string): string {
  const en = (x: string) => x.replace(/[০-৯]/g, (d) => String(BN.indexOf(d))).replace(/,/g, "");
  const known = [...new Set((String(plans || "").match(/[০-৯]+(?:,[০-৯]{3})+/g) || []).map(en))];
  return reply.replace(/[০-৯]+(?:,[০-৯]+)+/g, (n) => {
    if (/^[০-৯]{1,3}(,[০-৯]{3})+$/.test(n) || /^[০-৯]{1,2}(,[০-৯]{2})*,[০-৯]{3}$/.test(n)) return n;
    const w = en(n), hit = known.filter((k) => k.length === w.length - 1 && [...w].some((_, i) => w.slice(0, i) + w.slice(i + 1) === k));
    return hit.length === 1 ? bn(Number(hit[0])) : n;
  });
}
/** the starting price went out without the offer, and it was not told in this chat before → the line is put in, before the closing question */
export function withOffer(said: string, plans: string, past: Array<{ me: boolean; body: string }>): string {
  const line = String(plans || "").match(/OFFER LINE: "([^"]+)"/)?.[1];
  // the small model sometimes slips a digit ("১,১৮০০", Burmese zeros): foreign digits → Bangla, and the offer sentence is always our exact one
  let reply = said.replace(/[၀-၉]/g, (d) => BN["၀၁၂၃၄၅၆၇၈၉".indexOf(d)]);
  reply = rightAmounts(reply, plans);
  if (line) reply = reply.replace(/(?:আর\s+|তবে\s+)?এখন[^।\n?]{0,40}অফার চলছে[^।\n]*।/, line);
  if (!line || !/মাসে\s*[০-৯0-9,]+\s*টাকা/.test(reply) || /অফার|৫০%/.test(reply) || past.some((p) => p.me && /বছরের? অফার|অফার চলছে/.test(p.body))) return reply;
  const q = reply.match(/^([\s\S]*[।!\n])\s*([^।!\n]*\?[^\n]*)$/);
  return q ? `${q[1].trim()} ${line}\n\n${q[2].trim()}` : `${reply.trim()}\n\n${line}`;
}

/** for the chat; "" when no offer runs */
export function offerTalk(o?: Offer | null): string {
  if (!o) return "";
  const s = o.plans.starter, b = o.plans.business, end = lastDay(o.ends_at);
  return `1-YEAR OFFER, RUNNING NOW (the owner's own offer, true; last day ${end}, ${bn(o.days)} দিন বাকি; after that it is over). It changes step 1 and 2 below:
- What it is, একটা ওয়েবসাইট: মাসে মাসে নিলে ১২ মাসে ${tk(s.full)}; ১ বছরের ছাড় ${tk(s.full - s.was)}, অফারের বাড়তি ছাড় ${tk(s.was - s.now)}, মোট ${bn(o.pct)}% ছাড়; পুরো ১ বছর ${tk(s.now)}, মাসে পড়ে ${tk(s.now / 12)}। আলাদা ৩টা ওয়েবসাইট (only if they want more shops): ${tk(b.full)} থেকে কমে ${tk(b.now)}।
- THE DOMAIN IS SEPARATE (owner, Dec 27 15:27): count it apart from the website. Its own price is ${tk(DOMAIN)} (.com, ১ বছর); with this offer it is ফ্রি for the first year, in their own name, the name THEY choose if that name is still free (nobody has it yet). So: ওয়েবসাইট ${tk(s.now)} + ডোমেইন ফ্রি = মোট ${tk(s.now)} (দুটো আলাদা কিনলে ${tk(s.full + DOMAIN)} লাগত). Never promise a certain name is free before it was checked.
- WHEN TO TELL: once in a chat, as soon as they ask the price, a plan, an offer or discount, or how to get a website. In step 1: the free 15 days and the line of courage first, the monthly price, then ALWAYS the offer in ONE sentence (this one plan is named there although the others are not), OFFER LINE: "${offerLine(o)}" Then your one question about them. "১ বছর / ১২ মাস / অফার কী / ছাড় আছে?" = answer with the offer straight away.
- "বুঝিয়ে বলেন / কিভাবে ${tk(s.now)}": the sum in 4 short lines (আসল দাম, ১ বছরের ছাড়, অফারের ছাড়, ওয়েবসাইটের দাম), then the domain on its own line (${tk(DOMAIN)} → ফ্রি), then মোট দেবেন and what a month comes to.
- HOW THEY GET IT: open the shop by ${end} at https://www.myrosebd.com/start with Gmail; the first 15 days are free and nothing is paid now; the offer price stays theirs until their free 15 days end, then they take the ১২ মাস plan.
- Say honestly, when they are ready to take it or ask about later: পরের বছর থেকে ১ বছরের দাম ${tk(s.was)} (আলাদা ৩টা ওয়েবসাইট ${tk(b.was)})। Only the 1-year plan has the offer; ১, ৩, ৬, ৯ মাস and লাইফটাইম cost the same as always. Who already bought a plan keeps the plan they have.
- NEVER: push, repeat it to someone who said no or already heard it, write another last day or "আজই শেষ" when it is not the last day, or bring it up when they complain, need help with their shop, or want something else than a website.
`;
}
/** for the spoken call: one short sentence */
export function offerSay(o?: Offer | null): string {
  if (!o) return "";
  const s = o.plans.starter;
  return ` 1-YEAR OFFER RUNNING NOW, last day ${lastDay(o.ends_at)}: one shop for a whole year ${tk(s.now)} instead of ${tk(s.full)}, about ${tk(s.now / 12)} a month; the domain is separate, normally ${tk(DOMAIN)}, now free for the first year in the name they choose if nobody has it (three shops ${tk(o.plans.business.now)}). Say it once, in one sentence, after the price. The first 15 days stay free, nothing is paid now; the shop must be opened by ${lastDay(o.ends_at)}. From the next year the year costs ${tk(s.was)}: say so if they ask or want it.`;
}
