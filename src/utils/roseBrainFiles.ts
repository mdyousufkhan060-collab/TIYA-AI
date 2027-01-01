// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
/**
 * ROSE KB — knowledge files by meaning (owner OK, Dec 1 2026). Own file.
 * 1) syncBrainFiles(): when an admin opens ROSE, every knowledge file (src/utils/roseFiles) is copied to Supabase
 *    (rose_brain_files), one row per topic — only the ones that changed — and the server gives them a meaning index.
 * 2) pickBrainFiles(text): for what the person just said, the server returns the 2-3 files whose MEANING fits;
 *    they are added next to the words, so ROSE knows exactly what she needs and nothing gets buried.
 * The code files stay the one source; nothing has to be written twice.
 */
import { PLACE_FILES } from './roseFiles/places'; // 🔒 Jan 1 2027
import { SHOP_HOW } from './roseFiles/shopHow';
import { STORE_ADMIN_GUIDE } from './websiteGuides';
import { supabase } from '../lib/supabase';
import { loadSettings } from './storage'; // 🔒 Dec 27 2026: the knowledge look-up runs on his own free key (sent for this one question, never saved)
const ownKey = () => { try { return (loadSettings().apiKey || '').split(',')[0].trim(); } catch { return ''; } };
import { COMMON } from './roseFiles/appSettings';
import { FEATURE_TOUR } from './roseFiles/featureTour';
import { CAN_DO_BUSINESS, CAN_DO_INTRO, CAN_DO_PERSONAL, CAN_DO_STUDENT } from './roseFiles/canDo';
import { ADMIN_PITCH } from './roseFiles/adminPitch';
import { YEARLY_PREMIUM } from './roseFiles/yearlyPremium';
import { CONNECT_SITES } from './roseFiles/connectSites';
import { COMMUNITY } from './roseFiles/community';
import { BETA_UPDATE } from './roseFiles/betaUpdate';
import { GMAIL_LOGIN } from './roseFiles/gmailLogin';
import { ACTIONS } from './roseFiles/phoneTools';
import { PERSONAL } from './roseFiles/personalMode';
import { STUDENT } from './roseFiles/studentMode';
import { BUSINESS } from './roseFiles/businessMode';
import { ADMIN_SECRET } from './roseFiles/adminSecret';
import { WHATS_NEW_USER } from './roseFiles/whatsNewUser';
import { plansFile } from './roseFiles/plansAndModes';
import { plansGuideFile } from './roseFiles/plansGuide';
import { AUTO_PILOT } from './roseFiles/autoPilot';
import { BIZ_INBOX } from './roseFiles/bizInbox';
import { INBOX_MIRA } from './roseFiles/inboxMira';
import { MY_RECIPES } from './roseFiles/myRecipes';
import { STORE_BUILDER } from './roseFiles/storeBuilder';
import { COURIER_TABS } from './roseFiles/courierTabs';
import { WHAT_SHOP_GETS } from './roseFiles/whatShopGets';
import { ORDER_JOURNEY } from './roseFiles/orderJourney'; // 🔒 Dec 31 2026 12:44
import { RETURN_RULE } from './roseFiles/returnRule';
import { REWARDS } from './roseFiles/rewards';
import { BILLS } from './roseFiles/bills';
import { SCAN_LEARN } from './roseFiles/scanLearn';
import { DAILY_LIFE } from './roseFiles/dailyLife';
import { ORDER_SHIELD } from './roseFiles/orderShield';
import { premiumFile } from './roseFiles/premiumPlan';
import { roseShopsFile } from './roseFiles/roseShops';
import { SITE_TOUR } from './roseFiles/siteTour';
import { REPLY_STYLE } from './roseFiles/replyStyle';
import { BANK_GUARD } from './roseFiles/bankGuard';
import { premiumBenefitsFile } from './roseFiles/premiumBenefits';
import { CUSTOMER_ADDRESS } from './roseFiles/customerAddress';
import { VOICE_MESSAGES } from './roseFiles/voiceMessages';
import { TEAM_ACCESS } from './roseFiles/teamAccess';
import { FULL_ACCESS_PREMIUM } from './roseFiles/fullAccessPremium';
import { STUDY_FILES } from './roseFiles/study';
import { META_ADS } from './roseFiles/metaAds';
import { META_CONNECT } from './roseFiles/metaConnect';
import { CLEANUP_GUIDE } from './roseFiles/cleanupGuide';
import { BUSINESS_MENU } from './roseFiles/businessMenu';
import { STORE_ADMIN } from './roseFiles/storeAdmin';
import { PC_WORK } from './roseFiles/pcWork';
import { PC_LIKE_CLAUDE } from './roseFiles/pcLikeClaude';
import { RESTRICTED_SETTINGS } from './roseFiles/restrictedSettings';
import { ROSE_LANGUAGES } from './roseFiles/roseLanguages';
import { SHOP_TRACKING } from './roseFiles/shopTracking';
import { FAKE_ORDERS_META } from './roseFiles/fakeOrdersMeta';
import { CLEANUP_ZAYAN } from './roseFiles/cleanupZayan';
import { CLEANUP_ARIN } from './roseFiles/cleanupArin';
import { CLEANUP_MIRA } from './roseFiles/cleanupMira';
import { CLEANUP_NAIRA } from './roseFiles/cleanupNaira';

type F = { slug: string; title: string; body: string; audience: 'all' | 'admin' };
export function allFiles(): F[] {
  const f = (slug: string, title: string, body: string, audience: 'all' | 'admin' = 'all'): F => ({ slug, title, body, audience });
  return [
    f('shop-how', 'SHOP ADMIN, STEP BY STEP', SHOP_HOW), // 🔒 Dec 31 2026 13:35
    f('shop-admin', 'The bars of the shop admin', STORE_ADMIN_GUIDE),
    f('app-settings', 'ROSE app settings and bars', COMMON),
    f('feature-tour', 'What ROSE has: features and bars', FEATURE_TOUR),
    f('can-do', 'What ROSE can do (Personal, Student, Business)', [CAN_DO_INTRO, CAN_DO_PERSONAL, CAN_DO_STUDENT, CAN_DO_BUSINESS].join('\n')),
    f('admin-pitch', 'How to sell ROSE (admin)', ADMIN_PITCH, 'admin'),
    f('yearly-premium', 'ROSE Premium yearly and lifetime', YEARLY_PREMIUM),
    f('connect-sites', 'Connect your own website, pixel, analytics', CONNECT_SITES),
    f('community', 'ROSE community on the website', COMMUNITY),
    f('beta-update', 'App update, beta APK, help and feedback', BETA_UPDATE),
    f('gmail-login', 'Gmail login and account', GMAIL_LOGIN),
    f('phone-tools', 'Phone actions: apps, calls, messages, YouTube, maps', ACTIONS),
    f('personal-mode', 'Personal mode', PERSONAL),
    f('student-mode', 'Student mode', STUDENT),
    f('business-mode', 'Business mode', BUSINESS),
    f('admin-secret', 'ROSE does not know the main admin panel', ADMIN_SECRET), // 🔒 Dec 19 2026
    f('whats-new', "What's new in ROSE", WHATS_NEW_USER),
    f('plans', 'Plans, modes and prices', plansFile()),
    f('plans-guide', 'How to choose a plan or website', plansGuideFile()),
    f('auto-pilot', 'Business auto-pilot and discount approvals', AUTO_PILOT),
    f('store-builder', 'Website and store builder', STORE_BUILDER),
    f('courier-tabs', 'Courier setup and courier logo on stickers', COURIER_TABS),
    f('what-shop-gets', 'What a shop owner gets: benefits of taking a website / shop from us', WHAT_SHOP_GETS),
    f('order-journey', 'Order journey: order by voice or form, wrong or short address, who sends it to the courier', ORDER_JOURNEY),
    f('return-rule', 'Return rule and return policy of a shop', RETURN_RULE),
    f('rewards', 'Review coupon and refer a friend rewards', REWARDS),
    f('bills', 'MY ROSE BD bills / invoices for the admin', BILLS),
    f('scan_learn', 'SCAN & LEARN: scan a page, ROSE teaches it step by step; study brain', SCAN_LEARN),
    f('daily_life', 'MY DAY, REMINDERS, PRAYER TIMES, MY EXPENSES, READ A PAPER, CLASS ROUTINE, QUIZ ME, STUDY TIMER', DAILY_LIFE),
    f('order-shield', 'Fake order protection', ORDER_SHIELD),
    f('premium', 'ROSE Premium credits', premiumFile()),
    f('rose-shops', 'ROSE demo shops and designs', roseShopsFile(false)),
    f('site-tour', 'Showing the website (tour)', SITE_TOUR),
    f('reply-style', 'Reply style: voice, text or both; mic mute', REPLY_STYLE),
    f('bank-guard', 'Bank apps and ROSE Access', BANK_GUARD),
    f('premium-benefits', 'What Premium gives', premiumBenefitsFile()),
    f('customer-address', 'How to address customers (স্যার/ম্যাডাম)', CUSTOMER_ADDRESS),
    f('voice-messages', 'Voice messages on Messenger and WhatsApp', VOICE_MESSAGES),
    f('team-access', 'Website staff and team access', TEAM_ACCESS),
    f('full-access-premium', 'Shop FULL ACCESS staff and shared ROSE Premium', FULL_ACCESS_PREMIUM),
    f('meta-ads', 'Facebook & Instagram video ads: full guide and fixes', META_ADS),
    f('pc-work', 'ROSE on the PC: the 5 PC bars and what ROSE can do', PC_WORK),
    f('fake-orders-meta', 'Fake orders and Facebook ads: REAL SALES to Meta (ConfirmedPurchase) and the FACEBOOK EXCLUDE LIST of return / fake buyers — where, what it does, steps in Ads Manager', FAKE_ORDERS_META),
    f('shop-tracking', 'Shop website Facebook Pixel, Google Analytics 4, TikTok Pixel, Search Console: why, where to get each ID, where to put it, and which team member does what', SHOP_TRACKING),
    f('rose-languages', 'Which languages ROSE speaks: the 22 languages with their countries, Bangla dialects, how to switch', ROSE_LANGUAGES),
    f('restricted-settings', 'Android "Restricted setting" for ROSE Access: why and the one-time fix', RESTRICTED_SETTINGS),
    f('pc-like-claude', 'How ROSE works on the PC exactly like Claude: see, find, move the mouse, do, check, finish', PC_LIKE_CLAUDE),
    f('store-admin', 'Connect store admin: read-only API key of an own website → orders and customers come in', STORE_ADMIN),
    f('business-menu', 'Business menu: MY ROSE SHOP and MY WEBSITE bars, what ROSE takes from the shop', BUSINESS_MENU),
    // Dec 7 2026 (owner OK): INBOX — business WhatsApp · Page messages · website e-mail in one place
    // Dec 7 2026 20:55 (owner OK): newest Gemini, MY RECIPES and memory in PC / phone jobs
    f('my-recipes', 'Smarter PC and phone jobs: newest Gemini, MY RECIPES (teach once, ROSE repeats), memory in jobs, safety', MY_RECIPES),
    f('biz-inbox', 'INBOX: business WhatsApp, Facebook Page messages and website e-mail in one place; who gets it, where, how to connect each', BIZ_INBOX),
    f('inbox-mira', 'INBOX extras: website chat in the list, ROSE new-message line, MIRA DRAFT ready replies (COPY / OPEN / SEND)', INBOX_MIRA),
    // Dec 6 2026 21:12 (owner): clean-up — the map + one file per team member (admin only)
    f('cleanup-guide', 'Clean-up: who checks what, where, and how ROSE deletes after YES (admin)', CLEANUP_GUIDE, 'admin'),
    f('cleanup-zayan', 'Clean-up · ZAYAN: sent-up videos (admin)', CLEANUP_ZAYAN, 'admin'),
    f('cleanup-arin', 'Clean-up · ARIN: data rows, Delete requests (admin)', CLEANUP_ARIN, 'admin'),
    f('cleanup-mira', 'Clean-up · MIRA: failed team jobs (admin)', CLEANUP_MIRA, 'admin'),
    f('cleanup-naira', 'Clean-up · NAIRA: error log and AI health (admin)', CLEANUP_NAIRA, 'admin'),
    f('meta-connect', 'Connect Facebook Business, pages and ad accounts to ROSE: map, partner steps and fixes', META_CONNECT),
    // Dec 1 (owner): one file per class, group, diploma technology, BSc subject and personal topic (roseFiles/study/)
    ...Object.entries(PLACE_FILES).map(([k, x]) => f(k.replace('_', '-'), x.title, x.body)), // 🔒 Jan 1 2027 15:06: Bangladesh and the world
    ...STUDY_FILES.map((x) => f(x.slug, x.title, x.body)),
  ].filter((x) => x.body && x.body.trim());
}

function hashOf(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16) + ':' + s.length;
}

let synced = false;
/** admin only (the database lets only admins write); safe to call often — runs once per app start */
export async function syncBrainFiles(): Promise<void> {
  if (synced) return;
  synced = true;
  try {
    const files = allFiles();
    const { data } = await supabase.from('rose_brain_files').select('slug,hash');
    const have = new Map(((data as Array<{ slug: string; hash: string }>) || []).map((r) => [r.slug, r.hash]));
    const changed = files.filter((x) => have.get(x.slug) !== hashOf(x.body));
    if (!changed.length) return;
    const rows = changed.map((x) => ({ slug: x.slug, title: x.title, body: x.body, audience: x.audience, hash: hashOf(x.body), embedding: null, updated_at: new Date().toISOString() }));
    // Dec 6 2026: one row at a time — a single failing row had blocked every new file since Nov 30
    let n = 0;
    for (const r of rows) { const { error } = await supabase.from('rose_brain_files').upsert(r); if (!error) n++; else console.warn('[ROSE KB] sync', r.slug, error.message); }
    if (!n) return;
    void supabase.functions.invoke('rose-kb', { body: { action: 'embed' } }).catch(() => undefined);
  } catch {
    /* next app start tries again */
  }
}

let warmAt = 0;
/** wakes the server function when voice starts, so the first question is not slow (cold start) */
export function warmBrainFiles(): void {
  if (Date.now() - warmAt < 4 * 60000) return;
  warmAt = Date.now();
  void supabase.functions.invoke('rose-kb', { body: { action: 'warm' } }).catch(() => undefined);
}

/** Dec 7 2026 (owner): "কোন কোন ভাষা জানো" → the language file, for voice and typed chat alike ('' otherwise). LOCKED. */
export function languageAskFile(q: string): string {
  if (!(/ভাষা|language|লেঙ্গুয়েজ|ল্যাঙ্গুয়েজ/i.test(q) && /কোন|কয়টা|কয়টি|কতগুলো|কত|কি কি|কী কী|জানো|জান|পারো|পারেন|বলতে|which|how many|speak|know/i.test(q) && !/অনুবাদ|translate/i.test(q))) return '';
  return 'KNOWLEDGE FOR THIS QUESTION (use it, never read it out word by word):\n## Which languages ROSE speaks\n' + ROSE_LANGUAGES;
}

const cache = new Map<string, string>();
/** the 2-3 knowledge files that fit what he just said ('' when none / slow) */
export async function pickBrainFiles(text: string, timeoutMs = 700): Promise<string> {
  const q = String(text || '').trim();
  if (q.length < 2) return '';
  // short small-talk ("হুম", "আচ্ছা", "কেমন আছো") needs no knowledge file: no wait at all
  // Dec 7 2026 (owner: "কোন কোন দেশের ভাষা জানো" got no list): a languages question always gets the language file at once
  const lang = languageAskFile(q);
  if (lang) return lang;
  if (q.split(/\s+/).length < 3) return '';
  const key = q.toLowerCase().replace(/[\s?।!,.]+/g, ' ').trim();
  if (cache.has(key)) return cache.get(key) as string;
  warmAt = Date.now();
  try {
    const call = supabase.functions.invoke('rose-kb', { body: { action: 'search', query: q.slice(0, 500), k: 3, gkey: ownKey() } });
    const res = (await Promise.race([call, new Promise((r) => setTimeout(() => r(null), timeoutMs))])) as { data?: { files?: Array<{ title: string; body: string }> } } | null;
    const files = res?.data?.files || [];
    if (!files.length) return '';
    const out = 'KNOWLEDGE FOR THIS QUESTION (picked by meaning; use it if it helps, never read it out; how-to-address-people lines in it are for customers, never for the admin):\n' + files.map((x) => `## ${x.title}\n${x.body}`).join('\n\n');
    if (cache.size > 60) cache.clear();
    cache.set(key, out);
    return out;
  } catch {
    return '';
  }
}
