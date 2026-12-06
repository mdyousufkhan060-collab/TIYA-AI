/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 16:20): "আমার ফেসবুক পেজ চেক করো / সাজাও" on the PC — ROSE opens the page's
 * About in Chrome (his own signed-in Facebook), reads it section by section and says what is done ✅ and missing ❌,
 * using the checklist in roseFiles/fbPageSetup.ts. Business users and the admin only (pcAllowed). It only READS:
 * every change after this is shown first and saved only after his "হ্যাঁ". Own file.
 */
import { openInChrome, pcStep } from './pcAgent';
import { pcAllowed } from './bizAccess';
import { supabase } from './supabase';

const KEY = 'rose_fb_page';
export const isFbPageJob = (m: string) =>
  /(ফেসবুক|facebook|fb|এফবি).{0,25}(পেজ|পেইজ|page)/i.test(m) && /(সাজা|চেক|check|দেখ|ঠিক আছে|প্রফেশনাল|professional|সেটিং|setting|audit)/i.test(m) && !/পোস্ট কর|post কর|বুস্ট|boost|অ্যাড চাল|এড চাল/i.test(m);

async function pageUrl(m: string): Promise<string | null> {
  const typed = m.match(/(?:https?:\/\/)?(?:www\.|web\.|m\.)?facebook\.com\/([A-Za-z0-9.\-_]+)/i);
  if (typed) {
    const u = `https://www.facebook.com/${typed[1]}`;
    try { localStorage.setItem(KEY, u); } catch { /* ignore */ }
    return u;
  }
  try { const s = localStorage.getItem(KEY); if (s) return s; } catch { /* ignore */ }
  // the admin's own page is in site settings (Admin › Business info › Facebook Page)
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'site_fb_page').maybeSingle();
  const v = typeof (data as { value?: unknown } | null)?.value === 'string' ? String((data as { value: string }).value) : '';
  const { data: adm } = await supabase.rpc('is_admin');
  return adm === true && /facebook\.com\//.test(v) ? v.replace(/\/$/, '') : null;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function readAll(url: string, pages: number): Promise<string> {
  if (!(await openInChrome(url))) return '';
  await wait(4000);
  let text = '';
  for (let i = 0; i < pages; i++) {
    // Dec 6 2026 (first run: the privacy page was read before Facebook drew it → a wrong ❌): wait until the page is there
    let names = '';
    for (let tries = 0; tries < 4; tries++) {
      const s = await pcStep('read_screen', {});
      const els = (Array.isArray(s?.result?.elements) ? s!.result.elements : []) as Array<{ name?: string; value?: string }>;
      names = els.map((e) => `${e.name || ''} ${e.value || ''}`).join('\n');
      if (/Page profile content|Contact info|About you|Privacy and legal info/.test(names)) break;
      await wait(2500);
    }
    text += '\n' + names;
    if (i < pages - 1) {
      await pcStep('focus_app', { name: 'chrome' });
      await pcStep('scroll', { dir: 'down' });
      await wait(1200);
    }
  }
  // close the tab ROSE opened, so his Chrome is left as it was
  await pcStep('focus_app', { name: 'chrome' });
  await pcStep('key', { keys: '^w' });
  return text;
}

export async function runFbPageAudit(m: string): Promise<{ ok: boolean; result: string }> {
  if (!(await pcAllowed())) return { ok: false, result: 'ফেসবুক পেজ সাজানো বিজনেস প্ল্যানের সুবিধা। বিজনেস নিলে ROSE আপনার পেজ চেক করে সাজিয়ে দেবে।' };
  const url = await pageUrl(m);
  if (!url) return { ok: false, result: 'আপনার ফেসবুক পেজের লিংকটা দিন (যেমন facebook.com/apnar.page), তারপর চেক করে দিচ্ছি।' };
  const contact = await readAll(`${url}/about_contact_and_basic_info`, 3);
  if (!contact.trim()) return { ok: false, result: 'পিসিতে Chrome খুলে পেজটা পড়া গেল না। Chrome-এ ফেসবুক লগইন আছে কিনা দেখে আবার বলুন।' };
  const details = await readAll(`${url}/about_details`, 1);
  const legal = await readAll(`${url}/about_privacy_and_legal_info`, 1);
  const t = `${contact}\n${details}\n${legal}`;
  const has = (re: RegExp) => re.test(t);
  const rows: Array<[string, boolean]> = [
    ['ক্যাটাগরি', has(/Categories/i) && !has(/Add (a )?categor/i)],
    ['ঠিকানা', has(/\bAddress\b/) && !has(/Add (your )?(business )?address(?! first)/i)],
    ['মোবাইল', has(/\bMobile\b/)],
    ['WhatsApp', has(/WhatsApp/)],
    ['ইমেইল', has(/\bEmail\b/) && !has(/Add (an )?email/i)],
    ['ওয়েবসাইট', has(/https?:\/\/|www\.|\.com/i) && !has(/Add (a )?website/i)],
    ['সোশ্যাল লিংক (YouTube/TikTok/Instagram)', has(/youtube\.com|tiktok\.com|instagram\.com/i)],
    ['সার্ভিস এরিয়া', !has(/Add service area/i)],
    ['খোলার সময়', !has(/Add hours/i)],
    ['ভাষা', !has(/Add a language/i)],
    ['দামের মাত্রা', !has(/Add price range/i)],
    ['প্রতিষ্ঠার তারিখ', !has(/Add birthday or founding date/i)],
    ['বিস্তারিত পরিচিতি (About)', !has(/Write some details about/i)],
    ['Privacy policy লিংক', has(/Privacy Policy/) && has(/privacy/i) && !has(/^\s*Privacy policy link\s*$/im)],
  ];
  const done = rows.filter(([, ok]) => ok).map(([n]) => `✅ ${n}`);
  const miss = rows.filter(([, ok]) => !ok).map(([n]) => `❌ ${n}`);
  const lockedHours = has(/Add your business address first before adding business hours/i);
  return {
    ok: true,
    result: [
      `পেজ চেক শেষ (${url.replace(/^https:\/\/www\./, '')}):`,
      ...done,
      ...miss,
      lockedHours ? 'খোলার সময়ের ঘরটা ফেসবুক এখন বন্ধ রেখেছে ("আগে ব্যবসার ঠিকানা দিন")। এটা Meta Business Suite › Business info থেকে দিতে হবে।' : '',
      miss.length ? 'বাকিগুলো বসাতে বললে ZAYAN লেখা বানাবে, MIRA আর ARIN সেটিং দেখবে। প্রতিটা লেখা আগে দেখিয়ে আপনার "হ্যাঁ" নিয়ে বসাব, শেষে NAIRA আবার মিলিয়ে দেখবে।' : 'সব ঠিক আছে ✅ NAIRA মিলিয়ে দেখেছে।',
    ].filter(Boolean).join('\n'),
  };
}
