// 🔒 Dec 26 2026 10:23 (owner: IMPORT): the browser side of the edge function product-import — find products from a link, bring one photo. Own file.
import { supabase } from './supabase';

export type FoundProduct = { name: string; price: number; old: number | null; stock: number | null; sku: string; short: string; desc: string; cat: string; images: string[]; label: string; options: string[]; optPrices: Record<string, number>; specs: Record<string, string>; url: string };
export type FoundList = { ok: boolean; code?: string; kind?: string; currency?: string; products?: FoundProduct[]; more?: boolean; next?: number };

export const WHY: Record<string, string> = {
  login: 'আবার লগইন করুন, তারপর চেষ্টা করুন।', rights: 'এই দোকানে পণ্য যোগ করার অনুমতি আপনার নেই।', wait: 'অনেকবার খোঁজা হয়েছে। এক ঘণ্টা পরে আবার চেষ্টা করুন।',
  link: 'লিংকটা ঠিক নেই। যেমন: https://yourshop.com', mine: 'নিচের ঘরে টিক দিন: পণ্যগুলো আপনার, বা বিক্রেতা অনুমতি দিয়েছেন।',
  other_shop: 'এটা MY ROSE BD-র আরেকজনের দোকান। তার পণ্য এভাবে আনা যায় না।', same_shop: 'এটা এই দোকানেরই লিংক। অন্য দোকানের লিংক দিন।',
  daraz: 'Daraz লিংক থেকে পণ্য আনতে দেয় না। Daraz Seller Center থেকে পণ্যের Excel ফাইল নামিয়ে নিচের CHOOSE FILE-এ দিন।',
  social: 'ফেসবুক, ইনস্টাগ্রাম বা টিকটক পেজ থেকে পণ্য আনা যায় না। ওয়েবসাইটের লিংক বা Excel ফাইল দিন।', market: 'এই মার্কেটপ্লেস থেকে আনা যায় না। নিজের ওয়েবসাইটের লিংক বা Excel ফাইল দিন।',
  closed: 'এই ওয়েবসাইট অন্য কাউকে পড়তে দেয় না। Excel বা CSV ফাইল দিয়ে আনুন।', busy: 'ওয়েবসাইটটা এখন ব্যস্ত। কয়েক মিনিট পরে আবার চেষ্টা করুন।', open: 'ওয়েবসাইটটা খোলা গেলো না। লিংকটা দেখে আবার দিন।', none: 'এই ঠিকানায় কোনো ওয়েবসাইট পাওয়া গেলো না। লিংকটা দেখে আবার দিন।',
  empty: 'এই ওয়েবসাইটে দামসহ পণ্য পড়া গেলো না। ওই ওয়েবসাইটের অ্যাডমিন থেকে পণ্যের Excel বা CSV ফাইল নামিয়ে নিচের CHOOSE FILE-এ দিন।',
  demo: 'এটা ডেমো দোকান। নিজের দোকান খুললে এখান থেকে পণ্য আনা যাবে।',
  file: 'ফাইলে পণ্যের নাম আর দামের ঘর পাওয়া গেলো না। প্রথম লাইনে Name আর Price লেখা থাকতে হবে।', xls: 'এটা পুরনো .xls ফাইল। Excel-এ খুলে .xlsx বা .csv করে দিন।', big: 'ফাইলটা অনেক বড় (২০ MB-র বেশি)।', net: 'ইন্টারনেট সমস্যা হয়েছে। আবার চেষ্টা করুন।',
};

async function codeOf(error: unknown): Promise<string> { try { const j = await (error as { context?: Response }).context?.json(); return j?.code || 'net'; } catch { return 'net'; } }

export async function findFromLink(store: string, url: string, from = 0): Promise<FoundList> {
  const { data, error } = await supabase.functions.invoke('product-import', { body: { action: 'find', store_id: store, url, from, mine: true } });
  if (error) return { ok: false, code: await codeOf(error) };
  return data && (data.ok || data.code) ? (data as FoundList) : { ok: false, code: String(data?.message || '').startsWith('Demo') ? 'demo' : 'net' };
}
/** a photo of the other website as a file (null = it could not be brought) */
export async function bringPhoto(store: string, url: string): Promise<File | null> {
  const { data, error } = await supabase.functions.invoke('product-import', { body: { action: 'photo', store_id: store, url } }).catch((e) => ({ data: null, error: e }));
  return !error && data instanceof Blob ? new File([data], 'photo') : null;
}
