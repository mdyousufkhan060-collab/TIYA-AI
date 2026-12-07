/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 7 2026 16:14): "আমার পিক্সেল / অ্যানালিটিক্স ঠিক আছে কিনা দেখো" → ROSE reads the shop's
 * OWN Tracking & Pixels setup (stores.pixels + store_tracking_status: tokens saved?, Meta token test, today's sent events,
 * failed sends) and says what is ✅ and what is missing, with the next step and who of the team does it.
 * Never reads a token back (only "saved"). The guide itself is roseFiles/shopTracking.ts. Own file.
 */
import { supabase } from './supabase';

const ASK_WHAT = /পিক্সেল|pixel|অ্যানালিটিক্স|এনালিটিক্স|analytics|\bga4\b|ট্র্যাকিং|ট্রাকিং|tracking|সার্চ কনসোল|search console|capi|কনভার্শন/i;
const ASK_DO = /চেক|ঠিক আছে|ঠিক আছে কিনা|দেখো|দেখ|অবস্থা|কাজ করছে|কাজ করে|বসানো|বসাইছি|বসিয়েছি|সেট|লাগানো|হয়েছে|হইছে|কেমন|status|check|কী বাকি|কি বাকি/i;
export const isTrackingAsk = (t: string) => String(t || '').length <= 300 && ASK_WHAT.test(t) && ASK_DO.test(t) && !/কোথায় পাব|কিভাবে বানা|কীভাবে বানা|কেন লাগে|কি কাজ|কী কাজ/i.test(t);

type St = { meta_token: boolean; meta_ok: boolean | null; tiktok_token: boolean; ga4_secret: boolean; today: Record<string, number>; failed_today: number };

/** the real check of his shop(s), or null when he has no shop / is not signed in */
export async function trackingAnswer(): Promise<string | null> {
  try {
    const { data: u } = await supabase.auth.getUser();
    const uid = u?.user?.id;
    if (!uid) return null;
    const { data: shops } = await supabase.from('stores').select('id,name,slug,custom_domain,domain_ready,pixels').eq('owner_id', uid).limit(5);
    if (!shops?.length) return 'আপনার এখনো কোনো দোকানের ওয়েবসাইট নেই। আগে ওয়েবসাইট চালু করুন, তারপর PIXELS বারে পিক্সেল বসাবেন।';
    const out: string[] = [];
    for (const s of shops as Array<{ id: string; name: string; slug: string; custom_domain: string | null; domain_ready: boolean; pixels: Record<string, string> | null }>) {
      const p = s.pixels || {};
      const { data: stRaw } = await supabase.rpc('store_tracking_status', { p_store: s.id });
      const st = (stRaw || {}) as Partial<St>;
      const today = st.today || {};
      const L: string[] = [];
      const miss: string[] = [];
      // Meta
      if (p.fb) L.push(`✅ Facebook Pixel ID বসানো (${p.fb})`); else { L.push('❌ Facebook Pixel ID নেই'); miss.push('Facebook Pixel ID বসান (Events Manager › Data sources)'); }
      if (st.meta_token) L.push(st.meta_ok === false ? '⚠️ CAPI টোকেন আছে, কিন্তু Meta-র পরীক্ষায় পাস করেনি — নতুন টোকেন বানিয়ে বসান' : '✅ CAPI টোকেন সেভ করা');
      else if (p.fb) { L.push('❌ CAPI টোকেন নেই'); miss.push('CAPI Access Token বসান (Pixel › Settings › Conversions API)'); }
      // GA4
      if (p.ga4) L.push(`✅ Google Analytics ID বসানো (${p.ga4})`); else { L.push('❌ Google Analytics (G-…) নেই'); miss.push('GA4 Measurement ID বসান (Admin › Data streams)'); }
      if (p.ga4 && !st.ga4_secret) { L.push('❌ GA4 API Secret নেই'); miss.push('GA4 API Secret বসান (Measurement Protocol API secrets)'); }
      else if (st.ga4_secret) L.push('✅ GA4 API Secret সেভ করা');
      // TikTok (only needed with TikTok ads)
      if (p.tiktok) L.push(st.tiktok_token ? '✅ TikTok Pixel আর টোকেন বসানো' : '⚠️ TikTok Pixel আছে, Events API টোকেন নেই');
      else L.push('➖ TikTok Pixel নেই (টিকটকে অ্যাড চালালে লাগবে)');
      // server side + today
      if ((p.server || 'on') === 'off') { L.push('❌ Server-side tracking বন্ধ'); miss.push('Server-side tracking চালু করুন'); } else L.push('✅ Server-side tracking চালু');
      const sent = Object.entries(today).map(([k, n]) => `${k} ${n}`).join(', ');
      L.push(sent ? `আজ পাঠানো হয়েছে: ${sent}` : 'আজ এখনো কোনো অর্ডারের খবর পাঠানো হয়নি (অর্ডার না এলে এটাই স্বাভাবিক)');
      if (st.failed_today) { L.push(`⚠️ আজ ${st.failed_today}টা পাঠানো ব্যর্থ হয়েছে — নাইরা দেখবে`); }
      // Google search
      if (s.custom_domain && s.domain_ready) L.push(`ℹ️ ${s.custom_domain} নিজের ডোমেইন: Search Console-এ ডোমেইনটা যোগ করে https://${s.custom_domain}/store-sitemap.xml জমা দিন`);
      else L.push('✅ গুগল সার্চ: myrosebd.com-এর Search Console-এ আপনার দোকান আগে থেকেই আছে');
      out.push(`🛍️ ${s.name}\n${L.join('\n')}${miss.length ? `\nবাকি কাজ: ${miss.join('; ')}। দোকানের অ্যাডমিন › PIXELS বারে বসিয়ে SAVE চাপুন। কোথায় চাপবেন না বুঝলে বলুন, মীরা ধাপে ধাপে দেখাবে।` : '\nসব ঠিক আছে ✅ এবার আরিন আসল অর্ডারগুলো দেখবে, জায়ান অ্যাডের লেখা বানাবে।'}`);
    }
    return out.join('\n\n');
  } catch {
    return null;
  }
}
