/**
 * 🔒 Dec 20 2026 13:13 (owner MD YOUSUF KHAN OK on news_live_view_demo.png): ROSE NEWS LIVE VIEW — "বিশ্বের খবর বলো"
 * opens the news inside ROSE (NewsLiveView.tsx), the pages scroll while she reads, and she tells each story one by one
 * ONLY from the real page text (rose-news function: BBC World + Al Jazeera; a named topic → Google News headlines).
 * Phone and PC alike. Own file; App.tsx only calls openNewsView() and the panel listens for the event.
 */
import { supabase } from './supabase';
import { premiumChat } from './premium';

export type NewsStory = { title: string; source: string; at: string; link: string; summary: string; paras: string[] };
export type NewsOpen = { q: string; via: 'chat' | 'voice' };

const WORLD = /(বিশ্বের|বিশ্ব|আন্তর্জাতিক|দুনিয়ার|দুনিয়ার|বিদেশের|world|international|global)\s*\S{0,6}\s*(খবর|নিউজ|news|সংবাদ|আপডেট)/i;
const ANY_NEWS = /(খবর|নিউজ|সংবাদ|\bnews\b)/i;
const ASK = /(বলো|বল|দাও|দেও|জানাও|শোনাও|শুনাও|পড়ো|কী|কি|কেমন|দেখাও|খুঁজ|খোঁজ|tell|what|show)/i;
// shop / app words: these "খবর" are not world news (orders, the shop, ROSE's own updates)
const STRONG_ASK = /(বলো|বল|দাও|দেও|জানাও|শোনাও|শুনাও|পড়ো|পড়|দেখাও|খুঁজ|খোঁজ|tell|show|read)/i;
const NEWS_HINT = /(আজকের|সর্বশেষ|লেটেস্ট|তাজা|ব্রেকিং|দেশের|বাংলাদেশের|খেলার|রাজনীতির|latest|today|breaking)/i;
const NOT_NEWS = /অর্ডার|order|দোকান|শপ|shop|ওয়েবসাইট|website|বিক্রি|সেল|পেজের|অ্যাড|বিজ্ঞাপন|রাফি|rafi|এজেন্ট|মিরা|আরিন|জায়ান|নাইরা|কাস্টমার|আপডেট দাও/i;

// 🔒 Dec 27 2026 19:34 (owner): "কি অবস্থা, কোন নিউজ পাইছো কিনা, নতুন আপডেট আছে কিনা" / "আমাদের এআই এর কোন নিউজ" is about OUR work (ourNews.ts), never a
// newspaper search; his whole sentence was searched and a stranger's death was read out to him
const ownTalk = (t: string): boolean => !WORLD.test(t) && !NEWS_HINT.test(t) && /(অবস্থা|পাইছ|পাইস|পেয়েছ|পেয়েছ|আছে কি|আপডেট|আমাদের|আমার|তোমার|তোমাদের|এআই|এ আই|নতুন (কোন|কিছু))/i.test(t);

/** null = not a news ask; '' = world news; text = search that topic */
export function newsAsk(text: string): string | null {
  const t = String(text || '').normalize('NFC').trim();
  if (!t || t.length > 160 || NOT_NEWS.test(t)) return null;
  if (ownTalk(t)) return null; // 🔒 Dec 27 2026 19:34
  if (WORLD.test(t)) return '';
  // 🔒 Dec 22 2026 17:30 (owner: LIVE VIEW popped up while he talked to MIRA, "এই মিরা কী খবর" heard as "এই মার"):
  // "কী খবর / কেমন খবর" is a greeting, not a news ask — it opens only with a real ask word or a news word like আজকের
  if (!STRONG_ASK.test(t) && !NEWS_HINT.test(t)) return null;
  if (ANY_NEWS.test(t) && ASK.test(t)) {
    const topic = t
      .replace(/(আজকের|এখনকার|সর্বশেষ|লেটেস্ট|latest|today'?s?)/gi, '')
      .replace(/(খবর|নিউজ|সংবাদ|news)\S*/gi, '')
      .replace(/(বলো|বল|দাও|দেও|জানাও|শোনাও|শুনাও|পড়ো|দেখাও|খুঁজে|খোঁজো|খুঁজো|তো|একটু|আমাকে|কী|কি|কেমন|নিয়ে|সম্পর্কে|about|tell me|what is|the|please|রোজ)/gi, '')
      .replace(/[?।!.,]/g, ' ').replace(/\s+/g, ' ').trim();
    return topic.length >= 2 ? topic : '';
  }
  return null;
}

export function openNewsView(q: string, via: NewsOpen['via']): void {
  window.dispatchEvent(new CustomEvent<NewsOpen>('rose-news-open', { detail: { q, via } }));
}

async function fetchOnce(q: string): Promise<{ ok: boolean; search: string; stories: NewsStory[]; error?: string }> {
  const { data, error } = await supabase.functions.invoke('rose-news', { body: q ? { q } : { topic: 'world' } });
  if (error || !data?.ok) return { ok: false, search: '', stories: [], error: String(error?.message || data?.error || 'error') };
  return { ok: true, search: String(data.search || ''), stories: (data.stories || []) as NewsStory[] };
}
// 🔒 Dec 22 2026 (owner PC: "এখন খবর আনা গেল না" while the news server answered fine a minute later): one quiet retry,
// and when a heard topic finds nothing (voice can mishear it, e.g. "মার"), today's main news instead of nothing
export async function fetchNews(q: string): Promise<{ ok: boolean; search: string; stories: NewsStory[]; error?: string }> {
  let r = await fetchOnce(q);
  if (!r.ok || !r.stories.length) { await new Promise((ok) => setTimeout(ok, 1200)); r = await fetchOnce(q); }
  if (q && (!r.ok || !r.stories.length)) r = await fetchOnce('');
  return r;
}

/** Bangla telling of ONE story, only from its own text (never adds facts) */
export async function tellStory(s: NewsStory, num: number): Promise<string> {
  const n = String(num).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]); // Bangla digits (owner rule)
  const src = [s.title, s.summary, ...s.paras].filter(Boolean).join('\n').slice(0, 3500);
  const when = s.at ? new Date(s.at) : null;
  const time = when && !isNaN(+when) ? when.toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'long' }) : '';
  const tail = ` (সূত্র: ${s.source}${time ? `, ${time}` : ''})`;
  // only a headline (topic search): she says the headline as it is — nothing to explain, nothing to add
  if (!s.paras.length && !s.summary) return `${n}) ${s.title}${tail}`;
  try {
    const r = await premiumChat([
      { role: 'system', content:
        'You turn ONE news story into spoken Bangla for ROSE. Use ONLY facts written in the text given; never add, guess or update anything, never give an opinion. ' +
        'Keep names, numbers and places exactly. 3-4 short, clear Bangla sentences (standard Bangla), no list, no greeting, no source line (the app adds it).' },
      { role: 'user', content: src },
    ]);
    const said = r.ok ? String(r.text || '').trim() : '';
    if (said) return `${n}) ${said}${tail}`;
  } catch { /* the headline below */ }
  return `${n}) ${s.title}${s.summary ? ` — ${s.summary}` : ''}${tail}`;
}

// his voice grows piece by piece: the LIVE VIEW opens once per ask (not again for the next pieces of the same sentence)
let voiceOpenedAt = 0;
let openedBy = ''; // 🔒 Dec 27 2026 19:34 (owner): the news goes on only until he says something else; five stories ran over his next questions
export function newsFromVoice(text: string): void {
  const t = String(text || '');
  if (/^\s*(থামো|থামাও|থাম|স্টপ|stop)\s*[।!.]?\s*$/i.test(t)) { window.dispatchEvent(new Event('rose-news-stop')); return; }
  if (openedBy && !t.trim().startsWith(openedBy) && t.trim().split(/\s+/).length >= 2 && newsAsk(t) === null && !/(তারপর|পরের|আরও|আরো|আরেকটা|চালিয়ে|next|more)/i.test(t)) { openedBy = ''; voiceOpenedAt = 0; window.dispatchEvent(new Event('rose-news-stop')); return; }
  if (Date.now() - voiceOpenedAt < 20000) return;
  const q = newsAsk(t);
  if (q === null) return;
  voiceOpenedAt = Date.now(); openedBy = t.trim().slice(0, 10);
  openNewsView(q, 'voice');
}

