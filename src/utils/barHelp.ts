/**
 * LOCKED (owner, Nov 30 2026 — approved demo "InfoBox-demo"): the short Bengali "ℹ️ এই বারে কী করবেন" text for every bar.
 * One file for all of ROSE: Settings / WORKSPACE pages (by the page title), Admin pages ('adm.<view>') and the shop's
 * WEBSITE ADMIN bars ('store.<tab>'). ROSE reads the same text when someone asks what a bar is for. Its own file.
 * Each entry: [what the bar is for, ...short steps].
 */
export type BarHelp = [string, ...string[]];

/** title → help. Titles are matched without their number ("05 CHATS & MEMORY" = "CHATS & MEMORY"). */
const BY_TITLE: Record<string, BarHelp> = {
  // ---------- Settings
  'ABOUT & GUIDE': ['ROSE কীভাবে চালাবেন, ROSE ঠিক আছে কিনা আর ROSE সম্পর্কে তথ্য।', 'HEALTH CHECK: সব ঠিক চলছে কিনা দেখুন', 'HOW TO USE: ধাপে ধাপে শিখুন'],
  CONNECTIONS: ['নিজের ফ্রি Gemini (ভয়েস) আর Groq (লেখা) key এখানে বসান। Premium থাকলে key লাগে না।', 'Get Key চেপে key আনুন', 'ঘরে বসিয়ে SAVE দিন — READY দেখালে কাজ করছে'],
  'ROSE & YOU': ['আপনার নাম, ROSE-এর কথা বলার ধরন আর কণ্ঠ এক জায়গায়।', 'A: আপনার নাম ও ভাষা', 'C: কণ্ঠ বাছুন, TEST চেপে শুনুন'],
  'VOICE & LANGUAGE': ['ROSE কীভাবে কথা বলবে: আপনার নাম, ভাষা, কণ্ঠ, গতি আর আওয়াজ।', 'YOUR NAME-এ আপনার নাম দিন', 'VOICE থেকে কণ্ঠ বাছুন, Test করে শুনুন'],
  'PHONE CONTROL': ['ROSE ফোনের অ্যাপ খোলা, কল, মেসেজ পড়া — এসবের অনুমতি। শুধু ROSE Android অ্যাপে কাজ করে।', 'যে অনুমতি বন্ধ, তার পাশে ALLOW চাপুন', 'ফোনের সেটিংয়ে ROSE চালু করে ফিরে আসুন'],
  'CHATS & MEMORY': ['আগের কথোপকথন আর ROSE আপনার সম্পর্কে যা মনে রাখে।', 'কোনো চ্যাট মুছতে পাশের 🗑 চাপুন', 'সব মুছতে CLEAR ALL (ফেরত আসে না)'],
  PREMIUM: ['আপনার প্ল্যান, কত ROSE টোকেন বাকি, আর টোকেন কেনা।', 'টোকেন শেষ হলে এখান থেকে প্যাকেজ নিন', 'টাকা পাঠানোর পর TrxID দিন'],
  'PRIVACY CONTROLS': ['আপনার তথ্য কী রাখা হয় আর কীভাবে মুছবেন।', 'চ্যাট বা মেমোরি মুছতে পারবেন', 'অ্যাকাউন্ট মুছতে MY ACCOUNT খুলুন'],
  'MY ACCOUNT': ['আপনার Gmail, প্ল্যান আর লগআউট / অ্যাকাউন্ট মোছা।'],
  'MY TASK LIST': ['আপনাকে দেওয়া কাজের তালিকা। কাজ শেষ হলে টিক দিন।'],
  // ---------- Settings → inside pages
  'HEALTH CHECK': ['ROSE-এর মাইক, ভয়েস, key আর ইন্টারনেট ঠিক আছে কিনা — এক চাপে দেখুন।', 'কোনো লাইন লাল হলে তার পাশের লেখা অনুযায়ী ঠিক করুন'],
  'HOW TO USE': ['ROSE কীভাবে চালাবেন — ছোট ছোট ধাপে।'],
  'ABOUT ROSE': ['ROSE-এর সংস্করণ, নির্মাতা আর যোগাযোগ।'],
  'ASSISTANT NAME': ['সহকারীর নাম ROSE — এটা বদলানো যায় না।'],
  'YOUR NAME': ['ROSE আপনাকে যে নামে ডাকবে।', 'নাম লিখে SAVE দিন'],
  LANGUAGE: ['ROSE কোন ভাষায় কথা বলবে ও লিখবে।', 'তালিকা থেকে ভাষা বাছুন'],
  'BANGLA DIALECT': ['বাংলার কোন আঞ্চলিক ঢঙে ROSE কথা বলবে (নোয়াখালী, চট্টগ্রাম…)।'],
  VOICE: ['ROSE-এর কণ্ঠ বাছুন।', 'একটা কণ্ঠ বেছে Test চেপে শুনুন'],
  'VOICE MODEL': ['কোন AI মডেল দিয়ে ভয়েস চলবে। না বুঝলে যেমন আছে তেমন রাখুন।'],
  'SPEECH SPEED': ['ROSE কত দ্রুত বা ধীরে কথা বলবে।'],
  VOLUME: ['ROSE-এর কণ্ঠের আওয়াজ।'],
  PERSONALITY: ['ROSE কেমন স্বভাবে কথা বলবে: বন্ধুর মতো, পেশাদার, মজার…'],
  'RESPONSE STYLE': ['উত্তর ছোট হবে না বিস্তারিত।'],
  'MIC & LISTENING': ['মাইক কীভাবে শুনবে: কতটা আওয়াজে চালু হবে, কতক্ষণ থামলে বুঝবে কথা শেষ।'],
  'MIC TEST': ['মাইক ঠিক কাজ করছে কিনা পরীক্ষা করুন।', 'কিছু বলুন — দাগ নড়লে মাইক ঠিক আছে'],
  'MICROPHONE PERMISSION': ['ব্রাউজার বা ফোনকে মাইক ব্যবহারের অনুমতি দিন।'],
  SENSITIVITY: ['কতটা নিচু আওয়াজেও ROSE শুনবে। চারপাশে শব্দ বেশি হলে কমিয়ে দিন।'],
  'BACKGROUND CALL': ['অ্যাপ থেকে বের হলেও ROSE শুনতে থাকবে কিনা (শুধু Android অ্যাপ)।'],
  'CHAT MODEL OVERRIDE': ['লেখার উত্তরে কোন AI মডেল চলবে — বদলাতে চাইলে এখানে।'],
  'CUSTOM MODEL': ['নিজের পছন্দের মডেলের নাম লিখে দিন (অভিজ্ঞদের জন্য)।'],
  'AUTO FALLBACK': ['একটা AI বন্ধ থাকলে নিজে থেকে অন্যটা দিয়ে উত্তর দেবে।'],
  'API KEY SECURITY': ['আপনার key কোথায় থাকে — শুধু আপনার ফোনে, কোথাও পাঠানো হয় না।'],
  'APP STATUS': ['ROSE-এর এখনকার অবস্থা: ভয়েস, key, ইন্টারনেট।'],
  'SYSTEM INFO': ['ফোন / ব্রাউজার আর ROSE-এর সংস্করণের তথ্য — সমস্যা জানাতে কাজে লাগে।'],
  'ERROR LOG': ['ROSE-এ কী কী ভুল হয়েছে তার তালিকা — সমস্যা জানাতে কপি করে পাঠান।'],
  'FIND PROBLEMS': ['ROSE নিজে খুঁজে দেখে কোথায় সমস্যা।'],
  'DEVELOPER TOOLS': ['অভিজ্ঞদের জন্য পরীক্ষার যন্ত্র।'],
  'QUICK ACTIONS': ['এক চাপে দরকারি কাজ: চ্যাট মোছা, মেমোরি মোছা ইত্যাদি।'],
  'CHAT HISTORY': ['আগের কথোপকথন রাখা হবে কিনা আর কতদিন।'],
  "ROSE'S MEMORY": ['ROSE আপনার সম্পর্কে যা মনে রাখে — দেখুন, যোগ করুন বা মুছুন।'],
  'STORED INFO': ['এই ফোনে ROSE কী কী তথ্য রেখেছে।'],
  'PRIVACY POLICY & TERMS': ['গোপনীয়তার নীতি আর ব্যবহারের শর্ত।'],
  'ACCOUNT & DATA DELETE': ['অ্যাকাউন্ট আর সব তথ্য একেবারে মুছে ফেলা (ফেরত আসে না)।'],
  'CUSTOMER PANEL': ['কাস্টমাররা Premium কেনার সময় যা দেখে — অ্যাডমিনের জন্য দেখার পাতা।'],
  // ---------- WORKSPACE
  WORKSPACE: ['আপনার কাজ, পড়াশোনা, ব্যবসা আর ওয়েবসাইট — দল বেছে ভেতরে ঢুকুন।'],
  MODE: ['ROSE আপনাকে কোন কাজের জন্য সাজাবে: PERSONAL, STUDENT না BUSINESS।', 'একটা বাছুন — বারগুলো সেই অনুযায়ী বদলে যাবে'],
  PERSONAL: ['নিজের দৈনন্দিন কাজ: রিমাইন্ডার, কন্টেন্ট আর লেখা।'],
  STUDENT: ['পড়াশোনা: নোট, পড়ার রুটিন আর অনুশীলন পরীক্ষা।'],
  BUSINESS: ['ব্যবসার সব কিছু: প্রোফাইল, পণ্য, অর্ডার, কমেন্ট, ভিজিটর আর টিমের পরামর্শ।', 'প্রথমে BUSINESS PROFILE পূরণ করুন', 'তারপর পণ্য আর FAQ দিন — ROSE এখান থেকেই উত্তর দেয়'],
  WEBSITE: ['আপনার ROSE ওয়েবসাইট (দোকান) আর ডোমেইন।'],
  'TASKS & REMINDERS': ['কাজ আর রিমাইন্ডার লিখে রাখুন; সময় হলে ROSE মনে করিয়ে দেবে।', '+ চেপে কাজ লিখুন', 'সময় দিন, শেষ হলে টিক দিন'],
  'CONTENT STUDIO': ['পোস্ট, ভিডিও বা লেখার আইডিয়া জমিয়ে রাখুন।', '+ চেপে আইডিয়া লিখুন'],
  NOTES: ['পড়ার নোট লিখে রাখুন; ROSE পরে বুঝিয়ে দিতে পারে।', '+ চেপে নোট লিখুন'],
  'STUDY ROUTINE': ['প্রতিদিনের পড়ার সময়সূচি।', 'বিষয় আর সময় দিন'],
  'PRACTICE TESTS': ['নিজেকে যাচাই করতে অনুশীলন পরীক্ষা ও নম্বর।', '+ চেপে পরীক্ষা যোগ করুন'],
  WRITER: ['ROSE দিয়ে পোস্ট, ক্যাপশন, পণ্যের বিবরণ, চিঠি বা মেসেজ লেখান।', 'কী লিখতে চান লিখুন', 'লেখা হলে কপি করে ব্যবহার করুন'],
  'MY STORE': ['আপনার ROSE ওয়েবসাইট: পণ্য, অর্ডার, ডিজাইন আর ডেলিভারি।', 'ডিজাইন বাছুন বা দোকান খুলুন', 'পণ্য যোগ করে PUBLISH দিন'],
  'MY DOMAIN': ['নিজের ডোমেইন (.com ইত্যাদি) দোকানে লাগানো।', '২টা DNS রেকর্ড বসান বা DNS key দিন', 'CONNECT TO MY STORE চাপুন'],
  'CUSTOMER CHECK': ['মোবাইল নম্বর দিয়ে কাস্টমারের কুরিয়ার ইতিহাস দেখুন — ভালো না ঝুঁকিপূর্ণ।', 'নম্বর লিখে CHECK চাপুন'],
  'START HERE · GUIDE': ['ব্যবসা চালু করতে কোন কাজ বাকি, তার তালিকা আর %।'],
  'ROSE · BUSINESS INFO': ['ROSE আপনার ব্যবসা সম্পর্কে কতটা জানে আর কী বাকি।', 'যে লাইন অসম্পূর্ণ, চাপলে সেই বার খোলে'],
  'TEAM LIVE': ['মিরা, আরিন, জায়ান আর নাইরা এখন কী কাজ করছে — লাইভ।', 'নিচে কাজ লিখে কাকে দেবেন বাছুন'],
  'PAGE INBOX · LIVE': ['Facebook পেজের কমেন্ট: মিরা নিজে উত্তর দেয়, বড় ছাড় বা সমস্যা হলে আপনাকে জিজ্ঞেস করে।', 'CONNECT FACEBOOK দিয়ে পেজ যুক্ত করুন', 'আপনার সিদ্ধান্ত লাগলে YES / NO দিন'],
  VISITORS: ['আপনার ওয়েবসাইটে কে আসছে, কোথা থেকে আসছে আর কী কিনছে — সব এখানে।', 'উপরে TODAY / 7 DAYS / 30 DAYS বাছুন', 'FROM WHERE-এ দেখুন কোথা থেকে বেশি আসে', 'Facebook Pixel ID বসিয়ে SAVE দিন'],
  'HELP & FEEDBACK': ['সমস্যা জানান, টেস্টার গ্রুপে যোগ দিন বা ROSE টিমকে কল / WhatsApp করুন।', 'REPORT A PROBLEM-এ লিখে পাঠান', 'উত্তর নোটিফিকেশনে আসবে'],
  'APP UPDATE': ['ফোনের ROSE কোন সংস্করণে আছে আর নতুনটা এসেছে কিনা।', 'নতুন এলে UPDATE NOW চাপুন', 'তারপর Install চাপুন'],
  'CONNECT MY WEBSITE': ['অন্য জায়গায় বানানো ওয়েবসাইট (WordPress, Shopify, Wix…) ROSE-এর সাথে যুক্ত করুন — ROSE PREMIUM-এর সুবিধা।', 'ঠিকানা লিখে GET MY CODE চাপুন', 'COPY CODE করে সাইটের Header-এ বসান', 'Pixel / Google Analytics ID দিয়ে SAVE'],
  'TEAM IDEAS': ['দিনে ২–৩ বার টিম আপনার ব্যবসা দেখে পরামর্শ দেয়, নাইরা যাচাই করে।', 'পছন্দ হলে YES, পরে দেখতে LATER', 'সময় আর ভয়েস / Gmail SETTINGS-এ বদলান'],
  'BUSINESS PROFILE': ['দোকানের নাম, মালিক, ফোন, ঠিকানা, ডেলিভারি, পেমেন্ট — ROSE এখান থেকে কাস্টমারকে উত্তর দেয়।', 'ঘরের ভেতরের নম্বর দেওয়া হিন্ট দেখে পূরণ করুন', 'SAVE দিন'],
  'AI REPLY CONTROL': ['ROSE কাস্টমারকে কীভাবে উত্তর দেবে: সর্বোচ্চ ছাড়, ভাষার ধরন, কোন বিষয়ে কথা বলবে না।', 'সর্বোচ্চ ছাড় % দিন', 'SAVE দিন'],
  DASHBOARD: ['আজকের অর্ডার, বিক্রি আর খরচের হিসাব এক নজরে।'],
  'PRODUCTS & SERVICES': ['আপনার পণ্য বা সেবা, দাম আর স্টক — ROSE এখান থেকে দাম বলে।', '+ চেপে পণ্য যোগ করুন', 'স্টক কমলে ROSE জানাবে'],
  CUSTOMERS: ['আপনার কাস্টমারদের তালিকা আর তাদের অর্ডার।'],
  ORDERS: ['সব অর্ডার: নতুন, পাঠানো, ডেলিভারি আর বাতিল।', 'অর্ডার খুলে অবস্থা বদলান', 'কুরিয়ারে পাঠান'],
  EXPENSES: ['ব্যবসার খরচ লিখে রাখুন; লাভ-ক্ষতির হিসাব হয়।', '+ চেপে খরচ যোগ করুন'],
  FAQ: ['কাস্টমার প্রায়ই যা জিজ্ঞেস করে, তার উত্তর — ROSE এখান থেকে উত্তর দেয়।', '+ চেপে প্রশ্ন আর উত্তর লিখুন'],
  'DISCOUNT RULES': ['কোন পণ্যে কত ছাড় দেওয়া যাবে; বেশি চাইলে ROSE আপনাকে জিজ্ঞেস করে।'],
  'APPROVAL REQUESTS': ['যেসব বিষয়ে আপনার সিদ্ধান্ত লাগবে (বড় ছাড় ইত্যাদি)।', 'YES বা NO দিন — Gmail-এও আসে'],
  COURIERS: ['Steadfast, Pathao, RedX — কুরিয়ারের key বসিয়ে অর্ডার পাঠান।', 'key বসিয়ে SAVE আর TEST দিন'],
  'WHATSAPP · MESSENGER · WEBSITE CHAT': ['WhatsApp, Messenger আর ওয়েবসাইট চ্যাটের key — ROSE সেখানে উত্তর দেবে।'],
  'MYROSEBD.COM BUSINESS': ['ওয়েবসাইট মালিকদের জন্য ROSE-এর ব্যবসার বার।'],
  'MYROSEBD.COM': ['ROSE সাপোর্ট: কল, WhatsApp আর প্ল্যান সম্পর্কে সাহায্য।'],
  'MY STAFF': ['দোকানের স্টাফ: কে কোন কাজ দেখতে পারে, তাদের চোখে দোকান কেমন।'],
  'MY DETAILS': ['আপনার Gmail আর সাপোর্ট ID।'],
  'WEBSITE ADMIN': ['আপনার দোকানের অ্যাডমিন: অর্ডার, পণ্য, ডিজাইন আর সব সেটিং।'],
};

/** Admin → bar (AdminView id) */
const ADMIN: Record<string, BarHelp> = {
  guide: ['কোন বার কোথায় আর কী কাজ করে — অ্যাডমিনের গাইড।'],
  dashboard: ['ROSE-এর মোট ব্যবহারকারী, Premium, আজ নতুন আর সক্রিয় কতজন।'],
  visit_board: ['কে কোথা থেকে এসেছে, এসে কী করল, এখন কী হচ্ছে।'],
  income: ['ROSE থেকে আয়ের হিসাব — দিন আর মাস অনুযায়ী।'],
  users: ['সব ব্যবহারকারী: Gmail দিয়ে খুঁজুন, Premium দিন, বন্ধ বা লগআউট করুন।', 'Gmail-এ চাপলে বিস্তারিত খোলে'],
  ai_key: ['Premium-এর Gemini আর Groq key, আর খরচের হিসাব।'],
  payments: ['ব্যবহারকারীর পাঠানো টাকা — যাচাই করে APPROVE দিন।'],
  plans: ['ROSE প্যাকেজের দাম আর টোকেন বদলান।'],
  gifts: ['ফ্রি Premium দেওয়ার গিফট কোড বানান।'],
  logins: ['কে কখন লগইন করেছে।'],
  website_builder: ['সব ওয়েবসাইট (দোকান) আর ডেমো।'],
  website_access: ['Gmail দিয়ে কাউকে ওয়েবসাইট প্ল্যান দিন।'],
  site_switches: ['প্রতি দোকানে ROSE-এর নাম / "Made with ROSE" চালু-বন্ধ।'],
  support_id: ['দোকানের SUPPORT ID দিয়ে তার অ্যাডমিন খুলুন।'],
  site_reviews: ['myrosebd.com-এর রিভিউ দেখুন ও সামলান।'],
  businesses: ['সব ব্যবসার তালিকা আর তথ্য।'],
  site_studio: ['একটা দোকানের বড় ডিজাইন বদল ROSE দিয়ে — দেখে SAVE বা REVERT।'],
  notify_all: ['সব ব্যবহারকারীকে একসাথে নোটিফিকেশন পাঠান।'],
  admin_sms: ['আপনার নিজের SMS অ্যাকাউন্ট (অ্যাডমিনের জন্য)।'],
  reports: ['ব্যবহারকারীদের রিপোর্ট আর মতামত — উত্তর দিন।'],
  autopilot: ['সব ব্যবসার AUTO-PILOT অবস্থা।'],
  videos: ['YouTube টিউটোরিয়াল ভিডিওর লিংক।'],
  dev_profile: ['ওয়েবসাইটে ডেভেলপারদের তথ্য (MD YOUSUF KHAN · MD IMTIAZ KHAN)।'],
  team_activity: ['টিমের এজেন্টরা কী কাজ করেছে।'],
  team_list: ['ইমতিয়াজের কাজের তালিকা — PC আর অ্যাপ।'],
  store: ['Play Store আর Microsoft Store-এ দেওয়ার আগে কী কী বাকি।'],
  deletions: ['যারা অ্যাকাউন্ট মুছতে চেয়েছে।'],
  site_visitors: ['সব দোকানের ভিজিটর এক তালিকায় — দোকানে চাপলে পুরো বোর্ড।'],
  team_ideas: ['টিমের পরামর্শ আর ROSE অ্যাপ আপডেটের আইডিয়া (COPY FOR CLAUDE)।'],
  brand: ['myrosebd.com সাপোর্ট কার্ড আর ব্র্যান্ড।'],
};

/** shop WEBSITE ADMIN → bar (tab id) */
const STORE: Record<string, BarHelp> = {
  plan: ['আপনার ওয়েবসাইট প্ল্যান, মেয়াদ আর টাকা দেওয়া।'],
  orders: ['দোকানের সব অর্ডার: অবস্থা বদলান, কুরিয়ারে পাঠান, প্রিন্ট করুন।'],
  returns: ['কাস্টমার যেসব পার্সেল ফেরত দিতে চান।', 'কারণ আর ছবি দেখুন, কুরিয়ারকে বলে Courier told চাপুন', 'পণ্য হাতে এলে Product received, টাকা দিলে Money given'],
  shield: ['ভুয়া অর্ডার আটকানো: একই ফোন / ডিভাইস থেকে বারবার অর্ডার ধরা।'],
  products: ['পণ্য যোগ, দাম, স্টক, ছবি আর অফার।', '+ চেপে পণ্য দিন', 'ছবি আর দাম দিয়ে SAVE'],
  categories: ['পণ্যের ক্যাটাগরি আর সাব-ক্যাটাগরি।'],
  network: ['যেসব দোকান আমাদের পণ্য বেচে, তাদের সবার হিসাব।', 'Add Shop: দোকানের নাম বা Gmail লিখে Add চাপুন', 'Dashboard: তার অর্ডার, বিক্রি আর পাওনা', 'Open admin: তার পুরো দোকান', 'টাকা পাঠানোর পর CLEAR চাপুন, হিসাব মুছবে না'],
  oursell: ['SILKZO-এর পণ্য বেচুন, লাভ আপনার।', 'Products: যে পণ্য বেচবেন সেটা অন করুন, My Profit লিখুন', 'কাস্টমার নিশ্চিত হলে Send চাপুন, কুরিয়ারে আমরা পাঠাবো', 'নিজের পণ্যের পার্সেল আগের মতো নিজের কুরিয়ারে দিন'],
  design: ['হোমপেজ, ব্যানার আর রং।'],
  customers: ['দোকানের কাস্টমার তালিকা।'],
  offers: ['অফার আর কুপন কোড।'],
  reviews: ['কাস্টমারের রিভিউ দেখুন ও সামলান।'],
  chat: ['ওয়েবসাইটের লাইভ চ্যাট — ROSE উত্তর দেয়, দরকারে আপনি।'],
  autopilot: ['ROSE নিজে উত্তর আর ছাড়ের নিয়ম (BUSINESS প্ল্যান)।', '02 DISCOUNT RULES-এ পণ্য অনুযায়ী ছাড়ের সীমা দিন'],
  payments: ['লাভ-লস, বিক্রি, খরচ, পেমেন্ট আর স্টকের সব হিসাব এক পাতায়।', 'উপরে সময় বাছুন, পুরো পাতা বদলাবে', 'অ্যাড, প্যাকেট, ভাড়ার খরচ ADD EXPENSE-এ লিখুন'],
  delivery: ['ডেলিভারি চার্জ আর কুরিয়ার।'],
  print: ['ইনভয়েস আর স্টিকারের মাপ — প্রিন্ট।'],
  pixels: ['Facebook Pixel, Google Analytics, TikTok Pixel — ID বসান।'],
  seo: ['Google-এ দোকান খুঁজে পাওয়ার জন্য নাম আর বিবরণ।'],
  staff: ['স্টাফ যোগ করুন: Manager, Moderator, Support।'],
  domain: ['নিজের ডোমেইন দোকানে লাগান।'],
  reports: ['মাসের বিক্রি, খরচ আর লাভ।'],
  ext_site: ['অন্য জায়গায় বানানো ওয়েবসাইট (WordPress, Shopify…) ROSE-এর সাথে যুক্ত করুন — ROSE PREMIUM।', 'ঠিকানা দিয়ে GET MY CODE চাপুন', 'কোডটা সাইটের Header-এ বসান, Pixel / GA ID দিয়ে SAVE'],
  store_admin: ['নিজের ওয়েবসাইটের অর্ডার আর কাস্টমার ROSE-এ আনুন — পাসওয়ার্ড না, শুধু দেখার চাবি (API key)।', 'প্ল্যাটফর্ম বাছুন (WordPress, Shopify, Wix, Other)', 'চাবি বসিয়ে CONNECT চাপুন — অর্ডার Orders & customers-এ আসবে'],
  visitors: ['কে আসছে, কোথা থেকে, কী দেখছে আর কিনছে।', 'Facebook Pixel ID বসিয়ে SAVE দিন'],
};

const norm = (t: string) => String(t || '').replace(/^\s*[0-9]+\s+/, '').trim().toUpperCase();
export const helpForTitle = (title: string): BarHelp | null => BY_TITLE[norm(title)] || null;
export const helpForAdmin = (view: string): BarHelp | null => ADMIN[view] || null;
export const helpForStore = (tab: string): BarHelp | null => STORE[tab] || null;

/** for ROSE: "<bar> বারে কী কাজ" → the same text */
export function barHelpFor(question: string): string {
  const q = question.toUpperCase();
  const all: Array<[string, BarHelp]> = [...Object.entries(BY_TITLE)];
  const hit = all.filter(([k]) => k.length > 3 && q.includes(k)).sort((a, b) => b[0].length - a[0].length)[0];
  return hit ? `${hit[0]}: ${hit[1][0]}${hit[1].length > 1 ? ' ধাপ: ' + hit[1].slice(1).join('; ') : ''}` : '';
}
