/**
 * 🔒 Dec 28 2026 (owner 14:37): ARIN AND THE ADS, by voice or chat. One tool, manage_ads, for the live voice, the step voice and the typed chat:
 * check = every running ad with advice (server: ads-care, plain sums) · pause / resume / budget = asks first, changes only with the id of that question
 * after his yes · new_ad = a plan on a video already posted on his Page, then built PAUSED, then started after a second yes (server: fb-ad-create).
 * No money is ever spent by one call alone: every change needs a question that was really asked before. Own file.
 */
import { supabase } from './supabase';
import { teamMark } from './teamMark'; // 🔒 Dec 30 2026
import type { Step } from './adThink'; // 🔒 Dec 30 2026 18:50

type Rec = Record<string, unknown>;
const call = async (fn: string, body: Rec): Promise<any> => {
  const { data, error } = await supabase.functions.invoke(fn, { body });
  if (!error) return data;
  try { return await (error as any).context.json(); } catch { return { ok: false, message: 'Facebook-এর সার্ভার উত্তর দেয়নি।' }; }
};
type AdRow = { no: number; ad_id: string; name: string; say: string; advice: string; new_budget?: number; budget_a_day: number; currency: string };
let list: AdRow[] = [];
let asked: { kind: 'change' | 'plan' | 'start'; id: string; data?: any; at: number } | null = null;
let steps: Step[] = []; // 🔒 Dec 30 2026: what she proposed last; "দ্বিতীয়টা করো" means one of these
let which: { act: string; budget?: number; at: number } | null = null; // "কোন অ্যাডটা?" is open: "১ নম্বর" answers it
const fresh = () => (asked && Date.now() - asked.at < 15 * 60000 ? asked : null);

const digits = (s: string) => s.replace(/[০-৯]/g, (c) => String('০১২৩৪৫৬৭৮৯'.indexOf(c)));
/** "১ নম্বর", "page malik", or the only one there is */
export function pickAd<T extends { no: number; name: string }>(rows: T[], said: string): T[] {
  const t = digits(String(said || '')).toLowerCase().trim();
  if (rows.length === 1 && !t) return rows;
  const n = t.match(/^\D{0,12}(\d{1,2})\D{0,14}$/)?.[1];
  if (n) return rows.filter((r) => r.no === Number(n));
  const full = rows.filter((r) => t && (r.name.toLowerCase().includes(t) || t.includes(r.name.toLowerCase())));
  if (full.length) return full;
  const w = t.split(/[\s_\-·]+/).filter((x) => x.length > 2 && !/^(ads?|the|video|অ্যাড|অ্যাডটা|এড)$/.test(x));
  const score = rows.map((r) => w.filter((x) => r.name.toLowerCase().includes(x)).length), top = Math.max(0, ...score);
  const hit = top ? rows.filter((_, i) => score[i] === top) : []; // the name that fits best
  return hit.length ? hit : t ? [] : rows;
}

export function buildManageAdsTool(): Rec {
  return {
    name: 'manage_ads',
    description: 'ARIN runs and looks after his Facebook / Instagram ADS. action "check": is each running ad going well, should the budget go up, down, or the ad be stopped ("ক্যাম্পেইন ঠিক চলছে?", "বাজেট বাড়াব?", "টাকা নষ্ট হচ্ছে?") → real advice for each ad. '
      + '"pause" / "resume" / "budget": the app gives a question; ask him exactly that. "new_ad": he wants to run an ad on a video of his Page → a plan with the total cost. "yes": call it ONLY when he has just clearly said yes to the question you asked; "no" when he refuses. '
      + '"why": he asks WHY (nobody sees it, no orders, no messages, money goes and nothing comes), what is wrong, what to change, or wants you to research or think about his ads → you read everything about them and think; put his whole question in "question". "step": he picks one of the steps you just proposed ("দ্বিতীয়টা করো") → step = its number. '
      + '"target": change who sees an ad (want: ages, men / women / all, leave_out_cancelled, only_looked, everywhere = also Reels and Instagram). "end": run it until another day (end_day). "undo": put the last change back. '
      + '"signals": does Meta really get the shop\'s visits and orders? Use it when he says the Pixel / token / Conversions API is set but nothing arrives, asks "Meta তথ্য পাচ্ছে?", "Pixel কাজ করছে?", or wants to know what is still to be set up → what Meta got, what is missing, who must do it; what you can do yourself comes as a question. '
      + '"domain_code": he gives the line facebook-domain-verification (pasted or in a picture) → you put it into his shop\'s own website after his yes. The steps before it: read_rose_guide meta_setup. '
      + '"lists": make or show his two lists of people in Meta, free, no ad is touched: who looked and did not buy, who cancelled or returned ("অ্যাডের তালিকা বানাও", "যারা কেনেনি তাদের লিস্ট"). new_ad with who "looked" = an ad only for those who looked and did not buy. '
      + 'Only reading numbers ("আজ কত খরচ") → ads_report. How ads, Pixel, Business Manager work → read_rose_guide ads_strategy, meta_setup or ads. Never say an ad was changed or started unless this tool says so.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', enum: ['check', 'pause', 'resume', 'budget', 'new_ad', 'lists', 'why', 'step', 'target', 'end', 'undo', 'signals', 'domain_code', 'yes', 'no'] }, code: { type: 'STRING', description: 'domain_code: the whole line facebook-domain-verification=… exactly as he pasted it or as it stands in his picture (1 and l, 0 and o are different)' },
        question: { type: 'STRING', description: 'why: his whole question in his words' }, step: { type: 'NUMBER', description: 'step: 1, 2 or 3' }, end_day: { type: 'STRING', description: 'end: YYYY-MM-DD' },
        want: { type: 'OBJECT', description: 'target: only what should change', properties: { age_min: { type: 'NUMBER' }, age_max: { type: 'NUMBER' }, gender: { type: 'STRING', enum: ['men', 'women', 'all'] }, leave_out_cancelled: { type: 'BOOLEAN' }, only_looked: { type: 'BOOLEAN' }, everywhere: { type: 'BOOLEAN', description: 'also show it in Reels, Stories and Instagram' } } },
        ad: { type: 'STRING', description: 'Which ad: its number from the last check, or its name in his words. Empty when there is only one.' },
        budget: { type: 'NUMBER', description: 'budget / new_ad: money a day in the ad account\'s own currency, only if he said a number (or yes to the advised one)' },
        days: { type: 'NUMBER', description: 'new_ad: how many days (default 5)' },
        goal: { type: 'STRING', enum: ['messages', 'views', 'orders'], description: 'new_ad: messages = people write in Messenger (best for selling, default); views = more people watch the video; orders = people come to the shop website and order there (needs the Pixel)' }, shop: { type: 'STRING', description: 'new_ad with goal orders, domain_code: the shop\'s name or website, only if he said it' },
        video: { type: 'STRING', description: 'new_ad: words from the video post he means; empty = the newest video on his Page' },
        who: { type: 'STRING', enum: ['all', 'looked'], description: 'new_ad: all (default), or looked = only people who looked at the shop and did not buy' },
        age_min: { type: 'NUMBER' }, age_max: { type: 'NUMBER' },
        audience: { type: 'OBJECT', description: 'new_ad: WHO should see it, thought out for this shop (first read_rose_guide ads_target). Only what helps; empty = all Bangladesh in that age', properties: { groups: { type: 'ARRAY', items: { type: 'STRING', enum: ['business_owners', 'page_admins', 'retail_pages', 'food_pages', 'beauty_pages', 'instagram_sellers', 'shop_admins', 'new_business', 'online_buyers'] } }, interests: { type: 'ARRAY', items: { type: 'STRING' }, description: 'at most 5, plain English words' }, cities: { type: 'ARRAY', items: { type: 'STRING' }, description: 'English city names, only for a local shop' }, gender: { type: 'STRING', enum: ['men', 'women'] } } }, // 🔒 Dec 31 2026
      },
      required: ['action'],
    },
  };
}
const line = 'Say it in short, warm spoken Bangla with the real numbers; add nothing of your own.';
const bad = (r: any): Rec => ({ ok: false, result: [r?.message, r?.fix_step].filter(Boolean).join(' ') || 'এখন করা গেল না।', instruction: 'Say this honestly in one or two short Bengali lines. Nothing was changed.' });

/** live voice: when he last said something, and what. A yes counts only if HE spoke after the question (test Dec 28: the voice model called "yes" twice in one go) */
export type Heard = () => { at: number; text: string };
export function hisYes(askedAt: number, h: { at: number; text: string }): 'yes' | 'no' | 'silent' {
  if (h.at <= askedAt) return 'silent';
  const t = h.text.toLowerCase();
  const no = /(^|[\s,।!])(না|নাহ|থাক|লাগবে না|দরকার নেই|পরে|no|not now|stop)([\s,।!]|$)/i.test(t), yes = /হ্যাঁ|হ্যা|হা(?=[\s,।!]|$)|জি|জ্বি|ঠিক আছে|ওকে|আচ্ছা|করো|কর(?=[\s,।!]|$)|করে দাও|চালাও|চালু|বানাও|দাও|ok|yes|sure/i.test(t);
  return no ? 'no' : yes ? 'yes' : 'silent';
}
/** the Pixel / token is set, but does Meta get anything? */
export const SIGNAL = /(pixel|পিক্সেল|পিক্সেল|টোকেন|token|conversions? api|capi|মেটা|meta|ফেসবুক|facebook).{0,60}(তথ্য|ডাটা|ডেটা|data|খবর|ইভেন্ট|event|কাজ কর|ঠিক আছে|সেট|পাচ্ছে|যাচ্ছে|পৌঁছা)/i;
let ranAt = 0;
/** typed "হ্যাঁ" / "না" to an open question about an ad: done at once, whatever AI is free (test on his PC, Dec 28 14:58) */
export async function adYesNo(message: string): Promise<string | null> {
  const a = fresh(), t = String(message || '').trim();
  if (!a && which && Date.now() - which.at < 10 * 60000 && (/^[\d০-৯]{1,2}\s*(?:(?:নম্বর|নাম্বার|নং).{0,14})?$/.test(t) || list.some((x) => t.toLowerCase().includes(x.name.toLowerCase()))) && pickAd(list, t).length === 1) return manageAdsLine(await runManageAds({ action: which.act, budget: which.budget, ad: t }));
  if (!a || t.length > 40) return null;
  const w = hisYes(0, { at: 1, text: t });
  return w === 'silent' ? null : manageAdsLine(await runManageAds({ action: w }));
}
/** the plain reading of an ad job, used only when the AI did not use its tool (busy free line → a small AI said "দেখছি, একটু সময় দাও" and nothing ran) */
export function adJob(message: string): Rec {
  const t = digits(String(message || '')), num = (re: RegExp) => Number(t.match(re)?.[1]?.replace(/,/g, '') || 0) || undefined;
  const no = t.match(/(\d{1,2})\s*(?:নম্বর|নাম্বার|নং)/)?.[1], ad = no || (t.match(/\d{4}-\d\d-\d\d|[A-Za-z][A-Za-z-]{1,}/g) || []).filter((w) => !/^(ads?|facebook|video|messenger|budget)$/i.test(w)).join(' ');
  const money = num(/দিনে\s*([\d,]{2,7})/) || num(/([\d,]{2,7})\s*(?:টাকা|tk|taka)/i), asks = /কি না|কিনা|উচিত|দরকার|\?|কেমন/.test(t);
  if (/আগের মতো|আগের মত|ফিরিয়ে দাও|undo/i.test(t)) return { action: 'undo' };
  if (/(^|\s)কেন(?![\u0980-\u09FF])|দেখছে না|দেখতেছে না|দেখে না|অর্ডার (হচ্ছে|হয়|আসছে|আসে|পাচ্ছি|পাই) ?না|মেসেজ (আসছে|আসে|পাচ্ছি|পাই) ?না|বিশ্লেষণ|রিসার্চ|রিচার্জ করে|গবেষণা|সমস্যা কোথায়|কী বদলা|কি বদলা|ভেবে|why|analy[sz]e|research/i.test(t)) return { action: 'why', question: String(message || '').slice(0, 500) }; // 🔒 Dec 30 2026
  if (/facebook-domain-verification/i.test(t)) return { action: 'domain_code', code: String(message), shop: String(message).match(/[a-z0-9-]+\.(?:com|net|shop|store|xyz|org|bd|com\.bd)\b/i)?.[0] }; // 🔒 Dec 30 2026 20:52
  if (SIGNAL.test(t)) return { action: 'signals' }; // 🔒 Dec 30 2026 19:51
  if (/তালিকা|লিস্ট|audience|অডিয়েন্স|অডিয়েন্স/i.test(t)) return { action: 'lists' }; // 🔒 Dec 30 2026
  if (!asks && /নতুন|একটা|একটি/.test(t) && /চালাও|চালিয়ে|চালিয়ে|বানাও|বানিয়ে|বানিয়ে|দাও|ছাড়|ছাড়/.test(t) && !/চালু কর|বন্ধ/.test(t)) return { action: 'new_ad', budget: money, days: num(/(\d{1,2})\s*দিন/), goal: /ভিউ|দেখা/.test(t) ? 'views' : /ওয়েবসাইট|ওয়েবসাইট|website|সাইটে|অর্ডার আন/i.test(t) ? 'orders' : 'messages', ...(/কেনেনি|কেনে নাই|কিনে নাই|কিনেনি/.test(t) ? { who: 'looked', goal: 'messages' } : {}) };
  if (!asks && /বাজেট/.test(t)) { const b = (t.match(/[\d,]{2,7}/g) || []).map((x) => Number(x.replace(/,/g, ''))).filter((x) => x > 0).pop(); if (b) return { action: 'budget', budget: b, ad }; }
  if (!asks && /বন্ধ কর|বন্ধ করে|থামাও|থামিয়ে|pause|off কর/i.test(t)) return { action: 'pause', ad };
  if (!asks && /চালু কর|চালু করে|আবার চালাও|resume|on কর/i.test(t)) return { action: 'resume', ad };
  return { action: 'check' };
}
export async function adsIfMissed(message: string, isJob: boolean, since: number): Promise<string> {
  return isJob && ranAt < since ? manageAdsLine(await runManageAds(adJob(message))) : '';
}

export async function runManageAds(args: Rec | undefined, heard?: Heard): Promise<Rec> {
  ranAt = Date.now();
  const act = String(args?.action || 'check');
  try {
    if (act === 'no') { asked = null; return { ok: true, result: 'ঠিক আছে, কিছু বদলাইনি।', instruction: 'Say in one short Bengali line that nothing was changed.' }; }
    if (act !== 'yes') which = null;
    if (act === 'yes') return await yes(heard);
    if (act === 'new_ad') return await plan(args || {});
    if (act === 'why') return await why(String(args?.question || ''));
    if (act === 'domain_code') { const q = await call('ads-care', { action: 'signal_ask', fix: 'domain_code', code: args?.code, shop: args?.shop }); if (!q?.ok) return bad(q); asked = { kind: 'change', id: q.id, at: Date.now() }; return { ok: true, needs_yes: true, question: q.question, instruction: 'Ask him exactly this question and wait. Call action "yes" only after his clear yes. NOTHING is changed yet.' }; } // 🔒 Dec 30 2026 20:52
    if (act === 'signals') return await signals(); // 🔒 Dec 30 2026 19:51
    if (act === 'step') { const s = steps[Math.max(1, Math.round(Number(args?.step) || 1)) - 1]; return s ? await doStep(s) : { ok: false, instruction: 'There is no such step now. Ask him in one short Bengali line what to change.' }; }
    if (act === 'lists') return await (await import('./adLists')).runAdLists(call); // 🔒 Dec 30 2026
    const r = await call('ads-care', { action: 'review', all: act === 'resume' });
    if (!r?.ok) return bad(r);
    list = r.ads as AdRow[];
    if (act === 'check') {
      if (!list.length) return { ok: true, result: 'এখন কোনো অ্যাড চলছে না।', instruction: 'Say this, and offer in one line to make one on a video of his Page.' };
      return { ok: true, ads: r.ads, instruction: `${line} Tell each ad's "say". If one advises stop / raise / lower, end with ONE question whether to do it; when he agrees call manage_ads with pause or budget (budget = new_budget), then ask the question it gives.` };
    }
    let hit = pickAd(list, String(args?.ad || ''));
    if (!hit.length && act !== 'resume') { const w = await call('ads-care', { action: 'review', all: true }); if (w?.ok) { const more = pickAd(w.ads as AdRow[], String(args?.ad || '')); if (more.length) { list = w.ads; hit = more; } } } // a stopped ad he named
    if (hit.length !== 1) which = { act, budget: Number(args?.budget) || undefined, at: Date.now() };
    if (hit.length !== 1) return { ok: false, result: list.length ? `কোন অ্যাডটা? নম্বরটা বলুন।\n${(hit.length ? hit : list).slice(0, 8).map((x) => `${x.no}. ${x.name}`).join('\n')}` : 'এমন কোনো অ্যাড পেলাম না।', ads: (hit.length ? hit : list).map((x) => `${x.no}. ${x.name}`), instruction: list.length ? 'Ask in one short Bengali line which of these ads he means.' : 'Say in one short Bengali line that no such ad was found.' };
    const q = await call('ads-care', { action: 'ask', ad_id: hit[0].ad_id, do: act, budget: Number(args?.budget) || hit[0].new_budget, want: args?.want, end_day: args?.end_day });
    if (!q?.ok) return bad(q);
    asked = { kind: 'change', id: q.id, at: Date.now() };
    return { ok: true, needs_yes: true, question: q.question, instruction: 'Ask him exactly this question and wait. Call manage_ads action "yes" only after he clearly says yes. NOTHING is changed yet.' };
  } catch (e) { return bad({ message: String((e as Error)?.message || '').slice(0, 120) }); }
}

/** 🔒 Dec 30 2026 18:50 (owner): she reads, thinks, explains, and asks about the first step (adThink.ts) */
async function why(question: string): Promise<Rec> {
  const r = await call('ads-care', { action: 'facts' });
  if (!r?.ok) return bad(r);
  if (!r.facts?.ads?.length && !r.facts?.trouble?.length) return { ok: true, result: 'গত ৩০ দিনে কোনো অ্যাড চলেনি, তাই বোঝার মতো তথ্য নেই। চাইলে পেজের একটা ভিডিও দিয়ে ছোট বাজেটে শুরু করা যায়।', instruction: 'Say this in one or two warm lines.' };
  const { thinkAboutAds } = await import('./adThink');
  const t = await thinkAboutAds(question, r.facts);
  if (!t) return { ok: true, facts: JSON.stringify(r.facts).slice(0, 6000), result: 'অ্যাডের সব তথ্য পেয়েছি, কিন্তু ভেবে বলার মতো AI এখন ব্যস্ত। একটু পরে আবার জিজ্ঞেস করুন।', instruction: 'Think yourself with these facts: where are most people lost (shown, watched, clicked, wrote, cart, order) and why? Say the reason with two numbers in 3 or 4 short Bangla sentences, and the one thing you would change first. Nothing is changed.' };
  steps = t.steps;
  const plan = t.steps.map((s, i) => `${'১২৩'[i]}. ${s.text}`).join('\n'), first = t.steps[0];
  const q = first && first.do !== 'by_hand' ? await doStep(first) : null, ready = q?.needs_yes ? String(q.question) : '';
  return { ok: true, full: true, ...(ready ? { needs_yes: true, question: ready } : {}), result: [t.answer, plan && `যা করা যায়:\n${plan}`, t.look_again && `আবার দেখব: ${t.look_again}`, ready].filter(Boolean).join('\n\n'),
    instruction: `This is your OWN thinking. Say it warmly in simple spoken Bangla, every number exactly as it is, so that he understands the reason. ${ready ? 'End with exactly the question; call action "yes" only after his clear yes. NOTHING is changed yet.' : 'End by asking which step he wants; when he picks one call action "step".'} If he asks "কেন" or disagrees, explain or call "why" again with his new question.` };
}
/** 🔒 Dec 30 2026 19:51 (owner): what Meta got beside what the shop had; the first thing she can do herself becomes a question */
async function signals(): Promise<Rec> {
  const r = await call('ads-care', { action: 'signals' });
  if (!r?.ok) return bad(r);
  type T = { code: string; who: string; say: string; todo: string; fix?: string };
  const shops = (r.shops || []) as Array<{ store_id: string; shop: string; line: string; troubles: T[] }>;
  if (!shops.length) return { ok: true, result: 'আপনার কোনো চালু দোকানে Pixel বসানো পাইনি। দোকানের admin › TRACKING & PIXELS-এ Pixel ID বসালে আমি মিলিয়ে দেখতে পারব।', instruction: 'Say this in one or two warm lines.' };
  const mine = shops.flatMap((s) => s.troubles.filter((t) => t.fix).map((t) => ({ s, t })))[0];
  const q = mine ? await call('ads-care', { action: 'signal_ask', store_id: mine.s.store_id, fix: mine.t.fix }) : null, ready = q?.ok ? String(q.question) : '';
  if (ready) asked = { kind: 'change', id: q.id, at: Date.now() };
  const bnn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const text = shops.map((s) => `${s.shop}\n${s.line}${s.troubles.length ? `${s.line ? '\n' : ''}বাকি কাজ:\n${s.troubles.map((t, i) => `${bnn(i + 1)}. ${t.say}${t.fix ? ' এটা আমি করে দিতে পারি।' : ` ${t.todo}`}`).join('\n')}` : '\nসব ঠিক আছে, এখন কিছু করতে হবে না।'}`).join('\n\n');
  return { ok: true, full: true, ...(ready ? { needs_yes: true, question: ready } : {}), result: [text, ready].filter(Boolean).join('\n\n'),
    instruction: `Say it warmly in simple spoken Bangla: does Meta get the news, what is still to be done and exactly where, one thing after the other. ${ready ? 'End with exactly the question; call action "yes" only after his clear yes. NOTHING is changed yet.' : 'Offer to stay with him while he does the first one.'} Never ask him to tell or type a token to you.` };
}
async function doStep(s: Step): Promise<Rec> {
  if (s.do === 'by_hand') return { ok: true, result: s.text, instruction: 'Explain in two or three short Bangla sentences exactly how to do this, and offer the teammate whose work it is (ZAYAN video and words, MIRA answers, ROSE the shop).' };
  if (s.do === 'new_ad') return await plan({ budget: s.budget, days: s.days, goal: s.goal, who: s.who, age_min: s.age_min ?? s.want?.age_min, age_max: s.age_max ?? s.want?.age_max, audience: s.audience });
  return await runManageAds({ action: s.do, ad: s.ad, budget: s.budget, want: s.want, end_day: s.end_day });
}

/** CLEAR CACHE of that one shop (api/_clear_cache.js, with his own login) */
async function freshPages(store: string) { try { const { data } = await supabase.auth.getSession(); await fetch('/api/clear-cache', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token || ''}` }, body: JSON.stringify({ store }) }); } catch { /* they renew by themselves in a few minutes */ } }
async function yes(heard?: Heard): Promise<Rec> {
  const a = fresh();
  if (!a) return { ok: false, instruction: 'There is no open question about an ad. Ask him in one short Bengali line what to change. Nothing was changed.' };
  if (Date.now() - a.at < 2500) return { ok: false, question_open: true, instruction: 'He has not answered yet: ask him the question first and wait for his own yes.' };
  if (heard) {
    let w = hisYes(a.at, heard());
    for (let i = 0; w === 'silent' && i < 8; i++) { await new Promise((d) => setTimeout(d, 250)); w = hisYes(a.at, heard()); } // his words can come a moment after the call
    if (w === 'no') { asked = null; return { ok: false, instruction: 'He did not agree. Say in one short Bengali line that nothing was changed.' }; }
    if (w === 'silent') return { ok: false, question_open: true, instruction: 'His own clear yes has not come yet. Ask the open question once and wait. Nothing was changed.' };
  }
  asked = null;
  if (a.kind === 'change') {
    const r = await call('ads-care', { action: 'do', id: a.id, confirm: 'YES' });
    teamMark('arin', Boolean(r?.ok), 'অ্যাড বদলানো'); // 🔒 Dec 30 2026: Team › SCORES
    if (r?.ok && r.clear_store) await freshPages(String(r.clear_store)); // the saved pages go, so Meta sees the new one
    return r?.ok ? { ok: true, result: r.message, budget_now: r.budget, state: r.status, instruction: 'Say in one short Bengali line that it is done and checked on Facebook.' } : bad(r);
  }
  if (a.kind === 'plan') {
    let job = a.id, r: any = null;
    for (let i = 0; i < 8; i++) {
      r = await call('fb-ad-create', { action: 'ad_build', ...(job ? { job_id: job, ...(i === 0 && a.id ? { budget: a.data.budget } : {}) } : { plan: a.data }) });
      if (!r?.ok && r?.need_budget && r.job_id && !a.id) { // Facebook wants more a day for this kind of ad: a new question with the new total, nothing by itself
        const d = { ...a.data, budget: r.need_budget, total: Math.round(r.need_budget * a.data.days * 100) / 100 }, cur = d.currency === 'BDT' ? 'টাকা' : d.currency === 'USD' ? 'ডলার' : d.currency;
        asked = { kind: 'plan', id: r.job_id, data: d, at: Date.now() };
        return { ok: true, needs_yes: true, question: `${r.message} দিনে ${d.budget} ${cur} করলে ${d.days} দিনে মোট ${d.total} ${cur} হবে। এভাবে বানাব?`.replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]), instruction: 'Ask him exactly this and wait. Call action "yes" only after his clear yes. Nothing is running.' };
      }
      if (!r?.ok) return bad(r);
      job = r.job_id;
      if (r.status === 'ready') break;
      await new Promise((d) => setTimeout(d, 4000));
    }
    if (r?.status !== 'ready') return bad({ message: 'Facebook এখনো অ্যাডটা তৈরি করছে। একটু পরে আবার বলুন।' });
    if (r.all_ok === false) return { ok: false, issues: r.issues, check: r.check, instruction: 'Say in short Bengali what NAIRA found wrong. The ad stays off.' };
    asked = { kind: 'start', id: job, data: a.data, at: Date.now() };
    return { ok: true, needs_yes: true, question: `অ্যাডটা তৈরি, এখনো বন্ধ আছে। NAIRA মিলিয়ে দেখেছে। চালু করব? দিনে ${a.data.budget}, ${a.data.days} দিন, মোট ${a.data.total} ${a.data.currency === 'BDT' ? 'টাকা' : a.data.currency === 'USD' ? 'ডলার' : a.data.currency}।`.replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]), instruction: 'Ask him exactly this and wait. Call action "yes" only after his clear yes.' };
  }
  const r = await call('fb-ad-create', { action: 'ad_start', job_id: a.id, confirm: 'YES' });
  teamMark('arin', Boolean(r?.ok), 'অ্যাড চালু করা');
  return r?.ok ? { ok: true, result: 'অ্যাড চালু করা হয়েছে। Facebook আগে রিভিউ করবে, তারপর মানুষ দেখবে।', instruction: `${line} Add that you will look at it twice a day and tell him if something must be changed.` } : bad(r);
}

async function plan(args: Rec): Promise<Rec> {
  const v = await call('fb-ad-create', { action: 'page_videos' });
  if (!v?.ok) return bad(v);
  const vids = (v.videos || []) as Array<{ post_id: string; text: string; at: string }>;
  if (!vids.length) return bad({ message: 'আপনার পেজে কোনো ভিডিও পোস্ট পাইনি। আগে পেজে ভিডিওটা দিন, তারপর আমি অ্যাড বানাব।' });
  const w = String(args.video || '').toLowerCase().split(/\s+/).filter((x) => x.length > 2);
  const vid = (w.length && vids.map((x) => ({ x, n: w.filter((k) => x.text.toLowerCase().includes(k)).length })).filter((x) => x.n).sort((p, q) => q.n - p.n)[0]?.x) || vids[0];
  const r = await call('fb-ad-create', { action: 'ad_plan', post_id: vid.post_id, page_id: v.page?.id, budget: Number(args.budget) || undefined, days: Number(args.days) || 5, goal: args.goal === 'views' ? 'views' : args.goal === 'orders' ? 'orders' : 'messages', shop: args.shop, who: args.who === 'looked' ? 'looked' : undefined, age_min: args.age_min, age_max: args.age_max, audience: args.audience });
  if (!r?.ok) return bad(r);
  const p = r.plan;
  asked = { kind: 'plan', id: '', data: p, at: Date.now() };
  const cur = p.currency === 'BDT' ? 'টাকা' : p.currency === 'USD' ? 'ডলার' : p.currency, bnn = (x: unknown) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const question = `“${vid.text.replace(/\s+/g, ' ').slice(0, 60)}” ভিডিওটা দিয়ে ${p.goal === 'messages' ? 'মেসেজ আনার' : p.orders ? `${p.orders.shop} ওয়েবসাইটে অর্ডার আনার` : 'ভিডিও দেখানোর'} অ্যাড: দিনে ${bnn(p.budget)} ${cur}, ${bnn(p.days)} দিন, মোট ${bnn(p.total)} ${cur}। ${p.audience?.cities?.length ? p.audience.cities.map((c: { name: string }) => c.name).join(', ') : 'বাংলাদেশ'}, বয়স ${bnn(p.age_min)} থেকে ${bnn(p.age_max)}${p.who_line ? `, দেখবে: ${p.who_line}` : ''}, শুরু রাত ১২টার পর।${(r.notes || []).length ? ` ${(r.notes as string[]).join(' ')}` : ''} এভাবে বানাব? বানানোর পরেও বন্ধ থাকবে।`;
  return { ok: true, needs_yes: true, question, plan: { video: vid.text.slice(0, 90), page: p.page?.name, brings: p.goal === 'messages' ? 'Messenger messages' : p.orders ? 'orders on the shop website' : 'video views', a_day: p.budget, days: p.days, total: p.total, currency: p.currency, ages: `${p.age_min}-${p.age_max}`, who: p.who_line || 'everybody in that age', about_people: p.people || undefined, not_found_at_meta: p.audience?.missing?.length ? p.audience.missing : undefined, where: p.audience?.cities?.length ? p.audience.cities.map((c: { name: string }) => c.name).join(', ') : 'Bangladesh', starts: p.start_at }, notes: r.notes, instruction: 'Tell him this plan in three or four short spoken Bengali lines: which video, what it brings, money a day, days, TOTAL, ages, and any note. Then ask: "এভাবে বানাব? বানানোর পরেও বন্ধ থাকবে।" Call action "yes" only after his clear yes.' };
}
/** what the typed chat shows when no AI can word it */
export function manageAdsLine(r: Rec): string { if (r.full && r.result) return String(r.result); return String(r.question || r.result || ((r.ads as Array<{ say?: string }> | undefined) || []).map((x) => (typeof x === 'string' ? x : x.say)).filter(Boolean).join('\n') || 'এখন করা গেল না।'); }
