/**
 * 🔒 Jan 1 2027 19:11 (owner: "একটা মোবাইলে কয়েকটা জিমেইল, কয়েকটা দোকান থাকতে পারে … একটা আরেকটার সাথে কানেক্ট হয়ে গেলে প্রবলেম"): ONE GMAIL AT A TIME. Own file. LOCKED.
 * When another Gmail comes in while ROSE or a shop admin is open (another tab, or log out and in), the whole page starts again, so nothing the first Gmail
 * had on the screen or in memory (shop, orders, numbers) can stay for the second. The server already gives each Gmail only its own rows; this is the screen's side.
 */
import { supabase } from './supabase';
import { claimData } from './dataOwner';

/** true when this sign-in belongs to another person than the one before */
export const isOther = (was: string, now?: string | null): boolean => Boolean(was && now && was !== now);

let who = '';
supabase.auth.onAuthStateChange((_e, s) => {
  const id = s?.user?.id;
  if (id && claimData(id)) { window.location.reload(); return; } // 🔒 Jan 2 2027: the chat and keys on this phone were another Gmail's (dataOwner.ts)
  if (isOther(who, id)) { window.location.reload(); return; }
  if (id) who = id;
});
