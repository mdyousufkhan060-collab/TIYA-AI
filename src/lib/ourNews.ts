/**
 * 🔒 "কী অবস্থা, কোনো নিউজ পাইছো? নতুন কোনো আপডেট আছে?" (owner MD YOUSUF KHAN, Dec 27 2026 19:21): he asks about OUR OWN work, not the newspapers. She
 * searched Google for his whole sentence and read him a stranger's death, land tax and a family card list. Now: such a question gets the
 * real numbers of today (visitors, new people, open tasks, his shops' orders), handed to her BEFORE she answers, so she says it once.
 * The numbers are read when the talk starts and kept 4 minutes. Admin numbers come only from admin_dash / admin_overview (the server checks).
 * isOurNews has no imports in its way: scripts/talk-check.mjs tests it before every build. Own file.
 */
const WORD = /(খবর|নিউজ|সংবাদ|আপডেট|অবস্থা|news|update|status)/i;
const OURS = /(আমাদের|আমার|তোমার|তোমাদের|আমগো|এআই|এ আই|\bai\b|রোজ|মাই রোজ|my rose|টিম|সিস্টেম)/i;
const ANYTHING = /(পাইছ|পাইস|পেয়েছ|পেয়েছ|পাইলা|আছে কি|আছে নাকি|আসছে কি|এসেছে কি|নতুন (কোন|কোনো|কিছু)|(কোন|কোনো) (নতুন|আপডেট)|কি অবস্থা|কী অবস্থা|কি খবর|কী খবর)/i;
const WORLDLY = /(বিশ্ব|আন্তর্জাতিক|দুনিয়া|দুনিয়া|বিদেশ|দেশের|বাংলাদেশ|আজকের খবর|আজকের নিউজ|সর্বশেষ|ব্রেকিং|খেলা|ক্রিকেট|রাজনীতি|আবহাওয়া|আবহাওয়া|world|breaking|পত্রিকা|পেপার|টিভি)/i;
const OTHER = /(অ্যাড|এড|বিজ্ঞাপন|বিল|ইনভয়েস|কুরিয়ার|স্টক|দাম|পেজের|ভিডিও)/i;

export function isOurNews(text: string): boolean {
  const t = String(text || '').normalize('NFC').trim();
  if (!t || t.length > 200 || !WORD.test(t) || WORLDLY.test(t) || OTHER.test(t)) return false;
  if (!/(খবর|নিউজ|সংবাদ|আপডেট|news|update)/i.test(t) && t.split(/\s+/).length < 5) return false; // "রোজ, কী অবস্থা?" is only a hello
  if (/^(\S+\s+){0,2}(কি|কী|কেমন) (খবর|অবস্থা)\S*\s*\S{0,6}$/i.test(t)) return false;
  return OURS.test(t) || ANYTHING.test(t);
}

let kept: { at: number; text: string } | null = null;
let busy = false;
const bn = (x: unknown) => (Number(x) || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 }).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[+c]);

/** read the numbers ahead (talk start, and again when they are old) */
export async function warmOurNews(): Promise<void> {
  if (busy || (kept && Date.now() - kept.at < 240000)) return;
  busy = true;
  try {
    const { supabase } = await import('./supabase');
    const { digestAnswer } = await import('./digestIntent');
    const out: string[] = [];
    const { data: adm } = await supabase.rpc('is_admin');
    if (adm === true) {
      const [{ data: d }, { data: o }] = await Promise.all([supabase.rpc('admin_dash', { p_days: 0 }), supabase.rpc('admin_overview')]);
      const D = d as { today?: number; yesterday?: number; now?: number; funnel?: { order?: number; shop_open?: number } } | null;
      const O = o as { new_today?: number; active_24h?: number; errors_24h?: number } | null;
      if (D) out.push(`আজ ওয়েবসাইটে এসেছে ${bn(D.today)} জন (গতকাল ${bn(D.yesterday)}), এখন আছে ${bn(D.now)} জন; আজ অর্ডার করেছে ${bn(D.funnel?.order)} জন`);
      if (O) out.push(`আজ নতুন অ্যাকাউন্ট ${bn(O.new_today)}টা, ২৪ ঘণ্টায় ব্যবহার করেছে ${bn(O.active_24h)} জন${O.errors_24h ? `, সমস্যার রেকর্ড ${bn(O.errors_24h)}টা` : ''}`);
    }
    const own = await digestAnswer().catch(() => '');
    if (own) out.push(own.replace(/^[^\n!]*!\s*/, '').replace(/\s+/g, ' ').trim());
    if (out.length) kept = { at: Date.now(), text: out.join('। ') };
  } catch { /* nothing kept: she answers without numbers */ } finally { busy = false; }
}

/** the note she gets while he is still speaking */
export function ourNewsNote(): string {
  const facts = kept && Date.now() - kept.at < 900000 ? kept.text : '';
  void warmOurNews();
  return `[App note, not his words] He asks what is new in OUR OWN work (his app, website, shops, tasks), NOT the newspapers. ${facts
    ? `Real numbers now: ${facts}. Answer once, from these only: the 2-3 things that matter most, short and warm.`
    : 'You have no fresh numbers at hand: say that honestly in one line and ask which one to check (visitors, orders, or messages).'} Do not tell world news, do not open any page, do not greet again, nothing invented.`;
}
