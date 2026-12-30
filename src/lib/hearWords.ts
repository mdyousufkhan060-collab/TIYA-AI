/**
 * 🔒 Dec 30 2026 08:14 (owner: "১ নম্বর শুরু করো, লাইভ করো" — ঠিক শোনা): THE WORD LIST for ROSE's ears. Google is told which names he may say (the team, our
 * apps, couriers, his OWN shops and their products), so "সিল্কজো" is not written as "সিলভার". Own file; clientApi.ts (live voice) and ownKeyVoice.ts use it.
 * - his shops and products are read with his own login (never anyone else's), kept only in memory, dropped when another Gmail comes in
 * - a server that refuses the list: it is switched off on this device at once and the talk goes on as before (the language hint stays)
 */
import { supabase } from './supabase';

const OFF = 'rose_hear_words_off';
const BASE = ['ROSE', 'রোজ', 'MIRA', 'মিরা', 'ARIN', 'আরিন', 'ZAYAN', 'জায়ান', 'NAIRA', 'নাইরা', 'MY ROSE BD', 'মাই রোজ বিডি', 'Facebook', 'Messenger', 'WhatsApp', 'YouTube', 'TikTok', 'Gmail', 'Gemini', 'Steadfast', 'Pathao', 'RedX', 'বিকাশ', 'নগদ', 'রকেট', 'ক্যাশ অন ডেলিভারি']; // 21:12: names only; plain words (স্ক্রিনশট, কমেন্ট) were heard where nobody spoke

let who = '';
let mine: string[] = [];
const tidy = (v: unknown) => String(v ?? '').split('|')[0].replace(/[()[\]"“”#*_]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 5).join(' ');

async function read(uid: string): Promise<void> {
  try {
    const { data: shops } = await supabase.from('stores').select('id,name,name_bn').eq('owner_id', uid).limit(5);
    if (who !== uid || !shops?.length) return;
    const { data: goods } = await supabase.from('store_products').select('name').in('store_id', shops.map((s) => s.id)).eq('active', true).limit(45);
    if (who !== uid) return; // another Gmail came in meanwhile
    mine = [...shops.flatMap((s) => [s.name, s.name_bn]), ...(goods || []).map((g) => g.name)].map(tidy).filter((x) => x.length > 2 && x.length < 60);
  } catch { /* the fixed names are enough */ }
}
supabase.auth.onAuthStateChange((_e, session) => {
  const uid = session?.user?.id || '';
  if (uid === who) return;
  who = uid;
  mine = [];
  if (uid) setTimeout(() => void read(uid), 4000); // after the app has opened
});

const on = () => { try { return localStorage.getItem(OFF) !== '1'; } catch { return true; } };
export const hearWords = (): string[] => (on() ? [...new Set([...BASE, ...mine])].slice(0, 90) : []);
/** for the live voice: next to the language hint */
export const heardNames = (): { customVocabulary?: string[] } => { const w = hearWords(); return w.length ? { customVocabulary: w } : {}; };
/** true = the server does not know this list: off from now on */
export function wordsRefused(e: string): boolean {
  if (!/custom_?vocabulary/i.test(e)) return false;
  try { localStorage.setItem(OFF, '1'); } catch { /* ignore */ }
  return true;
}
