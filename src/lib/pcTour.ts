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
  ['pricing', 'এখানে প্ল্যান আর দাম। শুরুতে ১০ দিন ফ্রি ট্রায়াল।'],
  ['download', 'এখান থেকে ROSE অ্যাপ নামানো যায়: ফোনের অ্যাপ আর কম্পিউটারের ROSE।'],
  ['videos', 'এখানে ভিডিও: ROSE কীভাবে কাজ করে নিজের চোখে দেখা যায়।'],
  ['faq', 'এখানে সাধারণ প্রশ্নের উত্তর।'],
  ['plans', 'একদম নিচে যোগাযোগ, WhatsApp আর ডেভেলপারদের তথ্য: MD YOUSUF KHAN আর MD IMTIAZ KHAN।'],
];

// Dec 6 2026 (owner: "তোমাদের দোকানগুলো দেখাও" / "এডমিন প্যানেলে কি কি আছে" must SHOW them, LOCKED): two more tours
// in Chrome on the PC — our 12 ready shop designs (scrolled), and the website admin (demo admin, bar by bar).
const SHOPS_URL = 'https://www.myrosebd.com/demos/';
export const SHOPS_TOUR: string[] = [
  'এটা আমাদের রেডি দোকানের পাতা। এখানে ১২টা আলাদা ব্যবসার জন্য তৈরি ওয়েবসাইট, সব আসল দোকানের মতো চলে।',
  'FashionHub পোশাকের, FoodBazaar খাবারের, Sotadari বাজার ও গ্রোসারির, ShopShotoi সব কিছুর দোকান।',
  'HomeNest ফার্নিচারের, MediCare ফার্মেসির, PrintPack প্রিন্টিং ও প্যাকেজিংয়ের, GlowBeauty কসমেটিকসের।',
  'GadgetZone গ্যাজেটের, Noor Islamic ইসলামিক পণ্যের, BoiGhor বইয়ের আর CakeHouse কেক ও গিফটের।',
  'যেকোনো ডিজাইনে ঢুকে দেখা যায়, ADMIN চাপলে তার এডমিন প্যানেলও দেখা যায়। পছন্দ হলে Use this design চাপলেই কয়েক মিনিটে নিজের দোকান চালু।',
];
const ADMIN_URL = 'https://www.myrosebd.com/demo-admin?s=fashionhub';
export const ADMIN_TOUR: string[] = [
  'এটা দোকানের এডমিন প্যানেল (ডেমো)। আসল দোকানেও ঠিক এটাই থাকে। উপরে ড্যাশবোর্ডে আজকের অর্ডার, বিক্রি আর লাভ।',
  'অর্ডার ম্যানেজমেন্ট: Orders, ভুয়া অর্ডার আটকানোর Order Shield, Customers, ROSE দিয়ে Live Chat, Auto-Pilot আর Invoice ও কুরিয়ার স্টিকার।',
  'প্রোডাক্ট ম্যানেজমেন্ট: Products, Categories, Offers ও Coupons আর Reviews।',
  'ওয়েবসাইট: হোমপেজ, ব্যানার ও ডিজাইন, নিজের Domain, SEO, Facebook ও Google Pixel আর Visitors।',
  'টাকা ও ডেলিভারি: bKash, Nagad সহ Payments, Steadfast, Pathao সহ Delivery ও Courier, আর Reports।',
  'টিম: Staff, যেখানে ম্যানেজার, মডারেটর বা সাপোর্ট যোগ করা যায়। নতুন অর্ডার এলে ROSE নিজে বলে দেয়।',
];
export function isShopsJob(m: string): boolean {
  return /দোকান|ডিজাইন|শপ|shops?\b|stores?\b|demo/i.test(m) && /তোমাদের|আমাদের|তোমার|রেডি|ready|ডেমো|demo|সব|কি কি|কী কী/i.test(m) &&
    /দেখাও|দেখান|দেখতে|দেখা|স্ক্রল|scroll|show|ঘুরিয়ে/i.test(m) && !/এডমিন|অ্যাডমিন|admin|অর্ডার|পণ্য|প্রোডাক্ট|বিক্রি|order|product|sale/i.test(m);
}
export function isAdminTourJob(m: string): boolean {
  return /এডমিন|অ্যাডমিন|admin/i.test(m) && /প্যানেল|panel|কি কি|কী কী|দেখাও|দেখান|কি আছে|কী আছে/i.test(m) && !/আমার দোকানের অর্ডার|আজকের অর্ডার/i.test(m);
}

export function isTourJob(m: string): boolean {
  return /myrosebd|মাই ?রোজ ?বিডি|তোমাদের (ওয়েবসাইট|সাইট)|আমাদের (ওয়েবসাইট|সাইট)|rose(এর)? (ওয়েবসাইট|website)|রোজের ওয়েবসাইট/i.test(m) &&
    /স্ক্রল|scroll|ঘুরিয়ে|ঘুরে|দেখাও|দেখা|tour|সব কিছু|সবকিছু|প্রত্যেকটা/i.test(m);
}

let running = 0;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** starts a tour in Chrome in the background and returns the lines to say, in order */
export async function runPcTour(kind: 'site' | 'shops' | 'admin' = 'site'): Promise<{ ok: boolean; result: string }> {
  const url = kind === 'shops' ? SHOPS_URL : kind === 'admin' ? ADMIN_URL : SITE;
  const opened = await openInChrome(url);
  if (!opened) {
    const o = await pcStep('open_url', { url });
    if (!o) return { ok: false, result: 'পিসিতে ROSE চালু নেই।' };
    if (o.status !== 'done') return { ok: false, result: o.text };
  }
  const id = ++running;
  const lines = kind === 'shops' ? SHOPS_TOUR : kind === 'admin' ? ADMIN_TOUR : TOUR.map(([, s]) => s);
  void (async () => {
    await wait(9000);
    if (kind === 'admin') return; // the admin is read aloud bar by bar; the page stays on the menu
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

export function stopPcTour() { running++; }
