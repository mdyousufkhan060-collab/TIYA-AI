/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 00:40): PC control is for Business only.
 * Business = admin, account_mode "business", business_access on, or owner of a ROSE shop (a shop owner is switched to
 * Business by App.tsx on his own). Personal / Student users get no PC control; the moment they take Business or a shop,
 * this answers yes by itself (checked again every minute). Own file; used by pcAgent / pcTool / pcRoute.
 */
import { supabase } from './supabase';

let cache: { uid: string; ok: boolean; at: number } | null = null;

export async function pcAllowed(): Promise<boolean> {
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) return false;
  if (cache && cache.uid === uid && Date.now() - cache.at < 60000) return cache.ok;
  const [p, a, s] = await Promise.all([
    supabase.from('profiles').select('account_mode,business_access').eq('id', uid).maybeSingle(),
    supabase.rpc('is_admin'),
    supabase.from('stores').select('id').eq('owner_id', uid).limit(1),
  ]);
  const prof = p.data as { account_mode?: string | null; business_access?: boolean | null } | null;
  // a failed check never takes PC control away from someone who had it a moment ago
  if (p.error && a.error && cache?.uid === uid) return cache.ok;
  // 🔒 Dec 12 2026: business_access is the admin's on/off switch (default ON for everyone) — it never makes someone Business
  const ok = a.data === true || (prof?.account_mode === 'business' && prof?.business_access !== false) || Boolean((s.data as unknown[] | null)?.length);
  cache = { uid, ok, at: Date.now() };
  return ok;
}

export const PC_BIZ_ONLY = 'পিসি কন্ট্রোল শুধু বিজনেস প্ল্যানে আছে। বিজনেস নিলে বা দোকান খুললে নিজে থেকেই চালু হয়ে যাবে।';
