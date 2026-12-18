/**
 * 🔒 Dec 18 2026 (owner: "Gmail-এ লোগো থাকে তারপরও আসে না — এরকম যেন না হয়") — own file.
 * Google profile photos (lh3.googleusercontent.com) go through our `avatar` function (Supabase, cached 7 days), because
 * Google often refuses many direct loads; every other photo stays as it is.
 */
import { SUPABASE_URL } from './supabase';

export function photoUrl(u?: string | null): string {
  const s = String(u || '').trim();
  if (/^https:\/\/lh[3-6]\.googleusercontent\.com\//.test(s)) return `${SUPABASE_URL}/functions/v1/avatar?u=${encodeURIComponent(s)}`;
  return s;
}
