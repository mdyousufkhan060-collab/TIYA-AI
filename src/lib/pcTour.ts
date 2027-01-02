/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 10:02 AM — "myrosebd.com-এ ঢুকে আমাকে স্ক্রল করে সব কিছু দেখাও… প্রত্যেকটা জিনিস"):
 * WEBSITE TOUR on the PC: ROSE opens the real myrosebd.com in the browser and moves section by section (same tab,
 * the section's own link #features, #modes, #store …), while she explains each part. The tool answers at once with the
 * lines to say in order; the screen moves by itself about every 9 seconds, so her talking and the page go together.
 * Own file; used by pcRoute.ts (typed) and pcAgent.ts (voice pc_task).
 */
import { openInChrome, pcStep } from './pcAgent';

const SITE = 'https://www.myrosebd.com/';
export const TOUR: Array<[string, string]> = [
  ['top', 'এটা আমাদের ওয়েবসাইট myrosebd.com। শুরুতেই ROSE: বাংলাদেশে বানানো AI সহকারী, যে কথা বলে কাজ করে দেয়।'],
  ['features', 'এখানে ROSE-এর কাজগুলো: ভয়েসে কথা, ফোন ও কম্পিউটার চালানো, দোকান সামলানো, পড়াশোনায় সাহায্য।'],
  ['modes', 'ROSE-এর তিনটা মোড: Personal, Student আর Business। যার যেটা দরকার।'],
  ['store', 'এখানে ১২টা রেডি দোকানের ডিজাইন। পছন্দ করে কয়েক মিনিটে নিজের ওয়েবসাইট চালু করা যায়।'],
  ['pricing', 'এখানে প্ল্যান আর দাম। শুরুতে ৭ দিন ফ্রি ট্রায়াল।'],
  ['download', 'এখান থেকে ROSE অ্যাপ নামানো যায়: ফোনের অ্যাপ আর কম্পিউটারের ROSE।'],
  ['videos', 'এখানে ভিডিও: ROSE কীভাবে কাজ করে নিজের চোখে দেখা যায়।'],
  ['faq', 'এখানে সাধারণ প্রশ্নের উত্তর।'],
  ['plans', 'একদম নিচে যোগাযোগ, WhatsApp আর ডেভেলপারদের তথ্য: MD YOUSUF KHAN আর MD IMTIAZ KHAN।'],
];

// Dec 6 2026 (owner: "তোমাদের দোকানগুলো দেখাও" / "এডমিন প্যানেলে কি কি আছে" must SHOW them, LOCKED): two more tours
// in Chrome on the PC — our 12 ready shop designs (scrolled), and the website admin (demo admin, bar by bar).
const SHOPS_URL = 'https://www.myrosebd.com/demos/';
export const SHOPS_TOUR: string[] = [
  'এটা আমাদের রেডি দোকানের পাতা। এখানে ১৬টা আলাদা ব্যবসার জন্য তৈরি ওয়েবসাইট, সব আসল দোকানের মতো চলে।',
  'Poshakmela জামা আর ব্যাগের, Khabarwala খাবার, পিঠা আর মিষ্টির, Bazarjhuri চাল-ডাল আর শুঁটকির, Gadgetbari গ্যাজেটের।',
  'Furniturebari ফার্নিচারের, Oshudhghor ফার্মেসির, Printghor ছাপার কাজের, Beautymela কসমেটিকসের, Thalabati কাপ-প্লেট আর মাটির জিনিসের।',
  'Electrohaat টিভি-ফ্রিজের, Boibari বই আর ইসলামিক জিনিসের, Cakebari কেক ও গিফটের, Tourbondhu ট্যুরের, Ghorighor ঘড়ির, Computerhaat কম্পিউটারের আর Machinehaat কারখানার মেশিনের।',
  'যেকোনো ডিজাইনে ঢুকে দেখা যায়, ADMIN চাপলে তার এডমিন প্যানেলও দেখা যায়। পছন্দ হলে Use this design চাপলেই কয়েক মিনিটে নিজের দোকান চালু।',
];
const ADMIN_URL = 'https://www.myrosebd.com/demo-admin?s=fashionhub&tour=1'; // Dec 9 2026: shows itself bar by bar (adminAutoTour.ts)
// Dec 9 2026 (owner): one line per bar, in the order the admin opens itself (about 9 s each) — the REAL bars
export const ADMIN_TOUR: string[] = [
  'এটা দোকানের এডমিন প্যানেল, ডেমো। আসল দোকানেও ঠিক এটাই থাকে। প্রথমে 01 Dashboard: আজকের অর্ডার, বিক্রি, কাস্টমার, চার্ট আর অর্ডারের অবস্থা।',
  '02 Products: এখানে পণ্য তোলা হয় — ছবি, দাম, স্টক, সাইজ; পাশে ক্যাটাগরি, সব ব্যানার আর অফার-কুপন।',
  '03 Orders, 3.1 All orders: সব অর্ডার এক তালিকায় — আজ, ৭ দিন, ৩০ দিন; একসাথে প্রিন্ট আর কুরিয়ারে পাঠানো।',
  '3.2 Order Shield: ভুয়া অর্ডার আসার আগেই ধরে — ঝুঁকি ০ থেকে ১০০, কুরিয়ার রেকর্ড, SMS কোড বা অগ্রিম, ব্লক।',
  '3.3 Invoice: A4, A5, A6, POS মাপে ইনভয়েস আর পার্সেলের স্টিকার।',
  '3.4 Delivery: ওজন অনুযায়ী ডেলিভারি চার্জ, Steadfast-এ সরাসরি বুকিং, Pathao, RedX, Paperfly, eCourier।',
  '04 Messages: কাস্টমারের লাইভ চ্যাট — ROSE নিজে উত্তর দেয়, মালিকও দিতে পারে।',
  '05 Website: ডিজাইন আর রং, নিজের ডোমেইন আর SEO — Google-এ দোকান কেমন দেখাচ্ছে তার রিপোর্ট।',
  '06 Tracking & Pixels: Facebook, TikTok আর Google পিক্সেল। (বিক্রি, খরচ, লাভ আর ভিজিটর 01 Dashboard-এ।)',
  '07 ROSE: Auto-pilot — ROSE নিজে কাস্টমার সামলায়, ছাড়ের নিয়ম মেনে, দরকার হলে মালিককে জিজ্ঞেস করে।',
  '08 Staff: Gmail দিয়ে ম্যানেজার, মডারেটর বা সাপোর্ট যোগ করা যায়, প্রত্যেকে শুধু নিজের অংশ দেখে।',
];
// Dec 6 2026 (PC test: "GadgetZone দোকানটা খুলে দেখাও" opened the admin in Edge and failed): one shop by its name →
// that shop itself in Chrome. Our 12 designs + shops using ROSE. LOCKED.
const ONE_SHOP: Array<[RegExp, string]> = [
  // Dec 25 2026: new names (the links stay the same)
  [/khabar ?wala|খাবার ?ওয়ালা/i, 'foodbazaar'],
  [/poshak ?mela|পোশাক ?মেলা/i, 'fashionhub'],
  [/bazar ?jhuri|বাজার ?ঝুড়ি/i, 'sotadari'],
  [/shob ?ponno|সব ?পণ্য ?(দোকান|ডেমো)|সবপণ্য/i, 'shopshotoi'],
  [/furniture ?bari|ফার্নিচার ?বাড়ি/i, 'homenest'],
  [/oshudh ?ghor|ওষুধ ?ঘর/i, 'medicare'],
  [/thala ?bati|থালা ?বাটি/i, 'thalabati'],
  [/print ?ghor|প্রিন্ট ?ঘর/i, 'printpack'],
  [/beauty ?mela|বিউটি ?মেলা/i, 'glowbeauty'],
  [/gadget ?bari|গ্যাজেট ?বাড়ি/i, 'gadgetzone'],
  [/electro ?haat|ইলেকট্রো ?হাট/i, 'electrohaat'],
  [/mobile ?bari|মোবাইল ?বাড়ি/i, 'gadgetzone'],
  [/islamic ?shombhar|ইসলামিক ?সম্ভার/i, 'noorislamic'],
  [/boi ?bari|বই ?বাড়ি/i, 'boighor'],
  [/cake ?bari|কেক ?বাড়ি/i, 'cakehouse'],
  [/ghori ?ghor|ঘড়ি ?ঘর/i, 'dapperclub'],
  [/computer ?haat|কম্পিউটার ?হাট/i, 'bytebuild'],
  [/machine ?haat|মেশিন ?হাট/i, 'powertech'],
  [/fashion ?hub|ফ্যাশন ?হাব/i, 'fashionhub'], [/food ?bazaa?r|ফুড ?বাজার/i, 'foodbazaar'], [/sotadari|সদাগরি|সওদাগরি|সোতাদারি/i, 'sotadari'],
  [/shop ?shotoi|শপ ?শতই|শপ ?সতই/i, 'shopshotoi'], [/home ?nest|হোম ?নেস্ট/i, 'homenest'], [/medi ?care|মেডি ?কেয়ার/i, 'medicare'],
  [/print ?pack|প্রিন্ট ?প্যাক/i, 'printpack'], [/glow ?beauty|গ্লো ?বিউটি/i, 'glowbeauty'], [/gadget ?zone|গ্যাজেট ?জোন/i, 'gadgetzone'],
  [/noor ?islamic|নূর ?ইসলামিক|নুর ?ইসলামিক/i, 'noorislamic'], [/boi ?ghor|বই ?ঘর/i, 'boighor'], [/cake ?house|কেক ?হাউস/i, 'cakehouse'],
];
const CLIENT_SHOP: Array<[RegExp, string]> = [[/iyabd|ইয়া ?বিডি|ইয়া ?বিডি|আইয়া ?বিডি/i, 'https://iyabd.com/'], [/tazmart|তাজু ?মা(র্)?ট|তাজমার্ট/i, 'https://tiazmaibdcom.myrosebd.com/']];
export function oneShopUrl(m: string): string | null {
  if (!/খোল|খুলে|দেখাও|দেখান|ঢুক|open|show/i.test(m) || /এডমিন|অ্যাডমিন|admin|অর্ডার|order|পণ্য|প্রোডাক্ট|product|বিক্রি|sale|অ্যাড|এড|ads?\b|বিজ্ঞাপন|boost|ক্যাম্পেইন/i.test(m)) return null;
  for (const [re, k] of ONE_SHOP) if (re.test(m)) return `https://${k}.myrosebd.com/`;
  for (const [re, u] of CLIENT_SHOP) if (re.test(m)) return u;
  return null;
}
export async function openOneShop(url: string): Promise<{ ok: boolean; result: string }> {
  const ok = await openInChrome(url, true);
  return ok ? { ok: true, result: `পিসিতে Chrome-এ দোকানটা খুলে দিয়েছি: ${url.replace(/^https:\/\//, '').replace(/\/$/, '')}` } : { ok: false, result: 'Chrome-এ খোলা গেল না।' };
}

export function isShopsJob(m: string): boolean {
  return /দোকান|ডিজাইন|শপ|shops?\b|stores?\b|demo/i.test(m) && /তোমাদের|আমাদের|তোমার|রেডি|ready|ডেমো|demo|সব|কি কি|কী কী/i.test(m) &&
    /দেখাও|দেখান|দেখতে|দেখা|স্ক্রল|scroll|show|ঘুরিয়ে/i.test(m) && !/এডমিন|অ্যাডমিন|admin|অর্ডার|পণ্য|প্রোডাক্ট|বিক্রি|order|product|sale/i.test(m);
}
// Dec 9 2026 16:37 (owner voice heard as "এডবেন পেনাল … বার … ইস্কুল কুরে দেখা"): the listener bends the words —
// admin / panel in their bent forms count too, and an admin tour wins over a plain scroll
const ADMIN_W = /এডমিন|অ্যাডমিন|অ্যাডমিন|এডবেন|এডমেন|অ্যাডবেন|এডমিল|admin|admen/i;
export function isAdminTourJob(m: string): boolean {
  return ADMIN_W.test(m) && /প্যানেল|পেনাল|প্যানাল|পেনেল|panel|বার|কি কি|কী কী|দেখাও|দেখান|দেখা|কি আছে|কী আছে|স্ক্রল|স্কুল|ইস্কুল|ঘুরে/i.test(m) && !/আমার দোকানের অর্ডার|আজকের অর্ডার/i.test(m);
}

export function isTourJob(m: string): boolean {
  return /myrosebd|মাই ?রোজ ?বিডি|তোমাদের (ওয়েবসাইট|সাইট)|আমাদের (ওয়েবসাইট|সাইট)|rose(এর)? (ওয়েবসাইট|website)|রোজের ওয়েবসাইট/i.test(m) &&
    /স্ক্রল|scroll|ঘুরিয়ে|ঘুরে|দেখাও|দেখা|tour|সব কিছু|সবকিছু|প্রত্যেকটা/i.test(m);
}

let running = 0;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** starts a tour in Chrome in the background and returns the lines to say, in order */
let lastTour = { kind: '', at: 0 };
export async function runPcTour(kind: 'site' | 'shops' | 'admin' = 'site'): Promise<{ ok: boolean; result: string }> {
  // Dec 7 2026 13:45 (owner said "এডমিন প্যানেল খুলো" 3 times while it opened → 3 Chrome windows/jobs at once):
  // the same tour asked again within 90 s is already open — no second window. LOCKED.
  if (lastTour.kind === kind && Date.now() - lastTour.at < 90000) return { ok: true, result: kind === 'admin' ? 'এডমিন প্যানেল (ডেমো) Chrome-এ খোলা আছে, দেখুন।' : 'Chrome-এ খোলা আছে, দেখুন।' };
  lastTour = { kind, at: Date.now() };
  const url = kind === 'shops' ? SHOPS_URL : kind === 'admin' ? ADMIN_URL : SITE;
  const opened = await openInChrome(url, true);
  if (!opened) {
    const o = await pcStep('open_url', { url });
    if (!o) return { ok: false, result: 'পিসিতে ROSE চালু নেই।' };
    if (o.status !== 'done') return { ok: false, result: o.text };
  }
  const id = ++running;
  const lines = kind === 'shops' ? SHOPS_TOUR : kind === 'admin' ? ADMIN_TOUR : TOUR.map(([, s]) => s);
  void (async () => {
    await wait(9000);
    if (kind === 'admin') return; // Dec 9 2026: the admin page opens its bars and scrolls by itself (?tour=1)
    for (let i = 1; i < lines.length; i++) {
      if (id !== running) return; // a new tour (or stop) started
      await pcStep('focus_app', { name: 'chrome' }); // never type or scroll inside ROSE itself
      if (kind === 'shops') {
        for (let k = 0; k < 3; k++) await pcStep('scroll', { dir: 'down' });
      } else {
        const hash = TOUR[i][0];
        await pcStep('key', { keys: '^l' });
        await pcStep('type_text', { text: `${SITE}#${hash}` });
        await pcStep('key', { keys: '{ENTER}' });
        window.dispatchEvent(new CustomEvent('rose-tour-step', { detail: hash }));
      }
      await wait(9000);
    }
  })();
  return { ok: true, result: lines.map((say, i) => `${i + 1}. ${say}`).join('\n') };
}

export function stopPcTour() { running++; lastTour = { kind: '', at: 0 }; }

// Dec 6 2026 (PC test: "ক্রোমে নিচে স্ক্রল করো" opened a new Chrome window instead): scroll the page that is already
// open in Chrome, no new window. LOCKED.
// Dec 7 2026 (owner voice: "স্কুল করে নিচের দিকে যাও" → the listener bent স্ক্রল, ROSE "opened" an app named scroll down)
// Dec 9 2026 16:30 (owner: "স্কুল করে নিচে যাও এডমিন প্যানেল বারে" did not scroll — admin / website words blocked it):
// a clear scroll word always scrolls the page open in Chrome (only phone apps are left to the phone)
const SCROLL_WORD = /স্ক্রল|স্ক্রোল|স্ক্রুল|স্কোল|scroll|(ই?স্কুল|স্কল)\s*(করে|করো|কর)|নিচে নামাও|নিচে যাও|নিচে নামো|আরো নিচে|আরও নিচে|উপরে যাও|উপরে ওঠো|page ?down|page ?up/i;
export const isScrollJob = (m: string) => m.length <= 140 && !isAdminTourJob(m) && !/ফেসবুক|facebook|টিকটক|tiktok|ফোনে|মোবাইলে/i.test(m) && (SCROLL_WORD.test(m) ||
  (/নিচের দিকে|উপরের দিকে|আরো দেখাও|আরও দেখাও/i.test(m) && !/দোকান|ডিজাইন|ওয়েবসাইট|সাইট|myrosebd|এডমিন|অ্যাডমিন|admin|shop|store|website/i.test(m)));
export const PAPER_WIN = /\.(docx?|xlsx?|pptx?|pdf|txt|rtf)\b(?!.*(chrome|edge|firefox))|(- word|- excel|powerpoint|wps office|wps pdf|acrobat|notepad)\s*$/i;
export async function runScroll(m: string): Promise<{ ok: boolean; result: string }> {
  stopPcTour();
  const up = /উপরে|উপরের|up\b|page ?up/i.test(m);
  // 🔒 Jan 1 2027 (his PC log 23:11: the CV was open in WPS, "ওটা স্ক্রল করো" went to Chrome): an open paper in front is the one to scroll
  const top = await pcStep('read_screen', {});
  if (PAPER_WIN.test(String(top?.result?.title || ''))) {
    for (let k = 0; k < 2; k++) await pcStep('scroll', { dir: up ? 'up' : 'down' });
    return { ok: true, result: up ? 'উপরে নিয়েছি' : 'নিচে নামিয়েছি' };
  }
  const f = await pcStep('focus_app', { name: 'chrome' });
  if (!f) return { ok: false, result: 'পিসিতে ROSE চালু নেই।' };
  if (f.status !== 'done') return { ok: false, result: 'Chrome খোলা নেই।' };
  const s = await pcStep('read_screen', {});
  const all = `${String(s?.result?.title || '')}\n${(Array.isArray(s?.result?.elements) ? s!.result.elements : []).map((e: { name?: string }) => e.name || '').join('\n')}`;
  // Dec 9 2026 16:37 (PC log: the scroll went to an empty New Tab and ROSE said she was showing the admin): say the truth
  if (/^\s*new tab\b/i.test(String(s?.result?.title || ''))) return { ok: false, result: 'Chrome-এ এখন সামনে একটা খালি New Tab, কোনো পাতা নেই। কোন পাতাটা খুলে স্ক্রল করব বলুন।' };
  if (/who'?s using chrome|choose a profile/i.test(all)) return { ok: false, result: 'Chrome-এ এখন প্রোফাইল বাছাইয়ের জানালা সামনে, কোনো পাতা নয়। কী খুলব বলুন।' };
  // Dec 7 2026 (owner: "স্ক্রল করেছি বলে, কিন্তু নড়ে না"): after a link was typed, the keys went to the address bar.
  // The page itself gets the focus first (no click, so nothing on it is pressed), then Page Down / Up
  const els = (Array.isArray(s?.result?.elements) ? s!.result.elements : []) as Array<{ i: number; type?: string; name?: string }>;
  const doc = els.find((e) => /document/i.test(String(e.type || '')));
  if (doc) await pcStep('type_into', { i: doc.i, text: '', enter: false });
  else await pcStep('key', { keys: '{ESC}' });
  for (let k = 0; k < 2; k++) await pcStep('scroll', { dir: up ? 'up' : 'down' });
  return { ok: true, result: up ? 'উপরে নিয়েছি' : 'নিচে নামিয়েছি' };
}

// 🔒 Dec 9 2026 17:20 (owner: "প্রোডাক্ট সেকশনে ঢোকো" opened the whole tour): ONE admin bar, the one he asked for
// (pcUnderstand.ts decides which), opened by its id in the page (adminViews.ts), scrolled only if he asked
export async function runAdminGo(view: string, scroll = false): Promise<{ ok: boolean; result: string }> {
  const { ADMIN_VIEWS } = await import('./adminViews');
  const v = ADMIN_VIEWS.find((x) => x.v === view) || ADMIN_VIEWS[0];
  stopPcTour();
  const url = `https://www.myrosebd.com/demo-admin?s=fashionhub&go=${v.v}${scroll ? '&scroll=1' : ''}`;
  if (!(await openInChrome(url, true))) {
    const o = await pcStep('open_url', { url });
    if (!o) return { ok: false, result: 'পিসিতে ROSE চালু নেই।' };
    if (o.status !== 'done') return { ok: false, result: o.text };
  }
  return { ok: true, result: `এডমিনের ${v.name} খুলেছি${scroll ? ', নিচে স্ক্রল করছে' : ''} — ${v.what.split('/')[0].trim()}।` };
}
