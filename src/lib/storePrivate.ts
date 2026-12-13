// 🔒 Dec 13 2026 16:43 (owner OK, safety check): a shop's Support ID and the owner's alert WhatsApp number live in
// store_private (only the owner, his staff and the admin can read them), not in the public stores row any more.
// fillPrivate() puts them back on the owner's own store rows after a stores select, so screens that show them
// (ShopSupport, StoreOwnerTop, WaAutoConfirm, waConfirm) keep working unchanged. Own file.
import { supabase } from './supabase';

type Res<T> = { data: T[] | null; error: unknown } & Record<string, unknown>;

export async function fillPrivate<T extends { id: string }>(res: Res<T>): Promise<Res<T>> {
  const rows = res?.data || [];
  if (!rows.length) return res;
  const { data } = await supabase.from('store_private').select('store_id,support_code,wa_owner_alert').in('store_id', rows.map((r) => r.id));
  const m = new Map(((data as Array<{ store_id: string; support_code: string | null; wa_owner_alert: string | null }>) || []).map((p) => [p.store_id, p]));
  return { ...res, data: rows.map((r) => { const p = m.get(r.id); return p ? { ...r, support_code: p.support_code, wa_owner_alert: p.wa_owner_alert } : r; }) };
}
