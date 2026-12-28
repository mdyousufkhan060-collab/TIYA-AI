/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 — PC test: asked "যারা তোমাদের কাছ থেকে ওয়েবসাইট নিয়েছে তাদের দোকানগুলো",
 * ROSE made up shop names): the shops that use ROSE are read from the database (open shops only, public key + RLS)
 * and said with their real links. ROSE's own shop (MY ROSE BD) is not counted as a customer. Own file.
 */
import { supabase } from './supabase';

const WHO = /(যারা|কারা|কে কে|যাদের|which|who).{0,60}(নিয়েছে|নিয়েছেন|নিয়েছে|নিয়েছেন|চালাচ্ছে|চালায়|ব্যবহার|took|use|using|have)/i;
const SHOP = /ওয়েবসাইট|ওয়েবসাইট|দোকান|শপ|website|shop|store|ক্লায়েন্ট|ক্লায়েন্ট|client|customer/i;
const CLIENTS = /(তোমাদের|আপনাদের|rose(এর)?) (ক্লায়েন্ট|ক্লায়েন্ট|কাস্টমার|client|customer)/i;
const OWN = ['my-rose-bd', 'my-rose-fashion'];

export const isClientShopsAsk = (m: string) => (WHO.test(m) && SHOP.test(m)) || CLIENTS.test(m);

type Row = { slug: string; name: string | null; name_bn: string | null; custom_domain: string | null; domain_ready: boolean | null; subdomain_ready: boolean | null };
const link = (s: Row) => (s.custom_domain && s.domain_ready ? `https://${s.custom_domain}` : s.subdomain_ready ? `https://${s.slug}.myrosebd.com` : `https://www.myrosebd.com/shop/${s.slug}`);

export async function clientShopsAnswer(m: string): Promise<string | null> {
  if (!isClientShopsAsk(m)) return null;
  const { data, error } = await supabase.from('stores').select('slug,name,name_bn,custom_domain,domain_ready,subdomain_ready').limit(200);
  if (error || !Array.isArray(data)) return null;
  const list = (data as Row[]).filter((s) => !OWN.includes(s.slug));
  if (!list.length) return 'এখনো কোনো দোকান চালু হয়নি। চাইলে আমাদের ১২টা রেডি ডিজাইন দেখাতে পারি: myrosebd.com/demos';
  return [
    `এখন ${list.length}টা দোকান ROSE দিয়ে চলছে:`,
    ...list.map((s, i) => `${i + 1}. ${s.name || s.slug}${s.name_bn && s.name_bn !== s.name ? ` (${s.name_bn})` : ''}: ${link(s)}`),
    'যেকোনোটা খুলে দেখাতে বললে খুলে দিই।',
  ].join('\n');
}
