/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 18:38 — "আমি তো ৭ দিন ধরে অ্যাড চালাই না… যেদিন যে অ্যাড চালাবো ওই অ্যাডটা ধরে
 * বলবে, ২-৩টা চললে ২-৩টাই বলবে, ডেট দিয়ে, আগামীকাল, ১ নম্বর অ্যাড"):
 * ROSE tells EACH ad by itself, with its OWN dates — never "the last 7 days".
 *  - which ads: running, in review, rejected, with a problem, starting soon, or ended in the last 3 days (paused tests
 *    only when he asks "সব অ্যাড")
 *  - numbered by start date (oldest = ১), the same numbers every time, so "১ নম্বর অ্যাড কেমন" works
 *  - each ad: state, start (আজ / গতকাল / আগামীকাল / date), end (আর কত দিন), budget per day, numbers SINCE IT STARTED
 *    and TODAY's numbers (today is left out when the ad started today — then both are the same)
 *  - his question can pick: a number ("১ নম্বর", "দ্বিতীয়"), a name word ("ROSE", "Video1"), or a day
 *    ("আজকের", "গতকালের", "আগামীকালের", "৬ ডিসেম্বরের")
 * Read only. Data: fb-page ads_report (accounts[].ads[].life / today). Own file; used by adsIntent.ts and dailyReview.ts.
 */
import { supabase } from './supabase';

export type AdRow = {
  no: number; id: string; name: string; account: string; currency: string; status: string; budget: number | null;
  start: string | null; end: string | null; rejected: string; issues: string; campaign: string;
  life: any | null; today: any | null;
};

const BN = '০১২৩৪৫৬৭৮৯';
const bn = (x: number, d = 0) => (Number(x) || 0).toLocaleString('en-IN', { maximumFractionDigits: d }).replace(/\d/g, (c) => BN[+c]);
const toAscii = (s: string) => s.replace(/[০-৯]/g, (c) => String(BN.indexOf(c)));
const MONTHS = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
const MONTH_RE: Array<[RegExp, number]> = [[/জানু|jan/i, 0], [/ফেব্রু|feb/i, 1], [/মার্চ|mar/i, 2], [/এপ্রিল|apr/i, 3], [/মে\b|may/i, 4], [/জুন|jun/i, 5], [/জুলাই|jul/i, 6], [/আগস্ট|aug/i, 7], [/সেপ্টে|sep/i, 8], [/অক্টো|oct/i, 9], [/নভে|nov/i, 10], [/ডিসে|dec/i, 11]];

/** Dhaka calendar day number (days since 1970) */
const dayNo = (ms: number) => Math.floor((ms + 6 * 3600e3) / 864e5);
const dhaka = (ms: number) => new Date(ms + 6 * 3600e3);

function dayWord(iso: string | null): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  const diff = dayNo(ms) - dayNo(Date.now());
  const d = dhaka(ms);
  const date = `${bn(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]}`;
  const h = d.getUTCHours(), m = d.getUTCMinutes();
  const time = `${h === 0 ? 'রাত ১২' : h < 12 ? `সকাল ${bn(h)}` : h === 12 ? 'দুপুর ১২' : h < 17 ? `দুপুর ${bn(h - 12)}` : h < 19 ? `বিকাল ${bn(h - 12)}` : `রাত ${bn(h - 12)}`}টা${m ? ` ${bn(m)} মিনিট` : ''}`;
  const word = diff === 0 ? 'আজ' : diff === -1 ? 'গতকাল' : diff === 1 ? 'আগামীকাল' : '';
  return `${word ? `${word} (${date})` : date} ${time}`;
}

const STATUS: Record<string, string> = {
  ACTIVE: 'চলছে', PAUSED: 'বন্ধ', CAMPAIGN_PAUSED: 'বন্ধ', ADSET_PAUSED: 'বন্ধ', PENDING_REVIEW: 'Facebook রিভিউ করছে', IN_PROCESS: 'Facebook রিভিউ করছে',
  DISAPPROVED: 'Facebook বাতিল করেছে', WITH_ISSUES: 'সমস্যা আছে', PENDING_BILLING_INFO: 'পেমেন্ট মেথড লাগবে', PREAPPROVED: 'অনুমোদিত, শুরুর অপেক্ষায়',
};

/** every ad worth telling, numbered by start date; all = also paused / older ones */
export async function loadAdRows(all = false): Promise<{ ok: boolean; message?: string; rows: AdRow[] }> {
  const { data, error } = await supabase.functions.invoke('fb-page', { body: { action: 'ads_report', days: 1 } });
  let r = data as any;
  if (error) { try { r = await (error as any).context?.json?.(); } catch { r = null; } }
  if (!r?.ok) return { ok: false, message: r?.message || 'বিজ্ঞাপনের তথ্য আনা গেল না। Website Admin › Pixels › META BUSINESS & ADS › CONNECT ADS একবার চাপুন।', rows: [] };
  const now = Date.now();
  const rows: AdRow[] = [];
  for (const A of r.accounts || []) {
    for (const a of A.ads || []) {
      const st = String(a.status || '');
      if (/ARCHIVED|DELETED/.test(st)) continue;
      const ended = a.end ? Date.parse(a.end) : 0;
      const live = /ACTIVE|PENDING|IN_PROCESS|DISAPPROVED|WITH_ISSUES|PENDING_BILLING|PREAPPROVED/.test(st);
      const recentEnd = ended && ended < now && now - ended < 3 * 864e5 && Number(a.life?.spend || 0) > 0;
      if (!all && !live && !recentEnd && !Number(a.today?.spend || 0)) continue;
      rows.push({ no: 0, id: a.id, name: a.name, account: A.name, currency: A.currency || '', status: st, budget: a.budget, start: a.start, end: a.end, rejected: a.rejected || '', issues: a.issues || '', campaign: a.campaign || '', life: a.life, today: a.today });
    }
  }
  rows.sort((x, y) => (Date.parse(x.start || '') || 0) - (Date.parse(y.start || '') || 0) || x.name.localeCompare(y.name));
  rows.forEach((x, i) => { x.no = i + 1; });
  return { ok: true, rows };
}

const ORD: Array<[RegExp, number]> = [[/প্রথম|first|১ম/i, 1], [/দ্বিতীয়|second|২য়/i, 2], [/তৃতীয়|third|৩য়/i, 3], [/চতুর্থ|fourth|৪র্থ/i, 4]];

/** which of the ads his words point to (none named = all of them) */
export function pickAds(rows: AdRow[], words: string): AdRow[] {
  const t = toAscii(String(words || ''));
  // a number: "1 নম্বর / 1 নং / 1 no / ad 1"
  const num = t.match(/(\d{1,2})\s*(?:নম্বর|নাম্বার|নং|no\b|number)/i)?.[1] || t.match(/(?:অ্যাড|এড|ad)\s*(?:নম্বর|নং|no\.?)?\s*(\d{1,2})\b/i)?.[1];
  let n = num ? Number(num) : 0;
  if (!n) for (const [re, k] of ORD) if (re.test(t)) { n = k; break; }
  if (n) return rows.filter((x) => x.no === n);
  // a day: আজকের / গতকালের / আগামীকালের / 6 ডিসেম্বর
  let day: number | null = null;
  if (/আগামীকাল|কালকে শুরু|tomorrow/i.test(t)) day = dayNo(Date.now()) + 1;
  else if (/গতকাল|yesterday/i.test(t)) day = dayNo(Date.now()) - 1;
  else if (/আজকের অ্যাড|আজ চালানো|আজ শুরু|আজকে চালাইছি|today'?s ad/i.test(t)) day = dayNo(Date.now());
  else {
    const dm = t.match(/(\d{1,2})\s*(?:তারিখ)?\s*(জানু|ফেব্রু|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টে|অক্টো|নভে|ডিসে|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i);
    if (dm) {
      const mo = MONTH_RE.find(([re]) => re.test(dm[2]))?.[1] ?? 0;
      const y = dhaka(Date.now()).getUTCFullYear();
      day = Math.floor(Date.UTC(y, mo, Number(dm[1])) / 864e5);
    }
  }
  if (day !== null) return rows.filter((x) => x.start && dayNo(Date.parse(x.start)) === day);
  // a name word from the ad's own name (ROSE, IYABD, Video1 …)
  const named = rows.filter((x) => x.name.split(/[\s_\-·]+/).some((w) => w.length >= 3 && !/^(ad|ads|the|video)$/i.test(w) && t.toLowerCase().includes(w.toLowerCase())));
  return named.length ? named : rows;
}

function nums(x: any, cur: string): string {
  if (!x || !(x.spend || x.impressions)) return 'এখনো খরচ হয়নি';
  return `খরচ ${bn(x.spend, 2)} ${cur} · ${bn(x.reach)} জন দেখেছে · ${bn(x.clicks)} ক্লিক (CTR ${bn(x.ctr, 1)}%)` +
    `${x.landing_views ? ` · ${bn(x.landing_views)} জন ওয়েবসাইটে` : ''}${x.messages ? ` · ${bn(x.messages)}টা মেসেজ` : ''}${x.purchases ? ` · ${bn(x.purchases)}টা কেনা` : ''}`;
}

/** one ad, told by itself */
export function adLine(x: AdRow): string {
  const now = Date.now();
  const startMs = x.start ? Date.parse(x.start) : 0;
  const endMs = x.end ? Date.parse(x.end) : 0;
  const notYet = startMs > now;
  const left = endMs > now ? Math.max(0, dayNo(endMs) - dayNo(now)) : -1;
  const ran = startMs && !notYet ? dayNo(now) - dayNo(startMs) + 1 : 0;
  const state = notYet && /ACTIVE/.test(x.status) ? 'শুরুর অপেক্ষায়' : (STATUS[x.status] || x.status);
  const when = [
    x.start ? `${notYet ? 'শুরু হবে' : 'শুরু'} ${dayWord(x.start)}` : '',
    x.end ? `শেষ ${dayWord(x.end)}${left > 0 ? ` (আর ${bn(left)} দিন)` : left === 0 ? ' (আজ শেষ)' : ''}` : 'শেষের তারিখ নেই',
  ].filter(Boolean).join(', ');
  const head = `${bn(x.no)} নম্বর) ${x.name} [${x.account} · ${x.currency}] — ${state}। ${when}${x.budget ? `, দিনে ${bn(x.budget, 2)} ${x.currency}` : ''}।`;
  const startedToday = ran === 1;
  const body = notYet ? '' : startedToday
    ? ` আজই শুরু, এ পর্যন্ত: ${nums(x.today || x.life, x.currency)}।`
    : ` শুরু থেকে (${bn(ran)} দিন): ${nums(x.life, x.currency)}। আজ: ${nums(x.today, x.currency)}।`;
  const why = `${x.rejected ? ` বাতিলের কারণ: ${x.rejected}।` : ''}${x.issues ? ` সমস্যা: ${x.issues}।` : ''}`;
  return `${head}${body}${why}`;
}

/** the whole answer for his ad question */
export async function adsByAdAnswer(words: string): Promise<string> {
  const all = /সব অ্যাড|সবগুলো অ্যাড|all ads|বন্ধ অ্যাড|পুরানো|পুরোনো/i.test(words);
  const r = await loadAdRows(all);
  if (!r.ok) return r.message || '';
  if (!r.rows.length) return 'এখন কোনো অ্যাড চলছে না, রিভিউতেও নেই। গত ৩ দিনে কোনো অ্যাড শেষও হয়নি।';
  const picked = pickAds(r.rows, words);
  if (!picked.length) return `এমন কোনো অ্যাড পাইনি। এখন ${bn(r.rows.length)}টা অ্যাড আছে: ${r.rows.map((x) => `${bn(x.no)}) ${x.name}`).join(', ')}।`;
  const head = picked.length === r.rows.length && picked.length > 1 ? `এখন ${bn(picked.length)}টা অ্যাড:\n` : '';
  return head + picked.map(adLine).join('\n');
}
