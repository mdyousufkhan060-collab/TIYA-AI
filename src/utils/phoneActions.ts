import { heSends, heSendsLine } from '../lib/playSend';
import { mendFbSheet } from '../lib/fbSheet';
import { DispatchStep, PhoneAction, TiyaNativeResult } from '../types/tiya';
import { isVoiceText, stripVoiceTag } from '../lib/voiceTag';
import { tourClose, tourCommand, tourGo, tourOpen, tourPath } from '../lib/roseTour';
import { supabase } from '../lib/supabase';
import { loadSettings } from './storage';
import { currentApp, noteAppAction } from '../lib/currentApp';
import { workNote } from '../lib/workNow'; // 🔒 Dec 27 2026: the phone's work strip in plain words

export const SUPPORTED_PHONE_ACTIONS_META = [
  {
    action: 'open_app',
    label: 'Open App',
    example: '{"action":"open_app","app":"YouTube"}',
    description: 'Launches an installed app on Android (e.g. YouTube, Camera, Settings).',
  },
  {
    action: 'call',
    label: 'Phone Call',
    example: '{"action":"call","contact":"..."}',
    description: 'Places a cellular call. Uses tel: link fallback in browser for phone numbers.',
  },
  {
    action: 'whatsapp_call',
    label: 'WhatsApp Call',
    example: '{"action":"whatsapp_call","contact":"..."}',
    description: 'Starts a WhatsApp voice/video call in the ROSE Android app.',
  },
  {
    action: 'whatsapp_message',
    label: 'WhatsApp Message',
    example: '{"action":"whatsapp_message","contact":"...","text":"..."}',
    description: 'Sends a WhatsApp message. Uses wa.me web link fallback in browser.',
  },
  {
    action: 'messenger_message',
    label: 'Messenger Message',
    example: '{"action":"messenger_message","contact":"...","text":"..."}',
    description: 'Sends a Facebook Messenger message in the ROSE Android app.',
  },
  {
    action: 'messenger_call',
    label: 'Messenger Call',
    example: '{"action":"messenger_call","contact":"..."}',
    description: 'Places a Facebook Messenger call in the ROSE Android app.',
  },
  {
    action: 'web_search',
    label: 'Search / Play',
    example: '{"action":"web_search","site":"youtube","query":"..."}',
    description: 'Searches or plays on Google, YouTube, YouTube Music, Facebook, Instagram, TikTok, Google Maps, directions, flights, hotels or Wikipedia.',
  },
  {
    action: 'close_opened',
    label: 'Close & Come Back',
    example: '{"action":"close_opened"}',
    description: 'Closes the tabs ROSE opened (YouTube, Maps...) and comes back to ROSE.',
  },
  {
    action: 'go_home',
    label: 'Phone Home Screen',
    example: '{"action":"go_home"}',
    description: 'Goes to the phone\'s own home screen (ROSE Android app only).',
  },
] as const;

const SEARCH_SITES: Record<string, { label: string; url: (q: string) => string }> = {
  google: { label: 'Google', url: (q) => `https://www.google.com/search?q=${q}` },
  youtube: { label: 'YouTube', url: (q) => `https://www.youtube.com/results?search_query=${q}` },
  music: { label: 'YouTube Music', url: (q) => `https://music.youtube.com/search?q=${q}` },
  facebook: { label: 'Facebook', url: (q) => `https://www.facebook.com/search/top/?q=${q}` },
  maps: { label: 'Google Maps', url: (q) => `https://www.google.com/maps/search/${q}` },
  wikipedia: { label: 'Wikipedia', url: (q) => `https://bn.wikipedia.org/w/index.php?search=${q}` },
  images: { label: 'Google Images', url: (q) => `https://www.google.com/search?tbm=isch&q=${q}` },
  news: { label: 'Google News', url: (q) => `https://news.google.com/search?q=${q}` },
  youtube_next: { label: 'YouTube', url: (q) => `https://www.youtube.com/results?search_query=${q}` },
  fb_people: { label: 'Facebook', url: (q) => `https://www.facebook.com/search/people/?q=${q}` },
  tiktok: { label: 'TikTok', url: (q) => `https://www.tiktok.com/search?q=${q}` },
  instagram: { label: 'Instagram', url: (q) => `https://www.instagram.com/explore/search/keyword/?q=${q}` },
  messenger: { label: 'Messenger', url: () => 'https://www.messenger.com/' },
  directions: { label: 'Google Maps directions', url: (q) => `https://www.google.com/maps/dir/?api=1&destination=${q}&dir_action=navigate` }, // Dec 5 2026: live turn-by-turn from where he is
  flights: { label: 'Google Flights', url: (q) => `https://www.google.com/travel/flights?q=${q}` },
  hotels: { label: 'Google Hotels', url: (q) => `https://www.google.com/travel/hotels?q=${q}` },
  store: { label: 'ROSE Store Builder', url: (q) => `https://www.myrosebd.com/start?d=${storeDesign(q)}` },
  demo: { label: 'ROSE demo store', url: (q) => `https://www.myrosebd.com/demos/store.html?s=${storeDesign(q)}` },
};

/** Words about what the user sells -> one of the 16 store designs. */
export function storeDesign(q: string): string {
  const t = decodeURIComponent(q || '').toLowerCase();
  if (/tour|travel|holiday|trip|visa|ট্যুর|টুর|ভ্রমণ|ট্রাভেল|ট্রাভেলস|বিদেশ|ভিসা/.test(t)) return 'tour'; // Dec 5 2026
  if (/medic|pharma|ঔষধ|ওষুধ|ফার্মেসি|medicare|herbal|ayurved|আয়ুর্বেদ|আয়ুর্বেদ|হারবাল|ভেষজ/.test(t)) return 'medicare';
  if (/islam|attar|ittar|আতর|তসবি|তাসবি|জায়নামাজ|জায়নামাজ|হিজাব|বোরকা|আবায়া|কুরআন|কোরআন|ইসলামিক|quran|hijab|abaya|prayer mat|noorislamic/.test(t)) return /হিজাব|বোরকা|আবায়া|hijab|abaya/.test(t) ? 'fashionhub' : 'boighor'; // Dec 27 2026: Islamic things are in Boibari
  if (/electrohaat|electronic|\btv\b|television|fridge|refrigerator|air ?condition|washing ?machine|blender|air ?fryer|oven|ইলেকট্রনিক|টিভি|ফ্রিজ|ওয়াশিং|ব্লেন্ডার|এয়ার ?ফ্রায়ার|ওভেন|ইস্ত্রি/.test(t)) return 'electrohaat'; // Dec 27 2026
  if (/pitha|mishti|sweets|jilapi|chocolate|পিঠা|মিষ্টি|জিলাপি|রসমালাই|চকলেট/.test(t)) return 'foodbazaar'; // Dec 27 2026
  if (/luggage|suitcase|\bbags?\b|লাগেজ|ট্রলি|স্কুল ?ব্যাগ|লেডিস ?ব্যাগ/.test(t) && !/paper bag/.test(t)) return 'fashionhub'; // Dec 27 2026
  if (/cake|cupcake|cookie|bakery|gift box|flower|কেক|বেকারি|কুকিজ|ফুল|গিফট|উপহার|cakehouse/.test(t)) return 'cakehouse';
  if (/\bbooks?\b|stationer|notebook|বই|খাতা|কলম|স্টেশনারি|boighor/.test(t)) return 'boighor';
  if (/cosmetic|makeup|beauty|skin|lipstick|perfume|কসমেটিক|মেকআপ|বিউটি|লিপস্টিক|স্কিন|পারফিউম|glowbeauty/.test(t)) return 'glowbeauty';
  if (/mobile|phone|gadget|earbud|selfie|tripod|ring ?light|microphone|সেলফি|ট্রাইপড|মাইক্রোফোন|headphone|smart ?watch|power ?bank|charger|মোবাইল|ফোন|গ্যাজেট|হেডফোন|চার্জার|gadgetzone/.test(t)) return 'gadgetzone';
  if (/thalabati|show ?piece|pottery|terracotta|photo ?frame|শোপিস|মাটির|কলস|ফুলদানি|crockery|dinner ?set|tea ?set|melamine|household|saucer|\bplates?\b|\bmugs?\b|\bjars?\b|\bjugs?\b|\btrays?\b|থালা|বাটি|পিরিচ|প্লেট|মেলামাইন|ক্রোকারিজ|ঘরের জিনিস|(?:^|\s)(?:কাপ|গ্লাস|জগ|জার|ট্রে|মগ)(?:\s|$)/.test(t)) return 'thalabati'; // Dec 26 2026 (owner)
  if (/sticker|label|packag|paper bag|print|স্টিকার|লেবেল|প্যাকেজিং|ব্যাগ প্রিন্ট|প্রিন্টিং|printpack/.test(t)) return 'printpack';
  if (/laptop|computer|\bpc\b|monitor|processor|keyboard|ল্যাপটপ|কম্পিউটার|মনিটর|প্রসেসর|bytebuild/.test(t)) return 'bytebuild'; // Dec 27 2026
  if (/watch|sunglass|locket|\brings?\b|ঘড়ি|সানগ্লাস|আংটি|লকেট|dapperclub/.test(t)) return 'dapperclub'; // Dec 27 2026
  if (/machine|inverter|factory|bearing|মেশিন|কারখানা|ইনভার্টার|powertech/.test(t)) return 'powertech'; // Dec 27 2026
  if (/furnit|sofa|bed|table|chair|ফার্নিচার|আসবাব|homenest/.test(t)) return 'homenest';
  if (/food|restaurant|burger|pizza|biryani|খাবার|রেস্টুরেন্ট|বিরিয়ানি|foodbazaar/.test(t)) return 'foodbazaar';
  if (/grocer|rice|oil|vegetable|fish|meat|বাজার|মুদি|চাল|তেল|সবজি|মাছ|sotadari/.test(t)) return 'sotadari';
  if (/fashion|cloth|dress|shirt|saree|panjabi|shoe|জামা|কাপড়|শাড়ি|পাঞ্জাবি|জুতা|ফ্যাশন|fashionhub/.test(t)) return 'fashionhub';
  return 'fashionhub'; // every shop takes every kind of product (Dec 27 2026)
}

/* Tabs / windows ROSE opened, so "বন্ধ করো" can close them again. */
const openedWindows: Window[] = [];

export function openTracked(url: string): boolean {
  // LOCKED (owner, Nov 29 2026 8:25 AM): inside the ROSE Android app a pop-up window is blocked (nothing opened).
  // A normal page change to another site is caught by the app and opened in the phone's browser, and ROSE stays put.
  try {
    const host = new URL(url).hostname.toLowerCase();
    const stays = /^(www\.)?myrosebd\.com$|\.supabase\.co$|^tiya-ai\.vercel\.app$/.test(host);
    if (typeof window !== 'undefined' && (window as unknown as { TiyaNative?: unknown }).TiyaNative && /^https?:$/.test(new URL(url).protocol) && !stays) {
      window.location.href = url;
      return true;
    }
  } catch {
    /* not a full link: the old way below */
  }
  try {
    const w = window.open(url, '_blank');
    if (w) {
      openedWindows.push(w);
      return true;
    }
  } catch {
    /* blocked */
  }
  return false;
}

export function closeOpenedWindows(): number {
  let n = 0;
  while (openedWindows.length) {
    const w = openedWindows.pop();
    try {
      if (w && !w.closed) {
        w.close();
        n++;
      }
    } catch {
      /* ignore */
    }
  }
  try {
    window.focus();
  } catch {
    /* ignore */
  }
  return n;
}

export function normalizeSearchSite(site: unknown): string {
  const s = String(site || '').toLowerCase();
  if (/direction|route|navigat|যাব|যাওয়া|দিকনির্দেশ|রাস্তা দেখাও/.test(s)) return 'directions';
  if (/flight|plane|air|টিকেট|টিকিট|বিমান|ফ্লাইট/.test(s)) return 'flights';
  if (/hotel|হোটেল|resort/.test(s)) return 'hotels';
  // NEW (Nov 30, owner): next video, a Facebook person, TikTok, Messenger search
  if (/youtube_next|next|another|related|আরেকটা|অন্য গান|পরের/.test(s)) return 'youtube_next';
  if (/fb_people|people|person|profile|প্রোফাইল/.test(s)) return 'fb_people';
  if (/tik ?tok|টিকটক/.test(s)) return 'tiktok';
  if (/insta|ইনস্টা|ইন্সটা/.test(s)) return 'instagram';
  if (/messenger|মেসেঞ্জার/.test(s)) return 'messenger';
  if (/music|gaan|গান|song|spotify/.test(s)) return 'music';
  if (/you ?tube|ইউটিউব|ytb|yt/.test(s)) return 'youtube';
  if (/face ?book|ফেসবুক|fb/.test(s)) return 'facebook';
  if (/map|ম্যাপ|location|রাস্তা/.test(s)) return 'maps';
  if (/wiki/.test(s)) return 'wikipedia';
  if (/image|photo|ছবি/.test(s)) return 'images';
  if (/news|খবর/.test(s)) return 'news';
  if (/demo|ডেমো/.test(s)) return 'demo';
  if (/store|shop|website|দোকান|ওয়েবসাইট|start/.test(s)) return 'store';
  return 'google';
}

const APP_WEB_URLS: Array<[RegExp, string]> = [
  [/myrosebd|rose ?(web|site)|রোজের? ?(ওয়েব|সাইট)|তোমার ওয়েবসাইট/i, 'https://www.myrosebd.com/'],
  [/you ?tube|ইউটিউব/i, 'https://www.youtube.com/'],
  [/music|গান/i, 'https://music.youtube.com/'],
  [/face ?book|ফেসবুক/i, 'https://www.facebook.com/'],
  [/messenger|মেসেঞ্জার/i, 'https://www.messenger.com/'],
  [/whats ?app|হোয়াটস/i, 'https://web.whatsapp.com/'],
  [/gmail|জিমেইল|mail/i, 'https://mail.google.com/'],
  [/map|ম্যাপ/i, 'https://www.google.com/maps'],
  [/chrome|google|গুগল|browser|ব্রাউজার/i, 'https://www.google.com/'],
  [/insta/i, 'https://www.instagram.com/'],
  [/tik ?tok|টিকটক/i, 'https://www.tiktok.com/'],
];

/**
 * ROSE's own phone steps (reading the screen, tapping, replying to comments, gallery videos…) are not apps to open:
 * the chat shows them as one small card with a plain title, without an extra "… খোলা হচ্ছে" bubble.
 */
const STEP_TITLES: Array<[RegExp, string]> = [
  [/^screen items|^see screen|^look at screen|^read screen/i, 'Reading the screen'],
  [/^tap item|^tap |^press /i, 'Tap'],
  [/^scroll/i, 'Scroll'],
  [/^go back|^back$/i, 'Back'],
  [/^reply (to )?(all )?comment/i, 'Reply to comments'],
  [/^(check|read|show) (new )?comments?|^open (my )?(latest|first|newest)/i, 'Comments'],
  [/^(list|show|count) (gallery )?videos|^gallery videos/i, 'Gallery videos'],
  [/^(prepare|describe|check) video/i, 'Video words'],
  [/^video words/i, 'Video words'],
  [/^publish video/i, 'Publish video'],
  [/^delete videos/i, 'Delete videos'],
  [/^(read|new|latest) (messages|notifications)|^check (whatsapp|messenger|imo|telegram)/i, 'Messages'],
  [/^open (whatsapp |messenger |imo |telegram |sms )?chat/i, 'Open chat'],
  [/^reply (to )?|^sms (to )?/i, 'Send message'],
  [/^(end|cut|hang up)/i, 'End call'],
];
export function phoneStepTitle(action: PhoneAction): string | null {
  if (action.action !== 'open_app') return null;
  const hit = STEP_TITLES.find(([re]) => re.test(action.app.trim()));
  return hit ? hit[1] : null;
}

export function requiresConfirmation(action: PhoneAction): boolean {
  if (heSends(action)) return false; // 🔒 Dec 30 2026: Google Play app, he presses Send himself (playSend.ts)
  return (
    action.action === 'call' ||
    action.action === 'whatsapp_call' ||
    action.action === 'whatsapp_message' ||
    action.action === 'messenger_message' ||
    action.action === 'messenger_call' ||
    action.action === 'courier_dispatch' ||
    // 🔒 Dec 12 2026 — ROSE 48: a comment on a friend's post goes only after his yes
    (action.action === 'open_app' && /^comment friend /i.test(action.app))
  );
}

const COURIER_LABEL: Record<string, string> = {
  steadfast: 'Steadfast', pathao: 'Pathao', redx: 'RedX', paperfly: 'Paperfly', sundarban: 'Sundarban',
  ecourier: 'eCourier', sa_paribahan: 'SA Paribahan', own: 'Own delivery',
};
export function courierLabel(c: string): string {
  const k = String(c || '').toLowerCase();
  return COURIER_LABEL[k] || c;
}

/** "steadfast: #1023,#1024; pathao: 3; redx: rest" → steps */
export function parseDispatchPlan(text: string): DispatchStep[] {
  const steps: DispatchStep[] = [];
  for (const part of toLatinDigits(String(text || '')).split(/[;\n|]+/)) {
    const m = part.match(/^\s*([^:=]+?)\s*[:=]\s*(.+)$/);
    if (!m) {
      const only = part.trim();
      if (only) steps.push({ courier: only.toLowerCase(), rest: true });
      continue;
    }
    const courier = m[1].trim().toLowerCase();
    const spec = m[2].trim().toLowerCase();
    const ids = Array.from(spec.matchAll(/#\s*(\d{1,9})/g)).map((x) => Number(x[1]));
    if (ids.length) steps.push({ courier, orders: ids });
    else if (/^(all|rest|baki|বাকি|সব)/.test(spec)) steps.push({ courier, rest: true });
    else if (/^\d{1,4}$/.test(spec)) steps.push({ courier, count: Number(spec) });
    else steps.push({ courier, rest: true });
  }
  return steps.filter((s) => s.courier).slice(0, 10);
}

export function describeDispatch(plan: DispatchStep[]): string {
  return plan
    .map((s) => {
      const who = courierLabel(s.courier);
      if (s.orders?.length) return `${s.orders.map((n) => `#${n}`).join(', ')} → ${who}`;
      if (s.count) return `${s.count}টা পার্সেল → ${who}`;
      return `${plan.length > 1 ? 'বাকি সব' : 'সব'} পার্সেল → ${who}`;
    })
    .join(' · ');
}

export function getConfirmationPromptText(action: PhoneAction): string {
  if (heSends(action)) return heSendsLine(action);
  switch (action.action) {
    case 'call':
      return `${action.contact}-কে সাধারণ কল দেবো?`;
    case 'whatsapp_call':
      return `${action.contact}-কে হোয়াটসঅ্যাপে ${action.video ? 'ভিডিও ' : ''}কল দেবো?`;
    case 'messenger_call':
      return `${action.contact}-কে মেসেঞ্জারে কল দেবো?`;
    case 'whatsapp_message':
      return `${action.contact}-কে হোয়াটসঅ্যাপে "${action.text}" পাঠাবো?`;
    case 'messenger_message':
      return `${action.contact}-কে মেসেঞ্জারে "${action.text}" পাঠাবো?`;
    case 'open_app':
      if (/^comment friend /i.test(action.app)) { const m = action.app.match(/^comment friend ([^:]+):\s*(.+)$/i); if (m) return `${m[1].trim()}-এর পোস্টে "${m[2].trim()}" কমেন্ট করবো?`; }
      return `${action.app} খোলা হচ্ছে…`;
    case 'courier_dispatch':
      return `${describeDispatch(action.plan)}। পাঠিয়ে দেবো?`;
    case 'parcels_email':
      return 'পার্সেলের তালিকা ইমেইলে পাঠানো হচ্ছে…';
    case 'camera':
      return action.on ? 'ক্যামেরা চালু হচ্ছে…' : 'ক্যামেরা বন্ধ হচ্ছে…';
    case 'close_opened':
      return 'ROSE-এ ফিরে আসছি…';
    case 'go_home':
      return 'ফোনের হোম স্ক্রিনে যাচ্ছি…';
    case 'end_call':
      return 'কল কাটছি…';
    case 'web_search': {
      const site = SEARCH_SITES[normalizeSearchSite(action.site)];
      return `${site.label}-এ "${action.query}" খোলা হচ্ছে…`;
    }
  }
}

/** "18:00", "6:00 PM", "৬টা সন্ধ্যা", "সাড়ে ৭টা সকাল" → "HH:MM" (24 h), or null */
export function alarmTime(raw: string): string | null {
  const t = raw.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).toLowerCase();
  const m = t.match(/(\d{1,2})(?:\s*[:.]\s*(\d{2}))?/);
  if (!m) return null;
  let h = Number(m[1]); let mi = m[2] ? Number(m[2]) : 0;
  if (/সাড়ে|সাড়ে/.test(t) && !m[2]) mi = 30;
  if (/পৌনে/.test(t) && !m[2]) { h -= 1; mi = 45; }
  if (/সোয়া|সওয়া/.test(t) && !m[2]) mi = 15;
  const pm = /\bpm\b|বিকাল|বিকেল|সন্ধ্যা|সন্ধা|রাত/.test(t) || (/দুপুর/.test(t) && h < 12 && h !== 12 && h <= 4);
  const am = /\bam\b|সকাল|ভোর/.test(t);
  if (pm && h < 12 && !(/রাত/.test(t) && h <= 3)) h += 12;
  if (am && h === 12) h = 0;
  if (h > 23 || mi > 59 || h < 0) return null;
  return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
}

export function validatePhoneAction(raw: unknown): PhoneAction | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const actionType = obj.action;
  if (typeof actionType !== 'string') return null;

  // 🔒 Dec 12 2026 (owner phone: "সন্ধ্যা ছয়টায় একটা এলার্ম সেট করে দাও" → she said "দিচ্ছি", then "ঠিক বুঝিনি" and no alarm):
  // the model asked for an alarm action the app did not know. Alarms now map to the phone app's own alarm (RosePhoneExtras).
  if (/^(set_alarm|alarm|set alarm|cancel_alarm|stop_alarm|show_alarms)$/i.test(actionType.trim())) {
    const kind = actionType.toLowerCase().replace(' ', '_');
    if (kind === 'stop_alarm') return { action: 'open_app', app: 'stop alarm' };
    if (kind === 'show_alarms') return { action: 'open_app', app: 'show alarms' };
    const hm = alarmTime(String(obj.time || obj.text || obj.app || obj.query || ''));
    if (!hm) return null;
    const label = kind === 'cancel_alarm' ? '' : String(obj.text || '').replace(/\d{1,2}[:.]\d{2}|\b(am|pm)\b/gi, '').trim().slice(0, 40);
    return { action: 'open_app', app: `${kind === 'cancel_alarm' ? 'cancel' : 'set'} alarm ${hm}${label ? ` ${label}` : ''}` };
  }
  switch (actionType) {
    case 'open_app':
      if (typeof obj.app === 'string' && /^(camera|ক্যামেরা|ক্যামেরা)$/i.test(obj.app.trim())) {
        return { action: 'camera', on: true };
      }
      if (typeof obj.app === 'string' && obj.app.trim()) {
        return { action: 'open_app', app: obj.app.trim() };
      }
      return null;
    case 'call':
      if (typeof obj.contact === 'string' && obj.contact.trim()) {
        return { action: 'call', contact: obj.contact.trim() };
      }
      return null;
    case 'whatsapp_call':
    case 'whatsapp_video_call':
      if (typeof obj.contact === 'string' && obj.contact.trim()) {
        const video = actionType === 'whatsapp_video_call' || obj.video === true || /video|ভিডিও/i.test(String(obj.text || ''));
        return video ? { action: 'whatsapp_call', contact: obj.contact.trim(), video: true } : { action: 'whatsapp_call', contact: obj.contact.trim() };
      }
      return null;
    case 'whatsapp_message':
      // no text = he only wants that person's chat open (never an empty message to confirm)
      if (typeof obj.contact === 'string' && obj.contact.trim() && !(typeof obj.text === 'string' && obj.text.trim())) {
        return { action: 'open_app', app: `open whatsapp chat ${obj.contact.trim()}` };
      }
      if (
        typeof obj.contact === 'string' &&
        obj.contact.trim() &&
        typeof obj.text === 'string'
      ) {
        return {
          action: 'whatsapp_message',
          contact: obj.contact.trim(),
          text: obj.text.trim(),
        };
      }
      return null;
    case 'messenger_message':
      if (
        typeof obj.contact === 'string' &&
        obj.contact.trim() &&
        typeof obj.text === 'string'
      ) {
        return {
          action: 'messenger_message',
          contact: obj.contact.trim(),
          text: obj.text.trim(),
        };
      }
      return null;
    case 'messenger_call':
      if (typeof obj.contact === 'string' && obj.contact.trim()) {
        return { action: 'messenger_call', contact: obj.contact.trim() };
      }
      return null;
    case 'close_opened':
    case 'close_app':
    case 'rose_home':
      return { action: 'close_opened' };
    case 'go_home':
    case 'phone_home':
      return { action: 'go_home' };
    case 'end_call':
    case 'hang_up':
      return { action: 'end_call' };
    case 'courier_dispatch':
    case 'send_parcels': {
      const text = typeof obj.text === 'string' ? obj.text : typeof obj.query === 'string' ? obj.query : '';
      const plan = parseDispatchPlan(text || (typeof obj.app === 'string' ? `${obj.app}: rest` : ''));
      return plan.length ? { action: 'courier_dispatch', plan } : null;
    }
    case 'parcels_email':
    case 'email_parcels':
      return { action: 'parcels_email' };
    case 'camera':
    case 'camera_on':
    case 'camera_off': {
      const t = `${actionType} ${typeof obj.text === 'string' ? obj.text : ''} ${typeof obj.query === 'string' ? obj.query : ''}`.toLowerCase();
      return { action: 'camera', on: !/(off|close|stop|বন্ধ|অফ)/.test(t) };
    }
    case 'web_search': {
      const query = typeof obj.query === 'string' ? obj.query.trim() : typeof obj.text === 'string' ? obj.text.trim() : '';
      if (!query) return null;
      return { action: 'web_search', site: normalizeSearchSite(obj.site ?? obj.app), query };
    }
    default:
      return null;
  }
}

/** Dec 5 2026 18:25 (owner): a line where the AI WROTE a tool call ("trigger_phone_action whats_app phone=…") is never shown or said */
const TOOL_LINE = /^[ \t`*]*(?:trigger_phone_action|pc_control|pc_task|phone_task|navigate_app|shop_control|save_item|brain_recall|brain_remember|get_latest_motivation|default_api\.[a-z_]+)\b[^\n]*(?:\n|$)/gim;
export function stripToolLines(text: string): string {
  return String(text || '').replace(TOOL_LINE, '').trim();
}

export function extractActionFromText(text: string): {
  cleanText: string;
  action: PhoneAction | null;
} {
  text = stripToolLines(text);
  // Detect JSON action blocks in text such as ```json {"action":"call",...} ``` or inline {"action":...}
  const fencedRegex = /```(?:json)?\s*(\{[\s\S]*?"action"\s*:[\s\S]*?\})\s*```/i;
  const fencedMatch = text.match(fencedRegex);
  if (fencedMatch) {
    try {
      const parsed = JSON.parse(fencedMatch[1]);
      const valid = validatePhoneAction(parsed);
      if (valid) {
        return {
          cleanText: text.replace(fencedRegex, '').trim(),
          action: valid,
        };
      }
    } catch {
      // ignore invalid json
    }
  }

  // { "action": "open_app", ... } with or without spaces (models write it both ways)
  const inlineRegex = /(\{\s*"action"\s*:\s*"[a-z_]+"[^}]*\})/i;
  const inlineMatch = text.match(inlineRegex);
  if (inlineMatch) {
    try {
      const parsed = JSON.parse(inlineMatch[1]);
      const valid = validatePhoneAction(parsed);
      if (valid) {
        return {
          cleanText: text.replace(inlineRegex, '').trim(),
          action: valid,
        };
      }
    } catch {
      // ignore invalid json
    }
  }

  return { cleanText: text, action: null };
}

/** Bengali digits (০১২…৯) -> 0-9, so "০১৬৭…" works as a phone number. */
export function toLatinDigits(text: string): string {
  return String(text || '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
}

export function normalizePhoneDigits(contact: string): string | null {
  let stripped = toLatinDigits(contact).replace(/[\s\-().]/g, '');
  // Bangladesh mobile 01XXXXXXXXX -> +8801XXXXXXXXX (WhatsApp needs the country code)
  if (/^01\d{9}$/.test(stripped)) stripped = `+88${stripped}`;
  if (/^\+?\d{6,15}$/.test(stripped)) {
    return stripped;
  }
  return null;
}

export interface ActionExecutionResult {
  success: boolean;
  via: 'android_native' | 'web_fallback' | 'unsupported';
  messageBn: string;
  fallbackUrl?: string;
}

export function buildWebFallback(action: PhoneAction): ActionExecutionResult {
  if (action.action === 'call') {
    const digits = normalizePhoneDigits(action.contact);
    if (digits) {
      return {
        success: true,
        via: 'web_fallback',
        fallbackUrl: `tel:${digits}`,
        messageBn: `${action.contact} নম্বরে কল করার জন্য ডায়ালার খোলা হচ্ছে।`,
      };
    }
    return {
      success: false,
      via: 'unsupported',
      messageBn:
        'ব্রাউজার থেকে নাম দিয়ে সরাসরি কল দেওয়া যায় না—এটি ROSE Android অ্যাপে কাজ করে। নম্বর বললে কল লিংক খুলতে পারি।',
    };
  }

  if (action.action === 'whatsapp_message') {
    const digits = normalizePhoneDigits(action.contact);
    const encodedText = encodeURIComponent(action.text);
    const waUrl = digits
      ? `https://wa.me/${digits.replace(/^\+/, '')}?text=${encodedText}`
      : `https://wa.me/?text=${encodedText}`;

    return {
      success: true,
      via: 'web_fallback',
      fallbackUrl: waUrl,
      messageBn: digits
        ? `${action.contact}-এর জন্য হোয়াটসঅ্যাপ চ্যাট লিংক তৈরি করা হয়েছে। পাঠাতে লিংকটি ওপেন করুন।`
        : `ব্রাউজারে সরাসরি কনট্যাক্ট খুঁজে পাঠানো যায় না—এটি ROSE Android অ্যাপে কাজ করে। তবে মেসেজসহ WhatsApp লিংক নিচে দেওয়া হলো।`,
    };
  }

  if (action.action === 'close_opened') {
    const n = closeOpenedWindows();
    return {
      success: true,
      via: 'web_fallback',
      messageBn: n > 0 ? `${n}টা ট্যাব বন্ধ করে ROSE-এ ফিরে এসেছি।` : 'ROSE-এ ফিরে এসেছি। অন্য অ্যাপ নিজে বন্ধ করতে হলে ROSE Android অ্যাপ লাগবে।',
    };
  }

  if (action.action === 'go_home') {
    return { success: false, via: 'unsupported', messageBn: 'ফোনের হোম স্ক্রিনে যাওয়া শুধু ROSE Android অ্যাপ থেকে হয়।' };
  }

  if (action.action === 'web_search') {
    const site = SEARCH_SITES[normalizeSearchSite(action.site)];
    return {
      success: true,
      via: 'web_fallback',
      fallbackUrl: site.url(encodeURIComponent(action.query)),
      messageBn: `${site.label}-এ "${action.query}" খোলা হচ্ছে।`,
    };
  }

  if (action.action === 'open_app') {
    const hit = APP_WEB_URLS.find(([re]) => re.test(action.app));
    if (hit) {
      return { success: true, via: 'web_fallback', fallbackUrl: hit[1], messageBn: `${action.app} খোলা হচ্ছে।` };
    }
  }

  if (action.action === 'messenger_message') {
    try {
      void navigator.clipboard?.writeText(action.text);
    } catch {
      /* ignore */
    }
    return {
      success: true,
      via: 'web_fallback',
      fallbackUrl: 'https://www.messenger.com/',
      messageBn: `Messenger খোলা হচ্ছে। মেসেজটা কপি করা আছে, ${action.contact}-এর চ্যাটে গিয়ে Paste করে পাঠান।`,
    };
  }

  return {
    success: false,
    via: 'unsupported',
    messageBn: 'এই কাজটি কেবল ROSE Android অ্যাপে কাজ করে। ব্রাউজার থেকে এটি সরাসরি চালানো সম্ভব নয়।',
  };
}

type NativeBridge = { run: (json: string) => Promise<string | TiyaNativeResult> | string | TiyaNativeResult };

/** One call into the Android app (async with a request id), answer parsed */
async function nativeCall(bridge: NativeBridge, payload: Record<string, unknown>, ms = 30000): Promise<any> {
  const rid = Math.random().toString(36).slice(2);
  let raw = await bridge.run(JSON.stringify({ ...payload, async: true, rid }));
  if (typeof raw === 'string' && /"pending"\s*:\s*true/.test(raw)) raw = await waitNativeResult(rid, ms);
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return { success: false, message: raw };
  }
}

// the video ROSE prepared last (gallery number + the words she wrote), used when he says to publish
let videoPack: { index: number; title: string; description: string; caption: string; hashtags: string[] } | null = null;

const PLATFORMS: Array<[RegExp, string]> = [
  [/youtube|ইউটিউব/i, 'youtube'],
  [/facebook|fb|ফেসবুক/i, 'facebook'],
  [/tiktok|tik tok|টিকটক/i, 'tiktok'],
  [/instagram|insta|ইনস্টাগ্রাম/i, 'instagram'],
];

/** Gallery videos -> words -> YouTube / Facebook / TikTok / Instagram (ROSE Android app) */
async function videoCommand(app: string, bridge: NativeBridge): Promise<ActionExecutionResult | null> {
  const a = app.trim();
  const del = a.match(/^delete videos\s*(except|keep|all except)?\s*([\d,\s]+|all)$/i);
  if (del) {
    const keep = Boolean(del[1]);
    const numbers = /all/i.test(del[2]) ? [] : (del[2].match(/\d+/g) || []).map(Number);
    if (!keep && !numbers.length) return { success: false, via: 'android_native', messageBn: 'কোন নম্বরের ভিডিও মুছবো বলুন।' };
    const r = await nativeCall(bridge, { action: 'delete_videos', numbers, keep: keep || /all/i.test(del[2]) }, 30000);
    return { success: Boolean(r?.success), via: 'android_native', messageBn: String(r?.message || 'ভিডিও মোছা গেল না।') };
  }
  if (/^(list|show|count) (gallery )?videos|^gallery videos/i.test(a)) {
    const r = await nativeCall(bridge, { action: 'list_videos', full: /full|all|details|সব/i.test(a) });
    return { success: Boolean(r?.success), via: 'android_native', messageBn: String(r?.message || 'ভিডিওর তালিকা পাওয়া যায়নি।') };
  }
  const prep = a.match(/^(prepare|describe|check) video (\d+)\s*(?::\s*(.*))?$/i);
  if (prep) {
    const index = Number(prep[2]);
    const d = await nativeCall(bridge, { action: 'video_data', index }, 60000);
    if (!d?.success) return { success: false, via: 'android_native', messageBn: String(d?.message || 'ভিডিওটা পড়া গেল না।') };
    let j: any = null;
    try {
      const s = loadSettings();
      const res = await fetch('/api/video-describe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-gemini-api-key': s.apiKey?.trim() || '' },
        body: JSON.stringify({ video: d.video, mime: d.mime, frames: d.frames, seconds: d.seconds, hint: prep[3] || '' }),
      });
      j = await res.json();
    } catch {
      j = null;
    }
    // LOCKED (owner, Nov 29 5:00 PM): ZAYAN — no own Gemini key (ROSE Premium / admin): the video is understood on the
    // ROSE server (edge function rose-vision) with the admin's keys. Words are made for the widest public reach.
    if (!j?.ok) {
      try {
        const prompt =
          `This is the owner's own ${d.video ? 'video' : 'video, shown as pictures taken from it'} (${d.seconds || '?'} seconds). ${prep[3] ? `The owner says: ${prep[3]}. ` : ''}` +
          'Describe in one Bengali line what happens and what is said. Then write ready-to-post words in Bengali (keep brand or English words as they are) made to reach as many people as possible: ' +
          'a strong first-line hook, short and clear, 1-2 fitting emojis, a soft call to like/share/follow. youtube: title under 60 characters, main keyword first, and a description whose first 2 lines carry the keywords. ' +
          'facebook (posted as a Reel) / tiktok / instagram: one caption with the hook. 5-8 fitting, popular hashtags (Bangla and English). Never promise views, never mislead. ' +
          'Return ONLY JSON: {"summary":"...","title":"...","description":"...","caption":"...","hashtags":["#..."]}';
        const { data: v } = await supabase.functions.invoke('rose-vision', { body: { video: d.video, mime: d.mime, frames: d.frames, prompt } });
        const m = String((v as { text?: string } | null)?.text || '').match(/\{[\s\S]*\}/);
        const jj = m ? JSON.parse(m[0]) : null;
        if (jj && (jj.title || jj.caption)) j = { ok: true, ...jj };
        else if ((v as { message?: string } | null)?.message) j = { ok: false, detail: (v as { message?: string }).message };
      } catch {
        /* keep the first answer */
      }
    }
    if (!j?.ok) return { success: false, via: 'android_native', messageBn: String(j?.detail || j?.error || 'ভিডিওটা বুঝতে পারলাম না। ভিডিওতে কী আছে মুখে বলে দিন।') };
    const hashtags: string[] = Array.isArray(j.hashtags) ? j.hashtags.map(String).slice(0, 8) : [];
    videoPack = { index, title: String(j.title || ''), description: String(j.description || j.caption || ''), caption: String(j.caption || j.description || ''), hashtags };
    return {
      success: true,
      via: 'android_native',
      messageBn:
        `জায়ান ভিডিও ${index} দেখে কাজ শেষ করেছে: ${j.summary || ''}\nTitle: ${videoPack.title}\nCaption: ${videoPack.caption}\nHashtags: ${hashtags.join(' ')}`,
    };
  }
  const edit = a.match(/^video words:\s*(.*?)\s*\|\|\s*(.*)$/i);
  if (edit) {
    if (!videoPack) return { success: false, via: 'android_native', messageBn: 'আগে কোন ভিডিও সেটা প্রস্তুত করতে হবে।' };
    if (edit[1]) videoPack.title = edit[1];
    if (edit[2]) videoPack.caption = videoPack.description = edit[2];
    return { success: true, via: 'android_native', messageBn: `ঠিক আছে। Title: ${videoPack.title}\nCaption: ${videoPack.caption}` };
  }
  // LOCKED (Nov 29 5:00 PM): " ai" at the end = he said it is an AI-made video → Facebook's AI label is switched on
  const aiMade = /\s+(ai|ai video|ai-made)\s*$/i.test(a);
  const pub = a.replace(/\s+(ai|ai video|ai-made)\s*$/i, '').match(/^publish video (\d+) (?:to|on) (.+?)(?:\s+(?:schedule|at)\s+(\d{4}-\d{2}-\d{2} \d{1,2}:\d{2}))?$/i);
  if (pub) {
    const index = Number(pub[1]);
    if (!videoPack || videoPack.index !== index) return { success: false, via: 'android_native', messageBn: `আগে ${index} নম্বর ভিডিওটা দেখে লেখা বানাতে হবে।` };
    const want = /all|সব/i.test(pub[2]) ? PLATFORMS.map((p) => p[1]) : PLATFORMS.filter(([re]) => re.test(pub[2])).map((p) => p[1]);
    if (!want.length) return { success: false, via: 'android_native', messageBn: 'কোথায় প্রকাশ করবো বলুন: YouTube, Facebook, TikTok না Instagram?' };
    const out: string[] = [];
    let allOk = true;
    for (const platform of want) {
      const tags = videoPack.hashtags.join(' ');
      const r = await nativeCall(
        bridge,
        {
          action: 'publish_video',
          index,
          platform,
          title: platform === 'youtube' ? videoPack.title : '',
          caption: `${platform === 'youtube' ? videoPack.description : videoPack.caption}${tags ? `\n\n${tags}` : ''}`,
          schedule: platform === 'youtube' && pub[3] ? pub[3].replace(/ (\d):/, ' 0$1:') : '',
          ai: aiMade,
        },
        180000,
      );
      if (!r?.success) allOk = false;
      out.push(String(r?.message || `${platform}: হয়নি।`));
    }
    // LOCKED (Nov 29 5:40 PM): "done" only when the phone really pressed the last button (before, a failed upload said SUCCESS)
    return { success: allOk, via: 'android_native', messageBn: out.join('\n') };
  }
  return null;
}

/** Waits for the Android app's answer to an async action (see executePhoneAction) */
function waitNativeResult(rid: string, ms: number): Promise<string> {
  return new Promise((resolve) => {
    const done = (v: string) => {
      window.clearTimeout(t);
      window.removeEventListener('rose-native-result', on as EventListener);
      resolve(v);
    };
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ rid?: string; result?: string }>).detail;
      if (d && d.rid === rid) done(String(d.result || ''));
    };
    const t = window.setTimeout(() => done(JSON.stringify({ success: false, message: 'ফোন থেকে উত্তর আসতে দেরি হচ্ছে, আরেকবার বলুন।' })), ms);
    window.addEventListener('rose-native-result', on as EventListener);
  });
}

export async function executePhoneAction(
  action: PhoneAction,
  nativeBridge?: { run: (json: string) => Promise<string | TiyaNativeResult> | string | TiyaNativeResult },
  onOpenFallbackUrl?: (url: string) => void,
): Promise<ActionExecutionResult> {
  // Dec 4 2026 17:32 (owner): ROSE remembers the app she opened; a plain Google search said while he is in YouTube /
  // Instagram / TikTok / Facebook searches inside that app instead (currentApp.ts)
  if (action.action === 'web_search' && /^(google|)$/i.test(String((action as { site?: string }).site || ''))) {
    const app = currentApp();
    if (app) action = { ...action, site: app } as PhoneAction;
  }
  noteAppAction(action as { action: string; app?: string; site?: string });
  // Dec 5 2026 18:11: a VOICE message is never typed out as text (App.tsx handleConfirmAction sends it as a voice)
  if ((action.action === 'whatsapp_message' || action.action === 'messenger_message') && isVoiceText(action.text)) {
    return { success: false, via: 'web_fallback', messageBn: 'ভয়েস মেসেজ লেখা হিসেবে পাঠানো হয়নি।' };
  }
  // LOCKED (owner, Nov 29 2026 8:40 AM): ROSE TOUR — myrosebd.com, our demo shops and customers' shops open INSIDE ROSE
  // (src/lib/roseTour.ts); while it is open, scroll / read screen / tap / back work on it with no Android permission.
  if ((action.action === 'close_opened' || action.action === 'go_home') && tourOpen()) return { success: true, via: 'web_fallback', messageBn: tourClose() };
  if (action.action === 'open_app') {
    try {
      const tc = await tourCommand(action.app);
      if (tc !== null) return { success: true, via: 'web_fallback', messageBn: tc };
      const raw = action.app.trim();
      const path = /^https?:\/\//i.test(raw) ? tourPath(raw) : /^(myrosebd(\.com)?|rose ?(web|site)|তোমার ওয়েবসাইট|রোজের? ?(ওয়েব|সাইট))$/i.test(raw) ? '/?tour=1' : '';
      if (path) {
        const now = await tourGo(path);
        return { success: true, via: 'web_fallback', messageBn: `ROSE-এর ভেতরেই খুলে দিয়েছি (ROSE TOUR)। পর্দায় এখন: ${now}` };
      }
    } catch {
      /* fall through to the old way */
    }
  }
  // ROSE's own camera window (in the app), never the phone's camera app
  if (action.action === 'camera') {
    try {
      window.dispatchEvent(new CustomEvent('rose-camera', { detail: { on: action.on } }));
    } catch {
      /* ignore */
    }
    return { success: true, via: 'web_fallback', messageBn: action.on ? 'ROSE-এর ক্যামেরা চালু হয়েছে, এখন ROSE দেখতে পাচ্ছে।' : 'ROSE-এর ক্যামেরা বন্ধ হয়েছে।' };
  }
  // SOCIAL POST voice: "কাল সকাল ১০টায় এটা শিডিউল দাও" → schedule the post open on the SOCIAL POST page
  if (action.action === 'open_app' && /^schedule current post\s+/i.test(action.app.trim())) {
    const iso = action.app.trim().replace(/^schedule current post\s+/i, '');
    const fn = (window as any).__roseScheduleCurrent as undefined | ((iso: string) => Promise<string>);
    if (!fn) return { success: false, via: 'web_fallback', messageBn: 'ROSE থেকে পোস্ট বা শিডিউল করার ব্যবস্থা আর নেই। পোস্টটা নিজে Facebook বা YouTube অ্যাপে দিন।' };
    const m = await fn(iso);
    return { success: !/বুঝিনি|first|প্রথমে|could not|পারেনি/i.test(m), via: 'android_native', messageBn: m };
  }
  // ROSE's own website (myrosebd.com or a store link): open it as a page, also inside the Android app
  if (action.action === 'open_app') {
    let site = /^https?:\/\/[^\s]+$/i.test(action.app.trim()) && /myrosebd\.com/i.test(action.app) ? action.app.trim() : /myrosebd|rose ?(web|site)|রোজের? ?(ওয়েব|সাইট)|তোমার ওয়েবসাইট/i.test(action.app) ? 'https://go.myrosebd.com/' : '';
    // Nov 29 (owner, LOCKED): www pages would open inside ROSE itself and stop her; go.myrosebd.com opens in the phone browser
    // only the home page and the designs page move; /start, /app and the rest stay inside ROSE (signed in)
    if (site && /^https?:\/\/(www\.)?myrosebd\.com(\/|\/demos\/?|\/demos\/index\.html)?(#.*)?$/i.test(site)) site = site.replace(/^https?:\/\/(www\.)?myrosebd\.com/i, 'https://go.myrosebd.com');
    if (site) {
      if (onOpenFallbackUrl) onOpenFallbackUrl(site);
      return { success: true, via: 'web_fallback', fallbackUrl: site, messageBn: `${site.replace(/^https?:\/\//, '').replace(/\/$/, '')} খুলে দিয়েছি।` };
    }
  }
  // "ROSE Access চালু করো" → Android opens the accessibility setting for ROSE
  if (action.action === 'open_app' && /(rose[\s_-]*access|accessibility|এক্সেস|অ্যাক্সেস|অ্যাকসেস|এক্সেসিবিলিটি)/i.test(action.app)) {
    if (!nativeBridge) return { success: false, via: 'unsupported', messageBn: 'ROSE Access শুধু ROSE Android অ্যাপে চালু করা যায়।' };
    try {
      await nativeBridge.run(JSON.stringify({ action: 'request_permission', permission: 'tiya_accessibility' }));
      return { success: true, via: 'android_native', messageBn: 'Accessibility পেজ সামনে খুলে দিয়েছি। ROSE লেখা বাটনে চাপ দিন (Installed apps বা Downloaded apps-এর নিচে), Use ROSE চালু করে Allow দিন, তারপর ফিরে আসুন।' };
    } catch {
      return { success: false, via: 'android_native', messageBn: 'ROSE Access-এর সেটিং খোলা গেল না।' };
    }
  }
  // Business parcels run on ROSE's server, never on the phone
  if (action.action === 'courier_dispatch' || action.action === 'parcels_email') {
    return runBusinessAction(action);
  }
  // contacts spoken/typed in Bengali digits must reach the phone as 0-9
  if ('contact' in action && typeof action.contact === 'string') {
    action = { ...action, contact: toLatinDigits(action.contact) } as PhoneAction;
  }
  // async: the Android app does the work on its own thread and answers with a 'rose-native-result' event, so the
  // page (and ROSE's voice) never freezes while ROSE waits for WhatsApp's Send / Call button. Older apps answer at once.
  const rid = Math.random().toString(36).slice(2);
  const actionJson = JSON.stringify({ ...action, async: true, rid, ...(workNote() ? { note: workNote() } : {}) });

  if (nativeBridge && typeof nativeBridge.run === 'function' && action.action === 'open_app') {
    try {
      const v = await videoCommand(action.app, nativeBridge);
      if (v) return v;
    } catch {
      return { success: false, via: 'android_native', messageBn: 'ভিডিওর কাজটা করা গেল না।' };
    }
  }

  if (nativeBridge && typeof nativeBridge.run === 'function') {
    try {
      let rawRes = await nativeBridge.run(actionJson);
      if (typeof rawRes === 'string' && /"pending"\s*:\s*true/.test(rawRes)) rawRes = await waitNativeResult(rid, /reply all/i.test(actionJson) ? 900000 : /comments|go to post|post age|post date|post down|profiles|switch profile|facebook home/i.test(actionJson) ? 90000 : 20000);
      let parsed: TiyaNativeResult;
      if (typeof rawRes === 'string') {
        try {
          parsed = JSON.parse(rawRes) as TiyaNativeResult;
        } catch {
          parsed = { success: rawRes.toLowerCase() === 'ok' || rawRes.toLowerCase() === 'true', message: rawRes };
        }
      } else {
        parsed = rawRes;
      }

      if (parsed && parsed.success) {
        // With ROSE Access the Android app presses Send / Call itself and says so (WA_SENT); otherwise he presses it
        const nativeMsg = String(parsed.message || '');
        const waNote = /^WA_SENT/.test(nativeMsg)
          ? nativeMsg.replace(/^WA_SENT\s*/, '')
          : /বাটন পাইনি|ROSE Access/.test(nativeMsg)
            ? nativeMsg
          : action.action === 'whatsapp_call'
            ? `হোয়াটসঅ্যাপে ${action.contact}-এর চ্যাট খুলেছে। কল যেতে উপরের ফোন আইকনে চাপ দিতে হবে (কল এখনো যায়নি)।`
            : action.action === 'whatsapp_message'
              ? `হোয়াটসঅ্যাপে ${action.contact}-এর চ্যাটে মেসেজ লেখা আছে। পাঠাতে সেন্ড বাটনে চাপ দিতে হবে (এখনো যায়নি)।`
              : '';
        return {
          success: true,
          via: 'android_native',
          messageBn: waNote || parsed.message || 'কাজটি সফলভাবে সম্পন্ন হয়েছে।',
        };
      }
      if (action.action === 'web_search') {
        const fb = buildWebFallback(action);
        if (fb.fallbackUrl && onOpenFallbackUrl) onOpenFallbackUrl(fb.fallbackUrl);
        return fb;
      }
      // 🔒 Dec 30 2026: Facebook's new list of IDs and Pages (fbSheet.ts)
      if (action.action === 'open_app') {
        const mended = await mendFbSheet(String(action.app || ''), String(parsed?.message || ''), async (app) => {
          const id = Math.random().toString(36).slice(2);
          let r = await nativeBridge.run(JSON.stringify({ action: 'open_app', app, async: true, rid: id }));
          if (typeof r === 'string' && /"pending"\s*:\s*true/.test(r)) r = await waitNativeResult(id, 20000);
          const o = (typeof r === 'string' ? JSON.parse(r) : r) as TiyaNativeResult;
          return { ok: Boolean(o?.success), msg: String(o?.message || '') };
        }).catch(() => null);
        if (mended) return { success: true, via: 'android_native', messageBn: mended };
      }
      return {
        success: false,
        via: 'android_native',
        messageBn: parsed?.message || 'অ্যান্ড্রয়েড অ্যাপ থেকে কাজটি সম্পন্ন করা যায়নি।',
      };
    } catch {
      return {
        success: false,
        via: 'android_native',
        messageBn: 'অ্যান্ড্রয়েড অ্যাপের সাথে সংযোগে সমস্যা হয়েছে, তাই কাজটি সম্পন্ন হয়নি।',
      };
    }
  }

  const fallback = buildWebFallback(action);
  if (fallback.fallbackUrl && onOpenFallbackUrl) {
    onOpenFallbackUrl(fallback.fallbackUrl);
  }
  return fallback;
}


async function runBusinessAction(action: PhoneAction): Promise<ActionExecutionResult> {
  try {
    if (action.action === 'parcels_email') {
      const { data, error } = await supabase.functions.invoke('rose-business', { body: { action: 'parcels_email' } });
      if (error || !data?.ok) return { success: false, via: 'web_fallback', messageBn: `ইমেইল যায়নি: ${data?.error || error?.message || 'সমস্যা হয়েছে'}` };
      return { success: true, via: 'web_fallback', messageBn: `পার্সেলের তালিকা ${data.to} ঠিকানায় ইমেইল করা হয়েছে (বাকি ${data.waiting}টা, আজ পাঠানো ${data.sent}টা)।` };
    }
    if (action.action === 'courier_dispatch') {
      const { data, error } = await supabase.functions.invoke('rose-business', { body: { action: 'dispatch', plan: action.plan } });
      if (error || !data?.ok) return { success: false, via: 'web_fallback', messageBn: `কুরিয়ারে পাঠানো যায়নি: ${data?.error || error?.message || 'সমস্যা হয়েছে'}` };
      const results: any[] = data.results || [];
      if (!results.length) return { success: true, via: 'web_fallback', messageBn: 'পাঠানোর মতো কোনো খোলা পার্সেল নেই।' };
      const failed = results.filter((r) => !r.ok);
      const lines = failed.slice(0, 5).map((r) => `#${r.order_no}: ${r.note}`);
      return {
        success: data.booked > 0 || failed.length === 0,
        via: 'web_fallback',
        messageBn:
          `${data.booked}টা পার্সেল কুরিয়ারে বুক হয়েছে` +
          (failed.length ? `, ${failed.length}টা বাকি/হাতে বুক করতে হবে (${lines.join('; ')})` : '') +
          (data.emailed ? '। পুরো তালিকা ইমেইলে পাঠানো হয়েছে।' : '।'),
      };
    }
  } catch (e) {
    return { success: false, via: 'web_fallback', messageBn: `সমস্যা হয়েছে: ${e instanceof Error ? e.message : String(e)}` };
  }
  return { success: false, via: 'unsupported', messageBn: 'এই কাজটি চেনা যায়নি।' };
}
