/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 19:57 — "ভিডিওটা ROSE দিয়ে সিডিউল দাও… ভবিষ্যতে ভিডিও ফাইল থেকে নিয়ে আপলোড দিতে
 * পারে… যারা বিজনেস নিবে তারা যেন পারে"): SCHEDULE A PAGE VIDEO by chat or voice. Business users + admin.
 *   1. "ডাউনলোডের ROSE ভিডিওটা কাল সকাল ১১টায় MY ROSE BD পেজে সিডিউল দাও"
 *      → ROSE finds the video (PC: Downloads / Desktop / Documents, newest or the name he said; phone app: gallery),
 *        picks the Page (the one he named, else his first), reads the time (default: tomorrow 11:00 AM Dhaka),
 *        ZAYAN writes the caption, and ROSE shows the WHOLE plan. Nothing is posted yet.
 *   2. He says "হ্যাঁ" (within 10 minutes) → the video goes to ROSE storage → Meta's official API (fb-page "reel",
 *      video_reels, video_state SCHEDULED) → ROSE reads it back (reel_list) and reports "সিডিউল হয়েছে, <time>".
 *   "না / বাতিল" drops the plan. "ক্যাপশন: …" replaces the caption before the yes.
 * Meta allows a schedule from 15 minutes to 29 days ahead. Own file; used by App.tsx, clientApi.ts, usePremiumVoice.ts.
 */
import { supabase } from './supabase';
import { pcStep } from './pcAgent';
import { inAndroidApp, phoneVideos, uploadPhoneVideo } from './phoneVideos';

const KEY = 'rose_page_schedule';
const VIDEO = /\.(mp4|mov|m4v|avi|mkv|webm|3gp)$/i;
const BN = '০১২৩৪৫৬৭৮৯';
const toAscii = (s: string) => s.replace(/[০-৯]/g, (c) => String(BN.indexOf(c)));
const bn = (s: string | number) => String(s).replace(/\d/g, (d) => BN[+d]);

type VFile = { name: string; path: string };
type Plan = { at: number; page_id: string; page: string; when: string; video: VFile; caption: string; key?: string };

const ASK = /(সিডিউল|শিডিউল|শিডিউল|schedule|পোস্ট কর|পোস্ট দাও|পোস্ট দিয়ে|আপলোড দাও|আপলোড কর|ছেড়ে দাও|ছাড়ো|ছাইড়া দাও)/i;
const WHAT = /(ভিডিও|ভিডিওটা|রিল|reel|video)/i;

export function isScheduleAsk(text: string): boolean {
  const t = String(text || '');
  // Dec 9 2026 21:34 (owner log: "একটা ভিডিও নতুন একটা গান ছাড়ো" got the "page posting is off" answer): a song /
  // YouTube ask is never a Page video; a bare "ছাড়ো" needs পেজ / ফেসবুক / রিল to mean the Page
  if (/গান|song|ইউটিউব|youtube|ওয়াজ|ওয়াজ|গজল|নাটক|মুভি|সিনেমা/i.test(t)) return false;
  if (!/সিডিউল|শিডিউল|schedule|পোস্ট|আপলোড/i.test(t) && !/পেজ|page|ফেসবুক|facebook|রিল|reel/i.test(t)) return false;
  return ASK.test(t) && WHAT.test(t) && !/কীভাবে|কিভাবে|কেমনে|how to/i.test(t) && !/অ্যাড চালা|বিজ্ঞাপন/.test(t);
}
export function hasPendingSchedule(): boolean {
  const p = load(); return Boolean(p && Date.now() - p.at < 10 * 60e3);
}
function load(): Plan | null { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }
function save(p: Plan | null) { try { p ? localStorage.setItem(KEY, JSON.stringify(p)) : localStorage.removeItem(KEY); } catch { /* ignore */ } }

/** "কাল সকাল ১১টা", "আজ রাত ৮টা ৩০", "৮ ডিসেম্বর বিকাল ৪টা" → ISO time (Dhaka); default tomorrow 11:00 AM */
export function parseWhen(words: string): { iso: string; said: boolean } {
  const t = toAscii(words);
  const now = new Date(Date.now() + 6 * 3600e3); // Dhaka clock as UTC fields
  let y = now.getUTCFullYear(), mo = now.getUTCMonth(), d = now.getUTCDate();
  let said = false;
  if (/পরশু/.test(t)) { d += 2; said = true; }
  else if (/আগামীকাল|কাল|কালকে|tomorrow/i.test(t)) { d += 1; said = true; }
  else if (/আজ|today/i.test(t)) { said = true; }
  const MON: Array<[RegExp, number]> = [[/জানু|jan/i, 0], [/ফেব্রু|feb/i, 1], [/মার্চ|mar/i, 2], [/এপ্রিল|apr/i, 3], [/মে\b|may/i, 4], [/জুন|jun/i, 5], [/জুলাই|jul/i, 6], [/আগস্ট|aug/i, 7], [/সেপ্টে|sep/i, 8], [/অক্টো|oct/i, 9], [/নভে|nov/i, 10], [/ডিসে|dec/i, 11]];
  const dm = t.match(/(\d{1,2})\s*(?:তারিখ)?\s*(জানু|ফেব্রু|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টে|অক্টো|নভে|ডিসে|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i);
  if (dm) { d = Number(dm[1]); mo = MON.find(([re]) => re.test(dm[2]))?.[1] ?? mo; said = true; }
  const hm = t.match(/(\d{1,2})(?:\s*(?:টা|টায়|টার|:|\.)\s*(\d{1,2})?)\s*(?:মিনিট)?/);
  let h = 11, m = 0;
  if (hm && /টা|টায়|:|সকাল|দুপুর|বিকাল|বিকেল|সন্ধ্যা|রাত|am|pm/i.test(t)) {
    h = Number(hm[1]); m = Number(hm[2] || 0); said = true;
    if (/(দুপুর|বিকাল|বিকেল|সন্ধ্যা|রাত|pm)/i.test(t) && h < 12) h += 12;
    if (/রাত/.test(t) && h === 12) h = 24; // রাত ১২টা = midnight
    if (/সাড়ে|সাড়ে/.test(t)) m = 30;
  }
  if (!said && !dm) d += 1; // nothing said: tomorrow 11 AM (his page's suggested time)
  let ms = Date.UTC(y, mo, d, h, m) - 6 * 3600e3;
  // a time without a day that is already gone today → tomorrow
  if (said && !dm && !/আজ|today|কাল|পরশু|tomorrow/i.test(t) && ms < Date.now()) ms += 864e5;
  return { iso: new Date(ms).toISOString(), said };
}
const dhakaLine = (iso: string) => {
  try { return new Date(iso).toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); } catch { return iso; }
};

async function findVideo(words: string): Promise<VFile | { error: string }> {
  const name = (words.match(/([A-Za-z][\w\-]{2,})\s*(?:ভিডিও|video|\.mp4)/i)?.[1] || '').toLowerCase();
  const byName = (l: VFile[]) => (name ? l.find((f) => f.name.toLowerCase().includes(name)) : null) || l[0];
  const fromPhone = /গ্যালারি|gallery|ফোন|মোবাইল/i.test(words);
  if (fromPhone && inAndroidApp()) {
    const r = await phoneVideos();
    if (r.files?.length) return byName(r.files as VFile[]);
    return { error: r.message || 'ফোনের গ্যালারিতে কোনো ভিডিও পাইনি।' };
  }
  const recent = await pcStep('recent_files', {});
  if (!recent) {
    if (inAndroidApp()) { const r = await phoneVideos(); if (r.files?.length) return byName(r.files as VFile[]); }
    return { error: 'পিসিতে ROSE এখন চালু নেই। পিসিতে ROSE খুলুন, অথবা বলুন "গ্যালারির ভিডিও"।' };
  }
  let list = (((recent.result?.files as VFile[]) || []).filter((f) => VIDEO.test(f.name)));
  if (!list.length || (name && !list.some((f) => f.name.toLowerCase().includes(name)))) {
    for (const folder of ['Downloads', 'Desktop', 'Documents', 'Videos']) {
      const l = await pcStep('list_folder', { folder });
      const base = String(l?.result?.folder || '');
      for (const n of ((l?.result?.items as string[]) || [])) if (base && VIDEO.test(n) && !list.some((x) => x.name === n)) list.push({ name: n, path: `${base}\\${n}` });
    }
  }
  if (!list.length) return { error: 'Downloads, Desktop, Documents বা Videos-এ কোনো ভিডিও পাইনি। ভিডিওটা এর কোনো একটায় রাখুন।' };
  return byName(list);
}

/** the video → ROSE storage (PC sends it itself, or the phone app); returns the storage key */
async function uploadVideo(me: string, v: VFile): Promise<{ key: string } | { error: string }> {
  const key = `${me}/reel-${Date.now()}-${v.name.replace(/[^\w.\-]+/g, '_').slice(-80)}`;
  const { data: su, error } = await supabase.storage.from('reel-uploads').createSignedUploadUrl(key);
  if (error || !su?.signedUrl) return { error: 'ভিডিও রাখার লিংক বানানো গেল না, আবার বলুন।' };
  if (v.path.startsWith('phone:')) {
    const r = await uploadPhoneVideo(v.path, su.signedUrl);
    if (!r.ok) return { error: r.message || 'ফোন থেকে ভিডিও পাঠানো গেল না।' };
  } else {
    const r = await pcStep('upload_file', { path: v.path, url: su.signedUrl });
    if (r?.status !== 'done') return { error: r?.text || 'পিসি থেকে ভিডিও পাঠানো গেল না। পিসিতে ROSE চালু আছে তো?' };
  }
  return { key };
}

async function fb(body: Record<string, unknown>): Promise<any> {
  const { data, error } = await supabase.functions.invoke('fb-page', { body });
  if (error) { try { return await (error as any).context?.json?.(); } catch { return { ok: false, message: 'Facebook সার্ভার উত্তর দেয়নি।' }; } }
  return data;
}

/** step 1: make the plan (nothing posted) */
async function makePlan(words: string): Promise<string> {
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id; if (!uid) return 'আগে লগইন করুন।';
  // fb_pages keeps the Page tokens, so the app reads only id + name through my_fb_pages() (Dec 6 2026)
  const { data: pages } = await supabase.rpc('my_fb_pages');
  const list = (pages as Array<{ page_id: string; name: string }>) || [];
  if (!list.length) return 'কোনো Facebook পেজ ROSE-এ যুক্ত নেই। Website Admin › Tracking & Pixels › META BUSINESS & ADS › CONNECT ADS চাপুন, অনুমতির পাতায় পেজটা বাছুন।';
  const plain = (s: string) => s.normalize('NFKD').replace(/[^\p{L}\p{N} ]/gu, '').toLowerCase();
  // Dec 6 2026 20:46 (owner's voice test went to ISLAM BOLCHE without his saying it): the Page is never guessed —
  // his words must name it (English or Bangla), else ROSE asks which one
  const BN_NAME: Array<[RegExp, RegExp]> = [[/রোজ|মাই রোজ|rose/i, /rose/i], [/ইসলাম|islam/i, /islam/i]];
  const named = list.find((p) => plain(p.name).split(' ').some((w) => w.length > 2 && plain(words).includes(w)))
    || BN_NAME.map(([said, nm]) => (said.test(words) ? list.find((p) => nm.test(plain(p.name))) : null)).find(Boolean) || null;
  const page = named || (list.length === 1 ? list[0] : null);
  if (!page) return `কোন পেজে দেব? আপনার পেজ: ${list.map((p) => p.name).join(', ')}। পেজের নাম সহ আবার বলুন, যেমন "ভিডিওটা কাল সকাল ১১টায় ${list[0].name} পেজে সিডিউল দাও"।`;
  const when = parseWhen(words);
  const ms = Date.parse(when.iso);
  if (ms < Date.now() + 16 * 60e3) return `এই সময়টা (${dhakaLine(when.iso)}) খুব কাছে। Facebook-এ কমপক্ষে ১৫ মিনিট পরের সময় দিতে হয়। অন্য সময় বলুন।`;
  if (ms > Date.now() + 29 * 864e5) return 'Facebook ২৯ দিনের বেশি আগে সিডিউল নেয় না। কাছাকাছি একটা দিন বলুন।';
  const v = await findVideo(words);
  if ('error' in v) return v.error;
  // Dec 6 2026 20:42 (owner: "লিখতে পারে না কেন"): the video goes up FIRST, so ZAYAN can watch it before writing
  const up = await uploadVideo(uid, v);
  if ('error' in up) return up.error;
  const brief = `Video file: ${v.name}. Owner's words: ${words.slice(0, 300)}. ` + (/rose/i.test(page.name) ? 'Facts you may use (only if the video matches): ROSE AI — Bangladeshi AI assistant (voice + chat in Bangla); businesses get their own online shop in minutes with orders, courier, fake-order protection (Order Shield), tracking (Google Analytics, Facebook / TikTok Pixel), SEO; first 15 days free; website www.myrosebd.com.' : '');
  const cap = await fb({ action: 'reel_caption', brief, page: page.name, path: up.key });
  const caption = cap?.ok ? String(cap.caption) : `${page.name} 🌹`;
  save({ at: Date.now(), page_id: page.page_id, page: page.name, when: when.iso, video: v, caption, key: up.key });
  return [
    'সিডিউলের প্ল্যান (এখনো কিছু পোস্ট হয়নি):',
    `📄 পেজ: ${page.name}${list.length > 1 ? ` (অন্য পেজ চাইলে নাম বলুন: ${list.filter((p) => p.page_id !== page.page_id).map((p) => p.name).join(', ')})` : ''}`,
    `🎬 ভিডিও: ${v.name}`,
    `⏰ সময়: ${dhakaLine(when.iso)}${when.said ? '' : ' (আপনি সময় বলেননি, পেজের জন্য ভালো সময়টা দিলাম)'}`,
    `✍️ ক্যাপশন (ZAYAN ${cap?.watched ? 'ভিডিওটা দেখে' : 'ফাইলের নাম আর আপনার কথা থেকে'} লিখেছে):\n${caption}`,
    '',
    'ঠিক থাকলে বলুন "হ্যাঁ" — তখন সিডিউল করব। ক্যাপশন বদলাতে লিখুন "ক্যাপশন: …", বাতিল করতে "না"।',
  ].join('\n');
}

/** step 2: his yes → upload + schedule + read back */
async function runPlan(p: Plan): Promise<string> {
  const { data: u } = await supabase.auth.getUser();
  const me = u?.user?.id; if (!me) return 'আগে লগইন করুন।';
  if (Date.parse(p.when) < Date.now() + 16 * 60e3) { save(null); return 'সময়টা এখন ১৫ মিনিটের কম দূরে। নতুন সময় দিয়ে আবার বলুন।'; }
  let key = p.key || '';
  if (!key) { const up = await uploadVideo(me, p.video); if ('error' in up) return up.error; key = up.key; }
  const r = await fb({ action: 'reel', page_id: p.page_id, path: key, caption: p.caption, schedule_at: p.when });
  if (!r?.ok) return `Facebook সিডিউল নেয়নি: ${r?.message || 'কারণ জানায়নি'}`;
  save(null);
  const back = await fb({ action: 'reel_list' });
  const mine = (back?.reels || []).find((x: any) => x.status === 'scheduled' && x.page_name === p.page);
  return `✅ সিডিউল হয়েছে। ${p.page} পেজে "${p.video.name}" যাবে ${dhakaLine(p.when)}।${mine ? ' ROSE মিলিয়ে দেখেছে: Facebook-এ "scheduled" আছে।' : ''}${r.note ? ` ${r.note}` : ''} Meta Business Suite › Planner-এ গেলে ওই দিনে ভিডিওটা দেখা যাবে; সময় বদলাতে বা বাতিল করতে সেখান থেকেই করা যায়।`;
}

/** the whole turn; null = not a schedule talk */
// Dec 7 2026 16:43 (owner): posting / scheduling videos from ROSE is switched OFF everywhere. ROSE only runs ADS on a
// video (an existing Page post or a phone video, built PAUSED, started only after his YES). LOCKED until he asks.
export const PAGE_POSTING_OFF = true;
export async function pageScheduleTurn(text: string): Promise<string | null> {
  const t = String(text || '').trim();
  if (PAGE_POSTING_OFF) {
    save(null);
    return 'ROSE থেকে পেজে ভিডিও পোস্ট বা সিডিউল করা এখন বন্ধ। ভিডিওটা আপনি নিজে Facebook-এ ছাড়ুন। ওই ভিডিও দিয়ে অ্যাড চালাতে চাইলে বলুন "এই ভিডিওতে অ্যাড চালাও" — আমি সব তৈরি করে রাখবো, আপনার "হ্যাঁ" ছাড়া চালু হবে না।';
  }
  const p = load();
  const fresh = p && Date.now() - p.at < 10 * 60e3 ? p : null;
  if (fresh) {
    if (/^(হ্যাঁ|হ্যা|হা|yes|ok|okay|ওকে|ঠিক আছে|দাও|করো|সিডিউল করো)[\s।!,.]*/i.test(t) && t.length < 40) return runPlan(fresh);
    if (/^(না|বাতিল|cancel|থাক)/i.test(t) && t.length < 30) { save(null); return 'ঠিক আছে, সিডিউল বাতিল। কিছু পোস্ট হয়নি।'; }
    const cm = t.match(/^ক্যাপশন\s*[:：]\s*([\s\S]+)/);
    if (cm) {
      // the chat box is one line: line breaks are put back before the list marks and the hashtags (Dec 6 2026)
      let c = cm[1].trim();
      if (!c.includes('\n')) c = c.replace(/\s*(✅|🌹|🎁|👉|📞|💬|🛒|🚚)/gu, '\n$1').replace(/\s+((?:#\S+\s*)+)$/u, '\n\n$1').trim();
      save({ ...fresh, caption: c, at: Date.now() });
      return `ক্যাপশন বদলেছি:\n${c}\n\nএবার "হ্যাঁ" বললে সিডিউল করব।`;
    }
    if ((/[0-9০-৯]\s*(টা|টায়)/.test(t) || /পেজে|সময় বদলাও|অন্য সময়/.test(t)) && t.length < 80 && !isScheduleAsk(t)) return makePlan(`${t} ${fresh.video.name}`);
  }
  // "সিডিউল করা ভিডিওগুলো দেখাও" → the list, read back from ROSE's record of Meta's answers
  if (/(সিডিউল|শিডিউল|schedule)/i.test(t) && /(দেখাও|লিস্ট|list|কোনগুলো|কোন গুলো|কী আছে|কি আছে|ঠিক আছে কিনা|চেক)/i.test(t)) {
    const r = await fb({ action: 'reel_list' });
    const rows = ((r?.reels || []) as any[]).filter((x) => x.status === 'scheduled' && x.schedule_at && Date.parse(x.schedule_at) > Date.now());
    if (!rows.length) return 'ROSE দিয়ে এখন কোনো ভিডিও সিডিউল করা নেই। (হাতে করা সিডিউল দেখতে Meta Business Suite › Planner দেখুন।)';
    return 'সিডিউল করা ভিডিও:\n' + rows.map((x, i) => `${bn(i + 1)}) ${x.page_name} — ${dhakaLine(x.schedule_at)} — "${String(x.caption || '').split('\n')[0].slice(0, 60)}"`).join('\n');
  }
  if (!isScheduleAsk(t)) return null;
  return makePlan(t);
}
