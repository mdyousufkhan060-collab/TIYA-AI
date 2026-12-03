/**
 * TALK STYLE (everyone): when he asks ROSE to speak a language or a Bangladeshi dialect ("নোয়াখালীর ভাষায় বলো",
 * "ইংরেজিতে বলো", "শুদ্ধ বাংলায় বলো", "মজা করে বলো"), it is saved here and ROSE keeps it in EVERY reply, voice and
 * chat, until he says otherwise. Before, a long phone job pushed his words out of the short history and she forgot.
 * LOCKED (owner, Nov 28 2026 11:05 PM). Do not change unless the owner asks.
 */
const KEY = 'rose_talk_style';
type Style = { lang: string; label: string; fun: boolean; at: number };

const DIALECTS: Array<[RegExp, string, string]> = [
  [/নোয়াখা|নোয়াখা|noakh/i, 'Noakhali dialect Bangla (নোয়াখালীর ভাষা)', 'নোয়াখালীর ভাষায়'],
  [/চাটগাঁ|চিটাগা|চট্টগ্রাম|চাটগা|chitta|chatga/i, 'Chittagonian dialect Bangla (চট্টগ্রামের ভাষা)', 'চট্টগ্রামের ভাষায়'],
  [/সিলেট|syl/i, 'Sylheti dialect Bangla (সিলেটের ভাষা)', 'সিলেটের ভাষায়'],
  [/বরিশা|barish/i, 'Barishal dialect Bangla (বরিশালের ভাষা)', 'বরিশালের ভাষায়'],
  [/ঢাকাইয়া|পুরান ঢাকা|কুট্টি|dhakaiya|kutti/i, 'Old Dhaka (Dhakaiya / Kutti) dialect Bangla (পুরান ঢাকার ভাষা)', 'পুরান ঢাকার ভাষায়'],
  [/রংপুর|rangpur/i, 'Rangpur dialect Bangla (রংপুরের ভাষা)', 'রংপুরের ভাষায়'],
  [/রাজশাহী|rajshahi/i, 'Rajshahi dialect Bangla (রাজশাহীর ভাষা)', 'রাজশাহীর ভাষায়'],
  [/খুলনা|যশোর|khulna/i, 'Khulna dialect Bangla (খুলনার ভাষা)', 'খুলনার ভাষায়'],
  [/ময়মনসিং|ময়মনসিং|mymen/i, 'Mymensingh dialect Bangla (ময়মনসিংহের ভাষা)', 'ময়মনসিংহের ভাষায়'],
  [/কুমিল্লা|comilla|cumilla/i, 'Cumilla dialect Bangla (কুমিল্লার ভাষা)', 'কুমিল্লার ভাষায়'],
  [/ইংরেজি|ইংলিশ|english/i, 'English', 'ইংরেজিতে'],
  [/হিন্দি|hindi/i, 'Hindi', 'হিন্দিতে'],
  [/উর্দু|urdu/i, 'Urdu', 'উর্দুতে'],
  [/আরবি|arabic/i, 'Arabic', 'আরবিতে'],
];

// Dec 1 2026: an old lock may have been set by mistake (loose words before the fix) — cleared once, so Settings rules again
try {
  if (!localStorage.getItem('rose_talk_style_v2')) {
    localStorage.removeItem(KEY);
    localStorage.setItem('rose_talk_style_v2', '1');
  }
} catch { /* ignore */ }

function read(): Style | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!s || typeof s.lang !== 'string') return null;
    // Dec 3 2026 (owner: "কালকে হিন্দিতে বলতে বলেছি, আজ সকালেও হিন্দিতে বলছে"): a language asked by voice lasts that
    // day only; next day ROSE is back to the Settings language by herself. LOCKED (owner, Dec 3 2026).
    if (s.at && new Date(s.at).toDateString() !== new Date().toDateString()) {
      localStorage.removeItem(KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

/** Looks for "… ভাষায় / টানে বলো / কথা বলো", "শুদ্ধ বাংলায় বলো", "মজা করে বলো"; saves it and returns a short line, else null */
export function catchTalkStyle(text: string): string | null {
  const t = String(text || '').toLowerCase();
  // Dec 1 2026 (owner: "চট্টগ্রাম সিলেক্ট করি, পরে বরিশাইল্লা বলে"): only a clear ask sets the lock — "<district> ভাষায় /
  // টানে … বলো / কথা বলো / কও". Before, any word with "ইয়া" (দিয়া, নিয়া) or a sentence that only NAMED a district
  // (even his complaint about it) changed the language. Two or more districts named = a complaint, not an ask.
  const asks = /(ভাষায়|ভাষাতে|ভাষায়|ভাষা\s*তে|টানে|স্টাইলে|accent|dialect|language)/.test(t) && /(বলো|বল|কও|কথা|বলবে|বলবা|বলবি|speak|talk)/.test(t);
  if (/(শুদ্ধ|স্বাভাবিক|নরমাল|সাধারণ|normal|standard)\s*(বাংলা|ভাষা|ভাষায়|ভাষায়|bangla)/.test(t) && /(বলো|বল|কও|কথা|speak|talk)/.test(t)) {
    // Nov 30 (owner): kept as a lock too, so a dialect set in Settings does not come back until he changes it again
    try { localStorage.setItem(KEY, JSON.stringify({ lang: 'standard Bangla (শুদ্ধ বাংলা)', label: 'শুদ্ধ বাংলায়', fun: false, at: Date.now() })); } catch { /* ignore */ }
    return 'শুদ্ধ বাংলায়';
  }
  const fun = /মজা করে|হাসির|ফানি|funny|মজার ভাষা/.test(t);
  const hits = DIALECTS.filter(([re]) => re.test(t));
  if (hits.length > 1) return null;
  const hit = hits[0];
  if (!hit && !fun) return null;
  if (hit && !asks && !fun) return null;
  const cur = read();
  const next: Style = hit ? { lang: hit[1], label: hit[2], fun: fun || (cur?.fun ?? false), at: Date.now() } : { lang: cur?.lang || '', label: cur?.label || '', fun: true, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return hit ? hit[2] : 'মজা করে';
}

/** The line for the system prompt: keep his chosen language / dialect in every reply until he changes it */
export function talkStyleLine(): string {
  const s = read();
  if (!s) return '';
  return [
    s.lang ? `LANGUAGE LOCK (he asked for this today at ${new Date(s.at || Date.now()).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}, keep it): reply ONLY in ${s.lang} in every reply, voice and chat, until he clearly asks for another language or শুদ্ধ বাংলা. Do not slip back to standard Bangla on your own, even after a phone job.` : '',
    s.fun ? 'FUN STYLE (he asked): be light and funny, with playful local words and jokes that make him smile; warm, never mocking any district or its people.' : '',
  ].filter(Boolean).join('\n');
}

/** Nov 30 2026 (owner): a new language / dialect chosen in Settings wins over an older spoken one — clear the spoken lock
 *  once whenever the Settings choice changes */
export function settingsLanguageChanged(key: string): void {
  try {
    const was = localStorage.getItem('rose_settings_lang');
    if (was !== key) {
      localStorage.setItem('rose_settings_lang', key);
      if (was !== null) localStorage.removeItem(KEY);
    }
  } catch { /* ignore */ }
}
