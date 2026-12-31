/**
 * ROSE's built-in user guides. Added to the system prompt so ROSE can explain
 * every button and take the user there with navigate_app.
 * Personal / Student / Business users get ONLY their own guide. The admin gets all.
 */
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
import { ADMIN_SECRET } from './roseFiles/adminSecret'; // 🔒 Dec 19 2026: no main-admin knowledge
import { WHATS_NEW_USER } from './roseFiles/whatsNewUser';
import { plansFile } from './roseFiles/plansAndModes';
import { plansGuideFile } from './roseFiles/plansGuide';
import { AUTO_PILOT } from './roseFiles/autoPilot';
import { STORE_BUILDER } from './roseFiles/storeBuilder';
import { ORDER_SHIELD } from './roseFiles/orderShield';
import { FAKE_ORDERS_META } from './roseFiles/fakeOrdersMeta';
import { premiumFile } from './roseFiles/premiumPlan';
import { refreshLivePrices } from './roseFiles/livePrices';
import { roseShopsFile } from './roseFiles/roseShops';
import { SITE_TOUR } from './roseFiles/siteTour';
import { REPLY_STYLE } from './roseFiles/replyStyle';
import { BANK_GUARD } from './roseFiles/bankGuard';
import { premiumBenefitsFile } from './roseFiles/premiumBenefits';
import { CUSTOMER_ADDRESS } from './roseFiles/customerAddress';
import { VOICE_MESSAGES } from './roseFiles/voiceMessages';
import { TEAM_ACCESS } from './roseFiles/teamAccess';
import { FULL_ACCESS_PREMIUM } from './roseFiles/fullAccessPremium';
import { ROSE_MAPS } from './roseFiles/roseMaps';
import { FB_PAGE_SETUP } from './roseFiles/fbPageSetup'; // Dec 6 2026: Facebook page setup (Business + admin, LOCKED)
import { META_ADS } from './roseFiles/metaAds'; // Dec 6 2026 (owner): ads guide straight in the prompt (the KB sync had missed it)
import { ADS_STRATEGY } from './roseFiles/adsStrategy';
import { ADS_TARGET } from './roseFiles/adsTarget'; // 🔒 Dec 31 2026
import { META_SETUP } from './roseFiles/metaSetup'; // 🔒 Dec 30 2026 20:05
import { OFFICE_EXPERT } from './roseFiles/officeExpert'; // 🔒 Dec 30 2026
import { META_CONNECT } from './roseFiles/metaConnect';
import { PAGE_SCHEDULE } from './roseFiles/pageScheduleGuide'; // Dec 6 2026: schedule a Page video
import { CLEANUP_GUIDE } from './roseFiles/cleanupGuide';
import { BUSINESS_MENU } from './roseFiles/businessMenu';
import { whereIsWhat } from './roseFiles/whereIsWhat'; // 🔒 Dec 15 2026: each user's own map only
const WHERE_ASK = /কোথায়|কোথায়|কোথা থেকে|কোথায় থেকে|কিভাবে|কীভাবে|কোন বাটন|বাটন|বার|where|how do i|which button|হাতের লেখা|handwriting|অংক|অঙ্ক|বুঝি না|এজেন্ট|agent|মিরা|mira|arin|আরিন|zayan|জায়ান|naira|নাইরা/i;
import { PC_WORK } from './roseFiles/pcWork';
import { PC_LIKE_CLAUDE } from './roseFiles/pcLikeClaude'; // Dec 6 2026 21:37: the 5 PC bars + what ROSE does on the PC // Dec 6 2026 21:26: the 5 Business bars + what comes from the shop // Dec 6 2026 21:12: admin clean-up (+ one file per team member)
import { CLEANUP_ZAYAN } from './roseFiles/cleanupZayan';
import { CLEANUP_ARIN } from './roseFiles/cleanupArin';
import { CLEANUP_MIRA } from './roseFiles/cleanupMira';
import { CLEANUP_NAIRA } from './roseFiles/cleanupNaira';
import { websiteHelpFile } from './roseFiles/websiteHelp';
import { TEAM_PHONE_PC } from './roseFiles/teamPhonePc';

// load today's prices as soon as ROSE starts, so even her first answer uses them
void refreshLivePrices();

// Users: only the files their talk needs go with each reply (smaller prompt = lower AI cost, same answers).
const WANTS_PLANS = /option|অপশন|অপশান|ডাউনলোড|download|ট্রায়াল|ট্রায়াল|trial|ডিসকাউন্ট|discount|ছাড়|ছাড়|plan|প্ল্যান|প্লান|premium|প্রিমিয়াম|প্রিমিয়াম|price|দাম|টাকা|tk|credit|ক্রেডিট|package|প্যাকেজ|buy|কিন|subscription|mode|মোড|student|স্টুডেন্ট|business|বিজনেস|personal|পার্সোনাল|free|ফ্রি|key|কী|চাবি|lifetime|লাইফটাইম|offer|অফার|install|ইনস্টল/i;
const WANTS_STORE = /website|ওয়েবসাইট|ওয়েব|store|shop|দোকান|শপ|অনলাইন|online|myrosebd|demo|ডেমো|order|অর্ডার|product|প্রোডাক্ট|পণ্য|courier|কুরিয়ার|chat|চ্যাট/i;
// Nov 30 (owner): the two kinds of "what do you have" questions, said in many ways
const ASKS_FEATURES = /কী কী|কি কি|ফিচার|feature|কী পাবো|কি পাবো|কী আছে|কি আছে|বার|bar|বাটন|button|অপশন|option|মেনু|menu/i;
const ASKS_CAN_DO = /কী করতে পার|কি করতে পার|কী কাজ|কি কাজ|কী করবে|কি করবে|কী লাভ|কি লাভ|করানো যায়|কাজে লাগ|উপকার|সুবিধা|can you do|help me|what do you do/i;
const WANTS_NEW = /new|নতুন|update|আপডেট|added|যোগ/i;

// Dec 6 2026 (owner): any talk about ads / ad accounts / Business partner access → the two ads files (Business + admin)
const ADS_ASK = /অ্যাড(?!মিন|্রেস|ভান্স|ভাইস)|এডস|এড চাল|এড দে|বিজ্ঞাপন|বুস্ট|boost|\bads?\b|ad account|অ্যাকাউন্টে এড|campaign|ক্যাম্পেইন|ads manager|পার্টনার|partner|business id|বিজনেস আইডি|বিজনেস একাউন্ট|কানেক্ট এড|connect ads/i;
// Dec 6 2026 (owner): scheduling / uploading a Page video
const SCHEDULE_ASK = /সিডিউল|শিডিউল|schedule|কখন পোস্ট|কয়টায় পোস্ট|কয়টায় ছাড়|ভিডিও আপলোড|রিল আপলোড|reel|planner|প্ল্যানার/i;
// Dec 6 2026 21:12 (owner): clean-up / space / error log / crash / delete requests / failed jobs
const CLEANUP_ASK = /পরিষ্কার|পরিস্কার|ক্লিয়ার|ক্লিয়ার|clear|clean|জমে|ভরে|জায়গা|জায়গা|স্টোরেজ|storage|এরর|error|ক্র্যাশ|crash|delete request|ডিলিট রিকোয়েস্ট|ফেইল|failed|self-test|সেলফ টেস্ট|এআই হেলথ|ai health/i;
const FB_PAGE_ASK = /(ফেসবুক|facebook|fb|এফবি).{0,25}(পেজ|পেইজ|page)|(পেজ|পেইজ|page).{0,25}(সাজা|প্রফেশনাল|professional|সেটিং|setting|চেক|check)/i;

// 🔒 Dec 9 2026 (owner OK "খরচ কমাও"): the same files as a list, so live voice can send only the core and give the
// rest on demand (roseFiles/guideOnDemand.ts). getRoseGuide() is unchanged: it joins this list.
export function getRoseGuide(mode: string | null | undefined, isAdmin: boolean, recentText = ''): string {
  return getRoseGuideParts(mode, isAdmin, recentText).join('\n\n');
}
/** The always-needed part for live voice: app settings, phone actions, the user's own mode file. */
export function roseGuideCore(mode: string | null | undefined): string {
  return [COMMON, ACTIONS, mode === 'business' ? BUSINESS : mode === 'student' ? STUDENT : PERSONAL].join('\n\n');
}
export function getRoseGuideParts(mode: string | null | undefined, isAdmin: boolean, recentText = ''): string[] {
  // Dec 1 2026 (owner: "চাপা পড়ে যায়"): the admin used to get ALL ~33 files with EVERY reply, so his Maya tone and
  // language were buried. Now he too gets only the files his words need (same picking as users, plus admin files).
  if (isAdmin) {
    const a = recentText || '';
    const asks = (re: RegExp) => re.test(a);
    return [
      ...getRoseGuideParts('business', false, a || 'x'),
      ADMIN_SECRET,
      asks(WHERE_ASK) ? whereIsWhat(null, true) : '',
      asks(/pitch|পিচ|বিক্রি|sell|মার্কেটিং|marketing|কাস্টমার আনা|প্রচার|বিজ্ঞাপন/i) ? ADMIN_PITCH : '',
      asks(WANTS_STORE) || asks(/ডিজাইন|design|ডেমো|demo/i) ? roseShopsFile(true) : '',
      asks(/স্টুডেন্ট|student|ছাত্র/i) ? STUDENT : '',
      asks(/পার্সোনাল|personal/i) ? PERSONAL : '',
      asks(FB_PAGE_ASK) ? FB_PAGE_SETUP : '',
      asks(ADS_ASK) ? META_ADS + '\n\n' + META_CONNECT : '',
      asks(SCHEDULE_ASK) ? PAGE_SCHEDULE : '',
      asks(CLEANUP_ASK) ? [CLEANUP_GUIDE, CLEANUP_ZAYAN, CLEANUP_ARIN, CLEANUP_MIRA, CLEANUP_NAIRA].join('\n\n') : '',
    ].filter(Boolean);
  }
  const own = mode === 'business' ? BUSINESS : mode === 'student' ? STUDENT : PERSONAL;
  const t = recentText || '';
  // without any recent text (first message) keep everything, so nothing is missing
  const all = !t.trim();
  return [
    COMMON,
    all || WHERE_ASK.test(t) ? whereIsWhat(mode, false) : '',
    // Dec 6 2026 11:06 (owner): maps & weather
    all || /ম্যাপ|map|কোথায়|যেতে|যাব|কতক্ষণ|কতক্ষন|দূর|রাস্তা|যানজট|জ্যাম|traffic|লোকেশন|location|আবহাওয়া|weather|বৃষ্টি/i.test(t) ? ROSE_MAPS : '',
    all || /টাইপ|লিখে|লেখা|ভয়েস|ভয়েজ|মুখে|দুটোই|দুইটাই|মাইক|mic|voice|text/i.test(t) ? REPLY_STYLE : '',
    all || /এক্সেস|অ্যাক্সেস|access|ব্যাংক|bank|বাটন|দেখাও|চালু/i.test(t) ? BANK_GUARD : '',
    // Nov 30 (owner): what ROSE gives, short list first then one bar in detail
    all || ASKS_FEATURES.test(t) ? FEATURE_TOUR : '',
    // Nov 30 (owner): "তুমি কী করতে পারো" — own mode first; another mode only when it is named
    all || ASKS_CAN_DO.test(t) ? [CAN_DO_INTRO, own === BUSINESS ? CAN_DO_BUSINESS : own === STUDENT ? CAN_DO_STUDENT : CAN_DO_PERSONAL].join('\n') : '',
    ASKS_CAN_DO.test(t) && own !== PERSONAL && /পার্সোনাল|personal|ব্যক্তিগত/i.test(t) ? CAN_DO_PERSONAL : '',
    ASKS_CAN_DO.test(t) && own !== STUDENT && /স্টুডেন্ট|student|ছাত্র|পড়াশোনা/i.test(t) ? CAN_DO_STUDENT : '',
    ASKS_CAN_DO.test(t) && own !== BUSINESS && /বিজনেস|business|ব্যবসা/i.test(t) ? CAN_DO_BUSINESS : '',
    // 🔒 Dec 18 2026 (owner OK): the team works on the phone and the PC
    all || mode === 'business' || /বিজনেস|business|ব্যবসা|টিম|team|এজেন্ট|agent|পিসি|pc|কম্পিউটার|computer|ল্যাপটপ|laptop|মোবাইল|mobile|ফোনে|মিরা|mira|আরিন|arin|জায়ান|zayan|নাইরা|naira/i.test(t) ? TEAM_PHONE_PC : '',
    ACTIONS,
    own,
    all || WANTS_PLANS.test(t) ? plansFile() : 'PLANS, PREMIUM, STORE: ask ROSE about plans, prices, Premium or a website and the details come.',
    all || WANTS_PLANS.test(t) || WANTS_STORE.test(t) ? plansGuideFile() : '',
    all || WANTS_PLANS.test(t) || WANTS_STORE.test(t) || mode === 'business' || /auto|অটো|ডিসকাউন্ট|discount|ছাড়|ছাড়|approval|অনুমোদন/i.test(t) ? AUTO_PILOT : '',
    all || WANTS_PLANS.test(t) ? premiumFile() : '',
    all || WANTS_PLANS.test(t) || /বছর|yearly|year/i.test(t) ? YEARLY_PREMIUM : '',
    // Nov 30 (owner): every "Premium নিলে কী পাবো / নিলাম, এখন কী আছে" question (live price, list, his end date)
    all || /premium|প্রিমিয়াম|প্রিমিয়াম|প্রিমিয়ার|সুবিধা|লাভ|বাড়তি|অতিরিক্ত|নিলাম|কিনলাম/i.test(t) ? premiumBenefitsFile() : '',
    all || mode === 'business' || /কাস্টমার|customer|ক্রেতা|স্যার|ম্যাডাম/i.test(t) ? CUSTOMER_ADDRESS : '',
    all || /staff|স্টাফ|টিম|team|ম্যানেজার|manager|সাপোর্ট|support|moderator|মডারেটর|অ্যাক্সেস|access|কয়জন|কতজন/i.test(t) ? TEAM_ACCESS : '',
    all || /full access|ফুল অ্যাক্সেস|ফুল এক্সেস|staff|স্টাফ|কর্মী|ম্যানেজার|manager|premium|প্রিমিয়াম/i.test(t) ? FULL_ACCESS_PREMIUM : '',
    all || /ভয়েস মেসেজ|ভয়েজ মেসেজ|voice message|voice note|অডিও|audio|মেসেঞ্জার|messenger|হোয়াটসঅ্যাপ|whatsapp/i.test(t) ? VOICE_MESSAGES : '',
    all || mode === 'business' || /pixel|পিক্সেল|analytics|অ্যানালিটিক্স|wordpress|ওয়ার্ডপ্রেস|shopify|wix|নিজের ওয়েবসাইট|অন্য ওয়েবসাইট|connect|কানেক্ট|যুক্ত/i.test(t) ? CONNECT_SITES : '',
    all || WANTS_STORE.test(t) || mode === 'business' ? STORE_BUILDER : '',
    all || mode === 'business' ? BUSINESS_MENU : '',
    /পিসি|পিসিতে|কম্পিউটার|computer|\bpc\b|ল্যাপটপ|laptop|ড্র্যাগ|drag|টেনে|রাইট ক্লিক|right.?click|স্ক্রিন পড়|read the screen|কপি করা|clipboard|থামো/i.test(t) ? (mode === 'business' ? `${PC_WORK}\n${PC_LIKE_CLAUDE}` : 'ROSE ON THE PC (PC control) is a BUSINESS plan feature: say so in one line and how to take Business; Personal/Student have WRITER.') : '',
    all || WANTS_STORE.test(t) || /দেখাও|ঘুরিয়ে|ঘুরাই|স্ক্রল|scroll|নিচে যাও|ঢোকো|tour/i.test(t) ? SITE_TOUR : '',
    all || WANTS_STORE.test(t) || /দেখাও|ঘুরিয়ে|ডিজাইন|design/i.test(t) ? roseShopsFile(false) : '',
    all || WANTS_STORE.test(t) || mode === 'business' || /ফেক|fake|ব্লক|block|shield|শিল্ড|ডুপ্লিকেট|duplicate|otp|ওটিপি/i.test(t) ? ORDER_SHIELD : '',
    /ফেক|fake|এক্সক্লুড|exclude|বাদ.?তালিকা|conversion|কনভার্শন|পিক্সেল|pixel|অ্যাডস? ম্যানেজার|ads manager|রিটার্ন কাস্টমার|confirmedpurchase|real sales/i.test(t) ? FAKE_ORDERS_META : '', // 🔒 Dec 13 2026
    all || WANTS_NEW.test(t) ? WHATS_NEW_USER : '',
    // Dec 6 2026 (owner): Facebook page setup — Business only (others get the one-line answer inside the file's first line)
    FB_PAGE_ASK.test(t) ? (mode === 'business' ? FB_PAGE_SETUP : 'FACEBOOK PAGE SETUP is a BUSINESS plan feature: say so in one line and how to take Business.') : '',
    SCHEDULE_ASK.test(t) ? (mode === 'business' ? PAGE_SCHEDULE : 'SCHEDULING PAGE VIDEOS by ROSE is a BUSINESS plan feature: say so in one line and how to take Business.') : '',
    ADS_ASK.test(t) ? (mode === 'business' ? META_ADS + '\n\n' + META_CONNECT : 'FACEBOOK / INSTAGRAM ADS by ROSE are a BUSINESS plan feature: say so in one line and how to take Business.') : '',
    all || /community|কমিউনিটি|ছবি দেখা|আমার নাম দেখা|কতজন/i.test(t) ? COMMUNITY : '',
    all || /gmail|জিমেইল|জিমেল|google|গুগল|login|লগইন|লগিন|sign in|সাইন ইন/i.test(t) ? GMAIL_LOGIN : '',
    all || /update|আপডেট|apk|এপিকে|ডাউনলোড|download|beta|বেটা|সমস্যা|problem|report|রিপোর্ট|গ্রুপ|group|version|ভার্সন/i.test(t) ? BETA_UPDATE : '',
    'You may explain every mode and plan to anyone, but only DO the tools of this user\'s own mode. Never describe the Admin panel to normal users.',
  ].filter(Boolean);
}

// 🔒 Dec 9 2026 (owner OK "খরচ কমাও"): one guide file by its name, for live voice's read_rose_guide tool
// (roseFiles/guideOnDemand.ts). Business-only files give the same one line as before to Personal / Student users.
export const GUIDE_TOPICS: Record<string, string> = {
  app_settings: 'Settings bars and app buttons',
  where_is_what: 'where each button is and what it does, for THIS user only (study help: sums, handwriting; Business: the 5 agents)',
  feature_tour: 'what ROSE gives, all bars in short',
  can_do: 'what ROSE can do for this user',
  personal_mode: 'Personal mode', student_mode: 'Student mode', business_mode: 'Business mode guide',
  business_menu: 'Business menu bars', plans: 'plans, 3 modes, website prices', premium: 'ROSE Premium, free use, benefits, yearly',
  website_help: 'help a website customer set up / run their shop: free address (subdomain), own domain DNS, publish, sharing the link, when to give our WhatsApp',
  auto_pilot: 'Auto-pilot, discount rules, approvals', store_builder: 'make a myrosebd.com website', ready_shops: 'our ready shop designs / demo shops',
  site_tour: 'ROSE TOUR of a site', order_shield: 'Order Shield, fake / duplicate orders, OTP, block', customer_address: "how to address a shop's customers",
  team_access: 'staff, manager, moderator, access', connect_sites: 'connect another website, pixel, WordPress/Shopify', voice_messages: 'voice messages on Messenger/WhatsApp',
  maps: 'maps, route, traffic, weather', reply_style: 'voice vs typed replies', bank_guard: 'bank apps safety', community: 'community',
  gmail_login: 'Gmail / Google login', updates: 'app update, APK, beta, problems', whats_new: "what's new",
  office_expert: 'Word and Excel: formats of applications, CV, cover letter, letters; Excel sheets, formulas, how-to',
  fb_page_setup: 'Facebook page setup', ads: 'Facebook/Instagram ads, ad account, partner', meta_setup: 'everything between a shop and Meta: Pixel, token, visits / orders / cancels reaching Meta, domain, terms, lists; what ARIN does and what the owner does with links', ads_target: 'WHO should see an ad: finding the right people for any shop, ages, places, interests, groups, first line and buttons for them', ads_strategy: 'which ad goal, budget, reading results, when to raise / lower / stop an ad, rejected ads, what ROSE does with ads herself', schedule: 'schedule a Page video',
  pc: 'ROSE on the PC', admin_panel: 'ROSE company Admin panel bars (owner only; NOT a shop admin — for shop admin bars use website_admin)', admin_pitch: 'how to sell / market ROSE (admin)', site_studio: 'SITE STUDIO (admin)',
  cleanup: 'clean-up, storage, errors, crashes (admin)',
};
export function guideByTopic(topic: string, mode: string | null | undefined, isAdmin: boolean): string {
  const biz = isAdmin || mode === 'business';
  const own = mode === 'business' ? BUSINESS : mode === 'student' ? STUDENT : PERSONAL;
  const onlyBiz = (what: string) => `${what} is a BUSINESS plan feature: say so in one line and how to take Business.`;
  switch (topic) {
    case 'app_settings': return COMMON;
    case 'where_is_what': return whereIsWhat(mode, isAdmin);
    case 'feature_tour': return FEATURE_TOUR;
    case 'can_do': return [CAN_DO_INTRO, own === BUSINESS ? CAN_DO_BUSINESS : own === STUDENT ? CAN_DO_STUDENT : CAN_DO_PERSONAL].join('\n');
    case 'personal_mode': return PERSONAL;
    case 'student_mode': return STUDENT;
    case 'business_mode': return `${BUSINESS}\n\n${TEAM_PHONE_PC}`;
    case 'business_menu': return BUSINESS_MENU;
    case 'plans': return [plansFile(), plansGuideFile(), TEAM_PHONE_PC].join('\n\n');
    case 'premium': return [premiumFile(), premiumBenefitsFile(), YEARLY_PREMIUM].join('\n\n');
    case 'auto_pilot': return AUTO_PILOT;
    case 'website_help': return websiteHelpFile();
    case 'store_builder': return STORE_BUILDER;
    case 'ready_shops': return roseShopsFile(isAdmin);
    case 'site_tour': return SITE_TOUR;
    case 'order_shield': return ORDER_SHIELD;
    case 'fake_orders_meta': return FAKE_ORDERS_META;
    case 'customer_address': return CUSTOMER_ADDRESS;
    case 'team_access': return TEAM_ACCESS;
    case 'connect_sites': return CONNECT_SITES;
    case 'voice_messages': return VOICE_MESSAGES;
    case 'maps': return ROSE_MAPS;
    case 'reply_style': return REPLY_STYLE;
    case 'bank_guard': return BANK_GUARD;
    case 'community': return COMMUNITY;
    case 'gmail_login': return GMAIL_LOGIN;
    case 'updates': return BETA_UPDATE;
    case 'whats_new': return WHATS_NEW_USER; // 🔒 Dec 19 2026: no main-admin news for ROSE
    case 'fb_page_setup': return biz ? FB_PAGE_SETUP : onlyBiz('FACEBOOK PAGE SETUP');
    case 'office_expert': return OFFICE_EXPERT; // 🔒 Dec 30 2026
    case 'ads_target': return ADS_TARGET; // 🔒 Dec 31 2026
    case 'ads_strategy': return ADS_STRATEGY; // 🔒 Dec 28 2026
    case 'meta_setup': return META_SETUP; // 🔒 Dec 30 2026
    case 'ads': return biz ? META_ADS + '\n\n' + META_CONNECT : onlyBiz('FACEBOOK / INSTAGRAM ADS by ROSE');
    case 'schedule': return biz ? PAGE_SCHEDULE : onlyBiz('SCHEDULING PAGE VIDEOS by ROSE');
    case 'pc': return biz ? `${PC_WORK}\n${PC_LIKE_CLAUDE}` : 'ROSE ON THE PC (PC control) is a BUSINESS plan feature: say so in one line and how to take Business; Personal/Student have WRITER.';
    case 'admin_panel': return isAdmin ? ADMIN : 'Never describe the Admin panel to normal users.';
    case 'admin_pitch': return isAdmin ? ADMIN_PITCH : '';
    case 'site_studio': return ''; // 🔒 Dec 19 2026: main admin is not ROSE's knowledge
    case 'cleanup': return isAdmin ? [CLEANUP_GUIDE, CLEANUP_ZAYAN, CLEANUP_ARIN, CLEANUP_MIRA, CLEANUP_NAIRA].join('\n\n') : '';
    default: return '';
  }
}
