/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 17:32 — "ইউটিউবে ঢোকার পরে বললাম এই গানটা সার্চ করো, বলে হ্যাঁ, কিন্তু করে না"):
 * ROSE remembers which app SHE opened last (YouTube / Instagram / TikTok / Facebook). While he is in it, "এখানে … সার্চ
 * করো / এই গানটা চালাও" without an app name searches IN THAT APP — in text chat, Premium voice and Live voice alike
 * (phone and PC share this file). Forgotten after 30 minutes, after "ফিরে আসো" / phone home, or when another app opens.
 * Own file; phoneActions.ts records it, usePremiumVoice.ts and clientApi.ts use inAppSearch().
 */
type Site = 'youtube' | 'instagram' | 'tiktok' | 'facebook';
let cur: { site: Site; at: number } | null = null;

const APP_OF: Array<[RegExp, Site]> = [
  [/you ?tube|ইউটিউব|ইউটুব|^music$|youtube_next/i, 'youtube'],
  [/insta|ইনস্টা|ইন্সটা/i, 'instagram'],
  [/tik ?tok|টিকটক/i, 'tiktok'],
  [/face ?book|ফেসবুক|^fb|fb_people/i, 'facebook'],
];
const siteOf = (x: string): Site | null => { for (const [re, s] of APP_OF) if (re.test(x)) return s; return null; };

/** called by phoneActions for every phone job ROSE runs */
export function noteAppAction(a: { action: string; app?: string; site?: string }): void {
  if (a.action === 'close_opened' || a.action === 'go_home') { cur = null; return; }
  const s = a.action === 'open_app' ? siteOf(String(a.app || '')) : a.action === 'web_search' ? siteOf(String(a.site || '')) : null;
  if (s) cur = { site: s, at: Date.now() };
  else if (a.action === 'open_app' || a.action === 'call' || /whatsapp|messenger/.test(a.action)) cur = null;
}

export function currentApp(): Site | null {
  if (cur && Date.now() - cur.at > 30 * 60 * 1000) cur = null;
  return cur?.site || null;
}

const SEARCH = /সার্চ|সার্স|খোঁজ|খুঁজ|খুজ|খোজ|search|চালাও|চালাও|চালান|চালিয়ে|ছাড়ো|ছাড়ো|ছাড়|বাজাও|শোনাও|শুনাও|play|প্লে|দেখাও/i;
const OTHER_APP = /গুগল|google|হোয়াটসঅ্যাপ|whatsapp|মেসেঞ্জার|messenger|ম্যাপ|map|কল দাও|ফোন দাও|ফিরে আসো|ব্যাক|বের হও|হোম/i;
const DROP = /^(রোজ|রওজ|rose|এই|ওই|এখানে|ওখানে|এইখানে|একটা|একটি|আমার|আমাকে|জন্য|তো|একটু|প্লিজ|please|গানটা|গানটি|ভিডিওটা|ভিডিওটি|নামে|সার্চ|সার্স|search|করো|কর|করে|দাও|দেও|দিয়ে|খোঁজো|খুঁজো|খুজো|খোজো|খুঁজে|চালাও|চালান|চালিয়ে|ছাড়ো|ছাড়ো|ছাড়|বাজাও|শোনাও|শুনাও|দেখাও|play|প্লে|ইউটিউবে|ইউটিউব|youtube|ইনস্টাগ্রামে|ইনস্টাগ্রাম|instagram|টিকটকে|টিকটক|tiktok|ফেসবুকে|ফেসবুক|facebook)[,।!?]*$/i;

/** his words → a search in the app ROSE opened, or null */
export function inAppSearch(text: string): { action: 'web_search'; site: string; query: string } | null {
  // Dec 9 2026 21:34 (owner log: "YouTube এ একটি ভিডিও গান ছাড়ো নতুন" on the PC became a phone search and nothing
  // played): on the PC app the PC BRAIN (pcRoute → pcBrain) understands these words; this phone shortcut is skipped
  if ((window as unknown as { __TAURI__?: unknown }).__TAURI__) return null;
  const site = currentApp();
  if (!site) return null;
  const t = String(text || '').trim();
  if (!SEARCH.test(t) || OTHER_APP.test(t)) return null;
  const named = siteOf(t);
  const use: Site = named || site;
  let q = t.split(/\s+/).filter((w) => w && !DROP.test(w)).join(' ').replace(/[,।!?]/g, ' ').replace(/\s+/g, ' ').trim();
  if (q.length < 2) return null;
  if (use === 'youtube' && /গান|song/i.test(t) && !/song/i.test(q)) q = `${q} song`;
  return { action: 'web_search', site: use, query: q };
}
